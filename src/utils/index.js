const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');

const sendEmailNotification = async (to, subject, text) => {
    const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject,
        text,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully');
    } catch (error) {
        if (process.env.NODE_ENV === 'development') {
            console.error('Error sending email:', error);
            console.log('Email sending failed in development mode, but continuing... bypassed');
        } else {
            throw error;
        }
    }
};

const generateUniqueId = () => {
    return uuidv4();
};

module.exports = {
    sendEmailNotification,
    generateUniqueId,
};