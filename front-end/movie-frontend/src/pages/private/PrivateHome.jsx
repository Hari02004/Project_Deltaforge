import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./PrivateHome.css";

import { FiHome, FiUpload, FiFileText, FiLogOut, FiArrowRight } from "react-icons/fi";

export default function PrivateHome() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
      return;
    }
    // Fetch user profile
    loadProfile();
  }, [isAuthenticated, navigate]);

  const loadProfile = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:4000/user/profile", {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json();
      if (data.user) {
        setProfile(data.user);
      }
    } catch (error) {
      console.log("Error fetching profile:", error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const features = [
    {
      icon: <FiUpload className="feature-icon" />,
      title: "Upload Notes",
      description: "Upload and organize your study notes easily",
      action: () => navigate("/upload"),
      color: "#3498db",
    },
    {
      icon: <FiFileText className="feature-icon" />,
      title: "All Files",
      description: "Access and manage all your uploaded files",
      action: () => navigate("/files"),
      color: "#9b59b6",
    },
  ];

  return (
    <div className="private-home">
      {/* Header */}
      <header className="private-header">
        <div className="header-container">
          <div className="header-left">
            <FiHome className="logo-icon" />
            <h1>StudentNotes Dashboard</h1>
          </div>
          <div className="header-right">
            <div className="user-info">
              <p>Welcome, <strong>{profile?.name || user?.name || "Student"}</strong></p>
              <span className="user-email">{profile?.email || user?.email}</span>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="private-content">
        {/* Dashboard Button */}
        <section className="dashboard-section">
          <button className="btn-dashboard" onClick={() => navigate("/home")}>
            <FiHome /> Go to Main Dashboard
            <FiArrowRight />
          </button>
        </section>

        {/* Quick Features */}
        <section className="features-section">
          <h2>Quick Access</h2>
          <div className="features-container">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-item"
                style={{ borderTopColor: feature.color }}
              >
                <div className="feature-icon-box" style={{ backgroundColor: `${feature.color}20` }}>
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <button 
                  className="btn-feature"
                  onClick={feature.action}
                  style={{ borderColor: feature.color, color: feature.color }}
                >
                  Access <FiArrowRight />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Welcome Card */}
        <section className="welcome-section">
          <div className="welcome-card">
            <h2>Ready to Learn?</h2>
            <p>
              You have access to all features. Start by uploading your notes or
              explore your existing files. Click the button below to go to your main dashboard
              where you can manage everything.
            </p>
            <button 
              className="btn-primary"
              onClick={() => navigate("/home")}
            >
              Open Main Dashboard <FiArrowRight />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
