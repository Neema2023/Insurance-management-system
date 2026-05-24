const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/auth')

const {
    getEnrollmentsAwaitingFinance,
    getEnrollmentsApprovedFinance,
    approveFinance,
    getExpiredPolicies,
    getFinanceStatistics,
    getReports,
    generateReport,
    fixMissingEmployeeData,
    getEnrollmentDetails,
    debugAllEnrollments,
    fixPolicyLinking,
    resendToProvider
} = require('../controllers/financeController')

// 🟦 Awaiting Finance (Pending Approvals)
router.get('/enrollments-awaiting', protect, authorize('finance'), getEnrollmentsAwaitingFinance)

// 🟨 Approved Finance (Already Approved with Policy Details)
router.get('/enrollments-approved', protect, authorize('finance'), getEnrollmentsApprovedFinance)

// Get single enrollment details
router.get('/enrollment/:id', protect, authorize('finance'), getEnrollmentDetails)

// 🟩 Approve Enrollment (Creates Policy & Sends to Provider)
router.post('/approve/:id', protect, authorize('finance'), approveFinance)

// 📤 Resend Policy to Provider
router.post('/resend-to-provider/:id', protect, authorize('finance'), resendToProvider)

// 🟥 Expired Policies
router.get('/policies/expired', protect, authorize('finance'), getExpiredPolicies)

// 🟧 Finance statistics
router.get('/reports/statistics', protect, authorize('finance'), getFinanceStatistics)

// 🟢 Reports
router.get('/reports', protect, authorize('finance'), getReports)
router.post('/reports/generate', protect, authorize('finance'), generateReport)

// 🛠️ Admin: Fix missing employee data
router.post('/fix-employee-data', protect, authorize('finance', 'admin'), fixMissingEmployeeData)

// 🔗 Fix policy-enrollment linking
router.post('/fix-policy-linking', protect, authorize('finance', 'admin'), fixPolicyLinking)

// 🐛 Debug: Check all enrollments
router.get('/debug/all', protect, authorize('finance', 'admin'), debugAllEnrollments)

module.exports = router