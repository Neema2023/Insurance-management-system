const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { logUserAction } = require('../middleware/auditMiddleware');

/**
 * Register new user
 * POST /api/auth/register
 */
exports.register = async(req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        // Validation
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email and password'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Check if user exists
        const existing = await User.findOne({ email: email.toLowerCase().trim() });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'An account with this email already exists!'
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);

        // Create user
        const newUser = await User.create({
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            password: hashed,
            role: role && ['admin', 'hr', 'finance', 'employee', 'provider', 'fleet', 'faculity'].includes(role) ?
                role : 'employee'
        });

        const userObj = newUser.toObject();
        delete userObj.password;

        const token = generateToken({
            id: newUser._id,
            role: newUser.role
        });

        // Log registration action
        await logUserAction(req, {
            actionType: 'create',
            description: `New user registered: ${email}`,
            resource: 'Users',
            resourceId: newUser._id,
            status: 'success',
            details: {
                userEmail: email,
                userRole: newUser.role,
                registrationMethod: 'self-registration'
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Account created successfully! Welcome to NEEMA INSURANCE',
            user: userObj,
            token
        });
    } catch (err) {
        console.error('Register error:', err);

        // Log registration failure if req has user (though unlikely for registration)
        if (req.user) {
            await logUserAction(req, {
                actionType: 'create',
                description: `Failed registration attempt for: ${req.body.email}`,
                resource: 'Users',
                status: 'failed',
                details: { error: err.message }
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Server error during registration. Please try again.'
        });
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
exports.login = async(req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            // Log failed login attempt (no user found)
            await logUserAction(req, {
                actionType: 'login',
                description: `Failed login attempt for email: ${email} - User not found`,
                resource: 'Authentication',
                status: 'failed',
                details: { email: email, reason: 'User not found' }
            });

            return res.status(404).json({
                success: false,
                message: 'No account found with this email. Please create an account first!'
            });
        }

        if (user.isActive === false) {
            // Log failed login attempt (account deactivated)
            await logUserAction(req, {
                actionType: 'login',
                description: `Failed login attempt for ${user.email} - Account deactivated`,
                resource: 'Authentication',
                status: 'failed',
                details: { userId: user._id, reason: 'Account deactivated' }
            });

            return res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact administrator.'
            });
        }

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
            // Log failed login attempt (wrong password)
            await logUserAction(req, {
                actionType: 'login',
                description: `Failed login attempt for ${user.email} - Invalid password`,
                resource: 'Authentication',
                status: 'failed',
                details: { userId: user._id, reason: 'Invalid password' }
            });

            return res.status(401).json({
                success: false,
                message: 'Invalid email or password. Please try again!'
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const userObj = user.toObject();
        delete userObj.password;

        const token = generateToken({
            id: user._id,
            role: user.role
        });

        // Log successful login
        await logUserAction(req, {
            actionType: 'login',
            description: `${user.fullName} (${user.email}) logged into the system`,
            resource: 'Authentication',
            resourceId: user._id,
            status: 'success',
            details: {
                userRole: user.role,
                loginTime: new Date().toISOString()
            }
        });

        let welcomeMessage = `Login successful! Welcome ${user.fullName}`;
        switch (user.role) {
            case 'admin':
                welcomeMessage = `Login successful! Welcome to Admin Dashboard, ${user.fullName}!`;
                break;
            case 'hr':
                welcomeMessage = `Login successful! Welcome to HR Dashboard, ${user.fullName}!`;
                break;
            case 'finance':
                welcomeMessage = `Login successful! Welcome to Finance Dashboard, ${user.fullName}!`;
                break;
            case 'fleet':
                welcomeMessage = `Login successful! Welcome to Fleet Dashboard, ${user.fullName}!`;
                break;
            case 'faculity':
                welcomeMessage = `Login successful! Welcome to Faculity Dashboard, ${user.fullName}!`;
                break;
            case 'provider':
                welcomeMessage = `Login successful! Welcome to Provider Dashboard, ${user.fullName}!`;
                break;
            default:
                welcomeMessage = `Login successful! Welcome to Employee Dashboard, ${user.fullName}!`;
        }

        return res.json({
            success: true,
            message: welcomeMessage,
            token,
            user: userObj
        });
    } catch (err) {
        console.error('Login error:', err);

        // Log login error
        await logUserAction(req, {
            actionType: 'login',
            description: `Login error: ${err.message}`,
            resource: 'Authentication',
            status: 'failed',
            details: { error: err.message }
        });

        return res.status(500).json({
            success: false,
            message: 'Server error during login. Please try again.'
        });
    }
};

/**
 * Get current user
 * GET /api/auth/me
 */
