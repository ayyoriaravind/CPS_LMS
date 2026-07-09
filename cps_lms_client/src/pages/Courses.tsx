import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/api';

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  instructor: { id: string; name: string };
  _count: { modules: number; enrollments: number };
}

function formatCategory(cat: string) {
  if (!cat) return 'GEN';
  return cat.slice(0, 4).toUpperCase();
}

function levelClass(level: string) {
  const l = (level || '').toLowerCase();
  if (l === 'beginner') return 'level-beginner';
  if (l === 'intermediate') return 'level-intermediate';
  if (l === 'advanced') return 'level-advanced';
  return '';
}

function formatLevel(level: string) {
  if (!level) return 'All levels';
  return level.charAt(0) + level.slice(1).toLowerCase();
}

function CatalogueSkeleton() {
  return (
    <div className="catalogue-list">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton-catalogue-item">
          <div className="skeleton skeleton-block" />
          <div>
            <div className="skeleton skeleton-line" style={{ width: '50%', marginBottom: 8 }} />
            <div className="skeleton skeleton-line" style={{ width: '90%', marginBottom: 6 }} />
            <div className="skeleton skeleton-line" style={{ width: '70%' }} />
          </div>
          <div className="skeleton skeleton-block" />
        </div>
      ))}
    </div>
  );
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
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    setLoading(true);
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
            r.data.data.enrollments.map((e: { course: { id: string } }) => e.course.id)
          );
          setEnrolledIds(ids);
        })
        .catch(console.error);
    }
  }, [user]);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleEnroll = async (courseId: string) => {
    setEnrolling(courseId);
    try {
      await api.post('/enrollments', { courseId });
      setEnrolledIds((prev) => new Set([...prev, courseId]));
      showToast('Enrollment confirmed', 'success');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Enrollment failed';
      showToast(message, 'error');
    } finally {
      setEnrolling(null);
    }
  };

  return (
    <div className="page-wrap">
      <Navbar />

      <div className="page-content">
        <header className="page-intro">
          <div className="page-intro-top">
            <div>
              <h1>Course Catalogue</h1>
              <p>
                Structured modules in Cyber-Physical Systems, IoT integration, and safety-critical programming.
              </p>
            </div>
            <div className="session-meta">
              <strong>{courses.length} modules</strong>
              <span>catalogue_v1</span>
            </div>
          </div>
        </header>

        <div className="filter-toolbar" role="search">
          <input
            className="form-input filter-search"
            placeholder="Search by title or topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search courses"
          />
          <select
            className="form-select filter-select-narrow"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Filter by level"
          >
            <option value="">All levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
          <span className="filter-count">
            {loading ? 'loading...' : `${courses.length} result${courses.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        {loading ? (
          <CatalogueSkeleton />
        ) : courses.length === 0 ? (
          <div className="empty-panel">
            <p className="empty-panel-title">No courses match your filters</p>
            <p className="empty-panel-desc">
              Try a different search term or clear the level filter to see all available modules.
            </p>
            <button
              className="btn btn-secondary"
              onClick={() => { setSearch(''); setLevel(''); }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="catalogue-list" role="list">
            {courses.map((c) => {
              const isEnrolled = enrolledIds.has(c.id);
              const isStudent = user?.role === 'STUDENT';

              return (
                <article key={c.id} className="catalogue-item" role="listitem">
                  <div className="catalogue-code">
                    <span className="catalogue-code-label">cat</span>
                    <span className="catalogue-code-value">{formatCategory(c.category)}</span>
                  </div>

                  <div className="catalogue-body">
                    <h2 className="catalogue-title">{c.title}</h2>
                    <p className="catalogue-desc">{c.description}</p>
                    <div className="catalogue-meta">
                      <span>instructor: {c.instructor?.name}</span>
                      <span>modules: {c._count?.modules ?? 0}</span>
                      <span>enrolled: {c._count?.enrollments ?? 0}</span>
                    </div>
                  </div>

                  <div className="catalogue-actions">
                    <span className={`catalogue-level ${levelClass(c.level)}`}>
                      {formatLevel(c.level)}
                    </span>

                    {isStudent ? (
                      isEnrolled ? (
                        <button
                          className="btn btn-enrolled btn-sm"
                          onClick={() => navigate(`/courses/${c.id}`)}
                        >
                          Continue
                        </button>
                      ) : (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleEnroll(c.id)}
                          disabled={enrolling === c.id}
                        >
                          {enrolling === c.id ? (
                            <>
                              <span className="spinner-sm" style={{ margin: 0 }} />
                              Enrolling
                            </>
                          ) : (
                            'Enroll'
                          )}
                        </button>
                      )
                    ) : (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/courses/${c.id}`)}
                      >
                        View
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {toast && (
        <div
          className="toast"
          role="status"
          style={{
            borderColor: toast.type === 'error' ? 'var(--red-border)' : 'var(--green-border)',
            color: toast.type === 'error' ? 'var(--red)' : 'var(--green)',
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
