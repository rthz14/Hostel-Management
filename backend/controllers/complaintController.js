const Complaint = require('../models/Complaint');
const User = require('../models/User');

// Student submits complaint
exports.createComplaint = async (req, res) => {
  try {
    const { category, description, priority } = req.body;

    // Validation
    if (!category || !description) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (description.length < 10) {
      return res.status(400).json({ message: 'Description must be at least 10 characters' });
    }

    const complaint = await Complaint.create({
      user: req.user.id,
      category,
      description,
      priority: priority || 'Medium',
    });

    const populatedComplaint = await complaint.populate('user', 'name email');

    res.status(201).json({
      message: 'Complaint submitted successfully',
      complaint: populatedComplaint,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Student views own complaints
exports.getMyComplaints = async (req, res) => {
  try {
    const { status, category } = req.query;

    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    const complaints = await Complaint.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single complaint by ID
exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user is the complaint owner or admin
    if (
      complaint.user._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to view this complaint' });
    }

    res.json({ complaint });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin views all complaints
exports.getAllComplaints = async (req, res) => {
  try {
    const { status, category, priority } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (priority) {
      query.priority = priority;
    }

    const complaints = await Complaint.find(query)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin updates complaint status
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Please provide a status' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.status = status;
    await complaint.save();

    const updatedComplaint = await complaint.populate('user', 'name email');

    res.json({
      message: 'Complaint status updated',
      complaint: updatedComplaint,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin assigns complaint to staff
exports.assignComplaint = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({ message: 'Please provide staff ID' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Verify staff user exists
    const staff = await User.findById(assignedTo);
    if (!staff) {
      return res.status(400).json({ message: 'Staff user not found' });
    }

    complaint.assignedTo = assignedTo;
    await complaint.save();

    const updatedComplaint = await complaint.populate('user', 'name email').populate('assignedTo', 'name email');

    res.json({
      message: 'Complaint assigned successfully',
      complaint: updatedComplaint,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get complaint statistics
exports.getStatistics = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'In Progress' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });

    const complaintsByCategory = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const complaintsByPriority = await Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    res.json({
      totalComplaints,
      byStatus: {
        pending: pendingComplaints,
        inProgress: inProgressComplaints,
        resolved: resolvedComplaints,
      },
      byCategory: complaintsByCategory,
      byPriority: complaintsByPriority,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};