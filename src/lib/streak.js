import { day, shift } from './dates.js';

export function history(state, tasks) {
  return [
    ...state.sessions.map((s) => ({
      id: s.id,
      date: s.date,
      type: 'Session',
      text: `${s.taskTopic}, ${s.hours}h`,
    })),
    ...tasks
      .filter((t) => state.taskProgress[t.id]?.status === 'Completed')
      .map((t) => ({
        id: t.id,
        date: state.taskProgress[t.id].completedDate,
        type: 'Task',
        text: t.topic,
      })),
    ...state.dsaProblems
      .filter((p) => p.status === 'Solved')
      .map((p) => ({
        id: p.id,
        date: p.dateSolved,
        type: 'DSA',
        text: p.name,
      })),
  ]
    .filter((i) => i.date)
    .sort((a, b) => b.date.localeCompare(a.date));
}

// One rest day per Monday-Sunday week keeps the streak alive.
export function streak(items) {
  const active = new Set(items.map((i) => i.date));
  const restDays = new Set();
  const today = day();
  let current = 0;
  let best = 0;
  let rested = '';
  for (let d = [...active].sort()[0]; d && d <= today; d = shift(d, 1)) {
    if (active.has(d)) best = Math.max(best, ++current);
    else if (d !== today) {
      const monday = shift(d, -((new Date(d + 'T12:00').getDay() + 6) % 7));
      if (rested !== monday) {
        rested = monday;
        restDays.add(d);
      } else {
        current = 0;
      }
    }
  }
  return { current, best, active, restDays };
}

export function sumActualHours(state, scopedTasks, weekNumbers) {
  const taskIds = new Set(scopedTasks.map((t) => t.id));
  const taskSum = scopedTasks.reduce((sum, t) => {
    const saved = state.taskProgress[t.id]?.actualHours;
    if (saved !== undefined && saved !== null) {
      return sum + (Number(saved) || 0);
    }
    const taskSessions = (state.sessions || [])
      .filter((s) => s.taskId === t.id)
      .reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
    return sum + taskSessions;
  }, 0);

  const customSum = (state.sessions || [])
    .filter((s) => weekNumbers.has(s.weekNumber) && !taskIds.has(s.taskId))
    .reduce((sum, s) => sum + (Number(s.hours) || 0), 0);

  return taskSum + customSum;
}
