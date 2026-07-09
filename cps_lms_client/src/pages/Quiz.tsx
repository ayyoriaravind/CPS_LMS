import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
.quiz-layout {
  max-width: 720px;
  margin: 0 auto;
}

/* ── Quiz header ──────────────────────────────────── */
.quiz-header {
  margin-bottom: 24px;
}
.quiz-header h1 {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.4px;
  margin-bottom: 4px;
}
.quiz-header p {
  font-size: 13px;
  color: var(--text);
}

/* ── Progress row ─────────────────────────────────── */
.quiz-progress-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}
.quiz-progress-track {
  flex: 1;
  height: 4px;
  background: var(--border);
  border-radius: 100px;
  overflow: hidden;
}
.quiz-progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 100px;
  transition: width 0.35s ease;
}
.quiz-progress-label {
  font-size: 11px;
  font-family: var(--mono);
  color: var(--text-dim);
  white-space: nowrap;
}

/* ── Question card ────────────────────────────────── */
.question-card {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 28px;
  margin-bottom: 20px;
}
.question-num {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--accent);
  font-family: var(--mono);
  margin-bottom: 10px;
}
.question-text {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-h);
  margin-bottom: 22px;
  line-height: 1.5;
}

/* ── Options ──────────────────────────────────────── */
.options-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.option-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  text-align: left;
  font-size: 14px;
  color: var(--text);
  transition: border-color 0.15s, background-color 0.15s;
  font-family: var(--sans);
  width: 100%;
}
.option-btn:hover { border-color: var(--accent-border); background: var(--accent-bg); color: var(--text-h); }
.option-btn.selected { border-color: var(--accent); background: var(--accent-bg); color: var(--text-h); }
.option-btn.correct  { border-color: var(--green);  background: var(--green-bg);  color: var(--green); }
.option-btn.wrong    { border-color: var(--red);    background: var(--red-bg);    color: var(--red); }

.option-radio {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  border: 2px solid var(--border);
  flex-shrink: 0;
  transition: border-color 0.15s, background-color 0.15s;
}
.option-btn.selected .option-radio { border-color: var(--accent); background: var(--accent); }
.option-btn.correct  .option-radio { border-color: var(--green);  background: var(--green); }
.option-btn.wrong    .option-radio { border-color: var(--red);    background: var(--red); }

/* ── Quiz nav ─────────────────────────────────────── */
.quiz-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

/* ── Result screen ────────────────────────────────── */
.quiz-result {
  text-align: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 56px 32px;
}
.result-emoji { font-size: 56px; margin-bottom: 20px; display: block; }
.result-score {
  font-size: 64px;
  font-weight: 800;
  color: var(--text-h);
  letter-spacing: -3px;
  font-family: var(--mono);
  line-height: 1;
  margin-bottom: 8px;
}
.result-label {
  font-size: 14px;
  color: var(--text);
  margin-bottom: 32px;
  font-family: var(--mono);
}
.result-pass  { color: var(--green); }
.result-fail  { color: var(--red); }
`;

interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

interface QuizData {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  module?: { courseId: string };
}

export default function Quiz() {
  const { id } = useParams<{ id: string }>();
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!id) return;
    api.get(`/quizzes/${id}`)
      .then((r) => setQuiz(r.data.data.quiz))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="spinner" style={{ marginTop: 80 }} />
    </div>
  );

  if (!quiz) return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">
        <div className="empty-state">
          <span className="empty-state-icon">📝</span>
          <p>Quiz not found.</p>
        </div>
      </div>
    </div>
  );

  const questions = quiz.questions ?? [];
  const q = questions[currentQ];
  const progress = questions.length > 0 ? ((currentQ + 1) / questions.length) * 100 : 0;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '💪';

  const selectAnswer = (opt: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [q.id]: opt }));
  };

  const handleSubmit = () => {
    let correct = 0;
    questions.forEach((qst) => {
      if (answers[qst.id] === qst.correctAnswer) correct++;
    });
    setScore(correct);
    setSubmitted(true);
  };

  const resetQuiz = () => {
    setSubmitted(false);
    setAnswers({});
    setCurrentQ(0);
    setScore(0);
  };

  const getOptionClass = (opt: string) => {
    if (!submitted) return answers[q?.id] === opt ? 'option-btn selected' : 'option-btn';
    if (opt === q?.correctAnswer) return 'option-btn correct';
    if (answers[q?.id] === opt && opt !== q?.correctAnswer) return 'option-btn wrong';
    return 'option-btn';
  };

  return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">
        <div className="quiz-layout">

          {/* Breadcrumb */}
          <div className="breadcrumb">
            <Link to="/dashboard">Dashboard</Link>
            <span className="breadcrumb-sep">/</span>
            <span>Quiz</span>
          </div>

          {/* Quiz header */}
          <div className="quiz-header">
            <h1>{quiz.title}</h1>
            {quiz.description && <p>{quiz.description}</p>}
          </div>

          {submitted ? (
            /* Result screen */
            <div className="quiz-result">
              <span className="result-emoji">{emoji}</span>
              <div className={`result-score ${pct >= 60 ? 'result-pass' : 'result-fail'}`}>{pct}%</div>
              <div className="result-label">{score} of {questions.length} correct</div>
              <button className="btn btn-primary btn-lg" onClick={resetQuiz}>
                Retake Quiz
              </button>
            </div>

          ) : questions.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📝</span>
              <p>No questions in this quiz yet.</p>
            </div>

          ) : (
            <>
              {/* Progress */}
              <div className="quiz-progress-row">
                <div className="quiz-progress-track">
                  <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <span className="quiz-progress-label">{currentQ + 1}/{questions.length}</span>
              </div>

              {/* Question card */}
              <div className="question-card">
                <div className="question-num">Question {currentQ + 1} of {questions.length}</div>
                <div className="question-text">{q.questionText}</div>
                <div className="options-list">
                  {q.options.map((opt) => (
                    <button key={opt} className={getOptionClass(opt)} onClick={() => selectAnswer(opt)}>
                      <div className="option-radio" />
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation */}
              <div className="quiz-nav">
                <button
                  className="btn btn-secondary"
                  disabled={currentQ === 0}
                  onClick={() => setCurrentQ((p) => p - 1)}
                >
                  ← Previous
                </button>

                {currentQ < questions.length - 1 ? (
                  <button
                    className="btn btn-primary"
                    disabled={!answers[q?.id]}
                    onClick={() => setCurrentQ((p) => p + 1)}
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    className="btn btn-primary"
                    disabled={Object.keys(answers).length < questions.length}
                    onClick={handleSubmit}
                  >
                    Submit Quiz
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
