const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    module: {
        type: String,
        required: true,
        enum: [
            'users', 'roles', 'permissions', 'employees', 'hr',
            'finance', 'fleet', 'providers', 'faculty', 'analytics',
            'settings', 'reports', 'dashboard'
        ],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    actions: [{
        type: String,
        enum: ['create', 'read', 'update', 'delete', 'manage', 'view', 'export', 'import', 'approve', 'verify', 'assign', 'maintain', 'schedule', 'view_reports', 'manage_widgets', 'share'],
        trim: true
    }],
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    isSystem: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Compound index for name and module
permissionSchema.index({ name: 1, module: 1 }, { unique: true });

// Virtual for full permission string
permissionSchema.virtual('permissionString').get(function() {
    return `${this.module}:${this.name}`;
});

module.exports = mongoose.model('Permission', permissionSchema);