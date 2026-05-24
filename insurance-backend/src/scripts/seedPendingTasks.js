const mongoose = require('mongoose');
const PendingTask = require('../models/PendingTask');
require('dotenv').config();

const seedTasks = async() => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        // Clear old tasks
        await PendingTask.deleteMany({});

        // Add new tasks
        const tasks = [
            { title: 'Review insurance claims' },
            { title: 'Backup database' },
            { title: 'Update system settings' },
            { title: 'Audit system logs' },
        ];

        await PendingTask.insertMany(tasks);
        console.log('✅ Pending tasks seeded successfully!');

        mongoose.disconnect();
    } catch (err) {
        console.error('❌ Error seeding pending tasks:', err);
        mongoose.disconnect();
    }
};

seedTasks();