const participants = [];
let participantIdCounter = 1;

const Participant = {
    async create(data) {
        const participant = { id: participantIdCounter++, ...data };
        participants.push(participant);
        return participant;
    },
    async find(query = {}) {
        return participants.filter(p => {
            for (let key in query) {
                if (p[key] !== query[key]) return false;
            }
            return true;
        });
    },
    async getAll() {
        return participants;
    },
    async updateEvent(req, res) {
        try {
            if (!req.user || req.user.role !== 'organizer') {
                return res.status(403).json({ message: 'Only organizers can update events.' });
            }
            // Optionally, check if req.user.id === event.organizer
            const updatedEvent = await this.eventService.updateEvent(req.params.id, req.body);
            res.status(200).json(updatedEvent);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    async deleteEvent(req, res) {
        try {
            if (!req.user || req.user.role !== 'organizer') {
                return res.status(403).json({ message: 'Only organizers can delete events.' });
            }
            await this.eventService.deleteEvent(req.params.id);
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
};

module.exports = Participant;