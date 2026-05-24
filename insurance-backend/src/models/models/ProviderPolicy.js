const mongoose = require('mongoose');

const ProviderPolicySchema = new mongoose.Schema({
    policyId: String,
    enrollmentId: String,
    employeeId: String,
    type: String,
    title: String,
    description: String,
    coverageAmount: Number,
    premium: Number,
    startDate: Date,
    endDate: Date,
    documentUrl: String,
    status: { type: String, default: 'Pending Activation' },
    receivedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ProviderPolicy', ProviderPolicySchema);