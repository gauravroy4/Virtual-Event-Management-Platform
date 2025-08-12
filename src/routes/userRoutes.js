const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController.js');

// Registration
router.post('/register', function (req, res) {
  userController.register(req, res);
});

// Login
router.post('/login', function (req, res) {
  userController.login(req, res);
});

// Profile (protected, add auth middleware if needed)
router.get('/profile', function (req, res) {
  userController.getProfile(req, res);
});

module.exports = router;