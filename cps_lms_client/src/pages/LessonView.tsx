import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
.lv-page { min-height: 100vh; background: #0a0a12; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; }
.lv-content { max-width: 900px; margin: 0 auto; padding: 40px 24px; }
.lv-breadcrumb { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 28px; }
.lv-breadcrumb a { color: #a855f7; text-decoration: none; }
.lv-breadcrumb a:hover { text-decoration: underline; }
.lv-header { margin-bottom: 32px; }
.lv-header h1 { font-size: 26px; font-weight: 800; color: #fff; letter-spacing: -0.6px; margin-bottom: 8px; }
.lv-header p { font-size: 14px; color: rgba(255,255,255,0.45); }
.lv-video-wrapper {
  background: #000;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 28px;
  aspect-ratio: 16/9;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255,255,255,0.07);
}
.lv-video { width: 100%; height: 100%; }
.lv-no-video {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: rgba(255,255,255,0.3);
  font-size: 14px;
}
.lv-no-video span { font-size: 48px; }
.lv-content-text {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 14px;
  padding: 28px;
  margin-bottom: 28px;
  font-size: 15px;
  line-height: 1.7;
  color: rgba(255,255,255,0.75);
  white-space: pre-wrap;
}
.lv-actions { display: flex; gap: 12px; align-items: center; }
.lv-complete-btn {
  padding: 13px 28px;
  background: linear-gradient(135deg, #a855f7, #3b82f6);
  border: none;
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}
.lv-complete-btn:hover { opacity: 0.88; transform: translateY(-1px); }
.lv-complete-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.lv-complete-btn.done { background: rgba(16,185,129,0.15); color: #34d399; border: 1px solid rgba(16,185,129,0.2); }
.lv-file-link {
  padding: 11px 20px;
  background: rgba(59,130,246,0.1);
  border: 1px solid rgba(59,130,246,0.2);
  border-radius: 10px;
  color: #60a5fa;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}
.lv-file-link:hover { background: rgba(59,130,246,0.18); }
.toast {
  position: fixed; bottom: 28px; right: 28px;
  background: rgba(22,22,38,0.95);
  border: 1px solid rgba(168,85,247,0.3);
  border-radius: 12px;
  padding: 14px 20px;
  color: #a855f7;
  font-size: 14px; font-weight: 600;
  z-index: 9999;
  animation: slide-up 0.3s ease;
}
@keyframes slide-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm { width: 28px; height: 28px; border: 2px solid rgba(168,85,247,0.2); border-top-color: #a855f7; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 60px auto; }
`;

interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  fileUrl?: string;
  module: { courseId: string; course?: { title: string } };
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
      showToast(completed ? '↩️ Marked as incomplete' : '✅ Lesson marked complete!');
    } catch (err: any) {
      showToast(`❌ ${err.response?.data?.message || 'Failed'}`);
    } finally {
      setMarking(false);
    }
  };

  if (loading) return (
    <div className="lv-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="spinner-sm" style={{ marginTop: 100 }} />
    </div>
  );

  if (!lesson) return (
    <div className="lv-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <p style={{ textAlign: 'center', marginTop: 100, color: 'rgba(255,255,255,0.35)' }}>Lesson not found.</p>
    </div>
  );

  return (
    <div className="lv-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="lv-content">
        <div className="lv-breadcrumb">
          <Link to="/dashboard">Dashboard</Link> / <Link to={`/courses/${courseId}`}>Course</Link> / {lesson.title}
        </div>

        <div className="lv-header">
          <h1>{lesson.title}</h1>
          <p>{completed ? '✅ You have completed this lesson' : 'Mark complete after watching'}</p>
        </div>

        {/* Video */}
        <div className="lv-video-wrapper">
          {lesson.videoUrl ? (
            <video className="lv-video" controls src={lesson.videoUrl}>
              Your browser does not support video.
            </video>
          ) : (
            <div className="lv-no-video">
              <span>📄</span>
              <p>No video for this lesson</p>
            </div>
          )}
        </div>

        {/* Content */}
        {lesson.content && (
          <div className="lv-content-text">{lesson.content}</div>
        )}

        {/* Actions */}
        <div className="lv-actions">
          <button
            className={`lv-complete-btn ${completed ? 'done' : ''}`}
            onClick={markComplete}
            disabled={marking}
          >
            {marking ? 'Saving...' : completed ? '✅ Completed' : 'Mark as Complete'}
          </button>
          {lesson.fileUrl && (
            <a className="lv-file-link" href={lesson.fileUrl} target="_blank" rel="noreferrer">
              📎 Download File
            </a>
          )}
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
