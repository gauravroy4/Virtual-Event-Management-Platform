const request = require('supertest');
const express = require('express');
const participantRoutes = require('../../../src/routes/participantRoutes');

// Mock the controllers and middleware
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
            role: 'attendee'
        };
        next();
    });
});

const participantController = require('../../../src/controllers/participantController');
const authMiddleware = require('../../../src/middlewares/authMiddleware');

describe('Participant Routes', () => {
    let app;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create Express app and mount routes
        app = express();
        app.use(express.json());
        app.use('/api/events', participantRoutes);
    });

    describe('POST /api/events/:id/register', () => {
        it('should register a participant for an event successfully', async () => {
            // Arrange
            const eventId = 'event123';
            const registrationData = {
                userId: 'user123'
            };

            const mockResponse = {
                id: 'participant123',
                userId: 'user123',
                eventId: eventId,
                registrationDate: new Date().toISOString(),
                status: 'registered'
            };

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(201).json(mockResponse);
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(201);

            // Assert
            expect(response.body).toEqual(mockResponse);
            expect(authMiddleware).toHaveBeenCalled();
            expect(participantController.registerForEvent).toHaveBeenCalledWith(
                expect.objectContaining({ 
                    params: { id: eventId },
                    body: registrationData,
                    user: expect.objectContaining({ id: 'user123' })
                }),
                expect.any(Object)
            );
        });

        it('should handle event not found during registration', async () => {
            // Arrange
            const eventId = 'nonexistent';
            const registrationData = {
                userId: 'user123'
            };

            const errorMessage = 'Event not found.';

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(404).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(404);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
            expect(authMiddleware).toHaveBeenCalled();
        });

        it('should handle event already full during registration', async () => {
            // Arrange
            const eventId = 'event123';
            const registrationData = {
                userId: 'user123'
            };

            const errorMessage = 'Event is already full.';

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(400).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(400);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle user already registered for event', async () => {
            // Arrange
            const eventId = 'event123';
            const registrationData = {
                userId: 'user123'
            };

            const errorMessage = 'User is already registered for this event.';

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(400).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(400);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle database errors during registration', async () => {
            // Arrange
            const eventId = 'event123';
            const registrationData = {
                userId: 'user123'
            };

            const errorMessage = 'Database error occurred.';

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(500).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(500);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should pass authentication to participant registration', async () => {
            // Arrange
            const eventId = 'event123';
            const registrationData = {
                userId: 'user123'
            };

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(201).json({ message: 'Registration successful.' });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(authMiddleware).toHaveBeenCalled();
            expect(participantController.registerForEvent).toHaveBeenCalled();
        });

        it('should handle empty request body', async () => {
            // Arrange
            const eventId = 'event123';

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(400).json({ message: 'User ID is required.' });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send({})
                .expect(400);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(participantController.registerForEvent).toHaveBeenCalled();
        });
    });

    describe('GET /api/events/:id/participants', () => {
        it('should get participants for an event successfully', async () => {
            // Arrange
            const eventId = 'event123';

            const mockParticipants = [
                {
                    id: 'participant1',
                    userId: 'user1',
                    eventId: eventId,
                    registrationDate: new Date().toISOString(),
                    status: 'registered'
                },
                {
                    id: 'participant2',
                    userId: 'user2',
                    eventId: eventId,
                    registrationDate: new Date().toISOString(),
                    status: 'registered'
                }
            ];

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(200).json(mockParticipants);
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual(mockParticipants);
            expect(response.body).toHaveLength(2);
            expect(authMiddleware).toHaveBeenCalled();
            expect(participantController.getParticipants).toHaveBeenCalledWith(
                expect.objectContaining({ 
                    params: { id: eventId },
                    user: expect.objectContaining({ id: 'user123' })
                }),
                expect.any(Object)
            );
        });

        it('should return empty array when no participants exist for event', async () => {
            // Arrange
            const eventId = 'event123';

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(200).json([]);
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual([]);
            expect(response.body).toHaveLength(0);
        });

        it('should handle event not found when getting participants', async () => {
            // Arrange
            const eventId = 'nonexistent';

            const errorMessage = 'Event not found.';

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(404).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(404);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle unauthorized access to get participants', async () => {
            // Arrange
            const eventId = 'event123';

            const errorMessage = 'Unauthorized to view participants for this event.';

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(403).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(403);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle database errors when fetching participants', async () => {
            // Arrange
            const eventId = 'event123';

            const errorMessage = 'Failed to fetch participants.';

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(500).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(500);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should pass authentication to get participants', async () => {
            // Arrange
            const eventId = 'event123';

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(200).json([]);
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual([]);
            expect(authMiddleware).toHaveBeenCalled();
            expect(participantController.getParticipants).toHaveBeenCalled();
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
                .put('/api/events/event123/register')
                .set('Authorization', 'Bearer valid.token')
                .expect(404);
        });

        it('should return 404 for invalid participant routes', async () => {
            // Act & Assert
            await request(app)
                .get('/api/events/event123/participants/invalid')
                .set('Authorization', 'Bearer valid.token')
                .expect(404);
        });
    });

    describe('Request Validation', () => {
        it('should handle large request bodies', async () => {
            // Arrange
            const eventId = 'event123';
            const largeRegistrationData = {
                userId: 'a'.repeat(10000),
                additionalData: 'b'.repeat(10000)
            };

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(201).json({ message: 'Registration successful.' });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(largeRegistrationData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(participantController.registerForEvent).toHaveBeenCalled();
        });

        it('should handle special characters in request body', async () => {
            // Arrange
            const eventId = 'event123';
            const specialRegistrationData = {
                userId: 'user-123_456@test',
                notes: 'Registration with special chars !@#$%^&*()'
            };

            participantController.registerForEvent.mockImplementation((req, res) => {
                res.status(201).json({ message: 'Registration successful.' });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(specialRegistrationData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(participantController.registerForEvent).toHaveBeenCalled();
        });

        it('should handle malformed JSON', async () => {
            // Act & Assert
            await request(app)
                .post('/api/events/event123/register')
                .set('Authorization', 'Bearer valid.token')
                .set('Content-Type', 'application/json')
                .send('invalid json')
                .expect(400);
        });

        it('should handle special characters in event ID', async () => {
            // Arrange
            const specialEventId = 'event-123_456@test';

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(200).json([]);
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${specialEventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual([]);
            expect(participantController.getParticipants).toHaveBeenCalledWith(
                expect.objectContaining({ params: { id: specialEventId } }),
                expect.any(Object)
            );
        });
    });

    describe('Authentication Middleware Integration', () => {
        it('should pass user information to controllers', async () => {
            // Arrange
            const eventId = 'event123';
            const registrationData = {
                userId: 'user123'
            };

            participantController.registerForEvent.mockImplementation((req, res) => {
                expect(req.user).toEqual({
                    id: 'user123',
                    email: 'test@example.com',
                    role: 'attendee'
                });
                res.status(201).json({ message: 'Registration successful.' });
            });

            // Act
            const response = await request(app)
                .post(`/api/events/${eventId}/register`)
                .set('Authorization', 'Bearer valid.token')
                .send(registrationData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(participantController.registerForEvent).toHaveBeenCalled();
        });

        it('should handle different user roles', async () => {
            // Arrange
            const eventId = 'event123';

            // Mock middleware to return different user role
            authMiddleware.mockImplementationOnce((req, res, next) => {
                req.user = {
                    id: 'user456',
                    email: 'organizer@example.com',
                    role: 'organizer'
                };
                next();
            });

            participantController.getParticipants.mockImplementation((req, res) => {
                expect(req.user.role).toBe('organizer');
                res.status(200).json([]);
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${eventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual([]);
            expect(participantController.getParticipants).toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        it('should handle very long event ID', async () => {
            // Arrange
            const longEventId = 'a'.repeat(1000);

            participantController.getParticipants.mockImplementation((req, res) => {
                res.status(200).json([]);
            });

            // Act
            const response = await request(app)
                .get(`/api/events/${longEventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(200);

            // Assert
            expect(response.body).toEqual([]);
            expect(participantController.getParticipants).toHaveBeenCalledWith(
                expect.objectContaining({ params: { id: longEventId } }),
                expect.any(Object)
            );
        });

        it('should handle empty event ID', async () => {
            // Arrange
            const emptyEventId = '';

            // Act
            const response = await request(app)
                .get(`/api/events/${emptyEventId}/participants`)
                .set('Authorization', 'Bearer valid.token')
                .expect(404);

            // Assert
            expect(response.body).toEqual({});
            expect(participantController.getParticipants).not.toHaveBeenCalled();
        });
    });
});
