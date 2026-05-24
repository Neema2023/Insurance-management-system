const Vendor = require('../models/Vendor');

// GET /api/finance/vendors
exports.getVendors = async(req, res) => {
    try {
        const { type, status, search } = req.query;

        let query = {};

        // Filter by vendor type
        if (type) {
            query.vendorType = type;
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Search by name or contact person
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { contactPerson: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const vendors = await Vendor.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: vendors.length,
            data: vendors
        });
    } catch (error) {
        console.error('Get vendors error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// GET /api/finance/vendors/:id
exports.getVendorById = async(req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        res.json({
            success: true,
            data: vendor
        });
    } catch (error) {
        console.error('Get vendor by id error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// POST /api/finance/vendors
exports.createVendor = async(req, res) => {
    try {
        const {
            name,
            vendorType,
            contactPerson,
            phone,
            email,
            address,
            paymentTerms,
            customPaymentTerms,
            status,
            notes
        } = req.body;

        // Validate required fields
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Vendor name is required'
            });
        }

        // Check if vendor already exists
        const existingVendor = await Vendor.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (existingVendor) {
            return res.status(400).json({
                success: false,
                message: 'Vendor with this name already exists'
            });
        }

        // Prepare vendor data
        const vendorData = {
            name,
            vendorType: vendorType || 'Other',
            contactPerson: contactPerson || '',
            phone: phone || '',
            email: email || '',
            address: address || '',
            paymentTerms: paymentTerms || 'Net 30',
            status: status || 'Active',
            notes: notes || ''
        };

        // Add custom payment terms if provided
        if (paymentTerms === 'Custom' && customPaymentTerms) {
            vendorData.customPaymentTerms = customPaymentTerms;
        }

        // Add createdBy if user is authenticated
        if (req.user && req.user._id) {
            vendorData.createdBy = req.user._id;
        }

        const vendor = await Vendor.create(vendorData);

        res.status(201).json({
            success: true,
            data: vendor,
            message: 'Vendor created successfully'
        });
    } catch (error) {
        console.error('Create vendor error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create vendor'
        });
    }
};

// PUT /api/finance/vendors/:id
exports.updateVendor = async(req, res) => {
    try {
        const {
            name,
            vendorType,
            contactPerson,
            phone,
            email,
            address,
            paymentTerms,
            customPaymentTerms,
            status,
            notes
        } = req.body;

        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        // Check if name already exists (excluding current vendor)
        if (name && name !== vendor.name) {
            const existingVendor = await Vendor.findOne({
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                _id: { $ne: req.params.id }
            });
            if (existingVendor) {
                return res.status(400).json({
                    success: false,
                    message: 'Vendor with this name already exists'
                });
            }
        }

        // Update fields
        if (name !== undefined) vendor.name = name;
        if (vendorType !== undefined) vendor.vendorType = vendorType;
        if (contactPerson !== undefined) vendor.contactPerson = contactPerson;
        if (phone !== undefined) vendor.phone = phone;
        if (email !== undefined) vendor.email = email;
        if (address !== undefined) vendor.address = address;
        if (paymentTerms !== undefined) vendor.paymentTerms = paymentTerms;
        if (status !== undefined) vendor.status = status;
        if (notes !== undefined) vendor.notes = notes;

        // Handle custom payment terms
        if (paymentTerms === 'Custom' && customPaymentTerms) {
            vendor.customPaymentTerms = customPaymentTerms;
        } else if (paymentTerms !== 'Custom') {
            vendor.customPaymentTerms = undefined;
        }

        await vendor.save();

        res.json({
            success: true,
            data: vendor,
            message: 'Vendor updated successfully'
        });
    } catch (error) {
        console.error('Update vendor error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update vendor'
        });
    }
};

// DELETE /api/finance/vendors/:id
exports.deleteVendor = async(req, res) => {
    try {
        const vendor = await Vendor.findByIdAndDelete(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        res.json({
            success: true,
            message: 'Vendor deleted successfully'
        });
    } catch (error) {
        console.error('Delete vendor error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete vendor'
        });
    }
};

// POST /api/finance/vendors/:id/toggle-status
exports.toggleVendorStatus = async(req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        vendor.status = vendor.status === 'Active' ? 'Inactive' : 'Active';
        await vendor.save();

        res.json({
            success: true,
            data: vendor,
            message: `Vendor ${vendor.status === 'Active' ? 'activated' : 'deactivated'} successfully`
        });
    } catch (error) {
        console.error('Toggle vendor status error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to toggle vendor status'
        });
    }
};