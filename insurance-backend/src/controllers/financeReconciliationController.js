const Reconciliation = require('../models/Reconciliation')
const Payment = require('../models/Payment')

// GET /api/finance/reconciliation
exports.getReconciliations = async(req, res) => {
    try {
        const items = await Reconciliation.find()
            .populate('matchedTransactions', 'clientName amount paymentMethod date paymentId')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })

        return res.json({
            success: true,
            count: items.length,
            data: items
        })
    } catch (error) {
        console.error('Get reconciliation error:', error)
        return res.status(500).json({
            success: false,
            message: 'Server error'
        })
    }
}

// GET /api/finance/reconciliation/:id
exports.getReconciliationById = async(req, res) => {
    try {
        const item = await Reconciliation.findById(req.params.id)
            .populate('matchedTransactions', 'clientName amount paymentMethod date paymentId')
            .populate('createdBy', 'name email')

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Reconciliation item not found'
            })
        }

        return res.json({
            success: true,
            data: item
        })
    } catch (error) {
        console.error('Get reconciliation by id error:', error)
        return res.status(500).json({
            success: false,
            message: 'Server error'
        })
    }
}

// POST /api/finance/reconciliation
exports.createReconciliation = async(req, res) => {
    try {
        const {
            account,
            accountName,
            startDate,
            endDate,
            systemBalance,
            bankBalance,
            notes,
            status
        } = req.body

        // Validate required fields
        if (!account) {
            return res.status(400).json({
                success: false,
                message: 'Account is required'
            })
        }

        if (!startDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date is required'
            })
        }

        if (!endDate) {
            return res.status(400).json({
                success: false,
                message: 'End date is required'
            })
        }

        if (systemBalance === undefined || systemBalance === null) {
            return res.status(400).json({
                success: false,
                message: 'System balance is required'
            })
        }

        if (bankBalance === undefined || bankBalance === null) {
            return res.status(400).json({
                success: false,
                message: 'Bank balance is required'
            })
        }

        // Validate dates
        const start = new Date(startDate)
        const end = new Date(endDate)

        if (start > end) {
            return res.status(400).json({
                success: false,
                message: 'Start date must be before end date'
            })
        }

        // Prepare reconciliation data
        const reconciliationData = {
            account: account,
            accountName: accountName || '',
            startDate: start,
            endDate: end,
            systemBalance: parseFloat(systemBalance),
            bankBalance: parseFloat(bankBalance),
            notes: notes || '',
            status: status || 'pending'
        }

        // Add createdBy if user is authenticated
        if (req.user && req.user._id) {
            reconciliationData.createdBy = req.user._id
        }

        const reconciliation = await Reconciliation.create(reconciliationData)

        return res.status(201).json({
            success: true,
            data: reconciliation,
            message: 'Reconciliation created successfully'
        })
    } catch (error) {
        console.error('Create reconciliation error:', error)
        return res.status(400).json({
            success: false,
            message: error.message || 'Failed to create reconciliation'
        })
    }
}

// PUT /api/finance/reconciliation/:id
exports.updateReconciliation = async(req, res) => {
    try {
        const {
            account,
            accountName,
            startDate,
            endDate,
            systemBalance,
            bankBalance,
            notes,
            status
        } = req.body

        const updateData = {}

        if (account !== undefined) updateData.account = account
        if (accountName !== undefined) updateData.accountName = accountName
        if (startDate !== undefined) updateData.startDate = new Date(startDate)
        if (endDate !== undefined) updateData.endDate = new Date(endDate)
        if (systemBalance !== undefined) updateData.systemBalance = parseFloat(systemBalance)
        if (bankBalance !== undefined) updateData.bankBalance = parseFloat(bankBalance)
        if (notes !== undefined) updateData.notes = notes
        if (status !== undefined) updateData.status = status

        // Recalculate difference if either balance changed
        if (systemBalance !== undefined || bankBalance !== undefined) {
            const currentDoc = await Reconciliation.findById(req.params.id)
            if (currentDoc) {
                const newSystemBalance = systemBalance !== undefined ? parseFloat(systemBalance) : currentDoc.systemBalance
                const newBankBalance = bankBalance !== undefined ? parseFloat(bankBalance) : currentDoc.bankBalance
                updateData.difference = newBankBalance - newSystemBalance
            }
        }

        const reconciliation = await Reconciliation.findByIdAndUpdate(
            req.params.id,
            updateData, { new: true, runValidators: true }
        )

        if (!reconciliation) {
            return res.status(404).json({
                success: false,
                message: 'Reconciliation item not found'
            })
        }

        return res.json({
            success: true,
            data: reconciliation,
            message: 'Reconciliation updated successfully'
        })
    } catch (error) {
        console.error('Update reconciliation error:', error)
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}

// POST /api/finance/reconciliation/:id/match
exports.matchTransactions = async(req, res) => {
    try {
        const { matchedTransactionIds } = req.body

        const reconciliation = await Reconciliation.findById(req.params.id)

        if (!reconciliation) {
            return res.status(404).json({
                success: false,
                message: 'Reconciliation item not found'
            })
        }

        // Update matched transactions
        reconciliation.matchedTransactions = matchedTransactionIds || []

        // Update status based on difference
        if (reconciliation.difference === 0) {
            reconciliation.status = 'matched'
        } else {
            reconciliation.status = 'discrepancy'
        }

        await reconciliation.save()

        return res.json({
            success: true,
            data: reconciliation,
            message: 'Transactions matched successfully'
        })
    } catch (error) {
        console.error('Match transactions error:', error)
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

// POST /api/finance/reconciliation/:id/mark-reconciled
exports.markAsReconciled = async(req, res) => {
    try {
        const reconciliation = await Reconciliation.findById(req.params.id)

        if (!reconciliation) {
            return res.status(404).json({
                success: false,
                message: 'Reconciliation item not found'
            })
        }

        reconciliation.status = 'reconciled'
        await reconciliation.save()

        return res.json({
            success: true,
            data: reconciliation,
            message: 'Reconciliation marked as completed'
        })
    } catch (error) {
        console.error('Mark as reconciled error:', error)
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

// DELETE /api/finance/reconciliation/:id
exports.deleteReconciliation = async(req, res) => {
    try {
        const reconciliation = await Reconciliation.findByIdAndDelete(req.params.id)

        if (!reconciliation) {
            return res.status(404).json({
                success: false,
                message: 'Reconciliation item not found'
            })
        }

        return res.json({
            success: true,
            message: 'Reconciliation entry deleted successfully'
        })
    } catch (error) {
        console.error('Delete reconciliation error:', error)
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}