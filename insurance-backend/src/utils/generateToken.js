const jwt = require('jsonwebtoken');

const generateToken = (payload) => {
    const secret = process.env.JWT_SECRET;
    const options = {
        expiresIn: process.env.JWT_EXPIRE || '30d',
        issuer: 'neema-insurance-system',
        subject: 'user-authentication'
    };

    const token = jwt.sign(payload, secret, options);
    return token;
};

module.exports = generateToken;