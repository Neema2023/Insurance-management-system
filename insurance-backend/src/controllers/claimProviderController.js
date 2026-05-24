const Claim = require('../models/Claim');

// GET all claims assigned to provider
exports.getClaims = async(req, res) => {
    try {
        const claims = await Claim.find({ providerId: req.user._id });
        res.status(200).json({ success: true, data: claims });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// HR forwards a claim to provider
exports.forwardToProvider = async(req, res) => {
    try {
        const { claimId } = req.params;
        const claim = await Claim.findById(claimId);
        if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

        claim.providerId = req.body.providerId; // HR assigns provider
        claim.status = 'Forwarded';
        await claim.save();

        res.status(200).json({ success: true, data: claim, message: 'Claim forwarded to provider' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Provider approves/rejects claim
exports.processClaim = async(req, res) => {
    try {
        const { claimId } = req.params;
        const { status, remarks } = req.body; // status = 'Approved' or 'Rejected'

        const claim = await Claim.findById(claimId);
        if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

        if (claim.providerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to process this claim' });
        }

        claim.status = status;
        claim.remarks = remarks || '';
        await claim.save();

        res.status(200).json({ success: true, data: claim, message: `Claim ${status.toLowerCase()}` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Provider processes reimbursement
exports.processReimbursement = async(req, res) => {
    try {
        const { claimId } = req.params;
        const { amountPaid, paymentDate } = req.body;

        const claim = await Claim.findById(claimId);
        if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

        if (claim.providerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to process this claim' });
        }

        claim.reimbursement = {
            amountPaid,
            paymentDate: paymentDate || new Date()
        };
        claim.status = 'Reimbursed';
        await claim.save();

        res.status(200).json({ success: true, data: claim, message: 'Reimbursement processed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};