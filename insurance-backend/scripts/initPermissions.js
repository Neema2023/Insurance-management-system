const mongoose = require('mongoose');
require('dotenv').config();
const Permission = require('../models/Permission');
const Role = require('../models/Role');

// Predefined permission modules and actions
const permissionModules = {
    users: ['create', 'read', 'update', 'delete', 'manage'],
    roles: ['create', 'read', 'update', 'delete', 'manage'],
    permissions: ['create', 'read', 'update', 'delete', 'manage'],
    employees: ['create', 'read', 'update', 'delete', 'export', 'import'],
    hr: ['create', 'read', 'update', 'delete', 'manage', 'export'],
    finance: ['create', 'read', 'update', 'delete', 'export', 'approve'],
    fleet: ['create', 'read', 'update', 'delete', 'assign', 'maintain'],
    providers: ['create', 'read', 'update', 'delete', 'verify', 'manage'],
    faculty: ['create', 'read', 'update', 'delete', 'assign', 'schedule'],
    analytics: ['read', 'export', 'view_reports'],
    settings: ['read', 'update', 'manage'],
    reports: ['create', 'read', 'export', 'share'],
    dashboard: ['view', 'manage_widgets']
};

// Default permissions for different roles
const defaultRolePermissions = {
    admin: ['*:*'],
    hr: [
        'employees:create', 'employees:read', 'employees:update', 'employees:delete',
        'employees:export', 'employees:import',
        'hr:create', 'hr:read', 'hr:update', 'hr:delete', 'hr:manage', 'hr:export',
        'reports:create', 'reports:read', 'reports:export'
    ],
    finance: [
        'finance:read', 'finance:update', 'finance:export', 'finance:approve',
        'reports:read', 'reports:export'
    ],
    faculty: [
        'faculty:create', 'faculty:read', 'faculty:update', 'faculty:delete',
        'faculty:assign', 'faculty:schedule'
    ],
    employee: [
        'employees:read', 'employees:update'
    ],
    provider: [
        'providers:read', 'providers:update'
    ],
    fleet: [
        'fleet:create', 'fleet:read', 'fleet:update', 'fleet:delete',
        'fleet:assign', 'fleet:maintain'
    ]
};

async function initializePermissions() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if permissions already exist
        const existingCount = await Permission.countDocuments();
        if (existingCount > 0) {
            console.log(`Permissions already exist (${existingCount} permissions found). Skipping initialization.`);
            process.exit(0);
        }

        console.log('Creating default permissions...');
        const permissions = [];

        // Create permissions for each module and action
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

        // Insert all permissions
        const insertedPermissions = await Permission.insertMany(permissions);
        console.log(`✅ Created ${insertedPermissions.length} permissions`);

        // Create a mapping from permission string to ObjectId
        const permissionMap = new Map();
        insertedPermissions.forEach(perm => {
            const key = `${perm.module}:${perm.name}`;
            permissionMap.set(key, perm._id);
        });

        // Assign permissions to roles
        console.log('\nAssigning permissions to roles...');
        for (const [roleName, rolePerms] of Object.entries(defaultRolePermissions)) {
            const role = await Role.findOne({ name: roleName });
            if (role) {
                let permissionIds = [];

                if (rolePerms.includes('*:*')) {
                    // Admin gets all permissions
                    permissionIds = insertedPermissions.map(p => p._id);
                    console.log(`   ${roleName}: All ${permissionIds.length} permissions`);
                } else {
                    // For other roles, find matching permissions
                    for (const permString of rolePerms) {
                        const [module, action] = permString.split(':');
                        const perm = insertedPermissions.find(p =>
                            p.module === module && p.actions.includes(action)
                        );
                        if (perm) {
                            permissionIds.push(perm._id);
                        }
                    }
                    console.log(`   ${roleName}: ${permissionIds.length} permissions assigned`);
                }

                role.permissions = permissionIds;
                await role.save();
            } else {
                console.log(`   ⚠️ Role "${roleName}" not found, skipping...`);
            }
        }

        console.log('\n✅ Permission initialization completed successfully!');
        console.log(`   Total permissions created: ${insertedPermissions.length}`);
        console.log(`   Modules: ${Object.keys(permissionModules).length}`);

        process.exit(0);
    } catch (error) {
        console.error('Error initializing permissions:', error);
        process.exit(1);
    }
}

// Run the initialization
initializePermissions();