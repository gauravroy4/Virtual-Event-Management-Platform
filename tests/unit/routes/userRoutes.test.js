const request = require('supertest');
const express = require('express');
const userRoutes = require('../../../src/routes/userRoutes');

// Mock the user controller
jest.mock('../../../src/controllers/userController', () => ({
    register: jest.fn(),
    login: jest.fn(),
    getProfile: jest.fn()
}));

const userController = require('../../../src/controllers/userController');

describe('User Routes', () => {
    let app;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create Express app and mount routes
        app = express();
        app.use(express.json());
        app.use('/api/users', userRoutes);
    });

    describe('POST /api/users/register', () => {
        it('should register a new user successfully', async () => {
            // Arrange
            const userData = {
                name: 'John Doe',
                email: 'john@example.com',
                password: 'password123',
                role: 'attendee'
            };

            const mockResponse = {
                message: 'User registered successfully.',
                token: 'mock.jwt.token'
            };

            userController.register.mockImplementation((req, res) => {
                res.status(201).json(mockResponse);
            });

            // Act
            const response = await request(app)
                .post('/api/users/register')
                .send(userData)
                .expect(201);

            // Assert
            expect(response.body).toEqual(mockResponse);
            expect(userController.register).toHaveBeenCalledWith(
                expect.objectContaining({ body: userData }),
                expect.any(Object)
            );
        });

        it('should handle registration validation errors', async () => {
            // Arrange
            const invalidUserData = {
                name: 'John Doe'
                // Missing email and password
            };

            const errorMessage = 'Name, email, and password are required.';

            userController.register.mockImplementation((req, res) => {
                res.status(400).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/users/register')
                .send(invalidUserData)
                .expect(400);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
            expect(userController.register).toHaveBeenCalledWith(
                expect.objectContaining({ body: invalidUserData }),
                expect.any(Object)
            );
        });

        it('should handle duplicate user registration', async () => {
            // Arrange
            const userData = {
                name: 'John Doe',
                email: 'john@example.com',
                password: 'password123'
            };

            const errorMessage = 'User already exists.';

            userController.register.mockImplementation((req, res) => {
                res.status(400).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/users/register')
                .send(userData)
                .expect(400);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle empty request body', async () => {
            // Arrange
            userController.register.mockImplementation((req, res) => {
                res.status(400).json({ message: 'Name, email, and password are required.' });
            });

            // Act
            const response = await request(app)
                .post('/api/users/register')
                .send({})
                .expect(400);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(userController.register).toHaveBeenCalled();
        });

        it('should handle malformed JSON', async () => {
            // Act & Assert
            await request(app)
                .post('/api/users/register')
                .set('Content-Type', 'application/json')
                .send('invalid json')
                .expect(400);
        });
    });

    describe('POST /api/users/login', () => {
        it('should login user successfully', async () => {
            // Arrange
            const credentials = {
                email: 'john@example.com',
                password: 'password123'
            };

            const mockResponse = {
                message: 'Login successful.',
                token: 'mock.jwt.token'
            };

            userController.login.mockImplementation((req, res) => {
                res.status(200).json(mockResponse);
            });

            // Act
            const response = await request(app)
                .post('/api/users/login')
                .send(credentials)
                .expect(200);

            // Assert
            expect(response.body).toEqual(mockResponse);
            expect(userController.login).toHaveBeenCalledWith(
                expect.objectContaining({ body: credentials }),
                expect.any(Object)
            );
        });

        it('should handle invalid credentials', async () => {
            // Arrange
            const invalidCredentials = {
                email: 'john@example.com',
                password: 'wrongpassword'
            };

            const errorMessage = 'Invalid credentials.';

            userController.login.mockImplementation((req, res) => {
                res.status(401).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/users/login')
                .send(invalidCredentials)
                .expect(401);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle missing credentials', async () => {
            // Arrange
            const errorMessage = 'Email and password required.';

            userController.login.mockImplementation((req, res) => {
                res.status(401).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/users/login')
                .send({})
                .expect(401);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle non-existent user', async () => {
            // Arrange
            const credentials = {
                email: 'nonexistent@example.com',
                password: 'password123'
            };

            const errorMessage = 'Invalid credentials.';

            userController.login.mockImplementation((req, res) => {
                res.status(401).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .post('/api/users/login')
                .send(credentials)
                .expect(401);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });
    });

    describe('GET /api/users/profile', () => {
        it('should get user profile successfully', async () => {
            // Arrange
            const mockProfile = {
                id: 'user123',
                name: 'John Doe',
                email: 'john@example.com',
                role: 'attendee'
            };

            userController.getProfile.mockImplementation((req, res) => {
                res.status(200).json(mockProfile);
            });

            // Act
            const response = await request(app)
                .get('/api/users/profile')
                .expect(200);

            // Assert
            expect(response.body).toEqual(mockProfile);
            expect(userController.getProfile).toHaveBeenCalledWith(
                expect.any(Object),
                expect.any(Object)
            );
        });

        it('should handle user not found', async () => {
            // Arrange
            const errorMessage = 'User not found.';

            userController.getProfile.mockImplementation((req, res) => {
                res.status(404).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .get('/api/users/profile')
                .expect(404);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });

        it('should handle database errors', async () => {
            // Arrange
            const errorMessage = 'Database error occurred.';

            userController.getProfile.mockImplementation((req, res) => {
                res.status(500).json({ message: errorMessage });
            });

            // Act
            const response = await request(app)
                .get('/api/users/profile')
                .expect(500);

            // Assert
            expect(response.body).toEqual({ message: errorMessage });
        });
    });

    describe('Route Not Found', () => {
        it('should return 404 for non-existent routes', async () => {
            // Act & Assert
            await request(app)
                .get('/api/users/nonexistent')
                .expect(404);
        });

        it('should return 404 for wrong HTTP method', async () => {
            // Act & Assert
            await request(app)
                .put('/api/users/register')
                .expect(404);
        });
    });

    describe('Request Validation', () => {
        it('should handle large request bodies', async () => {
            // Arrange
            const largeData = {
                name: 'a'.repeat(10000),
                email: 'test@example.com',
                password: 'password123'
            };

            userController.register.mockImplementation((req, res) => {
                res.status(201).json({ message: 'User registered successfully.' });
            });

            // Act
            const response = await request(app)
                .post('/api/users/register')
                .send(largeData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(userController.register).toHaveBeenCalled();
        });

        it('should handle special characters in request body', async () => {
            // Arrange
            const specialData = {
                name: 'John Doe !@#$%^&*()',
                email: 'test+special@example.com',
                password: 'password123!@#'
            };

            userController.register.mockImplementation((req, res) => {
                res.status(201).json({ message: 'User registered successfully.' });
            });

            // Act
            const response = await request(app)
                .post('/api/users/register')
                .send(specialData)
                .expect(201);

            // Assert
            expect(response.body).toHaveProperty('message');
            expect(userController.register).toHaveBeenCalled();
        });
    });
});
