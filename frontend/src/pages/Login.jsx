import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function Login({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('Please fill in all fields');
        setLoading(false);
        return;
      }

      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);

      if (user.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/student-dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🏢</div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Hostel Management</h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Complaint Management System</p>
        </div>

        {error && (
          <div className="error-message-box" style={{ marginBottom: '24px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginBottom: '20px' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                Logging in...
              </>
            ) : (
              '✓ Login'
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
            Don't have an account? <Link to="/register" style={{ fontWeight: '600' }}>Create one</Link>
          </p>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
          <p style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1e293b', marginBottom: '12px' }}>📋 Demo Credentials:</p>
          <div style={{ backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', lineHeight: '1.6' }}>
            <p><strong>👨 Student Account:</strong><br />
              Email: <code style={{ backgroundColor: 'white', padding: '2px 6px', borderRadius: '4px' }}>student@test.com</code><br />
              Password: <code style={{ backgroundColor: 'white', padding: '2px 6px', borderRadius: '4px' }}>password123</code>
            </p>
            <p style={{ marginTop: '10px' }}><strong>👨‍💼 Admin Account:</strong><br />
              Email: <code style={{ backgroundColor: 'white', padding: '2px 6px', borderRadius: '4px' }}>admin@test.com</code><br />
              Password: <code style={{ backgroundColor: 'white', padding: '2px 6px', borderRadius: '4px' }}>password123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