exports.getMe = async(req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        res.json({
            success: true,
            user
        });
    } catch (err) {
        console.error('Get user error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

/**
 * Forgot password - WITH EMAIL SENDING
 * POST /api/auth/forgot-password
 */
exports.forgotPassword = async(req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide your email'
            });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        // For security, always return success even if email doesn't exist
        // This prevents email enumeration attacks
        if (!user) {
            return res.status(200).json({
                success: true,
                message: 'If an account exists with this email, you will receive reset instructions.'
            });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Save hashed token to database
        user.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.resetPasswordExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

        await user.save();

        // Create reset URL
        const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

        // Log password reset request
        await logUserAction(req, {
            actionType: 'update',
            description: `Password reset requested for ${user.email}`,
            resource: 'Users',
            resourceId: user._id,
            status: 'success',
            details: {
                resetRequested: true,
                tokenExpiry: user.resetPasswordExpire
            }
        });

        // Log for debugging
        console.log('=== PASSWORD RESET INFO ===');
        console.log('Email:', email);
        console.log('Reset Token:', resetToken);
        console.log('Reset URL:', resetUrl);
        console.log('===========================');

        // Try to send email
        try {
            await sendResetEmail(email, resetUrl, user.fullName);

            return res.status(200).json({
                success: true,
                message: 'Password reset instructions have been sent to your email.',
                resetUrl: resetUrl, // Always include reset URL
                debugInfo: process.env.NODE_ENV === 'development' ? { resetUrl } : undefined
            });

        } catch (emailError) {
            console.error('Email sending failed:', emailError);

            // Development fallback: Log reset URL to console
            if (process.env.NODE_ENV === 'development') {
                console.log('\n=== PASSWORD RESET INFO ===');
                console.log('Email:', user.email);
                console.log('Reset Token:', resetToken);
                console.log('Reset URL:', resetUrl);
                console.log('===========================\n');
                console.log('⚠️  Email sending failed, but you can use the URL above to test password reset in development mode.\n');
            }

            return res.status(200).json({
                success: true,
                message: 'Password reset link generated. Please use the reset link provided.',
                resetUrl: resetUrl, // Always include reset URL even when email fails
                emailError: process.env.NODE_ENV === 'development' ? emailError.message : 'Email service temporarily unavailable',
                debugInfo: process.env.NODE_ENV === 'development' ? {
                    resetUrl,
                    resetToken,
                    error: emailError.message
                } : undefined
            });
        }

    } catch (err) {
        console.error('Forgot password error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server error while processing forgot password'
        });
    }
};

/**
 * Send reset password email
 */
async function sendResetEmail(email, resetUrl, userName) {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            throw new Error('Email credentials are not configured');
        }

        // Create transporter
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST || 'smtp.gmail.com',
            port: Number(process.env.EMAIL_PORT) || 465,
            secure: Number(process.env.EMAIL_PORT) === 465,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            tls: {
                rejectUnauthorized: false
            },
            // Add timeout and connection settings
            connectionTimeout: 10000, // 10 seconds
            greetingTimeout: 10000, // 10 seconds
            socketTimeout: 30000 // 30 seconds
        });

        // Email content
        const mailOptions = {
            from: `"NEEMA INSURANCE" <${process.env.EMAIL_FROM || 'noreply@neema.com'}>`,
            to: email,
            subject: 'Password Reset Request - NEEMA INSURANCE',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #1e3c72; margin-bottom: 10px;">🛡️ NEEMA INSURANCE</h1>
                        <p style="color: #666;">Password Reset Request</p>
                    </div>
                    
                    <p>Hello ${userName || 'User'},</p>
                    
                    <p>You recently requested to reset your password for your NEEMA INSURANCE account. Click the button below to reset it:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" 
                           style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); 
                                  color: white; 
                                  padding: 14px 28px; 
                                  text-decoration: none; 
                                  border-radius: 8px; 
                                  font-weight: bold;
                                  display: inline-block;">
                            Reset Your Password
                        </a>
                    </div>
                    
                    <p>Or copy and paste this link into your browser:</p>
                    <p style="background-color: #f8f9fa; padding: 10px; border-radius: 5px; word-break: break-all;">
                        ${resetUrl}
                    </p>
                    
                    <p style="color: #666; font-size: 14px;">
                        <strong>Note:</strong> This password reset link is valid for 24 hours. If you didn't request a password reset, please ignore this email or contact support if you have concerns.
                    </p>
                    
                    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #888; font-size: 12px;">
                        <p>NEEMA INSURANCE Company Ltd.<br>
                        This is an automated message, please do not reply to this email.</p>
                    </div>
                </div>
            `,
            text: `Password Reset Request - NEEMA INSURANCE\n\nHello ${userName || 'User'},\n\nYou requested a password reset. Click this link to reset your password: ${resetUrl}\n\nThis link expires in 24 hours.\n\nIf you didn't request this, please ignore this email.`
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);
        console.log('Reset email sent:', info.messageId);

    } catch (error) {
        console.error('Failed to send email:', error);
        throw error;
    }
}

