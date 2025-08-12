class EventService {
    constructor(eventModel) {
        this.eventModel = eventModel;
    }

    async createEvent(eventData) {
        return await this.eventModel.create(eventData);
    }

    async updateEvent(id, eventData) {
        return await this.eventModel.update(id, eventData);
    }

    async deleteEvent(id) {
        return await this.eventModel.delete(id);
    }

    async getEvents() {
        return await this.eventModel.getAll();
    }
}

module.exports = EventService;