import React, { useState } from "react";
import "./login.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [disp, Setdisp] = useState("");
  const [names, Setnames] = useState({
    email: "",
    password: "",
  });

  const change = (e) => {
    const { name, value } = e.target;
    Setnames(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlesubmit = async (e) => {
    e.preventDefault();
    try {
      const geted = await fetch('http://localhost:4000/login', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(names)
      });
      const data = await geted.json();
      if (data.token) {
        // Use AuthContext to update authentication state
        login(data.token, data.user);
        
        if (data.user.role === "admin") {
          navigate("/admindashboard");
        } else if (data.user.role === "authorized") {
          navigate("/userprofile");
        } else {
          navigate("/private-home");
        }
      }
      Setdisp(data.message);
    } catch (event) {
      console.log("Error happens");
      Setdisp("Login failed. Please try again.");
    }
  };
  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Login</h2>
        <form className="login-form" onSubmit={handlesubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" name="email" value={names.email} onChange={change}/>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Enter your password" name="password" value={names.password} onChange={change}/>
          </div>

          <button className="login-btn">Login</button>
        </form>

        <p className="login-footer">
          Don't have an account?
          <Link to ='/register' className="link" >Sign Up</Link>
        </p>
        <span>{disp}</span>
      </div>
    </div>
  );
}