/**
 * Validate reset token
 * POST /api/auth/validate-reset-token
 */
exports.validateResetToken = async(req, res) => {
    try {
        let token = req.body.token || req.query.token || '';
        token = typeof token === 'string' ? token.trim() : Array.isArray(token) ? token[0].trim() : '';

        console.log('Validating token:', token ? `${token.substring(0, 20)}...` : 'No token');

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Reset token is required'
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        console.log('Hashed token for validation:', `${hashedToken.substring(0, 20)}...`);

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            console.log('Token not found or expired');
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        console.log('Token valid for user:', user.email);

        return res.status(200).json({
            success: true,
            message: 'Token is valid',
            email: user.email
        });
    } catch (err) {
        console.error('Validate token error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server error while validating token'
        });
    }
};

/**
 * Reset password with token (preferred method)
 * POST /api/auth/reset-password
 */
exports.resetPasswordWithToken = async(req, res) => {
    try {
        let token = req.body.token || req.query.token || '';
        const { newPassword } = req.body;
        token = typeof token === 'string' ? token.trim() : Array.isArray(token) ? token[0].trim() : '';

        console.log('Reset password request:', {
            token: token ? `${token.substring(0, 20)}...` : 'No token',
            hasPassword: !!newPassword
        });

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        // Check if new password is same as old
        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password cannot be the same as old password'
            });
        }

        // Update password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        // Clear reset token
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        // Log password reset success
        await logUserAction(req, {
            actionType: 'update',
            description: `Password reset successful for ${user.email}`,
            resource: 'Users',
            resourceId: user._id,
            status: 'success',
            details: {
                passwordReset: true,
                resetTime: new Date().toISOString()
            }
        });

        console.log('Password reset successful for user:', user.email);

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully! You can now login with your new password.'
        });
    } catch (err) {
        console.error('Reset password error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server error while resetting password'
        });
    }
};

/**
 * Reset password (using token in URL) - For backward compatibility
 * POST /api/auth/reset-password/:token
 */
exports.resetPassword = async(req, res) => {
    try {
        const { password } = req.body;
        const { token } = req.params;

        console.log('Reset Password (URL token):', {
            token: token ? `${token.substring(0, 20)}...` : 'No token',
            hasPassword: !!password
        });

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide new password'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Reset token is required'
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        // Check if new password is same as old
        const isSamePassword = await bcrypt.compare(password, user.password);
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password cannot be the same as old password'
            });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        // Log password reset success
        await logUserAction(req, {
            actionType: 'update',
            description: `Password reset successful for ${user.email}`,
            resource: 'Users',
            resourceId: user._id,
            status: 'success',
            details: {
                passwordReset: true,
                resetMethod: 'URL token'
            }
        });

        return res.status(200).json({
            success: true,
            message: 'Password reset successful. You can now login.'
        });
    } catch (err) {
        console.error('Reset password error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server error while resetting password'
        });
    }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
exports.logout = async(req, res) => {
    try {
        if (req.user) {
            // Log logout action
            await logUserAction(req, {
                actionType: 'logout',
                description: `${req.user.fullName || req.user.email} logged out of the system`,
                resource: 'Authentication',
                resourceId: req.user._id,
                status: 'success',
                details: {
                    logoutTime: new Date().toISOString()
                }
            });
        }

        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (err) {
        console.error('Logout error:', err);
        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    }
};

/**
 * Debug endpoint to check reset token status
 * GET /api/auth/debug-token/:email
 */
exports.debugResetToken = async(req, res) => {
    try {
        const { email } = req.params;

        const user = await User.findOne({ email: email.toLowerCase().trim() })
            .select('email resetPasswordToken resetPasswordExpire fullName');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const currentTime = Date.now();
        const isExpired = user.resetPasswordExpire ? user.resetPasswordExpire < currentTime : true;
        const timeRemaining = user.resetPasswordExpire ? Math.round((user.resetPasswordExpire - currentTime) / 1000 / 60) : 0;

        return res.status(200).json({
            success: true,
            user: {
                email: user.email,
                fullName: user.fullName,
                hasResetToken: !!user.resetPasswordToken,
                resetTokenPresent: user.resetPasswordToken ? `${user.resetPasswordToken.substring(0, 20)}...` : null,
                expiresAt: user.resetPasswordExpire ? new Date(user.resetPasswordExpire).toISOString() : null,
                currentTime: new Date(currentTime).toISOString(),
                isExpired: isExpired,
                timeRemaining: timeRemaining > 0 ? `${timeRemaining} minutes` : 'Expired',
                isValid: !!user.resetPasswordToken && !isExpired
            }
        });
    } catch (err) {
        console.error('Debug error:', err);
        return res.status(500).json({
            success: false,
            message: 'Debug error'
        });
    }
};