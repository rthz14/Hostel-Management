import React, { useState, useEffect } from 'react';
import ComplaintList from '../components/ComplaintList';
import { complaintAPI } from '../services/api';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await complaintAPI.getAllComplaints({
        status: filterStatus || undefined,
        category: filterCategory || undefined,
        priority: filterPriority || undefined,
      });
      setComplaints(response.data.complaints || []);
      setErrorMessage('');
    } catch (err) {
      setErrorMessage('Failed to fetch complaints');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await complaintAPI.getStatistics();
      setStatistics(response.data);
    } catch (err) {
      console.error('Failed to fetch statistics', err);
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchStatistics();
  }, [filterStatus, filterCategory, filterPriority]);

  const handleStatusChange = async (complaintId, newStatus) => {
    setLoading(true);
    try {
      await complaintAPI.updateComplaintStatus(complaintId, newStatus);
      setSuccessMessage('Complaint status updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchComplaints();
      fetchStatistics();
    } catch (err) {
      setErrorMessage('Failed to update complaint status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <h1 style={{ margin: 0 }}>⚙️ Admin Dashboard</h1>
          <span style={{ backgroundColor: '#ef4444', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.5px' }}>ADMIN ONLY</span>
        </div>
        <p>Manage and monitor all complaints across the hostel</p>
      </div>

      {/* Admin Info Box */}
      <div style={{ backgroundColor: '#f0f9ff', border: '2px solid #0ea5e9', borderRadius: '12px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>ℹ️</span>
        <div>
          <p style={{ margin: '0 0 6px 0', fontWeight: '600', color: '#0369a1' }}>Admin Panel - View and Manage Complaints</p>
          <p style={{ margin: 0, color: '#0c4a6e', fontSize: '0.95rem' }}>You can view all complaints submitted by students and update their status. To submit a complaint yourself, please use the Student Dashboard.</p>
        </div>
      </div>

      {successMessage && <div className="success-message">{successMessage}</div>}
      {errorMessage && <div className="error-message-box">{errorMessage}</div>}

      {/* Statistics Section */}
      {statistics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          <div className="stat-card">
            <h3>📊 Total Complaints</h3>
            <div className="number" style={{ color: '#6366f1' }}>
              {statistics.totalComplaints}
            </div>
          </div>
          <div className="stat-card">
            <h3>🔔 Pending</h3>
            <div className="number" style={{ color: '#f59e0b' }}>
              {statistics.byStatus.pending}
            </div>
          </div>
          <div className="stat-card">
            <h3>⏳ In Progress</h3>
            <div className="number" style={{ color: '#3b82f6' }}>
              {statistics.byStatus.inProgress}
            </div>
          </div>
          <div className="stat-card">
            <h3>✓ Resolved</h3>
            <div className="number" style={{ color: '#10b981' }}>
              {statistics.byStatus.resolved}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filter-section">
        <div className="filter-group">
          <label htmlFor="filter-status">📊 Filter by Status</label>
          <select
            id="filter-status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">🔔 Pending</option>
            <option value="In Progress">⏳ In Progress</option>
            <option value="Resolved">✓ Resolved</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="filter-category">🏷️ Filter by Category</label>
          <select
            id="filter-category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Plumbing">💧 Plumbing</option>
            <option value="Electrical">⚡ Electrical</option>
            <option value="Furniture">🛏️ Furniture</option>
            <option value="Hygiene">🧹 Hygiene</option>
            <option value="Noise">🔊 Noise</option>
            <option value="Maintenance">🔧 Maintenance</option>
            <option value="Other">📝 Other</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="filter-priority">⚡ Filter by Priority</label>
          <select
            id="filter-priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="Low">🟢 Low</option>
            <option value="Medium">🟡 Medium</option>
            <option value="High">🔴 High</option>
            <option value="Critical">⛔ Critical</option>
          </select>
        </div>
      </div>

      {/* Complaints List */}
      <ComplaintList
        complaints={complaints}
        isAdmin={true}
        onStatusChange={handleStatusChange}
        loading={loading}
      />
    </div>
  );
}
