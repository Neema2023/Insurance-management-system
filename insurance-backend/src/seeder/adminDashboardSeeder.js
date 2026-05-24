// src/seeder/adminDashboardSeeder.js
const mongoose = require('mongoose');
const PendingTask = require('../models/PendingTask');
const ActivitySession = require('../models/ActivitySession');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');
require('dotenv').config();

const seed = async() => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        // Optional: clean old data
        await PendingTask.deleteMany({});
        await ActivitySession.deleteMany({});
        await ActivityLog.deleteMany({});

        const users = await User.find().limit(3);

        // Pending tasks
        await PendingTask.insertMany([
            { title: 'Review new policies', description: 'Check all new policy submissions' },
            { title: 'Approve claims', description: 'Pending HR approvals' },
            { title: 'Monthly backup', description: 'Ensure DB backup is done' },
        ]);

        // Active sessions
        if (users.length) {
            await ActivitySession.insertMany(users.map(u => ({
                user: u._id,
                ipAddress: '127.0.0.1',
                device: 'Chrome Desktop',
                status: 'active'
            })));
        }

        // Recent activities
        await ActivityLog.insertMany([
            { type: 'user', text: 'New user registered: Alice' },
            { type: 'system', text: 'System backup completed successfully' },
            { type: 'error', text: 'Database connection restored' },
        ]);

        console.log('✅ Dashboard data seeded');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seed();