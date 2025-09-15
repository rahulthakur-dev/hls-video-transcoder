// frontend/src/components/HlsPlayer.jsx
import { useRef, useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
// NOTE: you can keep this static import or switch to dynamic import inside useEffect.
// Static keeps things simple for now:
import Hls from 'hls.js';

export default function HlsPlayer() {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [searchParams] = useSearchParams();
  

  // Prefer not to reassign `url`; compute a stable src
  const defaultUrl =
    'https://cloudfront.rahulthakur.dev/recordings/hls/e9cf47a4-8e94-4960-b482-222382a83b3a/index.m3u8?Expires=1756097777&Key-Pair-Id=K3951GXPFU3R3T&Signature=MeWZDKsrdSuDRv-JrDOd5R2-uaIZCFi1tg2E-uN6u5m~~QFTPx67QAGOzmWVXfJY1Gsw6F3oPiIelgb8n7pZgr9BvsTtnoK5ofqsSTpjddmLCCS3jADFdX2D~3brRfSL9R3UqW8C0xQ4wM2noHbxgwW~LHS47XG8xQl8UYB2n9ggLdv721ua~Ss6PEUKsryHrv4xfcIEcG3c53jgSh1-~zCBfLkLQX5O6tc7YGGyJDrAkzbfg3QtgSDiJCWD~h1-FZnC8IrnB3D0ti2iYAUHFSZJPzPR1ilZtrHCHPzfrv65bv8BwTf98UaBkD2cqmNW9~WpTA6ipPPR4bfSj~Ghpw__';
  const src = useMemo(() => searchParams.get('url') || defaultUrl, [searchParams]);

  const [levels, setLevels] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return () => {};

    // Clean up any previous instance before creating a new one
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {}
      hlsRef.current = null;
    }

    // Extract the query string once (for signed URLs) to append to sub-requests
    const qi = src.indexOf('?');
    const queryString = qi !== -1 ? src.substring(qi) : '';

    // Safari native HLS
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.play().catch(() => {});
      return () => {
        try {
          video.pause();
          video.removeAttribute('src');
          video.load();
        } catch {}
      };
    }

    // hls.js path
    if (Hls.isSupported()) {
      const hls = new Hls({ capLevelToPlayerSize: true });
      hlsRef.current = hls;

      // Append the signed query to level and fragment requests (avoid double-appending)
      hls.on(Hls.Events.LEVEL_LOADING, (_evt, data) => {
        if (queryString && data?.url && !data.url.includes('?')) {
          data.url = data.url + queryString;
        }
      });
      hls.on(Hls.Events.FRAG_LOADING, (_evt, data) => {
        if (queryString && data?.frag?.url && !data.frag.url.includes('?')) {
          data.frag.url = data.frag.url + queryString;
        }
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const available = hls.levels.map((l, i) => ({
          index: i,
          width: l.width,
          height: l.height,
          bitrate: l.bitrate,
        }));
        setLevels(available);
        setCurrentLevel(hls.currentLevel ?? -1);

        // attempt playback
        video.muted = true; // guarantee autoplay
        video.play().catch(err => {
          console.warn("Autoplay failed:", err);
        });
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_evt, data) => {
        if (typeof data?.level === 'number') setCurrentLevel(data.level);
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data?.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              try { hls.destroy(); } catch {}
              hlsRef.current = null;
              break;
          }
        }
      });

      hls.loadSource(src);
      hls.attachMedia(video);
    }

    // Synchronous cleanup
    return () => {
      try {
        if (hlsRef.current && typeof hlsRef.current.destroy === 'function') {
          hlsRef.current.destroy();
        }
      } catch {}
      hlsRef.current = null;
    };
  }, [src]);

  const handleQualityChange = (e) => {
    const lvl = parseInt(e.target.value, 10);
    const hls = hlsRef.current;
    if (hls) {
      hls.currentLevel = lvl; // -1 = auto
      setCurrentLevel(lvl);
    }
  };

  const handleRateChange = (e) => {
    const rate = parseFloat(e.target.value);
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
  };

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
      <div className="aspect-video rounded-xl bg-slate-900 relative overflow-hidden">
        <video
          ref={videoRef}
          className="h-full w-full bg-black"
          controls
          playsInline
          muted // ✅ ensures autoplay works
          autoPlay // ✅ tell browser to start playback
          aria-label="HLS stream player"
        />
      </div>

      {/* Controls row */}
      <div className="mt-4 grid gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2 text-xs text-slate-300">
          <span className="px-2 py-1 rounded bg-white/5 border border-white/10">HLS</span>
          <span className="px-2 py-1 rounded bg-white/5 border border-white/10">ABR</span>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <label className="text-sm text-slate-300 inline-flex items-center gap-2">
            Quality
            <select
              className="bg-slate-800 border border-white/10 rounded px-2 py-1 text-white text-sm"
              value={currentLevel}
              onChange={handleQualityChange}
            >
              <option value={-1}>Auto</option>
              {levels.map((l) => (
                <option key={l.index} value={l.index}>
                  {l.width}×{l.height} ({Math.round(l.bitrate / 1000)} kbps)
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm text-slate-300 inline-flex items-center gap-2">
            Speed
            <select
              className="bg-slate-800 border border-white/10 rounded px-2 py-1 text-white text-sm"
              value={playbackRate}
              onChange={handleRateChange}
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}