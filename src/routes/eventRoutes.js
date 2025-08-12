const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController.js');
const participantController = require('../controllers/participantController.js');
const authMiddleware = require('../middlewares/authMiddleware.js');

// All event routes require authentication
router.post('/', authMiddleware, function (req, res) {
  eventController.createEvent(req, res);
});

router.get('/', authMiddleware, function (req, res) {
  eventController.getEvents(req, res);
});

router.put('/:id', authMiddleware, function (req, res) {
  eventController.updateEvent(req, res);
});

router.delete('/:id', authMiddleware, function (req, res) {
  eventController.deleteEvent(req, res);
});


module.exports = router;