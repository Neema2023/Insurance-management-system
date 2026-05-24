// services/premiumCalculator.js
/**
 * Calculate insurance premium based on various factors
 */
exports.calculatePremium = (coverageTier, insuranceType, dependentsCount, enrollmentType) => {
    // Base rates
    const baseRates = {
        health: { basic: 50, standard: 100, premium: 200 },
        life: { basic: 25, standard: 60, premium: 120 },
        vehicle: { basic: 80, standard: 150, premium: 300 },
        asset: { basic: 40, standard: 90, premium: 180 }
    };

    // Get base rate
    const baseRate = baseRates[insuranceType] ? .[coverageTier] || 0;

    // Adjust for dependents (health insurance only)
    let dependentAdjustment = 0;
    if (insuranceType === 'health') {
        dependentAdjustment = dependentsCount * 30; // $30 per dependent
    }

    // Calculate totals
    const totalMonthly = baseRate + dependentAdjustment;
    const employeeShare = totalMonthly * 0.4; // Employee pays 40%
    const employerShare = totalMonthly * 0.6; // Employer pays 60%

    return {
        baseRate,
        dependentAdjustment,
        totalMonthly,
        employeeShare: Math.round(employeeShare * 100) / 100,
        employerShare: Math.round(employerShare * 100) / 100,
        currency: 'USD',
        billingCycle: 'monthly',
        calculatedAt: new Date()
    };
};