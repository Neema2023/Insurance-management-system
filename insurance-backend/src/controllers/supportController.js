const SupportTicket = require('../models/SupportTicket');
const fs = require('fs');
const mongoose = require('mongoose');

// @desc    Create support ticket
// @route   POST /api/support/tickets
// @access  Private
exports.createTicket = async(req, res) => {
    try {
        const { subject, description, category, priority } = req.body;

        console.log('Creating ticket with data:', { subject, description, category, priority });

        if (!subject || !description || !category) {
            return res.status(400).json({
                success: false,
                message: 'Please provide subject, description, and category'
            });
        }

        // Validate category
        const validCategories = ['technical', 'billing', 'policy', 'claim', 'account', 'other'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
            });
        }

        // Generate ticket number
        const date = new Date();
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const count = await SupportTicket.countDocuments();
        const ticketNumber = `TKT-${year}${month}-${(count + 1).toString().padStart(4, '0')}`;

        // Handle attachments
        const attachments = [];
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                attachments.push({
                    fileName: file.originalname,
                    filePath: file.path,
                    fileSize: file.size
                });
            });
        }

        // Create ticket with explicit ticketNumber
        const ticket = new SupportTicket({
            ticketNumber,
            subject,
            description,
            category,
            priority: priority || 'medium',
            createdBy: req.user._id,
            createdByRole: req.user.role,
            attachments
        });

        console.log('Saving ticket with number:', ticketNumber);
        await ticket.save();
        console.log('✅ Ticket saved successfully with number:', ticket.ticketNumber);

        // Populate createdBy field for response
        await ticket.populate('createdBy', 'name email');

        return res.status(201).json({
            success: true,
            message: 'Support ticket created successfully',
            ticket
        });
    } catch (error) {
        console.error('❌ Error creating ticket:', error);

        // Clean up uploaded files if error
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                try {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                } catch (unlinkError) {
                    console.error('Error deleting file:', unlinkError);
                }
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Error creating support ticket',
            error: error.message
        });
    }
};

// @desc    Get all tickets for current user
// @route   GET /api/support/tickets
// @access  Private
exports.getMyTickets = async(req, res) => {
    try {
        console.log('Fetching tickets for user:', req.user._id);

        const tickets = await SupportTicket.find({
                createdBy: req.user._id
            })
            .sort({ createdAt: -1 })
            .populate('assignedTo', 'name email')
            .populate('responses.author', 'name email');

        console.log(`Found ${tickets.length} tickets`);

        return res.json({
            success: true,
            count: tickets.length,
            tickets
        });
    } catch (error) {
        console.error('Error fetching tickets:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching tickets',
            error: error.message
        });
    }
};

// @desc    Get ticket by ID
// @route   GET /api/support/tickets/:id
// @access  Private
exports.getTicketById = async(req, res) => {
    try {
        const ticket = await SupportTicket.findById(req.params.id)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .populate('responses.author', 'name email')
            .populate('resolvedBy', 'name email');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Check if user owns this ticket
        if (ticket.createdBy._id.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin' &&
            req.user.role !== 'support') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        return res.json({
            success: true,
            ticket
        });
    } catch (error) {
        console.error('Error fetching ticket:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching ticket',
            error: error.message
        });
    }
};

// @desc    Add response to ticket
// @route   POST /api/support/tickets/:id/reply
// @access  Private
exports.addResponse = async(req, res) => {
    try {
        const { message } = req.body;
        const ticket = await SupportTicket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Check if user can respond
        if (ticket.createdBy.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin' &&
            req.user.role !== 'support') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        if (!message) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        // Handle attachments
        const attachments = [];
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                attachments.push({
                    fileName: file.originalname,
                    filePath: file.path
                });
            });
        }

        const response = {
            author: req.user._id,
            authorName: req.user.name,
            authorRole: req.user.role,
            content: message,
            attachments,
            createdAt: new Date()
        };

        ticket.responses.push(response);

        // Update ticket status if opened by support/admin
        if (req.user.role === 'support' || req.user.role === 'admin') {
            ticket.status = 'in-progress';
        }

        await ticket.save();

        // Populate author details for response
        await ticket.populate('responses.author', 'name email');

        return res.json({
            success: true,
            message: 'Response added successfully',
            response: ticket.responses[ticket.responses.length - 1]
        });
    } catch (error) {
        console.error('Error adding response:', error);

        // Clean up uploaded files if error
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                try {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                } catch (unlinkError) {
                    console.error('Error deleting file:', unlinkError);
                }
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Error adding response',
            error: error.message
        });
    }
};

// @desc    Update ticket status
// @route   PUT /api/support/tickets/:id/status
// @access  Private
exports.updateTicketStatus = async(req, res) => {
    try {
        const { status } = req.body;
        const ticket = await SupportTicket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Check if user can update status
        if (ticket.createdBy.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin' &&
            req.user.role !== 'support') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const validStatuses = ['open', 'in-progress', 'resolved', 'closed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        ticket.status = status;

        if (status === 'resolved') {
            ticket.resolvedAt = new Date();
            ticket.resolvedBy = req.user._id;
        }

        await ticket.save();

        return res.json({
            success: true,
            message: 'Ticket status updated',
            ticket
        });
    } catch (error) {
        console.error('Error updating ticket status:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating ticket status',
            error: error.message
        });
    }
};

// @desc    Submit feedback for resolved ticket
// @route   POST /api/support/tickets/:id/feedback
// @access  Private
exports.submitFeedback = async(req, res) => {
    try {
        const { rating, comment } = req.body;
        const ticket = await SupportTicket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Only the ticket creator can submit feedback
        if (ticket.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        ticket.feedback = {
            rating,
            comment: comment || '',
            submittedAt: new Date()
        };

        await ticket.save();

        return res.json({
            success: true,
            message: 'Feedback submitted successfully'
        });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        return res.status(500).json({
            success: false,
            message: 'Error submitting feedback',
            error: error.message
        });
    }
};

// @desc    Get ticket statistics
// @route   GET /api/support/stats
// @access  Private
exports.getTicketStats = async(req, res) => {
    try {
        const stats = await SupportTicket.aggregate([{
                $match: {
                    createdBy: new mongoose.Types.ObjectId(req.user._id)
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    open: {
                        $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] }
                    },
                    inProgress: {
                        $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] }
                    },
                    resolved: {
                        $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
                    },
                    closed: {
                        $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                    },
                    urgent: {
                        $sum: { $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] }
                    },
                    high: {
                        $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] }
                    },
                    medium: {
                        $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] }
                    },
                    low: {
                        $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] }
                    }
                }
            }
        ]);

        const result = stats[0] || {
            total: 0,
            open: 0,
            inProgress: 0,
            resolved: 0,
            closed: 0,
            urgent: 0,
            high: 0,
            medium: 0,
            low: 0
        };

        return res.json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error('Error getting ticket stats:', error);
        return res.status(500).json({
            success: false,
            message: 'Error getting ticket stats',
            error: error.message
        });
    }
};