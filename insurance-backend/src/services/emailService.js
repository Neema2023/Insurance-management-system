// Add this function to your email service:

const sendCancellationEmail = async(email, firstName, reason, notes = '') => {
    try {
        // If you're using a real email service (like SendGrid, AWS SES, etc.)
        // Add your email integration here

        // For now, just log it
        console.log('📧 Cancellation Email Details:', {
            to: email,
            subject: 'Insurance Enrollment Cancelled',
            employee: firstName,
            reason: reason,
            notes: notes,
            timestamp: new Date().toISOString()
        });

        // Simulate email sending
        return new Promise(resolve => {
            setTimeout(() => {
                console.log(`✅ Cancellation email sent to ${email}`);
                resolve(true);
            }, 100);
        });

    } catch (error) {
        console.error('❌ Error sending cancellation email:', error);
        throw error;
    }
};

// Also update your email service export:
module.exports = {
    sendEnrollmentEmail,
    sendCancellationEmail,
    // ... other email functions ...
};