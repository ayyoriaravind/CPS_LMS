import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navStyles = `
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 64px;
  background: rgba(10, 10, 18, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255,255,255,0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  z-index: 1000;
  font-family: 'Inter', system-ui, sans-serif;
}
.nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #fff;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.5px;
}
.nav-brand-icon {
  width: 32px; height: 32px;
  background: linear-gradient(135deg, #a855f7 0%, #3b82f6 100%);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  list-style: none;
  margin: 0; padding: 0;
}
.nav-link {
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(255,255,255,0.65);
  text-decoration: none;
  transition: all 0.2s ease;
}
.nav-link:hover {
  background: rgba(255,255,255,0.06);
  color: #fff;
}
.nav-link.active {
  background: rgba(168, 85, 247, 0.15);
  color: #a855f7;
}
.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.nav-user {
  display: flex;
  align-items: center;
  gap: 8px;
}
.nav-avatar {
  width: 34px; height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, #a855f7 0%, #3b82f6 100%);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
}
.nav-user-info {
  display: flex;
  flex-direction: column;
}
.nav-username {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  line-height: 1.2;
}
.nav-role {
  font-size: 10px;
  color: rgba(255,255,255,0.45);
  text-transform: uppercase;
  letter-spacing: 0.6px;
  line-height: 1.2;
}
.nav-logout {
  padding: 7px 14px;
  border-radius: 8px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #f87171;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.nav-logout:hover {
  background: rgba(239, 68, 68, 0.2);
}
.nav-spacer { height: 64px; }
`;

const roleLinks: Record<string, { to: string; label: string }[]> = {
  STUDENT: [
    { to: '/dashboard', label: '🏠 Home' },
    { to: '/courses', label: '📚 Courses' },
  ],
  INSTRUCTOR: [
    { to: '/instructor', label: '🏠 Home' },
    { to: '/courses', label: '📚 Courses' },
  ],
  ADMIN: [
    { to: '/admin', label: '🏠 Home' },
    { to: '/courses', label: '📚 Courses' },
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: navStyles }} />
      <nav className="navbar">
        <Link to={user.role === 'ADMIN' ? '/admin' : user.role === 'INSTRUCTOR' ? '/instructor' : '/dashboard'} className="nav-brand">
          <div className="nav-brand-icon">🛡️</div>
          CPS LMS
        </Link>

        <ul className="nav-links">
          {links.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className={`nav-link ${location.pathname === link.to ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <div className="nav-user">
            <div className="nav-avatar">{initials}</div>
            <div className="nav-user-info">
              <span className="nav-username">{user.name}</span>
              <span className="nav-role">{user.role}</span>
            </div>
          </div>
          <button className="nav-logout" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </nav>
      <div className="nav-spacer" />
    </>
  );
}
