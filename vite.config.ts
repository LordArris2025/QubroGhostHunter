import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/QubroGhostHunter/',
  test: {
    include: ['src/**/*.test.ts'],
    // v36: the long property tests (whole simulated runs at every level) need more than 5 s on a busy machine.
    testTimeout: 30000,
    environment: 'node',
  },
});
