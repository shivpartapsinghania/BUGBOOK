import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  sessionStorage.setItem('bugbook_intro_seen_v1', '1');
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  sessionStorage.setItem('bugbook_intro_seen_v1', '1');
});
