import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const styles = `
/* ── Instructor-specific overrides ────────────────── */
.action-link {
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: opacity 0.15s;
}
.action-link:hover { opacity: 0.75; text-decoration: none; }

.action-link-danger {
  color: var(--red);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
  font-family: var(--sans);
  transition: opacity 0.15s;
}
.action-link-danger:hover { opacity: 0.75; }

.action-sep { color: var(--border); margin: 0 8px; }
`;

interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  _count: { modules: number; enrollments: number };
  instructor?: { id: string; name: string };
}

const emptyForm = { title: '', description: '', category: '', level: 'BEGINNER', thumbnailUrl: '' };

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fetchCourses = () => {
    api.get('/courses')
      .then((r) => {
        // Only show courses taught by this instructor
        const mine = r.data.data.courses.filter(
          (c: Course) => c.instructor?.id === user?.id
        );
        setCourses(mine);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleCreate = async () => {
    if (!form.title) return;
    setSaving(true);
    try {
      await api.post('/courses', form);
      showToast('Course created successfully');
      setShowModal(false);
      setForm(emptyForm);
      fetchCourses();
    } catch (err: any) {
      showToast(`Error: ${err.response?.data?.message || 'Failed to create course'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      showToast('Course deleted');
    } catch (err: any) {
      showToast(`Error: ${err.response?.data?.message || 'Failed'}`);
    }
  };

  const totalEnrollments = courses.reduce((s, c) => s + (c._count?.enrollments ?? 0), 0);
  const totalModules = courses.reduce((s, c) => s + (c._count?.modules ?? 0), 0);

  return (
    <div className="page-wrap">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="page-content">

        {/* Header */}
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1>Instructor Dashboard</h1>
              <p>Manage your courses and track student engagement.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Create Course
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-card-icon">📚</span>
            <div className="stat-card-value">{courses.length}</div>
            <div className="stat-card-label">My Courses</div>
          </div>
          <div className="stat-card">
            <span className="stat-card-icon">👥</span>
            <div className="stat-card-value">{totalEnrollments}</div>
            <div className="stat-card-label">Total Students</div>
          </div>
          <div className="stat-card">
            <span className="stat-card-icon">📦</span>
            <div className="stat-card-value">{totalModules}</div>
            <div className="stat-card-label">Total Modules</div>
          </div>
        </div>

        {/* Courses table */}
        <div className="section-header">
          <h2 className="section-title">My Courses</h2>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📚</span>
            <p>You haven't created any courses yet.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              Create your first course
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Title</th>
                  <th>Category</th>
                  <th>Level</th>
                  <th>Modules</th>
                  <th>Students</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="td-primary">{c.title}</td>
                    <td><span className="badge badge-purple">{c.category || '—'}</span></td>
                    <td><span className="badge badge-blue">{c.level || '—'}</span></td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{c._count?.modules ?? 0}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{c._count?.enrollments ?? 0}</td>
                    <td>
                      <Link to={`/courses/${c.id}`} className="action-link">View</Link>
                      <span className="action-sep">|</span>
                      <button
                        className="action-link-danger"
                        onClick={() => handleDelete(c.id, c.title)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Course Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="modal">
            <div className="modal-title">Create New Course</div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                placeholder="e.g. Introduction to Embedded Systems"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="What will students learn in this course?"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                className="form-input"
                placeholder="e.g. IoT, Embedded, RTOS, Networking…"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Level</label>
              <select
                className="form-select"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => { setShowModal(false); setForm(emptyForm); }}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreate}
                disabled={saving || !form.title.trim()}
              >
                {saving ? 'Creating…' : 'Create Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
