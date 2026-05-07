import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const SignIn = ({ authenticateAdmin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // --- ADMIN CHECK ---
    const isAdmin = authenticateAdmin(email, password);
    if (isAdmin) {
      // We save a mock user object so the Navbar and Shop know someone is logged in
      localStorage.setItem("user", JSON.stringify({ email: email, role: 'admin' }));
      setSuccess("Welcome Back, Admin! Redirecting...");
      setTimeout(() => navigate("/admin"), 1500);
      return; 
    }

    setLoading("Logging you in...");

    try {
      const data = new FormData();
      data.append("email", email);
      data.append("password", password);

      const response = await axios.post("https://agnes.alwaysdata.net/api/signin", data);

      if (response.data.user) {
        // Save the real user data from your Flask backend
        localStorage.setItem("user", JSON.stringify(response.data.user));
        setSuccess("Login Successful! Redirecting...");
        setTimeout(() => navigate("/"), 2000);
      } else {
        setError(response.data.message || "Invalid credentials.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Connection error.");
    } finally {
      setLoading("");
    }
  };

  return (
    <div className="container py-5 d-flex justify-content-center mt-5">
      <div className="card shadow-lg p-4 border-0" style={{ maxWidth: '400px', width: '100%', borderRadius: '20px' }}>
        <h2 className="text-center mb-4 fw-bold text-primary">Sign In</h2>
        
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="small fw-bold text-muted">Email Address</label>
            <input 
              type="email" 
              className="form-control bg-light border-0" 
              placeholder="name@example.com"
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required
            />
          </div>

          <div className="mb-4">
            <label className="small fw-bold text-muted">Password</label>
            <div className="input-group">
              <input 
                type={showPassword ? "text" : "password"} 
                className="form-control bg-light border-0" 
                placeholder="••••••••"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required
              />
              <button 
                className="btn btn-light border-0" 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-100 py-2 fw-bold shadow-sm"
            disabled={loading !== ""}
          >
            {loading ? "Verifying..." : "Sign In"}
          </button>
        </form>

        <p className="mt-4 text-center small text-muted">
          New to Shofy? <Link to="/signup" className="text-primary fw-bold text-decoration-none">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default SignIn;