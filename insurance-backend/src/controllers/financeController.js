const Enrollment = require('../models/Enrollment');
const Policy = require('../models/Policy');
const User = require('../models/User');
const axios = require('axios');

// Insurance Types Configuration
const INSURANCE_TYPES = {
    'HEALTH': {
        name: 'Health Insurance',
        prefix: 'HLT',
        description: 'Comprehensive health coverage including medical, dental, and vision',
        basePremiumRate: 0.02,
        coverageMultiplier: 1
    },
    'LIFE': {
        name: 'Life Insurance',
        prefix: 'LIF',
        description: 'Life protection for you and your family',
        basePremiumRate: 0.015,
        coverageMultiplier: 0.8
    },
    'AUTO': {
        name: 'Auto Insurance',
        prefix: 'AUT',
        description: 'Vehicle insurance covering accidents, theft, and damage',
        basePremiumRate: 0.025,
        coverageMultiplier: 0.6
    },
    'HOME': {
        name: 'Home Insurance',
        prefix: 'HOM',
        description: 'Property insurance for your home and belongings',
        basePremiumRate: 0.018,
        coverageMultiplier: 0.7
    },
    'TRAVEL': {
        name: 'Travel Insurance',
        prefix: 'TRV',
        description: 'Coverage for travel-related incidents and emergencies',
        basePremiumRate: 0.012,
        coverageMultiplier: 0.5
    },
    'BUSINESS': {
        name: 'Business Insurance',
        prefix: 'BIZ',
        description: 'Comprehensive coverage for your business operations',
        basePremiumRate: 0.03,
        coverageMultiplier: 1.2
    }
};

// Helper function to extract employee name from email
const extractNameFromEmail = function(email) {
    if (!email || email === 'unknown@example.com') return null;
    const emailName = email.split('@')[0];
    const nameParts = emailName.split(/[._-]/);
    if (nameParts.length > 0) {
        const firstName = nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1);
        let lastName = '';
        if (nameParts.length > 1) {
            lastName = nameParts.slice(1).join(' ').charAt(0).toUpperCase() + nameParts.slice(1).join(' ').slice(1);
        }
        return { firstName, lastName };
    }
    return null;
};

// Helper function to ensure employee data has all required fields
const ensureValidEmployeeData = function(employeeData, enrollment) {
    var firstName = 'Unknown';
    var lastName = 'Employee';
    var employeeId = 'N/A';
    var email = 'unknown@example.com';
    var phone = 'N/A';
    var hireDate = new Date();

    // First try to get from enrollment direct fields
    if (enrollment) {
        if (enrollment.firstName && enrollment.firstName !== 'Unknown') {
            firstName = enrollment.firstName;
            lastName = enrollment.lastName || 'Employee';
            email = enrollment.email || email;
            employeeId = enrollment.employeeId || employeeId;
            phone = enrollment.phone || phone;
        } else if (enrollment.employeeData) {
            firstName = enrollment.employeeData.firstName || firstName;
            lastName = enrollment.employeeData.lastName || lastName;
            email = enrollment.employeeData.email || email;
            employeeId = enrollment.employeeData.employeeId || employeeId;
            phone = enrollment.employeeData.phone || phone;
            hireDate = enrollment.employeeData.hireDate || hireDate;
        }

        // Try to extract name from email if still unknown
        if (firstName === 'Unknown' && email && email !== 'unknown@example.com') {
            const extractedName = extractNameFromEmail(email);
            if (extractedName) {
                firstName = extractedName.firstName;
                lastName = extractedName.lastName || lastName;
            }
        }
    }

    // Override with passed employeeData if provided
    if (employeeData) {
        if (employeeData.firstName && employeeData.firstName !== 'Unknown') {
            firstName = employeeData.firstName;
        }
        if (employeeData.lastName && employeeData.lastName !== 'Employee') {
            lastName = employeeData.lastName;
        }
        if (employeeData.email && employeeData.email !== 'unknown@example.com') {
            email = employeeData.email;
            if (firstName === 'Unknown') {
                const extractedName = extractNameFromEmail(email);
                if (extractedName) {
                    firstName = extractedName.firstName;
                    lastName = extractedName.lastName || lastName;
                }
            }
        }
        if (employeeData.employeeId && employeeData.employeeId !== 'N/A') {
            employeeId = employeeData.employeeId;
        }
        if (employeeData.phone) {
            phone = employeeData.phone;
        }
        if (employeeData.hireDate) {
            hireDate = employeeData.hireDate;
        }
    }

    return {
        firstName: firstName,
        lastName: lastName,
        employeeId: employeeId,
        email: email,
        phone: phone,
        hireDate: hireDate
    };
};

