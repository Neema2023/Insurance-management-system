const Budget = require('../models/Budget');

// GET /api/finance/budget
exports.getBudgets = async(req, res) => {
    try {
        const { category, status, search, year } = req.query;

        let query = {};

        // Filter by category
        if (category) {
            query.category = category;
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Search by name or description
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by year
        if (year) {
            const startYear = new Date(year, 0, 1);
            const endYear = new Date(year, 11, 31);
            query.startDate = { $lte: endYear };
            query.endDate = { $gte: startYear };
        }

        const budgets = await Budget.find(query)
            .populate('createdBy', 'name email')
            .sort({ startDate: -1 });

        // Calculate summary statistics
        const totalBudget = budgets.reduce((sum, b) => sum + b.totalAmount, 0);
        const totalUsed = budgets.reduce((sum, b) => sum + b.usedAmount, 0);
        const totalRemaining = budgets.reduce((sum, b) => sum + b.remainingAmount, 0);

        res.json({
            success: true,
            count: budgets.length,
            summary: {
                totalBudget,
                totalUsed,
                totalRemaining,
                utilizationRate: totalBudget > 0 ? (totalUsed / totalBudget) * 100 : 0
            },
            data: budgets
        });
    } catch (error) {
        console.error('Get budgets error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// GET /api/finance/budget/:id
exports.getBudgetById = async(req, res) => {
    try {
        const budget = await Budget.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        res.json({
            success: true,
            data: budget
        });
    } catch (error) {
        console.error('Get budget by id error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// POST /api/finance/budget
exports.createBudget = async(req, res) => {
    try {
        const {
            name,
            category,
            totalAmount,
            startDate,
            endDate,
            description,
            usedAmount
        } = req.body;

        // Validate required fields
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Budget name is required'
            });
        }

        if (!totalAmount || totalAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Total budget amount must be greater than 0'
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

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start > end) {
            return res.status(400).json({
                success: false,
                message: 'Start date must be before end date'
            });
        }

        // Check if budget name already exists
        const existingBudget = await Budget.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (existingBudget) {
            return res.status(400).json({
                success: false,
                message: 'Budget with this name already exists'
            });
        }

        // Prepare budget data
        const budgetData = {
            name,
            category: category || 'Other',
            totalAmount: parseFloat(totalAmount),
            startDate: start,
            endDate: end,
            description: description || '',
            usedAmount: usedAmount ? parseFloat(usedAmount) : 0
        };

        // Add createdBy if user is authenticated
        if (req.user && req.user._id) {
            budgetData.createdBy = req.user._id;
        }

        const budget = await Budget.create(budgetData);

        res.status(201).json({
            success: true,
            data: budget,
            message: 'Budget created successfully'
        });
    } catch (error) {
        console.error('Create budget error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create budget'
        });
    }
};

// PUT /api/finance/budget/:id
exports.updateBudget = async(req, res) => {
    try {
        const {
            name,
            category,
            totalAmount,
            startDate,
            endDate,
            description,
            usedAmount
        } = req.body;

        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        // Check if name already exists (excluding current budget)
        if (name && name !== budget.name) {
            const existingBudget = await Budget.findOne({
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                _id: { $ne: req.params.id }
            });
            if (existingBudget) {
                return res.status(400).json({
                    success: false,
                    message: 'Budget with this name already exists'
                });
            }
        }

        // Update fields
        if (name !== undefined) budget.name = name;
        if (category !== undefined) budget.category = category;
        if (totalAmount !== undefined) budget.totalAmount = parseFloat(totalAmount);
        if (startDate !== undefined) budget.startDate = new Date(startDate);
        if (endDate !== undefined) budget.endDate = new Date(endDate);
        if (description !== undefined) budget.description = description;
        if (usedAmount !== undefined) budget.usedAmount = parseFloat(usedAmount);

        // Validate dates if both are provided
        if (budget.startDate && budget.endDate && budget.startDate > budget.endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date must be before end date'
            });
        }

        await budget.save();

        res.json({
            success: true,
            data: budget,
            message: 'Budget updated successfully'
        });
    } catch (error) {
        console.error('Update budget error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update budget'
        });
    }
};

// DELETE /api/finance/budget/:id
exports.deleteBudget = async(req, res) => {
    try {
        const budget = await Budget.findByIdAndDelete(req.params.id);

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        res.json({
            success: true,
            message: 'Budget deleted successfully'
        });
    } catch (error) {
        console.error('Delete budget error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete budget'
        });
    }
};

// GET /api/finance/budget/summary
exports.getBudgetSummary = async(req, res) => {
    try {
        const now = new Date();
        const currentYear = now.getFullYear();

        // Get all active budgets for current year
        const budgets = await Budget.find({
            startDate: { $lte: now },
            endDate: { $gte: now },
            status: 'Active'
        });

        // Calculate summary by category
        const summaryByCategory = budgets.reduce((acc, budget) => {
            if (!acc[budget.category]) {
                acc[budget.category] = {
                    totalBudget: 0,
                    totalUsed: 0,
                    totalRemaining: 0,
                    count: 0
                };
            }
            acc[budget.category].totalBudget += budget.totalAmount;
            acc[budget.category].totalUsed += budget.usedAmount;
            acc[budget.category].totalRemaining += budget.remainingAmount;
            acc[budget.category].count += 1;
            return acc;
        }, {});

        // Overall summary
        const overallSummary = {
            totalBudget: budgets.reduce((sum, b) => sum + b.totalAmount, 0),
            totalUsed: budgets.reduce((sum, b) => sum + b.usedAmount, 0),
            totalRemaining: budgets.reduce((sum, b) => sum + b.remainingAmount, 0),
            activeBudgets: budgets.length
        };

        res.json({
            success: true,
            data: {
                overall: overallSummary,
                byCategory: summaryByCategory,
                currentYear
            }
        });
    } catch (error) {
        console.error('Get budget summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};