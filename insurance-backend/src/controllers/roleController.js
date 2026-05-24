// src/controllers/roleController.js
const User = require('../models/User');

// Default available roles
const defaultAvailableRoles = [
    { name: 'admin', description: 'Full system access and administration' },
    { name: 'hr', description: 'Human resources management' },
    { name: 'finance', description: 'Financial data and reporting' },
    { name: 'analytics', description: 'Analytics and business intelligence' },
    { name: 'fleet', description: 'Fleet and vehicle management' },
    { name: 'provider', description: 'Insurance provider portal' },
    { name: 'faculty', description: 'Faculty and academic management' },
    { name: 'employee', description: 'Basic employee access' }
];

const roleController = {
    // 🔥 EXISTING FUNCTIONS - These work
    getUsersWithRoles: async(req, res) => {
        try {
            const users = await User.find().select('fullName email role department lastLogin');

            const formattedUsers = users.map(user => ({
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                department: user.department,
                lastLogin: user.lastLogin
            }));

            res.json({
                success: true,
                users: formattedUsers
            });
        } catch (error) {
            console.error('Error fetching users:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching users'
            });
        }
    },

    getAvailableRoles: async(req, res) => {
        try {
            res.json({
                success: true,
                roles: defaultAvailableRoles
            });
        } catch (error) {
            console.error('Error fetching roles:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching roles'
            });
        }
    },

    updateUserRole: async(req, res) => {
        try {
            const { userId } = req.params;
            const { role } = req.body;

            if (!role) {
                return res.status(400).json({
                    success: false,
                    message: 'Role is required'
                });
            }

            // Check if role exists in available roles
            const validRoles = defaultAvailableRoles.map(r => r.name);
            if (!validRoles.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid role'
                });
            }

            const user = await User.findByIdAndUpdate(
                userId, { role }, { new: true }
            ).select('fullName email role department');

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.json({
                success: true,
                message: 'User role updated successfully',
                user
            });
        } catch (error) {
            console.error('Error updating user role:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating user role'
            });
        }
    },

    bulkUpdateRoles: async(req, res) => {
        try {
            const { userIds, role } = req.body;

            if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'User IDs array is required'
                });
            }

            if (!role) {
                return res.status(400).json({
                    success: false,
                    message: 'Role is required'
                });
            }

            // Check if role exists in available roles
            const validRoles = defaultAvailableRoles.map(r => r.name);
            if (!validRoles.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid role'
                });
            }

            // Update all users
            const result = await User.updateMany({ _id: { $in: userIds } }, { role }, { multi: true });

            res.json({
                success: true,
                message: `Updated ${result.modifiedCount} user roles to ${role}`,
                modifiedCount: result.modifiedCount
            });
        } catch (error) {
            console.error('Error in bulk role update:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating user roles'
            });
        }
    },

    // 🔥 TEMPORARY: Add basic functions for permissions (simple versions)
    getAllPermissions: async(req, res) => {
        try {
            // For now, return empty array or mock data
            res.json({
                success: true,
                permissions: []
            });
        } catch (error) {
            console.error('Get permissions error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching permissions'
            });
        }
    },

    createPermission: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Permission creation not implemented yet'
            });
        } catch (error) {
            console.error('Create permission error:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating permission'
            });
        }
    },

    updatePermission: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Permission update not implemented yet'
            });
        } catch (error) {
            console.error('Update permission error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating permission'
            });
        }
    },

    deletePermission: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Permission deletion not implemented yet'
            });
        } catch (error) {
            console.error('Delete permission error:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting permission'
            });
        }
    },

    togglePermissionStatus: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Permission status toggle not implemented yet'
            });
        } catch (error) {
            console.error('Toggle permission status error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating permission status'
            });
        }
    },

    getPermissionsByModule: async(req, res) => {
        try {
            res.json({
                success: true,
                permissions: []
            });
        } catch (error) {
            console.error('Get permissions by module error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching permissions by module'
            });
        }
    },

    // 🔥 TEMPORARY: Add basic functions for role management
    getAllRoles: async(req, res) => {
        try {
            res.json({
                success: true,
                roles: defaultAvailableRoles
            });
        } catch (error) {
            console.error('Get all roles error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching all roles'
            });
        }
    },

    createRole: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Role creation not implemented yet'
            });
        } catch (error) {
            console.error('Create role error:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating role'
            });
        }
    },

    updateRole: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Role update not implemented yet'
            });
        } catch (error) {
            console.error('Update role error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating role'
            });
        }
    },

    toggleRoleStatus: async(req, res) => {
        try {
            res.json({
                success: true,
                message: 'Role status toggle not implemented yet'
            });
        } catch (error) {
            console.error('Toggle role status error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating role status'
            });
        }
    },

    getRolePermissions: async(req, res) => {
        try {
            res.json({
                success: true,
                permissions: []
            });
        } catch (error) {
            console.error('Get role permissions error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching role permissions'
            });
        }
    }
};

module.exports = roleController;