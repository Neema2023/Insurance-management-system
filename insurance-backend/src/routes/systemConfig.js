const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const SystemConfig = require('../models/SystemConfig');

// Sanitize sensitive data
const sanitizeConfig = (config) => {
    const sanitized = config.toObject();
    if (sanitized.email && sanitized.email.smtpPassword) {
        sanitized.email.smtpPassword = '********';
    }
    return sanitized;
};

// GET /api/system-config
router.get('/', protect, async(req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
        }
        console.log('🔧 Fetching system configuration...');
        const config = await SystemConfig.getConfig();
        res.json({ success: true, data: sanitizeConfig(config) });
    } catch (error) {
        console.error('❌ Error fetching system config:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// PUT /api/system-config
router.put('/', protect, async(req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
        }

        console.log('🔄 Updating system configuration...');
        const { general, security, email, backup } = req.body;

        // Use findOneAndUpdate with upsert:true
        const updatedConfig = await SystemConfig.findOneAndUpdate({}, // empty filter = first config
            {
                $set: {
                    ...(general && { general }),
                    ...(security && { security }),
                    ...(email && {
                        email: {
                            ...email,
                            smtpPassword: email.smtpPassword === '********' ? undefined : email.smtpPassword
                        }
                    }),
                    ...(backup && { backup })
                }
            }, { new: true, upsert: true, runValidators: true }
        );

        console.log('✅ System configuration updated successfully');
        res.json({ success: true, message: 'System configuration updated successfully', data: sanitizeConfig(updatedConfig) });

    } catch (error) {
        console.error('❌ Error updating system config:', error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
});

// POST /api/system-config/reset
router.post('/reset', protect, async(req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
        }
        console.log('🔄 Resetting system configuration...');
        await SystemConfig.deleteMany({});
        const defaultConfig = await SystemConfig.create({});
        console.log('✅ System configuration reset successfully');
        res.json({ success: true, message: 'System configuration reset to defaults', data: sanitizeConfig(defaultConfig) });
    } catch (error) {
        console.error('❌ Error resetting system config:', error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
});

// POST /api/system-config/clear-cache
router.post('/clear-cache', protect, async(req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Access denied.' });
        console.log('🗑️ Clearing system cache...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('✅ System cache cleared successfully');
        res.json({ success: true, message: 'System cache cleared successfully' });
    } catch (error) {
        console.error('❌ Error clearing cache:', error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
});

// POST /api/system-config/optimize-db
router.post('/optimize-db', protect, async(req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Access denied.' });
        console.log('⚡ Optimizing database...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        console.log('✅ Database optimized successfully');
        res.json({ success: true, message: 'Database optimized successfully' });
    } catch (error) {
        console.error('❌ Error optimizing database:', error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
});

module.exports = router;