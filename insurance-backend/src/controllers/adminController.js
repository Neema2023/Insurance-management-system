const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const bcrypt = require('bcryptjs');

// ===== Users =====
const getUsers = async(req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json({ success: true, message: 'Users fetched successfully', users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Error fetching users', error: error.message });
    }
};

const createUser = async(req, res) => {
    try {
        const { fullName, email, password, role, isActive, department } = req.body;
        if (!fullName || !email || !password) return res.status(400).json({ success: false, message: 'Please provide name, email and password' });
        if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });

        const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingUser) return res.status(400).json({ success: false, message: 'An account with this email already exists!' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: role || 'employee',
            isActive: isActive !== undefined ? isActive : true,
            department: department || ''
        });

        const userResponse = newUser.toObject();
        delete userResponse.password;

        res.status(201).json({ success: true, message: 'User created successfully', user: userResponse });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ success: false, message: 'Error creating user', error: error.message });
    }
};

const updateUser = async(req, res) => {
    try {
        const { fullName, email, role, isActive, department } = req.body;
        const userId = req.params.id;

        const updateData = {};
        if (fullName) updateData.fullName = fullName.trim();
        if (email) updateData.email = email.toLowerCase().trim();
        if (role) updateData.role = role;
        if (isActive !== undefined) updateData.isActive = isActive;
        if (department !== undefined) updateData.department = department;

        const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true }).select('-password');
        if (!updatedUser) return res.status(404).json({ success: false, message: 'User not found' });

        res.status(200).json({ success: true, message: 'User updated successfully', user: updatedUser });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ success: false, message: 'Error updating user', error: error.message });
    }
};

const deleteUser = async(req, res) => {
    try {
        const userId = req.params.id;
        const deletedUser = await User.findByIdAndDelete(userId);
        if (!deletedUser) return res.status(404).json({ success: false, message: 'User not found' });
        res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Error deleting user', error: error.message });
    }
};

const toggleUserStatus = async(req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        user.isActive = !user.isActive;
        user.lastLogin = new Date();
        await user.save();

        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, user: userResponse });
    } catch (error) {
        console.error('Toggle user status error:', error);
        res.status(500).json({ success: false, message: 'Error updating user status', error: error.message });
    }
};

//  Dashboard Stats 
const getDashboardStats = async(req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ isActive: true });
        const adminUsers = await User.countDocuments({ role: 'admin' });
        const inactiveUsers = totalUsers - activeUsers;

        res.status(200).json({
            success: true,
            message: 'Dashboard stats fetched successfully',
            stats: { totalUsers, activeUsers, adminUsers, inactiveUsers }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Error fetching dashboard stats', error: error.message });
    }
};


//  Recent Activities
const getRecentActivities = async(req, res) => {
    try {
        const activities = await ActivityLog.find().sort({ timestamp: -1 }).limit(50);
        res.status(200).json({ success: true, message: 'Recent activities fetched successfully', activities });
    } catch (error) {
        console.error('Get recent activities error:', error);
        res.status(500).json({ success: false, message: 'Error fetching recent activities', error: error.message });
    }
};

module.exports = {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    getDashboardStats,
    // getPendingTasks,  // REMOVED - this function doesn't exist
    getRecentActivities
};