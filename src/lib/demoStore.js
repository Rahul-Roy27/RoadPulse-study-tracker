import { useCallback, useMemo, useState } from 'react';
import {
  buildDemoRoadmap,
  createEmptyDemoState,
  createSampleDemoState,
} from '../data/demoSample.js';

/**
 * Pure in-memory demo store for the landing page interactive workspace.
 * Never reads or writes localStorage or imports roadmap.json.
 */
export function useDemoStore() {
  const roadmap = useMemo(() => buildDemoRoadmap(), []);
  const [state, setState] = useState(() => createSampleDemoState());

  const loadSample = useCallback(() => {
    setState(createSampleDemoState());
  }, []);

  const resetDemo = useCallback(() => {
    setState(createEmptyDemoState());
  }, []);

  return { roadmap, state, setState, loadSample, resetDemo };
}
