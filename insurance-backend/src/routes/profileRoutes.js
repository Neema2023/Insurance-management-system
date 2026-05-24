// routes/profileRoutes.js - CREATE THIS NEW FILE
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// @route   GET /api/admin/profile
// @desc    Get admin profile
// @access  Private
router.get('/admin/profile', auth.protect, async(req, res) => {
    try {
        console.log('🔍 Fetching profile for user:', req.user.id);

        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const profileData = {
            fullName: user.fullName,
            email: user.email,
            phone: user.phone || '',
            department: user.department || '',
            bio: user.bio || '',
            role: user.role,
            employeeId: user.employeeId || '',
            position: user.position || '',
            joinDate: user.joinDate || '',
            address: user.address || '',
            city: user.city || '',
            state: user.state || '',
            zipCode: user.zipCode || '',
            country: user.country || '',
            avatar: user.avatar || '',
            twoFactorEnabled: user.twoFactorEnabled || false,
            social: user.social || {
                linkedin: '',
                twitter: '',
                github: '',
                website: ''
            },
            preferences: user.preferences || {
                emailNotifications: true,
                darkMode: false,
                weeklyReports: true,
                autoSave: true
            },
            lastLogin: user.lastLogin,
            createdAt: user.createdAt,
            lastPasswordChange: user.lastPasswordChange || user.createdAt
        };

        console.log('✅ Profile data fetched successfully');
        res.json({
            success: true,
            data: profileData
        });
    } catch (error) {
        console.error('❌ Error fetching profile:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/admin/profile
// @desc    Update admin profile
// @access  Private
router.put('/admin/profile', auth.protect, async(req, res) => {
    try {
        console.log('🔄 Updating profile for user:', req.user.id);

        const {
            fullName,
            email,
            phone,
            department,
            bio,
            employeeId,
            position,
            joinDate,
            address,
            city,
            state,
            zipCode,
            country,
            social,
            preferences
        } = req.body;

        // Check if user exists
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update user fields
        const updateFields = {
            fullName: fullName || user.fullName,
            email: email || user.email,
            phone: phone || user.phone,
            department: department || user.department,
            bio: bio || user.bio,
            employeeId: employeeId || user.employeeId,
            position: position || user.position,
            joinDate: joinDate || user.joinDate,
            address: address || user.address,
            city: city || user.city,
            state: state || user.state,
            zipCode: zipCode || user.zipCode,
            country: country || user.country,
            social: social || user.social,
            preferences: preferences || user.preferences
        };

        // Check if email is being changed and if it's already taken
        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already exists'
                });
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id, { $set: updateFields }, { new: true }
        ).select('-password');

        console.log('✅ Profile updated successfully');
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedUser
        });
    } catch (error) {
        console.error('❌ Error updating profile:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/admin/avatar
// @desc    Update admin avatar
// @access  Private
router.put('/admin/avatar', auth.protect, async(req, res) => {
    try {
        console.log('🖼️ Updating avatar for user:', req.user.id);

        const { avatar } = req.body;

        if (!avatar) {
            return res.status(400).json({
                success: false,
                message: 'Avatar data is required'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id, { $set: { avatar } }, { new: true }
        ).select('-password');

        console.log('✅ Avatar updated successfully');
        res.json({
            success: true,
            message: 'Avatar updated successfully',
            data: {
                avatarUrl: user.avatar
            }
        });
    } catch (error) {
        console.error('❌ Error updating avatar:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   DELETE /api/admin/avatar
// @desc    Remove admin avatar
// @access  Private
router.delete('/admin/avatar', auth.protect, async(req, res) => {
    try {
        console.log('🗑️ Removing avatar for user:', req.user.id);

        const user = await User.findByIdAndUpdate(
            req.user.id, { $set: { avatar: '' } }, { new: true }
        ).select('-password');

        console.log('✅ Avatar removed successfully');
        res.json({
            success: true,
            message: 'Avatar removed successfully',
            data: {
                avatarUrl: user.avatar
            }
        });
    } catch (error) {
        console.error('❌ Error removing avatar:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/admin/change-password
// @desc    Change admin password
// @access  Private
router.put('/admin/change-password', auth.protect, async(req, res) => {
    try {
        console.log('🔒 Changing password for user:', req.user.id);

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check current password
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        user.password = newPassword;
        user.lastPasswordChange = new Date();
        await user.save();

        console.log('✅ Password changed successfully');
        res.json({
            success: true,
            message: 'Password updated successfully'
        });
    } catch (error) {
        console.error('❌ Error changing password:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/admin/toggle-two-factor
// @desc    Toggle two-factor authentication
// @access  Private
router.put('/admin/toggle-two-factor', auth.protect, async(req, res) => {
    try {
        console.log('🔐 Toggling 2FA for user:', req.user.id);

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.twoFactorEnabled = !user.twoFactorEnabled;
        await user.save();

        console.log(`✅ 2FA ${user.twoFactorEnabled ? 'enabled' : 'disabled'}`);
        res.json({
            success: true,
            message: `Two-factor authentication ${user.twoFactorEnabled ? 'enabled' : 'disabled'}`,
            twoFactorEnabled: user.twoFactorEnabled
        });
    } catch (error) {
        console.error('❌ Error toggling two-factor authentication:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Test route
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Profile routes are working! ✅'
    });
});

module.exports = router;