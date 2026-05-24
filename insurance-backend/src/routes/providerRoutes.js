const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/auth')
const {
    getPendingPolicies,
    confirmPolicy,
    getAllPolicies,
    getPolicyDetails,
    getProviderClaims,
    reviewClaim,
    getProviderStatistics,
    receivePolicyFromFinance
} = require('../controllers/providerController')

// 📥 Receive policy from finance (webhook - no auth required)
router.post('/receive-policy', receivePolicyFromFinance)

// POLICIES - Protected endpoints
router.get('/policies/pending', protect, authorize('provider'), getPendingPolicies)
router.get('/policies/all', protect, authorize('provider'), getAllPolicies)
router.get('/policies/:policyId', protect, authorize('provider'), getPolicyDetails)
router.post('/confirm/:policyId', protect, authorize('provider'), confirmPolicy)

// CLAIMS
router.get('/claims/pending', protect, authorize('provider'), getProviderClaims)
router.post('/claims/review/:claimId', protect, authorize('provider'), reviewClaim)

// STATISTICS
router.get('/statistics', protect, authorize('provider'), getProviderStatistics)

module.exports = router