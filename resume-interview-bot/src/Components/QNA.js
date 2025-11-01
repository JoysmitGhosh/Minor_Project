import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { apiRequest } from "../utils/api"; // adjust path as needed

const QuestionForm = () => {
  const location = useLocation();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(300); // 5 min = 300 seconds
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const intervalRef = useRef(null);
  const timerRef = useRef(null);

  // Load questions
  useEffect(() => {
    if (location.state?.questions && Array.isArray(location.state.questions)) {
      setQuestions(location.state.questions);
    } else {
      console.warn("No valid questions found in navigation state.");
    }
  }, [location.state]);

  // Webcam + frame sending
  useEffect(() => {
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

    async function sendFrame() {
      if (!videoRef.current) return;

      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg")
      );
      const formData = new FormData();
      formData.append("frame", blob);
      formData.append("email", sessionStorage.getItem("email") || "unknown");

      try {
        await fetch("http://127.0.0.1:8000/monitor-frame/", {
          method: "POST",
          body: formData,
        });
      } catch (error) {
        console.error("Error sending frame:", error);
      }
    }

    intervalRef.current = setInterval(sendFrame, 10000); // every 10s

    return () => clearInterval(intervalRef.current);
  }, []);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleSubmitAuto(); // auto-submit when time ends
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  const handleChange = (index, value) => {
    setAnswers((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  const handleSubmitAuto = async () => {
    const formattedAnswers = questions.map((q, i) => ({
      question: q,
      answer: answers[i] || "NA", // unanswered -> NA
    }));

    try {
      const email = sessionStorage.getItem("email");
      const response = await apiRequest("http://127.0.0.1:8000/evaluate-answers/", {
        method: "POST",
        body: JSON.stringify({
          email: email || "Unknown",
          role: location.state?.role || "Unknown",
          responses: formattedAnswers,
        }),
      });

      const result = await response.json();
      alert(`Time’s up! Auto-submitted.\nYour score: ${result.score}/10`);

      // stop camera
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }

      clearInterval(intervalRef.current);
      navigate("/");
    } catch (error) {
      console.error("Error submitting answers:", error);
      alert("Submission failed.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearInterval(timerRef.current); // stop timer

    const formattedAnswers = questions.map((q, i) => ({
      question: q,
      answer: answers[i] || "NA", // unanswered -> NA
    }));

    try {
      const email = sessionStorage.getItem("email");
      const response = await apiRequest("http://127.0.0.1:8000/evaluate-answers/", {
        method: "POST",
        body: JSON.stringify({
          email: email || "Unknown",
          role: location.state?.role || "Unknown",
          responses: formattedAnswers,
        }),
      });

      const result = await response.json();
      alert(`Your overall score: ${result.score}/10`);

      // stop camera
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }

      clearInterval(intervalRef.current);
      navigate("/");
    } catch (error) {
      console.error("Error submitting answers:", error);
      alert("Submission failed.");
    }
  };

  // Format time mm:ss
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "800px",
        margin: "30px auto",
        backgroundColor: "#f9f9f9",
        borderRadius: "8px",
        border: "1px solid #ccc",
        position: "relative",
      }}
    >
      {/* ✅ Webcam feed in top-right */}
      <div
        style={{
          position: "fixed",
          top: "80px",
          right: "20px",
          zIndex: 1000,
          backgroundColor: "#fff",
          padding: "5px",
          border: "2px solid #000",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0,0,0,0.3)",
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "200px",
            height: "150px",
            borderRadius: "8px",
          }}
        />
        <p style={{ fontSize: "12px", textAlign: "center", marginTop: "5px" }}>
          Monitoring
        </p>
      </div>

      {/* ✅ Timer */}
      <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
        Answer All Questions
      </h2>
      <p style={{ textAlign: "center", fontWeight: "bold", color: "red" }}>
        Time Left: {formatTime(timeLeft)}
      </p>

      <form onSubmit={handleSubmit}>
        {questions.map((question, index) => (
          <div key={index} style={{ marginBottom: "25px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "10px",
                fontWeight: "600",
              }}
            >
              {index + 1}. {question}
            </label>
            <textarea
              style={{
                width: "100%",
                height: "100px",
                padding: "10px",
                fontSize: "16px",
                borderRadius: "4px",
                border: "1px solid #aaa",
              }}
              value={answers[index] || ""}
              onChange={(e) => handleChange(index, e.target.value)}
              required
            />
          </div>
        ))}
        <button
          type="submit"
          style={{
            backgroundColor: "#28a745",
            color: "#fff",
            padding: "12px 24px",
            border: "none",
            borderRadius: "5px",
            fontSize: "16px",
            cursor: "pointer",
            display: "block",
            margin: "20px auto 0",
          }}
        >
          Submit
        </button>
      </form>
    </div>
  );
};

export default QuestionForm;


