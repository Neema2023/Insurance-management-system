const FinancialReport = require('../models/FinancialReport');
const Reconciliation = require('../models/Reconciliation');
const Budget = require('../models/Budget');
const Vendor = require('../models/Vendor');
const Payment = require('../models/Payment');

// GET /api/finance/reports
exports.getReports = async(req, res) => {
    try {
        const { type, status, startDate, endDate, page = 1, limit = 10 } = req.query;

        let query = {};

        if (type && type !== '') query.reportType = type;
        if (status && status !== '') query.status = status;
        if (startDate && endDate) {
            query.generatedAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const reports = await FinancialReport.find(query)
            .populate('generatedBy', 'name email')
            .sort({ generatedAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await FinancialReport.countDocuments(query);

        res.json({
            success: true,
            data: reports,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/finance/reports/:id
exports.getReportById = async(req, res) => {
    try {
        // Validate ObjectId
        const mongoose = require('mongoose');
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid report ID format'
            });
        }

        const report = await FinancialReport.findById(req.params.id)
            .populate('generatedBy', 'name email');

        if (!report) {
            return res.status(404).json({ success: false, message: 'Report not found' });
        }

        res.json({ success: true, data: report });
    } catch (error) {
        console.error('Get report by id error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// POST /api/finance/reports/generate
exports.generateReport = async(req, res) => {
    try {
        const {
            reportName,
            reportType,
            reportPeriod,
            startDate,
            endDate,
            fileFormat,
            notes
        } = req.body;

        console.log('Generate report request:', { reportName, reportType, startDate, endDate });

        // Validate required fields with clear error messages
        if (!reportName || reportName.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Report name is required. Please provide a name for your report.'
            });
        }

        if (!reportType) {
            return res.status(400).json({
                success: false,
                message: 'Report type is required. Please select a report type (financial_summary, reconciliation, budget, vendor, payment, combined).'
            });
        }

        if (!startDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date is required'
            });
        }

        if (!endDate) {
            return res.status(400).json({
                success: false,
                message: 'End date is required'
            });
        }

        // Validate report type is valid
        const validTypes = ['financial_summary', 'reconciliation', 'budget', 'vendor', 'payment', 'combined'];
        if (!validTypes.includes(reportType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid report type. Must be one of: ${validTypes.join(', ')}`
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format'
            });
        }

        if (start > end) {
            return res.status(400).json({
                success: false,
                message: 'Start date must be before end date'
            });
        }

        // Validate user is authenticated
        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }

        // Create report record
        const report = new FinancialReport({
            reportName: reportName.trim(),
            reportType,
            reportPeriod: reportPeriod || 'custom',
            startDate: start,
            endDate: end,
            fileFormat: fileFormat || 'pdf',
            notes: notes || '',
            generatedBy: req.user._id,
            status: 'generating'
        });

        // Save the report - this will trigger the pre-save middleware
        await report.save();

        // Generate report data asynchronously (don't await - let it run in background)
        generateReportData(report._id).catch(error => {
            console.error('Error generating report data:', error);
            // Update report status to failed
            FinancialReport.findByIdAndUpdate(report._id, {
                status: 'failed',
                notes: `Generation failed: ${error.message}`
            }).catch(updateError => {
                console.error('Error updating report status:', updateError);
            });
        });

        res.status(201).json({
            success: true,
            data: report,
            message: 'Report generation started. It will be available shortly.'
        });
    } catch (error) {
        console.error('Generate report error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to generate report'
        });
    }
};

// Helper function to generate report data
const generateReportData = async(reportId) => {
    try {
        console.log(`Starting report generation for ID: ${reportId}`);

        const report = await FinancialReport.findById(reportId);
        if (!report) {
            console.error(`Report not found: ${reportId}`);
            return;
        }

        const { startDate, endDate, reportType } = report;

        let reportData = {};
        let summary = {};

        // Fetch data based on report type with error handling for each model
        if (reportType === 'financial_summary' || reportType === 'combined') {
            let reconciliations = [],
                budgets = [],
                vendors = [],
                payments = [];

            try {
                reconciliations = await Reconciliation.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${reconciliations.length} reconciliations`);
            } catch (err) {
                console.error('Error fetching reconciliations:', err);
            }

            try {
                budgets = await Budget.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${budgets.length} budgets`);
            } catch (err) {
                console.error('Error fetching budgets:', err);
            }

            try {
                vendors = await Vendor.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${vendors.length} vendors`);
            } catch (err) {
                console.error('Error fetching vendors:', err);
            }

            try {
                payments = await Payment.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${payments.length} payments`);
            } catch (err) {
                console.error('Error fetching payments:', err);
            }

            reportData = {
                reconciliations: reconciliations.map(r => ({
                    id: r._id,
                    account: r.account,
                    systemBalance: r.systemBalance,
                    bankBalance: r.bankBalance,
                    difference: r.difference,
                    status: r.status,
                    createdAt: r.createdAt
                })),
                budgets: budgets.map(b => ({
                    id: b._id,
                    name: b.name,
                    category: b.category,
                    totalAmount: b.totalAmount,
                    status: b.status,
                    startDate: b.startDate,
                    endDate: b.endDate
                })),
                vendors: vendors.map(v => ({
                    id: v._id,
                    name: v.name,
                    vendorType: v.vendorType,
                    contactPerson: v.contactPerson,
                    phone: v.phone,
                    email: v.email,
                    status: v.status
                })),
                payments: payments.map(p => ({
                    id: p._id,
                    paymentId: p.paymentId,
                    amount: p.amount,
                    paymentMethod: p.paymentMethod,
                    clientName: p.clientName,
                    date: p.date,
                    status: p.status
                })),
                period: { startDate, endDate }
            };

            // Calculate summary
            summary = {
                totalRevenue: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
                totalExpenses: 0,
                totalPayments: payments.length,
                totalVendors: vendors.length,
                activeBudgets: budgets.filter(b => b.status === 'Active').length,
                totalReconciliations: reconciliations.length,
                matchedReconciliations: reconciliations.filter(r => r.status === 'matched').length,
                discrepancyCount: reconciliations.filter(r => r.status === 'discrepancy').length,
                totalBudgetAmount: budgets.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
            };
        } else if (reportType === 'reconciliation') {
            let reconciliations = [];
            try {
                reconciliations = await Reconciliation.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${reconciliations.length} reconciliations`);
            } catch (err) {
                console.error('Error fetching reconciliations:', err);
            }

            reportData = {
                reconciliations: reconciliations.map(r => ({
                    id: r._id,
                    account: r.account,
                    systemBalance: r.systemBalance,
                    bankBalance: r.bankBalance,
                    difference: r.difference,
                    status: r.status,
                    startDate: r.startDate,
                    endDate: r.endDate,
                    notes: r.notes
                }))
            };
            summary = {
                totalReconciliations: reconciliations.length,
                matchedReconciliations: reconciliations.filter(r => r.status === 'matched').length,
                discrepancyCount: reconciliations.filter(r => r.status === 'discrepancy').length,
                totalDifference: reconciliations.reduce((sum, r) => sum + Math.abs(r.difference || 0), 0)
            };
        } else if (reportType === 'budget') {
            let budgets = [];
            try {
                budgets = await Budget.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${budgets.length} budgets`);
            } catch (err) {
                console.error('Error fetching budgets:', err);
            }

            reportData = {
                budgets: budgets.map(b => ({
                    id: b._id,
                    name: b.name,
                    category: b.category,
                    totalAmount: b.totalAmount,
                    status: b.status,
                    startDate: b.startDate,
                    endDate: b.endDate,
                    description: b.description
                }))
            };
            summary = {
                totalBudgets: budgets.length,
                activeBudgets: budgets.filter(b => b.status === 'Active').length,
                totalBudgetAmount: budgets.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
                plannedBudgets: budgets.filter(b => b.status === 'Planned').length,
                expiredBudgets: budgets.filter(b => b.status === 'Expired').length
            };
        } else if (reportType === 'vendor') {
            let vendors = [];
            try {
                vendors = await Vendor.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${vendors.length} vendors`);
            } catch (err) {
                console.error('Error fetching vendors:', err);
            }

            reportData = {
                vendors: vendors.map(v => ({
                    id: v._id,
                    name: v.name,
                    vendorType: v.vendorType,
                    contactPerson: v.contactPerson,
                    phone: v.phone,
                    email: v.email,
                    address: v.address,
                    paymentTerms: v.paymentTerms,
                    status: v.status,
                    createdAt: v.createdAt
                }))
            };

            const vendorsByType = {};
            vendors.forEach(v => {
                if (v.vendorType) {
                    vendorsByType[v.vendorType] = (vendorsByType[v.vendorType] || 0) + 1;
                }
            });

            summary = {
                totalVendors: vendors.length,
                activeVendors: vendors.filter(v => v.status === 'Active').length,
                inactiveVendors: vendors.filter(v => v.status === 'Inactive').length,
                vendorsByType
            };
        } else if (reportType === 'payment') {
            let payments = [];
            try {
                payments = await Payment.find({
                    createdAt: { $gte: startDate, $lte: endDate }
                }).lean() || [];
                console.log(`Found ${payments.length} payments`);
            } catch (err) {
                console.error('Error fetching payments:', err);
            }

            reportData = {
                payments: payments.map(p => ({
                    id: p._id,
                    paymentId: p.paymentId,
                    amount: p.amount,
                    paymentMethod: p.paymentMethod,
                    clientName: p.clientName,
                    date: p.date,
                    status: p.status,
                    transactionReference: p.transactionReference
                }))
            };

            const paymentsByMethod = {};
            payments.forEach(p => {
                if (p.paymentMethod) {
                    paymentsByMethod[p.paymentMethod] = (paymentsByMethod[p.paymentMethod] || 0) + 1;
                }
            });

            summary = {
                totalPayments: payments.length,
                totalAmount: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
                averagePayment: payments.length > 0 ? payments.reduce((sum, p) => sum + (p.amount || 0), 0) / payments.length : 0,
                paymentsByMethod
            };
        }

        // Update report with generated data
        report.data = reportData;
        report.summary = summary;
        report.status = 'completed';
        report.generatedAt = new Date();

        await report.save();
        console.log(`✅ Report ${report.reportId} generated successfully`);
    } catch (error) {
        console.error('Error generating report data:', error);

        // Update report as failed
        try {
            await FinancialReport.findByIdAndUpdate(reportId, {
                status: 'failed',
                notes: `Generation failed: ${error.message}`
            });
        } catch (updateError) {
            console.error('Error updating failed report status:', updateError);
        }
    }
};

