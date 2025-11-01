import React, { useEffect, useRef } from "react";

export default function Monitor_Cam() {
  const videoRef = useRef(null);

  useEffect(() => {
    // Ask for webcam permission
    async function startVideo() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    }

    startVideo();

    // Function to capture frame and send to backend
    async function sendFrame() {
      if (!videoRef.current) return;

      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert frame to blob
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg"));

      const formData = new FormData();
      formData.append("frame", blob);

      try {
        const res = await fetch("http://127.0.0.1:8000/monitor-frame/", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        console.log("Monitoring result:", data);
      } catch (error) {
        console.error("Error sending frame:", error);
      }
    }

    // Send frame every 3 seconds
    const interval = setInterval(sendFrame, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h3>Exam Face Monitoring</h3>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: "320px",
          height: "240px",
          border: "2px solid black",
          borderRadius: "8px",
        }}
      />
    </div>
  );
}
