import { useRef, useState } from 'react';
import { useEffect } from 'react'; // Add to top if not present
import { uploadToS3 } from '../utils/S3Client';

function Recorder() {
  const recorderRef = useRef(null);
  const initSegmentRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState(null);
  const sessionIdRef = useRef(null);
  const chunkIndexRef = useRef(0);
  const [sessionId, setSessionId] = useState(null);
  const hasReceivedInitSegment = useRef(false);

  // put these near your other refs/state
  const audioCtxRef = useRef(null);
  const composedStreamRef = useRef(null);
  const displayStreamRef = useRef(null);
  const micStreamRef = useRef(null);

  const pickMime = () => {
    const mp4 = 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"';
    const webm = 'video/webm;codecs=vp8,opus';
    if (MediaRecorder.isTypeSupported(mp4)) return mp4;    // good for your fMP4 flow if supported
    if (MediaRecorder.isTypeSupported(webm)) return webm;  // reliable fallback
    return '';
  };


// Add these to your component's state
const [timer, setTimer] = useState(0);
const [countdownActive, setCountdownActive] = useState(false);
const [generatedUrl, setGeneratedUrl] = useState(null);

  // Countdown effect
  useEffect(() => {
    if (countdownActive && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else if (countdownActive && timer === 0) {
      setCountdownActive(false);
      // Now trigger the actual fetch
      fetch('http://localhost:3000/api/generate-cdn', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: `https://cloudfront.rahulthakur.dev/recordings/hls/${sessionIdRef.current}/index.m3u8`,
          ttlSeconds: 3600
        })
      })
        .then(r => r.json())
        .then(data => {
          if (data.url) setGeneratedUrl(data.url);
        })
        .catch(err => console.error('CDN link error:', err));
    }
  }, [countdownActive, timer]);


  
  // const handleStart = async () => {
  //   try {
  //     // Initialize a new recording session and get its ID
  //     const initRes = await fetch('http://localhost:3000/init_recording', {
  //       method: 'POST',
  //       credentials: 'include'
  //     });
  //     const { session_id } = await initRes.json();
  //     sessionIdRef.current = session_id;
  //     setSessionId(session_id);
  //     chunkIndexRef.current = 0;
  //     hasReceivedInitSegment.current = false;
  //     initSegmentRef.current = null;

  //     const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
  //     const mimeType = 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"';
  //     if (!MediaRecorder.isTypeSupported(mimeType)) {
  //       setError('fMP4 not supported in this browser');
  //       return;
  //     }
  //     const recorder = new MediaRecorder(stream, { mimeType });
  //     recorderRef.current = recorder;

  //     recorder.ondataavailable = async (e) => {
  //       if (e.data && e.data.size > 0) {
  //         console.log(`Received chunk ${chunkIndexRef.current}, size: ${e.data.size}`);
          
  //         if (!hasReceivedInitSegment.current) {
  //           // First chunk contains init segment + first media data
  //           // We need to extract and store the init segment separately
  //           initSegmentRef.current = e.data;
  //           hasReceivedInitSegment.current = true;
            
  //           // Upload the first chunk as-is (contains init + first media data)
  //           try {
  //             const index = chunkIndexRef.current++;
  //             await uploadToS3(e.data, sessionIdRef.current, index);
  //             console.log(`Uploaded first chunk with index ${index}`);
  //           } catch (uploadErr) {
  //             console.error('Upload error:', uploadErr);
  //             setError('Upload failed: ' + uploadErr.message);
  //           }
  //         } else {
  //           // Subsequent chunks: prepend init segment for standalone playback
  //           const blobToSend = new Blob([initSegmentRef.current, e.data], { type: e.data.type });
            
  //           try {
  //             const index = chunkIndexRef.current++;
  //             await uploadToS3(blobToSend, sessionIdRef.current, index);
  //             console.log(`Uploaded chunk with index ${index}`);
  //           } catch (uploadErr) {
  //             console.error('Upload error:', uploadErr);
  //             setError('Upload failed: ' + uploadErr.message);
  //           }
  //         }
  //       }
  //     };

  //     recorder.start(10000); // Emit 10-second slices
  //     setRecording(true);
  //     setError(null);
  //   } catch (err) {
  //     console.error('Error starting recording:', err);
  //     setError('Failed to start recording');
  //   }
  // };
  //   const handleStop = () => {
  //   console.log('Stop clicked');
  //   if (recorderRef.current?.state === 'recording') {
  //     recorderRef.current.stop();
  //     setRecording(false);
  //     console.log('Recording stopped');
  //     const stream = recorderRef.current.stream;
  //     if (stream) stream.getTracks().forEach((t) => t.stop());
  //   }
  // };

  const handleStart = async () => {
  try {
    // --- create session (unchanged) ---
    const initRes = await fetch('http://localhost:3000/init_recording', {
      method: 'POST',
      credentials: 'include'
    });
    const { session_id } = await initRes.json();
    sessionIdRef.current = session_id;
    setSessionId(session_id);
    chunkIndexRef.current = 0;
    hasReceivedInitSegment.current = false;
    initSegmentRef.current = null;

    // --- capture display (ask user to share a TAB and tick "Share tab audio" for system audio) ---
    const displayStream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 30 },
      audio: true
    });
    displayStreamRef.current = displayStream;

    // --- capture microphone (always) ---
    let micStream = null;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
    } catch (e) {
      console.warn('Mic permission denied/unavailable:', e);
    }
    micStreamRef.current = micStream;

    // --- prepare audio graph to mix system + mic ---
    const sysTrack = displayStream.getAudioTracks()[0] || null; // present only if user shared tab w/ audio (Chrome/Edge)
    const micTrack = micStream?.getAudioTracks()[0] || null;

    let mixedAudioTrack = null;
    if (sysTrack || micTrack) {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = audioCtx;
      const dest = audioCtx.createMediaStreamDestination();

      if (sysTrack) {
        const sysSource = audioCtx.createMediaStreamSource(new MediaStream([sysTrack]));
        sysSource.connect(dest);
      }
      if (micTrack) {
        const micSource = audioCtx.createMediaStreamSource(new MediaStream([micTrack]));
        micSource.connect(dest);
      }
      mixedAudioTrack = dest.stream.getAudioTracks()[0] || null;
    }

    // --- compose final stream: video (display) + mixed audio ---
    const composed = new MediaStream();
    const videoTrack = displayStream.getVideoTracks()[0];
     if (videoTrack) {
        videoTrack.onended = () => {
          // This ensures that clicking the browser's "Stop" button
          // also triggers our application's cleanup and state update.
          handleStop();
        };
      }
    if (videoTrack) composed.addTrack(videoTrack);
    if (mixedAudioTrack) composed.addTrack(mixedAudioTrack);
    composedStreamRef.current = composed;

    // --- recorder setup (keeps your upload logic) ---
    const mimeType = pickMime();
    if (!mimeType) {
      setError('This browser cannot record MP4 or WebM.');
      return;
    }

    const recorder = new MediaRecorder(composed, { mimeType });
    recorderRef.current = recorder;

    recorder.ondataavailable = async (e) => {
      if (!e.data || e.data.size === 0) return;

      try {
        let blobToSend = e.data;

        if (mimeType.startsWith('video/mp4')) {
          if (!hasReceivedInitSegment.current) {
            initSegmentRef.current = e.data;           // MP4 init in first chunk
            hasReceivedInitSegment.current = true;
          } else {
            // prepend init so chunks are standalone (your Lambda expects chunkwise processing)
            blobToSend = new Blob([initSegmentRef.current, e.data], { type: e.data.type });
          }
        }
        // For WebM, just send the chunk as-is. Ensure your backend/FFmpeg path handles WebM->HLS.

        const index = chunkIndexRef.current++;
        await uploadToS3(blobToSend, sessionIdRef.current, index);
        // console.log('Uploaded chunk', index);
      } catch (err) {
        console.error('Upload error:', err);
        setError('Upload failed: ' + (err?.message || err));
      }
    };

    recorder.start(10_000); // 10s slices
    setRecording(true);
    setError(null);
  } catch (err) {
    console.error('Error starting recording:', err);
    setError('Failed to start recording');
  }
};

