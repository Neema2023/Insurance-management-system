const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Vendor name is required'],
        trim: true,
        maxlength: [100, 'Vendor name cannot exceed 100 characters']
    },
    vendorType: {
        type: String,
        enum: ['Hospital', 'Garage', 'Supplier', 'Other'],
        default: 'Other',
        required: [true, 'Vendor type is required']
    },
    contactPerson: {
        type: String,
        trim: true,
        maxlength: [100, 'Contact person name cannot exceed 100 characters']
    },
    phone: {
        type: String,
        trim: true,
        match: [/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/, 'Please enter a valid phone number']
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    address: {
        type: String,
        trim: true,
        maxlength: [500, 'Address cannot exceed 500 characters']
    },
    paymentTerms: {
        type: String,
        enum: ['Immediate', 'Net 15', 'Net 30', 'Net 45', 'Net 60', 'Custom'],
        default: 'Net 30'
    },
    customPaymentTerms: {
        type: String,
        trim: true,
        maxlength: [100, 'Custom payment terms cannot exceed 100 characters']
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    }
}, {
    timestamps: true
});

// Add indexes for better query performance
VendorSchema.index({ name: 1 });
VendorSchema.index({ vendorType: 1 });
VendorSchema.index({ status: 1 });
VendorSchema.index({ email: 1 });

module.exports = mongoose.model('Vendor', VendorSchema);