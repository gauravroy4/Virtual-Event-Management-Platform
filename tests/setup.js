// Test setup file
// This file runs before each test file

// Set test timeout to 10 seconds
jest.setTimeout(10000);

// Mock console.log to avoid cluttering test output
global.console = {
    ...console,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
};

// Mock setTimeout to avoid delays in tests
global.setTimeout = jest.fn((callback) => {
    if (typeof callback === 'function') {
        callback();
    }
    return 1;
});

// Mock clearTimeout
global.clearTimeout = jest.fn();

// Set up environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
