import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./QuizPage.css";

export default function QuizPage() {
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const { id } = useParams();

  const loadQuiz = async () => {
    try {
      const res = await fetch(`http://localhost:4000/quiz/${id}`, {
        headers: { Authorization: "Bearer " + token },
      });

      const data = await res.json();
      console.log("FULL QUIZ RESPONSE:", data);

      // Validate questions
      if (!data.questions || !Array.isArray(data.questions)) {
        console.error("Invalid quiz response:", data);
        setQuestions([]); 
        setLoading(false);
        return;
      }

      // Validate each question has required fields
      const validQuestions = data.questions.filter(q => {
        if (!q.question || !q.options || !Array.isArray(q.options) || !q.correct) {
          console.warn("Invalid question format:", q);
          return false;
        }
        return true;
      });

      if (validQuestions.length === 0) {
        console.error("No valid questions found");
        setQuestions([]);
        setLoading(false);
        return;
      }

      console.log(`Loaded ${validQuestions.length} valid questions`);
      setQuestions(validQuestions);
      setLoading(false);
    } catch (err) {
      console.error("Error loading quiz:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [id]);

  // Show loading while fetching
  if (loading) {
    return <div className="quiz-loading">Loading Quiz…</div>;
  }

  // Show empty state if no questions
  if (!questions || questions.length === 0) {
    return <div className="quiz-loading">No questions available. Please try again.</div>;
  }

  const current = questions[index];

  // Safety check for current question
  if (!current || !current.options) {
    return <div className="quiz-loading">Error loading question</div>;
  }

  const selectOption = (option) => setSelected(option);

  const nextQuestion = () => {
    if (selected === current.correct) {
      setScore(score + 1);
    }
    setSelected(null);

    if (index + 1 < questions.length) {
      setIndex(index + 1);
    } else {
      setShowResult(true);
    }
  };

  return (
    <div className="quiz-container">
      {!showResult ? (
        <div className="quiz-card">
          <h2>Question {index + 1} / {questions.length}</h2>
          <p className="quiz-question">{current.question}</p>

          <div className="quiz-options">
            {current.options && current.options.map((opt, i) => (
              <button
                key={i}
                className={`quiz-option ${selected === opt ? "selected" : ""}`}
                onClick={() => selectOption(opt)}
              >
                {opt}
              </button>
            ))}
          </div>

          <button className="next-btn" onClick={nextQuestion} disabled={!selected}>
            {index + 1 === questions.length ? "Submit Quiz" : "Next →"}
          </button>
        </div>
      ) : (
        <div className="result-card">
          <h2>Quiz Completed 🎉</h2>
          <p>Your Score</p>
          <h1>{score} / {questions.length}</h1>

          <button className="retry-btn" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
