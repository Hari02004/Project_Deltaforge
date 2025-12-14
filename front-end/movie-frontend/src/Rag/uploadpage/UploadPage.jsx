import { useState } from "react";
import { API } from "../api";
import { useNavigate } from "react-router-dom";
import "./UploadPage.css";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleUpload = async () => {
    if (!file) return alert("Select a file first!");

    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch(`${API}/upload`, {
      method: "POST",
      headers: { authorization: "Bearer " + token },
      body: fd,
    });

    const data = await res.json();
    setMsg(data.message);
  };

  return (
    <div className="upload-container">

      <div className="upload-card">
        <h1>📤 Upload Your Notes</h1>
        <p className="subtitle">Upload a PDF or document to generate AI answers, summaries, and quizzes.</p>

        <div className="upload-box">
          <label className="upload-area">
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="file-input"
            />

            <p className="upload-text">
              {file ? (
                <span className="file-name">📄 {file.name}</span>
              ) : (
                "Click to select a file or drag & drop"
              )}
            </p>
          </label>
        </div>

        <button className="upload-btn" onClick={handleUpload}>
          Upload File
        </button>

        {msg && <p className="success-msg">{msg}</p>}

        <button className="files-btn" onClick={() => navigate("/files")}>
          Go to My Files →
        </button>
      </div>
    </div>
  );
}
