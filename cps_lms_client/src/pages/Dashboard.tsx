import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/api';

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

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatCategory(cat: string) {
  if (!cat) return 'GEN';
  return cat.slice(0, 4).toUpperCase();
}

function DashboardSkeleton() {
  return (
    <>
      <div className="skeleton-metrics">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton-metric">
            <div className="skeleton skeleton-line" style={{ width: '70%' }} />
            <div className="skeleton skeleton-line lg" />
          </div>
        ))}
      </div>
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">My Courses</span>
        </div>
        <div className="panel-body">
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <div className="skeleton skeleton-line" style={{ width: '40%', marginBottom: 8 }} />
              <div className="skeleton skeleton-line" style={{ width: '80%' }} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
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

  const completed = enrollments.filter((e) => e.progress >= 100).length;
  const inProgress = enrollments.filter((e) => e.progress > 0 && e.progress < 100).length;

  const resumeTarget = enrollments
    .filter((e) => e.progress > 0 && e.progress < 100)
    .sort((a, b) => b.progress - a.progress)[0];

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="page-wrap">
      <Navbar />

      <div className="page-content">
        <header className="page-intro">
          <div className="page-intro-top">
            <div>
              <h1>{getGreeting()}, {user?.name?.split(' ')[0]}</h1>
              <p>Track your enrolled modules, monitor progress, and resume where you left off.</p>
            </div>
            <div className="session-meta">
              <strong>{today}</strong>
              <span>role: {user?.role?.toLowerCase()}</span>
            </div>
          </div>
        </header>

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <div className="ledger-metrics" role="group" aria-label="Learning statistics">
              <div className="ledger-metric">
                <div className="ledger-metric-label">Enrolled</div>
                <div className="ledger-metric-value">{enrollments.length}</div>
              </div>
              <div className="ledger-metric">
                <div className="ledger-metric-label">In Progress</div>
                <div className="ledger-metric-value">{inProgress}</div>
              </div>
              <div className="ledger-metric">
                <div className="ledger-metric-label">Avg. Progress</div>
                <div className="ledger-metric-value">
                  {avgProgress}<span className="ledger-metric-unit">%</span>
                </div>
              </div>
              <div className="ledger-metric">
                <div className="ledger-metric-label">Completed</div>
                <div className="ledger-metric-value">{completed}</div>
              </div>
            </div>

            <div className="layout-split">
              <div className="layout-main">
                {resumeTarget && (
                  <section className="panel" style={{ marginBottom: 24 }}>
                    <div className="panel-header">
                      <span className="panel-title">Continue Learning</span>
                      <span className="mono" style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                        last_active
                      </span>
                    </div>
                    <div className="panel-body">
                      <Link
                        to={`/courses/${resumeTarget.course.id}`}
                        className="resume-card"
                      >
                        <div className="resume-card-code">
                          {formatCategory(resumeTarget.course.category)}
                        </div>
                        <div className="resume-card-content">
                          <div className="resume-card-title">{resumeTarget.course.title}</div>
                          <div className="resume-card-meta">
                            instructor: {resumeTarget.course.instructor?.name}
                          </div>
                          <div className="resume-card-progress">
                            <span className="resume-card-pct">
                              {Math.round(resumeTarget.progress)}%
                            </span>
                            <div className="progress-track">
                              <div
                                className="progress-fill"
                                style={{ width: `${resumeTarget.progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <span className="resume-card-action">Resume →</span>
                      </Link>
                    </div>
                  </section>
                )}

                <section className="panel">
                  <div className="panel-header">
                    <span className="panel-title">My Courses</span>
                    <Link to="/courses" className="btn btn-secondary btn-sm">
                      Browse catalogue
                    </Link>
                  </div>

                  {enrollments.length === 0 ? (
                    <div className="panel-body-padded">
                      <div className="empty-panel">
                        <p className="empty-panel-title">No enrollments yet</p>
                        <p className="empty-panel-desc">
                          Browse the course catalogue to enroll in Cyber-Physical Systems modules.
                        </p>
                        <Link to="/courses" className="btn btn-primary">
                          View courses
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="panel-body">
                      <div className="course-rows">
                        {enrollments.map((e) => (
                          <Link
                            key={e.id}
                            to={`/courses/${e.course.id}`}
                            className={`course-row ${e.progress >= 100 ? 'completed' : ''}`}
                          >
                            <span className="course-row-code">
                              {formatCategory(e.course.category)}
                            </span>
                            <div className="course-row-info">
                              <div className="course-row-title">{e.course.title}</div>
                              <div className="course-row-sub">
                                {e.course.instructor?.name} · {e.course.level || 'all levels'}
                              </div>
                            </div>
                            <div className="course-row-status">
                              <span className="course-row-pct">
                                {e.progress >= 100 ? 'complete' : `${Math.round(e.progress)}%`}
                              </span>
                              <div className="progress-track" style={{ width: '100%' }}>
                                <div
                                  className="progress-fill"
                                  style={{ width: `${e.progress}%` }}
                                />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </div>

              <aside>
                <div className="panel">
                  <div className="panel-header">
                    <span className="panel-title">Quick Actions</span>
                  </div>
                  <div className="panel-body">
                    <nav className="quick-actions" aria-label="Quick actions">
                      <Link to="/courses" className="quick-action">
                        <span className="quick-action-icon" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                          </svg>
                        </span>
                        <span className="quick-action-label">Course catalogue</span>
                        <span className="quick-action-arrow">→</span>
                      </Link>
                      {resumeTarget && (
                        <Link to={`/courses/${resumeTarget.course.id}`} className="quick-action">
                          <span className="quick-action-icon" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                          </span>
                          <span className="quick-action-label">Resume last course</span>
                          <span className="quick-action-arrow">→</span>
                        </Link>
                      )}
                      <Link to="/courses" className="quick-action">
                        <span className="quick-action-icon" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                        </span>
                        <span className="quick-action-label">Search courses</span>
                        <span className="quick-action-arrow">→</span>
                      </Link>
                    </nav>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
