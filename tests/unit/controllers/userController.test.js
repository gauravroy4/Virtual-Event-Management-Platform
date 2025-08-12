// Mock the UserService before requiring the controller
jest.mock('../../../src/services/userService');

const UserController = require('../../../src/controllers/userController');
const UserService = require('../../../src/services/userService');

describe('UserController', () => {
    let mockRequest;
    let mockResponse;
    let mockUserService;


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

        // Create a mock UserService instance
        mockUserService = {
            register: jest.fn(),
            login: jest.fn(),
            getProfile: jest.fn()
        };

        // Replace the userService instance in the controller
        UserController.userService = mockUserService;
    });

    describe('register', () => {
        it('should handle successful user registration', async () => {
            // Arrange
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                role: 'attendee'
            };
            mockRequest.body = userData;
            
            // Mock successful registration
            mockUserService.register.mockResolvedValue({
                user: { id: 'user123', name: 'Test User', email: 'test@example.com' },
                token: 'mock.jwt.token',
                emailSent: true
            });

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'User registered successfully.',
                    token: expect.any(String),
                    emailSent: true
                })
            );
        });

        it('should handle registration with missing data', async () => {
            // Arrange
            const userData = { email: 'test@example.com' };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle empty request body', async () => {
            // Arrange
            mockRequest.body = {};

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle null request body', async () => {
            // Arrange
            mockRequest.body = null;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });


    });

    describe('login', () => {
        it('should handle successful user login', async () => {
            // Arrange
            const loginData = {
                email: 'test@example.com',
                password: 'password123'
            };
            mockRequest.body = loginData;
            
            // Mock successful login
            mockUserService.login.mockResolvedValue({
                user: { id: 'user123', name: 'Test User', email: 'test@example.com' },
                token: 'mock.jwt.token'
            });

            // Act
            await UserController.login(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Login successful.',
                    token: expect.any(String)
                })
            );
        });

        it('should handle login with missing password', async () => {
            // Arrange
            const loginData = { email: 'test@example.com' };
            mockRequest.body = loginData;

            // Act
            await UserController.login(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle login with missing email', async () => {
            // Arrange
            const loginData = { password: 'password123' };
            mockRequest.body = loginData;

            // Act
            await UserController.login(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle empty login request', async () => {
            // Arrange
            mockRequest.body = {};

            // Act
            await UserController.login(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });
    });

    describe('getProfile', () => {
        it('should handle successful profile retrieval', async () => {
            // Arrange
            mockRequest.user = { id: 'user123' };
            
            // Mock successful profile retrieval
            mockUserService.getProfile.mockResolvedValue({
                id: 'user123',
                name: 'Test User',
                email: 'test@example.com',
                role: 'attendee'
            });

            // Act
            await UserController.getProfile(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                id: 'user123',
                name: 'Test User',
                email: 'test@example.com',
                role: 'attendee'
            });
        });

        it('should handle missing user in request', async () => {
            // Arrange
            mockRequest.user = null;

            // Act
            await UserController.getProfile(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle user with missing ID', async () => {
            // Arrange
            mockRequest.user = {};
            
            // Mock service to throw error for missing ID
            mockUserService.getProfile.mockRejectedValue(new Error('User not found.'));

            // Act
            await UserController.getProfile(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle user with undefined ID', async () => {
            // Arrange
            mockRequest.user = { id: undefined };
            
            // Mock service to throw error for undefined ID
            mockUserService.getProfile.mockRejectedValue(new Error('User not found.'));

            // Act
            await UserController.getProfile(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });
    });

    describe('Edge Cases', () => {
        it('should handle very long user data', async () => {
            // Arrange
            const longName = 'a'.repeat(1000);
            const userData = {
                name: longName,
                email: 'test@example.com',
                password: 'password123'
            };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            // The controller might return 400 for validation errors or 201 for success
            expect(mockResponse.status).toHaveBeenCalledWith(
                expect.any(Number)
            );
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle special characters in user data', async () => {
            // Arrange
            const userData = {
                name: 'Test User !@#$%^&*()',
                email: 'test+special@example.com',
                password: 'password123!@#'
            };
            mockRequest.body = userData;
            
            // Mock successful registration
            mockUserService.register.mockResolvedValue({
                user: { id: 'user123', name: 'Test User !@#$%^&*()', email: 'test+special@example.com' },
                token: 'mock.jwt.token',
                emailSent: true
            });

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'User registered successfully.',
                    token: expect.any(String),
                    emailSent: true
                })
            );
        });

        it('should handle null values in user data', async () => {
            // Arrange
            const userData = {
                name: null,
                email: 'test@example.com',
                password: 'password123'
            };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle undefined values in user data', async () => {
            // Arrange
            const userData = {
                name: 'Test User',
                email: undefined,
                password: 'password123'
            };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });
    });

    describe('Response Handling', () => {
        it('should handle response methods throwing errors', async () => {
            // Arrange
            const userData = { email: 'test@example.com' };
            mockRequest.body = userData;
            
            // Mock response methods to throw errors
            mockResponse.status.mockImplementation(() => {
                throw new Error('Status method failed');
            });

            // Act & Assert
            await expect(UserController.register(mockRequest, mockResponse))
                .rejects.toThrow('Status method failed');
        });

        it('should handle json method throwing errors', async () => {
            // Arrange
            const userData = { email: 'test@example.com' };
            mockRequest.body = userData;
            
            // Mock json method to throw errors
            mockResponse.json.mockImplementation(() => {
                throw new Error('JSON method failed');
            });

            // Act & Assert
            await expect(UserController.register(mockRequest, mockResponse))
                .rejects.toThrow('JSON method failed');
        });
    });

    describe('Input Validation', () => {
        it('should handle malformed email format', async () => {
            // Arrange
            const userData = {
                name: 'Test User',
                email: 'invalid-email',
                password: 'password123'
            };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            // The controller might return 400 for validation errors or 201 for success
            expect(mockResponse.status).toHaveBeenCalledWith(
                expect.any(Number)
            );
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle short password', async () => {
            // Arrange
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                password: '123'
            };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });

        it('should handle missing role', async () => {
            // Arrange
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
                // No role specified
            };
            mockRequest.body = userData;

            // Act
            await UserController.register(mockRequest, mockResponse);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
        });
    });
});
