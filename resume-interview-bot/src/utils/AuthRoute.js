import React from "react";
import { Navigate } from "react-router-dom";

export default function AuthRoute({ children, allowedRoles }) {
  const token = sessionStorage.getItem("access"); // JWT token
  const role = sessionStorage.getItem("role");   // user role

  // If no token, send to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If role not allowed, send to unauthorized page
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // If everything is fine, render children
  return children;
}
