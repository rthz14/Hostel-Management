import React, { useState } from 'react';

const statusBadgeClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'badge-pending';
    case 'In Progress':
      return 'badge-in-progress';
    case 'Resolved':
      return 'badge-resolved';
    default:
      return '';
  }
};

const priorityBadgeClass = (priority) => {
  switch (priority) {
    case 'Low':
      return 'badge-low';
    case 'Medium':
      return 'badge-medium';
    case 'High':
      return 'badge-high';
    case 'Critical':
      return 'badge-critical';
    default:
      return '';
  }
};

export default function ComplaintList({
  complaints,
  isAdmin,
  onStatusChange,
  onAssign,
  loading,
}) {
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  const statuses = ['Pending', 'In Progress', 'Resolved'];

  const handleStatusChange = (complaint) => {
    setSelectedComplaint(complaint);
    setNewStatus(complaint.status);
    setShowStatusModal(true);
  };

  const submitStatusChange = async () => {
    if (onStatusChange && selectedComplaint) {
      await onStatusChange(selectedComplaint._id, newStatus);
      setShowStatusModal(false);
      setSelectedComplaint(null);
    }
  };

  if (!complaints || complaints.length === 0) {
    return (
      <div className="card">
        <p style={{ textAlign: 'center', color: '#999' }}>
          No complaints found.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <span style={{ fontSize: '1.8rem' }}>📑</span>
        <div>
          <h2 style={{ margin: 0, display: 'inline' }}>{isAdmin ? 'All Complaints' : 'Your Complaints'}</h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>{isAdmin ? 'View and manage all complaints from students' : 'Track your submitted complaints'}</p>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Category</th>
            <th>Description</th>
            <th>Priority</th>
            <th>Status</th>
            {!isAdmin && <th>Submitted</th>}
            {isAdmin && <th>Submitted By</th>}
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {complaints.map((complaint) => (
            <tr key={complaint._id}>
              <td style={{ fontSize: '0.85rem' }}>
                {complaint._id.substring(0, 8)}...
              </td>
              <td>{complaint.category}</td>
              <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {complaint.description}
              </td>
              <td>
                <span
                  className={`badge ${priorityBadgeClass(complaint.priority)}`}
                >
                  {complaint.priority}
                </span>
              </td>
              <td>
                <span className={`badge ${statusBadgeClass(complaint.status)}`}>
                  {complaint.status}
                </span>
              </td>
              <td>
                {!isAdmin &&
                  new Date(complaint.createdAt).toLocaleDateString()}
              </td>
              <td>
                {isAdmin && (
                  <div>
                    <div>
                      <strong>{complaint.user?.name}</strong>
                    </div>
                    <small>{complaint.user?.email}</small>
                  </div>
                )}
              </td>
              {isAdmin && (
                <td>
                  <button
                    onClick={() => handleStatusChange(complaint)}
                    className="btn-secondary"
                    style={{ fontSize: '0.85rem', padding: '5px 10px' }}
                    disabled={loading}
                  >
                    Update Status
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Update Complaint Status</h3>
            <p>Complaint ID: {selectedComplaint?._id.substring(0, 8)}...</p>
            <div className="form-group">
              <label htmlFor="status">New Status</label>
              <select
                id="status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowStatusModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={submitStatusChange}
                className="btn-primary"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
