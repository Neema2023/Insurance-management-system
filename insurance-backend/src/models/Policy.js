const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
    policyNumber: { type: String, unique: true, sparse: true },
    type: {
        type: String,
        required: true,
        enum: ['HEALTH', 'LIFE', 'AUTO', 'HOME', 'TRAVEL', 'BUSINESS'],
        default: 'HEALTH'
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    coverageAmount: { type: Number, required: true },
    premium: { type: Number, required: true },
    annualPremium: { type: Number },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    documentUrl: { type: String, default: null },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment' },
    status: {
        type: String,
        default: 'Pending',
        enum: ['Pending', 'Sent to Provider', 'Active', 'Expired', 'Cancelled']
    },
    financeApproval: { type: Boolean, default: false },
    providerConfirmed: { type: Boolean, default: false },
    planType: { type: String, enum: ['basic', 'standard', 'premium'], default: 'standard' },
    benefits: [{ type: String }],
    paymentHistory: [{
        date: Date,
        amount: Number,
        status: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('Policy', policySchema);