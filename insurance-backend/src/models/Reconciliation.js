const mongoose = require('mongoose')

const ReconciliationSchema = new mongoose.Schema({
    reconciliationId: {
        type: String,
        unique: true,
        sparse: true
    },
    account: {
        type: String,
        required: [true, 'Account is required'],
        enum: ['Bank', 'Mobile Money'],
        default: 'Bank'
    },
    accountName: {
        type: String,
        trim: true,
        maxlength: [100, 'Account name cannot exceed 100 characters']
    },
    startDate: {
        type: Date,
        required: [true, 'Start date is required']
    },
    endDate: {
        type: Date,
        required: [true, 'End date is required']
    },
    systemBalance: {
        type: Number,
        required: [true, 'System balance is required'],
        min: [0, 'System balance must be positive']
    },
    bankBalance: {
        type: Number,
        required: [true, 'Bank balance is required'],
        min: [0, 'Bank balance must be positive']
    },
    difference: {
        type: Number,
        default: 0
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot exceed 500 characters'],
        default: ''
    },
    status: {
        type: String,
        enum: ['pending', 'matched', 'discrepancy', 'reconciled'],
        default: 'pending'
    },
    matchedTransactions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Payment'
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    }
}, {
    timestamps: true
})

// ✅ BEST: Using async/await without next parameter (Mongoose 5.7+)
ReconciliationSchema.pre('save', async function() {
    // Calculate difference if balances changed
    if (this.isModified('bankBalance') || this.isModified('systemBalance')) {
        this.difference = (this.bankBalance || 0) - (this.systemBalance || 0)
    }

    // Generate reconciliation ID if not exists
    if (!this.reconciliationId) {
        const year = new Date().getFullYear()
        const month = String(new Date().getMonth() + 1).padStart(2, '0')
        const count = await this.constructor.countDocuments()
        this.reconciliationId = `REC-${year}${month}-${String(count + 1).padStart(4, '0')}`
    }
})

// Add indexes for better query performance
ReconciliationSchema.index({ reconciliationId: 1 })
ReconciliationSchema.index({ account: 1 })
ReconciliationSchema.index({ startDate: -1, endDate: -1 })
ReconciliationSchema.index({ status: 1 })
ReconciliationSchema.index({ difference: 1 })

module.exports = mongoose.model('Reconciliation', ReconciliationSchema)