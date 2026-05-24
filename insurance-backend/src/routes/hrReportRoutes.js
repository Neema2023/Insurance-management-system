// src/routes/hrReportRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const hrReportController = require('../controllers/hrReportController');

// ===== HR Reports =====
router.get('/summary', protect, authorize('HR', 'Admin'), hrReportController.getSummary);
router.get('/active-policies', protect, authorize('HR', 'Admin'), hrReportController.getActivePolicies);
router.get('/enrollments', protect, authorize('HR', 'Admin'), hrReportController.getEnrollments);
router.get('/premiums', protect, authorize('HR', 'Admin'), hrReportController.getPremiums);

// ===== Employee Management =====
router.get('/employees', protect, authorize('HR', 'Admin'), hrReportController.getAllEmployees);
router.get('/department-stats', protect, authorize('HR', 'Admin'), hrReportController.getDepartmentStats);
router.put('/employees/:userId/department', protect, authorize('HR', 'Admin'), hrReportController.updateEmployeeDepartment);
router.post('/employees/departments/bulk', protect, authorize('HR', 'Admin'), hrReportController.bulkUpdateDepartments);

module.exports = router;