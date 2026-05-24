const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getReconciliations,
    getReconciliationById,
    createReconciliation,
    updateReconciliation,
    matchTransactions,
    markAsReconciled,
    deleteReconciliation
} = require('../controllers/financeReconciliationController');

// All routes require authentication and finance role
router.use(protect);
router.use(authorize('finance'));

// Routes
router.get('/', getReconciliations);
router.get('/:id', getReconciliationById);
router.post('/', createReconciliation);
router.put('/:id', updateReconciliation);
router.post('/:id/match', matchTransactions);
router.post('/:id/mark-reconciled', markAsReconciled);
router.delete('/:id', deleteReconciliation);

module.exports = router;