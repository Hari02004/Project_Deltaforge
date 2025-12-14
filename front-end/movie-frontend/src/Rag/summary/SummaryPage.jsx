import { useState } from "react";
import { useParams } from "react-router-dom";
import "./SummaryPage.css";
import { jsPDF } from "jspdf";

export default function SummaryPage() {
  const { id } = useParams();  
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const generateSummary = async () => {
    setLoading(true);
    const res = await fetch(`http://localhost:4000/summary`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ fileId: id }), 
    });

    const data = await res.json();
    setSummary(data.summary);
    setLoading(false);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Summary Report", 10, 15);

    doc.setFontSize(12);
    const lines = doc.splitTextToSize(summary, 180);
    doc.text(lines, 10, 30);

    doc.save("summary.pdf");
  };

  return (
    <div className="summary-container">
      <h1 className="summary-title">AI Summary Generator</h1>

      <div className="generate-card">
        <p>Generate an AI-powered summary from your uploaded notes.</p>

        <button onClick={generateSummary} disabled={loading}>
          {loading ? "Summarizing..." : "Generate Summary"}
        </button>
      </div>

      {summary && (
        <div className="summary-output">
          <h2>Summary</h2>

          <div className="summary-box">
            <pre>{summary}</pre>
          </div>

          <button className="download-btn" onClick={downloadPDF}>
            Download Summary
          </button>
        </div>
      )}
    </div>
  );
}
