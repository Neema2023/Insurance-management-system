const mongoose = require('mongoose');

const PolicyRequestSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assetId: { type: String },
    coverageOptions: [{ type: String }],
    premium: { type: Number, default: 0 },
    status: { type: String, default: 'initiated' }, // initiated, pending_finance, approved, active
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
    providerConfirmation: { type: Boolean, default: false },
    policyCertificate: { type: String }
});

module.exports = mongoose.model('PolicyRequest', PolicyRequestSchema);