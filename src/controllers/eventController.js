const { Event } = require('../models/index.js');
const EventService = require('../services/eventService.js');

class EventController {
    constructor(eventService) {
        this.eventService = eventService;
    }

    async createEvent(req, res) {
        try {
            if (!req.user || req.user.role !== 'organizer') {
                return res.status(403).json({ message: 'Unauthorized Access. Only organizers can create events.' });
            }
            const eventData = req.body;
            eventData.organizer = req.user.id; // Track who created the event
            const newEvent = await this.eventService.createEvent(eventData);
            res.status(201).json(newEvent);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async updateEvent(req, res) {
        try {
            if (!req.user || req.user.role !== 'organizer') {
                return res.status(403).json({ message: 'Unauthorized Access. Only organizers can update events.' });
            }
            // Optionally, check if req.user.id === event.organizer
            const updatedEvent = await this.eventService.updateEvent(req.params.id, req.body);
            res.status(200).json(updatedEvent);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async deleteEvent(req, res) {
        try {
            if (!req.user || req.user.role !== 'organizer') {
                return res.status(403).json({ message: 'Unauthorized Access. Only organizers can delete events.' });
            }
            await this.eventService.deleteEvent(req.params.id);
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async getEvents(req, res) {
        try {
            const events = await this.eventService.getEvents();
            res.json(events);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

// Export an instance, passing the service
module.exports = new EventController(new EventService(Event));