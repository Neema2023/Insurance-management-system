// src/controllers/adminDashboardController.js
const User = require('../models/User');
// const PendingTask = require('../models/PendingTask'); // REMOVED

// ===== Dashboard stats =====
exports.getDashboardStats = async(req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeSessions = Math.floor(Math.random() * 10); // demo
        const systemHealth = '98%';

        res.json({
            success: true,
            stats: {
                totalUsers,
                activeSessions,
                systemHealth
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
};

// ===== Pending tasks =====
// REMOVED - getPendingTasks function no longer exists
/*
exports.getPendingTasks = async(req, res) => {
    try {
        // Case-insensitive search for pending tasks
        const tasks = await PendingTask.find({ status: { $regex: /pending/i } }).sort({ createdAt: -1 });
        res.json({ success: true, message: 'Pending tasks fetched successfully', tasks });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch pending tasks' });
    }
};
*/

// ===== Recent activities =====
exports.getRecentActivities = async(req, res) => {
    try {
        // Demo activities
        const activities = [
            { _id: '1', text: 'User John logged in', type: 'user', timestamp: new Date() },
            { _id: '2', text: 'System backup completed', type: 'system', timestamp: new Date(Date.now() - 60000) }
        ];
        res.json(activities);
    } catch (error) {
        console.error(error);
        res.status(500).json([]);
    }
};