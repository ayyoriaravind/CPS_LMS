import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.dash-page {
  min-height: 100vh;
  background: #0a0a12;
  color: #e2e8f0;
  font-family: 'Inter', system-ui, sans-serif;
}

.dash-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.dash-greeting {
  margin-bottom: 40px;
}

.dash-greeting h1 {
  font-size: 32px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -1px;
  margin-bottom: 8px;
}

.dash-greeting p {
  font-size: 16px;
  color: rgba(255,255,255,0.5);
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 24px;
  transition: border-color 0.2s;
}

.stat-card:hover {
  border-color: rgba(168,85,247,0.3);
}

.stat-card-icon {
  font-size: 28px;
  margin-bottom: 12px;
}

.stat-card-value {
  font-size: 36px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -1px;
  margin-bottom: 4px;
}

.stat-card-label {
  font-size: 13px;
  color: rgba(255,255,255,0.45);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.section-link {
  font-size: 13px;
  color: #a855f7;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.section-link:hover { color: #c084fc; }

.enroll-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.enroll-card {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 24px;
  text-decoration: none;
  color: inherit;
  transition: all 0.25s ease;
  display: block;
}

.enroll-card:hover {
  background: rgba(168,85,247,0.06);
  border-color: rgba(168,85,247,0.25);
  transform: translateY(-2px);
}

.enroll-card-title {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 6px;
}

.enroll-card-instructor {
  font-size: 13px;
  color: rgba(255,255,255,0.45);
  margin-bottom: 16px;
}

.progress-bar-bg {
  background: rgba(255,255,255,0.08);
  border-radius: 100px;
  height: 6px;
  overflow: hidden;
  margin-bottom: 6px;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #a855f7, #3b82f6);
  border-radius: 100px;
  transition: width 0.5s ease;
}

.progress-text {
  font-size: 12px;
  color: rgba(255,255,255,0.4);
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge-purple { background: rgba(168,85,247,0.15); color: #a855f7; }
.badge-blue   { background: rgba(59,130,246,0.15);  color: #60a5fa; }
.badge-green  { background: rgba(16,185,129,0.15);  color: #34d399; }

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255,255,255,0.35);
}

.empty-state p { font-size: 15px; margin-bottom: 16px; }

.cta-btn {
  display: inline-block;
  padding: 12px 24px;
  background: linear-gradient(135deg, #a855f7, #3b82f6);
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: opacity 0.2s;
}

.cta-btn:hover { opacity: 0.88; }

@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm {
  width: 24px; height: 24px;
  border: 2px solid rgba(168,85,247,0.2);
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 60px auto;
}
`;

interface Enrollment {
  id: string;
  progress: number;
  course: {
    id: string;
    title: string;
    category: string;
    level: string;
    instructor: { name: string };
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/enrollments/my')
      .then((r) => setEnrollments(r.data.data.enrollments))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const avgProgress =
    enrollments.length > 0
      ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
      : 0;

  return (
    <div className="dash-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="dash-content">
        <div className="dash-greeting">
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Here's where you left off on your learning journey.</p>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-card-icon">📚</div>
            <div className="stat-card-value">{enrollments.length}</div>
            <div className="stat-card-label">Enrolled Courses</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon">📈</div>
            <div className="stat-card-value">{avgProgress}%</div>
            <div className="stat-card-label">Avg. Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon">🏆</div>
            <div className="stat-card-value">
              {enrollments.filter((e) => e.progress >= 100).length}
            </div>
            <div className="stat-card-label">Completed</div>
          </div>
        </div>

        {/* My Courses */}
        <div className="section-header">
          <h2 className="section-title">My Courses</h2>
          <Link to="/courses" className="section-link">Browse more →</Link>
        </div>

        {loading ? (
          <div className="spinner-sm" />
        ) : enrollments.length === 0 ? (
          <div className="empty-state">
            <p>You haven't enrolled in any courses yet.</p>
            <Link to="/courses" className="cta-btn">Browse Courses</Link>
          </div>
        ) : (
          <div className="enroll-grid">
            {enrollments.map((e) => (
              <Link key={e.id} to={`/courses/${e.course.id}`} className="enroll-card">
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <span className="badge badge-purple">{e.course.category || 'General'}</span>
                  <span className="badge badge-blue">{e.course.level || 'All Levels'}</span>
                </div>
                <div className="enroll-card-title">{e.course.title}</div>
                <div className="enroll-card-instructor">by {e.course.instructor?.name}</div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${e.progress}%` }} />
                </div>
                <div className="progress-text">{Math.round(e.progress)}% complete</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