// Helper function to get benefits based on insurance type and plan
const getBenefitsForPlan = function(insuranceType, planType) {
    const benefitsMap = {
        HEALTH: {
            basic: [
                'Annual medical check-up',
                'Emergency room coverage',
                'Basic hospitalization',
                'Prescription drugs coverage'
            ],
            standard: [
                'Annual medical check-up',
                'Emergency room coverage',
                'Comprehensive hospitalization',
                'Prescription drugs coverage',
                'Dental coverage',
                'Vision care'
            ],
            premium: [
                'Annual medical check-up',
                'Emergency room coverage',
                'Premium hospitalization',
                'Prescription drugs coverage',
                'Dental coverage',
                'Vision care',
                'Mental health support',
                'Wellness programs',
                'Maternity coverage',
                'Alternative medicine'
            ]
        },
        LIFE: {
            basic: [
                'Term life coverage',
                'Accidental death benefit',
                'Funeral expenses'
            ],
            standard: [
                'Whole life coverage',
                'Accidental death benefit',
                'Funeral expenses',
                'Critical illness rider'
            ],
            premium: [
                'Whole life coverage',
                'Accidental death benefit',
                'Funeral expenses',
                'Critical illness rider',
                'Disability income',
                'Investment component'
            ]
        },
        AUTO: {
            basic: [
                'Third party liability',
                'Basic collision coverage',
                'Emergency roadside assistance'
            ],
            standard: [
                'Third party liability',
                'Comprehensive collision',
                'Emergency roadside assistance',
                'Theft protection',
                'Windshield coverage'
            ],
            premium: [
                'Third party liability',
                'Premium collision coverage',
                '24/7 roadside assistance',
                'Theft protection',
                'Windshield coverage',
                'Rental car coverage',
                'Accident forgiveness'
            ]
        },
        HOME: {
            basic: [
                'Structure coverage',
                'Basic personal property',
                'Liability protection'
            ],
            standard: [
                'Structure coverage',
                'Enhanced personal property',
                'Liability protection',
                'Additional living expenses',
                'Medical payments'
            ],
            premium: [
                'Premium structure coverage',
                'Full personal property replacement',
                'Enhanced liability protection',
                'Additional living expenses',
                'Medical payments',
                'Identity theft protection',
                'Home systems coverage'
            ]
        },
        TRAVEL: {
            basic: [
                'Trip cancellation',
                'Emergency medical coverage',
                'Baggage loss'
            ],
            standard: [
                'Trip cancellation/interruption',
                'Emergency medical/dental',
                'Baggage loss/delay',
                'Travel delay coverage'
            ],
            premium: [
                'Premium trip cancellation',
                'Emergency medical evacuation',
                'Baggage loss/delay',
                'Travel delay coverage',
                'Adventure sports coverage',
                'Cancel for any reason'
            ]
        },
        BUSINESS: {
            basic: [
                'General liability',
                'Property coverage',
                'Business interruption'
            ],
            standard: [
                'General liability',
                'Property coverage',
                'Business interruption',
                'Equipment breakdown',
                'Cyber liability'
            ],
            premium: [
                'Premium liability coverage',
                'Property coverage',
                'Business interruption',
                'Equipment breakdown',
                'Cyber liability',
                'Employment practices liability',
                'Directors and officers coverage'
            ]
        }
    };

    var insuranceBenefits = benefitsMap[insuranceType] || benefitsMap['HEALTH'];
    return insuranceBenefits[planType] || insuranceBenefits['standard'];
};

