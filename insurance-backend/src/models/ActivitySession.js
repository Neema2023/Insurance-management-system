// src/models/ActivitySession.js
const mongoose = require('mongoose');

const ActivitySessionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ipAddress: { type: String, default: '' },
    device: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    lastActivity: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('ActivitySession', ActivitySessionSchema);