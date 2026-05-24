const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, authorize } = require('../middleware/auth');
const {
    uploadDocuments,
    getProviderDocuments,
    getDocumentById,
    downloadDocument,
    updateDocument,
    deleteDocument,
    generateShareLink,
    accessSharedDocument,
    getDocumentStats
} = require('../controllers/documentController');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads/documents');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|xls|xlsx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only image, PDF, and document files are allowed'));
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
    fileFilter: fileFilter
});

// Public route for shared documents
router.get('/shared/:token', accessSharedDocument);

// Protected routes
router.use(protect);

// Document stats
router.get('/stats', getDocumentStats);

// Provider documents
router.get('/provider', authorize('provider'), getProviderDocuments);

// Upload documents
router.post('/upload', upload.array('documents', 10), uploadDocuments);

// Single document operations
router.get('/:id', getDocumentById);
router.get('/download/:id', downloadDocument);
router.put('/:id', updateDocument);
router.delete('/:id', deleteDocument);
router.post('/:id/share', generateShareLink);

module.exports = router;