// Function to send policy to provider API
const sendPolicyToProvider = async function(policy, enrollment, employeeData) {
    try {
        const PROVIDER_API_URL = process.env.PROVIDER_API_URL || 'http://localhost:5000/api/provider/receive-policy';

        const providerData = {
            policyId: policy._id,
            policyNumber: policy.policyNumber,
            enrollmentId: enrollment._id,
            employeeId: enrollment.employeeId,
            employeeName: employeeData.firstName + ' ' + employeeData.lastName,
            employeeEmail: employeeData.email,
            employeePhone: employeeData.phone,
            coverageAmount: policy.coverageAmount,
            monthlyPremium: policy.premium,
            annualPremium: policy.annualPremium,
            planType: policy.planType,
            insuranceType: policy.type,
            startDate: policy.startDate,
            endDate: policy.endDate,
            benefits: policy.benefits,
            status: 'APPROVED',
            approvalDate: new Date(),
            documentUrl: policy.documentUrl
        };

        console.log('📤 Sending policy to provider API:', PROVIDER_API_URL);
        console.log('Policy data:', JSON.stringify(providerData, null, 2));

        const response = await axios.post(PROVIDER_API_URL, providerData, {
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200 || response.status === 201) {
            console.log('✅ Provider API response success:', response.data);
            return {
                success: true,
                message: 'Policy sent to provider successfully',
                providerResponse: response.data
            };
        } else {
            console.error('❌ Provider returned unexpected status:', response.status);
            return {
                success: false,
                message: 'Provider returned unexpected status: ' + response.status
            };
        }
    } catch (error) {
        console.error('❌ Provider API error:', error.message);
        if (error.response) {
            console.error('Provider response data:', error.response.data);
            console.error('Provider response status:', error.response.status);
        }
        return {
            success: false,
            message: 'Failed to send policy to provider: ' + error.message
        };
    }
};

// 🟦 Get ALL enrollments waiting for finance approval
// ✅ FIXED: Now looks for 'awaiting_finance' status
exports.getEnrollmentsAwaitingFinance = async function(req, res) {
    try {
        // Look for 'awaiting_finance' status (this is what submitCoverage sets)
        const enrollments = await Enrollment.find({
            status: 'awaiting_finance'
        }).sort({ createdAt: -1 });

        console.log('Found ' + enrollments.length + ' enrollments awaiting finance approval');

        const enrichedEnrollments = [];

        for (let i = 0; i < enrollments.length; i++) {
            const enrollment = enrollments[i];
            let employeeData = null;

            // Try from direct fields first (these should be populated by enrollment controller)
            if (enrollment.firstName && enrollment.firstName !== 'Unknown') {
                employeeData = {
                    firstName: enrollment.firstName,
                    lastName: enrollment.lastName || 'Employee',
                    email: enrollment.email || 'unknown@example.com',
                    employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                    phone: enrollment.phone || 'N/A',
                    hireDate: enrollment.hireDate || new Date()
                };
            }
            // Try from embedded employeeData
            else if (enrollment.employeeData) {
                employeeData = {
                    firstName: enrollment.employeeData.firstName || 'Unknown',
                    lastName: enrollment.employeeData.lastName || 'Employee',
                    email: enrollment.employeeData.email || 'unknown@example.com',
                    employeeId: enrollment.employeeData.employeeId || 'N/A',
                    phone: enrollment.employeeData.phone || 'N/A',
                    hireDate: enrollment.employeeData.hireDate || new Date()
                };
            }
            // Fallback
            else {
                employeeData = {
                    firstName: enrollment.firstName || 'Unknown',
                    lastName: enrollment.lastName || 'Employee',
                    email: enrollment.email || 'unknown_' + enrollment._id.toString().slice(-6) + '@example.com',
                    employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                    phone: enrollment.phone || 'N/A',
                    hireDate: enrollment.createdAt || new Date()
                };
            }

            // Extract name from email if needed
            if ((employeeData.firstName === 'Unknown' || employeeData.firstName === 'Unknown Employee') && employeeData.email && employeeData.email !== 'unknown@example.com') {
                const extractedName = extractNameFromEmail(employeeData.email);
                if (extractedName) {
                    employeeData.firstName = extractedName.firstName;
                    employeeData.lastName = extractedName.lastName || employeeData.lastName;
                }
            }

            employeeData = ensureValidEmployeeData(employeeData, enrollment);

            const enrollmentObj = enrollment.toObject ? enrollment.toObject() : enrollment;

            var coverage = enrollmentObj.coverage || {
                plan: enrollment.plan || 'standard',
                amount: enrollment.coverageAmount || 500000,
                type: enrollment.insuranceType || 'HEALTH'
            };

            enrichedEnrollments.push({
                _id: enrollmentObj._id,
                employeeData: employeeData,
                coverage: coverage,
                status: enrollmentObj.status || 'awaiting_finance',
                premiumAmount: enrollmentObj.premiumAmount || 0,
                insuranceType: enrollmentObj.insuranceType || coverage.type,
                createdAt: enrollmentObj.createdAt,
                updatedAt: enrollmentObj.updatedAt,
                employeeId: enrollmentObj.employeeId
            });
        }

        return res.json({
            success: true,
            count: enrichedEnrollments.length,
            enrollments: enrichedEnrollments
        });
    } catch (error) {
        console.error('Finance fetch error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// 🟨 Get ALL enrollments already approved by Finance
exports.getEnrollmentsApprovedFinance = async function(req, res) {
    try {
        const enrollments = await Enrollment.find({
            $or: [
                { status: { $in: ['finance_approved', 'sent_to_provider', 'approved', 'active'] } },
                { financeApprovedAt: { $exists: true, $ne: null } },
                { policy: { $exists: true, $ne: null } }
            ]
        }).populate('policy').sort({ updatedAt: -1 });

        console.log('Found ' + enrollments.length + ' approved enrollments');

        const enrichedEnrollments = [];

        for (let i = 0; i < enrollments.length; i++) {
            const enrollment = enrollments[i];
            let employeeData = null;

            // Try from direct fields first
            if (enrollment.firstName && enrollment.firstName !== 'Unknown') {
                employeeData = {
                    firstName: enrollment.firstName,
                    lastName: enrollment.lastName || 'Employee',
                    email: enrollment.email || 'unknown@example.com',
                    employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                    phone: enrollment.phone || 'N/A',
                    hireDate: enrollment.hireDate || new Date()
                };
            }
            // Try from embedded employeeData
            else if (enrollment.employeeData) {
                employeeData = {
                    firstName: enrollment.employeeData.firstName || 'Unknown',
                    lastName: enrollment.employeeData.lastName || 'Employee',
                    email: enrollment.employeeData.email || 'unknown@example.com',
                    employeeId: enrollment.employeeData.employeeId || 'N/A',
                    phone: enrollment.employeeData.phone || 'N/A',
                    hireDate: enrollment.employeeData.hireDate || new Date()
                };
            }
            // Fallback
            else {
                employeeData = {
                    firstName: enrollment.firstName || 'Unknown',
                    lastName: enrollment.lastName || 'Employee',
                    email: enrollment.email || 'unknown_' + enrollment._id.toString().slice(-6) + '@example.com',
                    employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                    phone: enrollment.phone || 'N/A',
                    hireDate: enrollment.createdAt || new Date()
                };
            }

            // Extract name from email if needed
            if ((employeeData.firstName === 'Unknown' || employeeData.firstName === 'Unknown Employee') && employeeData.email && employeeData.email !== 'unknown@example.com') {
                const extractedName = extractNameFromEmail(employeeData.email);
                if (extractedName) {
                    employeeData.firstName = extractedName.firstName;
                    employeeData.lastName = extractedName.lastName || employeeData.lastName;
                }
            }

            employeeData = ensureValidEmployeeData(employeeData, enrollment);

            var policyDetails = null;
            if (enrollment.policy) {
                const policy = enrollment.policy;
                policyDetails = {
                    _id: policy._id,
                    policyNumber: policy.policyNumber,
                    title: policy.title,
                    type: policy.type,
                    coverageAmount: policy.coverageAmount,
                    premium: policy.premium,
                    annualPremium: policy.annualPremium,
                    status: policy.status,
                    startDate: policy.startDate,
                    endDate: policy.endDate,
                    planType: policy.planType,
                    benefits: policy.benefits,
                    createdAt: policy.createdAt,
                    sentToProvider: policy.providerConfirmed || false
                };
            }

            var coverage = enrollment.coverage || {
                plan: enrollment.plan || 'standard',
                amount: enrollment.coverageAmount || 500000,
                type: enrollment.insuranceType || 'HEALTH'
            };

            enrichedEnrollments.push({
                _id: enrollment._id,
                employeeData: employeeData,
                coverage: coverage,
                status: enrollment.status,
                policy: policyDetails,
                createdAt: enrollment.createdAt,
                updatedAt: enrollment.updatedAt,
                premiumAmount: enrollment.premiumAmount || 0,
                financeApprovedAt: enrollment.financeApprovedAt,
                insuranceType: enrollment.insuranceType || coverage.type,
                sentToProviderAt: enrollment.sentToProviderAt
            });
        }

        return res.json({
            success: true,
            count: enrichedEnrollments.length,
            enrollments: enrichedEnrollments
        });
    } catch (error) {
        console.error('Approved finance fetch error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// 🟩 Finance approves + creates policy + sends to provider
exports.approveFinance = async function(req, res) {
    try {
        const { id } = req.params;
        const enrollment = await Enrollment.findById(id);

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Enrollment not found' });
        }

        // Check if already approved
        if (enrollment.status === 'finance_approved' ||
            enrollment.status === 'sent_to_provider' ||
            enrollment.status === 'approved' ||
            enrollment.financeApprovedAt) {
            return res.status(400).json({
                success: false,
                message: 'Enrollment has already been approved'
            });
        }

        // Check if it's awaiting finance approval
        if (enrollment.status !== 'awaiting_finance') {
            return res.status(400).json({
                success: false,
                message: `Enrollment status is '${enrollment.status}', expected 'awaiting_finance'`
            });
        }

        var insuranceType = 'HEALTH';
        if (enrollment.insuranceType) {
            insuranceType = enrollment.insuranceType;
        } else if (enrollment.coverage && enrollment.coverage.type) {
            insuranceType = enrollment.coverage.type;
        }

        const insuranceConfig = INSURANCE_TYPES[insuranceType] || INSURANCE_TYPES['HEALTH'];

        var employeeObjectId = null;
        var employeeData = null;

        // Get employee data from direct fields first
        if (enrollment.firstName && enrollment.firstName !== 'Unknown') {
            employeeData = {
                firstName: enrollment.firstName,
                lastName: enrollment.lastName || 'Employee',
                email: enrollment.email || 'unknown@example.com',
                employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                phone: enrollment.phone || 'N/A',
                hireDate: enrollment.hireDate || new Date()
            };
            employeeObjectId = enrollment.employeeId;
        }
        // Try from embedded employeeData
        else if (enrollment.employeeData) {
            employeeData = {
                firstName: enrollment.employeeData.firstName || 'Unknown',
                lastName: enrollment.employeeData.lastName || 'Employee',
                email: enrollment.employeeData.email || 'unknown@example.com',
                employeeId: enrollment.employeeData.employeeId || 'N/A',
                phone: enrollment.employeeData.phone || 'N/A',
                hireDate: enrollment.employeeData.hireDate || new Date()
            };
            employeeObjectId = enrollment.employeeId;
        }
        // Fallback
        else {
            employeeData = {
                firstName: enrollment.firstName || 'Unknown',
                lastName: enrollment.lastName || 'Employee',
                email: enrollment.email || 'unknown_' + enrollment._id.toString().slice(-6) + '@example.com',
                employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                phone: enrollment.phone || 'N/A',
                hireDate: enrollment.createdAt || new Date()
            };
        }

        // Extract name from email if needed
        if ((employeeData.firstName === 'Unknown' || employeeData.firstName === 'Unknown Employee') && employeeData.email && employeeData.email !== 'unknown@example.com') {
            const extractedName = extractNameFromEmail(employeeData.email);
            if (extractedName) {
                employeeData.firstName = extractedName.firstName;
                employeeData.lastName = extractedName.lastName || employeeData.lastName;
            }
        }

        employeeData = ensureValidEmployeeData(employeeData, enrollment);

        if (!employeeObjectId && enrollment.employeeId) {
            employeeObjectId = enrollment.employeeId;
        } else if (!employeeObjectId) {
            employeeObjectId = enrollment._id;
        }

        var coverageAmount = 500000;
        if (enrollment.coverage && enrollment.coverage.amount && enrollment.coverage.amount > 0) {
            coverageAmount = enrollment.coverage.amount;
        } else if (enrollment.coverageAmount && enrollment.coverageAmount > 0) {
            coverageAmount = enrollment.coverageAmount;
        }

        var planType = 'standard';
        if (enrollment.coverage && enrollment.coverage.plan) {
            planType = enrollment.coverage.plan;
        } else if (enrollment.plan) {
            planType = enrollment.plan;
        }

        const planMultipliers = {
            basic: 0.8,
            standard: 1.0,
            premium: 1.5
        };
        const planMultiplier = planMultipliers[planType] || 1.0;
        const monthlyPremium = Math.round(coverageAmount * insuranceConfig.basePremiumRate * planMultiplier);
        const annualPremium = monthlyPremium * 12;

        const policyNumber = insuranceConfig.prefix + '-' + new Date().getFullYear() + '-' +
            Math.floor(Math.random() * 10000).toString().padStart(4, '0');

        const updateData = {
            premiumAmount: monthlyPremium,
            status: 'finance_approved',
            financeApprovedAt: new Date(),
            employeeData: employeeData,
            insuranceType: insuranceType,
            coverage: {
                amount: coverageAmount,
                plan: planType,
                type: insuranceType,
                submittedAt: (enrollment.coverage && enrollment.coverage.submittedAt) ?
                    enrollment.coverage.submittedAt : new Date()
            }
        };

        const updatedEnrollment = await Enrollment.findByIdAndUpdate(
            id,
            updateData, { new: true, runValidators: false }
        );

        if (!updatedEnrollment) {
            return res.status(500).json({ success: false, message: 'Failed to update enrollment' });
        }

        var policy = await Policy.findOne({ enrollmentId: enrollment._id });

        if (!policy) {
            policy = new Policy({
                policyNumber: policyNumber,
                enrollmentId: enrollment._id,
                employeeId: employeeObjectId,
                type: insuranceType,
                title: insuranceConfig.name + ' - ' + planType.toUpperCase() + ' Plan',
                description: insuranceConfig.description,
                coverageAmount: coverageAmount,
                premium: monthlyPremium,
                annualPremium: annualPremium,
                startDate: new Date(),
                endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
                documentUrl: '/api/policies/' + enrollment._id + '/document',
                status: 'Pending',
                financeApproval: true,
                providerConfirmed: false,
                planType: planType,
                benefits: getBenefitsForPlan(insuranceType, planType)
            });

            await policy.save();
            console.log('✅ Policy created:', policy.policyNumber);
        } else {
            policy.policyNumber = policyNumber;
            policy.type = insuranceType;
            policy.title = insuranceConfig.name + ' - ' + planType.toUpperCase() + ' Plan';
            policy.coverageAmount = coverageAmount;
            policy.premium = monthlyPremium;
            policy.annualPremium = annualPremium;
            policy.planType = planType;
            policy.status = 'Pending';
            policy.financeApproval = true;
            policy.updatedAt = new Date();
            await policy.save();
            console.log('✅ Policy updated:', policy.policyNumber);
        }

        await Enrollment.findByIdAndUpdate(
            enrollment._id, { policy: policy._id }, { runValidators: false }
        );

        // Send to Provider API
        console.log('📤 Sending approved policy to provider...');
        const providerResult = await sendPolicyToProvider(policy, enrollment, employeeData);

        if (providerResult.success) {
            await Policy.findByIdAndUpdate(policy._id, {
                status: 'Sent to Provider',
                providerConfirmed: true,
                sentToProviderAt: new Date()
            });

            await Enrollment.findByIdAndUpdate(enrollment._id, {
                status: 'sent_to_provider',
                sentToProviderAt: new Date()
            }, { runValidators: false });

            console.log('✅ Policy sent to provider successfully');
        } else {
            console.warn('⚠️ Provider notification failed:', providerResult.message);
        }

        const finalEnrollment = await Enrollment.findById(enrollment._id).lean();
        const finalPolicy = await Policy.findById(policy._id).lean();

        const responseData = {
            success: true,
            message: providerResult.success ?
                'Finance approved successfully, policy created and sent to provider' : 'Finance approved successfully, policy created but provider notification pending',
            providerStatus: providerResult,
            enrollment: {
                _id: finalEnrollment._id,
                employeeData: finalEnrollment.employeeData || employeeData,
                coverage: finalEnrollment.coverage || { amount: coverageAmount, plan: planType },
                status: finalEnrollment.status,
                premiumAmount: finalEnrollment.premiumAmount,
                insuranceType: finalEnrollment.insuranceType,
                createdAt: finalEnrollment.createdAt,
                updatedAt: finalEnrollment.updatedAt,
                financeApprovedAt: finalEnrollment.financeApprovedAt
            },
            policy: {
                _id: finalPolicy._id,
                policyNumber: finalPolicy.policyNumber,
                title: finalPolicy.title,
                type: finalPolicy.type,
                coverageAmount: finalPolicy.coverageAmount,
                premium: finalPolicy.premium,
                annualPremium: finalPolicy.annualPremium,
                status: finalPolicy.status,
                startDate: finalPolicy.startDate,
                endDate: finalPolicy.endDate,
                planType: finalPolicy.planType,
                benefits: finalPolicy.benefits,
                providerConfirmed: providerResult.success
            }
        };

        return res.json(responseData);

    } catch (error) {
        console.error('Finance approval error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message,
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

// 🟥 Get Expired Policies
exports.getExpiredPolicies = async function(req, res) {
    try {
        const today = new Date();
        const expired = await Policy.find({
            endDate: { $lt: today },
            status: { $ne: 'Expired' }
        }).populate('enrollmentId').populate('employeeId', 'firstName lastName email');

        for (let i = 0; i < expired.length; i++) {
            expired[i].status = 'Expired';
            await expired[i].save();
        }

        return res.json({
            success: true,
            count: expired.length,
            policies: expired
        });
    } catch (error) {
        console.error('Expired policies error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// 🟧 Finance statistics
exports.getFinanceStatistics = async function(req, res) {
    try {
        const totalRevenueAgg = await Policy.aggregate([
            { $match: { financeApproval: true } },
            { $group: { _id: null, total: { $sum: '$premium' } } }
        ]);
        var totalRevenue = 0;
        if (totalRevenueAgg && totalRevenueAgg.length > 0 && totalRevenueAgg[0].total) {
            totalRevenue = totalRevenueAgg[0].total;
        }

        const policiesByType = await Policy.aggregate([
            { $match: { financeApproval: true } },
            { $group: { _id: '$type', count: { $sum: 1 }, totalPremium: { $sum: '$premium' } } }
        ]);

        const activePolicies = await Policy.countDocuments({
            status: { $in: ['Pending', 'Sent to Provider', 'Active'] }
        });

        const totalEnrollments = await Enrollment.countDocuments();
        const pendingApprovals = await Enrollment.countDocuments({
            status: 'awaiting_finance'
        });
        const completedApprovals = await Enrollment.countDocuments({
            $or: [
                { status: { $in: ['finance_approved', 'sent_to_provider', 'approved', 'active'] } },
                { financeApprovedAt: { $exists: true, $ne: null } }
            ]
        });

        return res.json({
            success: true,
            data: {
                totalRevenue: totalRevenue,
                policiesByType: policiesByType,
                activePolicies: activePolicies,
                totalEnrollments: totalEnrollments,
                pendingApprovals: pendingApprovals,
                completedApprovals: completedApprovals
            }
        });
    } catch (error) {
        console.error('Finance statistics error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// 🟢 Reports APIs
exports.getReports = async function(req, res) {
    try {
        const totalApproved = await Enrollment.countDocuments({
            $or: [
                { status: { $in: ['finance_approved', 'sent_to_provider', 'approved', 'active'] } },
                { financeApprovedAt: { $exists: true, $ne: null } }
            ]
        });

        const totalPremium = await Policy.aggregate([
            { $match: { financeApproval: true } },
            { $group: { _id: null, total: { $sum: '$premium' } } }
        ]);

        const reports = [{
                id: 1,
                name: 'Monthly Revenue Report',
                type: 'revenue',
                period: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
                generatedDate: new Date().toISOString().split('T')[0],
                status: 'completed',
                format: 'pdf',
                summary: { totalRevenue: totalPremium[0] ? totalPremium[0].total : 0 }
            },
            {
                id: 2,
                name: 'Premium Collection Summary',
                type: 'premiums',
                period: 'Current Year',
                generatedDate: new Date().toISOString().split('T')[0],
                status: 'completed',
                format: 'pdf',
                summary: { totalPolicies: totalApproved }
            },
            {
                id: 3,
                name: 'Enrollment Statistics',
                type: 'enrollments',
                period: 'All Time',
                generatedDate: new Date().toISOString().split('T')[0],
                status: 'completed',
                format: 'pdf',
                summary: { totalEnrollments: await Enrollment.countDocuments() }
            }
        ];

        return res.json({ success: true, data: reports });
    } catch (error) {
        console.error('Get reports error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Generate a new report
exports.generateReport = async function(req, res) {
    try {
        const { name, type, startDate, endDate, format } = req.body;

        if (!name || !type) {
            return res.status(400).json({
                success: false,
                message: 'Report name and type are required'
            });
        }

        var summary = {};

        switch (type) {
            case 'revenue':
                const revenueData = await Policy.aggregate([
                    { $match: { financeApproval: true } },
                    { $group: { _id: null, total: { $sum: '$premium' } } }
                ]);
                summary.totalRevenue = revenueData[0] ? revenueData[0].total : 0;
                break;
            case 'premiums':
                const policyCount = await Policy.countDocuments({ financeApproval: true });
                summary.totalPolicies = policyCount;
                break;
            case 'enrollments':
                const enrollmentCount = await Enrollment.countDocuments();
                summary.totalEnrollments = enrollmentCount;
                break;
            default:
                summary.message = 'Data available upon request';
        }

        const report = {
            id: new Date().getTime(),
            name: name,
            type: type,
            startDate: startDate || null,
            endDate: endDate || null,
            format: format || 'pdf',
            generatedDate: new Date(),
            status: 'completed',
            summary: summary
        };

        return res.status(201).json({
            success: true,
            data: report,
            message: 'Report generated successfully'
        });
    } catch (error) {
        console.error('Generate report error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Fix missing employee data
exports.fixMissingEmployeeData = async function(req, res) {
    try {
        const enrollments = await Enrollment.find({});

        var fixedCount = 0;

        for (let i = 0; i < enrollments.length; i++) {
            const enrollment = enrollments[i];
            var employeeData = null;
            var needsUpdate = false;

            // Get the best available employee data
            var firstName = enrollment.firstName;
            var lastName = enrollment.lastName;
            var email = enrollment.email;
            var employeeId = enrollment.employeeId;
            var phone = enrollment.phone;
            var hireDate = enrollment.hireDate;

            // If root fields are empty, try from employeeData
            if ((!firstName || firstName === 'Unknown') && enrollment.employeeData) {
                firstName = enrollment.employeeData.firstName;
                lastName = enrollment.employeeData.lastName;
                email = enrollment.employeeData.email;
                employeeId = enrollment.employeeData.employeeId;
                phone = enrollment.employeeData.phone;
                hireDate = enrollment.employeeData.hireDate;
                needsUpdate = true;
            }

            // If we have email but no name, extract from email
            if ((!firstName || firstName === 'Unknown') && email && email !== 'unknown@example.com') {
                const extractedName = extractNameFromEmail(email);
                if (extractedName) {
                    firstName = extractedName.firstName;
                    lastName = extractedName.lastName || 'Employee';
                    needsUpdate = true;
                }
            }

            if (needsUpdate || (firstName && firstName !== 'Unknown')) {
                employeeData = {
                    firstName: firstName || 'Unknown',
                    lastName: lastName || 'Employee',
                    email: email || 'unknown@example.com',
                    employeeId: employeeId || enrollment._id.toString().slice(-6),
                    phone: phone || 'N/A',
                    hireDate: hireDate || new Date()
                };

                await Enrollment.findByIdAndUpdate(
                    enrollment._id, {
                        firstName: employeeData.firstName,
                        lastName: employeeData.lastName,
                        email: employeeData.email,
                        employeeId: employeeData.employeeId,
                        phone: employeeData.phone,
                        employeeData: employeeData
                    }, { runValidators: false }
                );
                fixedCount++;
                console.log('Fixed employee data for enrollment ' + enrollment._id + ': ' + employeeData.firstName + ' ' + employeeData.lastName);
            }
        }

        return res.json({
            success: true,
            message: 'Fixed ' + fixedCount + ' enrollments with missing employee data',
            fixedCount: fixedCount,
            totalChecked: enrollments.length
        });
    } catch (error) {
        console.error('Fix missing data error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fixing missing employee data',
            error: error.message
        });
    }
};

// Fix policy-enrollment linking
exports.fixPolicyLinking = async function(req, res) {
    try {
        const policies = await Policy.find({});
        let fixedCount = 0;

        for (let i = 0; i < policies.length; i++) {
            const policy = policies[i];

            if (policy.enrollmentId) {
                const enrollment = await Enrollment.findById(policy.enrollmentId);

                if (enrollment) {
                    let needsUpdate = false;

                    if (!enrollment.policy || enrollment.policy.toString() !== policy._id.toString()) {
                        enrollment.policy = policy._id;
                        needsUpdate = true;
                    }

                    if (enrollment.status !== 'finance_approved' &&
                        enrollment.status !== 'approved' &&
                        enrollment.status !== 'active' &&
                        enrollment.status !== 'sent_to_provider') {
                        enrollment.status = 'finance_approved';
                        needsUpdate = true;
                    }

                    if (!enrollment.financeApprovedAt) {
                        enrollment.financeApprovedAt = policy.createdAt || new Date();
                        needsUpdate = true;
                    }

                    if (!enrollment.premiumAmount || enrollment.premiumAmount === 0) {
                        enrollment.premiumAmount = policy.premium;
                        needsUpdate = true;
                    }

                    if (needsUpdate) {
                        await enrollment.save();
                        fixedCount++;
                        console.log('Fixed enrollment:', enrollment._id, 'for policy:', policy.policyNumber);
                    }
                }
            }
        }

        return res.json({
            success: true,
            message: 'Fixed ' + fixedCount + ' policy-enrollment links',
            fixedCount: fixedCount,
            totalPolicies: policies.length
        });
    } catch (error) {
        console.error('Fix policy linking error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fixing policy linking',
            error: error.message
        });
    }
};

// Resend policy to provider
exports.resendToProvider = async function(req, res) {
    try {
        const { id } = req.params;
        const enrollment = await Enrollment.findById(id).populate('policy');

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Enrollment not found' });
        }

        if (!enrollment.policy) {
            return res.status(400).json({ success: false, message: 'No policy found for this enrollment' });
        }

        let employeeData = null;
        if (enrollment.employeeData) {
            employeeData = enrollment.employeeData;
        } else {
            employeeData = {
                firstName: enrollment.firstName || 'Unknown',
                lastName: enrollment.lastName || 'Employee',
                email: enrollment.email || 'unknown@example.com',
                employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
                phone: enrollment.phone || 'N/A',
                hireDate: enrollment.createdAt || new Date()
            };
        }

        const providerResult = await sendPolicyToProvider(enrollment.policy, enrollment, employeeData);

        if (providerResult.success) {
            await Policy.findByIdAndUpdate(enrollment.policy._id, {
                status: 'Sent to Provider',
                providerConfirmed: true,
                sentToProviderAt: new Date()
            });

            await Enrollment.findByIdAndUpdate(enrollment._id, {
                status: 'sent_to_provider',
                sentToProviderAt: new Date()
            });

            return res.json({
                success: true,
                message: 'Policy resent to provider successfully',
                providerResponse: providerResult.providerResponse
            });
        } else {
            return res.status(500).json({
                success: false,
                message: 'Failed to send policy to provider: ' + providerResult.message
            });
        }
    } catch (error) {
        console.error('Resend to provider error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
};

// Get single enrollment details
exports.getEnrollmentDetails = async function(req, res) {
    try {
        const { id } = req.params;
        const enrollment = await Enrollment.findById(id).populate('policy').populate('employeeId', '-password');

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Enrollment not found' });
        }

        var employeeData = {
            firstName: enrollment.firstName || 'Unknown',
            lastName: enrollment.lastName || 'Employee',
            email: enrollment.email || 'unknown@example.com',
            employeeId: enrollment.employeeId || enrollment._id.toString().slice(-6),
            phone: enrollment.phone || 'N/A',
            hireDate: enrollment.hireDate || new Date()
        };

        if ((employeeData.firstName === 'Unknown' || employeeData.firstName === 'Unknown Employee') && employeeData.email && employeeData.email !== 'unknown@example.com') {
            const extractedName = extractNameFromEmail(employeeData.email);
            if (extractedName) {
                employeeData.firstName = extractedName.firstName;
                employeeData.lastName = extractedName.lastName || employeeData.lastName;
            }
        }

        return res.json({
            success: true,
            enrollment: {
                ...enrollment.toObject(),
                employeeData: employeeData
            }
        });
    } catch (error) {
        console.error('Get enrollment details error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Debug endpoint to check all enrollments
exports.debugAllEnrollments = async function(req, res) {
    try {
        const allEnrollments = await Enrollment.find({}).populate('policy').sort({ createdAt: -1 });

        var enrollmentStatuses = [];
        for (var i = 0; i < allEnrollments.length; i++) {
            var e = allEnrollments[i];
            var employeeName = 'Unknown';

            if (e.firstName && e.firstName !== 'Unknown') {
                employeeName = e.firstName;
            } else if (e.employeeData && e.employeeData.firstName && e.employeeData.firstName !== 'Unknown') {
                employeeName = e.employeeData.firstName;
            } else if (e.email && e.email !== 'unknown@example.com') {
                const extractedName = extractNameFromEmail(e.email);
                if (extractedName) {
                    employeeName = extractedName.firstName;
                }
            }

            enrollmentStatuses.push({
                _id: e._id,
                status: e.status,
                financeApprovedAt: e.financeApprovedAt,
                hasPolicy: !!e.policy,
                policyNumber: e.policy ? e.policy.policyNumber : null,
                policyStatus: e.policy ? e.policy.status : null,
                createdAt: e.createdAt,
                employeeName: employeeName,
                email: e.email || (e.employeeData ? e.employeeData.email : null)
            });
        }

        var awaitingCount = 0;
        for (var j = 0; j < allEnrollments.length; j++) {
            var e = allEnrollments[j];
            if (e.status === 'awaiting_finance') {
                awaitingCount++;
            }
        }

        var approvedCount = 0;
        for (var k = 0; k < allEnrollments.length; k++) {
            var e = allEnrollments[k];
            if (e.financeApprovedAt ||
                e.status === 'finance_approved' ||
                e.status === 'sent_to_provider' ||
                e.status === 'approved' ||
                e.status === 'active') {
                approvedCount++;
            }
        }

        return res.json({
            success: true,
            total: allEnrollments.length,
            enrollments: enrollmentStatuses,
            counts: {
                awaiting: awaitingCount,
                approved: approvedCount
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};