// controllers/policyTypeController.js
const Policy = require('../models/Policy');

// GET all distinct policy types
exports.getPolicyTypes = async(req, res) => {
    try {
        const types = await Policy.distinct("type"); // fetch all unique types

        return res.json({
            success: true,
            count: types.length,
            policyTypes: types
        });
    } catch (error) {
        console.error("Error fetching policy types:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};