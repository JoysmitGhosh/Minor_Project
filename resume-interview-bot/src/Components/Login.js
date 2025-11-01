import React, { useState } from "react";
import { Navigate } from "react-router-dom";

function LogIn() {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [redirectPath, setRedirectPath] = useState(null); // store where to go after login

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/accounts/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage({ type: "error", text: data?.detail || "Login failed" });
      } else {
        // store tokens + role
        sessionStorage.setItem("access", data.access);
        sessionStorage.setItem("refresh", data.refresh);
        sessionStorage.setItem("email", data.email);
        sessionStorage.setItem("name", data.name);
        sessionStorage.setItem("role", data.role);

        setMessage({ type: "success", text: "Login successful!" });

        // ✅ set the redirect path instead of returning Navigate
        if (data.role === "student") {
          setRedirectPath("/mode");
        } else if (data.role === "teacher") {
          setRedirectPath("/teacher");
        } else {
          setRedirectPath("/");
        }
      }
    } catch (err) {
      setMessage({ type: "error", text: `Log in failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  // ✅ If redirectPath is set, Navigate will render
  if (redirectPath) {
    return <Navigate to={redirectPath} replace />;
  }

  return (
    <div style={{ maxWidth: "350px", margin: "auto", padding: "20px" }}>
      <h2>Log In</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            background: "#007BFF",
            color: "#fff",
          }}
        >
          {loading ? "Logging In..." : "Log In"}
        </button>
      </form>

      {message.text && (
        <div
          style={{
            marginTop: "15px",
            padding: "10px",
            background: message.type === "error" ? "#f8d7da" : "#d4edda",
          }}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}

export default LogIn;


