// models/PendingTask.js
const mongoose = require('mongoose');

const PendingTaskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'in-progress', 'done'], default: 'pending' },
    createdAt: { type: Date, default: Date.now },
    dueDate: { type: Date }
});

module.exports = mongoose.model('PendingTask', PendingTaskSchema);