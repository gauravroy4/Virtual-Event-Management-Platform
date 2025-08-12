const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { sendEmailNotification } = require('../utils/index.js');

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

class UserService {
    constructor(userModel) {
        this.userModel = userModel;
    }

    async register(userData) {
        let { name, email, password, role } = userData;
        if (!name || !email || !password) {
            throw new Error('Name, email, and password are required.');
        }
        // Default role to 'attendee' if not provided or invalid
        if (role !== 'organizer') {
            role = 'attendee';
        }

        const existingUser = await this.userModel.findOne({ email });
        if (existingUser) {
            throw new Error('User already exists.');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await this.userModel.create({
            name,
            email,
            password: hashedPassword,
            role,
        });

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        // Send welcome email
        let emailSent = false;
        try {
            await sendEmailNotification(
                email,
                'Welcome to Virtual Event Platform!',
                `Hello ${name},\n\nWelcome to our Virtual Event Platform! Your registration was successful.\n\nBest regards,\nVirtual Event Team`
            );
            emailSent = true;
        } catch (error) {
            console.error('Failed to send welcome email:', error);
            emailSent = false;
        }

        return { user, token, emailSent };
    }

    async login(credentials) {
        const { email, password } = credentials;
        if (!email || !password) {
            throw new Error('Email and password required.');
        }

        const user = await this.userModel.findOne({ email });
        if (!user) {
            throw new Error('Invalid credentials.');
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new Error('Invalid credentials.');
        }

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        return { user, token };
    }

    async getProfile(userId) {
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new Error('User not found.');
        }
        const { password, ...profile } = user;
        return profile;
    }
}

module.exports = UserService;