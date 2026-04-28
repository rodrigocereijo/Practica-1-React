import '@testing-library/jest-dom';
import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Limpiamos el DOM y el localStorage entre tests para evitar contaminación
afterEach(() => {
  cleanup();
});

beforeEach(() => {
  localStorage.clear();
});
