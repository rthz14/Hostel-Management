const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
  assignComplaint,
  getComplaintById,
  getStatistics,
} = require('../controllers/complaintController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// Student routes
router.post('/', protect, createComplaint);
router.get('/my', protect, getMyComplaints);
router.get('/detail/:id', protect, getComplaintById);

// Admin routes
router.get('/', protect, adminOnly, getAllComplaints);
router.put('/status/:id', protect, adminOnly, updateComplaintStatus);
router.put('/assign/:id', protect, adminOnly, assignComplaint);
router.get('/stats/all', protect, adminOnly, getStatistics);

module.exports = router;