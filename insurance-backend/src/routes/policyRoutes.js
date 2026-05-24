const express = require('express');
const router = express.Router();
const { createPolicy, sendPolicyToProvider } = require('../controllers/policyController');

// 🔹 POST /api/policies/create
router.post('/create', createPolicy);

// 🔹 POST /api/policies/send-policy/:enrollmentId
router.post('/send-policy/:enrollmentId', sendPolicyToProvider);

module.exports = router;