
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'visitor' | 'learner' | 'admin';
}

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    setAuthLoading(true);

    apiRequest<{ user: AuthUser }>('/api/v1/auth/me')
      .then((response) => {
        if (active) setUser(response.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await apiRequest<{ message: string }>('/api/v1/auth/logout', {
        method: 'POST',
      });
      setUser(null);
      setMobileMenuOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="header-root">
      <div className="app-container header-inner">
        <Link to="/" className="brand-link">
          <span style={{ fontSize: '1.5rem' }}>⚡</span>
          <span>AXIVON <span className="brand-badge">LEARN</span></span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/courses" className={`nav-item ${isActive('/courses') ? 'active' : ''}`}>Courses</Link>
          <Link to="/learning-paths" className={`nav-item ${isActive('/learning-paths') ? 'active' : ''}`}>Learning Paths</Link>
          <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>Dashboard</Link>
          <Link to="/admin" className={`nav-item ${isActive('/admin') ? 'active' : ''}`}>Admin CMS</Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {!authLoading && (
            user ? (
              <>
                <span className="nav-item">
                  {user.name || user.email} ({user.role})
                </span>
                <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
              </>
            )
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex' }}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div style={{
          background: 'var(--bg-surface-elevated)',
          borderBottom: '1px solid var(--border-default)',
          padding: '1rem var(--space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="nav-item">Home</Link>
          <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="nav-item">Courses</Link>
          <Link to="/learning-paths" onClick={() => setMobileMenuOpen(false)} className="nav-item">Learning Paths</Link>
          <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="nav-item">Dashboard</Link>
          <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="nav-item">Admin CMS</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="nav-item">About</Link>

          {!authLoading && (
            user ? (
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                Sign Out
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="nav-item">Sign In</Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="nav-item">Get Started</Link>
              </>
            )
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
