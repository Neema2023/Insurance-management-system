const { nanoid } = require('nanoid');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// ------------------- EXISTING CODE (untouched) -------------------

exports.initiateEnrollment = async(req, res) => {
    try {
        const { employeeId, nationalId, firstName, lastName, email, phone, department, position, hireDate, salary } = req.body;

        if (!employeeId || !nationalId || !firstName || !lastName || !email) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const enrollmentToken = nanoid(16);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        const enrollment = await Enrollment.create({
            employeeData: { employeeId, nationalId, firstName, lastName, email, phone, department, position, hireDate, salary },
            enrollmentToken,
            expiresAt
        });

        return res.status(201).json({
            success: true,
            message: 'Enrollment initiated successfully',
            enrollment: {
                _id: enrollment._id,
                enrollmentToken: enrollment.enrollmentToken,
                status: enrollment.status,
                expiresAt: enrollment.expiresAt
            }
        });
    } catch (error) {
        console.error('Error initiating enrollment:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error initiating enrollment',
            error: error.message
        });
    }
};

exports.getPendingEnrollments = async(req, res) => {
    try {
        const enrollments = await Enrollment.find({ status: 'pending_completion' }).sort({ createdAt: -1 });
        return res.json({ success: true, enrollments });
    } catch (error) {
        console.error('Error fetching pending enrollments:', error);
        return res.status(500).json({ success: false, message: 'Failed to load pending enrollments', error: error.message });
    }
};

exports.getEnrollmentStats = async(req, res) => {
    try {
        const pendingEnrollments = await Enrollment.countDocuments({ status: 'pending_completion' });
        const completedThisWeek = await Enrollment.countDocuments({
            status: { $ne: 'pending_completion' },
            createdAt: { $gte: new Date(new Date() - 7 * 24 * 60 * 60 * 1000) }
        });
        const totalEmployees = await Enrollment.countDocuments();
        const premiumEnrollments = await Enrollment.countDocuments({ 'employeeData.salary': { $gte: 800000 } });

        return res.json({
            success: true,
            stats: {
                pendingEnrollments,
                completedThisWeek,
                totalEmployees,
                premiumEnrollments
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return res.status(500).json({ success: false, message: 'Failed to load stats', error: error.message });
    }
};

// ------------------- ADDED: HR PROFILE ENDPOINTS -------------------

// GET HR PROFILE
exports.getHRProfile = async(req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        res.json({ success: true, data: user });
    } catch (err) {
        console.error("HR Profile Error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// UPDATE HR PROFILE
exports.updateHRProfile = async(req, res) => {
    try {
        const updated = await User.findByIdAndUpdate(
            req.user._id, { $set: req.body }, { new: true }
        ).select('-password');

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error("Update profile error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// UPDATE AVATAR
exports.updateAvatar = async(req, res) => {
    try {
        const updated = await User.findByIdAndUpdate(
            req.user._id, { avatar: req.body.avatar }, { new: true }
        ).select('-password');

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error("Avatar update error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// CHANGE PASSWORD
exports.changePassword = async(req, res) => {
    try {
        const user = await User.findById(req.user._id);

        const valid = await user.comparePassword(req.body.currentPassword);
        if (!valid) {
            return res.status(400).json({ success: false, message: "Current password incorrect" });
        }

        user.password = req.body.newPassword;
        await user.save();

        res.json({ success: true, message: "Password updated" });
    } catch (err) {
        console.error("Password change error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// TOGGLE TWO FACTOR
exports.toggleTwoFactor = async(req, res) => {
    try {
        const user = await User.findById(req.user._id);

        user.twoFactorEnabled = !user.twoFactorEnabled;
        await user.save();

        res.json({ success: true, twoFactorEnabled: user.twoFactorEnabled });
    } catch (err) {
        console.error("2FA toggle error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};