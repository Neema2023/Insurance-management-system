const { nanoid } = require('nanoid');
const Enrollment = require('../models/Enrollment');
const Policy = require('../models/Policy');
const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Helper function to send email
const sendEmail = async(to, subject, htmlContent) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@insurance.com',
            to: to,
            subject: subject,
            html: htmlContent
        };
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.messageId);
        return true;
    } catch (error) {
        console.error('Email error:', error);
        return false;
    }
};

// Send enrollment invitation email with link
const sendEnrollmentInvitation = async(email, firstName, lastName, enrollmentLink, expiresAt) => {
    const subject = 'Insurance Enrollment Invitation';
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <div style="text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 10px 10px 0 0; color: white;">
                <h2 style="margin: 0;">Insurance Enrollment Invitation</h2>
            </div>
            <div style="padding: 20px;">
                <p>Dear <strong>${firstName} ${lastName}</strong>,</p>
                <p>You have been invited to enroll in our insurance program. Please click the button below to complete your enrollment:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${enrollmentLink}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Complete Enrollment</a>
                </div>
                <p><strong>Important:</strong> This link will expire on ${new Date(expiresAt).toLocaleDateString()} at ${new Date(expiresAt).toLocaleTimeString()}.</p>
                <p>If you did not request this, please ignore this email.</p>
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;">
                <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply to this email.</p>
            </div>
        </div>
    `;
    return await sendEmail(email, subject, html);
};

// Send coverage confirmation email with insurance type
const sendCoverageConfirmation = async(email, firstName, lastName, insuranceType, planType, coverageAmount) => {
    const insuranceNames = {
        'HEALTH': 'Health Insurance',
        'LIFE': 'Life Insurance',
        'AUTO': 'Auto Insurance',
        'HOME': 'Home Insurance',
        'TRAVEL': 'Travel Insurance',
        'BUSINESS': 'Business Insurance'
    };
    const insuranceDisplayName = insuranceNames[insuranceType] || 'Health Insurance';

    const subject = 'Insurance Coverage Submitted';
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <div style="text-align: center; background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 20px; border-radius: 10px 10px 0 0; color: white;">
                <h2 style="margin: 0;">Coverage Submitted Successfully!</h2>
            </div>
            <div style="padding: 20px;">
                <p>Dear <strong>${firstName} ${lastName}</strong>,</p>
                <p>Your insurance coverage has been successfully submitted and is pending finance approval.</p>
                <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">Coverage Details:</h3>
                    <p><strong>Insurance Type:</strong> ${insuranceDisplayName}</p>
                    <p><strong>Plan Type:</strong> ${planType.charAt(0).toUpperCase() + planType.slice(1)}</p>
                    <p><strong>Coverage Amount:</strong> $${coverageAmount.toLocaleString()}</p>
                </div>
                <p>You will receive another notification once your enrollment is approved.</p>
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;">
                <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply to this email.</p>
            </div>
        </div>
    `;
    return await sendEmail(email, subject, html);
};

