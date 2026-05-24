const Policy = require('../models/Policy');
const Enrollment = require('../models/Enrollment');

// 🟢 Create a new policy
const createPolicy = async(req, res) => {
    try {
        const {
            type,
            title,
            description,
            coverageAmount,
            premium,
            startDate,
            endDate,
            documentUrl,
            employeeId,
            enrollmentId
        } = req.body;

        // Check required fields
        if (!type || !title || !description || !coverageAmount || !premium || !startDate || !endDate) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        // Create policy
        const policy = await Policy.create({
            type,
            title,
            description,
            coverageAmount,
            premium,
            startDate,
            endDate,
            documentUrl,
            employeeId: employeeId || null,
            enrollmentId: enrollmentId || null,
            status: 'Pending'
        });

        // Assign policy to enrollment if enrollmentId provided
        if (enrollmentId) {
            const enrollment = await Enrollment.findById(enrollmentId);
            if (enrollment) {
                enrollment.policyId = policy._id;
                await enrollment.save();
            }
        }

        return res.status(201).json({
            success: true,
            message: 'Policy created successfully',
            policy
        });

    } catch (error) {
        console.error('Error creating policy:', error.message);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// 🟢 Send policy to provider
const sendPolicyToProvider = async(req, res) => {
    try {
        const { enrollmentId } = req.params;

        const enrollment = await Enrollment.findById(enrollmentId);
        if (!enrollment) return res.status(404).json({ success: false, message: 'Enrollment not found' });

        if (!enrollment.policyId) return res.status(404).json({ success: false, message: 'No policy assigned to this enrollment' });

        const policy = await Policy.findById(enrollment.policyId);
        if (!policy) return res.status(404).json({ success: false, message: 'Policy not found' });

        if (!enrollment.status || enrollment.status !== 'finance_approved') {
            return res.status(400).json({ success: false, message: 'Enrollment not yet approved by Finance' });
        }

        // Mark as sent to provider
        policy.providerConfirmed = true;
        policy.status = 'Active';
        await policy.save();

        return res.json({
            success: true,
            message: 'Policy sent to provider successfully',
            policy
        });

    } catch (error) {
        console.error('Error sending policy to provider:', error.message);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = { createPolicy, sendPolicyToProvider };