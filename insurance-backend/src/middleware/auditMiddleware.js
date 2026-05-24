const AuditLog = require('../models/AuditLog');

/**
 * Middleware to automatically log user actions
 * This will log ALL user activities including CRUD operations on all modules
 */
const auditMiddleware = (options = {}) => {
    return async(req, res, next) => {
        // Skip logging for health checks and audit log views (to prevent infinite loops)
        const skipPaths = ['/health', '/api/audit-logs/statistics'];
        if (skipPaths.some(path => req.path.includes(path))) {
            return next();
        }

        const startTime = Date.now();

        // Store original end function
        const originalEnd = res.end;
        let responseBody = null;

        // Capture response body
        res.end = function(chunk) {
            if (chunk) {
                responseBody = chunk.toString();
            }
            originalEnd.apply(res, arguments);
        };

        res.on('finish', async() => {
            try {
                // Only log if user is authenticated
                if (!req.user || !req.user._id) {
                    return;
                }

                // Determine action type based on HTTP method
                let actionType = options.actionType;
                if (!actionType) {
                    const methodToAction = {
                        'GET': 'view',
                        'POST': 'create',
                        'PUT': 'update',
                        'PATCH': 'update',
                        'DELETE': 'delete'
                    };
                    actionType = methodToAction[req.method] || 'view';
                }

                // Determine status based on response code
                let status = 'success';
                if (res.statusCode >= 400 && res.statusCode < 500) status = 'failed';
                else if (res.statusCode >= 500) status = 'warning';

                // Get resource name from URL path
                let resource = options.resource || '';
                if (!resource) {
                    const pathParts = req.path.split('/').filter(p => p && !p.match(/^[0-9a-fA-F]{24}$/));
                    if (pathParts.length > 1) {
                        resource = pathParts[1] || pathParts[0];
                    } else if (pathParts.length > 0) {
                        resource = pathParts[0];
                    }
                    // Capitalize resource name
                    resource = resource.charAt(0).toUpperCase() + resource.slice(1);
                }

                // Get resource ID from params
                let resourceId = null;
                if (req.params.id) resourceId = req.params.id;
                else if (req.body && req.body._id) resourceId = req.body._id;
                else if (req.body && req.body.id) resourceId = req.body.id;

                // Get IP address
                let ipAddress = req.headers['x-forwarded-for'] ||
                    req.connection.remoteAddress ||
                    req.socket.remoteAddress ||
                    '127.0.0.1';
                if (ipAddress === '::1') ipAddress = '127.0.0.1';
                if (ipAddress.includes(',')) ipAddress = ipAddress.split(',')[0];

                // Create description
                let description = options.description || '';
                if (!description) {
                    const userName = req.user.fullName || req.user.email || 'User';
                    description = `${userName} ${actionType}d ${resource}`;
                    if (resourceId) description += ` (ID: ${resourceId})`;
                }

                // Create audit log
                const auditLog = new AuditLog({
                    userId: req.user._id,
                    userName: req.user.fullName || req.user.email || 'Unknown',
                    userRole: req.user.role || 'user',
                    actionType: actionType,
                    description: description,
                    resource: resource,
                    resourceId: resourceId,
                    ipAddress: ipAddress,
                    userAgent: req.headers['user-agent'] || '',
                    status: status,
                    details: {
                        method: req.method,
                        url: req.originalUrl,
                        query: req.query,
                        body: req.method !== 'GET' ? JSON.stringify(req.body) : null,
                        statusCode: res.statusCode,
                        responseTime: Date.now() - startTime
                    },
                    timestamp: new Date()
                });

                await auditLog.save();

                // Optional: Log to console for debugging
                if (process.env.NODE_ENV === 'development') {
                    console.log(`📝 [AUDIT] ${req.user.fullName} (${req.user.role}) - ${actionType} - ${resource}`);
                }

            } catch (error) {
                console.error('Audit middleware error:', error);
            }
        });

        next();
    };
};

/**
 * Manual logging function for custom actions
 */
const logUserAction = async(req, actionData) => {
    try {
        if (!req.user || !req.user._id) {
            console.log('No user found for logging');
            return null;
        }

        let ipAddress = req.headers['x-forwarded-for'] ||
            req.connection.remoteAddress ||
            req.socket.remoteAddress ||
            '127.0.0.1';
        if (ipAddress === '::1') ipAddress = '127.0.0.1';
        if (ipAddress.includes(',')) ipAddress = ipAddress.split(',')[0];

        const auditLog = new AuditLog({
            userId: req.user._id,
            userName: req.user.fullName || req.user.email || 'Unknown',
            userRole: req.user.role || 'user',
            actionType: actionData.actionType,
            description: actionData.description,
            resource: actionData.resource || 'System',
            resourceId: actionData.resourceId || null,
            ipAddress: ipAddress,
            userAgent: req.headers['user-agent'] || '',
            status: actionData.status || 'success',
            details: actionData.details || {},
            timestamp: new Date()
        });

        await auditLog.save();
        console.log(`📝 [MANUAL AUDIT] ${actionData.actionType} - ${actionData.description}`);
        return auditLog;
    } catch (error) {
        console.error('Manual log error:', error);
        return null;
    }
};

module.exports = { auditMiddleware, logUserAction };