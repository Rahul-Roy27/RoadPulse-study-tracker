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
  const today = day();
  let current = 0;
  let best = 0;
  let rested = '';
  for (let d = [...active].sort()[0]; d && d <= today; d = shift(d, 1)) {
    if (active.has(d)) best = Math.max(best, ++current);
    else if (d !== today) {
      const monday = shift(d, -((new Date(d + 'T12:00').getDay() + 6) % 7));
      if (rested !== monday) rested = monday;
      else current = 0;
    }
  }
  return { current, best, active };
}
