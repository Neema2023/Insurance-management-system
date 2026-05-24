// controllers/userPermissionController.js
const User = require('../models/User');
const Permission = require('../models/Permission');
const Role = require('../models/Role');
const mongoose = require('mongoose');

const userPermissionController = {
    // Get all users with their assigned permissions
    getAllUsersWithPermissions: async(req, res) => {
        try {
            console.log('Fetching users with permissions...');

            const users = await User.find()
                .select('fullName email role department isActive lastLogin customPermissions')
                .sort({ createdAt: -1 });

            console.log(`Found ${users.length} users`);

            const usersWithPermissions = await Promise.all(users.map(async(user) => {
                let userPermissions = [];

                // Log to see if user has customPermissions
                console.log(`User ${user.fullName} has customPermissions:`, user.customPermissions);

                // Get user-specific custom permissions
                if (user.customPermissions && user.customPermissions.length > 0) {
                    const validUserPermIds = user.customPermissions.filter(id => mongoose.Types.ObjectId.isValid(id));
                    if (validUserPermIds.length > 0) {
                        const customPerms = await Permission.find({
                            _id: { $in: validUserPermIds },
                            status: 'active'
                        });
                        userPermissions = customPerms;
                        console.log(`  Found ${customPerms.length} permissions for ${user.fullName}`);
                    }
                }

                return {
                    _id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    department: user.department,
                    isActive: user.isActive,
                    lastLogin: user.lastLogin,
                    permissions: userPermissions,
                    permissionCount: userPermissions.length
                };
            }));

            // Calculate stats
            const totalCustomPerms = usersWithPermissions.reduce((sum, user) => sum + user.permissionCount, 0);
            const usersWithCustomPerms = usersWithPermissions.filter(user => user.permissionCount > 0).length;

            console.log(`Stats: Total Custom Permissions: ${totalCustomPerms}, Users with Custom Perms: ${usersWithCustomPerms}`);

            res.json({
                success: true,
                users: usersWithPermissions,
                total: usersWithPermissions.length,
                stats: {
                    totalCustomPermissions: totalCustomPerms,
                    usersWithCustomPerms: usersWithCustomPerms
                }
            });
        } catch (error) {
            console.error('Error fetching users with permissions:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching users: ' + error.message
            });
        }
    },

    // Get all available permissions for assignment
    getAllAvailablePermissions: async(req, res) => {
        try {
            console.log('Fetching available permissions...');

            const permissions = await Permission.find({ status: 'active' })
                .sort({ module: 1, name: 1 });

            const groupedPermissions = {};
            permissions.forEach(permission => {
                if (!groupedPermissions[permission.module]) {
                    groupedPermissions[permission.module] = [];
                }
                groupedPermissions[permission.module].push({
                    _id: permission._id,
                    name: permission.name,
                    description: permission.description,
                    actions: permission.actions,
                    module: permission.module,
                    status: permission.status
                });
            });

            res.json({
                success: true,
                permissions,
                groupedPermissions,
                total: permissions.length
            });
        } catch (error) {
            console.error('Error fetching available permissions:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching permissions: ' + error.message
            });
        }
    },

    // Get specific user's permissions
    getUserPermissions: async(req, res) => {
        try {
            const { userId } = req.params;
            console.log(`Fetching permissions for user: ${userId}`);

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            console.log(`User ${user.fullName} has customPermissions:`, user.customPermissions);

            // Get user-specific custom permissions
            let customPermissions = [];
            let customPermissionIds = [];
            if (user.customPermissions && user.customPermissions.length > 0) {
                const validCustomIds = user.customPermissions.filter(id => mongoose.Types.ObjectId.isValid(id));
                customPermissionIds = validCustomIds;

                if (validCustomIds.length > 0) {
                    customPermissions = await Permission.find({
                        _id: { $in: validCustomIds },
                        status: 'active'
                    });
                    console.log(`  Found ${customPermissions.length} custom permissions`);
                }
            }

            // Get all available permissions
            const allPermissions = await Permission.find({ status: 'active' })
                .sort({ module: 1, name: 1 });

            const groupedAllPermissions = {};
            allPermissions.forEach(permission => {
                if (!groupedAllPermissions[permission.module]) {
                    groupedAllPermissions[permission.module] = [];
                }
                groupedAllPermissions[permission.module].push({
                    _id: permission._id,
                    name: permission.name,
                    description: permission.description,
                    actions: permission.actions,
                    module: permission.module,
                    isAssigned: customPermissionIds.some(id => id.toString() === permission._id.toString())
                });
            });

            res.json({
                success: true,
                user: {
                    _id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    department: user.department,
                    isActive: user.isActive
                },
                customPermissions: customPermissions.map(p => ({
                    _id: p._id,
                    name: p.name,
                    module: p.module,
                    actions: p.actions
                })),
                allPermissions: groupedAllPermissions,
                customPermissionIds: customPermissionIds.map(id => id.toString())
            });
        } catch (error) {
            console.error('Error fetching user permissions:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching user permissions: ' + error.message
            });
        }
    },

    // Assign permissions to user
    assignPermissionsToUser: async(req, res) => {
        try {
            const { userId } = req.params;
            const { permissionIds } = req.body;

            console.log(`Assigning ${permissionIds?.length || 0} permissions to user: ${userId}`);
            console.log('Permission IDs to assign:', permissionIds);

            if (!permissionIds || !Array.isArray(permissionIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'Permission IDs array is required'
                });
            }

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const validPermissionIds = permissionIds.filter(id => mongoose.Types.ObjectId.isValid(id));
            console.log('Valid Permission IDs:', validPermissionIds);

            const permissions = await Permission.find({
                _id: { $in: validPermissionIds },
                status: 'active'
            });
            console.log(`Found ${permissions.length} valid permissions`);

            // Update user's custom permissions
            user.customPermissions = validPermissionIds;
            await user.save();

            // Verify save
            const updatedUser = await User.findById(userId);
            console.log(`After save - User ${user.fullName} has ${updatedUser.customPermissions?.length || 0} custom permissions`);
            console.log('Saved customPermissions:', updatedUser.customPermissions);

            res.json({
                success: true,
                message: `Successfully assigned ${permissions.length} permission(s) to ${user.fullName}`,
                permissionCount: permissions.length,
                assignedPermissions: permissions.map(p => p.name)
            });
        } catch (error) {
            console.error('Error assigning permissions to user:', error);
            res.status(500).json({
                success: false,
                message: 'Error assigning permissions to user: ' + error.message
            });
        }
    },

    // Initialize default permissions
    initializePermissions: async(req, res) => {
        try {
            console.log('🚀 Starting permission initialization...');

            const permissionModules = {
                users: ['create', 'read', 'update', 'delete', 'manage'],
                roles: ['create', 'read', 'update', 'delete', 'manage'],
                permissions: ['create', 'read', 'update', 'delete', 'manage'],
                employees: ['create', 'read', 'update', 'delete', 'export', 'import'],
                hr: ['create', 'read', 'update', 'delete', 'manage', 'export'],
                finance: ['create', 'read', 'update', 'delete', 'export'],
                fleet: ['create', 'read', 'update', 'delete', 'assign', 'maintain'],
                providers: ['create', 'read', 'update', 'delete', 'verify', 'manage'],
                faculty: ['create', 'read', 'update', 'delete', 'assign', 'schedule'],
                analytics: ['read', 'export', 'view_reports'],
                settings: ['read', 'update', 'manage'],
                reports: ['create', 'read', 'export', 'share'],
                dashboard: ['view', 'manage_widgets']
            };

            // Check if permissions already exist
            const existingCount = await Permission.countDocuments();
            if (existingCount > 0) {
                console.log(`✅ Permissions already exist (${existingCount} permissions found)`);
                return res.json({
                    success: true,
                    message: `Permissions already exist (${existingCount} permissions found)`,
                    count: existingCount,
                    alreadyExists: true
                });
            }

            const permissions = [];

            for (const [module, actions] of Object.entries(permissionModules)) {
                for (const action of actions) {
                    const permissionName = `${action}_${module}`;
                    permissions.push({
                        name: permissionName,
                        module,
                        description: `Permission to ${action} ${module}`,
                        actions: [action],
                        status: 'active',
                        isSystem: true
                    });
                }
            }

            const insertedPermissions = await Permission.insertMany(permissions);
            console.log(`✅ Created ${insertedPermissions.length} permissions`);

            res.json({
                success: true,
                message: `Successfully initialized ${insertedPermissions.length} permissions`,
                count: insertedPermissions.length
            });
        } catch (error) {
            console.error('❌ Error initializing permissions:', error);
            res.status(500).json({
                success: false,
                message: 'Error initializing permissions: ' + error.message
            });
        }
    }
};

module.exports = userPermissionController;