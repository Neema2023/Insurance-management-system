const Policy = require('../models/Policy');
const Enrollment = require('../models/Enrollment');

// Create a new policy
exports.createPolicy = async(req, res) => {
    try {
        const {
            type,
            title,
            description,
            coverageAmount,
            premium,
            startDate,
            endDate,
            enrollmentId,
            planType
        } = req.body;

        // Validate required fields
        if (!title || !description || !coverageAmount || !premium || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Generate policy number
        const policyNumber = `POL-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const policy = new Policy({
            policyNumber,
            type: type || 'HEALTH',
            title,
            description,
            coverageAmount,
            premium,
            annualPremium: premium * 12,
            startDate,
            endDate,
            enrollmentId,
            planType: planType || 'standard',
            status: 'Pending',
            financeApproval: true
        });

        await policy.save();

        // Update enrollment with policy reference
        if (enrollmentId) {
            await Enrollment.findByIdAndUpdate(enrollmentId, { policy: policy._id });
        }

        res.status(201).json({ success: true, data: policy });
    } catch (error) {
        console.error('Create policy error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all policies
exports.getAllPolicies = async(req, res) => {
    try {
        const { type, status, startDate, endDate } = req.query;
        let query = {};

        if (type) query.type = type;
        if (status) query.status = status;
        if (startDate) query.startDate = { $gte: new Date(startDate) };
        if (endDate) query.endDate = { $lte: new Date(endDate) };

        const policies = await Policy.find(query)
            .populate('employeeId', 'firstName lastName email')
            .populate('enrollmentId')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: policies.length, data: policies });
    } catch (error) {
        console.error('Get policies error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single policy by ID
exports.getPolicy = async(req, res) => {
    try {
        const policy = await Policy.findById(req.params.id)
            .populate('employeeId', 'firstName lastName email')
            .populate('enrollmentId');

        if (!policy) {
            return res.status(404).json({ success: false, message: 'Policy not found' });
        }

        res.json({ success: true, data: policy });
    } catch (error) {
        console.error('Get policy error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update policy
exports.updatePolicy = async(req, res) => {
    try {
        const policy = await Policy.findByIdAndUpdate(
            req.params.id,
            req.body, { new: true, runValidators: true }
        );

        if (!policy) {
            return res.status(404).json({ success: false, message: 'Policy not found' });
        }

        res.json({ success: true, data: policy });
    } catch (error) {
        console.error('Update policy error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete policy
exports.deletePolicy = async(req, res) => {
    try {
        const policy = await Policy.findByIdAndDelete(req.params.id);

        if (!policy) {
            return res.status(404).json({ success: false, message: 'Policy not found' });
        }

        // Remove policy reference from enrollment
        if (policy.enrollmentId) {
            await Enrollment.findByIdAndUpdate(policy.enrollmentId, { $unset: { policy: 1 } });
        }

        res.json({ success: true, message: 'Policy deleted successfully' });
    } catch (error) {
        console.error('Delete policy error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};