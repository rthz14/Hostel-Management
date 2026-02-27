import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
};

// Complaint endpoints
export const complaintAPI = {
  createComplaint: (complaintData) => api.post('/complaints', complaintData),
  getMyComplaints: (filters = {}) => api.get('/complaints/my', { params: filters }),
  getComplaintById: (id) => api.get(`/complaints/detail/${id}`),
  getAllComplaints: (filters = {}) => api.get('/complaints', { params: filters }),
  updateComplaintStatus: (id, status) => api.put(`/complaints/status/${id}`, { status }),
  assignComplaint: (id, assignedTo) => api.put(`/complaints/assign/${id}`, { assignedTo }),
  getStatistics: () => api.get('/complaints/stats/all'),
};

export default api;
