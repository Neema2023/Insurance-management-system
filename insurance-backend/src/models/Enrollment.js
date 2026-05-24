const mongoose = require('mongoose');

const EmployeeDataSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    hireDate: { type: Date },
    employeeId: { type: String },
    department: { type: String, default: 'General' }
}, { _id: false });

const EnrollmentSchema = new mongoose.Schema({
    firstName: { type: String },
    lastName: { type: String },
    email: { type: String },
    phone: { type: String },
    hireDate: { type: Date },
    employeeData: { type: EmployeeDataSchema, required: true },
    enrollmentToken: { type: String, required: true, unique: true },
    status: {
        type: String,
        enum: [
            'pending_completion',
            'coverage_selected',
            'awaiting_finance',
            'finance_approved',
            'sent_to_provider',
            'approved',
            'active',
            'expired',
            'cancelled'
        ],
        default: 'pending_completion'
    },
    coverage: {
        plan: { type: String, enum: ['basic', 'standard', 'premium'], default: 'standard' },
        amount: { type: Number, default: 500000 },
        type: { type: String, enum: ['HEALTH', 'LIFE', 'AUTO', 'HOME', 'TRAVEL', 'BUSINESS'], default: 'HEALTH' },
        submittedAt: { type: Date }
    },
    insuranceType: {
        type: String,
        enum: ['HEALTH', 'LIFE', 'AUTO', 'HOME', 'TRAVEL', 'BUSINESS'],
        default: 'HEALTH'
    },
    premiumAmount: { type: Number, default: 0 },
    financeApprovedAt: { type: Date },
    sentToProviderAt: { type: Date },
    policy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Policy'
    },
    expiresAt: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Enrollment', EnrollmentSchema);