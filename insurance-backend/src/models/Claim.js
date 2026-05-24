const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Policy', required: true },
    incidentDate: { type: Date, required: true },
    claimAmount: { type: Number, required: true, min: 0 },
    claimReason: { type: String, required: true, trim: true },
    supportingDocs: [{ type: String }],
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewDate: { type: Date },
    reviewComment: { type: String }
}, {
    timestamps: true
});

module.exports = mongoose.model('Claim', claimSchema);