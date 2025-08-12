module.exports = {
    // Test environment
    testEnvironment: 'node',
    
    // Test file patterns
    testMatch: [
        '**/tests/**/*.test.js',
        '**/__tests__/**/*.js'
    ],
    
    // Coverage configuration
    collectCoverage: true,
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'html'],
    collectCoverageFrom: [
        'src/**/*.js',
        '!src/app.js',
        '!src/config/**',
        '!**/node_modules/**'
    ],
    
    // Module resolution
    moduleDirectories: ['node_modules', 'src'],
    
    // Setup files
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
    
    // Clear mocks between tests
    clearMocks: true,
    
    // Verbose output
    verbose: true
};
