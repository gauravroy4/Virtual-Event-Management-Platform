const { Participant } = require('../models/index.js');
const ParticipantService = require('../services/participantService.js');

class ParticipantController {
    constructor(participantService) {
        this.participantService = participantService;
    }

    async registerForEvent(req, res) {
        try {
            const { id } = req.params; // Use 'id' for eventId from route
            const userId = req.user ? req.user.id : req.body.userId; // Prefer authenticated user
            const participant = await this.participantService.registerParticipant(id, userId);
            res.status(201).json(participant);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async getParticipants(req, res) {
        try {
            const { id } = req.params; // Use 'id' for eventId from route
            const participants = await this.participantService.getParticipantsByEvent(id);
            res.status(200).json(participants);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

// Export an instance for Express
module.exports = new ParticipantController(new ParticipantService(Participant));