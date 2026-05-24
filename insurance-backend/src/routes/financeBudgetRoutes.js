const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getBudgets,
    getBudgetById,
    createBudget,
    updateBudget,
    deleteBudget,
    getBudgetSummary
} = require('../controllers/financeBudgetController');

// All routes require authentication and finance role
router.use(protect);
router.use(authorize('finance'));

// Routes
router.get('/', getBudgets);
router.get('/summary', getBudgetSummary);
router.get('/:id', getBudgetById);
router.post('/', createBudget);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);

module.exports = router;