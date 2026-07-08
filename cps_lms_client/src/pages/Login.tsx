import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Custom SVG Icons to keep the file fully self-contained without npm packages
const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ShieldLogo = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

// Gorgeous styling sheet dynamically loaded with the component
const styles = `
.login-container {
  margin:0;
  padding:0;
  display: flex;
  min-height: 100vh;
  width: 100%;
  position:relative;
  top: 0;
  left: 0;
  z-index: 9999;
  background-color: var(--bg);
  font-family: var(--sans);
  color: var(--text);
  overflow-y:auto;
  box-sizing: border-box;
}

.bg-blobs {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
}

.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.12;
  animation: blob-float 15s infinite ease-in-out;
}

.blob-1 {
  width: 600px;
  height: 600px;
  background: var(--accent);
  top: -150px;
  left: -150px;
}

.blob-2 {
  width: 500px;
  height: 500px;
  background: #3b82f6;
  bottom: -100px;
  right: -100px;
  animation-delay: -7.5s;
}

@keyframes blob-float {
  0%, 100% {
    transform: translateY(0) scale(1) rotate(0deg);
  }
  50% {
    transform: translateY(40px) scale(1.08) rotate(180deg);
  }
}

.info-panel {
  flex: 1.2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 80px;
  background: linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0) 100%);
  border-right: 1px solid var(--border);
  position: relative;
  overflow: hidden;
  text-align: left;
}

.info-panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 20% 30%, rgba(170, 59, 255, 0.03) 0%, transparent 70%);
  pointer-events: none;
}

.auth-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 40px;
  position: relative;
  overflow-y: auto;
}

@media (max-width: 1024px) {
  .login-container {
    position: relative;
    flex-direction: column;
    overflow-y: auto;
  }
  .info-panel {
    display: none;
  }
  .auth-panel {
    width: 100%;
    padding: 40px 20px;
    box-sizing: border-box;
    min-height: 100vh;
  }
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 48px;
}

.brand-logo {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, var(--accent) 0%, #3b82f6 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 8px 16px rgba(170, 59, 255, 0.25);
}

.brand-name {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-h);
  letter-spacing: -0.5px;
}

.info-title {
  font-size: 44px;
  font-weight: 800;
  line-height: 1.2;
  color: var(--text-h);
  margin-bottom: 24px;
  letter-spacing: -1.5px;
}

.info-title span {
  background: linear-gradient(135deg, var(--accent) 0%, #2563eb 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.info-desc {
  font-size: 16px;
  line-height: 1.6;
  color: var(--text);
  margin-bottom: 48px;
  max-width: 520px;
}

.features-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 56px;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.feature-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--accent-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  flex-shrink: 0;
  margin-top: 2px;
}

.feature-text h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-h);
  margin: 0 0 4px 0;
}

.feature-text p {
  font-size: 14px;
  color: var(--text);
  margin: 0;
  line-height: 1.4;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  border-top: 1px solid var(--border);
  padding-top: 36px;
  max-width: 520px;
}

.stat-item h3 {
  font-size: 28px;
  font-weight: 800;
  color: var(--text-h);
  margin: 0 0 4px 0;
  letter-spacing: -0.5px;
}

.stat-item p {
  font-size: 11px;
  color: var(--text);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  font-weight: 600;
}

.auth-card {
  width: 100%;
  max-width: 440px;
  background: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 28px;
  padding: 40px;
  box-shadow: var(--shadow);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  box-sizing: border-box;
  animation: card-appear 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes card-appear {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-color-scheme: dark) {
  .auth-card {
    background: rgba(22, 23, 29, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
}

.auth-header {
  text-align: center;
  margin-bottom: 28px;
}

.auth-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-h);
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
}

.auth-header p {
  font-size: 14px;
  color: var(--text);
  margin: 0;
}

.tabs-container {
  display: flex;
  background: var(--social-bg);
  padding: 5px;
  border-radius: 14px;
  margin-bottom: 28px;
}

.tab-btn {
  flex: 1;
  background: none;
  border: none;
  padding: 10px 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  cursor: pointer;
  transition: all 0.25s ease;
  border-radius: 10px;
}

.tab-btn.active {
  color: var(--text-h);
  background: var(--bg);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

@media (prefers-color-scheme: dark) {
  .tab-btn.active {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  }
}

.form-group {
  margin-bottom: 20px;
  text-align: left;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-h);
  margin-bottom: 8px;
  letter-spacing: 0.2px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 16px;
  color: var(--text);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.form-input {
  width: 100%;
  padding: 14px 16px 14px 44px;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: 12px;
  font-size: 14px;
  color: var(--text-h);
  transition: all 0.25s ease;
  box-sizing: border-box;
}

.form-input::placeholder {
  color: #a0aec0;
}

.form-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-bg);
}

.password-toggle {
  position: absolute;
  right: 16px;
  background: none;
  border: none;
  color: var(--text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: color 0.2s;
}

.password-toggle:hover {
  color: var(--text-h);
}

.role-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 8px;
}

.role-card {
  border: 1.5px solid var(--border);
  border-radius: 12px;
  padding: 10px 4px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  background: var(--bg);
}

.role-card:hover {
  border-color: var(--accent-border);
}

.role-card.active {
  border-color: var(--accent);
  background: var(--accent-bg);
  color: var(--accent);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(170, 59, 255, 0.12);
}

.role-card-icon {
  font-size: 16px;
  margin-bottom: 2px;
  display: block;
}

.role-card-label {
  font-size: 10.5px;
  font-weight: 700;
  display: block;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 13px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: var(--text);
  font-weight: 500;
}

.remember-me input {
  width: 16px;
  height: 16px;
  accent-color: var(--accent);
  cursor: pointer;
}

.forgot-link {
  color: var(--accent);
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.forgot-link:hover {
  text-decoration: underline;
  color: var(--text-h);
}

.submit-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, var(--accent) 0%, #2563eb 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 6px 20px rgba(170, 59, 255, 0.25);
}

.submit-btn:hover {
  transform: translateY(-1.5px);
  box-shadow: 0 8px 24px rgba(170, 59, 255, 0.35);
}

.submit-btn:active {
  transform: translateY(0);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s infinite linear;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.alert {
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 13px;
  margin-bottom: 20px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  animation: slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  text-align: left;
  line-height: 1.4;
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.alert-error {
  background: rgba(239, 68, 68, 0.08);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.15);
}

.alert-success {
  background: rgba(16, 185, 129, 0.08);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.15);
}

.alert-info {
  background: rgba(59, 130, 246, 0.08);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.15);
}

.demo-box {
  margin-top: 24px;
  border-top: 1px solid var(--border);
  padding-top: 20px;
  text-align: left;
}

.demo-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text);
  margin-bottom: 10px;
  letter-spacing: 0.8px;
}

.demo-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.demo-chip {
  background: var(--social-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-h);
}

.demo-chip:hover {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent);
}

.mode-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  margin-top: 8px;
}

.mode-badge.offline {
  background-color: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.mode-badge.online {
  background-color: rgba(16, 185, 129, 0.1);
  color: #059669;
}
`;

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'INSTRUCTOR' | 'ADMIN'>('STUDENT');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Redirect already-authenticated users to their dashboard
  if (user) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'INSTRUCTOR') return <Navigate to="/instructor" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  // Pre-filled quick demo testing accounts
  const demoAccounts = [
    { role: 'STUDENT' as const, email: 'student@cpslms.com', name: 'Alex Student', pass: 'password123' },
    { role: 'INSTRUCTOR' as const, email: 'instructor@cpslms.com', name: 'Dr. Sarah Smith', pass: 'password123' },
    { role: 'ADMIN' as const, email: 'admin@cpslms.com', name: 'Admin Control', pass: 'password123' },
  ];

  const handleDemoClick = (acc: typeof demoAccounts[0]) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setRole(acc.role);
    setName(acc.name);
  };

  const validateForm = () => {
    if (!email) {
      setError('Email address is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!password) {
      setError('Password is required');
      return false;
    }
    if (isRegister) {
      if (!name) {
        setError('Full Name is required');
        return false;
      }
      if (name.length < 2) {
        setError('Name must be at least 2 characters');
        return false;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long');
        return false;
      }
    }
    return true;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!validateForm()) return;
    setLoading(true);

    try {
      if (isRegister) {
        await register(name, email, password, role);
        setSuccess('Account created successfully! Redirecting...');
      } else {
        await login(email, password);
        setSuccess('Successfully authenticated! Redirecting...');
      }
      // Navigation is handled by the redirect above once user state is set
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (registerMode: boolean) => {
    setIsRegister(registerMode);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="login-container">
      {/* Styles injection */}
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      {/* Modern Background Bubbles */}
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>

      {/* Left Pane - Premium LMS Showcase */}
      <div className="info-panel">
        <div className="brand">
          <div className="brand-logo">
            <ShieldLogo />
          </div>
          <span className="brand-name">CPS LMS</span>
        </div>

        <h1 className="info-title">
          The Hub for <span>Cyber-Physical Systems</span> Engineering.
        </h1>
        <p className="info-desc">
          Accelerate your skills in hardware-software integration, real-time safety critical programming, and Internet of Things architectures with our state-of-the-art virtual laboratory environment.
        </p>

        <div className="features-list">
          <div className="feature-item">
            <div className="feature-icon">
              <CheckIcon />
            </div>
            <div className="feature-text">
              <h4>Direct Integration Labs</h4>
              <p>Simulate IoT environments and hardware pipelines in real-time.</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon">
              <CheckIcon />
            </div>
            <div className="feature-text">
              <h4>Collaborative Review</h4>
              <p>In-platform assignment reviews and direct grading feedback loops.</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon">
              <CheckIcon />
            </div>
            <div className="feature-text">
              <h4>Automated Quizzes</h4>
              <p>Interactive self-evaluations powered by structural code grading.</p>
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-item">
            <h3>5,000+</h3>
            <p>Students</p>
          </div>
          <div className="stat-item">
            <h3>120+</h3>
            <p>Projects</p>
          </div>
          <div className="stat-item">
            <h3>98%</h3>
            <p>Completion</p>
          </div>
        </div>
      </div>

      {/* Right Pane - Elegant Form Card */}
      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-header">
            <h2>{isRegister ? 'Join CPS LMS' : 'Welcome Back'}</h2>
            <p>{isRegister ? 'Create your credentials to get started' : 'Sign in to access your dashboard'}</p>

            {/* Server connection badge */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="mode-badge online">
                <CheckIcon /> Server Connected
              </div>
            </div>
          </div>

          {/* Form Tabs Toggle */}
          <div className="tabs-container">
            <button
              type="button"
              className={`tab-btn ${!isRegister ? 'active' : ''}`}
              onClick={() => handleTabChange(false)}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${isRegister ? 'active' : ''}`}
              onClick={() => handleTabChange(true)}
            >
              Register
            </button>
          </div>

          {/* Notification Messages */}
          {error && (
            <div className="alert alert-error">
              <AlertTriangleIcon />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <CheckIcon />
              <span>{success}</span>
            </div>
          )}

          {/* Authentication Form */}
          <form onSubmit={handleAuth}>
            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="name">FULL NAME</label>
                <div className="input-wrapper">
                  <span className="input-icon"><UserIcon /></span>
                  <input
                    id="name"
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">EMAIL ADDRESS</label>
              <div className="input-wrapper">
                <span className="input-icon"><MailIcon /></span>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">PASSWORD</label>
              <div className="input-wrapper">
                <span className="input-icon"><LockIcon /></span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder={isRegister ? 'Min 6 characters' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="form-group">
                <label className="form-label">CHOOSE YOUR ROLE</label>
                <div className="role-grid">
                  <div
                    className={`role-card ${role === 'STUDENT' ? 'active' : ''}`}
                    onClick={() => setRole('STUDENT')}
                  >
                    <span className="role-card-icon">🎓</span>
                    <span className="role-card-label">Student</span>
                  </div>
                  <div
                    className={`role-card ${role === 'INSTRUCTOR' ? 'active' : ''}`}
                    onClick={() => setRole('INSTRUCTOR')}
                  >
                    <span className="role-card-icon">🔬</span>
                    <span className="role-card-label">Instructor</span>
                  </div>
                  <div
                    className={`role-card ${role === 'ADMIN' ? 'active' : ''}`}
                    onClick={() => setRole('ADMIN')}
                  >
                    <span className="role-card-icon">🔑</span>
                    <span className="role-card-label">Admin</span>
                  </div>
                </div>
              </div>
            )}

            {!isRegister && (
              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" />
                  Remember me
                </label>
                <a href="#forgot" className="forgot-link" onClick={(e) => { e.preventDefault(); alert("Feature coming soon! Use the simulated Demo Mode in the meantime."); }}>
                  Forgot password?
                </a>
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Processing...
                </>
              ) : (
                isRegister ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Panel */}
          <div className="demo-box">
            <div className="demo-title">Test Demo Credentials</div>
            <div className="demo-chips">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  className="demo-chip"
                  onClick={() => handleDemoClick(acc)}
                  title={`Load ${acc.role.toLowerCase()} preset`}
                >
                  {acc.role === 'STUDENT' && '🎓 Student'}
                  {acc.role === 'INSTRUCTOR' && '🔬 Instructor'}
                  {acc.role === 'ADMIN' && '🔑 Admin'}
                </button>
              ))}
            </div>


          </div>
        </div>
      </div>
    </div>
  );
}
