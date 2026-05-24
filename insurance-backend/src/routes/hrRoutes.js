const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hrController');
const { protect, authorize } = require('../middleware/auth');

// ---------------- EXISTING ROUTES (untouched) ----------------
router.post('/enrollments/initiate', protect, authorize('hr', 'admin'), hrController.initiateEnrollment);
router.get('/enrollments/pending', protect, authorize('hr', 'admin', 'provider'), hrController.getPendingEnrollments);
router.get('/enrollments/stats', protect, authorize('hr', 'admin'), hrController.getEnrollmentStats);

// ---------------- ADDED HR PROFILE ROUTES ----------------
router.get('/profile', protect, authorize('hr', 'admin'), hrController.getHRProfile);
router.put('/profile', protect, authorize('hr', 'admin', 'provider'), hrController.updateHRProfile);
router.put('/avatar', protect, authorize('hr', 'admin'), hrController.updateAvatar);
router.put('/change-password', protect, authorize('hr', 'admin'), hrController.changePassword);
router.put('/toggle-two-factor', protect, authorize('hr', 'admin'), hrController.toggleTwoFactor);

module.exports = router;