import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navStyles = `
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: var(--nav-h);
  background: var(--bg);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  z-index: 1000;
  gap: 16px;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text-h);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.3px;
  flex-shrink: 0;
}
.nav-brand:hover { text-decoration: none; color: var(--text-h); }

.nav-brand-mark {
  width: 30px;
  height: 30px;
  background: var(--accent);
  color: #fff;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -1px;
  flex-shrink: 0;
}

.nav-brand-text { display: flex; align-items: baseline; gap: 3px; }
.nav-brand-text strong { font-weight: 800; color: var(--text-h); }

.nav-links {
  display: flex;
  align-items: center;
  gap: 2px;
  list-style: none;
  flex: 1;
  padding: 0 20px;
}

.nav-link {
  padding: 7px 13px;
  border-radius: var(--radius);
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  text-decoration: none;
  transition: background-color 0.15s, color 0.15s;
  display: block;
}
.nav-link:hover {
  background: var(--bg-2);
  color: var(--text-h);
  text-decoration: none;
}
.nav-link.active {
  background: var(--accent-bg);
  color: var(--accent);
  font-weight: 600;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.nav-avatar {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--accent-bg);
  border: 1px solid var(--accent-border);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  font-family: var(--mono);
  flex-shrink: 0;
}

.nav-user-info {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.nav-username {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-h);
}

.nav-role {
  font-size: 10px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.7px;
  font-family: var(--mono);
}

.nav-divider {
  width: 1px;
  height: 24px;
  background: var(--border);
}

.nav-logout {
  font-size: 13px;
  font-weight: 600;
}
`;

const roleLinks: Record<string, { to: string; label: string }[]> = {
  STUDENT: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses',   label: 'Courses' },
  ],
  INSTRUCTOR: [
    { to: '/instructor', label: 'Dashboard' },
    { to: '/courses',    label: 'Courses' },
  ],
  ADMIN: [
    { to: '/admin',   label: 'Dashboard' },
    { to: '/courses', label: 'Courses' },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const links = roleLinks[user.role] ?? [];
  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const homeHref =
    user.role === 'ADMIN' ? '/admin' :
    user.role === 'INSTRUCTOR' ? '/instructor' :
    '/dashboard';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: navStyles }} />
      <nav className="navbar">
        {/* Brand */}
        <Link to={homeHref} className="nav-brand">
          <span className="nav-brand-mark">CPS</span>
          <span className="nav-brand-text">
            <strong>LMS</strong>
          </span>
        </Link>

        {/* Navigation links */}
        <ul className="nav-links">
          {links.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className={`nav-link ${location.pathname === link.to || location.pathname.startsWith(link.to + '/') ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right: user info + logout */}
        <div className="nav-right">
          <div className="nav-user">
            <div className="nav-avatar">{initials}</div>
            <div className="nav-user-info">
              <span className="nav-username">{user.name}</span>
              <span className="nav-role">{user.role}</span>
            </div>
          </div>
          <div className="nav-divider" />
          <button className="btn btn-secondary btn-sm nav-logout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </nav>

      {/* Spacer so content doesn't hide under fixed navbar */}
      <div style={{ height: 'var(--nav-h)' }} />
    </>
  );
}
