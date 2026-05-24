// models/AdminActivity.js
const mongoose = require('mongoose')
const Schema = mongoose.Schema

const adminActivitySchema = new Schema({
    type: { type: String, enum: ['user', 'system', 'error', 'update'], required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
})

module.exports = mongoose.model('AdminActivity', adminActivitySchema)

// models/PendingTask.js
const pendingTaskSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('PendingTask', pendingTaskSchema)