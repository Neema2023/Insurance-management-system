const mongoose = require('mongoose');

const systemConfigSchema = new mongoose.Schema({
    general: {
        systemName: { type: String, default: 'Insurance Management System' },
        timezone: { type: String, default: 'UTC' },
        dateFormat: { type: String, default: 'MM/DD/YYYY' },
        language: { type: String, default: 'en' },
        currency: { type: String, default: 'USD' }
    },
    security: {
        twoFactorAuth: { type: Boolean, default: true },
        strictPasswordPolicy: { type: Boolean, default: true },
        sessionTimeoutEnabled: { type: Boolean, default: true },
        sessionTimeout: { type: Number, default: 30 },
        maxLoginAttempts: { type: Number, default: 5 },
        passwordExpiry: { type: Number, default: 90 }
    },
    email: {
        smtpHost: { type: String, default: 'smtp.example.com' },
        smtpPort: { type: Number, default: 587 },
        smtpUsername: { type: String, default: '' },
        smtpPassword: { type: String, default: '' },
        smtpSSL: { type: Boolean, default: true },
        emailNotifications: { type: Boolean, default: true }
    },
    backup: {
        autoBackup: { type: Boolean, default: true },
        backupFrequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
        backupRetention: { type: Number, default: 30 },
        backupLocation: { type: String, default: '/backups' }
    }
}, { timestamps: true });

// Ensure one config exists
systemConfigSchema.statics.getConfig = async function() {
    let config = await this.findOne();
    if (!config) {
        config = await this.create({});
        console.log('✅ Created default system configuration');
    }
    return config;
};

module.exports = mongoose.model('SystemConfig', systemConfigSchema);