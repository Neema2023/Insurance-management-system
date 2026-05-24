// controllers/authController.js
const ActiveSession = require('../models/ActiveSession');

exports.logoutUser = async(req, res) => {
    try {
        const userId = req.user._id;
        await ActiveSession.deleteOne({ userId });
        res.json({ message: 'Logged out and session removed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};