import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
    navigate('/login');
  };

  return (
    <nav>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0, padding: '0 20px' }}>
        <Link to="/" style={{ fontSize: 0, margin: 0 }}>
          <h1 style={{ margin: 0, color: 'white', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '2rem' }}>🏢</span>
            Hostel Management
          </h1>
        </Link>

        <div className="nav-right">
          {user ? (
            <div className="user-menu">
              <span style={{ fontSize: '1rem', fontWeight: '500' }}>👤 {user.name}</span>
              {user.role === 'student' && (
                <Link to="/student-dashboard">📋 Dashboard</Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin-dashboard">⚙️ Admin Panel</Link>
              )}
              <button
                onClick={handleLogout}
                className="btn-danger"
                style={{ padding: '8px 16px', fontSize: '0.95rem' }}
              >
                🚪 Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
