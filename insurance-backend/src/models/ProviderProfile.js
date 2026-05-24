const mongoose = require('mongoose');

const providerProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    firstName: {
        type: String,
        default: ''
    },
    lastName: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    avatar: {
        type: String,
        default: null
    },
    providerId: {
        type: String,
        unique: true
    },
    providerType: {
        type: String,
        enum: ['hospital', 'clinic', 'pharmacy', 'laboratory', 'individual'],
        default: 'individual'
    },
    licenseNumber: {
        type: String,
        default: ''
    },
    taxId: {
        type: String,
        default: ''
    },
    yearsOfExperience: {
        type: Number,
        default: 0
    },
    specialties: [{
        type: String
    }],
    businessName: {
        type: String,
        default: ''
    },
    businessAddress: {
        street: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        zipCode: { type: String, default: '' },
        country: { type: String, default: 'USA' }
    },
    alternateEmail: {
        type: String,
        default: ''
    },
    alternatePhone: {
        type: String,
        default: ''
    },
    website: {
        type: String,
        default: ''
    },
    twoFactorEnabled: {
        type: Boolean,
        default: false
    },
    lastPasswordChange: {
        type: Date,
        default: Date.now
    },
    preferences: {
        language: { type: String, default: 'en' },
        timezone: { type: String, default: 'UTC-5' },
        dateFormat: { type: String, default: 'MM/DD/YYYY' },
        theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'light' }
    },
    notifications: {
        email: {
            policyUpdates: { type: Boolean, default: true },
            claimStatus: { type: Boolean, default: true },
            securityAlerts: { type: Boolean, default: true },
            marketing: { type: Boolean, default: false }
        },
        push: {
            newMessages: { type: Boolean, default: true },
            reminders: { type: Boolean, default: true }
        }
    },
    stats: {
        activePolicies: { type: Number, default: 0 },
        totalClaims: { type: Number, default: 0 },
        pendingClaims: { type: Number, default: 0 },
        totalDocuments: { type: Number, default: 0 },
        totalRevenue: { type: Number, default: 0 }
    },
    joinDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Virtual for full name
providerProfileSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`.trim();
});

// Indexes
providerProfileSchema.index({ user: 1 });
providerProfileSchema.index({ providerId: 1 });

module.exports = mongoose.model('ProviderProfile', providerProfileSchema);