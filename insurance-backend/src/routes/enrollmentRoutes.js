const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');

// ============================================
// PUBLIC ROUTES - NO AUTHENTICATION REQUIRED
// ============================================

// Validate Enrollment Token (from email link)
router.get('/validate-token', enrollmentController.validateEnrollmentToken);

// Submit Coverage (uses token for verification)
router.post('/coverage', enrollmentController.submitCoverage);

// ============================================
// PROTECTED ROUTES - Require Authentication
// ============================================

// Initiate Enrollment - HR/Admin only
router.post('/initiate', enrollmentController.initiateEnrollment);

// Send to Provider - Finance/Admin only
router.post('/send-to-provider', enrollmentController.sendToProvider);

module.exports = router;