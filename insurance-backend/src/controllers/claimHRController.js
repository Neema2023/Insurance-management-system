const Claim = require('../models/Claim');

// Get pending claims for HR
exports.getPendingClaims = async(req, res) => {
    try {
        const claims = await Claim.find({ status: 'Pending HR Approval' });
        res.status(200).json(claims);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// HR approves or rejects claim
exports.reviewClaim = async(req, res) => {
    try {
        const { claimId } = req.params;
        const { action } = req.body; // 'approved' or 'rejected'

        const claim = await Claim.findById(claimId);
        if (!claim) return res.status(404).json({ message: 'Claim not found' });

        if (action === 'approved') {
            claim.status = 'Forwarded to Provider';
        } else if (action === 'rejected') {
            claim.status = 'Rejected by HR';
        } else {
            return res.status(400).json({ message: 'Invalid action' });
        }

        await claim.save();
        res.status(200).json({ message: `Claim ${action} successfully`, claim });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};