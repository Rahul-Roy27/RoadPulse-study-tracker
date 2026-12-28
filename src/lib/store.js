import { useEffect, useState } from 'react';
import {
  appendStudySession,
  createEmptyState,
  deleteStudySession,
  INITIAL_STATE,
  updateStudySession,
} from './sessionActions.js';

export const STORAGE_KEY = 'ai_de_roadmap_v1';

export function useStore() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...INITIAL_STATE, ...JSON.parse(raw) } : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      alert('Storage limit reached. Remove large attached files or export a backup.');
    }
  }, [state]);

  useEffect(() => {
    const theme = state.theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  }, [state.theme]);

  return [state, setState];
}

export {
  appendStudySession,
  createEmptyState,
  deleteStudySession,
  updateStudySession,
};
