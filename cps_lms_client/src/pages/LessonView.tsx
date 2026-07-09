import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
/* ── Lesson layout ────────────────────────────────── */
.lv-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  max-width: 860px;
  margin: 0 auto;
}

/* ── Title block ──────────────────────────────────── */
.lv-title-block { margin-bottom: 24px; }
.lv-title {
  font-size: 22px;
  font-weight: 800;
  color: var(--text-h);
  letter-spacing: -0.5px;
  margin-bottom: 6px;
}
.lv-subtitle {
  font-size: 13px;
  color: var(--text-dim);
  font-family: var(--mono);
  display: flex;
  align-items: center;
  gap: 8px;
}
.lv-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green);
  display: inline-block;
  flex-shrink: 0;
}

/* ── Video block ──────────────────────────────────── */
.lv-video-block {
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  overflow: hidden;
  background: var(--code-bg);
  aspect-ratio: 16 / 9;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lv-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lv-no-video {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--text-dim);
  font-size: 13px;
  font-family: var(--mono);
}
.lv-no-video-icon { font-size: 40px; }

/* ── Text content block ───────────────────────────── */
.lv-content-block {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 28px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text);
  white-space: pre-wrap;
  margin-bottom: 20px;
  font-family: var(--mono);
}

/* ── Actions ──────────────────────────────────────── */
.lv-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.lv-complete-btn {
  min-width: 160px;
}

.lv-complete-btn.done {
  background: var(--green-bg) !important;
  color: var(--green) !important;
  border-color: var(--green-border) !important;
}
`;

interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  fileUrl?: string;
  module: { courseId: string };
}

export default function LessonView() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [completed, setCompleted] = useState(false);
  const [marking, setMarking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonId) return;
    api.get(`/lessons/${lessonId}`)
      .then((r) => setLesson(r.data.data.lesson))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [lessonId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const markComplete = async () => {
    if (!lessonId) return;
    setMarking(true);
    try {
      await api.patch(`/enrollments/progress/${lessonId}`, { completed: !completed });
      setCompleted(!completed);
      showToast(completed ? '↩ Marked as incomplete' : '✓ Lesson marked complete');
    } catch (err: any) {
      showToast(`Error: ${err.response?.data?.message || 'Failed'}`);
    } finally {
      setMarking(false);
    }
  };

  if (loading) return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="spinner" style={{ marginTop: 80 }} />
    </div>
  );

  if (!lesson) return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">
        <div className="empty-state">
          <span className="empty-state-icon">📄</span>
          <p>Lesson not found.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">
        <div className="lv-layout">

          {/* Breadcrumb */}
          <div className="breadcrumb">
            <Link to="/dashboard">Dashboard</Link>
            <span className="breadcrumb-sep">/</span>
            <Link to={`/courses/${courseId}`}>Course</Link>
            <span className="breadcrumb-sep">/</span>
            <span>{lesson.title}</span>
          </div>

          {/* Title block */}
          <div className="lv-title-block">
            <h1 className="lv-title">{lesson.title}</h1>
            <div className="lv-subtitle">
              {completed && <span className="lv-status-dot" />}
              {completed ? 'Lesson completed' : 'Mark complete after reviewing the material'}
            </div>
          </div>

          {/* Video */}
          <div className="lv-video-block">
            {lesson.videoUrl ? (
              <video className="lv-video" controls src={lesson.videoUrl}>
                Your browser does not support video playback.
              </video>
            ) : (
              <div className="lv-no-video">
                <span className="lv-no-video-icon">📄</span>
                <span>No video for this lesson</span>
              </div>
            )}
          </div>

          {/* Text content */}
          {lesson.content && (
            <div className="lv-content-block">{lesson.content}</div>
          )}

          {/* Actions */}
          <div className="lv-actions">
            <button
              className={`btn btn-primary btn-lg lv-complete-btn ${completed ? 'done' : ''}`}
              onClick={markComplete}
              disabled={marking}
            >
              {marking ? 'Saving…' : completed ? '✓ Completed' : 'Mark as Complete'}
            </button>

            {lesson.fileUrl && (
              <a
                className="btn btn-secondary btn-lg"
                href={lesson.fileUrl}
                target="_blank"
                rel="noreferrer"
              >
                ↓ Download File
              </a>
            )}
          </div>

        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
