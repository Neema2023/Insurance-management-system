const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// @desc    Upload documents
// @route   POST /api/documents/upload
// @access  Private
exports.uploadDocuments = async(req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        const { types, descriptions, relatedTo } = req.body;
        const uploadedDocuments = [];

        for (let i = 0; i < req.files.length; i++) {
            const file = req.files[i];
            const documentType = (types && types[i]) || 'other';
            const description = (descriptions && descriptions[i]) || '';

            const document = new Document({
                fileName: file.filename,
                originalName: file.originalname,
                fileSize: file.size,
                mimeType: file.mimetype,
                filePath: file.path,
                documentType,
                description,
                uploadedBy: req.user._id,
                uploadedByRole: req.user.role,
                status: 'pending'
            });

            // Add related entity if provided
            if (relatedTo && relatedTo.entityType && relatedTo.entityId) {
                document.relatedTo = {
                    entityType: relatedTo.entityType,
                    entityId: relatedTo.entityId
                };
            }

            await document.save();
            uploadedDocuments.push(document);
        }

        return res.status(201).json({
            success: true,
            message: `${uploadedDocuments.length} document(s) uploaded successfully`,
            documents: uploadedDocuments
        });
    } catch (error) {
        console.error('Upload error:', error);

        // Clean up uploaded files if database save fails
        if (req.files) {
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
            message: 'Error uploading documents',
            error: error.message
        });
    }
};

// @desc    Get all documents for provider
// @route   GET /api/documents/provider
// @access  Private (Provider only)
exports.getProviderDocuments = async(req, res) => {
    try {
        console.log('Fetching documents for user:', req.user._id);
        console.log('User role:', req.user.role);

        // Check if Document model is properly imported
        if (!Document) {
            console.error('Document model is not defined');
            return res.status(500).json({
                success: false,
                message: 'Document model not initialized'
            });
        }

        const documents = await Document.find({
                uploadedBy: req.user._id,
                uploadedByRole: 'provider'
            })
            .sort({ createdAt: -1 })
            .populate('uploadedBy', 'name email');

        console.log(`Found ${documents.length} documents`);

        return res.json({
            success: true,
            count: documents.length,
            documents
        });
    } catch (error) {
        console.error('Error fetching documents:', error);
        console.error('Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name
        });
        return res.status(500).json({
            success: false,
            message: 'Error fetching documents',
            error: error.message
        });
    }
};

// @desc    Get document by ID
// @route   GET /api/documents/:id
// @access  Private
exports.getDocumentById = async(req, res) => {
    try {
        const document = await Document.findById(req.params.id)
            .populate('uploadedBy', 'name email')
            .populate('verifiedBy', 'name email');

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user has access to this document
        if (document.uploadedBy.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        return res.json({
            success: true,
            document
        });
    } catch (error) {
        console.error('Error fetching document:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching document',
            error: error.message
        });
    }
};

// @desc    Download document
// @route   GET /api/documents/download/:id
// @access  Private
exports.downloadDocument = async(req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user has access to this document
        if (document.uploadedBy.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin' &&
            !document.isPublic) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Check if file exists
        if (!fs.existsSync(document.filePath)) {
            return res.status(404).json({
                success: false,
                message: 'File not found on server'
            });
        }

        res.download(document.filePath, document.originalName);
    } catch (error) {
        console.error('Error downloading document:', error);
        return res.status(500).json({
            success: false,
            message: 'Error downloading document',
            error: error.message
        });
    }
};

// @desc    Update document metadata
// @route   PUT /api/documents/:id
// @access  Private
exports.updateDocument = async(req, res) => {
    try {
        const { description, documentType, tags, status } = req.body;
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user owns this document
        if (document.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Update fields
        if (description !== undefined) document.description = description;
        if (documentType !== undefined) document.documentType = documentType;
        if (tags !== undefined) document.tags = tags;

        // Only admin can update status
        if (status !== undefined && req.user.role === 'admin') {
            document.status = status;
            if (status === 'verified') {
                document.verifiedBy = req.user._id;
                document.verifiedAt = new Date();
            }
        }

        await document.save();

        return res.json({
            success: true,
            message: 'Document updated successfully',
            document
        });
    } catch (error) {
        console.error('Error updating document:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating document',
            error: error.message
        });
    }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
exports.deleteDocument = async(req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user owns this document
        if (document.uploadedBy.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Delete file from filesystem
        try {
            if (fs.existsSync(document.filePath)) {
                fs.unlinkSync(document.filePath);
            }
        } catch (fileError) {
            console.error('Error deleting file:', fileError);
        }

        // Delete from database
        await document.deleteOne();

        return res.json({
            success: true,
            message: 'Document deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting document:', error);
        return res.status(500).json({
            success: false,
            message: 'Error deleting document',
            error: error.message
        });
    }
};

// @desc    Generate share link
// @route   POST /api/documents/:id/share
// @access  Private
exports.generateShareLink = async(req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user owns this document
        if (document.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const shareToken = document.generateShareToken();
        await document.save();

        const shareUrl = `${req.protocol}://${req.get('host')}/api/documents/shared/${shareToken}`;

        return res.json({
            success: true,
            shareUrl,
            shareToken,
            expiresAt: document.shareExpiry
        });
    } catch (error) {
        console.error('Error generating share link:', error);
        return res.status(500).json({
            success: false,
            message: 'Error generating share link',
            error: error.message
        });
    }
};

// @desc    Access shared document
// @route   GET /api/documents/shared/:token
// @access  Public
exports.accessSharedDocument = async(req, res) => {
    try {
        const document = await Document.findOne({
            shareToken: req.params.token,
            shareExpiry: { $gt: new Date() }
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Invalid or expired share link'
            });
        }

        // Check if file exists
        if (!fs.existsSync(document.filePath)) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        res.download(document.filePath, document.originalName);
    } catch (error) {
        console.error('Error accessing shared document:', error);
        return res.status(500).json({
            success: false,
            message: 'Error accessing document',
            error: error.message
        });
    }
};

// @desc    Get document stats
// @route   GET /api/documents/stats
// @access  Private
exports.getDocumentStats = async(req, res) => {
    try {
        const stats = await Document.aggregate([{
                $match: {
                    uploadedBy: new mongoose.Types.ObjectId(req.user._id),
                    uploadedByRole: req.user.role
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    totalSize: { $sum: '$fileSize' },
                    policy: {
                        $sum: { $cond: [{ $eq: ['$documentType', 'policy'] }, 1, 0] }
                    },
                    claim: {
                        $sum: { $cond: [{ $eq: ['$documentType', 'claim'] }, 1, 0] }
                    },
                    certificate: {
                        $sum: { $cond: [{ $eq: ['$documentType', 'certificate'] }, 1, 0] }
                    },
                    report: {
                        $sum: { $cond: [{ $eq: ['$documentType', 'report'] }, 1, 0] }
                    },
                    verified: {
                        $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                    }
                }
            }
        ]);

        const result = stats[0] || {
            total: 0,
            totalSize: 0,
            policy: 0,
            claim: 0,
            certificate: 0,
            report: 0,
            verified: 0,
            pending: 0,
            rejected: 0
        };

        return res.json({
            success: true,
            stats: result
        });
    } catch (error) {
        console.error('Error getting document stats:', error);
        return res.status(500).json({
            success: false,
            message: 'Error getting document stats',
            error: error.message
        });
    }
};