const handleStop = () => {
  if (recorderRef.current?.state === 'recording') {
    recorderRef.current.stop();
    setRecording(false);
  }

  // stop tracks
  [composedStreamRef.current, displayStreamRef.current, micStreamRef.current]
    .filter(Boolean)
    .forEach((s) => s.getTracks().forEach((t) => t.stop()));

  // close audio context
  if (audioCtxRef.current && typeof audioCtxRef.current.close === 'function') {
    audioCtxRef.current.close().catch(() => {});
  }

  // clear refs
  recorderRef.current = null;
  composedStreamRef.current = null;
  displayStreamRef.current = null;
  micStreamRef.current = null;
  audioCtxRef.current = null;
};


// Updated handler
const handleGenerateLink = () => {
  if (!sessionIdRef.current) return;
  setGeneratedUrl(null);
  setTimer(20);
  setCountdownActive(true);
};

  return (
  <div className="p-6 text-center text-white">
    <h2 className="text-xl font-semibold mb-4">🎥 Screen + Audio Recorder</h2>

    {error && <p className="text-red-400 mb-3">{error}</p>}
    {sessionId && (
      <p className="text-sm text-slate-400 mb-3">
        <span className="font-medium text-slate-200">Session ID:</span> {sessionId}
      </p>
    )}

    {/* action buttons */}
    <div className="flex justify-center gap-3 mb-5 flex-wrap">
      {!recording ? (
        <button
          onClick={handleStart}
          className="px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 transition text-sm font-semibold shadow"
        >
          ▶️ Start Recording
        </button>
      ) : (
        <button
          onClick={handleStop}
          className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 transition text-sm font-semibold shadow"
        >
          ⏹ Stop Recording
        </button>
      )}

      {!recording && sessionId && (
        <button
          onClick={handleGenerateLink}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 transition text-sm font-semibold shadow"
        >
          🔗 Generate Link
        </button>
      )}
    </div>

    {/* countdown */}
    {countdownActive && (
      <p className="text-sm text-amber-400 mb-3">
        Generating secure URL in {timer} seconds...
      </p>
    )}

    {/* generated URL */}
    {generatedUrl && (
      <div className="mt-4">
        <p className="text-sm text-slate-300 mb-2">Generated URL:</p>
        <a
          href={`/player?url=${encodeURIComponent(generatedUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-blue-400 hover:text-blue-300 underline text-sm"
        >
          {generatedUrl}
        </a>
      </div>
    )}
  </div>
);
}

export default Recorder;