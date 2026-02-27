import React, { useState, useEffect } from 'react';
import ComplaintForm from '../components/ComplaintForm';
import ComplaintList from '../components/ComplaintList';
import { complaintAPI } from '../services/api';

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await complaintAPI.getMyComplaints({
        status: filterStatus || undefined,
        category: filterCategory || undefined,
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

  useEffect(() => {
    fetchComplaints();
  }, [filterStatus, filterCategory]);

  const handleSubmitComplaint = async (formData) => {
    setLoading(true);
    try {
      await complaintAPI.createComplaint(formData);
      setSuccessMessage('✓ Complaint submitted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchComplaints();
    } catch (err) {
      setErrorMessage('❌ ' + (err.response?.data?.message || 'Failed to submit complaint'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <h1 style={{ margin: 0 }}>📋 Student Dashboard</h1>
          <span style={{ backgroundColor: '#10b981', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.5px' }}>STUDENT ONLY</span>
        </div>
        <p>Submit and track your complaints here</p>
      </div>

      {successMessage && <div className="success-message">{successMessage}</div>}
      {errorMessage && <div className="error-message-box">{errorMessage}</div>}

      <ComplaintForm onSubmit={handleSubmitComplaint} loading={loading} />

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
      </div>

      <ComplaintList
        complaints={complaints}
        isAdmin={false}
        loading={loading}
      />
    </div>
  );
}
