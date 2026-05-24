const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const {
    selectCoverage,
    getEmployeePolicies,
    getEnrollmentByToken,
    getCurrentEnrollment,
    getPoliciesByEnrollment,
    getEmployeeCoverage,
    getCoverageStats
} = require('../controllers/employeeController');

// ★★★ DEBUG ROUTE - TEST IF EMPLOYEE ROUTES ARE WORKING ★★★
router.get('/debug-test', (req, res) => {
    console.log('=== EMPLOYEE ROUTES WORKING ===');
    console.log('User:', req.user);
    res.json({
        success: true,
        message: 'Employee routes are working!',
        user: req.user ? {
            id: req.user._id,
            email: req.user.email,
            role: req.user.role
        } : 'No user data'
    });
});

// ★★★ ALL ROUTES REQUIRE AUTHENTICATION ★★★
router.use(protect);

// GET: Employee gets their current enrollment
router.get('/enrollments/current', authorize('employee'), getCurrentEnrollment);

// GET: Employee gets their policies
router.get('/policies', authorize('employee', 'manager'), getEmployeePolicies);

// GET: Employee gets policies by enrollment (optional filter)
router.get('/policies/by-enrollment', authorize('employee'), getPoliciesByEnrollment);

// GET: Employee gets coverage information
router.get('/coverage', authorize('employee'), getEmployeeCoverage);

// GET: Employee gets coverage statistics
router.get('/coverage/stats', authorize('employee'), getCoverageStats);

// PUT: Employee selects coverage for an enrollment
router.put('/enrollments/:id/coverage', authorize('employee'), selectCoverage);

// GET: Get enrollment data by token (public but token-protected)
router.get('/enrollments/token/:token', getEnrollmentByToken);

module.exports = router;