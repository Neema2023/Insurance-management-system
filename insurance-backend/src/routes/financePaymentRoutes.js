const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    deletePayment
} = require('../controllers/financePaymentController');

// All routes require authentication and finance role
router.use(protect);
router.use(authorize('finance'));

// IMPORTANT: Specific routes must come before parameterized routes
// GET all payments - this must come BEFORE /:id route
router.get('/', getPayments);

// POST create payment
router.post('/', createPayment);

// GET payment by ID - this comes after the specific routes
router.get('/:id', getPaymentById);

// PUT update payment
router.put('/:id', updatePayment);

// DELETE payment
router.delete('/:id', deletePayment);

module.exports = router;