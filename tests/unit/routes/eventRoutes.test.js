const request = require('supertest');
const express = require('express');
const eventRoutes = require('../../../src/routes/eventRoutes');

// Mock the controllers and middleware
jest.mock('../../../src/controllers/eventController', () => ({
    createEvent: jest.fn(),
    getEvents: jest.fn(),
    updateEvent: jest.fn(),
    deleteEvent: jest.fn()
}));

jest.mock('../../../src/controllers/participantController', () => ({
    registerForEvent: jest.fn(),
    getParticipants: jest.fn()
}));

jest.mock('../../../src/middlewares/authMiddleware', () => {
    return jest.fn((req, res, next) => {
        // Mock successful authentication
        req.user = {
            id: 'user123',
            email: 'test@example.com',
            role: 'organizer'
        };
        next();
    });
});

const eventController = require('../../../src/controllers/eventController');
const participantController = require('../../../src/controllers/participantController');
const authMiddleware = require('../../../src/middlewares/authMiddleware');

describe('Event Routes', () => {
    let app;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create Express app and mount routes
        app = express();
        app.use(express.json());
        app.use('/api/events', eventRoutes);
    });

    describe('POST /api/events', () => {
        it('should create an event successfully', async () => {
            // Arrange
            const eventData = {
                title: 'Test Event',
                description: 'A test event',
                startDate: '2024-01-01T10:00:00Z',
                endDate: '2024-01-01T12:00:00Z',
                maxParticipants: 100
            };

            const mockResponse = {
                id: 'event123',
                ...eventData,
                organizerId: 'user123',
                isActive: true
            };

            eventController.createEvent.mockImplementation((req, res) => {
                res.status(201).json(mockResponse);
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(eventData)
                .expect(201);

            // Assert
            expect(response.body).toEqual(mockResponse);
            expect(authMiddleware).toHaveBeenCalled();
            expect(eventController.createEvent).toHaveBeenCalledWith(
                expect.objectContaining({ 
                    body: eventData,
                    user: expect.objectContaining({ id: 'user123' })
                }),
                expect.any(Object)
            );
        });

        it('should handle event creation validation errors', async () => {
            // Arrange
            const invalidEventData = {
                title: 'Test Event'
                // Missing required fields
            };

            const errorMessage = 'Description and dates are required.';

            eventController.createEvent.mockImplementation((req, res) => {
                res.status(400).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(invalidEventData)
                .expect(400);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
            expect(authMiddleware).toHaveBeenCalled();
        });

        it('should handle database errors during event creation', async () => {
            // Arrange
            const eventData = {
                title: 'Test Event',
                description: 'A test event',
                startDate: '2024-01-01T10:00:00Z',
                endDate: '2024-01-01T12:00:00Z'
            };

            const errorMessage = 'Database error occurred.';

            eventController.createEvent.mockImplementation((req, res) => {
                res.status(500).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(eventData)
                .expect(500);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should pass authentication to event creation', async () => {
            // Arrange
            const eventData = {
                title: 'Test Event',
                description: 'A test event'
            };

            eventController.createEvent.mockImplementation((req, res) => {
                res.status(201).json({ message: 'Event created successfully.' });
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(eventData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(authMiddleware).toHaveBeenCalled();
            expect(eventController.createEvent).toHaveBeenCalled();
        });
    });

    describe('GET /api/events', () => {
        it('should get all events successfully', async () => {
            // Arrange
            const mockEvents = [
                {
                    id: 'event1',
                    title: 'Event 1',
                    description: 'First event',
                    organizerId: 'user123',
                    isActive: true
                },
                {
                    id: 'event2',
                    title: 'Event 2',
                    description: 'Second event',
                    organizerId: 'user456',
                    isActive: true
                }
            ];

            eventController.getEvents.mockImplementation((req, res) => {
                res.status(200).json(mockEvents);
            });

            // Act
            const response = await request(app)
                .get('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual(mockEvents);
            expect(authMiddleware).toHaveBeenCalled();
            expect(eventController.getEvents).toHaveBeenCalled();
        });

        it('should return empty array when no events exist', async () => {
            // Arrange
            eventController.getEvents.mockImplementation((req, res) => {
                res.status(200).json([]);
            });

            // Act
            const response = await request(app)
                .get('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual([]);
            expect(response.body).toHaveLength(0);
        });

        it('should handle database errors when fetching events', async () => {
            // Arrange
            const errorMessage = 'Failed to fetch events.';

            eventController.getEvents.mockImplementation((req, res) => {
                res.status(500).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .get('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .expect(500);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });
    });

    describe('PUT /api/events/:id', () => {
        it('should update an event successfully', async () => {
            // Arrange
            const eventId = 'event123';
            const updateData = {
                title: 'Updated Event Title',
                description: 'Updated description'
            };

            const mockUpdatedEvent = {
                id: eventId,
                ...updateData,
                organizerId: 'user123',
                isActive: true
            };

            eventController.updateEvent.mockImplementation((req, res) => {
                res.status(200).json(mockUpdatedEvent);
            });

            // Act
            const response = await request(app)
                .put(`/api/events/${eventId}`)
                .set('Authorization', 'Bearer valid.token')
                .send(updateData)
                .expect(200);

            // Assert
            expect(response.body).toEqual(mockUpdatedEvent);
            expect(authMiddleware).toHaveBeenCalled();
            expect(eventController.updateEvent).toHaveBeenCalledWith(
                expect.objectContaining({ 
                    params: { id: eventId },
                    body: updateData
                }),
                expect.any(Object)
            );
        });

        it('should handle event not found during update', async () => {
            // Arrange
            const eventId = 'nonexistent';
            const updateData = { title: 'Updated Title' };

            const errorMessage = 'Event not found.';

            eventController.updateEvent.mockImplementation((req, res) => {
                res.status(404).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .put(`/api/events/${eventId}`)
                .set('Authorization', 'Bearer valid.token')
                .send(updateData)
                .expect(404);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle unauthorized access to update event', async () => {
            // Arrange
            const eventId = 'event123';
            const updateData = { title: 'Updated Title' };

            const errorMessage = 'Unauthorized to update this event.';

            eventController.updateEvent.mockImplementation((req, res) => {
                res.status(403).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .put(`/api/events/${eventId}`)
                .set('Authorization', 'Bearer valid.token')
                .send(updateData)
                .expect(403);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });
    });

    describe('DELETE /api/events/:id', () => {
        it('should delete an event successfully', async () => {
            // Arrange
            const eventId = 'event123';

            const mockResponse = {
                message: 'Event deleted successfully.',
                deletedCount: 1
            };

            eventController.deleteEvent.mockImplementation((req, res) => {
                res.status(200).json(mockResponse);
            });

            // Act
            const response = await request(app)
                .delete(`/api/events/${eventId}`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual(mockResponse);
            expect(authMiddleware).toHaveBeenCalled();
            expect(eventController.deleteEvent).toHaveBeenCalledWith(
                expect.objectContaining({ params: { id: eventId } }),
                expect.any(Object)
            );
        });

        it('should handle event not found during deletion', async () => {
            // Arrange
            const eventId = 'nonexistent';

            const errorMessage = 'Event not found.';

            eventController.deleteEvent.mockImplementation((req, res) => {
                res.status(404).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .delete(`/api/events/${eventId}`)
                .set('Authorization', 'Bearer valid.token')
                .expect(404);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle unauthorized access to delete event', async () => {
            // Arrange
            const eventId = 'event123';

            const errorMessage = 'Unauthorized to delete this event.';

            eventController.deleteEvent.mockImplementation((req, res) => {
                res.status(403).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .delete(`/api/events/${eventId}`)
                .set('Authorization', 'Bearer valid.token')
                .expect(403);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });
    });

    describe('Route Not Found', () => {
        it('should return 404 for non-existent routes', async () => {
            // Act & Assert
            await request(app)
                .get('/api/events/nonexistent/route')
                .set('Authorization', 'Bearer valid.token')
                .expect(404);
        });

        it('should return 404 for wrong HTTP method', async () => {
            // Act & Assert
            await request(app)
                .patch('/api/events/event123')
                .set('Authorization', 'Bearer valid.token')
                .expect(404);
        });
    });

    describe('Request Validation', () => {
        it('should handle large request bodies', async () => {
            // Arrange
            const largeEventData = {
                title: 'a'.repeat(10000),
                description: 'b'.repeat(10000),
                startDate: '2024-01-01T10:00:00Z',
                endDate: '2024-01-01T12:00:00Z'
            };

            eventController.createEvent.mockImplementation((req, res) => {
                res.status(201).json({ message: 'Event created successfully.' });
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(largeEventData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(eventController.createEvent).toHaveBeenCalled();
        });

        it('should handle special characters in request body', async () => {
            // Arrange
            const specialEventData = {
                title: 'Event with special chars !@#$%^&*()',
                description: 'Description with special chars !@#$%^&*()',
                startDate: '2024-01-01T10:00:00Z',
                endDate: '2024-01-01T12:00:00Z'
            };

            eventController.createEvent.mockImplementation((req, res) => {
                res.status(201).json({ message: 'Event created successfully.' });
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(specialEventData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(eventController.createEvent).toHaveBeenCalled();
        });

        it('should handle malformed JSON', async () => {
            // Act & Assert
            await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .set('Content-Type', 'application/json')
                .send('invalid json')
                .expect(400);
        });
    });

    describe('Authentication Middleware Integration', () => {
        it('should pass user information to controllers', async () => {
            // Arrange
            const eventData = {
                title: 'Test Event',
                description: 'A test event'
            };

            eventController.createEvent.mockImplementation((req, res) => {
                expect(req.user).toEqual({
                    id: 'user123',
                    email: 'test@example.com',
                    role: 'organizer'
                });
                res.status(201).json({ message: 'Event created successfully.' });
            });

            // Act
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', 'Bearer valid.token')
                .send(eventData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(eventController.createEvent).toHaveBeenCalled();
        });
    });
});
