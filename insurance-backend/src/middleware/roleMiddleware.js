// middleware/roleMiddleware.js
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        if (!allowedRoles.includes(req.user.role.toLowerCase())) {
            return res.status(403).json({ status: 'error', message: 'Forbidden: Access denied' });
        }

        next();
    };
};

module.exports = roleMiddleware;