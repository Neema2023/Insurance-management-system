const mongoose = require('mongoose')

const PaymentSchema = new mongoose.Schema({
    paymentId: {
        type: String,
        unique: true,
        sparse: true
    },
    clientName: {
        type: String,
        required: [true, 'Client name is required'],
        trim: true,
        maxlength: [100, 'Client name cannot exceed 100 characters']
    },
    policyNumber: {
        type: String,
        trim: true,
        maxlength: [50, 'Policy number cannot exceed 50 characters']
    },
    paymentType: {
        type: String,
        enum: ['Premium', 'Claim', 'Expense'],
        required: [true, 'Payment type is required'],
        default: 'Premium'
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0.01, 'Amount must be greater than 0']
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Bank', 'Mobile Money'],
        required: [true, 'Payment method is required'],
        default: 'Cash'
    },

    // ✅ FIXED: removed unique + sparse here
    transactionReference: {
        type: String,
        trim: true,
        maxlength: [100, 'Transaction reference cannot exceed 100 characters']
    },

    date: {
        type: Date,
        default: Date.now,
        required: true
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot exceed 500 characters'],
        default: ''
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
        default: 'Pending'
    },
    policyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Policy',
        default: null
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
})


// ✅ FIXED PRE-SAVE HOOK (no next, safe async)
PaymentSchema.pre('save', async function() {
    if (!this.paymentId) {
        const year = new Date().getFullYear()
        const month = String(new Date().getMonth() + 1).padStart(2, '0')

        const count = await mongoose.model('Payment').countDocuments()

        this.paymentId = `PAY-${year}${month}-${String(count + 1).padStart(4, '0')}`
    }
})


// ✅ INDEXES
PaymentSchema.index({ paymentId: 1 })
PaymentSchema.index({ clientName: 1 })
PaymentSchema.index({ policyNumber: 1 })
PaymentSchema.index({ paymentType: 1 })
PaymentSchema.index({ status: 1 })
PaymentSchema.index({ date: -1 })

// ✅ IMPORTANT: Partial unique index (fixes null duplication issue)
PaymentSchema.index({ transactionReference: 1 }, {
    unique: true,
    partialFilterExpression: {
        transactionReference: { $exists: true, $ne: null }
    }
})

module.exports = mongoose.model('Payment', PaymentSchema)