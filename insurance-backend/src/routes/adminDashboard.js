// src/routes/adminDashboard.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getDashboardStats, getRecentActivities } = require('../controllers/adminDashboardController'); // Removed getPendingTasks

// Dashboard stats
router.get('/stats', protect, getDashboardStats);

// Recent activities
router.get('/recent-activities', protect, getRecentActivities);



module.exports = router;