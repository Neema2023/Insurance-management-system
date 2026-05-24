const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getVendors,
    getVendorById,
    createVendor,
    updateVendor,
    deleteVendor,
    toggleVendorStatus
} = require('../controllers/financeVendorController');

// All routes require authentication and finance role
router.use(protect);
router.use(authorize('finance'));

// Routes
router.get('/', getVendors);
router.get('/:id', getVendorById);
router.post('/', createVendor);
router.put('/:id', updateVendor);
router.delete('/:id', deleteVendor);
router.post('/:id/toggle-status', toggleVendorStatus);

module.exports = router;