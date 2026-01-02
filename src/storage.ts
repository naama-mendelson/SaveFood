import type { AppState } from './models.js';

const KEY = 'food_rescue_state_v1';

export const loadState = (): AppState | null => {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AppState;
  } catch {
    return null;
  }
};

export const saveState = (state: AppState): void => {
  localStorage.setItem(KEY, JSON.stringify(state));
};

export const withState = <T>(fn: (s: AppState) => T): T => {
  const s = loadState();
  if (!s) {
    throw new Error('State is not initialized');
  }
  const res = fn(s);
  saveState(s);
  return res;
};
