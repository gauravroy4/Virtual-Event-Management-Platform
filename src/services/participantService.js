class ParticipantService {
    constructor(participantModel) {
        this.participantModel = participantModel;
    }

    async registerParticipant(eventId, userId) {
        const participant = await this.participantModel.create({ userId, eventId });
        return participant;
    }

    async getParticipantsByEvent(eventId) {
        const participants = await this.participantModel.find({ eventId });
        return participants;
    }
}

module.exports = ParticipantService;