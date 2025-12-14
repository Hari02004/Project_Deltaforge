import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./PublicHome.css";

// Icons
import { FiHome, FiUpload, FiFileText, FiMessageSquare, FiHelpCircle, FiBarChart2 } from "react-icons/fi";
import { RiLogoutBoxLine, RiLoginBoxLine } from "react-icons/ri";

export default function PublicHome() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/private-home");
    } else {
      navigate("/register");
    }
  };

  const features = [
    {
      icon: <FiHome className="feature-icon" />,
      title: "Main Dashboard",
      description: "Manage all your notes and study materials in one place",
    },
    {
      icon: <FiUpload className="feature-icon" />,
      title: "Upload Notes",
      description: "Easily upload and organize your study notes",
    },
    {
      icon: <FiFileText className="feature-icon" />,
      title: "All Files",
      description: "Access and manage all your uploaded files",
    },
    {
      icon: <FiMessageSquare className="feature-icon" />,
      title: "Ask Page",
      description: "Get answers to your questions instantly",
    },
    {
      icon: <FiBarChart2 className="feature-icon" />,
      title: "Quiz",
      description: "Test your knowledge with interactive quizzes",
    },
    {
      icon: <FiHelpCircle className="feature-icon" />,
      title: "Summary",
      description: "Get concise summaries of your notes",
    },
  ];

  return (
    <div className="public-home">
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="logo">
            <FiHome className="logo-icon" />
            StudentNotes
          </Link>

          <ul className="nav-links">
            <li><a href="#hero">Home</a></li>
            <li><a href="#features">Features</a></li>
            <li><a href="#about">Information</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>

          <div className="nav-buttons">
            {!isAuthenticated ? (
              <>
                <button 
                  className="btn-login"
                  onClick={() => navigate("/login")}
                >
                  <RiLoginBoxLine /> Login
                </button>
                <button 
                  className="btn-signup"
                  onClick={() => navigate("/register")}
                >
                  Signup
                </button>
              </>
            ) : (
              <button 
                className="btn-logout"
                onClick={() => navigate("/private-home")}
              >
                <RiLogoutBoxLine /> Go to Dashboard
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to StudentNotes</h1>
          <p className="hero-subtitle">
            Your ultimate platform for managing, organizing, and mastering your study materials
          </p>
          <button className="btn-get-started" onClick={handleGetStarted}>
            Get Started Now
          </button>
        </div>
        <div className="hero-illustration">
          <div className="floating-card card1">📚</div>
          <div className="floating-card card2">📝</div>
          <div className="floating-card card3">🎯</div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">
        <h2>What's Inside This Website?</h2>
        <p className="about-description">
          StudentNotes is a comprehensive platform designed to help students organize their academic journey. 
          From uploading notes to taking interactive quizzes, everything you need is here.
        </p>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <h2>Our Features</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              {feature.icon}
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Start Your Learning Journey?</h2>
        <p>Join thousands of students using StudentNotes to ace their studies</p>
        <button className="btn-get-started-large" onClick={handleGetStarted}>
          Get Started Now
        </button>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>StudentNotes</h4>
            <p>Your learning companion</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#features">Features</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 StudentNotes. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
