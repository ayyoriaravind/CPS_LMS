import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
.quiz-page { min-height: 100vh; background: #0a0a12; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; }
.quiz-content { max-width: 760px; margin: 0 auto; padding: 40px 24px; }
.quiz-breadcrumb { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 28px; }
.quiz-breadcrumb a { color: #a855f7; text-decoration: none; }
.quiz-header { margin-bottom: 32px; }
.quiz-header h1 { font-size: 26px; font-weight: 800; color: #fff; margin-bottom: 8px; letter-spacing: -0.5px; }
.quiz-header p { font-size: 14px; color: rgba(255,255,255,0.45); }
.quiz-progress {
  background: rgba(255,255,255,0.06);
  border-radius: 100px;
  height: 6px;
  margin-bottom: 32px;
  overflow: hidden;
}
.quiz-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #a855f7, #3b82f6);
  border-radius: 100px;
  transition: width 0.4s ease;
}
.question-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 18px;
  padding: 32px;
  margin-bottom: 20px;
}
.question-num { font-size: 12px; font-weight: 700; color: #a855f7; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 10px; }
.question-text { font-size: 17px; font-weight: 600; color: #fff; margin-bottom: 24px; line-height: 1.5; }
.options-list { display: flex; flex-direction: column; gap: 10px; }
.option-btn {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 18px;
  background: rgba(255,255,255,0.04);
  border: 1.5px solid rgba(255,255,255,0.08);
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  font-size: 14px;
  color: rgba(255,255,255,0.75);
  transition: all 0.2s;
}
.option-btn:hover { border-color: rgba(168,85,247,0.4); background: rgba(168,85,247,0.06); color: #fff; }
.option-btn.selected { border-color: #a855f7; background: rgba(168,85,247,0.12); color: #fff; }
.option-btn.correct { border-color: #34d399; background: rgba(16,185,129,0.1); color: #34d399; }
.option-btn.wrong { border-color: #f87171; background: rgba(239,68,68,0.1); color: #f87171; }
.option-radio {
  width: 18px; height: 18px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.2);
  flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
}
.option-btn.selected .option-radio { border-color: #a855f7; background: #a855f7; }
.option-btn.correct .option-radio { border-color: #34d399; background: #34d399; }
.option-btn.wrong .option-radio { border-color: #f87171; background: #f87171; }
.quiz-nav { display: flex; justify-content: space-between; align-items: center; margin-top: 24px; }
.quiz-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}
.quiz-btn-outline { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.1); }
.quiz-btn-outline:hover { background: rgba(255,255,255,0.1); }
.quiz-btn-primary { background: linear-gradient(135deg, #a855f7, #3b82f6); color: #fff; }
.quiz-btn-primary:hover { opacity: 0.88; }
.quiz-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.quiz-result {
  text-align: center;
  padding: 60px 24px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
}
.quiz-result-score { font-size: 72px; font-weight: 800; color: #fff; letter-spacing: -3px; margin-bottom: 8px; }
.quiz-result-label { font-size: 16px; color: rgba(255,255,255,0.45); margin-bottom: 32px; }
.quiz-result-emoji { font-size: 56px; margin-bottom: 20px; }
@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm { width: 28px; height: 28px; border: 2px solid rgba(168,85,247,0.2); border-top-color: #a855f7; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 60px auto; }
`;

interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  module?: { courseId: string };
}

export default function Quiz() {
  const { id } = useParams<{ id: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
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
    <div className="quiz-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="spinner-sm" style={{ marginTop: 100 }} />
    </div>
  );

  if (!quiz) return (
    <div className="quiz-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <p style={{ textAlign: 'center', marginTop: 100, color: 'rgba(255,255,255,0.35)' }}>Quiz not found.</p>
    </div>
  );

  const questions = quiz.questions ?? [];
  const q = questions[currentQ];
  const progress = questions.length > 0 ? ((currentQ + 1) / questions.length) * 100 : 0;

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

  const getOptionClass = (opt: string) => {
    if (!submitted) return answers[q?.id] === opt ? 'option-btn selected' : 'option-btn';
    if (opt === q?.correctAnswer) return 'option-btn correct';
    if (answers[q?.id] === opt && opt !== q?.correctAnswer) return 'option-btn wrong';
    return 'option-btn';
  };

  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '💪';

  return (
    <div className="quiz-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="quiz-content">
        <div className="quiz-breadcrumb">
          <Link to="/dashboard">Dashboard</Link> / Quiz
        </div>
        <div className="quiz-header">
          <h1>{quiz.title}</h1>
          <p>{quiz.description}</p>
        </div>

        {submitted ? (
          <div className="quiz-result">
            <div className="quiz-result-emoji">{emoji}</div>
            <div className="quiz-result-score">{pct}%</div>
            <div className="quiz-result-label">{score} of {questions.length} correct</div>
            <button
              className="quiz-btn quiz-btn-primary"
              onClick={() => { setSubmitted(false); setAnswers({}); setCurrentQ(0); setScore(0); }}
            >
              Retake Quiz
            </button>
          </div>
        ) : questions.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>No questions in this quiz yet.</p>
        ) : (
          <>
            <div className="quiz-progress">
              <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
            </div>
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
            <div className="quiz-nav">
              <button
                className="quiz-btn quiz-btn-outline"
                disabled={currentQ === 0}
                onClick={() => setCurrentQ((p) => p - 1)}
              >
                ← Previous
              </button>
              {currentQ < questions.length - 1 ? (
                <button
                  className="quiz-btn quiz-btn-primary"
                  onClick={() => setCurrentQ((p) => p + 1)}
                >
                  Next →
                </button>
              ) : (
                <button
                  className="quiz-btn quiz-btn-primary"
                  onClick={handleSubmit}
                  disabled={Object.keys(answers).length < questions.length}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
