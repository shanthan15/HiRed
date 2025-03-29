// This will help suppress common Mongoose/MongoDB warnings during tests
jest.mock('mongoose', () => {
    const originalModule = jest.requireActual('mongoose');
    return {
      ...originalModule,
      connect: jest.fn().mockResolvedValue({}),
      connection: {
        ...originalModule.connection,
        once: jest.fn(),
        on: jest.fn()
      }
    };
  });
  
  // Mock process.env to avoid environmental variable issues in tests
  process.env.SECRET_KEY = 'test-secret-key';