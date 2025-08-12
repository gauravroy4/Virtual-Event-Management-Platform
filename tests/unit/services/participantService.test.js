const ParticipantService = require('../../../src/services/participantService');
const { mockParticipantData, mockEventData, mockUserData } = require('../../utils/mockHelpers');

describe('ParticipantService', () => {
    let participantService;
    let mockParticipantModel;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create a mock participant model
        mockParticipantModel = {
            create: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            findById: jest.fn(),
            updateOne: jest.fn(),
            deleteOne: jest.fn()
        };

        // Create participant service instance with mocked model
        participantService = new ParticipantService(mockParticipantModel);
    });

    describe('registerParticipant', () => {
        const eventId = 'event123';
        const userId = 'user123';

        const validParticipantData = {
            userId,
            eventId,
            registrationDate: new Date(),
            status: 'registered'
        };

        it('should register a participant successfully', async () => {
            // Arrange
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId,
                eventId
            };
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);

            // Act
            const result = await participantService.registerParticipant(eventId, userId);

            // Assert
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ userId, eventId });
            expect(result).toEqual(mockCreatedParticipant);
            expect(result.userId).toBe(userId);
            expect(result.eventId).toBe(eventId);
        });

        it('should throw error when create fails', async () => {
            // Arrange
            mockParticipantModel.create.mockRejectedValue(new Error('Registration failed'));

            // Act & Assert
            await expect(participantService.registerParticipant(eventId, userId))
                .rejects.toThrow('Registration failed');
        });

        it('should handle null eventId by passing it to model', async () => {
            // Arrange
            const invalidEventId = null;
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId,
                eventId: invalidEventId
            };
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);

            // Act
            const result = await participantService.registerParticipant(invalidEventId, userId);

            // Assert
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ userId, eventId: invalidEventId });
            expect(result).toEqual(mockCreatedParticipant);
        });

        it('should handle undefined userId by passing it to model', async () => {
            // Arrange
            const invalidUserId = undefined;
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId: invalidUserId,
                eventId
            };
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);

            // Act
            const result = await participantService.registerParticipant(eventId, invalidUserId);

            // Assert
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ userId: invalidUserId, eventId });
            expect(result).toEqual(mockCreatedParticipant);
        });

        it('should handle database connection errors', async () => {
            // Arrange
            mockParticipantModel.create.mockRejectedValue(new Error('Database connection failed'));

            // Act & Assert
            await expect(participantService.registerParticipant(eventId, userId))
                .rejects.toThrow('Database connection failed');
        });

        it('should handle validation errors from model', async () => {
            // Arrange
            const validationError = new Error('Validation failed: userId is required');
            mockParticipantModel.create.mockRejectedValue(validationError);

            // Act & Assert
            await expect(participantService.registerParticipant(eventId, userId))
                .rejects.toThrow('Validation failed: userId is required');
        });
    });

    describe('getParticipantsByEvent', () => {
        const eventId = 'event123';

        it('should get participants for an event successfully', async () => {
            // Arrange
            const mockParticipants = [
                {
                    ...mockParticipantData,
                    id: 'participant1',
                    userId: 'user1',
                    eventId
                },
                {
                    ...mockParticipantData,
                    id: 'participant2',
                    userId: 'user2',
                    eventId
                },
                {
                    ...mockParticipantData,
                    id: 'participant3',
                    userId: 'user3',
                    eventId
                }
            ];
            mockParticipantModel.find.mockResolvedValue(mockParticipants);

            // Act
            const result = await participantService.getParticipantsByEvent(eventId);

            // Assert
            expect(mockParticipantModel.find).toHaveBeenCalledWith({ eventId });
            expect(result).toEqual(mockParticipants);
            expect(result).toHaveLength(3);
            expect(result[0].eventId).toBe(eventId);
            expect(result[1].eventId).toBe(eventId);
            expect(result[2].eventId).toBe(eventId);
        });

        it('should return empty array when no participants exist for event', async () => {
            // Arrange
            mockParticipantModel.find.mockResolvedValue([]);

            // Act
            const result = await participantService.getParticipantsByEvent(eventId);

            // Assert
            expect(mockParticipantModel.find).toHaveBeenCalledWith({ eventId });
            expect(result).toEqual([]);
            expect(result).toHaveLength(0);
        });

        it('should throw error when find operation fails', async () => {
            // Arrange
            mockParticipantModel.find.mockRejectedValue(new Error('Database query failed'));

            // Act & Assert
            await expect(participantService.getParticipantsByEvent(eventId))
                .rejects.toThrow('Database query failed');
        });

        it('should handle null eventId by passing it to model', async () => {
            // Arrange
            const invalidEventId = null;
            const mockParticipants = [];
            mockParticipantModel.find.mockResolvedValue(mockParticipants);

            // Act
            const result = await participantService.getParticipantsByEvent(invalidEventId);

            // Assert
            expect(mockParticipantModel.find).toHaveBeenCalledWith({ eventId: invalidEventId });
            expect(result).toEqual(mockParticipants);
        });

        it('should handle undefined eventId by passing it to model', async () => {
            // Arrange
            const invalidEventId = undefined;
            const mockParticipants = [];
            mockParticipantModel.find.mockResolvedValue(mockParticipants);

            // Act
            const result = await participantService.getParticipantsByEvent(invalidEventId);

            // Assert
            expect(mockParticipantModel.find).toHaveBeenCalledWith({ eventId: invalidEventId });
            expect(result).toEqual(mockParticipants);
        });

        it('should handle database connection errors', async () => {
            // Arrange
            mockParticipantModel.find.mockRejectedValue(new Error('Database connection failed'));

            // Act & Assert
            await expect(participantService.getParticipantsByEvent(eventId))
                .rejects.toThrow('Database connection failed');
        });

        it('should return participants with correct structure', async () => {
            // Arrange
            const mockParticipants = [
                {
                    id: 'participant1',
                    userId: 'user1',
                    eventId: 'event123',
                    registrationDate: new Date('2024-01-01T10:00:00Z'),
                    status: 'registered',
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ];
            mockParticipantModel.find.mockResolvedValue(mockParticipants);

            // Act
            const result = await participantService.getParticipantsByEvent(eventId);

            // Assert
            expect(result[0]).toHaveProperty('id');
            expect(result[0]).toHaveProperty('userId');
            expect(result[0]).toHaveProperty('eventId');
            expect(result[0]).toHaveProperty('registrationDate');
            expect(result[0]).toHaveProperty('status');
            expect(result[0]).toHaveProperty('createdAt');
            expect(result[0]).toHaveProperty('updatedAt');
        });
    });

    describe('Service Integration', () => {
        it('should handle multiple operations in sequence', async () => {
            // Arrange
            const eventId = 'event123';
            const userId = 'user123';
            
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId,
                eventId
            };
            
            const mockParticipants = [mockCreatedParticipant];
            
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);
            mockParticipantModel.find.mockResolvedValue(mockParticipants);

            // Act - Register participant
            const registeredParticipant = await participantService.registerParticipant(eventId, userId);
            
            // Act - Get participants
            const participants = await participantService.getParticipantsByEvent(eventId);

            // Assert
            expect(registeredParticipant).toEqual(mockCreatedParticipant);
            expect(participants).toEqual(mockParticipants);
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ userId, eventId });
            expect(mockParticipantModel.find).toHaveBeenCalledWith({ eventId });
        });

        it('should handle errors in sequence operations', async () => {
            // Arrange
            const eventId = 'event123';
            const userId = 'user123';
            
            mockParticipantModel.create.mockRejectedValue(new Error('Registration failed'));

            // Act & Assert
            await expect(participantService.registerParticipant(eventId, userId))
                .rejects.toThrow('Registration failed');
            
            // Verify that find was not called due to previous error
            expect(mockParticipantModel.find).not.toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        it('should handle very long eventId and userId', async () => {
            // Arrange
            const longEventId = 'a'.repeat(1000);
            const longUserId = 'b'.repeat(1000);
            
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId: longUserId,
                eventId: longEventId
            };
            
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);

            // Act
            const result = await participantService.registerParticipant(longEventId, longUserId);

            // Assert
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ 
                userId: longUserId, 
                eventId: longEventId 
            });
            expect(result.userId).toBe(longUserId);
            expect(result.eventId).toBe(longEventId);
        });

        it('should handle special characters in eventId and userId', async () => {
            // Arrange
            const specialEventId = 'event-123_456@test';
            const specialUserId = 'user-123_456@test';
            
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId: specialUserId,
                eventId: specialEventId
            };
            
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);

            // Act
            const result = await participantService.registerParticipant(specialEventId, specialUserId);

            // Assert
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ 
                userId: specialUserId, 
                eventId: specialEventId 
            });
            expect(result.userId).toBe(specialUserId);
            expect(result.eventId).toBe(specialEventId);
        });

        it('should handle empty string eventId and userId', async () => {
            // Arrange
            const emptyEventId = '';
            const emptyUserId = '';
            
            const mockCreatedParticipant = {
                ...mockParticipantData,
                id: 'participant123',
                userId: emptyUserId,
                eventId: emptyEventId
            };
            mockParticipantModel.create.mockResolvedValue(mockCreatedParticipant);

            // Act
            const result = await participantService.registerParticipant(emptyEventId, emptyUserId);

            // Assert
            expect(mockParticipantModel.create).toHaveBeenCalledWith({ 
                userId: emptyUserId, 
                eventId: emptyEventId 
            });
            expect(result).toEqual(mockCreatedParticipant);
        });
    });
});
