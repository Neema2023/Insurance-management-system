const mongoose = require('mongoose');

const InsurancePlanSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    planType: {
        type: String,
        required: true,
        enum: ['basic', 'standard', 'premium', 'corporate']
    },
    monthlyPremium: {
        type: Number,
        required: true,
        min: 0
    },
    coverageLimit: {
        type: Number,
        required: true,
        min: 0
    },
    coverageDetails: [{
        type: String,
        trim: true
    }],
    benefits: [{
        name: String,
        description: String,
        limit: Number
    }],
    waitingPeriod: {
        type: Number, // in days
        default: 30
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for better query performance
InsurancePlanSchema.index({ planType: 1 });
InsurancePlanSchema.index({ isActive: 1 });
InsurancePlanSchema.index({ monthlyPremium: 1 });

module.exports = mongoose.model('InsurancePlan', InsurancePlanSchema);