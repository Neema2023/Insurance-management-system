const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
    // Budget Name
    name: {
        type: String,
        required: [true, 'Budget name is required'],
        trim: true,
        unique: true,
        maxlength: [100, 'Budget name cannot exceed 100 characters']
    },
    // Category
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['Claims', 'Operations', 'Marketing', 'Administration', 'IT', 'Other'],
        default: 'Other'
    },
    // Total Budget Amount
    totalAmount: {
        type: Number,
        required: [true, 'Total budget amount is required'],
        min: [0, 'Budget amount must be positive']
    },
    // Start Date
    startDate: {
        type: Date,
        required: [true, 'Start date is required']
    },
    // End Date
    endDate: {
        type: Date,
        required: [true, 'End date is required']
    },
    // Description
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters'],
        default: ''
    },
    // Used Amount (tracked from expenses)
    usedAmount: {
        type: Number,
        default: 0,
        min: [0, 'Used amount cannot be negative']
    },
    // Remaining Amount (auto-calculated)
    remainingAmount: {
        type: Number,
        default: 0
    },
    // Percentage Used (auto-calculated)
    percentageUsed: {
        type: Number,
        default: 0
    },
    // Status (auto-calculated based on dates and usage)
    status: {
        type: String,
        enum: ['Planned', 'Active', 'Completed', 'Over Budget', 'Expired'],
        default: 'Planned'
    },
    // Created by
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    }
}, {
    timestamps: true
});

// ✅ CORRECTED: Pre-save middleware using async/await without next parameter
BudgetSchema.pre('save', async function() {
    try {
        // Calculate remaining amount
        this.remainingAmount = Math.max(0, this.totalAmount - this.usedAmount);

        // Calculate percentage used
        if (this.totalAmount > 0) {
            this.percentageUsed = (this.usedAmount / this.totalAmount) * 100;
        } else {
            this.percentageUsed = 0;
        }

        // Determine status based on dates and usage
        const now = new Date();
        const start = new Date(this.startDate);
        const end = new Date(this.endDate);

        if (now < start) {
            this.status = 'Planned';
        } else if (now > end) {
            this.status = 'Expired';
        } else if (this.usedAmount > this.totalAmount) {
            this.status = 'Over Budget';
        } else if (this.usedAmount === this.totalAmount && this.totalAmount > 0) {
            this.status = 'Completed';
        } else {
            this.status = 'Active';
        }
    } catch (error) {
        // In async middleware without next, just throw the error
        throw error;
    }
});

// ✅ Also add pre-update middleware for when updating budgets
BudgetSchema.pre('findOneAndUpdate', async function() {
    const update = this.getUpdate();

    // If usedAmount or totalAmount is being updated, recalculate
    if (update.usedAmount !== undefined || update.totalAmount !== undefined) {
        const docToUpdate = await this.model.findOne(this.getQuery());
        if (docToUpdate) {
            const newUsedAmount = update.usedAmount !== undefined ? update.usedAmount : docToUpdate.usedAmount;
            const newTotalAmount = update.totalAmount !== undefined ? update.totalAmount : docToUpdate.totalAmount;

            update.remainingAmount = Math.max(0, newTotalAmount - newUsedAmount);

            if (newTotalAmount > 0) {
                update.percentageUsed = (newUsedAmount / newTotalAmount) * 100;
            } else {
                update.percentageUsed = 0;
            }

            // Update status
            const now = new Date();
            const start = update.startDate ? new Date(update.startDate) : docToUpdate.startDate;
            const end = update.endDate ? new Date(update.endDate) : docToUpdate.endDate;

            if (now < start) {
                update.status = 'Planned';
            } else if (now > end) {
                update.status = 'Expired';
            } else if (newUsedAmount > newTotalAmount) {
                update.status = 'Over Budget';
            } else if (newUsedAmount === newTotalAmount && newTotalAmount > 0) {
                update.status = 'Completed';
            } else {
                update.status = 'Active';
            }
        }
    }
});

// Add indexes for better query performance
BudgetSchema.index({ name: 1 });
BudgetSchema.index({ category: 1 });
BudgetSchema.index({ status: 1 });
BudgetSchema.index({ startDate: -1, endDate: -1 });
BudgetSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Budget', BudgetSchema);