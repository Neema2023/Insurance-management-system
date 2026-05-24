const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const axios = require('axios'); // Ku step ya provider API

// ===========================
// Step 5–10: Claim Workflow
// ===========================
exports.processClaimWorkflow = async(req, res) => {
    try {
        const { claimId, action, reason } = req.body; // action: Approved / Rejected / Pending
        const claim = await Claim.findById(claimId).populate('employeeId', 'name email');

        if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

        // ===== Step 5: Forward to provider (simulate with API call) =====
        // Replace this with real provider API URL
        const providerApiUrl = process.env.PROVIDER_API_URL || 'https://mock-provider-api.com/process-claim';
        const providerResponse = await axios.post(providerApiUrl, {
            claimId,
            amount: claim.claimAmount,
            policyId: claim.policyId,
        }).catch(err => {
            console.warn('Provider API call failed, continuing locally:', err.message);
            return { data: { status: 'Pending' } }; // fallback
        });

        // ===== Step 6 & 7: Provider processes claim =====
        const providerStatus = providerResponse.data.status || action; // Use provider status or requested action
        claim.status = providerStatus;
        claim.reviewedBy = req.user._id;
        claim.reviewDate = new Date();
        if (providerStatus === 'Rejected' && reason) claim.reviewComment = reason;

        await claim.save();

        // ===== Step 8: If approved, process reimbursement =====
        let reimbursementMessage = '';
        if (providerStatus === 'Approved') {
            // Simulate reimbursement
            reimbursementMessage = `Reimbursement of $${claim.claimAmount} processed for employee ${claim.employeeId.name}.`;
            console.log(reimbursementMessage);
        }

        // ===== Step 9: Notify employee =====
        const notification = await Notification.create({
            userId: claim.employeeId._id,
            message: `Your claim (${claim._id}) has been ${providerStatus}. ${reimbursementMessage}`,
        });

        // ===== Step 10: Claim is already saved in history (DB) =====

        res.json({
            success: true,
            message: `Claim ${providerStatus.toLowerCase()} successfully.`,
            data: {
                claim,
                notification,
                reimbursementMessage,
            },
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error processing claim workflow', error: err.message });
    }
};