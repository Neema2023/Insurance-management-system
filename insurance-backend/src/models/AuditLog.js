const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userName: {
        type: String,
        required: true,
        trim: true
    },
    userRole: {
        type: String,
        required: true,
        enum: ['admin', 'hr', 'finance', 'fleet', 'provider', 'faculty', 'employee']
    },
    actionType: {
        type: String,
        required: true,
        enum: ['login', 'logout', 'create', 'update', 'delete', 'view', 'download', 'export']
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    resource: {
        type: String,
        trim: true
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },
    ipAddress: {
        type: String,
        required: true,
        trim: true
    },
    userAgent: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        required: true,
        enum: ['success', 'failed', 'warning'],
        default: 'success'
    },
    details: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes for better performance
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ actionType: 1 });
auditLogSchema.index({ status: 1 });
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ resource: 1 });
auditLogSchema.index({ ipAddress: 1 });

// Compound indexes for common queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ actionType: 1, timestamp: -1 });
auditLogSchema.index({ status: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);