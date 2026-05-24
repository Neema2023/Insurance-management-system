const express = require('express');

// Employee/Manager selects coverage
const selectCoverage = async(req, res) => {
    try {
        const { selectedPlan, dependents = [], beneficiary, additionalInfo } = req.body;
        const enrollmentId = req.params.id;

        console.log('Coverage selection request:', {
            enrollmentId,
            selectedPlan,
            dependentsCount: dependents.length,
            beneficiary,
            user: req.user._id
        });

        // Mock response for now - replace with actual database operations later
        const firstName = req.user.fullName ? req.user.fullName.split(' ')[0] : 'John';
        const lastName = req.user.fullName ? req.user.fullName.split(' ')[1] : 'Doe';

        const mockEnrollment = {
            _id: enrollmentId,
            employee: {
                _id: req.user._id,
                firstName: firstName,
                lastName: lastName
            },
            insurancePlan: {
                _id: selectedPlan,
                name: 'Premium Health Plan',
                coverageLimit: 50000000,
                monthlyPremium: 35000
            },
            status: 'completed',
            enrollmentDate: new Date(),
            effectiveDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
        };

        const mockPolicy = {
            _id: 'mock_policy_id',
            policyNumber: `POL-${Date.now()}`,
            status: 'active',
            financeApprovalStatus: 'pending'
        };

        console.log('Coverage selection completed successfully for enrollment:', enrollmentId);

        res.status(200).json({
            success: true,
            message: 'Coverage selected successfully and policy created',
            enrollment: mockEnrollment,
            policy: mockPolicy
        });

    } catch (error) {
        console.error('Error in selectCoverage:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during coverage selection',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get employee's active policies
const getEmployeePolicies = async(req, res) => {
    try {
        // Mock data for now
        const mockPolicies = [{
            _id: '1',
            policyNumber: 'POL-2024-001',
            insurancePlan: {
                name: 'Premium Health Plan',
                coverageLimit: 50000000,
                monthlyPremium: 35000
            },
            status: 'active',
            financeApprovalStatus: 'approved',
            effectiveDate: new Date('2024-01-15'),
            coverageAmount: 50000000,
            premiumAmount: 35000
        }];

        res.json({
            success: true,
            policies: mockPolicies,
            count: mockPolicies.length
        });

    } catch (error) {
        console.error('Error getting employee policies:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching policies'
        });
    }
};

// Get enrollment by token (for employee portal)
const getEnrollmentByToken = async(req, res) => {
    try {
        const { token } = req.params;

        console.log('Fetching enrollment with token:', token);

        // Mock data for now
        const mockEnrollment = {
            _id: 'mock_enrollment_id',
            employee: {
                firstName: 'John',
                lastName: 'Doe',
                employeeId: 'EMP001',
                email: 'john.doe@company.com',
                department: 'IT',
                position: 'Developer'
            },
            status: 'pending_completion',
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            enrollmentToken: token
        };

        // Mock insurance plans
        const mockInsurancePlans = [{
                _id: 'plan_basic',
                name: 'Basic Health Plan',
                description: 'Essential health coverage for individuals',
                planType: 'basic',
                monthlyPremium: 15000,
                coverageLimit: 10000000,
                coverageDetails: [
                    'Primary care visits',
                    'Emergency services',
                    'Prescription drugs',
                    'Annual checkups'
                ]
            },
            {
                _id: 'plan_standard',
                name: 'Standard Health Plan',
                description: 'Comprehensive coverage for individuals and families',
                planType: 'standard',
                monthlyPremium: 25000,
                coverageLimit: 25000000,
                coverageDetails: [
                    'All Basic features',
                    'Specialist visits',
                    'Dental coverage',
                    'Vision care',
                    'Mental health services'
                ]
            },
            {
                _id: 'plan_premium',
                name: 'Premium Health Plan',
                description: 'Premium coverage with extensive benefits',
                planType: 'premium',
                monthlyPremium: 35000,
                coverageLimit: 50000000,
                coverageDetails: [
                    'All Standard features',
                    'Alternative medicine',
                    'International coverage',
                    'No deductibles',
                    '24/7 telehealth'
                ]
            }
        ];

        res.json({
            success: true,
            enrollment: mockEnrollment,
            insurancePlans: mockInsurancePlans,
            employee: mockEnrollment.employee
        });

    } catch (error) {
        console.error('Error fetching enrollment by token:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching enrollment data'
        });
    }
};

// Get current employee enrollment
const getCurrentEnrollment = async(req, res) => {
    try {
        const employeeId = req.user._id;

        console.log('Fetching current enrollment for employee:', employeeId);

        // Mock response for now - replace with actual database query
        const mockEnrollment = {
            _id: 'mock_enrollment_1',
            employee: {
                _id: employeeId,
                firstName: req.user.fullName ? req.user.fullName.split(' ')[0] : 'John',
                lastName: req.user.fullName ? req.user.fullName.split(' ')[1] : 'Doe',
                employeeId: 'EMP001'
            },
            insurancePlan: {
                _id: 'plan_premium',
                name: 'Premium Health Plan',
                monthlyPremium: 35000,
                coverageLimit: 50000000,
                planType: 'premium'
            },
            status: 'completed',
            enrollmentDate: '2024-01-15T00:00:00.000Z',
            effectiveDate: '2024-02-01T00:00:00.000Z',
            createdAt: '2024-01-10T00:00:00.000Z',
            dependents: [{
                fullName: 'Jane Doe',
                relationship: 'spouse',
                dateOfBirth: '1990-05-15T00:00:00.000Z',
                nationalId: '123456789012'
            }],
            beneficiary: 'Jane Doe',
            additionalInfo: 'No special medical requirements.'
        };

        res.json({
            success: true,
            enrollment: mockEnrollment
        });

    } catch (error) {
        console.error('Error getting current enrollment:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching enrollment'
        });
    }
};

