const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice
} = require('../controllers/financeInvoiceController');

router.use(protect, authorize('finance'));

router.get('/', getInvoices);
router.post('/', createInvoice);
router.put('/:id', updateInvoice);
router.delete('/:id', deleteInvoice);

module.exports = router;