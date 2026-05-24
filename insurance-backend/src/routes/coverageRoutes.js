const express = require('express');
const router = express.Router();
const { validateToken, submitCoverage } = require('../controllers/coverageController');

// Validate enrollment token link
router.get('/validate-token', validateToken);

// Submit coverage for enrollment
router.post('/:id/coverage', submitCoverage);

module.exports = router;