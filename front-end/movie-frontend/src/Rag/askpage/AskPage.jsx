import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API } from "../api";
import "./AskPage.css";

import sendIcon from "./send-image.jpg";

export default function AskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "✨ Welcome! I'm your AI study companion. Ask me anything about your uploaded notes, and I’ll help you find the answers you need.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const chatRef = useRef(null);

  const loadHistory = async () => {
    const res = await fetch(`${API}/chat/history/${id}`, {
      headers: { Authorization: "Bearer " + token },
    });

    const data = await res.json();
    if (data.messages) {
      setMessages([
        {
          sender: "bot",
          text: "✨ Welcome! I'm your AI study companion. Ask me anything about your uploaded notes, and I’ll help you find the answers you need.",
        },
        ...data.messages,
      ]);
    }
  };

  useEffect(() => {
    if (id) loadHistory();
  }, [id]);

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const ask = async () => {
    if (!question.trim()) return;

    const userMsg = { sender: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const res = await fetch(`${API}/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: "Bearer " + token,
      },
      body: JSON.stringify({ question, fileId: id }),
    });

    const data = await res.json();

    // Outside notes
    if (data.status === "outside_notes") {
      const botError = {
        sender: "bot",
        text:
          "❗ This topic is not found in your selected notes. Try asking based on your uploaded content.",
      };
      setMessages((prev) => [...prev, botError]);
      setLoading(false);
      setQuestion("");
      return;
    }

    // Normal update
    setMessages(data.messages);
    setLoading(false);
    setQuestion("");
  };

  return (
    <div className="askpage-container">

      {/* AI BADGE */}
      <div className="ai-badge">
        ⚡ AI-Powered
      </div>

      {/* TITLE */}
      <h1 className="title">Ask From Notes</h1>
      <p className="subtitle">Your intelligent study companion that understands your notes</p>

      {/* CHAT WINDOW */}
      <div className="chat-box" ref={chatRef}>
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`msg-row ${msg.sender === "user" ? "right" : "left"}`}
          >
            {msg.sender === "bot" && (
              <div className="bot-icon">🤖</div>
            )}

            <div className={`msg-bubble ${msg.sender}`}>
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="msg-row left">
            <div className="bot-icon">🤖</div>
            <div className="typing-bubble">
              <div className="dot"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </div>
          </div>
        )}
      </div>

      {/* INPUT BAR */}
      <div className="input-bar">
        <input
          type="text"
          placeholder="Ask anything from the notes..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button onClick={ask}>
          <img src={sendIcon} alt="send" className="send-btn" />
        </button>
      </div>

      {/* FOOTER */}
      <p className="footer">
        Powered by AI • Answers are based on your uploaded notes
      </p>

      <button className="back-button" onClick={() => navigate("/files")}>
        ← Back to Files
      </button>

    </div>
  );
}
