# Testing Documentation

This directory contains unit tests for the virtual event backend application.

## Test Structure

```
tests/
├── unit/                                                # Unit tests
│   ├── controllers/                                     # Controller layer tests
│   │   ├── eventController.test.js
│   │   ├── participantController.test.js
│   │   └── userController.test.js
│   ├── middlewares/                                     # Middleware tests
│   │   └── authMiddleware.test.js
│   ├── routes/                                          # Route tests
│   │   ├── eventRoutes.test.js
│   │   ├── participantRoutes.test.js
│   │   └── userRoutes.test.js
│   ├── services/                                       # Service layer tests
│   │   ├── eventService.test.js
│   │   ├── participantService.test.js
│   │   └── userService.test.js
│   └── utils/                                          # Utility tests
│       └── mockHelpers.js
├── setup.js                                            # Global test setup
└── README.md                                           # This file

```

## Running Tests

### All Tests
```
npm test
```

### Watch Mode (for development)
```
npm run test:watch
```

### With Coverage Report
```
npm run test:coverage
```

### Verbose Output
```
npm run test:verbose
```

## Test Configuration

The tests are configured using `jest.config.js` in the root directory. Key configurations:

- **Test Environment**: Node.js
- **Coverage**: Enabled with HTML, LCOV, and text reports
- **Mock Clearing**: Automatically clears mocks between tests
- **Timeout**: 10 seconds per test

## Writing Tests

### Test Structure

Each test file follows this structure:

```javascript
describe('ServiceName', () => {
    let service;
    let mockModel;

    beforeEach(() => {
        // Setup mocks and service instance
        mockModel = createMockModel();
        service = new ServiceName(mockModel);
    });

    describe('methodName', () => {
        it('should do something when conditions are met', async () => {
            // Arrange
            mockModel.someMethod.mockResolvedValue(mockData);

            // Act
            const result = await service.methodName(input);

            // Assert
            expect(result).toEqual(expectedResult);
            expect(mockModel.someMethod).toHaveBeenCalledWith(expectedArgs);
        });
    });
});
```

### Mocking Guidelines

1. **External Dependencies**: Always mock external libraries (bcrypt, jwt, etc.)
2. **Database Models**: Mock all database operations
3. **Environment Variables**: Set up test environment variables in setup.js
4. **Async Operations**: Use proper async/await patterns

### Test Naming Convention

- Test files: `*.test.js`
- Test suites: `describe('ClassName', () => {})`
- Test cases: `it('should do something when conditions', () => {})`

## Coverage

The test suite aims for:
- **Line Coverage**: > 80%
- **Branch Coverage**: > 70%
- **Function Coverage**: > 90%

Current coverage:
- **Services**: 100% line coverage, 95.23% branch coverage
- **Middlewares**: 100% line coverage, 100% branch coverage
- **Routes**: 100% line coverage, 100% branch coverage

Coverage reports are generated in the `coverage/` directory.

## Mock Helpers

Common mock utilities are available in `tests/utils/mockHelpers.js`:

- `createMockUserModel()`: Creates a mock user model
- `mockUserData`: Sample user data
- `createMockRequest()`: Creates mock Express request object
- `createMockResponse()`: Creates mock Express response object

## Best Practices

1. **Isolation**: Each test should be independent
2. **Descriptive Names**: Test names should clearly describe what is being tested
3. **Arrange-Act-Assert**: Follow the AAA pattern
4. **Mock Verification**: Always verify that mocks were called correctly
5. **Error Testing**: Test both success and error scenarios
6. **Edge Cases**: Test boundary conditions and edge cases
