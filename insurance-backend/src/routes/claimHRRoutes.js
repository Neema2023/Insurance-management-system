const express = require('express');
const router = express.Router();
const {
    submitClaim,
    getMyClaims,
    getMyActivePolicies, // Added this import
    getPendingClaims,
    approveClaim,
    rejectClaim
} = require('../controllers/claimController');
const { protect, authorize } = require('../middleware/auth');

// ===========================
// Employee/Manager Routes
// ===========================

// Submit new claim
router.post('/submit', protect, authorize('employee', 'manager'), submitClaim);

// Get logged-in employee claims
router.get('/my-claims', protect, authorize('employee'), getMyClaims);

// Get Active Policies for logged-in employee (for claim submission)
router.get('/my-active-policies', protect, authorize('employee'), getMyActivePolicies);

// ===========================
// HR/Manager Routes
// ===========================

// Get all pending claims (HR/Manager)
router.get('/pending', protect, authorize('hr', 'manager'), getPendingClaims);

// Approve claim
router.put('/approve/:claimId', protect, authorize('hr', 'manager'), approveClaim);

// Reject claim with reason
router.put('/reject/:claimId', protect, authorize('hr', 'manager'), rejectClaim);

module.exports = router;