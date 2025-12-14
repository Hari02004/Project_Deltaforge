import "./Sidebar.css";
import userImg from "./user-image.jpg";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { logout: authLogout } = useAuth();

  const logout = () => {
    authLogout();
    navigate("/");
  };

  return (
    <div className="sidebar">

      {/* PROFILE */}
      <div className="profile-box">
        <img src={userImg} className="profile-img" alt="user" />
        <div>
          <p className="profile-name">Student</p>
          <p className="profile-plan">Premium</p>
        </div>
      </div>

      {/* MENU */}
      <div className="menu-section">

        <div className="menu-item" onClick={() => navigate("/home")}>
          <i className="uil uil-estate"></i>
          Dashboard
        </div>

        <div className="menu-item" onClick={() => navigate(`/${id}/ask`)}>
          <i className="uil uil-comment-alt"></i>
          Ask Doubts
        </div>

        <div className="menu-item" onClick={() => navigate(`/${id}/quiz`)}>
          <i className="uil uil-file-edit-alt"></i>
          Quiz
        </div>

        <div className="menu-item" onClick={() => navigate(`/${id}/summary`)}>
          <i className="uil uil-document-info"></i>
          Summary
        </div>

      </div>

      {/* LOGOUT */}
      <div className="logout-section">
        <button className="logout-btn" onClick={logout}>
          <i className="uil uil-signout"></i> Logout
        </button>
        <p className="version-label">App Version 2.4.0</p>
      </div>

    </div>
  );
}
