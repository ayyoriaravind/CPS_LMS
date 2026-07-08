import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }

.cd-page { min-height: 100vh; background: #0a0a12; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; }

.cd-content { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }

.cd-breadcrumb { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 28px; }
.cd-breadcrumb a { color: #a855f7; text-decoration: none; }
.cd-breadcrumb a:hover { text-decoration: underline; }

.cd-hero {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
  padding: 36px;
  margin-bottom: 36px;
  display: flex;
  gap: 32px;
  align-items: flex-start;
}

.cd-hero-icon { font-size: 56px; flex-shrink: 0; }

.cd-hero-info { flex: 1; }

.cd-tags { display: flex; gap: 8px; margin-bottom: 14px; }

.cd-tag {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.cd-tag-purple { background: rgba(168,85,247,0.15); color: #a855f7; }
.cd-tag-blue   { background: rgba(59,130,246,0.15);  color: #60a5fa; }

.cd-title { font-size: 28px; font-weight: 800; color: #fff; letter-spacing: -0.8px; margin-bottom: 10px; }

.cd-description { font-size: 15px; color: rgba(255,255,255,0.55); line-height: 1.6; margin-bottom: 20px; }

.cd-meta { display: flex; gap: 16px; font-size: 13px; color: rgba(255,255,255,0.4); }

.cd-modules { }

.cd-modules-title { font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 16px; }

.module-block {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 14px;
  margin-bottom: 12px;
  overflow: hidden;
}

.module-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
  cursor: pointer;
  user-select: none;
  transition: background 0.2s;
}

.module-header:hover { background: rgba(255,255,255,0.03); }

.module-header-left { display: flex; align-items: center; gap: 12px; }

.module-num {
  width: 28px; height: 28px;
  border-radius: 8px;
  background: rgba(168,85,247,0.15);
  color: #a855f7;
  font-size: 12px;
  font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

.module-title { font-size: 15px; font-weight: 600; color: #fff; }

.module-count { font-size: 12px; color: rgba(255,255,255,0.35); }

.module-chevron { color: rgba(255,255,255,0.35); font-size: 18px; transition: transform 0.25s; }
.module-chevron.open { transform: rotate(180deg); }

.lessons-list { border-top: 1px solid rgba(255,255,255,0.06); }

.lesson-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 22px;
  border-bottom: 1px solid rgba(255,255,255,0.04);
  text-decoration: none;
  color: inherit;
  transition: background 0.2s;
}

.lesson-row:last-child { border-bottom: none; }
.lesson-row:hover { background: rgba(168,85,247,0.05); }

.lesson-row-left { display: flex; align-items: center; gap: 10px; }

.lesson-icon { font-size: 16px; }

.lesson-title { font-size: 14px; color: rgba(255,255,255,0.8); }

.lesson-badge {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

.lesson-badge-video { background: rgba(59,130,246,0.1); color: #60a5fa; }
.lesson-badge-file  { background: rgba(16,185,129,0.1); color: #34d399; }

@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm {
  width: 28px; height: 28px;
  border: 2px solid rgba(168,85,247,0.2);
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 60px auto;
}

.not-found { text-align: center; padding: 80px 20px; color: rgba(255,255,255,0.35); }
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

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!id) return;
    api.get(`/courses/${id}`)
      .then((r) => {
        setCourse(r.data.data.course);
        // Open first module by default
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
    <div className="cd-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="spinner-sm" style={{ marginTop: 100 }} />
    </div>
  );

  if (!course) return (
    <div className="cd-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="not-found">Course not found.</div>
    </div>
  );

  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0);

  return (
    <div className="cd-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="cd-content">
        <div className="cd-breadcrumb">
          <Link to="/courses">Courses</Link> / {course.title}
        </div>

        {/* Hero */}
        <div className="cd-hero">
          <div className="cd-hero-icon">📚</div>
          <div className="cd-hero-info">
            <div className="cd-tags">
              <span className="cd-tag cd-tag-purple">{course.category || 'General'}</span>
              <span className="cd-tag cd-tag-blue">{course.level || 'All Levels'}</span>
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
        <div className="cd-modules">
          <h2 className="cd-modules-title">Course Content</h2>
          {course.modules.length === 0 ? (
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>No modules added yet.</p>
          ) : (
            course.modules.map((mod) => (
              <div key={mod.id} className="module-block">
                <div className="module-header" onClick={() => toggleModule(mod.id)}>
                  <div className="module-header-left">
                    <div className="module-num">{mod.order}</div>
                    <div>
                      <div className="module-title">{mod.title}</div>
                      <div className="module-count">
                        {mod.lessons.length} lessons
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
                        className="lesson-row"
                        onClick={(e) => { if (user?.role !== 'STUDENT') e.preventDefault(); }}
                      >
                        <div className="lesson-row-left">
                          <span className="lesson-icon">{lesson.videoUrl ? '▶️' : '📄'}</span>
                          <span className="lesson-title">{lesson.title}</span>
                        </div>
                        {lesson.videoUrl && <span className="lesson-badge lesson-badge-video">Video</span>}
                        {lesson.fileUrl && !lesson.videoUrl && <span className="lesson-badge lesson-badge-file">File</span>}
                      </Link>
                    ))}
                    {mod.quizzes.map((q) => (
                      <Link key={q.id} to={`/quizzes/${q.id}`} className="lesson-row">
                        <div className="lesson-row-left">
                          <span className="lesson-icon">📝</span>
                          <span className="lesson-title">{q.title}</span>
                        </div>
                        <span className="lesson-badge lesson-badge-video">Quiz</span>
                      </Link>
                    ))}
                    {mod.assignments.map((a) => (
                      <div key={a.id} className="lesson-row">
                        <div className="lesson-row-left">
                          <span className="lesson-icon">📋</span>
                          <span className="lesson-title">{a.title}</span>
                        </div>
                        {a.dueDate && (
                          <span className="lesson-badge lesson-badge-file">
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
    </div>
  );
}
