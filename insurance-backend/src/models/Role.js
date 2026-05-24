// src/models/Role.js
const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    permissions: [{
        type: String,
        trim: true
    }],
    userCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Update user count when users are added/removed
roleSchema.statics.updateUserCount = async function(roleName) {
    const User = mongoose.model('User');
    const count = await User.countDocuments({ role: roleName });
    await this.findOneAndUpdate({ name: roleName }, { userCount: count });
};

module.exports = mongoose.model('Role', roleSchema);