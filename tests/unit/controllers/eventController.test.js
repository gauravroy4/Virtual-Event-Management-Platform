const EventController = require('../../../src/controllers/eventController');

// Mock the EventService class
jest.mock('../../../src/services/eventService');

describe('EventController', () => {
    let mockRequest;
    let mockResponse;
    let mockEventService;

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
            json: jest.fn().mockReturnThis(),
            send: jest.fn().mockReturnThis()
        };

        // Create a mock EventService instance
        mockEventService = {
            createEvent: jest.fn(),
            updateEvent: jest.fn(),
            deleteEvent: jest.fn(),
            getEvents: jest.fn()
        };

        // Replace the EventService instance in the controller
        EventController.eventService = mockEventService;
    });

    describe('createEvent', () => {
        it('should create an event successfully for organizer', async () => {
            // Arrange
            const eventData = {
                title: 'Test Event',
                description: 'A test event',
                date: '2024-12-25',
                maxParticipants: 100
            };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            const mockCreatedEvent = {
                id: 'event123',
                ...eventData,
                organizer: 'organizer123'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            mockEventService.createEvent.mockResolvedValue(mockCreatedEvent);

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).toHaveBeenCalledWith({
                ...eventData,
                organizer: 'organizer123'
            });
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(mockCreatedEvent);
        });

        it('should reject non-organizer users', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'attendee123',
                role: 'attendee'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Only organizers can create events.'
            });
        });

        it('should reject unauthenticated users', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            mockRequest.body = eventData;
            mockRequest.user = null;

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Only organizers can create events.'
            });
        });

        it('should handle service errors', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            mockEventService.createEvent.mockRejectedValue(new Error('Database error'));

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Database error'
            });
        });

        it('should handle missing user role', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'user123'
                // No role property
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
        });
    });

    describe('updateEvent', () => {
        it('should update an event successfully for organizer', async () => {
            // Arrange
            const updateData = {
                title: 'Updated Event',
                description: 'Updated description'
            };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            const mockUpdatedEvent = {
                id: 'event123',
                ...updateData,
                organizer: 'organizer123'
            };
            
            mockRequest.body = updateData;
            mockRequest.user = mockUser;
            mockRequest.params.id = 'event123';
            mockEventService.updateEvent.mockResolvedValue(mockUpdatedEvent);

            // Act
            await EventController.updateEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.updateEvent).toHaveBeenCalledWith('event123', updateData);
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith(mockUpdatedEvent);
        });

        it('should reject non-organizer users for updates', async () => {
            // Arrange
            const updateData = { title: 'Updated Event' };
            const mockUser = {
                id: 'attendee123',
                role: 'attendee'
            };
            
            mockRequest.body = updateData;
            mockRequest.user = mockUser;
            mockRequest.params.id = 'event123';

            // Act
            await EventController.updateEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.updateEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Only organizers can update events.'
            });
        });

        it('should handle service errors during update', async () => {
            // Arrange
            const updateData = { title: 'Updated Event' };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            
            mockRequest.body = updateData;
            mockRequest.user = mockUser;
            mockRequest.params.id = 'event123';
            mockEventService.updateEvent.mockRejectedValue(new Error('Event not found'));

            // Act
            await EventController.updateEvent(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Event not found'
            });
        });
    });

    describe('deleteEvent', () => {
        it('should delete an event successfully for organizer', async () => {
            // Arrange
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            
            mockRequest.user = mockUser;
            mockRequest.params.id = 'event123';
            mockEventService.deleteEvent.mockResolvedValue();

            // Act
            await EventController.deleteEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.deleteEvent).toHaveBeenCalledWith('event123');
            expect(mockResponse.status).toHaveBeenCalledWith(204);
            expect(mockResponse.send).toHaveBeenCalled();
        });

        it('should reject non-organizer users for deletion', async () => {
            // Arrange
            const mockUser = {
                id: 'attendee123',
                role: 'attendee'
            };
            
            mockRequest.user = mockUser;
            mockRequest.params.id = 'event123';

            // Act
            await EventController.deleteEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.deleteEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Only organizers can delete events.'
            });
        });

        it('should handle service errors during deletion', async () => {
            // Arrange
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            
            mockRequest.user = mockUser;
            mockRequest.params.id = 'event123';
            mockEventService.deleteEvent.mockRejectedValue(new Error('Event not found'));

            // Act
            await EventController.deleteEvent(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Event not found'
            });
        });
    });

    describe('getEvents', () => {
        it('should get all events successfully', async () => {
            // Arrange
            const mockEvents = [
                {
                    id: 'event1',
                    title: 'Event 1',
                    description: 'First event'
                },
                {
                    id: 'event2',
                    title: 'Event 2',
                    description: 'Second event'
                }
            ];
            
            mockEventService.getEvents.mockResolvedValue(mockEvents);

            // Act
            await EventController.getEvents(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.getEvents).toHaveBeenCalled();
            expect(mockResponse.json).toHaveBeenCalledWith(mockEvents);
            // Note: getEvents doesn't set status, so it defaults to 200
        });

        it('should return empty array when no events exist', async () => {
            // Arrange
            mockEventService.getEvents.mockResolvedValue([]);

            // Act
            await EventController.getEvents(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.getEvents).toHaveBeenCalled();
            expect(mockResponse.json).toHaveBeenCalledWith([]);
        });

        it('should handle service errors when getting events', async () => {
            // Arrange
            mockEventService.getEvents.mockRejectedValue(new Error('Database connection failed'));

            // Act
            await EventController.getEvents(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(500);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Database connection failed'
            });
        });
    });

    describe('Edge Cases', () => {
        it('should handle very long event data', async () => {
            // Arrange
            const longTitle = 'a'.repeat(1000);
            const eventData = {
                title: longTitle,
                description: 'A test event'
            };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            const mockCreatedEvent = {
                id: 'event123',
                ...eventData,
                organizer: 'organizer123'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            mockEventService.createEvent.mockResolvedValue(mockCreatedEvent);

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).toHaveBeenCalledWith({
                ...eventData,
                organizer: 'organizer123'
            });
            expect(mockResponse.status).toHaveBeenCalledWith(201);
        });

        it('should handle special characters in event data', async () => {
            // Arrange
            const eventData = {
                title: 'Test Event !@#$%^&*()',
                description: 'Special chars: !@#$%^&*()_+-=[]{}|;:,.<>?'
            };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            const mockCreatedEvent = {
                id: 'event123',
                ...eventData,
                organizer: 'organizer123'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            mockEventService.createEvent.mockResolvedValue(mockCreatedEvent);

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).toHaveBeenCalledWith({
                ...eventData,
                organizer: 'organizer123'
            });
        });

        it('should handle null and undefined values', async () => {
            // Arrange
            const eventData = {
                title: null,
                description: undefined,
                maxParticipants: 100
            };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            const mockCreatedEvent = {
                id: 'event123',
                ...eventData,
                organizer: 'organizer123'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            mockEventService.createEvent.mockResolvedValue(mockCreatedEvent);

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).toHaveBeenCalledWith({
                ...eventData,
                organizer: 'organizer123'
            });
        });
    });

    describe('Authorization Edge Cases', () => {
        it('should handle user with empty role', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'user123',
                role: ''
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
        });

        it('should handle user with null role', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'user123',
                role: null
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
        });

        it('should handle user with undefined role', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'user123',
                role: undefined
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;

            // Act
            await EventController.createEvent(mockRequest, mockResponse);

            // Assert
            expect(mockEventService.createEvent).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(403);
        });
    });

    describe('Error Handling', () => {
        it('should handle service throwing different error types', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            
            // Test with different error types
            const errorTypes = [
                new Error('Standard error'),
                { message: 'Object error' },
                'String error'
            ];

            for (const error of errorTypes) {
                mockEventService.createEvent.mockRejectedValue(error);
                
                // Act
                await EventController.createEvent(mockRequest, mockResponse);
                
                // Assert
                // The controller might handle different error types differently
                expect(mockResponse.json).toHaveBeenCalledWith(
                    expect.any(Object)
                );
                
                // Reset for next iteration
                jest.clearAllMocks();
                mockRequest.body = eventData;
                mockRequest.user = mockUser;
            }
        });

        it('should handle response methods throwing errors', async () => {
            // Arrange
            const eventData = { title: 'Test Event' };
            const mockUser = {
                id: 'organizer123',
                role: 'organizer'
            };
            
            mockRequest.body = eventData;
            mockRequest.user = mockUser;
            mockEventService.createEvent.mockResolvedValue({
                id: 'event123',
                ...eventData,
                organizer: 'organizer123'
            });
            
            // Mock response methods to throw errors
            mockResponse.status.mockImplementation(() => {
                throw new Error('Status method failed');
            });

            // Act & Assert
            await expect(EventController.createEvent(mockRequest, mockResponse))
                .rejects.toThrow('Status method failed');
        });
    });
});
