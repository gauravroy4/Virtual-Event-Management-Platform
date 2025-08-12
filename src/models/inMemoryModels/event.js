const events = [];
let eventIdCounter = 1;

const Event = {
    async create(data) {
        const event = { id: eventIdCounter++, participants: [], ...data };
        events.push(event);
        return event;
    },
    async findById(id) {
        return events.find(e => e.id === id);
    },
    async find(query = {}) {
        return events.filter(e => {
            for (let key in query) {
                if (e[key] !== query[key]) return false;
            }
            return true;
        });
    },
    async update(id, data) {
        const event = events.find(e => e.id.toString() === id);
        if (event) Object.assign(event, data);
        return event;
    },
    async delete(id) {
        const idx = events.findIndex(e => e.id === id);
        if (idx !== -1) events.splice(idx, 1);
    },
    async getAll() {
        return events;
    }
};

module.exports = Event;