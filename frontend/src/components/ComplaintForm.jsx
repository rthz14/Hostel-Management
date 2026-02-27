import React, { useState } from 'react';

export default function ComplaintForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    priority: 'Medium',
  });

  const [errors, setErrors] = useState({});

  const categories = [
    'Plumbing',
    'Electrical',
    'Furniture',
    'Hygiene',
    'Noise',
    'Maintenance',
    'Other',
  ];

  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    if (!formData.description || formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit(formData);
    setFormData({
      category: '',
      description: '',
      priority: 'Medium',
    });
  };

  return (
    <div className="card" style={{ borderLeft: '4px solid #6366f1', marginBottom: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <span style={{ fontSize: '1.8rem' }}>✉️</span>
        <div>
          <h2 style={{ margin: 0, display: 'inline' }}>Submit a New Complaint</h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>Tell us about any issues in the hostel</p>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="category">Category *</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <div className="error-message">❌ {errors.category}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="5"
            placeholder="Describe your complaint in detail..."
            disabled={loading}
          ></textarea>
          {errors.description && <div className="error-message">❌ {errors.description}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            disabled={loading}
          >
            {priorities.map((pri) => (
              <option key={pri} value={pri}>
                {pri}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? (
            <>
              <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
              Submitting...
            </>
          ) : (
            '✓ Submit Complaint'
          )}
        </button>
      </form>
    </div>
  );
}
