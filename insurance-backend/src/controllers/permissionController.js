// src/controllers/permissionController.js
const Permission = require('../models/Permission');
const Role = require('../models/Role');

const permissionController = {
    // 🔥 GET all permissions
    getAllPermissions: async(req, res) => {
        try {
            const permissions = await Permission.find().sort({ module: 1, name: 1 });

            res.status(200).json({
                success: true,
                message: 'Permissions fetched successfully',
                permissions: permissions
            });
        } catch (error) {
            console.error('Get permissions error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching permissions',
                error: error.message
            });
        }
    },

    // 🔥 GET permission by ID
    getPermissionById: async(req, res) => {
        try {
            const permission = await Permission.findById(req.params.id);

            if (!permission) {
                return res.status(404).json({
                    success: false,
                    message: 'Permission not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Permission fetched successfully',
                permission: permission
            });
        } catch (error) {
            console.error('Get permission error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching permission',
                error: error.message
            });
        }
    },

    // 🔥 CREATE new permission
    createPermission: async(req, res) => {
        try {
            const { name, code, module, description, status, assignedRoles } = req.body;

            // Validation
            if (!name || !code || !module) {
                return res.status(400).json({
                    success: false,
                    message: 'Name, code, and module are required'
                });
            }

            // Check if permission code already exists
            const existingPermission = await Permission.findOne({
                code: code.toUpperCase().trim()
            });

            if (existingPermission) {
                return res.status(400).json({
                    success: false,
                    message: 'Permission with this code already exists'
                });
            }

            // Create permission - 🔥 KOSORA SYNTAX HANO
            const permission = new Permission({
                name: name.trim(),
                code: code.toUpperCase().trim(),
                module,
                description: description ? description.trim() : '', // 🔥 KOSORA: Remove the dot
                status: status || 'active',
                assignedRoles: assignedRoles || []
            });

            await permission.save();

            res.status(201).json({
                success: true,
                message: 'Permission created successfully',
                permission: permission
            });
        } catch (error) {
            console.error('Create permission error:', error);

            if (error.code === 11000) {
                return res.status(400).json({
                    success: false,
                    message: 'Permission code already exists'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Error creating permission',
                error: error.message
            });
        }
    },

    // 🔥 UPDATE permission
    updatePermission: async(req, res) => {
        try {
            const { name, code, module, description, status, assignedRoles } = req.body;

            // Check if permission exists
            const permission = await Permission.findById(req.params.id);
            if (!permission) {
                return res.status(404).json({
                    success: false,
                    message: 'Permission not found'
                });
            }

            // Check if new code conflicts with existing permissions
            if (code && code.toUpperCase().trim() !== permission.code) {
                const existingPermission = await Permission.findOne({
                    code: code.toUpperCase().trim(),
                    _id: { $ne: req.params.id }
                });

                if (existingPermission) {
                    return res.status(400).json({
                        success: false,
                        message: 'Permission with this code already exists'
                    });
                }
            }

            // Update permission - 🔥 KOSORA SYNTAX HANO
            const updatedPermission = await Permission.findByIdAndUpdate(
                req.params.id, {
                    name: name ? name.trim() : permission.name,
                    code: code ? code.toUpperCase().trim() : permission.code,
                    module: module || permission.module,
                    description: description ? description.trim() : permission.description, // 🔥 KOSORA
                    status: status || permission.status,
                    assignedRoles: assignedRoles || permission.assignedRoles
                }, { new: true, runValidators: true }
            );

            res.status(200).json({
                success: true,
                message: 'Permission updated successfully',
                permission: updatedPermission
            });
        } catch (error) {
            console.error('Update permission error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating permission',
                error: error.message
            });
        }
    },

    // 🔥 DELETE permission
    deletePermission: async(req, res) => {
        try {
            const permission = await Permission.findById(req.params.id);

            if (!permission) {
                return res.status(404).json({
                    success: false,
                    message: 'Permission not found'
                });
            }

            // Check if permission is assigned to any roles
            const rolesWithPermission = await Role.find({
                permissions: permission.name
            });

            if (rolesWithPermission.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Cannot delete permission. It is assigned to one or more roles.',
                    assignedRoles: rolesWithPermission.map(role => role.name)
                });
            }

            await Permission.findByIdAndDelete(req.params.id);

            res.status(200).json({
                success: true,
                message: 'Permission deleted successfully'
            });
        } catch (error) {
            console.error('Delete permission error:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting permission',
                error: error.message
            });
        }
    },

    // 🔥 TOGGLE permission status
    togglePermissionStatus: async(req, res) => {
        try {
            const { status } = req.body;

            if (!status || !['active', 'inactive'].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid status (active/inactive) is required'
                });
            }

            const permission = await Permission.findByIdAndUpdate(
                req.params.id, { status }, { new: true }
            );

            if (!permission) {
                return res.status(404).json({
                    success: false,
                    message: 'Permission not found'
                });
            }

            res.status(200).json({
                success: true,
                message: `Permission ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
                permission: permission
            });
        } catch (error) {
            console.error('Toggle permission status error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating permission status',
                error: error.message
            });
        }
    },

    // 🔥 GET permissions by module
    getPermissionsByModule: async(req, res) => {
        try {
            const { module } = req.params;

            const permissions = await Permission.find({
                module: module,
                status: 'active'
            }).sort({ name: 1 });

            res.status(200).json({
                success: true,
                message: 'Permissions fetched successfully',
                permissions: permissions
            });
        } catch (error) {
            console.error('Get permissions by module error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching permissions',
                error: error.message
            });
        }
    }
};

module.exports = permissionController;