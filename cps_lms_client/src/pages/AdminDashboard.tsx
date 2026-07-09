import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
/* ── Admin tabs ───────────────────────────────────── */
.admin-tabs {
  display: flex;
  gap: 4px;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 4px;
  width: fit-content;
  margin-bottom: 24px;
}
.admin-tab {
  padding: 8px 18px;
  border-radius: var(--radius);
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;
  border: none;
  background: none;
  font-family: var(--sans);
}
.admin-tab.active {
  background: var(--bg);
  color: var(--text-h);
  box-shadow: var(--shadow);
}
.admin-tab:not(.active):hover { color: var(--text-h); }

/* ── Search ───────────────────────────────────────── */
.admin-search {
  max-width: 340px;
  margin-bottom: 20px;
}

/* ── Users coming soon ────────────────────────────── */
.coming-soon-card {
  background: var(--amber-bg);
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: var(--radius-xl);
  padding: 32px;
  text-align: center;
}
.coming-soon-icon { font-size: 32px; margin-bottom: 14px; display: block; }
.coming-soon-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-h);
  margin-bottom: 8px;
}
.coming-soon-desc {
  font-size: 13px;
  color: var(--text);
  line-height: 1.6;
}
.coming-soon-desc code {
  background: var(--code-bg);
  color: var(--text-h);
  padding: 2px 7px;
  border-radius: 4px;
  font-family: var(--mono);
  font-size: 12px;
}
`;

interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  instructor: { name: string };
  _count: { modules: number; enrollments: number };
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<'courses' | 'users'>('courses');
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [loadingC, setLoadingC] = useState(true);

  useEffect(() => {
    api.get('/courses')
      .then((r) => setCourses(r.data.data.courses))
      .catch(console.error)
      .finally(() => setLoadingC(false));
  }, []);

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.instructor?.name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const totalEnrollments = courses.reduce((s, c) => s + (c._count?.enrollments ?? 0), 0);
  const totalModules = courses.reduce((s, c) => s + (c._count?.modules ?? 0), 0);

  return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">

        {/* Header */}
        <div className="page-header">
          <h1>Admin Control Panel</h1>
          <p>Full visibility into the platform — courses, users, and enrollments.</p>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-card-icon">📚</span>
            <div className="stat-card-value">{courses.length}</div>
            <div className="stat-card-label">Total Courses</div>
          </div>
          <div className="stat-card">
            <span className="stat-card-icon">👥</span>
            <div className="stat-card-value">{totalEnrollments}</div>
            <div className="stat-card-label">Enrollments</div>
          </div>
          <div className="stat-card">
            <span className="stat-card-icon">📦</span>
            <div className="stat-card-value">{totalModules}</div>
            <div className="stat-card-label">Total Modules</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button
            className={`admin-tab ${tab === 'courses' ? 'active' : ''}`}
            onClick={() => setTab('courses')}
          >
            Courses
          </button>
          <button
            className={`admin-tab ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            Users
          </button>
        </div>

        {/* Courses tab */}
        {tab === 'courses' && (
          <>
            <div className="admin-search">
              <input
                className="form-input"
                placeholder="Search by title or instructor…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loadingC ? (
              <div className="spinner" />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Instructor</th>
                      <th>Category</th>
                      <th>Level</th>
                      <th>Modules</th>
                      <th>Students</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCourses.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-dim)' }}>
                          No courses match your search.
                        </td>
                      </tr>
                    ) : filteredCourses.map((c) => (
                      <tr key={c.id}>
                        <td className="td-primary">{c.title}</td>
                        <td style={{ fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--text)' }}>
                          {c.instructor?.name ?? '—'}
                        </td>
                        <td><span className="badge badge-purple">{c.category || '—'}</span></td>
                        <td><span className="badge badge-blue">{c.level || '—'}</span></td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{c._count?.modules ?? 0}</td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{c._count?.enrollments ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* Users tab — coming soon */}
        {tab === 'users' && (
          <div className="coming-soon-card">
            <span className="coming-soon-icon">🔒</span>
            <div className="coming-soon-title">User management not yet available</div>
            <p className="coming-soon-desc">
              Add a <code>GET /api/users</code> admin-only route on the server to enable
              the full user directory with role management.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
