const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLogController');
const { protect } = require('../middleware/auth');
const adminMiddleware = require('../middleware/adminMiddleware');

// Apply authentication and admin middleware to all routes
router.use(protect);
router.use(adminMiddleware);

// Main routes
router.get('/', auditLogController.getAllLogs);
router.get('/statistics', auditLogController.getStatistics);
router.get('/recent', auditLogController.getRecentLogs);
router.get('/export', auditLogController.exportLogs);
router.get('/:id', auditLogController.getLogById);
router.post('/', auditLogController.createLog);
router.delete('/cleanup', auditLogController.deleteOldLogs);

// Debug routes for testing
router.get('/debug/info', async(req, res) => {
    try {
        const AuditLog = require('../models/AuditLog');
        const totalCount = await AuditLog.countDocuments();
        const sampleLogs = await AuditLog.find().limit(3).lean();

        res.json({
            success: true,
            databaseInfo: {
                totalLogs: totalCount,
                hasData: totalCount > 0,
                sampleLogs: sampleLogs
            },
            message: totalCount > 0 ?
                `Found ${totalCount} audit logs in database` : 'No audit logs found in database'
        });
    } catch (error) {
        console.error('Debug error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.post('/debug/create-samples', async(req, res) => {
    try {
        const AuditLog = require('../models/AuditLog');

        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }

        const actions = ['login', 'logout', 'create', 'update', 'delete', 'view', 'download', 'export'];
        const statuses = ['success', 'success', 'success', 'success', 'failed', 'warning'];
        const resources = ['Users', 'Policies', 'Claims', 'Payments', 'Reports', 'Dashboard'];

        const sampleLogs = [];

        // Generate 50 sample logs with realistic data
        for (let i = 0; i < 50; i++) {
            const action = actions[Math.floor(Math.random() * actions.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const resource = resources[Math.floor(Math.random() * resources.length)];
            const hoursAgo = Math.floor(Math.random() * 720); // Up to 30 days ago

            const timestamp = new Date();
            timestamp.setHours(timestamp.getHours() - hoursAgo);

            sampleLogs.push({
                userId: req.user._id,
                userName: req.user.fullName || 'System Admin',
                userRole: req.user.role,
                actionType: action,
                description: `${action} ${resource.toLowerCase()}`,
                resource: resource,
                ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                status: status,
                details: {
                    sample: true,
                    timestamp: timestamp,
                    randomId: Math.floor(Math.random() * 10000)
                },
                timestamp: timestamp
            });
        }

        const result = await AuditLog.insertMany(sampleLogs);

        res.json({
            success: true,
            message: `${result.length} sample audit logs created successfully!`,
            createdCount: result.length
        });
    } catch (error) {
        console.error('Create samples error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;