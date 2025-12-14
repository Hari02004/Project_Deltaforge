import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API } from "../../Rag/api";
import "./HomePage.css";
import userimage from "./user-image.jpg";

// ICONS
import { FiHome, FiUpload, FiFolder, FiLogOut } from "react-icons/fi";

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [files, setFiles] = useState([]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  }; 

  useEffect(() => {
    loadProfile();
    loadFiles();
  }, []);

  const loadProfile = async () => {
    const res = await fetch(`${API}/user/profile`, {
      headers: { Authorization: "Bearer " + token },
    });
    const data = await res.json();
    setProfile(data.user);
  };

  const loadFiles = async () => {
    const res = await fetch(`${API}/files`, {
      headers: { Authorization: "Bearer " + token },
    });
    const data = await res.json();
    setFiles(data);
  };

  return (
    <div className="homepage-wrapper">
      <div className="home-container">

        {/* Sidebar */}
        <aside className="sidebar1">
          <div className="profile-section">
            <img src={userimage} className="profile-photo" />
            <h3>{profile?.name}</h3>
            <p>{profile?.email}</p>
          </div>

          <nav className="sidebar-links">

            {/* DASHBOARD */}
            <button
              className={location.pathname === "/home" ? "active" : ""}
              onClick={() => navigate("/home")}
            >
              <FiHome className="icon" />
              Dashboard
            </button>

            {/* UPLOAD */}
            <button
              className={location.pathname === "/upload" ? "active" : ""}
              onClick={() => navigate("/upload")}
            >
              <FiUpload className="icon" />
              Upload Notes
            </button>

            {/* FILES */}
            <button
              className={location.pathname === "/files" ? "active" : ""}
              onClick={() => navigate("/files")}
            >
              <FiFolder className="icon" />
              Your Files
            </button>

            {/* LOGOUT */}
            <button className="logout-btn" onClick={handleLogout}>
              <FiLogOut className="icon" />
              Logout
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <h1 className="welcome-title">Welcome, {profile?.name}</h1>

          {/* Upload Section */}
          <div className="upload-card">
            <h2>Upload Your Notes</h2>
            <button
              onClick={() => navigate("/upload")}
              className="upload-btn"
            >
              + Upload File
            </button>
          </div>

          {/* Files Section */}
          <div className="files-card">
            <h2>Your Uploaded Files</h2>

            {files.length === 0 && (
              <p className="empty">No files uploaded yet.</p>
            )}

            <ul className="file-list">
              {files.map((file) => (
                <li key={file._id} className="file-item">
                  <div className="file-info">
                    <strong>{file.fileName}</strong>
                  </div>
                  <div className="file-actions">
                    <button onClick={() => navigate(`/${file._id}/ask`)}>
                      Ask
                    </button>
                    <button onClick={() => navigate(`/${file._id}/summary`)}>
                      Summary
                    </button>
                    <button onClick={() => navigate(`/${file._id}/quiz`)}>
                      Quiz
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </main>

      </div>
    </div>
  );
}
