// src/middleware/auth.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// =========================
// PUBLIC ROUTES - No authentication required
// =========================
const publicRoutes = [
    '/api/enrollments/validate-token',
    '/api/enrollments/coverage',
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/coverage',
    '/health',
    '/api/test'
];

const isPublicRoute = (path) => {
    return publicRoutes.some(route => path.startsWith(route));
};

// =========================
// PROTECT (Check JWT)
// =========================
const protect = async(req, res, next) => {
    // Skip authentication for public routes
    if (isPublicRoute(req.path)) {
        return next();
    }

    let token;

    try {
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'Not authorized, token missing'
                });
            }

            // Decode token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Attach user to request (without password)
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not found'
                });
            }

            return next();
        }

        return res.status(401).json({
            success: false,
            message: 'Not authorized, token missing'
        });

    } catch (error) {
        console.error('Protect middleware error:', error.message);
        return res.status(401).json({
            success: false,
            message: 'Not authorized - invalid token'
        });
    }
};

// =========================
// AUTHORIZE (Check Role)
// =========================
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Safely read user role
        const userRole = req.user.role ? req.user.role.toLowerCase() : '';

        // Check if user's role is allowed
        if (!roles.map(r => r.toLowerCase()).includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: `You (${req.user.role}) are not allowed to access this resource`
            });
        }

        next();
    };
};

module.exports = { protect, authorize };