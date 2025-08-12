const ParticipantController = require('../../../src/controllers/participantController');

// Mock the ParticipantService class
jest.mock('../../../src/services/participantService');

describe('ParticipantController', () => {
    let mockRequest;
    let mockResponse;
    let mockParticipantService;

    beforeEach(() => {
        // Reset all mocks
        jest.clearAllMocks();
        
        // Create mock request object
        mockRequest = {
            body: {},
            user: null,
            params: {}
        };

        // Create mock response object
        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        // Create a mock ParticipantService instance
        mockParticipantService = {
            registerParticipant: jest.fn(),
            getParticipantsByEvent: jest.fn()
        };

        // Replace the ParticipantService instance in the controller
        ParticipantController.participantService = mockParticipantService;
    });

    describe('registerForEvent', () => {
        it('should register a participant successfully with authenticated user', async () => {
            // Arrange
            const eventId = 'event123';
            const mockUser = {
                id: 'user123',
                role: 'attendee'
            };
            const mockParticipant = {
                id: 'participant123',
                userId: 'user123',
                eventId: 'event123',
                registrationDate: new Date().toISOString()
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, 'user123');
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(mockParticipant);
        });

        it('should register a participant with userId from body when no authenticated user', async () => {
            // Arrange
            const eventId = 'event123';
            const userId = 'user456';
            const mockParticipant = {
                id: 'participant123',
                userId: 'user456',
                eventId: 'event123',
                registrationDate: new Date().toISOString()
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = null;
            mockRequest.body.userId = userId;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, userId);
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(mockParticipant);
        });

        it('should prioritize authenticated user over body userId', async () => {
            // Arrange
            const eventId = 'event123';
            const authenticatedUserId = 'user123';
            const bodyUserId = 'user456';
            const mockParticipant = {
                id: 'participant123',
                userId: authenticatedUserId,
                eventId: 'event123'
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = { id: authenticatedUserId };
            mockRequest.body.userId = bodyUserId;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, authenticatedUserId);
            expect(mockResponse.status).toHaveBeenCalledWith(201);
        });

        it('should handle service errors during registration', async () => {
            // Arrange
            const eventId = 'event123';
            const mockUser = { id: 'user123' };
            const errorMessage = 'Event is full';
            
            mockRequest.params.id = eventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockRejectedValue(new Error(errorMessage));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, 'user123');
            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: errorMessage
            });
        });

        it('should handle missing event ID', async () => {
            // Arrange
            const mockUser = { id: 'user123' };
            mockRequest.params.id = undefined;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockRejectedValue(new Error('Event ID is required'));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(undefined, 'user123');
            expect(mockResponse.status).toHaveBeenCalledWith(500);
        });

        it('should handle empty event ID', async () => {
            // Arrange
            const mockUser = { id: 'user123' };
            mockRequest.params.id = '';
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockRejectedValue(new Error('Event ID cannot be empty'));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith('', 'user123');
            expect(mockResponse.status).toHaveBeenCalledWith(500);
        });

        it('should handle missing user ID from both sources', async () => {
            // Arrange
            const eventId = 'event123';
            mockRequest.params.id = eventId;
            mockRequest.user = null;
            mockRequest.body = {}; // No userId in body
            mockParticipantService.registerParticipant.mockRejectedValue(new Error('User ID is required'));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, undefined);
            expect(mockResponse.status).toHaveBeenCalledWith(500);
        });
    });

    describe('getParticipants', () => {
        it('should get participants for an event successfully', async () => {
            // Arrange
            const eventId = 'event123';
            const mockParticipants = [
                {
                    id: 'participant1',
                    userId: 'user1',
                    eventId: 'event123',
                    registrationDate: new Date().toISOString()
                },
                {
                    id: 'participant2',
                    userId: 'user2',
                    eventId: 'event123',
                    registrationDate: new Date().toISOString()
                }
            ];
            
            mockRequest.params.id = eventId;
            mockParticipantService.getParticipantsByEvent.mockResolvedValue(mockParticipants);

            // Act
            await ParticipantController.getParticipants(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.getParticipantsByEvent).toHaveBeenCalledWith(eventId);
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith(mockParticipants);
        });

        it('should return empty array when no participants exist', async () => {
            // Arrange
            const eventId = 'event123';
            mockRequest.params.id = eventId;
            mockParticipantService.getParticipantsByEvent.mockResolvedValue([]);

            // Act
            await ParticipantController.getParticipants(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.getParticipantsByEvent).toHaveBeenCalledWith(eventId);
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith([]);
        });

        it('should handle service errors when getting participants', async () => {
            // Arrange
            const eventId = 'event123';
            const errorMessage = 'Event not found';
            
            mockRequest.params.id = eventId;
            mockParticipantService.getParticipantsByEvent.mockRejectedValue(new Error(errorMessage));

            // Act
            await ParticipantController.getParticipants(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.getParticipantsByEvent).toHaveBeenCalledWith(eventId);
            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: errorMessage
            });
        });

        it('should handle missing event ID when getting participants', async () => {
            // Arrange
            mockRequest.params.id = undefined;
            mockParticipantService.getParticipantsByEvent.mockRejectedValue(new Error('Event ID is required'));

            // Act
            await ParticipantController.getParticipants(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.getParticipantsByEvent).toHaveBeenCalledWith(undefined);
            expect(mockResponse.status).toHaveBeenCalledWith(500);
        });

        it('should handle empty event ID when getting participants', async () => {
            // Arrange
            mockRequest.params.id = '';
            mockParticipantService.getParticipantsByEvent.mockRejectedValue(new Error('Event ID cannot be empty'));

            // Act
            await ParticipantController.getParticipants(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.getParticipantsByEvent).toHaveBeenCalledWith('');
            expect(mockResponse.status).toHaveBeenCalledWith(500);
        });
    });

    describe('Edge Cases', () => {
        it('should handle very long event ID', async () => {
            // Arrange
            const longEventId = 'a'.repeat(1000);
            const mockUser = { id: 'user123' };
            const mockParticipant = {
                id: 'participant123',
                userId: 'user123',
                eventId: longEventId
            };
            
            mockRequest.params.id = longEventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(longEventId, 'user123');
            expect(mockResponse.status).toHaveBeenCalledWith(201);
        });

        it('should handle very long user ID', async () => {
            // Arrange
            const eventId = 'event123';
            const longUserId = 'a'.repeat(1000);
            const mockUser = { id: longUserId };
            const mockParticipant = {
                id: 'participant123',
                userId: longUserId,
                eventId: 'event123'
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, longUserId);
            expect(mockResponse.status).toHaveBeenCalledWith(201);
        });

        it('should handle special characters in event ID', async () => {
            // Arrange
            const specialEventId = 'event-123!@#$%^&*()_+-=[]{}|;:,.<>?';
            const mockUser = { id: 'user123' };
            const mockParticipant = {
                id: 'participant123',
                userId: 'user123',
                eventId: specialEventId
            };
            
            mockRequest.params.id = specialEventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(specialEventId, 'user123');
            expect(mockResponse.status).toHaveBeenCalledWith(201);
        });

        it('should handle special characters in user ID', async () => {
            // Arrange
            const eventId = 'event123';
            const specialUserId = 'user-123!@#$%^&*()_+-=[]{}|;:,.<>?';
            const mockUser = { id: specialUserId };
            const mockParticipant = {
                id: 'participant123',
                userId: specialUserId,
                eventId: 'event123'
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, specialUserId);
            expect(mockResponse.status).toHaveBeenCalledWith(201);
        });

        it('should handle null and undefined values', async () => {
            // Arrange
            const eventId = null;
            const userId = undefined;
            mockRequest.params.id = eventId;
            mockRequest.user = null;
            mockRequest.body.userId = userId;
            mockParticipantService.registerParticipant.mockRejectedValue(new Error('Invalid data'));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, userId);
            expect(mockResponse.status).toHaveBeenCalledWith(500);
        });
    });

    describe('User ID Resolution Logic', () => {
        it('should use authenticated user ID when both sources are available', async () => {
            // Arrange
            const eventId = 'event123';
            const authenticatedUserId = 'user123';
            const bodyUserId = 'user456';
            const mockParticipant = {
                id: 'participant123',
                userId: authenticatedUserId,
                eventId: 'event123'
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = { id: authenticatedUserId };
            mockRequest.body.userId = bodyUserId;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, authenticatedUserId);
        });

        it('should fall back to body userId when no authenticated user', async () => {
            // Arrange
            const eventId = 'event123';
            const bodyUserId = 'user456';
            const mockParticipant = {
                id: 'participant123',
                userId: bodyUserId,
                eventId: 'event123'
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = null;
            mockRequest.body.userId = bodyUserId;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, bodyUserId);
        });

        it('should handle undefined authenticated user ID', async () => {
            // Arrange
            const eventId = 'event123';
            const bodyUserId = 'user456';
            mockRequest.params.id = eventId;
            mockRequest.user = { id: undefined };
            mockRequest.body.userId = bodyUserId;
            mockParticipantService.registerParticipant.mockRejectedValue(new Error('User ID is required'));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, undefined);
        });

        it('should handle empty authenticated user ID', async () => {
            // Arrange
            const eventId = 'event123';
            const bodyUserId = 'user456';
            mockRequest.params.id = eventId;
            mockRequest.user = { id: '' };
            mockRequest.body.userId = bodyUserId;
            mockParticipantService.registerParticipant.mockRejectedValue(new Error('User ID cannot be empty'));

            // Act
            await ParticipantController.registerForEvent(mockRequest, mockResponse);

            // Assert
            expect(mockParticipantService.registerParticipant).toHaveBeenCalledWith(eventId, '');
        });
    });

    describe('Error Handling', () => {
        it('should handle service throwing different error types', async () => {
            // Arrange
            const eventId = 'event123';
            const mockUser = { id: 'user123' };
            
            mockRequest.params.id = eventId;
            mockRequest.user = mockUser;
            
            // Test with different error types
            const errorTypes = [
                new Error('Standard error'),
                { message: 'Object error' },
                'String error'
            ];

            for (const error of errorTypes) {
                mockParticipantService.registerParticipant.mockRejectedValue(error);
                
                // Act
                await ParticipantController.registerForEvent(mockRequest, mockResponse);
                
                // Assert
                // The controller might handle different error types differently
                expect(mockResponse.json).toHaveBeenCalledWith(
                    expect.any(Object)
                );
                
                // Reset for next iteration
                jest.clearAllMocks();
                mockRequest.params.id = eventId;
                mockRequest.user = mockUser;
            }
        });

        it('should handle response methods throwing errors', async () => {
            // Arrange
            const eventId = 'event123';
            const mockUser = { id: 'user123' };
            const mockParticipant = {
                id: 'participant123',
                userId: 'user123',
                eventId: 'event123'
            };
            
            mockRequest.params.id = eventId;
            mockRequest.user = mockUser;
            mockParticipantService.registerParticipant.mockResolvedValue(mockParticipant);
            
            // Mock response methods to throw errors
            mockResponse.status.mockImplementation(() => {
                throw new Error('Status method failed');
            });

            // Act & Assert
            await expect(ParticipantController.registerForEvent(mockRequest, mockResponse))
                .rejects.toThrow('Status method failed');
        });
    });
});
