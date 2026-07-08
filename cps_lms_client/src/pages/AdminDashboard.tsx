import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
.admin-page { min-height: 100vh; background: #0a0a12; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; }
.admin-content { max-width: 1200px; margin: 0 auto; padding: 40px 24px; }
.admin-header { margin-bottom: 40px; }
.admin-header h1 { font-size: 30px; font-weight: 800; color: #fff; letter-spacing: -0.8px; margin-bottom: 8px; }
.admin-header p { font-size: 15px; color: rgba(255,255,255,0.45); }
.stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 40px; }
.stat-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 24px; transition: border-color 0.2s; }
.stat-card:hover { border-color: rgba(168,85,247,0.3); }
.stat-icon { font-size: 28px; margin-bottom: 12px; }
.stat-value { font-size: 34px; font-weight: 800; color: #fff; letter-spacing: -1px; margin-bottom: 4px; }
.stat-label { font-size: 12px; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
.tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.04); border-radius: 12px; padding: 4px; margin-bottom: 28px; width: fit-content; }
.tab { padding: 9px 18px; border-radius: 9px; font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.5); cursor: pointer; transition: all 0.2s; border: none; background: none; }
.tab.active { background: rgba(168,85,247,0.15); color: #a855f7; }
.table-wrap { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; overflow: auto; }
table { width: 100%; border-collapse: collapse; min-width: 600px; }
th { text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: rgba(255,255,255,0.35); border-bottom: 1px solid rgba(255,255,255,0.08); }
td { padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 14px; vertical-align: middle; }
tr:last-child td { border-bottom: none; }
tr:hover td { background: rgba(255,255,255,0.02); }
.cell-primary { font-weight: 600; color: #fff; }
.cell-muted { color: rgba(255,255,255,0.45); }
.badge { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
.badge-student { background: rgba(59,130,246,0.15); color: #60a5fa; }
.badge-instructor { background: rgba(168,85,247,0.15); color: #a855f7; }
.badge-admin { background: rgba(245,158,11,0.15); color: #fbbf24; }
.badge-purple { background: rgba(168,85,247,0.15); color: #a855f7; }
.badge-blue   { background: rgba(59,130,246,0.15);  color: #60a5fa; }
@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm { width: 28px; height: 28px; border: 2px solid rgba(168,85,247,0.2); border-top-color: #a855f7; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 60px auto; }
.search-input { width: 100%; max-width: 360px; padding: 11px 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: #fff; font-size: 14px; outline: none; margin-bottom: 20px; }
.search-input::placeholder { color: rgba(255,255,255,0.3); }
.search-input:focus { border-color: #a855f7; }
`;

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  instructor: { name: string };
  _count: { modules: number; enrollments: number };
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<'users' | 'courses'>('users');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [loadingU, setLoadingU] = useState(true);
  const [loadingC, setLoadingC] = useState(true);

  useEffect(() => {
    // Fetch all courses (admin sees all)
    api.get('/courses').then((r) => setCourses(r.data.data.courses)).catch(console.error).finally(() => setLoadingC(false));
    // Fetch all users via /auth/me won't list all — we'll fake a users list from course instructors for now
    // In a real app, there would be a GET /users admin endpoint
    // For now show a friendly note
    setLoadingU(false);
  }, []);

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.instructor?.name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const totalEnrollments = courses.reduce((s, c) => s + (c._count?.enrollments ?? 0), 0);

  return (
    <div className="admin-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="admin-content">
        <div className="admin-header">
          <h1>Admin Control Panel 🔑</h1>
          <p>Full visibility into the platform — courses, users, and enrollments.</p>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{courses.length}</div>
            <div className="stat-label">Total Courses</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{totalEnrollments}</div>
            <div className="stat-label">Enrollments</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-value">{courses.reduce((s, c) => s + (c._count?.modules ?? 0), 0)}</div>
            <div className="stat-label">Total Modules</div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}>📚 Courses</button>
          <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>👥 Users</button>
        </div>

        {tab === 'courses' && (
          <>
            <input
              className="search-input"
              placeholder="🔍 Search courses or instructors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {loadingC ? (
              <div className="spinner-sm" />
            ) : (
              <div className="table-wrap">
                <table>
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
                    {filteredCourses.map((c) => (
                      <tr key={c.id}>
                        <td className="cell-primary">{c.title}</td>
                        <td className="cell-muted">{c.instructor?.name ?? '—'}</td>
                        <td><span className="badge badge-purple">{c.category || '—'}</span></td>
                        <td><span className="badge badge-blue">{c.level || '—'}</span></td>
                        <td>{c._count?.modules ?? 0}</td>
                        <td>{c._count?.enrollments ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'users' && (
          <div style={{
            background: 'rgba(245,158,11,0.06)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 14,
            padding: '28px 32px',
            color: '#fbbf24',
            fontSize: 14,
            lineHeight: 1.6,
          }}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>🔒</div>
            <strong>Users endpoint not yet exposed.</strong>
            <p style={{ marginTop: 8, color: 'rgba(255,255,255,0.45)' }}>
              Add a <code style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: 4 }}>GET /api/users</code> admin-only route on the server and this tab will show the full user directory with role management.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
