require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Fix MaxListenersExceededWarning
require('events').EventEmitter.defaultMaxListeners = 20;

// ===== Routes =====
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/admin');
const roleRoutes = require('./routes/roleRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const userPermissionRoutes = require('./routes/userPermissionRoutes');
const auditLogRoutes = require('./routes/auditLogRoutes');
const profileRoutes = require('./routes/profileRoutes');
const systemConfigRoutes = require('./routes/systemConfig');
const hrRoutes = require('./routes/hrRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const policyRoutes = require('./routes/policyRoutes');
const coverageRoutes = require('./routes/coverageRoutes')
const financeRoutes = require('./routes/financeRoutes');
const providerRoutes = require('./routes/providerRoutes')
const claimRoutes = require('./routes/claimRoutes');
const claimHRRoutes = require('./routes/claimHRRoutes');
const claimProviderRoutes = require('./routes/claimProviderRoutes');
const adminDashboardRoutes = require('./routes/adminDashboard');
const financePolicyRoutes = require('./routes/financePolicyRoutes');
const financeReportsRoutes = require('./routes/financeReportsRoutes');
const financePaymentRoutes = require('./routes/financePaymentRoutes');
const financeInvoiceRoutes = require('./routes/financeInvoiceRoutes');
const financeVendorRoutes = require('./routes/financeVendorRoutes');
const financeBudgetRoutes = require('./routes/financeBudgetRoutes');
const financeReconciliationRoutes = require('./routes/financeReconciliationRoutes');
const documentRoutes = require('./routes/documentRoutes');
const supportRoutes = require('./routes/supportRoutes');
const providerProfileRoutes = require('./routes/providerProfileRoutes');

const auditLogger = require('./middleware/auditLogger');
const { protect } = require('./middleware/auth');
const { auditMiddleware } = require('./middleware/auditMiddleware');

// ===== App init =====
const app = express();

// ===== Create upload directories if they don't exist =====
const uploadDirs = [
    path.join(__dirname, 'uploads/avatars'),
    path.join(__dirname, 'uploads/documents'),
    path.join(__dirname, 'uploads/support'),
    path.join(__dirname, 'uploads/temp')
];

uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Created upload directory: ${dir}`);
    }
});

// Log the upload directories for debugging
console.log('📁 Upload directories:');
uploadDirs.forEach(dir => {
    console.log(`   - ${dir} (${fs.existsSync(dir) ? '✅ exists' : '❌ missing'})`);
});

// ===== Global middlewares =====
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(compression());
app.use(morgan('dev'));

// ===== Serve static files from uploads directory =====
const uploadsPath = path.join(__dirname, 'uploads');
console.log(`📁 Serving static files from: ${uploadsPath}`);
app.use('/uploads', express.static(uploadsPath));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ===== Rate Limiting =====
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests from this IP, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// ===== Debug Routes =====
app.get('/api/debug/server-test', (req, res) => {
    res.json({ success: true, message: 'Server is working!', timestamp: new Date().toISOString() });
});

app.get('/api/debug/token-test', (req, res) => {
    if (!req.headers.authorization) return res.json({ success: false, message: 'No authorization header found' });
    res.json({ success: true, message: 'Token received', hasBearer: req.headers.authorization.startsWith('Bearer') });
});

app.get('/api/debug/protect-test', protect, (req, res) => {
    res.json({
        success: true,
        message: 'Protect middleware working!',
        user: req.user ? { id: req.user._id, email: req.user.email, role: req.user.role } : 'NO USER IN REQUEST'
    });
});

app.get('/api/debug/check-file/:type/:filename', protect, (req, res) => {
    const { type, filename } = req.params;
    const filePath = path.join(__dirname, 'uploads', type, filename);
    const exists = fs.existsSync(filePath);
    res.json({ success: true, filePath, exists, type, filename, fullPath: filePath, directory: __dirname });
});

// ===== IMPORTANT: Route Ordering - More specific routes first =====

// Auth routes (no auth required)
app.use('/api/auth', authRoutes);

// Public routes
app.use('/api/coverage', coverageRoutes);

// ===== ENROLLMENT ROUTES - MUST BE BEFORE PROTECTED ROUTES =====
// These routes are public and handle their own security via enrollment tokens
app.use('/api/enrollments', enrollmentRoutes);

// ===== PROTECTED ROUTES WITH AUDIT LOGGING =====
// All protected routes below require authentication

// User & Permission Management Routes
app.use('/api/admin', protect, auditMiddleware(), adminRoutes);
app.use('/api/roles', protect, auditMiddleware(), roleRoutes);
app.use('/api/permissions', protect, auditMiddleware(), permissionRoutes);
app.use('/api/user-permissions', protect, auditMiddleware(), userPermissionRoutes);
app.use('/api/audit-logs', protect, auditMiddleware(), auditLogRoutes);
app.use('/api', protect, auditMiddleware(), profileRoutes);
app.use('/api/system-config', protect, auditMiddleware(), systemConfigRoutes);

// HR routes
app.use('/api/hr', protect, auditMiddleware(), hrRoutes);
app.use('/api/employee', protect, auditMiddleware(), employeeRoutes);
app.use("/api/hr/reports", protect, auditMiddleware(), require("./routes/hrReportRoutes"));

// Policy routes
app.use('/api/policy-types', require('./routes/policyTypeRoutes'));
app.use('/api/policies', protect, auditMiddleware(), policyRoutes);

// Claims routes
app.use('/api/claims', protect, auditMiddleware(), claimRoutes);
app.use('/api/claimHR', protect, auditMiddleware(), claimHRRoutes);
app.use('/api/claimProvider', protect, auditMiddleware(), claimProviderRoutes);

// Provider routes
app.use('/api/provider', protect, auditMiddleware(), providerRoutes);
app.use('/api/provider/profile', protect, auditMiddleware(), providerProfileRoutes);

// Document and support routes
app.use('/api/documents', protect, auditMiddleware(), documentRoutes);
app.use('/api/support', protect, auditMiddleware(), supportRoutes);

// Admin dashboard
app.use('/api/admin', protect, auditMiddleware(), adminDashboardRoutes);

// ===== FINANCE ROUTES WITH AUDIT LOGGING =====
app.use('/api/finance/payments', protect, auditMiddleware(), financePaymentRoutes);
app.use('/api/finance/policies', protect, auditMiddleware(), financePolicyRoutes);
app.use('/api/finance/invoices', protect, auditMiddleware(), financeInvoiceRoutes);
app.use('/api/finance/vendors', protect, auditMiddleware(), financeVendorRoutes);
app.use('/api/finance/budget', protect, auditMiddleware(), financeBudgetRoutes);
app.use('/api/finance/reconciliation', protect, auditMiddleware(), financeReconciliationRoutes);
app.use('/api/finance/reports', protect, auditMiddleware(), financeReportsRoutes);
app.use('/api/finance', protect, auditMiddleware(), financeRoutes);

// ===== Audit Logger (should be after all routes) =====
app.use(auditLogger);

// ===== Test route =====
app.get('/api/test', (req, res) => {
    res.json({ success: true, message: 'API is working!', timestamp: new Date().toISOString(), environment: process.env.NODE_ENV });
});

// ===== Protected user profile =====
app.get('/api/me', protect, auditMiddleware(), (req, res) => {
    res.json({ success: true, message: 'User profile retrieved successfully', user: req.user || { message: 'User data placeholder' } });
});

// ===== Health check (no audit logging) =====
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'NEEMA Insurance API is running! 🚀',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0',
        uploads: {
            path: uploadsPath,
            exists: fs.existsSync(uploadsPath),
            avatars: fs.existsSync(path.join(uploadsPath, 'avatars'))
        }
    });
});

// ===== 404 Handler =====
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ===== Global Error Handler =====
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(val => val.message);
        return res.status(400).json({ success: false, message: 'Validation Error', errors: messages });
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({ success: false, message: `${field} already exists` });
    }
    if (err.name === 'JsonWebTokenError') return res.status(401).json({ success: false, message: 'Invalid token' });
    if (err.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Token expired' });
    res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error' });
});

// ===== Connect MongoDB =====
const connectDB = async() => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📊 Database: ${conn.connection.name}`);
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        process.exit(1);
    }
};