// Get employee coverage information
const getEmployeeCoverage = async(req, res) => {
    try {
        const employeeId = req.user._id;

        console.log('Fetching coverage for employee:', employeeId);

        // Mock coverage data
        const mockCoverage = {
            _id: 'mock_coverage_1',
            employee: {
                _id: employeeId,
                firstName: req.user.fullName ? req.user.fullName.split(' ')[0] : 'John',
                lastName: req.user.fullName ? req.user.fullName.split(' ')[1] : 'Doe'
            },
            insurancePlan: {
                name: 'Premium Health Plan',
                monthlyPremium: 35000,
                coverageLimit: 50000000,
                planType: 'premium'
            },
            status: 'active',
            startDate: '2024-02-01T00:00:00.000Z',
            dependentsCount: 2,
            claimsThisYear: 3,
            daysUntilRenewal: 45
        };

        res.json({
            success: true,
            coverage: mockCoverage
        });

    } catch (error) {
        console.error('Error getting employee coverage:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching coverage'
        });
    }
};

// Get coverage statistics
const getCoverageStats = async(req, res) => {
    try {
        const employeeId = req.user._id;

        console.log('Fetching coverage stats for employee:', employeeId);

        // Mock stats
        const mockStats = {
            totalDependents: 2,
            claimsThisYear: 3,
            daysUntilRenewal: 45,
            totalCoverage: 50000000,
            monthlyPremium: 35000
        };

        res.json({
            success: true,
            stats: mockStats
        });

    } catch (error) {
        console.error('Error getting coverage stats:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching coverage statistics'
        });
    }
};

// Get policies by enrollment (optional filter)
const getPoliciesByEnrollment = async(req, res) => {
    try {
        const employeeId = req.user._id;
        const { enrollment } = req.query;

        console.log('Fetching policies for employee:', employeeId, 'enrollment:', enrollment);

        // Mock response for now
        const mockPolicies = [{
            _id: 'mock_policy_1',
            policyNumber: 'POL-2024-001',
            insurancePlan: {
                name: 'Premium Health Plan',
                coverageLimit: 50000000,
                monthlyPremium: 35000
            },
            status: 'active',
            financeApprovalStatus: 'approved',
            effectiveDate: new Date('2024-01-15'),
            coverageAmount: 50000000,
            premiumAmount: 35000,
            createdAt: '2024-01-16T00:00:00.000Z'
        }];

        res.json({
            success: true,
            policies: mockPolicies,
            count: mockPolicies.length
        });

    } catch (error) {
        console.error('Error getting policies by enrollment:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching policies'
        });
    }
};

// ★★★ FIXED MODULE EXPORTS - ONGERA IBI BYOSE ★★★
module.exports = {
    selectCoverage,
    getEmployeePolicies,
    getEnrollmentByToken,
    getCurrentEnrollment,
    getPoliciesByEnrollment,
    getEmployeeCoverage, // ★ ONGERA IBI
    getCoverageStats // ★ ONGERA IBI
};