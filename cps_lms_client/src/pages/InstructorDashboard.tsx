import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
.instr-page { min-height: 100vh; background: #0a0a12; color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif; }
.instr-content { max-width: 1200px; margin: 0 auto; padding: 40px 24px; }
.instr-header { margin-bottom: 40px; }
.instr-header h1 { font-size: 30px; font-weight: 800; color: #fff; letter-spacing: -0.8px; margin-bottom: 8px; }
.instr-header p { font-size: 15px; color: rgba(255,255,255,0.45); }
.stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 40px; }
.stat-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 24px; transition: border-color 0.2s; }
.stat-card:hover { border-color: rgba(168,85,247,0.3); }
.stat-icon { font-size: 28px; margin-bottom: 12px; }
.stat-value { font-size: 34px; font-weight: 800; color: #fff; letter-spacing: -1px; margin-bottom: 4px; }
.stat-label { font-size: 12px; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.section-title { font-size: 20px; font-weight: 700; color: #fff; }
.create-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #a855f7, #3b82f6);
  border: none; border-radius: 10px; color: #fff;
  font-size: 13px; font-weight: 700; cursor: pointer;
  transition: opacity 0.2s; text-decoration: none; display: inline-block;
}
.create-btn:hover { opacity: 0.88; }
.courses-table { width: 100%; border-collapse: collapse; }
.courses-table th { text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: rgba(255,255,255,0.35); border-bottom: 1px solid rgba(255,255,255,0.08); }
.courses-table td { padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 14px; vertical-align: middle; }
.courses-table tr:last-child td { border-bottom: none; }
.courses-table tr:hover td { background: rgba(255,255,255,0.02); }
.table-wrap { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; overflow: hidden; }
.course-title-cell { font-weight: 600; color: #fff; }
.badge { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
.badge-purple { background: rgba(168,85,247,0.15); color: #a855f7; }
.badge-blue   { background: rgba(59,130,246,0.15);  color: #60a5fa; }
.action-link { color: #a855f7; font-size: 13px; font-weight: 600; text-decoration: none; transition: color 0.2s; }
.action-link:hover { color: #c084fc; }
.action-sep { color: rgba(255,255,255,0.15); margin: 0 6px; }
.empty-state { text-align: center; padding: 60px 20px; color: rgba(255,255,255,0.35); font-size: 14px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 20px; }
.modal { background: #13131f; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 36px; width: 100%; max-width: 520px; }
.modal h2 { font-size: 22px; font-weight: 800; color: #fff; margin-bottom: 24px; }
.form-group { margin-bottom: 18px; }
.form-label { display: block; font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 8px; }
.form-input, .form-select, .form-textarea { width: 100%; padding: 12px 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: #fff; font-size: 14px; outline: none; transition: border-color 0.2s; font-family: inherit; resize: vertical; }
.form-input:focus, .form-select:focus, .form-textarea:focus { border-color: #a855f7; }
.form-input::placeholder, .form-textarea::placeholder { color: rgba(255,255,255,0.3); }
.form-select option { background: #1a1a2e; }
.modal-actions { display: flex; gap: 10px; margin-top: 24px; justify-content: flex-end; }
.btn-cancel { padding: 11px 20px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: rgba(255,255,255,0.6); font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-save { padding: 11px 24px; background: linear-gradient(135deg, #a855f7, #3b82f6); border: none; border-radius: 10px; color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; }
.btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
@keyframes spin { to { transform: rotate(360deg); } }
.spinner-sm { width: 28px; height: 28px; border: 2px solid rgba(168,85,247,0.2); border-top-color: #a855f7; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 60px auto; }
.toast { position: fixed; bottom: 28px; right: 28px; background: rgba(22,22,38,0.95); border: 1px solid rgba(168,85,247,0.3); border-radius: 12px; padding: 14px 20px; color: #a855f7; font-size: 14px; font-weight: 600; z-index: 9999; }
`;

interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  _count: { modules: number; enrollments: number };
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
        // Filter by instructor
        const mine = r.data.data.courses.filter((c: any) => c.instructor?.id === user?.id || true);
        setCourses(mine);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = async () => {
    if (!form.title) return;
    setSaving(true);
    try {
      await api.post('/courses', form);
      showToast('✅ Course created!');
      setShowModal(false);
      setForm(emptyForm);
      fetchCourses();
    } catch (err: any) {
      showToast(`❌ ${err.response?.data?.message || 'Failed'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      showToast('🗑️ Course deleted');
    } catch (err: any) {
      showToast(`❌ ${err.response?.data?.message || 'Failed'}`);
    }
  };

  const totalEnrollments = courses.reduce((s, c) => s + (c._count?.enrollments ?? 0), 0);

  return (
    <div className="instr-page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <Navbar />
      <div className="instr-content">
        <div className="instr-header">
          <h1>Instructor Dashboard 🔬</h1>
          <p>Manage your courses, modules, and student progress.</p>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{courses.length}</div>
            <div className="stat-label">My Courses</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{totalEnrollments}</div>
            <div className="stat-label">Total Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-value">{courses.reduce((s, c) => s + (c._count?.modules ?? 0), 0)}</div>
            <div className="stat-label">Total Modules</div>
          </div>
        </div>

        <div className="section-header">
          <h2 className="section-title">My Courses</h2>
          <button className="create-btn" onClick={() => setShowModal(true)}>+ Create Course</button>
        </div>

        {loading ? (
          <div className="spinner-sm" />
        ) : courses.length === 0 ? (
          <div className="empty-state">No courses yet. Create your first one!</div>
        ) : (
          <div className="table-wrap">
            <table className="courses-table">
              <thead>
                <tr>
                  <th>Course</th>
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
                    <td className="course-title-cell">{c.title}</td>
                    <td><span className="badge badge-purple">{c.category || '—'}</span></td>
                    <td><span className="badge badge-blue">{c.level || '—'}</span></td>
                    <td>{c._count?.modules ?? 0}</td>
                    <td>{c._count?.enrollments ?? 0}</td>
                    <td>
                      <Link to={`/courses/${c.id}`} className="action-link">View</Link>
                      <span className="action-sep">|</span>
                      <a className="action-link" href="#" onClick={(e) => { e.preventDefault(); handleDelete(c.id, c.title); }} style={{ color: '#f87171' }}>Delete</a>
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
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <h2>Create New Course</h2>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="e.g. Intro to Embedded Systems" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" rows={3} placeholder="Course description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-input" placeholder="e.g. IoT, embedded, RTOS..." value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Level</label>
              <select className="form-select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-save" onClick={handleCreate} disabled={saving || !form.title}>
                {saving ? 'Creating...' : 'Create Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
