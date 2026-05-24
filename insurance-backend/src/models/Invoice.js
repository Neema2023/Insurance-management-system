const mongoose = require('mongoose')

const InvoiceSchema = new mongoose.Schema({
    vendorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['unpaid', 'paid', 'overdue'],
        default: 'unpaid'
    },
    description: {
        type: String
    }
}, { timestamps: true })

module.exports = mongoose.model('Invoice', InvoiceSchema)