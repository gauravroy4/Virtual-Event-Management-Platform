const express = require('express');
const router = express.Router();
const participantController = require('../controllers/participantController.js');
const authMiddleware = require('../middlewares/authMiddleware.js');

// Route for registering a participant for an event
router.post('/:id/register', authMiddleware, function (req, res) {
  participantController.registerForEvent(req, res);
});

// Route for getting participants of an event
router.get('/:id/participants', authMiddleware, function (req, res) {
  participantController.getParticipants(req, res);
});


module.exports = router;