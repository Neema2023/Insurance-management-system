const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    fileSize: {
        type: Number,
        required: true
    },
    mimeType: {
        type: String,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    documentType: {
        type: String,
        enum: ['policy', 'claim', 'certificate', 'report', 'other'],
        default: 'other'
    },
    description: {
        type: String,
        default: ''
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    uploadedByRole: {
        type: String,
        enum: ['provider', 'employee', 'admin'],
        required: true
    },
    relatedTo: {
        entityType: {
            type: String,
            enum: ['policy', 'claim', 'employee', 'provider', 'none'],
            default: 'none'
        },
        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: 'relatedTo.entityType'
        }
    },
    status: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
    },
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    verifiedAt: Date,
    rejectionReason: String,
    tags: [String],
    isPublic: {
        type: Boolean,
        default: false
    },
    shareToken: {
        type: String,
        unique: true,
        sparse: true
    },
    shareExpiry: Date,
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Index for better query performance
documentSchema.index({ uploadedBy: 1, createdAt: -1 });
documentSchema.index({ status: 1 });
documentSchema.index({ documentType: 1 });
documentSchema.index({ 'relatedTo.entityId': 1 });

// Generate share token
documentSchema.methods.generateShareToken = function() {
    this.shareToken = require('crypto').randomBytes(32).toString('hex');
    // Token expires in 7 days
    this.shareExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return this.shareToken;
};

module.exports = mongoose.model('Document', documentSchema);