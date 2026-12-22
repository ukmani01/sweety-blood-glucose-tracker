// Set deterministic test environment defaults before app/env modules load
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-for-sweety-suite-123456';
process.env.BCRYPT_SALT_ROUNDS = process.env.BCRYPT_SALT_ROUNDS || '4';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sweety_test?schema=public';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
