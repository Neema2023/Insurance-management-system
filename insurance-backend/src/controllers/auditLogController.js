const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

const auditLogController = {
    // GET all audit logs with filtering and pagination
    getAllLogs: async(req, res) => {
        try {
            const {
                page = 1,
                    limit = 20,
                    actionType,
                    userId,
                    status,
                    startDate,
                    endDate,
                    search,
                    sortBy = 'timestamp',
                    sortOrder = 'desc'
            } = req.query;

            // Build filter object
            const filter = {};

            if (actionType && actionType !== '') {
                filter.actionType = actionType;
            }

            if (userId && userId !== '') {
                filter.userId = userId;
            }

            if (status && status !== '') {
                filter.status = status;
            }

            // Date range filter
            if (startDate || endDate) {
                filter.timestamp = {};
                if (startDate) {
                    filter.timestamp.$gte = new Date(startDate);
                }
                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    filter.timestamp.$lte = end;
                }
            }

            // Search filter
            if (search && search !== '') {
                filter.$or = [
                    { description: { $regex: search, $options: 'i' } },
                    { userName: { $regex: search, $options: 'i' } },
                    { ipAddress: { $regex: search, $options: 'i' } },
                    { resource: { $regex: search, $options: 'i' } },
                    { actionType: { $regex: search, $options: 'i' } }
                ];
            }

            // Sort configuration
            const sortConfig = {};
            sortConfig[sortBy] = sortOrder === 'asc' ? 1 : -1;

            // Execute query with pagination
            const logs = await AuditLog.find(filter)
                .sort(sortConfig)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .lean();

            // Get total count for pagination
            const total = await AuditLog.countDocuments(filter);

            // Get unique users for filter dropdown
            const uniqueUsers = await AuditLog.aggregate([{
                    $group: {
                        _id: '$userId',
                        userName: { $first: '$userName' },
                        userRole: { $first: '$userRole' }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        userName: 1,
                        userRole: 1
                    }
                },
                {
                    $sort: { userName: 1 }
                }
            ]);

            res.status(200).json({
                success: true,
                message: 'Audit logs fetched successfully',
                logs: logs,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: total,
                    pages: Math.ceil(total / limit)
                },
                filters: {
                    users: uniqueUsers.map(user => ({
                        id: user._id,
                        name: user.userName,
                        role: user.userRole
                    }))
                }
            });
        } catch (error) {
            console.error('Get audit logs error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching audit logs',
                error: error.message
            });
        }
    },

    // GET audit log by ID
    getLogById: async(req, res) => {
        try {
            const log = await AuditLog.findById(req.params.id);

            if (!log) {
                return res.status(404).json({
                    success: false,
                    message: 'Audit log not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Audit log fetched successfully',
                log: log
            });
        } catch (error) {
            console.error('Get audit log error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching audit log',
                error: error.message
            });
        }
    },

    // CREATE new audit log
    createLog: async(req, res) => {
        try {
            const {
                userId,
                userName,
                userRole,
                actionType,
                description,
                resource,
                resourceId,
                ipAddress,
                userAgent,
                status,
                details
            } = req.body;

            // Validation
            if (!userId || !userName || !userRole || !actionType || !description) {
                return res.status(400).json({
                    success: false,
                    message: 'Required fields: userId, userName, userRole, actionType, description'
                });
            }

            const auditLog = new AuditLog({
                userId: userId,
                userName: userName,
                userRole: userRole,
                actionType: actionType,
                description: description,
                resource: resource || '',
                resourceId: resourceId || null,
                ipAddress: ipAddress || req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
                userAgent: userAgent || req.get('user-agent') || '',
                status: status || 'success',
                details: details || {},
                timestamp: new Date()
            });

            await auditLog.save();

            res.status(201).json({
                success: true,
                message: 'Audit log created successfully',
                log: auditLog
            });
        } catch (error) {
            console.error('Create audit log error:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating audit log',
                error: error.message
            });
        }
    },

    // GET audit statistics
    getStatistics: async(req, res) => {
        try {
            const { startDate, endDate } = req.query;

            // Build date filter
            const dateFilter = {};
            if (startDate || endDate) {
                dateFilter.timestamp = {};
                if (startDate) {
                    dateFilter.timestamp.$gte = new Date(startDate);
                }
                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    dateFilter.timestamp.$lte = end;
                }
            }

            // Get total count
            const totalLogs = await AuditLog.countDocuments(dateFilter);

            // Get counts by status
            const statusCounts = await AuditLog.aggregate([
                { $match: dateFilter },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ]);

            // Get counts by action type
            const actionCounts = await AuditLog.aggregate([
                { $match: dateFilter },
                {
                    $group: {
                        _id: '$actionType',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]);

            // Get daily activity for the last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const dailyActivity = await AuditLog.aggregate([{
                    $match: {
                        timestamp: { $gte: thirtyDaysAgo }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$timestamp'
                            }
                        },
                        count: { $sum: 1 },
                        success: {
                            $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
                        },
                        failed: {
                            $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
                        },
                        warning: {
                            $sum: { $cond: [{ $eq: ['$status', 'warning'] }, 1, 0] }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            // Helper function
            const getStatusCount = (status) => {
                const found = statusCounts.find(s => s._id === status);
                return found ? found.count : 0;
            };

            // Format statistics
            const byAction = {};
            actionCounts.forEach(action => {
                byAction[action._id] = action.count;
            });

            const statistics = {
                total: totalLogs,
                byStatus: {
                    success: getStatusCount('success'),
                    failed: getStatusCount('failed'),
                    warning: getStatusCount('warning')
                },
                byAction: byAction,
                dailyActivity: dailyActivity
            };

            res.status(200).json({
                success: true,
                message: 'Statistics fetched successfully',
                statistics: statistics
            });
        } catch (error) {
            console.error('Get statistics error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching statistics',
                error: error.message
            });
        }
    },

    // GET recent logs for dashboard
    getRecentLogs: async(req, res) => {
        try {
            const limit = parseInt(req.query.limit) || 10;

            const recentLogs = await AuditLog.find()
                .sort({ timestamp: -1 })
                .limit(limit)
                .lean();

            res.status(200).json({
                success: true,
                message: 'Recent logs fetched successfully',
                logs: recentLogs
            });
        } catch (error) {
            console.error('Get recent logs error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching recent logs',
                error: error.message
            });
        }
    },

    // EXPORT audit logs to CSV
    exportLogs: async(req, res) => {
        try {
            const {
                actionType,
                userId,
                status,
                startDate,
                endDate,
                search
            } = req.query;

            // Build filter object
            const filter = {};

            if (actionType && actionType !== '') {
                filter.actionType = actionType;
            }

            if (userId && userId !== '') {
                filter.userId = userId;
            }

            if (status && status !== '') {
                filter.status = status;
            }

            if (startDate || endDate) {
                filter.timestamp = {};
                if (startDate) {
                    filter.timestamp.$gte = new Date(startDate);
                }
                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    filter.timestamp.$lte = end;
                }
            }

            if (search && search !== '') {
                filter.$or = [
                    { description: { $regex: search, $options: 'i' } },
                    { userName: { $regex: search, $options: 'i' } },
                    { ipAddress: { $regex: search, $options: 'i' } },
                    { resource: { $regex: search, $options: 'i' } }
                ];
            }

            const logs = await AuditLog.find(filter)
                .sort({ timestamp: -1 })
                .lean();

            // Convert to CSV format
            const csvHeaders = [
                'Timestamp',
                'User Name',
                'User Role',
                'Action Type',
                'Description',
                'Resource',
                'IP Address',
                'Status'
            ];

            const csvRows = logs.map(log => [
                new Date(log.timestamp).toISOString(),
                `"${(log.userName || '').replace(/"/g, '""')}"`,
                `"${(log.userRole || '').replace(/"/g, '""')}"`,
                `"${(log.actionType || '').replace(/"/g, '""')}"`,
                `"${(log.description || '').replace(/"/g, '""')}"`,
                `"${(log.resource || '').replace(/"/g, '""')}"`,
                `"${(log.ipAddress || '').replace(/"/g, '""')}"`,
                `"${(log.status || '').replace(/"/g, '""')}"`
            ].join(','));

            const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
            res.status(200).send(csvContent);
        } catch (error) {
            console.error('Export logs error:', error);
            res.status(500).json({
                success: false,
                message: 'Error exporting audit logs',
                error: error.message
            });
        }
    },

    // DELETE old audit logs
    deleteOldLogs: async(req, res) => {
        try {
            const { olderThan } = req.body;

            if (!olderThan) {
                return res.status(400).json({
                    success: false,
                    message: 'olderThan date is required'
                });
            }

            const deleteDate = new Date(olderThan);
            const result = await AuditLog.deleteMany({
                timestamp: { $lt: deleteDate }
            });

            res.status(200).json({
                success: true,
                message: 'Audit logs deleted successfully',
                deletedCount: result.deletedCount,
                deleteDate: deleteDate.toISOString()
            });
        } catch (error) {
            console.error('Delete audit logs error:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting audit logs',
                error: error.message
            });
        }
    }
};

module.exports = auditLogController;