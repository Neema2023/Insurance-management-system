const Policy = require('../models/Policy')
const Claim = require('../models/Claim')
const Enrollment = require('../models/Enrollment')
const User = require('../models/User')

/**
 * 🔹 1. Receive policy from finance (webhook endpoint)
 */
exports.receivePolicyFromFinance = async(req, res) => {
    try {
        const {
            policyId,
            policyNumber,
            enrollmentId,
            employeeId,
            employeeName,
            employeeEmail,
            employeePhone,
            coverageAmount,
            monthlyPremium,
            annualPremium,
            planType,
            insuranceType,
            startDate,
            endDate,
            benefits,
            status,
            approvalDate,
            documentUrl
        } = req.body;

        console.log('📥 Received policy from Finance:', {
            policyNumber,
            employeeName,
            coverageAmount,
            monthlyPremium
        });

        // Check if policy already exists
        let policy = await Policy.findById(policyId);

        if (!policy) {
            // Create new policy record
            policy = new Policy({
                _id: policyId,
                policyNumber: policyNumber,
                enrollmentId: enrollmentId,
                employeeId: employeeId,
                type: insuranceType,
                title: `${insuranceType} Insurance - ${planType.toUpperCase()} Plan`,
                description: `${insuranceType} insurance policy for ${employeeName}`,
                coverageAmount: coverageAmount,
                premium: monthlyPremium,
                annualPremium: annualPremium,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                documentUrl: documentUrl || `/api/policies/${policyId}/document`,
                status: 'Pending',
                financeApproval: true,
                providerConfirmed: false,
                planType: planType,
                benefits: benefits || [],
                receivedFromFinanceAt: new Date()
            });

            await policy.save();
            console.log('✅ Policy created from finance webhook:', policy.policyNumber);
        } else {
            // Update existing policy
            policy.status = 'Pending';
            policy.providerConfirmed = false;
            policy.receivedFromFinanceAt = new Date();
            await policy.save();
            console.log('✅ Policy updated from finance webhook:', policy.policyNumber);
        }

        return res.status(201).json({
            success: true,
            message: 'Policy received from finance successfully',
            policy: {
                _id: policy._id,
                policyNumber: policy.policyNumber,
                status: policy.status
            }
        });
    } catch (error) {
        console.error('Receive policy from finance error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

/**
 * 🔹 2. Provider views pending policies (from finance)
 */
exports.getPendingPolicies = async(req, res) => {
    try {
        const policies = await Policy.find({
                $or: [
                    { status: { $in: ['Sent to Provider', 'Pending', 'finance_approved'] } },
                    { providerConfirmed: false }
                ]
            }).populate('employeeId', 'firstName lastName email employeeId phone')
            .populate('enrollmentId')
            .sort({ createdAt: -1 });

        const enrichedPolicies = []

        for (let i = 0; i < policies.length; i++) {
            const policy = policies[i]
            let employeeName = 'Unknown Employee'
            let employeeEmail = 'unknown@example.com'
            let employeePhone = 'N/A'
            let employeeIdValue = 'N/A'

            if (policy.employeeId) {
                employeeName = `${policy.employeeId.firstName || 'Unknown'} ${policy.employeeId.lastName || 'Employee'}`
                employeeEmail = policy.employeeId.email || 'unknown@example.com'
                employeePhone = policy.employeeId.phone || 'N/A'
                employeeIdValue = policy.employeeId.employeeId || policy.employeeId._id.toString().slice(-6)
            } else if (policy.enrollmentId && policy.enrollmentId.employeeData) {
                employeeName = `${policy.enrollmentId.employeeData.firstName || 'Unknown'} ${policy.enrollmentId.employeeData.lastName || 'Employee'}`
                employeeEmail = policy.enrollmentId.employeeData.email || 'unknown@example.com'
                employeePhone = policy.enrollmentId.employeeData.phone || 'N/A'
                employeeIdValue = policy.enrollmentId.employeeData.employeeId || 'N/A'
            }

            enrichedPolicies.push({
                _id: policy._id,
                policyNumber: policy.policyNumber,
                title: policy.title,
                type: policy.type,
                description: policy.description,
                coverageAmount: policy.coverageAmount,
                premium: policy.premium,
                annualPremium: policy.annualPremium,
                startDate: policy.startDate,
                endDate: policy.endDate,
                status: policy.status,
                planType: policy.planType,
                benefits: policy.benefits,
                employeeName: employeeName,
                employeeEmail: employeeEmail,
                employeePhone: employeePhone,
                employeeId: employeeIdValue,
                createdAt: policy.createdAt,
                providerConfirmed: policy.providerConfirmed || false,
                confirmedAt: policy.confirmedAt
            })
        }

        console.log(`Found ${enrichedPolicies.length} pending policies for provider confirmation`)

        return res.json({
            success: true,
            count: enrichedPolicies.length,
            policies: enrichedPolicies
        })
    } catch (error) {
        console.error('Provider fetch policies error:', error)
        return res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};

/**
 * 🔹 3. Get ALL policies
 */
exports.getAllPolicies = async(req, res) => {
    try {
        const { status, type } = req.query

        let filter = {}
        if (status && status !== 'all') filter.status = status
        if (type && type !== 'all') filter.type = type

        const policies = await Policy.find(filter)
            .populate('employeeId', 'firstName lastName email employeeId phone')
            .populate('enrollmentId')
            .sort({ createdAt: -1 })

        console.log(`Found ${policies.length} total policies`)

        const enrichedPolicies = []

        for (let i = 0; i < policies.length; i++) {
            const policy = policies[i]
            let employeeName = 'Unknown Employee'
            let employeeEmail = 'unknown@example.com'
            let employeePhone = 'N/A'
            let employeeIdValue = 'N/A'

            if (policy.employeeId) {
                employeeName = `${policy.employeeId.firstName || 'Unknown'} ${policy.employeeId.lastName || 'Employee'}`
                employeeEmail = policy.employeeId.email || 'unknown@example.com'
                employeePhone = policy.employeeId.phone || 'N/A'
                employeeIdValue = policy.employeeId.employeeId || policy.employeeId._id.toString().slice(-6)
            } else if (policy.enrollmentId && policy.enrollmentId.employeeData) {
                employeeName = `${policy.enrollmentId.employeeData.firstName || 'Unknown'} ${policy.enrollmentId.employeeData.lastName || 'Employee'}`
                employeeEmail = policy.enrollmentId.employeeData.email || 'unknown@example.com'
                employeePhone = policy.enrollmentId.employeeData.phone || 'N/A'
                employeeIdValue = policy.enrollmentId.employeeData.employeeId || 'N/A'
            }

            let displayStatus = policy.status
            if (policy.providerConfirmed) {
                displayStatus = 'Confirmed'
            } else if (policy.status === 'Active') {
                displayStatus = 'Active'
            } else if (policy.status === 'Sent to Provider') {
                displayStatus = 'Pending Confirmation'
            }

            enrichedPolicies.push({
                _id: policy._id,
                policyNumber: policy.policyNumber,
                title: policy.title,
                type: policy.type,
                description: policy.description,
                coverageAmount: policy.coverageAmount,
                premium: policy.premium,
                annualPremium: policy.annualPremium,
                startDate: policy.startDate,
                endDate: policy.endDate,
                status: displayStatus,
                originalStatus: policy.status,
                planType: policy.planType,
                benefits: policy.benefits,
                employeeName: employeeName,
                employeeEmail: employeeEmail,
                employeePhone: employeePhone,
                employeeId: employeeIdValue,
                createdAt: policy.createdAt,
                updatedAt: policy.updatedAt,
                providerConfirmed: policy.providerConfirmed || false,
                confirmedAt: policy.confirmedAt
            })
        }

        return res.json({
            success: true,
            count: enrichedPolicies.length,
            policies: enrichedPolicies
        })
    } catch (error) {
        console.error('Get all policies error:', error)
        return res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};

/**
 * 🔹 4. Provider confirms policy activation
 */
exports.confirmPolicy = async(req, res) => {
    try {
        const { policyId } = req.params
        const policy = await Policy.findById(policyId)
            .populate('employeeId', 'firstName lastName email employeeId phone')
            .populate('enrollmentId')

        if (!policy) {
            return res.status(404).json({ success: false, message: 'Policy not found' })
        }

        policy.providerConfirmed = true
        policy.status = 'Active'
        policy.confirmedAt = new Date()
        policy.confirmedBy = req.user ? req.user._id : null
        await policy.save()

        if (policy.enrollmentId) {
            const enrollment = await Enrollment.findById(policy.enrollmentId)
            if (enrollment) {
                enrollment.status = 'active'
                enrollment.providerConfirmedAt = new Date()
                await enrollment.save()
            }
        }

        console.log(`Policy ${policy.policyNumber} confirmed by provider`)

        let employeeName = 'Unknown Employee'
        if (policy.employeeId) {
            employeeName = `${policy.employeeId.firstName || 'Unknown'} ${policy.employeeId.lastName || 'Employee'}`
        } else if (policy.enrollmentId && policy.enrollmentId.employeeData) {
            employeeName = `${policy.enrollmentId.employeeData.firstName || 'Unknown'} ${policy.enrollmentId.employeeData.lastName || 'Employee'}`
        }

        return res.json({
            success: true,
            message: 'Policy confirmed and activated successfully',
            policy: {
                _id: policy._id,
                policyNumber: policy.policyNumber,
                status: policy.status,
                providerConfirmed: policy.providerConfirmed,
                confirmedAt: policy.confirmedAt,
                employeeName: employeeName
            }
        })
    } catch (error) {
        console.error('Provider confirm error:', error)
        return res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};

/**
 * 🔹 5. Get policy details by ID
 */
exports.getPolicyDetails = async(req, res) => {
    try {
        const { policyId } = req.params
        const policy = await Policy.findById(policyId)
            .populate('employeeId', 'firstName lastName email employeeId phone')
            .populate('enrollmentId')

        if (!policy) {
            return res.status(404).json({ success: false, message: 'Policy not found' })
        }

        let employeeName = 'Unknown Employee'
        let employeeEmail = 'unknown@example.com'
        let employeePhone = 'N/A'
        let employeeIdValue = 'N/A'

        if (policy.employeeId) {
            employeeName = `${policy.employeeId.firstName || 'Unknown'} ${policy.employeeId.lastName || 'Employee'}`
            employeeEmail = policy.employeeId.email || 'unknown@example.com'
            employeePhone = policy.employeeId.phone || 'N/A'
            employeeIdValue = policy.employeeId.employeeId || policy.employeeId._id.toString().slice(-6)
        } else if (policy.enrollmentId && policy.enrollmentId.employeeData) {
            employeeName = `${policy.enrollmentId.employeeData.firstName || 'Unknown'} ${policy.enrollmentId.employeeData.lastName || 'Employee'}`
            employeeEmail = policy.enrollmentId.employeeData.email || 'unknown@example.com'
            employeePhone = policy.enrollmentId.employeeData.phone || 'N/A'
            employeeIdValue = policy.enrollmentId.employeeData.employeeId || 'N/A'
        }

        let displayStatus = policy.status
        if (policy.providerConfirmed) {
            displayStatus = 'Confirmed'
        }

        return res.json({
            success: true,
            policy: {
                _id: policy._id,
                policyNumber: policy.policyNumber,
                title: policy.title,
                type: policy.type,
                description: policy.description,
                coverageAmount: policy.coverageAmount,
                premium: policy.premium,
                annualPremium: policy.annualPremium,
                startDate: policy.startDate,
                endDate: policy.endDate,
                status: displayStatus,
                originalStatus: policy.status,
                planType: policy.planType,
                benefits: policy.benefits,
                documentUrl: policy.documentUrl,
                employeeName: employeeName,
                employeeEmail: employeeEmail,
                employeePhone: employeePhone,
                employeeId: employeeIdValue,
                createdAt: policy.createdAt,
                updatedAt: policy.updatedAt,
                providerConfirmed: policy.providerConfirmed,
                confirmedAt: policy.confirmedAt
            }
        })
    } catch (error) {
        console.error('Get policy details error:', error)
        return res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};

/**
 * 🔹 6. Provider views all pending claims
 */
exports.getProviderClaims = async(req, res) => {
    try {
        const claims = await Claim.find({
                status: { $in: ['Pending Review', 'Pending', 'submitted'] }
            })
            .populate('employeeId', 'firstName lastName email employeeId')
            .populate('policyId', 'policyNumber type title coverageAmount')

        return res.json({
            success: true,
            count: claims.length,
            claims
        })
    } catch (error) {
        console.error('Provider fetch claims error:', error)
        res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};

/**
 * 🔹 7. Provider approves or rejects claim
 */
exports.reviewClaim = async(req, res) => {
    try {
        const { claimId } = req.params
        const { action, reason } = req.body

        const claim = await Claim.findById(claimId)
        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' })
        }

        if (!['approved', 'rejected'].includes(action)) {
            return res.status(400).json({ success: false, message: 'Invalid action' })
        }

        claim.status = action === 'approved' ? 'Approved' : 'Rejected'
        claim.reviewReason = reason || null
        claim.reviewedBy = req.user ? req.user._id : null
        claim.reviewDate = new Date()

        await claim.save()

        return res.json({
            success: true,
            message: `Claim ${action} successfully`,
            claim
        })
    } catch (error) {
        console.error('Provider review claim error:', error)
        res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};

/**
 * 🔹 8. Get provider statistics
 */
exports.getProviderStatistics = async(req, res) => {
    try {
        const pendingPolicies = await Policy.countDocuments({
            $or: [
                { status: { $in: ['Sent to Provider', 'Pending', 'finance_approved'] } },
                { providerConfirmed: false }
            ]
        })

        const confirmedPolicies = await Policy.countDocuments({
            providerConfirmed: true
        })

        const activePolicies = await Policy.countDocuments({
            status: 'Active',
            providerConfirmed: true
        })

        const totalPolicies = await Policy.countDocuments()

        const pendingClaims = await Claim.countDocuments({
            status: { $in: ['Pending Review', 'Pending', 'submitted'] }
        })

        const approvedClaims = await Claim.countDocuments({ status: 'Approved' })
        const rejectedClaims = await Claim.countDocuments({ status: 'Rejected' })

        return res.json({
            success: true,
            statistics: {
                pendingPolicies,
                confirmedPolicies,
                activePolicies,
                totalPolicies,
                pendingClaims,
                approvedClaims,
                rejectedClaims
            }
        })
    } catch (error) {
        console.error('Provider statistics error:', error)
        return res.status(500).json({ success: false, message: 'Server error', error: error.message })
    }
};