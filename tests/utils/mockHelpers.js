/**
 * Mock helpers for testing
 */

// Mock user data
const mockUserData = {
    id: 'user123',
    name: 'John Doe',
    email: 'john@example.com',
    password: 'hashedPassword123',
    role: 'attendee',
    createdAt: new Date(),
    updatedAt: new Date()
};

// Mock organizer data
const mockOrganizerData = {
    ...mockUserData,
    role: 'organizer'
};

// Mock user model
const createMockUserModel = () => ({
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    updateOne: jest.fn(),
    deleteOne: jest.fn(),
    find: jest.fn()
});

// Mock event data
const mockEventData = {
    id: 'event123',
    title: 'Test Event',
    description: 'A test event',
    startDate: new Date('2024-01-01T10:00:00Z'),
    endDate: new Date('2024-01-01T12:00:00Z'),
    organizerId: 'user123',
    maxParticipants: 100,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
};

// Mock participant data
const mockParticipantData = {
    id: 'participant123',
    userId: 'user123',
    eventId: 'event123',
    registrationDate: new Date(),
    status: 'registered',
    createdAt: new Date(),
    updatedAt: new Date()
};

// Mock JWT token
const mockJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXIxMjMiLCJlbWFpbCI6ImpvaG5AZXhhbXBsZS5jb20iLCJyb2xlIjoiYXR0ZW5kZWUiLCJpYXQiOjE2MzQ1Njc4OTAsImV4cCI6MTYzNDY1NDI5MH0.mock-signature';

// Mock bcrypt hash
const mockHashedPassword = '$2a$10$mock.hash.salt.and.hash';

// Helper function to create mock request object
const createMockRequest = (data = {}) => ({
    body: {},
    params: {},
    query: {},
    headers: {},
    user: null,
    ...data
});

// Helper function to create mock response object
const createMockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
};

// Helper function to create mock next function
const createMockNext = () => jest.fn();

module.exports = {
    mockUserData,
    mockOrganizerData,
    createMockUserModel,
    mockEventData,
    mockParticipantData,
    mockJwtToken,
    mockHashedPassword,
    createMockRequest,
    createMockResponse,
    createMockNext
};
