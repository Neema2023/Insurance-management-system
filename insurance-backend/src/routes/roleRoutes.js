// src/routes/roleRoutes.js
const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const adminMiddleware = require('../middleware/adminMiddleware');

// 🔥 USER ROLE MANAGEMENT
router.get('/users', adminMiddleware, roleController.getUsersWithRoles);
router.get('/', adminMiddleware, roleController.getAvailableRoles);
router.put('/users/:userId/role', adminMiddleware, roleController.updateUserRole);
router.post('/users/bulk-role', adminMiddleware, roleController.bulkUpdateRoles);

// 🔥 PERMISSIONS MANAGEMENT
router.get('/permissions', adminMiddleware, roleController.getAllPermissions);
router.post('/permissions', adminMiddleware, roleController.createPermission);
router.put('/permissions/:id', adminMiddleware, roleController.updatePermission);
router.delete('/permissions/:id', adminMiddleware, roleController.deletePermission);
router.patch('/permissions/:id/status', adminMiddleware, roleController.togglePermissionStatus);
router.get('/permissions/module/:module', adminMiddleware, roleController.getPermissionsByModule);

// 🔥 ROLE MANAGEMENT  
router.get('/roles/all', adminMiddleware, roleController.getAllRoles);
router.post('/roles', adminMiddleware, roleController.createRole);
router.put('/roles/:id', adminMiddleware, roleController.updateRole);
router.patch('/roles/:id/status', adminMiddleware, roleController.toggleRoleStatus);
router.get('/roles/:id/permissions', adminMiddleware, roleController.getRolePermissions);

module.exports = router;