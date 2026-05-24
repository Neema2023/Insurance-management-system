// middleware/publicRoutes.js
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

module.exports = { isPublicRoute, publicRoutes };