import type { ReducedMotionPreference, ThemePreference } from '../types/bugbook';

export const INTRO_SEEN_SESSION_KEY = 'bugbook_intro_seen_v1';

export function hasSeenIntroThisSession(): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_SEEN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeenThisSession(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    window.sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');
  } catch {
    // Safe fallback if sessionStorage is restricted
  }
}

export function clearIntroSeenThisSession(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    window.sessionStorage.removeItem(INTRO_SEEN_SESSION_KEY);
  } catch {
    // Safe fallback
  }
}

export function detectPrefersReducedMotion(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function resolveReducedMotion(preference: ReducedMotionPreference = 'auto'): boolean {
  if (preference === 'reduce') return true;
  if (preference === 'standard') return false;
  return detectPrefersReducedMotion();
}

export function detectSystemTheme(): 'dark' | 'light' {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function resolveEffectiveTheme(preference: ThemePreference = 'dark'): 'dark' | 'light' {
  if (preference === 'system') {
    return detectSystemTheme();
  }
  return preference === 'light' ? 'light' : 'dark';
}
