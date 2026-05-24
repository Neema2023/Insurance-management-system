const ProviderProfile = require('../models/ProviderProfile');
const User = require('../models/User');
const Policy = require('../models/Policy');
const Claim = require('../models/Claim');
const Document = require('../models/Document');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// @desc    Get provider profile
// @route   GET /api/provider/profile
// @access  Private
exports.getProfile = async(req, res) => {
    try {
        console.log('🔍 Fetching profile for user:', req.user._id);
        console.log('User role:', req.user.role);

        let profile = await ProviderProfile.findOne({ user: req.user._id });

        if (!profile) {
            console.log('⚠️ No profile found, creating default profile...');

            // Create default profile if it doesn't exist
            const nameParts = req.user.name ? req.user.name.split(' ') : ['', ''];

            profile = new ProviderProfile({
                user: req.user._id,
                firstName: nameParts[0] || '',
                lastName: nameParts[1] || '',
                providerId: `PROV-${Date.now().toString().slice(-6)}`,
                joinDate: req.user.createdAt || new Date()
            });

            console.log('📝 Creating profile with:', {
                firstName: profile.firstName,
                lastName: profile.lastName,
                providerId: profile.providerId
            });

            await profile.save();
            console.log('✅ Default profile created');
        }

        // Update stats
        console.log('📊 Updating stats...');
        await updateProviderStats(profile._id);

        // Get fresh profile with updated stats
        profile = await ProviderProfile.findOne({ user: req.user._id })
            .populate('user', 'name email role');

        console.log('✅ Profile fetched successfully');

        res.json({
            success: true,
            profile
        });
    } catch (error) {
        console.error('❌ Error fetching profile:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message,
            stack: error.stack
        });
    }
};

// @desc    Update provider profile
// @route   PUT /api/provider/profile
// @access  Private
exports.updateProfile = async(req, res) => {
    try {
        console.log('🔍 Updating profile for user:', req.user._id);
        console.log('Update data:', req.body);

        const {
            firstName,
            lastName,
            phone,
            providerType,
            licenseNumber,
            taxId,
            yearsOfExperience,
            specialties,
            businessName,
            businessAddress,
            alternateEmail,
            alternatePhone,
            website
        } = req.body;

        let profile = await ProviderProfile.findOne({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        // Update fields
        if (firstName !== undefined) profile.firstName = firstName;
        if (lastName !== undefined) profile.lastName = lastName;
        if (phone !== undefined) profile.phone = phone;
        if (providerType !== undefined) profile.providerType = providerType;
        if (licenseNumber !== undefined) profile.licenseNumber = licenseNumber;
        if (taxId !== undefined) profile.taxId = taxId;
        if (yearsOfExperience !== undefined) profile.yearsOfExperience = yearsOfExperience;
        if (specialties !== undefined) profile.specialties = specialties;
        if (businessName !== undefined) profile.businessName = businessName;
        if (businessAddress !== undefined) profile.businessAddress = businessAddress;
        if (alternateEmail !== undefined) profile.alternateEmail = alternateEmail;
        if (alternatePhone !== undefined) profile.alternatePhone = alternatePhone;
        if (website !== undefined) profile.website = website;

        profile.updatedAt = new Date();
        await profile.save();

        // Update user's name in User collection
        if (firstName || lastName) {
            await User.findByIdAndUpdate(req.user._id, {
                name: `${profile.firstName} ${profile.lastName}`.trim()
            });
        }

        // Populate user data
        await profile.populate('user', 'name email role');

        console.log('✅ Profile updated successfully');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            profile
        });
    } catch (error) {
        console.error('❌ Error updating profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile',
            error: error.message
        });
    }
};

// @desc    Upload avatar
// @route   POST /api/provider/profile/avatar
// @access  Private
exports.uploadAvatar = async(req, res) => {
    try {
        console.log('🔍 Uploading avatar for user:', req.user._id);

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        console.log('📁 File received:', req.file.filename);

        const profile = await ProviderProfile.findOne({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        // Delete old avatar if exists
        if (profile.avatar) {
            const oldAvatarPath = path.join(__dirname, '../..', profile.avatar);
            if (fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath);
                console.log('🗑️ Old avatar deleted');
            }
        }

        // Save new avatar path
        const avatarUrl = `/uploads/avatars/${req.file.filename}`;
        profile.avatar = avatarUrl;
        await profile.save();

        console.log('✅ Avatar uploaded successfully');

        res.json({
            success: true,
            message: 'Avatar uploaded successfully',
            avatarUrl
        });
    } catch (error) {
        console.error('❌ Error uploading avatar:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading avatar',
            error: error.message
        });
    }
};

