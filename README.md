# 🎥 Capstone Project – Real-Time Screen & Audio Recording Platform

A **serverless, AWS-native video collaboration platform** that enables users to record screen + audio directly from the browser and stream it live using **HLS (HTTP Live Streaming)** while the recording is still in progress.

---

## 🚀 Features

- **Browser Recording**  
  - Screen + audio capture using the `MediaRecorder` API.  
  - Chunks video in near real-time (e.g., 10–20s).  

- **Real-Time Upload**  
  - Directly uploads chunks to **Amazon S3** using pre-signed URLs.  

- **Live Transcoding**  
  - AWS Lambda (with FFmpeg) processes chunks into **HLS segments (`.ts`)**.  
  - Dynamically updates `.m3u8` playlists for **live playback**.  

- **Scalable Architecture**  
  - Serverless, built with AWS-native services (S3, Lambda, CloudFront, Cognito).  
  - Supports adaptive bitrate streaming (1080p/720p/480p).  

- **Secure Access**  
  - CloudFront signed URLs prevent direct S3 exposure.  
  - OAuth2 PKCE authentication with **Amazon Cognito**.  

---

## 🏗️ Architecture

![Architecture Diagram](images/architecture.jpeg)

---

## 📂 Folder Structure

```
capstone-project/
│── frontend/              # React app (MediaRecorder, HLS.js)
│── backend/               # (Optional) Node.js for presigned URLs
│── lambda/                # AWS Lambda (FFmpeg processing)
│── s3-bucket/             # Stores chunks, segments, and playlists
│── docs/
│   └── architecture.png   # Architecture diagram
│── README.md
```

---

## ⚙️ Tech Stack

![AWS](images/aws.png)
![React](images/react.png)
![Node](images/node.png)
![FFmpeg](images/ffmpeg.png)

- **Frontend:** React.js, MediaRecorder API, HLS.js  
- **Backend:** Node.js (optional for presigned URLs)  
- **Cloud Services:** AWS S3, Lambda, CloudFront, Cognito  
- **Transcoding:** FFmpeg on AWS Lambda  
- **Streaming Format:** HLS with adaptive bitrate  

---

## ▶️ Demo Player Example

![Demo Player](images/player.png)

```html
<video id="player" controls autoplay>
  <source src="https://your-cloudfront-url/path/playlist.m3u8" type="application/x-mpegURL">
</video>
<script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
<script>
  const video = document.getElementById('player');
  if (Hls.isSupported()) {
    const hls = new Hls();
    hls.loadSource(video.querySelector('source').src);
    hls.attachMedia(video);
  }
</script>
```

---

## 📌 Future Enhancements

- Multi-user collaboration  
- Real-time chat & comments  
- Video editing workspace in-browser  

---

## 👤 Author

**Rahul Thakur**  
- [GitHub](https://github.com/rahulthakur-dev)  
- [LinkedIn](https://www.linkedin.com/in/rahulthakur-dev/)  
