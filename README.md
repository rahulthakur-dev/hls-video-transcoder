# 🎥 Realtime Video Transcoder

A serverless, AWS-native platform to **record screen + audio in the browser**, upload in real time, and **transcode to HLS** for live playback.

---

## 🚀 Key Features
- Screen + audio recording via **MediaRecorder API**
- Chunked upload to **Amazon S3** with pre-signed URLs
- **AWS Lambda + FFmpeg** for live transcoding to HLS segments
- Progressive `.m3u8` playlist updates for **watch-while-recording**
- **CloudFront + Cognito** for secure, scalable delivery

---

## 🏗️ Architecture
![Architecture](images/architecture.jpeg)

---

## 📂 Structure
```
realtime-video-transcoder/
├── frontend/     # React (MediaRecorder, HLS.js player)
├── backend/      # Node.js (optional presigned URLs)
├── lambda/       # AWS Lambda (FFmpeg processing)
├── s3-bucket/    # Segments + playlists
└── README.md
```

---

## ⚙️ Tech Stack
- **Frontend:** React.js, HLS.js
- **Backend:** Node.js (optional)
- **Cloud:** AWS S3, Lambda, CloudFront, Cognito
- **Processing:** FFmpeg
- **Streaming:** HLS (adaptive bitrate)

---

## ▶️ Demo Player
```html
<video id="player" controls autoplay>
  <source src="https://your-cloudfront-url/playlist.m3u8" type="application/x-mpegURL">
</video>
<script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
<script>
  const hls = new Hls();
  hls.loadSource("https://your-cloudfront-url/playlist.m3u8");
  hls.attachMedia(document.getElementById("player"));
</script>
```

---

## 📌 Future Scope
- Adaptive bitrate with multiple renditions
- Team collaboration features
- In-browser editing

---

## 👤 Author
**Rahul Thakur**  
[GitHub](https://github.com/rahulthakur-dev) | [LinkedIn](https://www.linkedin.com/in/rahulthakur-dev/)
