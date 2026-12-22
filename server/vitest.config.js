import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    // Integration tests share a PostgreSQL database; run files sequentially to avoid cross-test interference
    fileParallelism: false,
    setupFiles: ['./tests/setup.js'],
    testTimeout: 15000,
  },
});
