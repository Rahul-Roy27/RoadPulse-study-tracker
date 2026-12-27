import { useEffect, useState } from 'react';
import { day, uid } from './dates.js';

export const STORAGE_KEY = 'ai_de_roadmap_v1';

const EMPTY = {
  taskProgress: {},
  sessions: [],
  dsaProblems: [],
  profile: {},
  projectProgress: {},
  skillProgress: {},
  internships: [],
  weeklyReviews: {},
  career: {},
  customResources: [],
  theme: 'dark',
};

export function useStore() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    } catch {
      return EMPTY;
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

export function appendStudySession(
  setState,
  {
    task = null,
    taskTopic = '',
    weekNumber = 1,
    track = '',
    plannedHours = null,
    hours,
    status = 'Completed',
    date = day(),
    interruptionNotes = '',
    notes = '',
  }
) {
  const actual = Number(hours);
  if (!actual || actual <= 0) return;
  const resolvedTopic = task?.topic || taskTopic.trim();
  if (!resolvedTopic) return;
  const resolvedWeek = task?.week || weekNumber;
  const resolvedTrack = task?.track || track;

  setState((s) => {
    const nextProgress = { ...s.taskProgress };
    if (task?.id) {
      const prev = nextProgress[task.id] || {
        status: 'Not Started',
        actualHours: 0,
        evidenceLink: '',
      };
      nextProgress[task.id] = {
        ...prev,
        status:
          status === 'Completed'
            ? 'Completed'
            : prev.status === 'Not Started'
              ? 'In Progress'
              : prev.status,
        completedDate:
          status === 'Completed' ? prev.completedDate || date : prev.completedDate,
        actualHours: Number(((prev.actualHours || 0) + actual).toFixed(2)),
      };
    }

    return {
      ...s,
      sessions: [
        ...s.sessions,
        {
          id: uid(),
          date,
          weekNumber: resolvedWeek,
          taskId: task?.id || '',
          taskTopic: resolvedTopic,
          track: resolvedTrack,
          plannedHours: plannedHours !== null ? Number(plannedHours) || 0 : task?.hours ?? actual,
          hours: actual,
          status,
          interruptionNotes,
          notes,
        },
      ],
      taskProgress: nextProgress,
    };
  });
}
