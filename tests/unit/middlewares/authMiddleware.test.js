const jwt = require('jsonwebtoken');
const authMiddleware = require('../../../src/middlewares/authMiddleware');

// Mock jwt module
jest.mock('jsonwebtoken');

describe('authMiddleware', () => {
    let mockRequest;
    let mockResponse;
    let mockNext;

    beforeEach(() => {
        // Reset all mocks before each test
        jest.clearAllMocks();
        
        // Create mock request object
        mockRequest = {
            headers: {},
            user: null
        };

        // Create mock response object
        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        // Create mock next function
        mockNext = jest.fn();

        // Set up environment variable
        process.env.JWT_SECRET = 'test-secret-key';
    });

    afterEach(() => {
        delete process.env.JWT_SECRET;
    });

    describe('Valid Token Scenarios', () => {
        it('should authenticate user with Bearer token', async () => {
            // Arrange
            const mockDecodedToken = {
                id: 'user123',
                email: 'test@example.com',
                role: 'attendee'
            };
            
            mockRequest.headers.authorization = 'Bearer valid.jwt.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, mockDecodedToken);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(jwt.verify).toHaveBeenCalledWith('valid.jwt.token', 'test-secret-key', expect.any(Function));
            expect(mockRequest.user).toEqual(mockDecodedToken);
            expect(mockNext).toHaveBeenCalled();
            expect(mockResponse.status).not.toHaveBeenCalled();
            expect(mockResponse.json).not.toHaveBeenCalled();
        });

        it('should authenticate user with token without Bearer prefix', async () => {
            // Arrange
            const mockDecodedToken = {
                id: 'user123',
                email: 'test@example.com',
                role: 'organizer'
            };
            
            mockRequest.headers.authorization = 'valid.jwt.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, mockDecodedToken);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(jwt.verify).toHaveBeenCalledWith('valid.jwt.token', 'test-secret-key', expect.any(Function));
            expect(mockRequest.user).toEqual(mockDecodedToken);
            expect(mockNext).toHaveBeenCalled();
        });

        it('should handle token with extra spaces', async () => {
            // Arrange
            const mockDecodedToken = {
                id: 'user123',
                email: 'test@example.com',
                role: 'attendee'
            };
            
            mockRequest.headers.authorization = 'Bearer   valid.jwt.token  ';
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, mockDecodedToken);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            // The middleware's split(' ')[1] results in an empty string for 'Bearer   valid.jwt.token  '
            // because split(' ') creates ['Bearer', '', '', 'valid.jwt.token', '']
            // So jwt.verify should NOT be called, and it should return 401
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Invalid Token.'
            });
            expect(mockNext).not.toHaveBeenCalled();
            expect(jwt.verify).not.toHaveBeenCalled();
        });
    });

    describe('Invalid Token Scenarios', () => {
        it('should return 401 when no authorization header is present', async () => {
            // Arrange
            mockRequest.headers.authorization = undefined;

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Invalid Token.'
            });
            expect(mockNext).not.toHaveBeenCalled();
            expect(jwt.verify).not.toHaveBeenCalled();
        });

        it('should return 401 when authorization header is empty', async () => {
            // Arrange
            mockRequest.headers.authorization = '';

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Invalid Token.'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 when token is null', async () => {
            // Arrange
            mockRequest.headers.authorization = null;

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Invalid Token.'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 when JWT verification fails', async () => {
            // Arrange
            mockRequest.headers.authorization = 'Bearer invalid.jwt.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(new Error('Invalid token'), null);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(jwt.verify).toHaveBeenCalledWith('invalid.jwt.token', 'test-secret-key', expect.any(Function));
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 when token is expired', async () => {
            // Arrange
            mockRequest.headers.authorization = 'Bearer expired.jwt.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                const error = new Error('jwt expired');
                error.name = 'TokenExpiredError';
                callback(error, null);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 when token has invalid signature', async () => {
            // Arrange
            mockRequest.headers.authorization = 'Bearer invalid.signature.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                const error = new Error('invalid signature');
                error.name = 'JsonWebTokenError';
                callback(error, null);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        it('should handle malformed Bearer token', async () => {
            // Arrange
            mockRequest.headers.authorization = 'Bearer';

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Invalid Token.'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should handle Bearer token with only spaces', async () => {
            // Arrange
            mockRequest.headers.authorization = 'Bearer   ';

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized Access. Invalid Token.'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should handle very long token', async () => {
            // Arrange
            const longToken = 'a'.repeat(10000);
            const mockDecodedToken = {
                id: 'user123',
                email: 'test@example.com',
                role: 'attendee'
            };
            
            mockRequest.headers.authorization = `Bearer ${longToken}`;
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, mockDecodedToken);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(jwt.verify).toHaveBeenCalledWith(longToken, 'test-secret-key', expect.any(Function));
            expect(mockRequest.user).toEqual(mockDecodedToken);
            expect(mockNext).toHaveBeenCalled();
        });

        it('should handle special characters in token', async () => {
            // Arrange
            const specialToken = 'token-with-special-chars-!@#$%^&*()';
            const mockDecodedToken = {
                id: 'user123',
                email: 'test@example.com',
                role: 'attendee'
            };
            
            mockRequest.headers.authorization = `Bearer ${specialToken}`;
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, mockDecodedToken);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(jwt.verify).toHaveBeenCalledWith(specialToken, 'test-secret-key', expect.any(Function));
            expect(mockRequest.user).toEqual(mockDecodedToken);
            expect(mockNext).toHaveBeenCalled();
        });
    });

    describe('Environment Variable Handling', () => {
        it('should use JWT_SECRET from environment variables', async () => {
            // Arrange
            const mockDecodedToken = {
                id: 'user123',
                email: 'test@example.com',
                role: 'attendee'
            };
            
            mockRequest.headers.authorization = 'Bearer valid.jwt.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(null, mockDecodedToken);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(jwt.verify).toHaveBeenCalledWith('valid.jwt.token', 'test-secret-key', expect.any(Function));
            expect(mockRequest.user).toEqual(mockDecodedToken);
            expect(mockNext).toHaveBeenCalled();
        });

        it('should handle missing JWT_SECRET environment variable', async () => {
            // Arrange
            delete process.env.JWT_SECRET;
            mockRequest.headers.authorization = 'Bearer valid.jwt.token';
            jwt.verify.mockImplementation((token, secret, callback) => {
                callback(new Error('Invalid secret'), null);
            });

            // Act
            await authMiddleware(mockRequest, mockResponse, mockNext);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Unauthorized'
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });
});
