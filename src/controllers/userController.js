const dotenv = require('dotenv');
const { User } = require('../models/index.js');
const UserService = require('../services/userService.js');

dotenv.config();

class UserController {
    constructor(userService) {
        this.userService = userService;
    }

    async register(req, res) {
        try {
            const { user, token, emailSent } = await this.userService.register(req.body);
            return res.status(201).json({ 
                message: 'User registered successfully.', 
                token,
                emailSent 
            });
        } catch (err) {
            return res.status(400).json({ message: err.message });
        }
    }

    async login(req, res) {
        try {
            const { user, token } = await this.userService.login(req.body);
            return res.status(200).json({ message: 'Login successful.', token });
        } catch (err) {
            return res.status(401).json({ message: err.message });
        }
    }

    async getProfile(req, res) {
        try {
            const profile = await this.userService.getProfile(req.user.id);
            return res.status(200).json(profile);
        } catch (err) {
            return res.status(404).json({ message: err.message });
        }
    }
}

// Export an instance, passing the service
module.exports = new UserController(new UserService(User));