// ===== Start server =====
const PORT = process.env.PORT || 5000;
const startServer = async() => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`\n🚀 NEEMA Insurance Server Started`);
            console.log(`📍 Port: ${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
            console.log(`🔗 Backend URL: http://localhost:${PORT}`);
            console.log(`👤 JWT Secret: ${process.env.JWT_SECRET ? '✅ Set' : '❌ Missing'}`);
            console.log(`💡 Frontend: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
            console.log(`📁 Upload directories:`);
            console.log(`   - ${path.join(__dirname, 'uploads')}`);
            console.log(`   - ${path.join(__dirname, 'uploads/avatars')}`);
            console.log(`   - ${path.join(__dirname, 'uploads/documents')}`);
            console.log(`   - ${path.join(__dirname, 'uploads/support')}`);
            console.log(`\n🔐 Permission Routes:`);
            console.log(`   ✅ GET    /api/user-permissions/users-with-permissions`);
            console.log(`   ✅ GET    /api/user-permissions/available-permissions`);
            console.log(`   ✅ GET    /api/user-permissions/user/:userId/permissions`);
            console.log(`   ✅ POST   /api/user-permissions/user/:userId/permissions`);
            console.log(`   ✅ POST   /api/user-permissions/initialize`);
            console.log(`\n📍 Public Routes (No Auth Required):`);
            console.log(`   ✅ GET    /api/enrollments/validate-token`);
            console.log(`   ✅ POST   /api/enrollments/coverage`);
            console.log(`\n💰 Finance Routes:`);
            console.log(`   - /api/finance/payments ✅`);
            console.log(`   - /api/finance/policies ✅`);
            console.log(`   - /api/finance/invoices ✅`);
            console.log(`   - /api/finance/vendors ✅`);
            console.log(`   - /api/finance/budget ✅`);
            console.log(`   - /api/finance/reconciliation ✅`);
            console.log(`   - /api/finance/reports ✅`);
            console.log(`   - /api/finance ✅ (general)`);
            console.log(`\n📝 Audit Logging:`);
            console.log(`   ✅ All user activities will be logged`);
            console.log(`   ✅ GET, POST, PUT, DELETE operations tracked`);
            console.log(`   ✅ All modules: HR, Finance, Claims, Policies, etc.`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();