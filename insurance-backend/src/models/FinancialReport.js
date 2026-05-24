const mongoose = require('mongoose');

const FinancialReportSchema = new mongoose.Schema({
    // Report Information
    reportId: {
        type: String,
        unique: true,
        sparse: true
    },
    reportName: {
        type: String,
        required: [true, 'Report name is required'],
        trim: true
    },
    reportType: {
        type: String,
        enum: ['financial_summary', 'reconciliation', 'budget', 'vendor', 'payment', 'combined'],
        required: true
    },
    reportPeriod: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'],
        default: 'custom'
    },

    // Date Range
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },

    // Report Data (stored as JSON)
    data: {
        type: Object,
        default: {}
    },

    // Summary Statistics
    summary: {
        totalRevenue: { type: Number, default: 0 },
        totalExpenses: { type: Number, default: 0 },
        totalPayments: { type: Number, default: 0 },
        totalVendors: { type: Number, default: 0 },
        activeBudgets: { type: Number, default: 0 },
        totalReconciliations: { type: Number, default: 0 },
        matchedReconciliations: { type: Number, default: 0 },
        discrepancyCount: { type: Number, default: 0 }
    },

    // Status
    status: {
        type: String,
        enum: ['draft', 'generating', 'completed', 'failed'],
        default: 'draft'
    },

    // File Information
    fileUrl: {
        type: String,
        default: ''
    },
    fileFormat: {
        type: String,
        enum: ['pdf', 'excel', 'csv'],
        default: 'pdf'
    },

    // Metadata
    generatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    generatedAt: {
        type: Date,
        default: Date.now
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    }
}, {
    timestamps: true
});

// ALTERNATIVE: Using async middleware (no next parameter needed)
FinancialReportSchema.pre('save', async function() {
    // Generate report ID if it doesn't exist
    if (!this.reportId) {
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        this.reportId = `FR-${year}${month}-${random}`;
        console.log(`Generated report ID: ${this.reportId}`);
    }
});

// Indexes for better performance
FinancialReportSchema.index({ reportId: 1 }, { unique: true, sparse: true });
FinancialReportSchema.index({ reportType: 1 });
FinancialReportSchema.index({ startDate: -1, endDate: -1 });
FinancialReportSchema.index({ generatedBy: 1 });
FinancialReportSchema.index({ status: 1 });
FinancialReportSchema.index({ createdAt: -1 });

// Create and export the model
const FinancialReport = mongoose.model('FinancialReport', FinancialReportSchema);

module.exports = FinancialReport;