// middleware/adminMiddleware.js - FIXED VERSION
const adminMiddleware = (req, res, next) => {
    console.log('🔐 Admin Middleware Check:');
    console.log('User from request:', req.user);

    // 1. Check if user exists (should be set by protect middleware)
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, please login first'
        });
    }

    // 2. Check if user is admin
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin role required.'
        });
    }

    console.log('✅ Admin access granted for:', req.user.email);
    next();
};

module.exports = adminMiddleware;