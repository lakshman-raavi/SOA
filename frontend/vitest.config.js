import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    pool: 'forks',
    forks: {
      singleFork: true,
    },
    setupFiles: './src/setupTests.js',
  },
});
