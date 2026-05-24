const Invoice = require('../models/Invoice')

// GET all invoices
exports.getInvoices = async(req, res) => {
    try {
        const invoices = await Invoice.find().populate('vendorId')
        return res.json({ success: true, count: invoices.length, data: invoices })
    } catch (error) {
        console.error('Get invoices error:', error)
        return res.status(500).json({ success: false, message: 'Server error' })
    }
}

// POST create invoice
exports.createInvoice = async(req, res) => {
    try {
        const invoice = await Invoice.create(req.body)
        res.status(201).json({ success: true, data: invoice })
    } catch (error) {
        console.error('Create invoice error:', error)
        res.status(400).json({ success: false, message: error.message })
    }
}

// PUT update invoice
exports.updateInvoice = async(req, res) => {
    try {
        const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' })
        res.json({ success: true, data: invoice })
    } catch (error) {
        console.error('Update invoice error:', error)
        res.status(400).json({ success: false, message: error.message })
    }
}

// DELETE invoice
exports.deleteInvoice = async(req, res) => {
    try {
        const invoice = await Invoice.findByIdAndDelete(req.params.id)
        if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' })
        res.json({ success: true, message: 'Invoice deleted' })
    } catch (error) {
        console.error('Delete invoice error:', error)
        res.status(500).json({ success: false, message: error.message })
    }
}