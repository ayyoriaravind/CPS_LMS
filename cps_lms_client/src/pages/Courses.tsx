import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }

.courses-page {
  min-height: 100vh;
  background: #0a0a12;
  color: #e2e8f0;
  font-family: 'Inter', system-ui, sans-serif;
}

.courses-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.courses-hero {
  margin-bottom: 36px;
}

.courses-hero h1 {
  font-size: 30px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.8px;
  margin-bottom: 8px;
}

.courses-hero p {
  font-size: 15px;
  color: rgba(255,255,255,0.45);
}

.courses-filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 32px;
}

.filter-input {
  flex: 1;
  min-width: 220px;
  padding: 12px 16px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.filter-input:focus { border-color: #a855f7; }
.filter-input::placeholder { color: rgba(255,255,255,0.35); }

.filter-select {
  padding: 12px 16px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s;
}

.filter-select:focus { border-color: #a855f7; }
.filter-select option { background: #1a1a2e; }

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.course-card {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all 0.25s ease;
}

.course-card:hover {
  border-color: rgba(168,85,247,0.3);
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.4);
}

.course-card-thumb {
  height: 140px;
  background: linear-gradient(135deg,
    hsl(var(--hue, 270), 60%, 18%) 0%,
    hsl(var(--hue, 220), 80%, 12%) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
}

.course-card-body {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.course-card-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 10px;
}

.tag {
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tag-purple { background: rgba(168,85,247,0.15); color: #a855f7; }
.tag-blue   { background: rgba(59,130,246,0.15);  color: #60a5fa; }
.tag-green  { background: rgba(16,185,129,0.15);  color: #34d399; }

.course-card-title {
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 6px;
  line-height: 1.35;
}

.course-card-desc {
  font-size: 13px;
  color: rgba(255,255,255,0.45);
  line-height: 1.5;
  margin-bottom: 16px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.course-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgba(255,255,255,0.06);
  padding-top: 14px;
  margin-top: auto;
}

.course-card-instructor {
  font-size: 12px;
  color: rgba(255,255,255,0.4);
}

.course-card-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: rgba(255,255,255,0.35);
}

.enroll-btn {
  width: 100%;
  margin-top: 12px;
  padding: 11px;
  background: linear-gradient(135deg, #a855f7, #3b82f6);
  border: none;
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}

.enroll-btn:hover { opacity: 0.88; transform: translateY(-1px); }
.enroll-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.enroll-btn.enrolled {
  background: rgba(16,185,129,0.15);
  color: #34d399;
  border: 1px solid rgba(16,185,129,0.2);
}

.empty-state { text-align: center; padding: 80px 20px; color: rgba(255,255,255,0.35); font-size: 15px; }

@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm {
  width: 28px; height: 28px;
  border: 2px solid rgba(168,85,247,0.2);
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 60px auto;
}

.toast {
  position: fixed;
  bottom: 28px; right: 28px;
  background: rgba(22,22,38,0.95);
  border: 1px solid rgba(168,85,247,0.3);
  border-radius: 12px;
  padding: 14px 20px;
  color: #a855f7;
  font-size: 14px;
  font-weight: 600;
  z-index: 9999;
  animation: slide-up 0.3s ease;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
`;

const categoryEmoji: Record<string, string> = {
  IoT: '🌐', embedded: '🔧', RTOS: '⚙️', safety: '🛡️', hardware: '🔌',
  software: '💻', networking: '📡', default: '📚',
};

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  instructor: { id: string; name: string };
  _count: { modules: number; enrollments: number };
}

export default function Courses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (level) params.set('level', level);

    api.get(`/courses?${params.toString()}`)
      .then((r) => setCourses(r.data.data.courses))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, level]);

  useEffect(() => {
    if (user?.role === 'STUDENT') {
      api.get('/enrollments/my')
        .then((r) => {
          const ids = new Set<string>(
            r.data.data.enrollments.map((e: any) => e.course.id)
          );
          setEnrolledIds(ids);
        })
        .catch(console.error);
    }
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleEnroll = async (courseId: string) => {
    setEnrolling(courseId);
    try {
      await api.post('/enrollments', { courseId });
      setEnrolledIds((prev) => new Set([...prev, courseId]));
      showToast('✅ Successfully enrolled!');
    } catch (err: any) {
      showToast(`❌ ${err.response?.data?.message || 'Enrollment failed'}`);
    } finally {
      setEnrolling(null);
    }
  };

  const getEmoji = (cat: string) => categoryEmoji[cat] || categoryEmoji.default;

  return (
    <div className="courses-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="courses-content">
        <div className="courses-hero">
          <h1>📚 Course Catalogue</h1>
          <p>Explore {courses.length} courses in Cyber-Physical Systems Engineering.</p>
        </div>

        <div className="courses-filters">
          <input
            className="filter-input"
            placeholder="🔍 Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="filter-select" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>

        {loading ? (
          <div className="spinner-sm" />
        ) : courses.length === 0 ? (
          <div className="empty-state">No courses found. Try a different search or filter.</div>
        ) : (
          <div className="courses-grid">
            {courses.map((c, i) => (
              <div key={c.id} className="course-card" style={{ '--hue': 240 + (i * 30) % 120 } as any}>
                <div className="course-card-thumb">{getEmoji(c.category)}</div>
                <div className="course-card-body">
                  <div className="course-card-tags">
                    <span className="tag tag-purple">{c.category || 'General'}</span>
                    <span className="tag tag-blue">{c.level || 'All Levels'}</span>
                  </div>
                  <div className="course-card-title">{c.title}</div>
                  <div className="course-card-desc">{c.description}</div>
                  <div className="course-card-footer">
                    <span className="course-card-instructor">by {c.instructor?.name}</span>
                    <div className="course-card-meta">
                      <span>📦 {c._count?.modules ?? 0} modules</span>
                      <span>👥 {c._count?.enrollments ?? 0}</span>
                    </div>
                  </div>

                  {user?.role === 'STUDENT' ? (
                    enrolledIds.has(c.id) ? (
                      <button
                        className="enroll-btn enrolled"
                        onClick={() => navigate(`/courses/${c.id}`)}
                      >
                        ✅ Continue Learning
                      </button>
                    ) : (
                      <button
                        className="enroll-btn"
                        onClick={() => handleEnroll(c.id)}
                        disabled={enrolling === c.id}
                      >
                        {enrolling === c.id ? 'Enrolling...' : '+ Enroll Now'}
                      </button>
                    )
                  ) : (
                    <button
                      className="enroll-btn"
                      style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' }}
                      onClick={() => navigate(`/courses/${c.id}`)}
                    >
                      View Course
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
