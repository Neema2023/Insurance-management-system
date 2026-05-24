const Payment = require('../models/Payment')
const mongoose = require('mongoose')

// GET /api/finance/payments
exports.getPayments = async(req, res) => {
    try {
        const payments = await Payment.find()
            .populate('policyId', 'policyNumber type')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })

        return res.json({
            success: true,
            count: payments.length,
            data: payments
        })
    } catch (error) {
        console.error('Get payments error:', error)
        return res.status(500).json({
            success: false,
            message: 'Server error'
        })
    }
}

// GET /api/finance/payments/:id
exports.getPaymentById = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment ID format'
            })
        }

        const payment = await Payment.findById(req.params.id)
            .populate('policyId', 'policyNumber type')
            .populate('createdBy', 'name email')

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            })
        }

        return res.json({
            success: true,
            data: payment
        })
    } catch (error) {
        console.error('Get payment by id error:', error)
        return res.status(500).json({
            success: false,
            message: 'Server error'
        })
    }
}

// POST /api/finance/payments
exports.createPayment = async(req, res) => {
    try {
        const {
            clientName,
            policyNumber,
            paymentType,
            amount,
            paymentMethod,
            transactionReference,
            date,
            description,
            status,
            policyId
        } = req.body

        // Validate required fields
        if (!clientName || clientName.trim() === '') {
            return res.status(400).json({ success: false, message: 'Client name is required' })
        }
        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, message: 'Valid amount is required' })
        }
        if (!paymentType) {
            return res.status(400).json({ success: false, message: 'Payment type is required' })
        }
        if (!paymentMethod) {
            return res.status(400).json({ success: false, message: 'Payment method is required' })
        }

        // Prepare payment data
        const paymentData = {
            clientName: clientName.trim(),
            policyNumber: policyNumber ? policyNumber.trim() : '',
            paymentType,
            amount: parseFloat(amount),
            paymentMethod,
            date: date ? new Date(date) : new Date(),
            description: description || '',
            status: status || 'Pending'
        }

        // ✅ Only include transactionReference if non-empty
        if (transactionReference && transactionReference.trim() !== '') {
            paymentData.transactionReference = transactionReference.trim()
        }

        // Handle policyId - only add if valid ObjectId
        if (policyId && policyId.trim() !== '' && mongoose.Types.ObjectId.isValid(policyId)) {
            paymentData.policyId = policyId
        }

        // Add createdBy if authenticated
        if (req.user && req.user._id) {
            paymentData.createdBy = req.user._id
        }

        const payment = await Payment.create(paymentData)

        return res.status(201).json({
            success: true,
            data: payment,
            message: 'Payment created successfully'
        })
    } catch (error) {
        console.error('Create payment error:', error)

        // Handle duplicate transaction reference error
        if (error.code === 11000 && error.keyPattern && error.keyPattern.transactionReference) {
            return res.status(400).json({
                success: false,
                message: 'Transaction reference already exists. Please use a unique reference.'
            })
        }

        return res.status(400).json({
            success: false,
            message: error.message || 'Failed to create payment'
        })
    }
}

// PUT /api/finance/payments/:id
exports.updatePayment = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid payment ID format' })
        }

        const {
            clientName,
            policyNumber,
            paymentType,
            amount,
            paymentMethod,
            transactionReference,
            date,
            description,
            status,
            policyId
        } = req.body

        const updateData = {}

        if (clientName !== undefined) updateData.clientName = clientName ? clientName.trim() : ''
        if (policyNumber !== undefined) updateData.policyNumber = policyNumber ? policyNumber.trim() : ''
        if (paymentType !== undefined) updateData.paymentType = paymentType
        if (amount !== undefined) updateData.amount = parseFloat(amount)
        if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod

        // ✅ Only set transactionReference if non-empty
        if (transactionReference !== undefined) {
            if (transactionReference && transactionReference.trim() !== '') {
                updateData.transactionReference = transactionReference.trim()
            } else {
                updateData.transactionReference = undefined // remove field if empty
            }
        }

        if (date !== undefined) updateData.date = new Date(date)
        if (description !== undefined) updateData.description = description || ''
        if (status !== undefined) updateData.status = status

        // Handle policyId
        if (policyId !== undefined) {
            if (policyId && policyId.trim() !== '' && mongoose.Types.ObjectId.isValid(policyId)) {
                updateData.policyId = policyId
            } else {
                updateData.policyId = null
            }
        }

        const payment = await Payment.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })

        if (!payment) {
            return res.status(404).json({ success: false, message: 'Payment not found' })
        }

        return res.json({ success: true, data: payment, message: 'Payment updated successfully' })
    } catch (error) {
        console.error('Update payment error:', error)
        if (error.code === 11000 && error.keyPattern && error.keyPattern.transactionReference) {
            return res.status(400).json({ success: false, message: 'Transaction reference already exists' })
        }
        return res.status(400).json({ success: false, message: error.message })
    }
}

// DELETE /api/finance/payments/:id
exports.deletePayment = async(req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid payment ID format' })
        }

        const payment = await Payment.findByIdAndDelete(req.params.id)

        if (!payment) {
            return res.status(404).json({ success: false, message: 'Payment not found' })
        }

        return res.json({ success: true, message: 'Payment deleted successfully' })
    } catch (error) {
        console.error('Delete payment error:', error)
        return res.status(500).json({ success: false, message: error.message })
    }
}