import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const styles = `
/* ── Hero ─────────────────────────────────────────── */
.cd-hero {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 32px;
  margin-bottom: 32px;
  display: flex;
  gap: 28px;
  align-items: flex-start;
}

.cd-hero-icon {
  font-size: 52px;
  line-height: 1;
  flex-shrink: 0;
  width: 72px;
  height: 72px;
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cd-hero-info { flex: 1; min-width: 0; }

.cd-hero-tags { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }

.cd-title {
  font-size: 22px;
  font-weight: 800;
  color: var(--text-h);
  letter-spacing: -0.5px;
  margin-bottom: 8px;
  line-height: 1.2;
}

.cd-description {
  font-size: 14px;
  color: var(--text);
  line-height: 1.65;
  margin-bottom: 18px;
}

.cd-meta {
  display: flex;
  gap: 20px;
  font-size: 12px;
  color: var(--text-dim);
  font-family: var(--mono);
  flex-wrap: wrap;
}

.cd-meta span { display: flex; align-items: center; gap: 4px; }

/* ── Modules ──────────────────────────────────────── */
.cd-modules-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-h);
  margin-bottom: 14px;
}

.module-block {
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  margin-bottom: 10px;
  overflow: hidden;
  background: var(--bg);
}

.module-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s;
  background: var(--bg-2);
}
.module-header:hover { background: var(--bg-3); }

.module-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.module-num {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: var(--accent-bg);
  border: 1px solid var(--accent-border);
  color: var(--accent);
  font-size: 11px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--mono);
  flex-shrink: 0;
}

.module-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-h);
}

.module-meta {
  font-size: 11px;
  color: var(--text-dim);
  font-family: var(--mono);
  margin-top: 2px;
}

.module-chevron {
  color: var(--text-dim);
  font-size: 14px;
  transition: transform 0.2s;
  flex-shrink: 0;
}
.module-chevron.open { transform: rotate(180deg); }

/* ── Lesson rows ──────────────────────────────────── */
.lessons-list {
  border-top: 1px solid var(--border);
}

.lesson-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 20px 13px 58px;
  border-bottom: 1px solid var(--border);
  text-decoration: none;
  color: inherit;
  transition: background-color 0.12s;
  cursor: default;
}
.lesson-row.clickable { cursor: pointer; }
.lesson-row:last-child { border-bottom: none; }
.lesson-row:hover { background: var(--bg-2); }

.lesson-row-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.lesson-icon { font-size: 15px; flex-shrink: 0; }

.lesson-title {
  font-size: 13px;
  color: var(--text-h);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.not-found {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-dim);
  font-size: 14px;
}
`;

interface Lesson {
  id: string;
  title: string;
  order: number;
  videoUrl?: string;
  fileUrl?: string;
}

interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
  quizzes: { id: string; title: string }[];
  assignments: { id: string; title: string; dueDate?: string }[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  instructor: { name: string };
  modules: Module[];
}

const categoryEmoji: Record<string, string> = {
  IoT: '🌐', embedded: '🔧', RTOS: '⚙️', safety: '🛡️',
  hardware: '🔌', software: '💻', networking: '📡',
  Engineering: '🔩', 'Computer Science': '🖥️', default: '📚',
};

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!id) return;
    api.get(`/courses/${id}`)
      .then((r) => {
        setCourse(r.data.data.course);
        if (r.data.data.course.modules.length > 0) {
          setOpenModules(new Set([r.data.data.course.modules[0].id]));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const toggleModule = (mid: string) => {
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(mid)) next.delete(mid); else next.add(mid);
      return next;
    });
  };

  if (loading) return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="spinner" style={{ marginTop: 80 }} />
    </div>
  );

  if (!course) return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content"><div className="not-found">Course not found.</div></div>
    </div>
  );

  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0);
  const emoji = categoryEmoji[course.category] ?? categoryEmoji.default;

  return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/courses">Courses</Link>
          <span className="breadcrumb-sep">/</span>
          <span>{course.title}</span>
        </div>

        {/* Hero */}
        <div className="cd-hero">
          <div className="cd-hero-icon">{emoji}</div>
          <div className="cd-hero-info">
            <div className="cd-hero-tags">
              <span className="badge badge-purple">{course.category || 'General'}</span>
              <span className="badge badge-blue">{course.level || 'All Levels'}</span>
            </div>
            <h1 className="cd-title">{course.title}</h1>
            <p className="cd-description">{course.description}</p>
            <div className="cd-meta">
              <span>👤 {course.instructor?.name}</span>
              <span>📦 {course.modules.length} modules</span>
              <span>🎓 {totalLessons} lessons</span>
            </div>
          </div>
        </div>

        {/* Modules & Lessons */}
        <div className="section-header">
          <h2 className="cd-modules-title">Course Content</h2>
        </div>

        {course.modules.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📦</span>
            <p>No modules added yet.</p>
          </div>
        ) : (
          course.modules.map((mod) => (
            <div key={mod.id} className="module-block">
              <div className="module-header" onClick={() => toggleModule(mod.id)}>
                <div className="module-header-left">
                  <div className="module-num">{mod.order}</div>
                  <div>
                    <div className="module-title">{mod.title}</div>
                    <div className="module-meta">
                      {mod.lessons.length} lesson{mod.lessons.length !== 1 ? 's' : ''}
                      {mod.quizzes.length > 0 ? ` · ${mod.quizzes.length} quiz` : ''}
                      {mod.assignments.length > 0 ? ` · ${mod.assignments.length} assignment` : ''}
                    </div>
                  </div>
                </div>
                <span className={`module-chevron ${openModules.has(mod.id) ? 'open' : ''}`}>▼</span>
              </div>

              {openModules.has(mod.id) && (
                <div className="lessons-list">
                  {mod.lessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      to={user?.role === 'STUDENT' ? `/courses/${id}/lessons/${lesson.id}` : '#'}
                      className={`lesson-row ${user?.role === 'STUDENT' ? 'clickable' : ''}`}
                      onClick={(e) => { if (user?.role !== 'STUDENT') e.preventDefault(); }}
                    >
                      <div className="lesson-row-left">
                        <span className="lesson-icon">{lesson.videoUrl ? '▶' : '📄'}</span>
                        <span className="lesson-title">{lesson.title}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {lesson.videoUrl && <span className="badge badge-blue">Video</span>}
                        {lesson.fileUrl && !lesson.videoUrl && <span className="badge badge-green">File</span>}
                      </div>
                    </Link>
                  ))}
                  {mod.quizzes.map((q) => (
                    <Link key={q.id} to={`/quizzes/${q.id}`} className="lesson-row clickable">
                      <div className="lesson-row-left">
                        <span className="lesson-icon">📝</span>
                        <span className="lesson-title">{q.title}</span>
                      </div>
                      <span className="badge badge-purple">Quiz</span>
                    </Link>
                  ))}
                  {mod.assignments.map((a) => (
                    <div key={a.id} className="lesson-row">
                      <div className="lesson-row-left">
                        <span className="lesson-icon">📋</span>
                        <span className="lesson-title">{a.title}</span>
                      </div>
                      {a.dueDate && (
                        <span className="badge badge-amber">
                          Due {new Date(a.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
