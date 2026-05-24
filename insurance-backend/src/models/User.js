const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        maxlength: [100, 'Full name cannot exceed 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long']
    },
    role: {
        type: String,
        enum: {
            values: ['admin', 'hr', 'finance', 'fleet', 'provider', 'faculty', 'employee'],
            message: '{VALUE} is not a valid role'
        },
        default: 'employee'
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true,
        enum: {
            values: [
                'IT',
                'HR',
                'Human Resources',
                'Finance',
                'Academics',
                'Operations',
                'Logistics',
                'Sales',
                'Insurance',
                'General',
                'Admin',
                'Management',
                'Customer Service',
                'Claims',
                'Underwriting',
                'Risk Management',
                'Legal',
                'Compliance',
                'seed',
                'administrator' // ✅ ADDED 'administrator' to fix the validation error
            ],
            message: '{VALUE} is not a valid department'
        },
        default: 'General'
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    permissions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Permission'
    }],
    // Custom permissions for individual users (beyond role-based)
    customPermissions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Permission',
        default: []
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date,
        default: null
    },
    // Reset password fields
    resetPasswordToken: String,
    resetPasswordExpire: Date

}, {
    timestamps: true
});

// Remove password when converting to JSON
UserSchema.methods.toJSON = function() {
    const user = this.toObject();
    delete user.password;
    return user;
};

// Index for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ department: 1 });
UserSchema.index({ permissions: 1 });
// Index for customPermissions
UserSchema.index({ customPermissions: 1 });

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);