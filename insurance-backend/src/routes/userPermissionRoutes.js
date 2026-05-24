const express = require('express');
const router = express.Router();
const userPermissionController = require('../controllers/userPermissionController');
const adminMiddleware = require('../middleware/adminMiddleware');

// Check if controller methods exist
console.log('🔍 Checking userPermissionController methods:');
console.log('  - getAllUsersWithPermissions:', typeof userPermissionController.getAllUsersWithPermissions);
console.log('  - getAllAvailablePermissions:', typeof userPermissionController.getAllAvailablePermissions);
console.log('  - getUserPermissions:', typeof userPermissionController.getUserPermissions);
console.log('  - assignPermissionsToUser:', typeof userPermissionController.assignPermissionsToUser);
console.log('  - initializePermissions:', typeof userPermissionController.initializePermissions);

// ===== USER PERMISSION ROUTES =====

// Get all users with their permissions
router.get('/users-with-permissions', adminMiddleware, userPermissionController.getAllUsersWithPermissions);

// Get all available permissions for assignment
router.get('/available-permissions', adminMiddleware, userPermissionController.getAllAvailablePermissions);

// Get specific user's permissions
router.get('/user/:userId/permissions', adminMiddleware, userPermissionController.getUserPermissions);

// Assign multiple permissions to user
router.post('/user/:userId/permissions', adminMiddleware, userPermissionController.assignPermissionsToUser);

// Initialize default permissions (run this once)
router.post('/initialize', adminMiddleware, userPermissionController.initializePermissions);

module.exports = router;