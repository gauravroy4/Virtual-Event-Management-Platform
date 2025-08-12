const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserService = require('../../../src/services/userService');
const { sendEmailNotification } = require('../../../src/utils/index.js');

// Mock bcrypt and jwt modules
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');
jest.mock('../../../src/utils/index.js', () => ({
    sendEmailNotification: jest.fn()
}));

describe('UserService', () => {
    let userService;
    let mockUserModel;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create a mock user model
        mockUserModel = {
            findOne: jest.fn(),
            create: jest.fn(),
            findById: jest.fn()
        };

        // Create user service instance with mocked model
        userService = new UserService(mockUserModel);
    });

    describe('register', () => {
        const validUserData = {
            name: 'John Doe',
            email: 'john@example.com',
            password: 'password123',
            role: 'attendee'
        };

        const mockUser = {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            role: 'attendee'
        };

        beforeEach(() => {
            // Mock bcrypt.hash to return a hashed password
            bcrypt.hash.mockResolvedValue('hashedPassword123');
            
            // Mock jwt.sign to return a token
            jwt.sign.mockReturnValue('mock.jwt.token');
            
            // Mock sendEmailNotification to return successfully
            sendEmailNotification.mockResolvedValue();
        });

        it('should register a new user successfully', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(null); // No existing user
            mockUserModel.create.mockResolvedValue(mockUser);

            // Act
            const result = await userService.register(validUserData);

            // Assert
            expect(mockUserModel.findOne).toHaveBeenCalledWith({ email: 'john@example.com' });
            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
            expect(mockUserModel.create).toHaveBeenCalledWith({
                name: 'John Doe',
                email: 'john@example.com',
                password: 'hashedPassword123',
                role: 'attendee'
            });
            expect(jwt.sign).toHaveBeenCalledWith(
                { id: 'user123', email: 'john@example.com', role: 'attendee' },
                expect.any(String),
                { expiresIn: '1d' }
            );
            expect(result).toEqual({
                user: mockUser,
                token: 'mock.jwt.token',
                emailSent: true
            });
            expect(sendEmailNotification).toHaveBeenCalledWith(
                'john@example.com',
                'Welcome to Virtual Event Platform!',
                expect.stringContaining('Hello John Doe')
            );
        });

        it('should register an organizer successfully', async () => {
            // Arrange
            const organizerData = { ...validUserData, role: 'organizer' };
            const mockOrganizer = { ...mockUser, role: 'organizer' };
            
            mockUserModel.findOne.mockResolvedValue(null);
            mockUserModel.create.mockResolvedValue(mockOrganizer);

            // Act
            const result = await userService.register(organizerData);

            // Assert
            expect(mockUserModel.create).toHaveBeenCalledWith({
                name: 'John Doe',
                email: 'john@example.com',
                password: 'hashedPassword123',
                role: 'organizer'
            });
            expect(result.user.role).toBe('organizer');
        });

        it('should default role to attendee when invalid role is provided', async () => {
            // Arrange
            const invalidRoleData = { ...validUserData, role: 'invalid_role' };
            mockUserModel.findOne.mockResolvedValue(null);
            mockUserModel.create.mockResolvedValue(mockUser);

            // Act
            const result = await userService.register(invalidRoleData);

            // Assert
            expect(mockUserModel.create).toHaveBeenCalledWith({
                name: 'John Doe',
                email: 'john@example.com',
                password: 'hashedPassword123',
                role: 'attendee'
            });
        });

        it('should default role to attendee when no role is provided', async () => {
            // Arrange
            const noRoleData = { name: 'John Doe', email: 'john@example.com', password: 'password123' };
            mockUserModel.findOne.mockResolvedValue(null);
            mockUserModel.create.mockResolvedValue(mockUser);

            // Act
            const result = await userService.register(noRoleData);

            // Assert
            expect(mockUserModel.create).toHaveBeenCalledWith({
                name: 'John Doe',
                email: 'john@example.com',
                password: 'hashedPassword123',
                role: 'attendee'
            });
        });

        it('should throw error when required fields are missing', async () => {
            // Arrange
            const invalidData = { name: 'John Doe' }; // Missing email and password

            // Act & Assert
            await expect(userService.register(invalidData)).rejects.toThrow('Name, email, and password are required.');
        });

        it('should throw error when user already exists', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(mockUser); // Existing user found

            // Act & Assert
            await expect(userService.register(validUserData)).rejects.toThrow('User already exists.');
        });

        it('should throw error when bcrypt.hash fails', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(null);
            bcrypt.hash.mockRejectedValue(new Error('Hashing failed'));

            // Act & Assert
            await expect(userService.register(validUserData)).rejects.toThrow('Hashing failed');
        });

        it('should handle email sending failure gracefully', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(null);
            mockUserModel.create.mockResolvedValue(mockUser);
            sendEmailNotification.mockRejectedValue(new Error('Email service down'));

            // Act
            const result = await userService.register(validUserData);

            // Assert
            expect(result).toEqual({
                user: mockUser,
                token: 'mock.jwt.token',
                emailSent: false
            });
            expect(sendEmailNotification).toHaveBeenCalledWith(
                'john@example.com',
                'Welcome to Virtual Event Platform!',
                expect.stringContaining('Hello John Doe')
            );
        });
    });

    describe('login', () => {
        const validCredentials = {
            email: 'john@example.com',
            password: 'password123'
        };

        const mockUser = {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            password: 'hashedPassword123',
            role: 'attendee'
        };

        beforeEach(() => {
            jwt.sign.mockReturnValue('mock.jwt.token');
        });

        it('should login user successfully with valid credentials', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(mockUser);
            bcrypt.compare.mockResolvedValue(true);

            // Act
            const result = await userService.login(validCredentials);

            // Assert
            expect(mockUserModel.findOne).toHaveBeenCalledWith({ email: 'john@example.com' });
            expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword123');
            expect(jwt.sign).toHaveBeenCalledWith(
                { id: 'user123', email: 'john@example.com', role: 'attendee' },
                expect.any(String),
                { expiresIn: '1d' }
            );
            expect(result).toEqual({
                user: mockUser,
                token: 'mock.jwt.token'
            });
        });

        it('should throw error when credentials are missing', async () => {
            // Arrange
            const invalidCredentials = { email: 'john@example.com' }; // Missing password

            // Act & Assert
            await expect(userService.login(invalidCredentials)).rejects.toThrow('Email and password required.');
        });

        it('should throw error when user is not found', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(null);

            // Act & Assert
            await expect(userService.login(validCredentials)).rejects.toThrow('Invalid credentials.');
        });

        it('should throw error when password is incorrect', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(mockUser);
            bcrypt.compare.mockResolvedValue(false);

            // Act & Assert
            await expect(userService.login(validCredentials)).rejects.toThrow('Invalid credentials.');
        });

        it('should throw error when bcrypt.compare fails', async () => {
            // Arrange
            mockUserModel.findOne.mockResolvedValue(mockUser);
            bcrypt.compare.mockRejectedValue(new Error('Comparison failed'));

            // Act & Assert
            await expect(userService.login(validCredentials)).rejects.toThrow('Comparison failed');
        });
    });

    describe('getProfile', () => {
        const userId = 'user123';
        const mockUser = {
            id: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            password: 'hashedPassword123',
            role: 'attendee'
        };

        it('should return user profile without password', async () => {
            // Arrange
            mockUserModel.findById.mockResolvedValue(mockUser);

            // Act
            const result = await userService.getProfile(userId);

            // Assert
            expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
            expect(result).toEqual({
                id: 'user123',
                name: 'John Doe',
                email: 'john@example.com',
                role: 'attendee'
            });
            expect(result.password).toBeUndefined();
        });

        it('should throw error when user is not found', async () => {
            // Arrange
            mockUserModel.findById.mockResolvedValue(null);

            // Act & Assert
            await expect(userService.getProfile(userId)).rejects.toThrow('User not found.');
        });

        it('should throw error when findById fails', async () => {
            // Arrange
            mockUserModel.findById.mockRejectedValue(new Error('Database error'));

            // Act & Assert
            await expect(userService.getProfile(userId)).rejects.toThrow('Database error');
        });
    });
});
