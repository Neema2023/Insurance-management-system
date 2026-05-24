const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getClaims,
    forwardToProvider,
    processClaim,
    processReimbursement
} = require('../controllers/claimProviderController');

// Provider gets all claims assigned to them
router.get('/claims', protect, authorize('Provider'), getClaims);

// HR forwards a claim to provider
router.put('/forward/:claimId', protect, authorize('HR'), forwardToProvider);

// Provider approves/rejects a claim
router.put('/process/:claimId', protect, authorize('Provider'), processClaim);

// Provider processes reimbursement
router.put('/reimburse/:claimId', protect, authorize('Provider'), processReimbursement);

module.exports = router;