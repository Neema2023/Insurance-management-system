const AuditLog = require('../models/AuditLog');

const auditLogger = async(req, res, next) => {
    // Store original response methods to capture response
    const originalSend = res.send;
    const originalJson = res.json;
    let responseBody;

    res.send = function(body) {
        responseBody = body;
        return originalSend.apply(this, arguments);
    };

    res.json = function(body) {
        responseBody = body;
        return originalJson.apply(this, arguments);
    };

    // Log after response is sent
    res.on('finish', async() => {
        try {
            // Skip logging for certain routes
            if (shouldSkipLogging(req)) {
                return;
            }

            // Only log if user is authenticated
            if (req.user && res.statusCode >= 200 && res.statusCode < 400) {
                const auditLog = new AuditLog({
                    userId: req.user._id,
                    userName: req.user.fullName || req.user.name || 'Unknown User',
                    userRole: req.user.role || 'user',
                    actionType: getActionType(req),
                    description: getActionDescription(req),
                    resource: getResourceName(req),
                    ipAddress: req.ip || '127.0.0.1',
                    status: 'success',
                    details: {
                        method: req.method,
                        url: req.originalUrl,
                        statusCode: res.statusCode,
                        userAgent: req.get('User-Agent')
                    },
                    timestamp: new Date()
                });

                await auditLog.save();
                console.log(`📝 AUDIT LOG: ${req.user.fullName} performed ${auditLog.actionType} on ${auditLog.resource}`);
            }
        } catch (error) {
            console.error('❌ Audit logging error:', error.message);
            // Don't break the application if logging fails
        }
    });

    next();
};

function shouldSkipLogging(req) {
    const skipPaths = [
        '/audit-logs',
        '/health',
        '/test',
        '/favicon.ico'
    ];
    return skipPaths.some(path => req.path.includes(path));
}

function getActionType(req) {
    const method = req.method.toLowerCase();
    if (method === 'post') return 'create';
    if (method === 'put' || method === 'patch') return 'update';
    if (method === 'delete') return 'delete';
    return 'view';
}

function getActionDescription(req) {
    const userName = req.user ? (req.user.fullName || req.user.name) : 'Unknown User';
    const action = getActionType(req);
    const resource = getResourceName(req);
    return `${userName} performed ${action} on ${resource}`;
}

function getResourceName(req) {
    const pathParts = req.path.split('/').filter(part => part);
    const resource = pathParts[pathParts.length - 1] || 'Unknown';
    return resource.charAt(0).toUpperCase() + resource.slice(1);
}

module.exports = auditLogger;