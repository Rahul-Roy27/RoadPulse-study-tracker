import { useMemo, useRef, useState } from 'react';
import { NavIcon } from '../components/ui/Icons.jsx';
import { batchReveal, staggerEnter, useGsapScope, withMotion } from '../lib/motion.js';
import { deleteStudySession } from '../lib/sessionActions.js';

const FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'Session', label: 'Study Sessions' },
  { id: 'DSA', label: 'DSA Solves' },
  { id: 'Task', label: 'Roadmap Tasks' },
];

function formatDateHeading(iso) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function HistoryPage({
  roadmap,
  state,
  setState,
  onLogSession,
  onEditSession,
  onEditDsa,
  onOpenTaskDetail,
}) {
  const { tasks, demoMeta } = roadmap;
  const [typeFilter, setTypeFilter] = useState('All');
  const pageRef = useRef(null);
  const filters = useMemo(
    () =>
      FILTERS.map((f) =>
        f.id === 'DSA' && demoMeta ? { ...f, label: demoMeta.problemLabel || 'Problem Sets' } : f
      ),
    [demoMeta]
  );

  const entries = useMemo(() => {
    const sessionEntries = (state.sessions || []).map((s) => ({
      key: `Session-${s.id}`,
      id: s.id,
      type: 'Session',
      badge: 'Study Session',
      date: s.date,
      title: s.taskTopic,
      meta: [
        s.weekNumber ? `W${s.weekNumber}` : null,
        `${Number(s.hours || 0).toFixed(2).replace(/\.00$/, '.0')}h`,
        s.track || null,
        s.notes || null,
      ]
        .filter(Boolean)
        .join(' • '),
      raw: s,
    }));

    const dsaEntries = (state.dsaProblems || [])
      .filter((p) => p.status === 'Solved' && p.dateSolved)
      .map((p) => ({
        key: `DSA-${p.id}`,
        id: p.id,
        type: 'DSA',
        badge: demoMeta ? `${demoMeta.problemSingular || 'Problem'} Solve` : 'DSA Solve',
        date: p.dateSolved,
        title: `${p.problemNumber ? `#${p.problemNumber} ` : ''}${p.name}`,
        meta: [p.topic, p.difficulty, p.platform].filter(Boolean).join(' • '),
        raw: p,
      }));

    const taskEntries = tasks
      .filter((t) => state.taskProgress[t.id]?.status === 'Completed' && state.taskProgress[t.id]?.completedDate)
      .map((t) => ({
        key: `Task-${t.id}`,
        id: t.id,
        type: 'Task',
        badge: 'Roadmap Task',
        date: state.taskProgress[t.id].completedDate,
        title: t.topic,
        meta: `W${t.week} • ${t.track} • ${t.hours}h planned`,
        raw: t,
      }));

    return [...sessionEntries, ...dsaEntries, ...taskEntries]
      .filter((e) => e.date)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.sessions, state.dsaProblems, state.taskProgress, tasks]);

  const filtered = useMemo(() => {
    if (typeFilter === 'All') return entries;
    return entries.filter((e) => e.type === typeFilter);
  }, [entries, typeFilter]);

  const dayGroups = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      const list = map.get(item.date) || [];
      list.push(item);
      map.set(item.date, list);
    }
    return [...map.entries()].map(([date, items]) => {
      const dayHours = items
        .filter((i) => i.type === 'Session')
        .reduce((sum, i) => sum + (Number(i.raw.hours) || 0), 0);
      return { date, items, dayHours };
    });
  }, [filtered]);

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.hist-header, .hist-filter-bar'), { y: 10, duration: 0.28, stagger: 0.05 });
      });
    },
    []
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        batchReveal(q('.hist-day-card'), { stagger: 0.035 });
      });
    },
    [typeFilter, filtered.length]
  );

  const handleEdit = (item) => {
    if (item.type === 'Session') onEditSession(item.raw);
    else if (item.type === 'DSA') onEditDsa(item.raw);
    else if (item.type === 'Task') onOpenTaskDetail(item.raw);
  };

  const handleDelete = (item) => {
    if (item.type === 'Session') {
      if (!confirm(`Delete session "${item.title}" (${item.raw.hours}h)?`)) return;
      deleteStudySession(setState, item.raw);
    } else if (item.type === 'DSA') {
      if (!confirm(`Delete DSA problem "${item.raw.name}"?`)) return;
      setState((s) => ({
        ...s,
        dsaProblems: s.dsaProblems.filter((p) => p.id !== item.id),
      }));
    } else if (item.type === 'Task') {
      if (!confirm(`Mark "${item.title}" as In Progress and remove completion date?`)) return;
      setState((s) => ({
        ...s,
        taskProgress: {
          ...s.taskProgress,
          [item.id]: {
            ...(s.taskProgress[item.id] || {}),
            status: 'In Progress',
            completedDate: null,
          },
        },
      }));
    }
  };

  return (
    <div className="hist-page" ref={pageRef}>
      <header className="hist-header">
        <div>
          <div className="hist-kicker">DAY-BY-DAY TIMELINE</div>
          <h1 className="hist-title">History</h1>
        </div>
        <button type="button" className="btn btn-primary btn-lg" onClick={onLogSession}>
          <span>+ Log Session</span>
        </button>
      </header>

      <div className="hist-filter-bar">
        <div className="hist-filter-pills" role="group" aria-label="Filter history entries">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`hist-filter-btn ${typeFilter === f.id ? 'is-active' : ''}`}
              onClick={() => setTypeFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <span className="hist-count">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {dayGroups.length === 0 ? (
        <section className="hist-empty-card" aria-label="Empty history">
          <span className="hist-empty-icon">
            <NavIcon name="History" />
          </span>
          <h2 className="hist-empty-title">
            {entries.length === 0 ? 'No history recorded yet' : 'No matching entries'}
          </h2>
          <p className="hist-empty-desc">
            {entries.length === 0
              ? demoMeta
                ? 'Your logged sessions, solved problems, and completed roadmap tasks will appear here chronologically with edit and delete controls.'
                : 'Your logged study sessions, solved DSA problems, and completed roadmap tasks will appear here chronologically with edit and delete controls.'
              : 'Switch the filter above to view other recorded activity.'}
          </p>
        </section>
      ) : (
        <div className="hist-timeline">
          {dayGroups.map((group) => (
            <section key={group.date} className="hist-day-card" aria-label={group.date}>
              <div className="hist-day-head">
                <h2 className="hist-day-date">{formatDateHeading(group.date)}</h2>
                <span className="hist-day-meta">
                  {group.items.length} {group.items.length === 1 ? 'entry' : 'entries'}
                  {group.dayHours > 0 ? ` • ${group.dayHours.toFixed(1)}h studied` : ''}
                </span>
              </div>

              <div className="hist-day-list">
                {group.items.map((item) => (
                  <div key={item.key} className="hist-row">
                    <div className="hist-row-left">
                      <span className={`hist-type-badge is-${item.type.toLowerCase()}`}>
                        {item.badge}
                      </span>
                      <div className="hist-row-text">
                        <div className="hist-row-title">{item.title}</div>
                        {item.meta && <div className="hist-row-meta">{item.meta}</div>}
                      </div>
                    </div>

                    <div className="hist-row-actions">
                      <button
                        type="button"
                        className="btn-xs"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-xs is-danger"
                        onClick={() => handleDelete(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
