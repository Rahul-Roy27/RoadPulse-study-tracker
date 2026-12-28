import { day, uid } from './dates.js';

export const INITIAL_STATE = {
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
  customProjects: [],
  lastExportAt: null,
  sidebarCollapsed: false,
  theme: 'dark',
};

export function createEmptyState(keepPrefs = {}) {
  return {
    ...INITIAL_STATE,
    sidebarCollapsed: Boolean(keepPrefs.sidebarCollapsed),
    theme: keepPrefs.theme === 'light' ? 'light' : 'dark',
  };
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

export function updateStudySession(setState, prevSession, patch) {
  const newHours = Number(patch.hours);
  if (!prevSession || !newHours || newHours <= 0) return;
  const delta = Number((newHours - (Number(prevSession.hours) || 0)).toFixed(2));

  setState((s) => {
    const nextProgress = { ...s.taskProgress };
    if (prevSession.taskId && nextProgress[prevSession.taskId] && delta !== 0) {
      const tp = nextProgress[prevSession.taskId];
      nextProgress[prevSession.taskId] = {
        ...tp,
        actualHours: Math.max(0, Number(((tp.actualHours || 0) + delta).toFixed(2))),
      };
    }
    return {
      ...s,
      sessions: s.sessions.map((x) =>
        x.id === prevSession.id ? { ...x, ...patch, hours: newHours } : x
      ),
      taskProgress: nextProgress,
    };
  });
}

export function deleteStudySession(setState, session) {
  if (!session) return;
  setState((s) => {
    const nextProgress = { ...s.taskProgress };
    if (session.taskId && nextProgress[session.taskId]) {
      const prev = nextProgress[session.taskId];
      nextProgress[session.taskId] = {
        ...prev,
        actualHours: Math.max(
          0,
          Number(((prev.actualHours || 0) - (Number(session.hours) || 0)).toFixed(2))
        ),
      };
    }
    return {
      ...s,
      sessions: s.sessions.filter((x) => x.id !== session.id),
      taskProgress: nextProgress,
    };
  });
}
