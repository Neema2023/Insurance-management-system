const Enrollment = require('../models/Enrollment');
const TemporaryEnrollment = require('../models/TemporaryEnrollment');
const Employee = require('../models/Employee');
const crypto = require('crypto');

// @desc    Initiate enrollment for new employee
// @route   POST /api/hr/enrollments/initiate
// @access  Private/HR
exports.initiateEnrollment = async(req, res) => {
    try {
        const {
            employeeId,
            firstName,
            lastName,
            email,
            hireDate,
            phone,
            enrollmentType // 'employee', 'asset', 'family'
        } = req.body;

        // Check if employee already exists
        const existingEmployee = await Employee.findOne({
            $or: [
                { employeeId },
                { email }
            ]
        });

        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: 'Employee already exists in the system'
            });
        }

        // Create temporary enrollment record
        const temporaryEnrollment = new TemporaryEnrollment({
            employeeData: {
                employeeId,
                firstName,
                lastName,
                email,
                hireDate: hireDate ? new Date(hireDate) : null,
                phone
            },
            enrollmentType,
            initiatedBy: req.user._id,
            status: 'pending_completion',
            enrollmentToken: crypto.randomBytes(32).toString('hex'),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });

        await temporaryEnrollment.save();

        // Send enrollment invitation email
        await sendEnrollmentInvitation(
            email,
            firstName,
            temporaryEnrollment.enrollmentToken
        );

        res.status(201).json({
            success: true,
            message: 'Enrollment initiated successfully. Employee has been notified to complete their enrollment.',
            enrollmentId: temporaryEnrollment._id,
            enrollmentToken: temporaryEnrollment.enrollmentToken
        });

    } catch (error) {
        console.error('Error initiating enrollment:', error);
        res.status(500).json({
            success: false,
            message: 'Server error initiating enrollment'
        });
    }
};

// @desc    Get pending enrollments
// @route   GET /api/hr/enrollments/pending
// @access  Private/HR
exports.getPendingEnrollments = async(req, res) => {
    try {
        const pendingEnrollments = await TemporaryEnrollment.find({
                status: 'pending_completion'
            })
            .populate('initiatedBy', 'fullName email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            enrollments: pendingEnrollments,
            total: pendingEnrollments.length
        });
    } catch (error) {
        console.error('Error fetching pending enrollments:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching pending enrollments'
        });
    }
};

// @desc    HR Unenroll employee
// @route   POST /api/hr/enrollments/:id/unenroll
// @access  Private/HR
exports.unenrollEmployee = async(req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        enrollment.status = 'cancelled';
        enrollment.unenrolledBy = req.user._id;
        enrollment.unenrolledAt = new Date();

        if (req.body.reason) {
            enrollment.unenrollReason = req.body.reason;
        }

        await enrollment.save();

        res.json({
            success: true,
            message: 'Employee successfully unenrolled',
            enrollment
        });

    } catch (error) {
        console.error('Error unenrolling employee:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during unenrollment'
        });
    }
};

// @desc    Send reminder for pending enrollment
// @route   POST /api/hr/enrollments/:id/remind
// @access  Private/HR
exports.sendReminder = async(req, res) => {
    try {
        const enrollment = await TemporaryEnrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        await sendEnrollmentInvitation(
            enrollment.employeeData.email,
            enrollment.employeeData.firstName,
            enrollment.enrollmentToken,
            true
        );

        enrollment.remindersSent = (enrollment.remindersSent || 0) + 1;
        enrollment.lastReminderSent = new Date();
        await enrollment.save();

        res.json({
            success: true,
            message: 'Reminder sent successfully'
        });
    } catch (error) {
        console.error('Error sending reminder:', error);
        res.status(500).json({
            success: false,
            message: 'Server error sending reminder'
        });
    }
};

// Helper function to send enrollment invitation email
const sendEnrollmentInvitation = async(email, firstName, token, isReminder = false) => {
    const enrollmentUrl = `${process.env.FRONTEND_URL}/enrollment/complete?token=${token}`;

    console.log('Enrollment email would be sent:', {
        to: email,
        subject: isReminder ?
            'Reminder: Complete Your Insurance Enrollment' :
            'Welcome! Complete Your Insurance Enrollment',
        url: enrollmentUrl
    });

    return true;
};