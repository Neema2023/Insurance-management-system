const Claim = require('../models/Claim');
const Policy = require('../models/Policy');

// ===========================
// Submit Claim - FIXED with incidentDate
exports.submitClaim = async(req, res) => {
    try {
        // ✅ ADD incidentDate here
        const { policyId, incidentDate, claimAmount, claimReason, supportingDocs } = req.body;
        const employeeId = req.user._id;

        // ✅ Validate incidentDate is present
        if (!incidentDate) {
            return res.status(400).json({
                success: false,
                message: 'incidentDate is required'
            });
        }

        const policy = await Policy.findById(policyId);
        if (!policy || policy.status !== 'Active') {
            return res.status(400).json({ success: false, message: 'Policy is not active or does not exist.' });
        }

        // ✅ ADD incidentDate to the create call
        const newClaim = await Claim.create({
            employeeId,
            policyId,
            incidentDate: new Date(incidentDate), // Convert to Date object
            claimAmount,
            claimReason,
            supportingDocs: supportingDocs || [],
            status: 'Pending',
        });

        res.status(201).json({ success: true, message: 'Claim submitted successfully', data: newClaim });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error submitting claim' });
    }
};

// ===========================
// Get Employee Claims
exports.getMyClaims = async(req, res) => {
    try {
        const employeeId = req.user._id;
        const claims = await Claim.find({ employeeId })
            .populate('policyId', 'title coverageAmount')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: claims });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching claims' });
    }
};

// ===========================
// Get Employee's Active Policies for Claims
exports.getMyActivePolicies = async(req, res) => {
    try {
        const policies = await Policy.find({ status: 'Active' })
            .select('title coverageAmount type description premium startDate endDate employeeId')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: policies,
            count: policies.length
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Server error fetching active policies'
        });
    }
};

// ===========================
// HR: Get All Pending Claims
exports.getPendingClaims = async(req, res) => {
    try {
        const claims = await Claim.find({ status: 'Pending' })
            .populate('employeeId', 'name email')
            .populate('policyId', 'title coverageAmount');
        res.json({ success: true, data: claims });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching pending claims' });
    }
};

// ===========================
// HR: Approve Claim - FIXED to handle missing incidentDate
exports.approveClaim = async(req, res) => {
    try {
        const { claimId } = req.params;

        // ✅ Use findByIdAndUpdate to bypass validation on unchanged fields
        const claim = await Claim.findByIdAndUpdate(
            claimId, {
                status: 'Approved',
                reviewedBy: req.user._id,
                reviewDate: new Date()
            }, {
                new: true, // Return the updated document
                runValidators: false, // Skip validation to avoid incidentDate error
                context: 'query'
            }
        );

        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        res.json({ success: true, message: 'Claim approved successfully', data: claim });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error approving claim' });
    }
};

// ===========================
// HR: Reject Claim - FIXED to handle missing incidentDate
exports.rejectClaim = async(req, res) => {
    try {
        const { claimId } = req.params;
        const { reason } = req.body;

        if (!reason) {
            return res.status(400).json({ success: false, message: 'Rejection reason is required' });
        }

        // ✅ Use findByIdAndUpdate to bypass validation on unchanged fields
        const claim = await Claim.findByIdAndUpdate(
            claimId, {
                status: 'Rejected',
                reviewComment: reason,
                reviewedBy: req.user._id,
                reviewDate: new Date()
            }, {
                new: true, // Return the updated document
                runValidators: false, // Skip validation to avoid incidentDate error
                context: 'query'
            }
        );

        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        res.json({ success: true, message: 'Claim rejected', data: claim });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error rejecting claim' });
    }
};