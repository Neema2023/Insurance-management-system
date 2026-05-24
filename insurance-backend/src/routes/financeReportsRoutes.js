const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getReports,
    getReportById,
    generateReport,
    deleteReport,
    getDashboardSummary
} = require('../controllers/financeReportController');

// All routes require authentication and finance role
router.use(protect);
router.use(authorize('finance'));

// IMPORTANT: Order matters - put specific routes before parameter routes
router.get('/dashboard/summary', getDashboardSummary);
router.get('/', getReports);
router.get('/:id', getReportById);
router.post('/generate', generateReport);
router.delete('/:id', deleteReport);

module.exports = router;