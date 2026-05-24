// scripts/generate-sample-activities.js
const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });
const AuditLog = require('../models/AuditLog');

async function generateSampleActivities() {
    try {
        // Connect to MongoDB
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/neema_insurance_db';
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to MongoDB');

        // Define sample users (these are just for generating sample logs)
        const users = [
            { _id: new mongoose.Types.ObjectId(), name: 'John Admin', role: 'admin', email: 'admin@example.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Sarah HR', role: 'hr', email: 'hr@example.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Mike Finance', role: 'finance', email: 'finance@example.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Lisa Employee', role: 'employee', email: 'employee@example.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'David Provider', role: 'provider', email: 'provider@example.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Peter Nganji', role: 'hr', email: 'peter@gmail.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Impoze Blaise', role: 'finance', email: 'blaiseimpoze@gmail.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Neema Zaninka', role: 'admin', email: 'neema@gmail.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Adeline Kamaliza', role: 'employee', email: 'adelinekamaliza9@gmail.com' },
            { _id: new mongoose.Types.ObjectId(), name: 'Mucyo', role: 'provider', email: 'dmukeshimana702@gmail.com' }
        ];

        // Define sample activities for different modules
        const activities = [
            // User management
            { action: 'create', resource: 'User', desc: 'Created new user account', module: 'users' },
            { action: 'update', resource: 'User', desc: 'Updated user profile', module: 'users' },
            { action: 'delete', resource: 'User', desc: 'Deleted user account', module: 'users' },
            { action: 'view', resource: 'Users', desc: 'Viewed user list', module: 'users' },

            // Role management
            { action: 'create', resource: 'Role', desc: 'Created new role', module: 'roles' },
            { action: 'update', resource: 'Role', desc: 'Updated role permissions', module: 'roles' },
            { action: 'delete', resource: 'Role', desc: 'Deleted role', module: 'roles' },

            // Permission management
            { action: 'create', resource: 'Permission', desc: 'Created new permission', module: 'permissions' },
            { action: 'update', resource: 'Permission', desc: 'Updated permission', module: 'permissions' },
            { action: 'delete', resource: 'Permission', desc: 'Deleted permission', module: 'permissions' },

            // HR/Employee management
            { action: 'create', resource: 'Employee', desc: 'Onboarded new employee', module: 'hr' },
            { action: 'update', resource: 'Employee', desc: 'Updated employee details', module: 'hr' },
            { action: 'delete', resource: 'Employee', desc: 'Terminated employee', module: 'hr' },
            { action: 'view', resource: 'Employees', desc: 'Viewed employee directory', module: 'hr' },

            // Policy management
            { action: 'create', resource: 'Policy', desc: 'Created new insurance policy', module: 'policies' },
            { action: 'update', resource: 'Policy', desc: 'Updated policy terms', module: 'policies' },
            { action: 'delete', resource: 'Policy', desc: 'Archived policy', module: 'policies' },
            { action: 'view', resource: 'Policies', desc: 'Viewed policies', module: 'policies' },

            // Claim management
            { action: 'create', resource: 'Claim', desc: 'Submitted insurance claim', module: 'claims' },
            { action: 'update', resource: 'Claim', desc: 'Updated claim status', module: 'claims' },
            { action: 'delete', resource: 'Claim', desc: 'Rejected claim', module: 'claims' },
            { action: 'view', resource: 'Claims', desc: 'Viewed claims', module: 'claims' },

            // Finance management
            { action: 'create', resource: 'Payment', desc: 'Processed payment', module: 'finance' },
            { action: 'update', resource: 'Budget', desc: 'Updated budget allocation', module: 'finance' },
            { action: 'export', resource: 'Report', desc: 'Exported financial report', module: 'finance' },
            { action: 'view', resource: 'Finance', desc: 'Viewed financial data', module: 'finance' },

            // Provider management
            { action: 'create', resource: 'Provider', desc: 'Added insurance provider', module: 'providers' },
            { action: 'update', resource: 'Provider', desc: 'Updated provider details', module: 'providers' },
            { action: 'view', resource: 'Providers', desc: 'Viewed providers', module: 'providers' },

            // Fleet management
            { action: 'create', resource: 'Vehicle', desc: 'Added vehicle to fleet', module: 'fleet' },
            { action: 'update', resource: 'Vehicle', desc: 'Updated vehicle info', module: 'fleet' },
            { action: 'view', resource: 'Fleet', desc: 'Viewed fleet', module: 'fleet' },

            // Faculty management
            { action: 'create', resource: 'Faculty', desc: 'Added faculty member', module: 'faculty' },
            { action: 'update', resource: 'Faculty', desc: 'Updated faculty details', module: 'faculty' },
            { action: 'view', resource: 'Faculty', desc: 'Viewed faculty', module: 'faculty' },

            // Login/Logout
            { action: 'login', resource: 'Auth', desc: 'User logged in', module: 'auth' },
            { action: 'logout', resource: 'Auth', desc: 'User logged out', module: 'auth' },

            // Export/Download
            { action: 'export', resource: 'Report', desc: 'Exported system report', module: 'reports' },
            { action: 'download', resource: 'Document', desc: 'Downloaded document', module: 'documents' }
        ];

        // Define IP addresses
        const ipAddresses = [
            '192.168.1.101', '192.168.1.102', '192.168.1.103', '192.168.1.104',
            '10.0.0.45', '10.0.0.67', '172.16.0.23', '172.16.0.24',
            '192.168.0.100', '192.168.0.101'
        ];

        // Define statuses (mostly success, some failures/warnings)
        const statuses = ['success', 'success', 'success', 'success', 'failed', 'warning'];

        const logs = [];

        // Generate 150 sample logs
        for (let i = 0; i < 150; i++) {
            const user = users[Math.floor(Math.random() * users.length)];
            const activity = activities[Math.floor(Math.random() * activities.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const hoursAgo = Math.floor(Math.random() * 720); // Up to 30 days ago
            const minutesAgo = Math.floor(Math.random() * 60);

            const timestamp = new Date();
            timestamp.setHours(timestamp.getHours() - hoursAgo);
            timestamp.setMinutes(timestamp.getMinutes() - minutesAgo);

            logs.push({
                userId: user._id,
                userName: user.name,
                userRole: user.role,
                actionType: activity.action,
                description: `${user.name} ${activity.desc}`,
                resource: activity.resource,
                resourceId: new mongoose.Types.ObjectId(),
                ipAddress: ipAddresses[Math.floor(Math.random() * ipAddresses.length)],
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: status,
                details: {
                    module: activity.module,
                    browser: 'Chrome',
                    os: 'Windows 10',
                    sessionId: `sess_${Math.random().toString(36).substring(7)}`,
                    timestamp: timestamp
                },
                timestamp: timestamp
            });
        }

        // Insert logs
        const result = await AuditLog.insertMany(logs);

        // Calculate statistics
        const stats = {
            total: result.length,
            byRole: {},
            byAction: {},
            byStatus: { success: 0, failed: 0, warning: 0 }
        };

        logs.forEach(log => {
            stats.byRole[log.userRole] = (stats.byRole[log.userRole] || 0) + 1;
            stats.byAction[log.actionType] = (stats.byAction[log.actionType] || 0) + 1;
            stats.byStatus[log.status] = (stats.byStatus[log.status] || 0) + 1;
        });

        console.log('\n✅ Sample Audit Logs Created Successfully!');
        console.log('=========================================');
        console.log(`📊 Total logs created: ${result.length}`);
        console.log('\n📈 Statistics by Role:');
        Object.entries(stats.byRole).forEach(([role, count]) => {
            console.log(`   - ${role}: ${count} activities`);
        });
        console.log('\n📈 Statistics by Action:');
        Object.entries(stats.byAction).forEach(([action, count]) => {
            console.log(`   - ${action}: ${count} activities`);
        });
        console.log('\n📈 Statistics by Status:');
        console.log(`   - Success: ${stats.byStatus.success}`);
        console.log(`   - Failed: ${stats.byStatus.failed}`);
        console.log(`   - Warning: ${stats.byStatus.warning}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error generating sample activities:', error);
        process.exit(1);
    }
}

generateSampleActivities();