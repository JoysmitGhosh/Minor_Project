import React from "react";
import "../App.css";
import DarkVeil from '../Animations/DarkVeil/DarkVeil';


export default function HomePage() {

  const role = sessionStorage.getItem("role"); 

  // Decide redirect path
  let redirectPath = "/signup";
  if (role === "student") {
    redirectPath = "/mode";
  } else if (role === "teacher") {
    redirectPath = "/teacher";
  }

  return (
     <div className="home_container">
      <div style={{ width: '100%', height: '90vh', position: 'absolute' }}>
      <DarkVeil/>
      </div>
      <div className="main">
        
        <h2 className="heading">Get Ready for Your Next Interview</h2>
        <p className="paragraph">
          Practice with AI-powered mock interviews tailored to your job role. Improve your answers, get feedback, and boost your confidence.
        </p>
        <a href={redirectPath}>
        <button className="button">
          Start Interview
        </button>
        </a>
      </div>
      
    </div>
  );
}
