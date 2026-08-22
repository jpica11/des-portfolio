/**
 * Vitest configuration for running integration tests standalone.
 *
 * This config is used when running:
 *   npm run test:integration
 *
 * or via Docker:
 *   npm run test:integration:docker
 *
 * The tests run against a real PostgreSQL database and require:
 * - DATABASE_URL environment variable pointing to test database
 * - SESSION_SECRET environment variable
 * - TEST_API_URL environment variable (for Docker-based tests)
 */

import { defineConfig } from 'vitest/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    // Integration tests directory
    include: ['tests/integration/**/*.test.ts'],

    // Use Node environment for API testing
    environment: 'node',

    // Longer timeout for integration tests (database, network, etc.)
    testTimeout: 30000,

    // Hook timeout for setup/teardown
    hookTimeout: 60000,

    // Run tests sequentially to avoid database conflicts
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },

    // Reporter configuration
    reporters: ['verbose'],

    // Bail on first failure in CI
    bail: process.env.CI ? 1 : 0,
  },

  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, './shared'),
    },
  },
});
