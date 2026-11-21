import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/QubroGhostHunter/',
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
