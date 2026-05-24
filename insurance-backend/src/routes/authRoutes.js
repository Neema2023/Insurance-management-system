const express = require('express');
const router = express.Router();

const {
    register,
    login,
    getMe,
    forgotPassword,
    resetPasswordWithToken,
    validateResetToken,
    debugResetToken
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');

// PUBLIC ROUTES
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPasswordWithToken);
router.post('/validate-reset-token', validateResetToken);

// PROTECTED ROUTES
router.get('/me', protect, getMe);

// DEBUG ROUTE
router.get('/debug-token/:email', debugResetToken);

module.exports = router;