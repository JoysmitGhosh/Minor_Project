import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function useFileUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [roles, setRoles] = useState([]);   // <-- store suggested roles
  const [selectedRole, setSelectedRole] = useState(""); // <-- chosen role
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage("");
    setRoles([]);  // reset roles when new file is picked
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first!");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/upload/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const result = await response.json();

      // ✅ update roles instead of just message
      if (result.suggested_roles && result.suggested_roles.length > 0) {
        setRoles(result.suggested_roles);
        setMessage("Upload successful! Please choose a role.");
      } else {
        setMessage("Upload successful but no roles found.");
      }

    } catch (error) {
      console.error("Error uploading file:", error);
      setMessage("Upload failed. Check server or URL.");
    } finally {
      setUploading(false);
    }
  };

  const handleRoleSelection = async () => {
    if (!selectedRole) {
      setMessage("Please select a role first!");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const response = await fetch('http://127.0.0.1:8000/get_role/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selected_role: selectedRole })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Failed to fetch questions");

      // Store questions and role in sessionStorage to pass to exam page
      sessionStorage.setItem("questions", JSON.stringify(data.questions));
      sessionStorage.setItem("selectedRole", selectedRole);

      // Navigate to exam page
      window.location.href = '/qna'; // or use useNavigate()
    } catch (err) {
      console.error(err);
      setMessage(err.message || "Failed to fetch questions");
    } finally {
      setUploading(false);
    }
  };


  return {
    file,
    uploading,
    message,
    roles,
    selectedRole,
    setSelectedRole,
    handleFileChange,
    handleUpload,
  };
}




