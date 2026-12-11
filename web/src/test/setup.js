import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest n'expose pas les globales de test : le nettoyage automatique de
// React Testing Library doit être déclenché explicitement.
afterEach(() => {
  cleanup();
});
