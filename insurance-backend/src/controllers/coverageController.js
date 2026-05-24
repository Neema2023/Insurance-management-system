// src/controllers/coverageController.js
const Enrollment = require('../models/Enrollment');

// Validate token
exports.validateToken = async(req, res) => {
    try {
        const { token } = req.query;
        const enrollment = await Enrollment.findOne({ enrollmentToken: token });

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Invalid or expired link' });
        }

        return res.json({ success: true, enrollment });
    } catch (error) {
        console.error('Error validating token:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};


// Submit coverage selection
exports.submitCoverage = async(req, res) => {
    try {
        const { plan, amount } = req.body;
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Enrollment not found' });
        }

        // Save coverage
        enrollment.coverage = {
            plan,
            amount,
            submittedAt: new Date()
        };

        // 🔥 IMPORTANT FIX: Move to awaiting_finance
        enrollment.status = 'awaiting_finance';

        await enrollment.save();

        return res.json({
            success: true,
            message: 'Coverage submitted. Waiting for Finance approval.',
            enrollment
        });

    } catch (error) {
        console.error('Error submitting coverage:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};