// Send approval notification email with insurance type
const sendApprovalNotification = async(email, firstName, lastName, insuranceType, planType, coverageAmount, policyNumber) => {
    const insuranceNames = {
        'HEALTH': 'Health Insurance',
        'LIFE': 'Life Insurance',
        'AUTO': 'Auto Insurance',
        'HOME': 'Home Insurance',
        'TRAVEL': 'Travel Insurance',
        'BUSINESS': 'Business Insurance'
    };
    const insuranceDisplayName = insuranceNames[insuranceType] || 'Health Insurance';

    const subject = 'Insurance Enrollment Approved!';
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <div style="text-align: center; background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 20px; border-radius: 10px 10px 0 0; color: white;">
                <h2 style="margin: 0;">Congratulations! 🎉</h2>
                <p style="margin: 5px 0 0 0;">Your Insurance Policy is Approved!</p>
            </div>
            <div style="padding: 20px;">
                <p>Dear <strong>${firstName} ${lastName}</strong>,</p>
                <p>Great news! Your insurance enrollment has been approved by the finance department.</p>
                <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">Policy Details:</h3>
                    <p><strong>Policy Number:</strong> ${policyNumber}</p>
                    <p><strong>Insurance Type:</strong> ${insuranceDisplayName}</p>
                    <p><strong>Plan Type:</strong> ${planType.charAt(0).toUpperCase() + planType.slice(1)}</p>
                    <p><strong>Coverage Amount:</strong> $${coverageAmount.toLocaleString()}</p>
                </div>
                <p>Your policy is now active. You can view your policy details in your dashboard.</p>
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;">
                <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply to this email.</p>
            </div>
        </div>
    `;
    return await sendEmail(email, subject, html);
};

/**
 * STEP 1: Initiate Enrollment (Protected - HR/Admin only)
 */
const initiateEnrollment = async(req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            hireDate
        } = req.body;

        if (!firstName || !lastName || !email) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        const enrollmentToken = nanoid(16);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        const enrollment = await Enrollment.create({
            firstName: firstName,
            lastName: lastName,
            email: email,
            phone: phone || 'N/A',
            hireDate: hireDate ? new Date(hireDate) : new Date(),
            employeeData: {
                firstName: firstName,
                lastName: lastName,
                email: email,
                phone: phone || 'N/A',
                hireDate: hireDate ? new Date(hireDate) : new Date()
            },
            enrollmentToken: enrollmentToken,
            status: 'pending_completion',
            expiresAt: expiresAt
        });

        const enrollmentLink = `${process.env.CLIENT_URL || 'http://localhost:3000'}/enrollment/complete?token=${enrollmentToken}`;

        await sendEnrollmentInvitation(email, firstName, lastName, enrollmentLink, expiresAt);

        console.log('✅ Enrollment initiated for:', firstName, lastName, email);

        return res.status(201).json({
            success: true,
            message: 'Enrollment initiated successfully. Email sent to employee.',
            enrollment: {
                _id: enrollment._id,
                enrollmentToken: enrollment.enrollmentToken,
                enrollmentLink: enrollmentLink,
                status: enrollment.status,
                expiresAt: enrollment.expiresAt,
                employeeName: firstName + ' ' + lastName,
                employeeEmail: email
            }
        });

    } catch (error) {
        console.error('Initiate enrollment error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error initiating enrollment',
            error: error.message
        });
    }
};

/**
 * STEP 2: Validate Enrollment Token (PUBLIC - no auth required)
 */
const validateEnrollmentToken = async(req, res) => {
    try {
        const token = (req.query.token || '').trim();

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Missing token'
            });
        }

        const enrollment = await Enrollment.findOne({ enrollmentToken: token });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Invalid token or enrollment not found'
            });
        }

        if (new Date() > enrollment.expiresAt) {
            return res.status(400).json({
                success: false,
                message: 'Token has expired. Please contact HR for a new enrollment link.'
            });
        }

        var firstName = enrollment.firstName;
        var lastName = enrollment.lastName;
        var email = enrollment.email;

        if ((!firstName || firstName === 'Unknown') && enrollment.employeeData) {
            firstName = enrollment.employeeData.firstName;
            lastName = enrollment.employeeData.lastName;
            email = enrollment.employeeData.email;
        }

        return res.json({
            success: true,
            message: 'Token is valid',
            enrollment: {
                _id: enrollment._id,
                employeeData: {
                    firstName: firstName || 'Unknown',
                    lastName: lastName || 'Employee',
                    email: email || 'unknown@example.com'
                },
                status: enrollment.status,
                expiresAt: enrollment.expiresAt
            }
        });

    } catch (error) {
        console.error('Validate token error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error validating token',
            error: error.message
        });
    }
};

/**
 * STEP 3: Submit Coverage (PUBLIC - uses token for verification)
 * ✅ FIXED: Now sets status to 'awaiting_finance' instead of 'coverage_selected'
 */
const submitCoverage = async(req, res) => {
    try {
        const {
            enrollmentId,
            enrollmentToken,
            coverageType,
            coverageAmount,
            insuranceType
        } = req.body;

        console.log('📋 Received coverage submission:', {
            enrollmentId,
            coverageType,
            coverageAmount,
            insuranceType
        });

        if (!enrollmentId || !enrollmentToken || !coverageType || !coverageAmount) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        if (!insuranceType) {
            return res.status(400).json({
                success: false,
                message: 'Insurance type is required. Please select an insurance type.'
            });
        }

        const enrollment = await Enrollment.findById(enrollmentId);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        if (enrollment.enrollmentToken !== enrollmentToken) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }

        if (new Date() > enrollment.expiresAt) {
            return res.status(400).json({
                success: false,
                message: 'Token has expired'
            });
        }

        // Ensure employee data is properly set
        if ((!enrollment.firstName || enrollment.firstName === 'Unknown') && enrollment.employeeData) {
            enrollment.firstName = enrollment.employeeData.firstName;
            enrollment.lastName = enrollment.employeeData.lastName;
            enrollment.email = enrollment.employeeData.email;
        }

        const selectedInsuranceType = insuranceType || 'HEALTH';
        const selectedPlanType = coverageType || 'standard';

        // Save coverage details
        enrollment.coverage = {
            plan: selectedPlanType,
            amount: coverageAmount,
            type: selectedInsuranceType,
            submittedAt: new Date()
        };

        // ✅ CRITICAL FIX: Set status to 'awaiting_finance' (not 'coverage_selected')
        enrollment.status = 'awaiting_finance';
        enrollment.insuranceType = selectedInsuranceType;

        await enrollment.save();

        console.log('✅ Coverage submitted for:', enrollment.firstName);
        console.log('📋 Insurance Type SAVED:', selectedInsuranceType);
        console.log('📋 Plan Type SAVED:', selectedPlanType);
        console.log('💰 Coverage Amount SAVED:', coverageAmount);
        console.log('📋 Enrollment Status:', enrollment.status); // Should be 'awaiting_finance'

        // Send confirmation email
        await sendCoverageConfirmation(
            enrollment.email,
            enrollment.firstName,
            enrollment.lastName,
            selectedInsuranceType,
            selectedPlanType,
            coverageAmount
        );

        return res.json({
            success: true,
            message: 'Coverage submitted successfully. Your enrollment is pending finance approval.',
            enrollment: {
                _id: enrollment._id,
                status: enrollment.status,
                coverage: enrollment.coverage,
                insuranceType: enrollment.insuranceType,
                employeeName: (enrollment.firstName || 'Unknown') + ' ' + (enrollment.lastName || 'Employee')
            }
        });

    } catch (error) {
        console.error('Submit coverage error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error submitting coverage',
            error: error.message
        });
    }
};

/**
 * STEP 4: Send to Provider (Protected - Finance/Admin only)
 */
const sendToProvider = async(req, res) => {
    try {
        const { enrollmentId } = req.body;

        if (!enrollmentId) {
            return res.status(400).json({
                success: false,
                message: 'Missing enrollmentId'
            });
        }

        const enrollment = await Enrollment.findById(enrollmentId);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        if (!enrollment.coverage) {
            return res.status(400).json({
                success: false,
                message: 'Coverage not submitted yet'
            });
        }

        var policy = enrollment.policy;
        if (!policy) {
            const Policy = require('../models/Policy');
            const insuranceRates = {
                'HEALTH': 0.002,
                'LIFE': 0.0015,
                'AUTO': 0.0025,
                'HOME': 0.0018,
                'TRAVEL': 0.0012,
                'BUSINESS': 0.003
            };
            const rate = insuranceRates[enrollment.insuranceType] || 0.002;
            var premiumAmount = Math.round(enrollment.coverage.amount * rate);

            const prefixes = {
                'HEALTH': 'HLT',
                'LIFE': 'LIF',
                'AUTO': 'AUT',
                'HOME': 'HOM',
                'TRAVEL': 'TRV',
                'BUSINESS': 'BIZ'
            };
            const prefix = prefixes[enrollment.insuranceType] || 'POL';

            policy = await Policy.create({
                policyNumber: prefix + '-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
                enrollmentId: enrollment._id,
                type: enrollment.insuranceType || 'HEALTH',
                title: (enrollment.insuranceType || 'HEALTH') + ' Insurance Policy',
                coverageAmount: enrollment.coverage.amount,
                premium: premiumAmount,
                annualPremium: premiumAmount * 12,
                startDate: new Date(),
                endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
                status: 'active',
                financeApproval: true,
                planType: enrollment.coverage.plan || 'standard',
                benefits: []
            });

            enrollment.policy = policy._id;
            await enrollment.save();
        }

        enrollment.status = 'active';
        await enrollment.save();

        await sendApprovalNotification(
            enrollment.email,
            enrollment.firstName,
            enrollment.lastName,
            enrollment.insuranceType || 'HEALTH',
            enrollment.coverage.plan,
            enrollment.coverage.amount,
            policy.policyNumber
        );

        console.log('✅ Policy activated for:', enrollment.firstName);

        return res.status(200).json({
            success: true,
            message: 'Policy activated successfully. Email sent to employee.',
            policyId: policy._id
        });

    } catch (error) {
        console.error('Send to provider error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error processing policy',
            error: error.message
        });
    }
};

module.exports = {
    initiateEnrollment: initiateEnrollment,
    validateEnrollmentToken: validateEnrollmentToken,
    submitCoverage: submitCoverage,
    sendToProvider: sendToProvider
};