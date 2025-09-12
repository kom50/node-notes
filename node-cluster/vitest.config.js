// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node', // Use Node.js environment for HTTP server tests
    globals: true, // Enable globals like describe, it, expect without imports (optional)
    include: ['__tests__/**/*.{test,spec}.js'], // Test file pattern
    coverage: {
      provider: 'v8', // Use V8 coverage provider
      enabled: false, // Enable coverage if needed
    },
  },
});
