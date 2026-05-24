const sendNotification = async(policy) => {
    const stakeholders = [
        policy.employeeId.email,
        policy.createdBy.toString(),
        'finance@company.com',
        'provider@insurance.com'
    ];

    stakeholders.forEach(email => {
        console.log(`Notification sent to: ${email} about policy ${policy._id}`);
    });
};

module.exports = { sendNotification };