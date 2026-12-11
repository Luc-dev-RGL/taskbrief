import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Configuration des tests unitaires et de composants (Vitest + jsdom).
// Les parcours navigateur sont gérés séparément par Playwright.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    environmentOptions: {
      jsdom: {
        url: 'http://localhost/',
      },
    },
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.{test,spec}.{js,jsx}'],
    clearMocks: true,
    restoreMocks: true,
  },
});