// DELETE /api/finance/reports/:id
exports.deleteReport = async(req, res) => {
    try {
        const mongoose = require('mongoose');

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid report ID format'
            });
        }

        const report = await FinancialReport.findByIdAndDelete(req.params.id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        res.json({
            success: true,
            message: 'Report deleted successfully'
        });
    } catch (error) {
        console.error('Delete report error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete report'
        });
    }
};

// GET /api/finance/reports/dashboard/summary
exports.getDashboardSummary = async(req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        // Fetch all data for current month with error handling
        let reconciliations = [];
        let budgets = [];
        let vendors = [];
        let payments = [];

        try {
            reconciliations = await Reconciliation.find({
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            }).lean() || [];
        } catch (err) {
            console.error('Error fetching reconciliations:', err);
        }

        try {
            budgets = await Budget.find({
                status: 'Active'
            }).lean() || [];
        } catch (err) {
            console.error('Error fetching budgets:', err);
        }

        try {
            vendors = await Vendor.find({
                status: 'Active'
            }).lean() || [];
        } catch (err) {
            console.error('Error fetching vendors:', err);
        }

        try {
            payments = await Payment.find({
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            }).lean() || [];
        } catch (err) {
            console.error('Error fetching payments:', err);
        }

        // Calculate payments by method
        const paymentsByMethod = {};
        payments.forEach(p => {
            if (p.paymentMethod) {
                paymentsByMethod[p.paymentMethod] = (paymentsByMethod[p.paymentMethod] || 0) + 1;
            }
        });

        // Calculate budgets by category
        const budgetsByCategory = {};
        budgets.forEach(b => {
            if (b.category) {
                budgetsByCategory[b.category] = (budgetsByCategory[b.category] || 0) + (b.totalAmount || 0);
            }
        });

        // Calculate vendors by type
        const vendorsByType = {};
        vendors.forEach(v => {
            if (v.vendorType) {
                vendorsByType[v.vendorType] = (vendorsByType[v.vendorType] || 0) + 1;
            }
        });

        const summary = {
            period: {
                start: startOfMonth,
                end: endOfMonth
            },
            reconciliations: {
                total: reconciliations.length,
                matched: reconciliations.filter(r => r.status === 'matched').length,
                discrepancy: reconciliations.filter(r => r.status === 'discrepancy').length,
                pending: reconciliations.filter(r => r.status === 'pending').length
            },
            budgets: {
                total: budgets.length,
                totalAmount: budgets.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
                byCategory: budgetsByCategory
            },
            vendors: {
                total: vendors.length,
                byType: vendorsByType
            },
            payments: {
                total: payments.length,
                totalAmount: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
                byMethod: paymentsByMethod
            }
        };

        res.json({
            success: true,
            data: summary
        });
    } catch (error) {
        console.error('Get dashboard summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            data: {
                period: { start: new Date(), end: new Date() },
                reconciliations: { total: 0, matched: 0, discrepancy: 0, pending: 0 },
                budgets: { total: 0, totalAmount: 0, byCategory: {} },
                vendors: { total: 0, byType: {} },
                payments: { total: 0, totalAmount: 0, byMethod: {} }
            }
        });
    }
};