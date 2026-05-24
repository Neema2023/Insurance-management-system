// src/routes/permissionRoutes.js
const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const adminMiddleware = require('../middleware/adminMiddleware');

// 🔥 KOSORA: Menya neza ko ufite adminMiddleware
// Niba udafite, koresha protect middleware

// 🔥 All routes protected for admin only
router.get('/', adminMiddleware, permissionController.getAllPermissions);
router.post('/', adminMiddleware, permissionController.createPermission);
router.put('/:id', adminMiddleware, permissionController.updatePermission);
router.delete('/:id', adminMiddleware, permissionController.deletePermission);
router.patch('/:id/status', adminMiddleware, permissionController.togglePermissionStatus);
router.get('/module/:module', adminMiddleware, permissionController.getPermissionsByModule);

module.exports = router;