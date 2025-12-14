import { useEffect, useState } from "react";
import { API } from "../api";
import { useNavigate } from "react-router-dom";
import "./FilePage.css";

export default function FilesPage() {
  const [files, setFiles] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`${API}/files`, {
      headers: {
        authorization: "Bearer " + token,
      },
    })
      .then((res) => res.json())
      .then((data) => setFiles(data.files || data));
  }, []);

  return (
    <div className="files-container">
      <h1 className="files-title">Your Uploaded Files</h1>

      <div className="files-grid">
        {files.map((file) => (
          <div key={file._id} className="file-card">
            <h3>{file.fileName}</h3>

            <div className="file-buttons">
              <button onClick={() => navigate(`/${file._id}/ask`)}>
                💬 Ask
              </button>

              <button onClick={() => navigate(`/${file._id}/summary`)}>
                📄 Summary
              </button>

              <button onClick={() => navigate(`/${file._id}/quiz`)}>
                📝 Quiz
              </button>
            </div>
          </div>
        ))}
      </div>

      <button className="back-btn" onClick={() => navigate("/home")}>
        ⬅ Back to Home
      </button>
    </div>
  );
}
