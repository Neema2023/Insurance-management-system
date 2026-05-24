// routes/policyTypeRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getPolicyTypes } = require('../controllers/policyTypeController');

// GET /api/policy-types
router.get('/', protect, authorize('finance'), getPolicyTypes);

module.exports = router;