// src/models/ActivityLog.js
const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
    type: { type: String, enum: ['user', 'system', 'error', 'update'], default: 'system' },
    text: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);