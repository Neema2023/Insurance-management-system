const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const {
    createTicket,
    getMyTickets,
    getTicketById,
    addResponse,
    updateTicketStatus,
    submitFeedback,
    getTicketStats
} = require('../controllers/supportController');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/support');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log('📁 Created support upload directory');
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'support-' + uniqueSuffix + ext);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images, PDF, and document files are allowed'));
        }
    }
});

// All routes are protected
router.use(protect);

// Stats
router.get('/stats', getTicketStats);

// My tickets
router.get('/tickets', getMyTickets);

// Create ticket
router.post('/tickets', upload.array('attachments', 5), createTicket);

// Single ticket operations
router.get('/tickets/:id', getTicketById);
router.post('/tickets/:id/reply', upload.array('attachments', 3), addResponse);
router.put('/tickets/:id/status', updateTicketStatus);
router.post('/tickets/:id/feedback', submitFeedback);

module.exports = router;