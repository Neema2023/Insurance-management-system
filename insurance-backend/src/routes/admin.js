const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// ===== Dashboard =====
router.get('/dashboard/stats', protect, authorize('admin'), adminController.getDashboardStats);
// router.get('/dashboard/pending-tasks', protect, authorize('admin'), adminController.getPendingTasks); // REMOVED - function doesn't exist
router.get('/dashboard/recent-activities', protect, authorize('admin'), adminController.getRecentActivities);

// ===== Users Management =====
router.get('/users', protect, authorize('admin'), adminController.getUsers);
router.post('/users', protect, authorize('admin'), adminController.createUser);
router.put('/users/:id', protect, authorize('admin'), adminController.updateUser);
router.delete('/users/:id', protect, authorize('admin'), adminController.deleteUser);
router.patch('/users/:id/toggle-status', protect, authorize('admin'), adminController.toggleUserStatus);

module.exports = router;