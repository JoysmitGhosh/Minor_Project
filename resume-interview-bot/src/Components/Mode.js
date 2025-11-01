import React, { useState } from "react";
import "../App.css";
import useFileUpload from './FileUpload';
import useDropdownSender from "./Job_role";
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useNavigate } from "react-router-dom";

export default function ModePage() {

  const [show, setShow] = useState(false);
  const [show2, setShow2] = useState(false);

  const navigate = useNavigate();

  // File upload hook (CV upload + suggested roles)
  const {
    file,
    uploading,
    message,
    roles,
    selectedRole,
    setSelectedRole,
    handleFileChange,
    handleUpload
  } = useFileUpload();

  // Manual role selection hook
  const {
    selectedOption,
    handleChange,
    handleSubmit,
    submitting,
    message: dropdownMessage
  } = useDropdownSender();

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleClose2 = () => setShow2(false);
  const handleShow2 = () => setShow2(true);

  // When user selects a role after CV upload
const handleRoleSelection = async () => {
  if (!selectedRole) {
    alert("Please select a role!");
    return;
  }

  setShow(false);

  try {
    const response = await fetch("http://127.0.0.1:8000/get_role/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ selected_role: selectedRole })
    });

    const data = await response.json();

    if (response.ok) {
      // Navigate to question page with generated questions
      navigate("/qna", {
        state: {
          role: selectedRole,
          questions: data.questions
        }
      });
    } else {
      alert("Failed to generate questions. Try again.");
      console.error(data);
    }
  } catch (err) {
    console.error(err);
    alert("Error generating questions.");
  }
};



  return (
    <div className="home_container">
      <div className="main">
        <h2 className="heading">Select One of the methods to display your skills</h2>
        <p className="paragraph">
          You can select manual entry or upload your CV to extract skills and take the examination based on them.
        </p>
        <div>
          <button className="button2" onClick={handleShow}>
            Upload CV
          </button>

          <button className="button2" onClick={handleShow2}>
            Choose Role
          </button>
        </div>

        {/* First Modal: CV Upload + Suggested Roles */}
        <Modal show={show} onHide={handleClose}>
          <Modal.Header closeButton>
            <Modal.Title>Upload Your CV</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <input type="file" accept=".pdf" onChange={handleFileChange} />
            {message && <div className="mt-3 alert alert-info">{message}</div>}

            {/* Show suggested roles after CV is analyzed */}
            {roles.length > 0 && (
              <div className="mt-4">
                <label className="block mb-2 font-semibold">Select a role from suggestions:</label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="form-control"
                >
                  <option value="">-- Choose Role --</option>
                  {roles.map((role, idx) => (
                    <option key={idx} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            )}
          </Modal.Body>

          <Modal.Footer>
            {/* Upload button visible until roles are available */}
            {roles.length === 0 && (
              <Button variant="primary" onClick={handleUpload} disabled={uploading}>
                {uploading ? "Uploading..." : "Upload"}
              </Button>
            )}

            {/* Continue button once roles appear */}
            {roles.length > 0 && (
              <Button variant="success" onClick={handleRoleSelection}>
                Continue
              </Button>
            )}

            <Button variant="secondary" onClick={handleClose}>Close</Button>
          </Modal.Footer>
        </Modal>

        {/* Second Modal: Manual Role Selection */}
        <Modal show={show2} onHide={handleClose2}>
          <Modal.Header closeButton>
            <Modal.Title>Select Job Role</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <select value={selectedOption} onChange={handleChange} className="form-control">
              <option value="">-- Choose Role --</option>
              <option value="Web Developer">Web Developer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="Manager">Manager</option>
            </select>
            {dropdownMessage && <div className="mt-3 alert alert-info">{dropdownMessage}</div>}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose2}>Close</Button>
            <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
}
