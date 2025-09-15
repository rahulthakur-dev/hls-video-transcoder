import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import child_process from "child_process";

const exec = promisify(child_process.exec);
const s3 = new S3Client({});

// Duration of each full-chunk segment in seconds; configure via Lambda env var
const CHUNK_DURATION_SEC = process.env.CHUNK_DURATION_SEC
  ? parseInt(process.env.CHUNK_DURATION_SEC, 10)
  : 20; // default ~20s

const BUCKET = process.env.S3_BUCKET;
const HLS_PREFIX = process.env.HLS_PREFIX;

async function streamToFile(stream, filePath) {
  return new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(filePath);
    stream.pipe(ws);
    ws.on("finish", resolve);
    ws.on("error", reject);
  });
}

async function streamToString(stream) {
  return new Promise((resolve, reject) => {
    let data = "";
    stream.on("data", chunk => data += chunk.toString("utf8"));
    stream.on("end", () => resolve(data));
    stream.on("error", reject);
  });
}

export const handler = async (event) => {
  console.log("Lambda start:", new Date().toISOString());

  if (!event.Records?.length) {
    console.error("No S3 records");
    return { statusCode: 400, body: "No records" };
  }

  // Extract S3 event info
  const rec = event.Records[0].s3;
  const key = decodeURIComponent(rec.object.key.replace(/\+/g, " "));
  const parts = key.split("/");
  if (parts.length < 4) {
    console.error("Unexpected key format:", key);
    return { statusCode: 400, body: "Bad key" };
  }

  // Derive session and chunk index
  const sessionId = parts[2];
  const filename = parts[3];
  const m = filename.match(/chunks_(\d+)\.mp4/);
  if (!m) {
    console.error("Filename mismatch:", filename);
    return { statusCode: 400, body: "Bad filename" };
  }
  const chunkIndex = Number(m[1]);
  console.log(`session=${sessionId} chunkIndex=${chunkIndex}`);

  // Prepare temp directory
  const tmpDir = `/tmp/${sessionId}`;
  await fs.promises.rm(tmpDir, { recursive: true, force: true });
  await fs.promises.mkdir(tmpDir, { recursive: true });

  // Download raw chunk
  const inputPath = path.join(tmpDir, filename);
  console.log(`Downloading s3://${BUCKET}/${key}`);
  const { Body } = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  await streamToFile(Body, inputPath);

  // Only 480p rendition
  // const renditions = [
  //   { name: "480p", width: 852, height: 480, bitrate: "1000k" }
  // ];
  const renditions = [
    // { name: "1080p", width: 1920, height: 1080, bitrate: "5000k" },
    // { name: "720p",  width: 1280, height: 720,  bitrate: "2500k" },
    { name: "480p",  width: 852,  height: 480,  bitrate: "1000k" },
  ];

  // Process each rendition
  await Promise.all(renditions.map(async (r) => {
    console.log(`Processing ${r.name}…`);
    const playlistLocal = path.join(tmpDir, `${r.name}.m3u8`);
    const segPrefix = path.join(tmpDir, `segment_${r.name.replace("p","px")}_${chunkIndex}_`);

    // Run FFmpeg to produce one .ts segment per chunk
    const ffcmd = [
      "/opt/bin/ffmpeg",
      "-hide_banner","-y",
      "-i", inputPath,
      "-vf", `scale=w=${r.width}:h=${r.height}`,
      "-c:v", "h264","-b:v", r.bitrate,
      "-c:a", "aac","-b:a", "128k",
      "-hls_time", `${CHUNK_DURATION_SEC}`,
      "-hls_list_size", "0",
      "-hls_flags", "independent_segments",
      "-hls_segment_filename", `${segPrefix}%04d.ts`,
      playlistLocal
    ].join(" ");
    console.log(ffcmd);
    try {
      await exec(ffcmd);
    } catch (e) {
      console.warn(`FFmpeg failed for ${r.name}:`, e.message);
      return;
    }

    // Upload new segment file(s)
    const allFiles = await fs.promises.readdir(tmpDir);
    const newSegs = allFiles.filter(f => f.startsWith(`segment_${r.name.replace("p","px")}_${chunkIndex}_`));
    console.log(`Uploading ${newSegs.length} new ${r.name} segments`);
    await Promise.all(newSegs.map(async file => {
      const body = await fs.promises.readFile(path.join(tmpDir, file));
      const dest = `${HLS_PREFIX}/${sessionId}/${file}`;
      await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: dest, Body: body, ContentType: "video/MP2T" }));
    }));

    // Merge old + new playlist entries with discontinuities
    const variantKey = `${HLS_PREFIX}/${sessionId}/${r.name}.m3u8`;
    let oldText = "";
    try {
      const old = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: variantKey }));
      oldText = await streamToString(old.Body);
    } catch {}

    const newText = await fs.promises.readFile(playlistLocal, "utf8");
    const extract = txt => txt.split("\n").filter(l => l.startsWith("#EXTINF:") || l.endsWith(".ts"));
    const entries = [...extract(oldText), ...extract(newText)];

    // Build {info, file, idx}
    const segments = entries.reduce((acc, line, idx, arr) => {
      if (line.startsWith("#EXTINF:")) {
        acc.push({ info: line, file: arr[idx+1], idx: parseInt(arr[idx+1].split("_")[2], 10) });
      }
      return acc;
    }, []);

    // Deduplicate by filename
    const seen = new Set();
    const unique = segments.filter(s => {
      if (seen.has(s.file)) return false;
      seen.add(s.file);
      return true;
    });

    // Sort by chunk index
    unique.sort((a, b) => a.idx - b.idx);

    // Inject EXT-X-DISCONTINUITY between chunks
    let finalLines = [];
    unique.forEach(({ info, file }, i) => {
      if (i > 0) finalLines.push("#EXT-X-DISCONTINUITY");
      finalLines.push(info, file);
    });

    // Compute new target duration
    const maxDur = unique.reduce((max, s) => {
      const d = parseFloat(s.info.split(":")[1]);
      return Math.max(max, d);
    }, 0);
    const target = Math.ceil(maxDur);

    // Build merged playlist
    const merged = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:${target}
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-INDEPENDENT-SEGMENTS
${finalLines.join("\n")}
#EXT-X-ENDLIST
`;

    await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: variantKey, Body: merged, ContentType: "application/vnd.apple.mpegurl" }));
    console.log(`Updated ${r.name}.m3u8`);
  }));

  // Build master playlist
  console.log("Building master playlist");
  let master = "#EXTM3U\n#EXT-X-VERSION:3\n";
  renditions.forEach(r => {
    const bw = parseInt(r.bitrate, 10) * 1000;
    master += `#EXT-X-STREAM-INF:BANDWIDTH=${bw},RESOLUTION=${r.width}x${r.height}
${r.name}.m3u8
`;
  });
  const masterKey = `${HLS_PREFIX}/${sessionId}/index.m3u8`;
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: masterKey, Body: master, ContentType: "application/vnd.apple.mpegurl" }));
  console.log("Master playlist uploaded");

  return { statusCode: 200 };
};
