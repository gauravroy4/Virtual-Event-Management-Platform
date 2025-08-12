const EventService = require('../../../src/services/eventService');
const { mockEventData, createMockRequest, createMockResponse } = require('../../utils/mockHelpers');

describe('EventService', () => {
    let eventService;
    let mockEventModel;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create a mock event model
        mockEventModel = {
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            getAll: jest.fn()
        };

        // Create event service instance with mocked model
        eventService = new EventService(mockEventModel);
    });

    describe('createEvent', () => {
        const validEventData = {
            title: 'Test Event',
            description: 'A test event',
            startDate: new Date('2024-01-01T10:00:00Z'),
            endDate: new Date('2024-01-01T12:00:00Z'),
            organizerId: 'user123',
            maxParticipants: 100
        };

        it('should create an event successfully', async () => {
            // Arrange
            const mockCreatedEvent = { ...mockEventData, id: 'event123' };
            mockEventModel.create.mockResolvedValue(mockCreatedEvent);

            // Act
            const result = await eventService.createEvent(validEventData);

            // Assert
            expect(mockEventModel.create).toHaveBeenCalledWith(validEventData);
            expect(result).toEqual(mockCreatedEvent);
        });

        it('should throw error when create fails', async () => {
            // Arrange
            mockEventModel.create.mockRejectedValue(new Error('Database error'));

            // Act & Assert
            await expect(eventService.createEvent(validEventData)).rejects.toThrow('Database error');
        });
    });

    describe('updateEvent', () => {
        const eventId = 'event123';
        const updateData = {
            title: 'Updated Event Title',
            description: 'Updated description'
        };

        it('should update an event successfully', async () => {
            // Arrange
            const mockUpdatedEvent = { ...mockEventData, ...updateData, id: eventId };
            mockEventModel.update.mockResolvedValue(mockUpdatedEvent);

            // Act
            const result = await eventService.updateEvent(eventId, updateData);

            // Assert
            expect(mockEventModel.update).toHaveBeenCalledWith(eventId, updateData);
            expect(result).toEqual(mockUpdatedEvent);
        });

        it('should throw error when update fails', async () => {
            // Arrange
            mockEventModel.update.mockRejectedValue(new Error('Update failed'));

            // Act & Assert
            await expect(eventService.updateEvent(eventId, updateData)).rejects.toThrow('Update failed');
        });
    });

    describe('deleteEvent', () => {
        const eventId = 'event123';

        it('should delete an event successfully', async () => {
            // Arrange
            const mockDeleteResult = { deletedCount: 1 };
            mockEventModel.delete.mockResolvedValue(mockDeleteResult);

            // Act
            const result = await eventService.deleteEvent(eventId);

            // Assert
            expect(mockEventModel.delete).toHaveBeenCalledWith(eventId);
            expect(result).toEqual(mockDeleteResult);
        });

        it('should throw error when delete fails', async () => {
            // Arrange
            mockEventModel.delete.mockRejectedValue(new Error('Delete failed'));

            // Act & Assert
            await expect(eventService.deleteEvent(eventId)).rejects.toThrow('Delete failed');
        });
    });

    describe('getEvents', () => {
        it('should get all events successfully', async () => {
            // Arrange
            const mockEvents = [
                { ...mockEventData, id: 'event1' },
                { ...mockEventData, id: 'event2', title: 'Event 2' }
            ];
            mockEventModel.getAll.mockResolvedValue(mockEvents);

            // Act
            const result = await eventService.getEvents();

            // Assert
            expect(mockEventModel.getAll).toHaveBeenCalled();
            expect(result).toEqual(mockEvents);
            expect(result).toHaveLength(2);
        });

        it('should return empty array when no events exist', async () => {
            // Arrange
            mockEventModel.getAll.mockResolvedValue([]);

            // Act
            const result = await eventService.getEvents();

            // Assert
            expect(mockEventModel.getAll).toHaveBeenCalled();
            expect(result).toEqual([]);
            expect(result).toHaveLength(0);
        });

        it('should throw error when getAll fails', async () => {
            // Arrange
            mockEventModel.getAll.mockRejectedValue(new Error('Fetch failed'));

            // Act & Assert
            await expect(eventService.getEvents()).rejects.toThrow('Fetch failed');
        });
    });
});
