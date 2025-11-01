import React, { useState } from 'react';

function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/accounts/signup/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data ? JSON.stringify(data) : response.statusText;
        setMessage({ type: 'error', text: `Registration failed: ${errorMsg}` });
      } else {
        setMessage({ type: 'success', text: 'Registration successful! Please Log in.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: `Registration failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        width: '350px',
        margin: '50px auto',
        padding: '20px',
        border: '1px solid #ccc',
        borderRadius: '8px',
        backgroundColor: '#fff',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <h2 style={{ marginBottom: '10px' }}>Create Account</h2>
      <p style={{ marginBottom: '20px', color: '#555' }}>Join our platform to get started.</p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="signup-username" style={{ display: 'block', marginBottom: '5px' }}>
            Username
          </label>
          <input
            id="signup-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="signup-email" style={{ display: 'block', marginBottom: '5px' }}>
            Email Address
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="signup-password" style={{ display: 'block', marginBottom: '5px' }}>
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: loading ? '#999' : '#007BFF',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Signing Up...' : 'Sign Up'}
        </button>
      </form>

      {message.text && (
        <div
          style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor:
              message.type === 'error'
                ? '#f8d7da'
                : message.type === 'success'
                ? '#d4edda'
                : '#fff3cd',
            color:
              message.type === 'error'
                ? '#721c24'
                : message.type === 'success'
                ? '#155724'
                : '#856404',
          }}
        >
          {message.text}
        </div>
      )}

      {/* Simple hyperlink instead of React Router Link */}
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <span style={{ color: '#555' }}>Already have an account? </span>
        <a href="/login" style={{ color: '#007BFF', textDecoration: 'none' }}>
          LogIn
        </a>
      </div>
    </div>
  );
}

export default Signup;