// @desc    Change password
// @route   POST /api/provider/profile/change-password
// @access  Private
exports.changePassword = async(req, res) => {
    try {
        console.log('🔍 Changing password for user:', req.user._id);

        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user._id);

        // Verify current password
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        // Update last password change in profile
        await ProviderProfile.findOneAndUpdate({ user: req.user._id }, { lastPasswordChange: new Date() });

        console.log('✅ Password changed successfully');

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('❌ Error changing password:', error);
        res.status(500).json({
            success: false,
            message: 'Error changing password',
            error: error.message
        });
    }
};

// @desc    Toggle 2FA
// @route   POST /api/provider/profile/toggle-2fa
// @access  Private
exports.toggle2FA = async(req, res) => {
    try {
        console.log('🔍 Toggling 2FA for user:', req.user._id);

        const profile = await ProviderProfile.findOne({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        profile.twoFactorEnabled = !profile.twoFactorEnabled;
        await profile.save();

        console.log(`✅ 2FA ${profile.twoFactorEnabled ? 'enabled' : 'disabled'}`);

        res.json({
            success: true,
            message: `2FA ${profile.twoFactorEnabled ? 'enabled' : 'disabled'} successfully`,
            twoFactorEnabled: profile.twoFactorEnabled
        });
    } catch (error) {
        console.error('❌ Error toggling 2FA:', error);
        res.status(500).json({
            success: false,
            message: 'Error toggling 2FA',
            error: error.message
        });
    }
};

// @desc    Update preferences
// @route   PUT /api/provider/profile/preferences
// @access  Private
exports.updatePreferences = async(req, res) => {
    try {
        console.log('🔍 Updating preferences for user:', req.user._id);
        console.log('Preferences:', req.body);

        const { language, timezone, dateFormat, theme } = req.body;

        const profile = await ProviderProfile.findOne({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        if (language !== undefined) profile.preferences.language = language;
        if (timezone !== undefined) profile.preferences.timezone = timezone;
        if (dateFormat !== undefined) profile.preferences.dateFormat = dateFormat;
        if (theme !== undefined) profile.preferences.theme = theme;

        await profile.save();

        console.log('✅ Preferences updated successfully');

        res.json({
            success: true,
            message: 'Preferences updated successfully',
            preferences: profile.preferences
        });
    } catch (error) {
        console.error('❌ Error updating preferences:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating preferences',
            error: error.message
        });
    }
};

// @desc    Update notifications
// @route   PUT /api/provider/profile/notifications
// @access  Private
exports.updateNotifications = async(req, res) => {
    try {
        console.log('🔍 Updating notifications for user:', req.user._id);
        console.log('Notifications:', req.body);

        const { email, push } = req.body;

        const profile = await ProviderProfile.findOne({ user: req.user._id });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        if (email) {
            profile.notifications.email = {
                ...profile.notifications.email,
                ...email
            };
        }

        if (push) {
            profile.notifications.push = {
                ...profile.notifications.push,
                ...push
            };
        }

        await profile.save();

        console.log('✅ Notifications updated successfully');

        res.json({
            success: true,
            message: 'Notification settings updated successfully',
            notifications: profile.notifications
        });
    } catch (error) {
        console.error('❌ Error updating notifications:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating notifications',
            error: error.message
        });
    }
};

// Helper function to update provider stats
const updateProviderStats = async(profileId) => {
    try {
        const profile = await ProviderProfile.findById(profileId).populate('user');

        if (!profile || !profile.user) {
            console.log('⚠️ Profile or user not found for stats update');
            return;
        }

        console.log('📊 Updating stats for profile:', profileId);
        console.log('User ID:', profile.user._id);

        // Get counts from various collections
        const activePolicies = await Policy.countDocuments({
            providerId: profile.user._id,
            status: 'Active'
        });

        const totalClaims = await Claim.countDocuments({
            providerId: profile.user._id
        });

        const pendingClaims = await Claim.countDocuments({
            providerId: profile.user._id,
            status: 'Pending'
        });

        const totalDocuments = await Document.countDocuments({
            uploadedBy: profile.user._id
        });

        console.log('📊 Stats found:', {
            activePolicies,
            totalClaims,
            pendingClaims,
            totalDocuments
        });

        // Update stats
        profile.stats = {
            activePolicies: activePolicies || 0,
            totalClaims: totalClaims || 0,
            pendingClaims: pendingClaims || 0,
            totalDocuments: totalDocuments || 0,
            totalRevenue: profile.stats ? (profile.stats.totalRevenue || 0) : 0
        };

        await profile.save();
        console.log('✅ Stats updated successfully');
    } catch (error) {
        console.error('❌ Error updating provider stats:', error);
    }
};