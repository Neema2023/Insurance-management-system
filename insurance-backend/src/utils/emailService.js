const nodemailer = require('nodemailer');

/**
 * Create reusable transporter
 * Uses Gmail SMTP with App Password
 */
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST, // smtp.gmail.com
    port: Number(process.env.EMAIL_PORT) || 465,
    secure: Number(process.env.EMAIL_PORT) === 465, // ✅ REQUIRED for Gmail 465
    auth: {
        user: process.env.EMAIL_USER, // nzaninka9@gmail.com
        pass: process.env.EMAIL_PASS // App Password
    },
    tls: {
        rejectUnauthorized: false // prevents TLS handshake issues on localhost
    },
    // Add timeout and connection settings
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,   // 10 seconds
    socketTimeout: 30000       // 30 seconds
});

/**

*
/
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Email transporter error:', error.message);
    } else {
        console.log('✅ Email transporter is ready');
    }
});

/**
 * Send Enrollment Email
 
 */
const sendEnrollmentEmail = async(to, firstName, enrollmentToken, isReminder = false) => {
    try {
        if (!to) throw new Error('Email recipient missing');

        const enrollmentLink = `${process.env.CLIENT_URL}/enrollment/complete?token=${enrollmentToken}`;

        const subject = isReminder ?
            'Reminder: Complete Your Enrollment' :
            'Welcome! Complete Your Enrollment';

        const html = `
            <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
                <h2>Hello ${firstName || ''},</h2>
                <p>
                    ${isReminder ? 'This is a reminder to' : 'Please'}
                    complete your insurance enrollment by clicking the button below.
                </p>
                <p style="text-align:center; margin:30px 0;">
                    <a href="${enrollmentLink}"
                       style="background:#4299e1;color:#fff;padding:10px 18px;
                       border-radius:6px;text-decoration:none;">
                        Complete Enrollment
                    </a>
                </p>
                <p><strong>Link will expire in 7 days.</strong></p>
            </div>
        `;

        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            text: `Open this link to complete enrollment: ${enrollmentLink}`,
            html
        });

        console.log(`✅ Enrollment email sent to ${to}`);
    } catch (error) {
        console.error('❌ Failed to send enrollment email:', error.message);
        throw error; // keeps existing error handling intact
    }
};

module.exports = { sendEnrollmentEmail };