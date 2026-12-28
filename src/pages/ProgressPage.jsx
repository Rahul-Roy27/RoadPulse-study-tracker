import { useMemo, useRef } from 'react';
import {
  CheckCircleIcon,
  FlameIcon,
  NavIcon,
  TimerIcon,
} from '../components/ui/Icons.jsx';
import {
  buildHeatmapWeeks,
  HEATMAP_DAY_LABELS,
  HEATMAP_END,
  HEATMAP_START,
} from '../lib/dates.js';
import {
  animateBars,
  animateHeatmap,
  batchReveal,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';
import { history, streak, sumActualHours } from '../lib/streak.js';

const HEATMAP_WEEKS = buildHeatmapWeeks();

const MONTHS = [
  { key: 'January', label: 'Jan (W1–4)', weeks: [1, 2, 3, 4] },
  { key: 'February', label: 'Feb (W5–8)', weeks: [5, 6, 7, 8] },
  { key: 'March', label: 'Mar (W9–12)', weeks: [9, 10, 11, 12] },
  { key: 'April', label: 'Apr (W13–16)', weeks: [13, 14, 15, 16] },
  { key: 'May', label: 'May (W17–20)', weeks: [17, 18, 19, 20] },
];

export function ProgressPage({ roadmap, state }) {
  const { weeks, tasks, projects, dropdowns, demoMeta } = roadmap;
  const pageRef = useRef(null);
  const monthBuckets = demoMeta?.monthBuckets || MONTHS;
  const hmStart = demoMeta?.heatmapStart || HEATMAP_START;
  const hmEnd = demoMeta?.heatmapEnd || HEATMAP_END;
  const heatmapWeeks = useMemo(
    () =>
      demoMeta
        ? buildHeatmapWeeks(hmStart, demoMeta.heatmapCols, hmEnd, new Map())
        : HEATMAP_WEEKS,
    [demoMeta, hmStart, hmEnd]
  );

  const completedTotal = useMemo(
    () => tasks.filter((t) => state.taskProgress[t.id]?.status === 'Completed').length,
    [tasks, state.taskProgress]
  );
  const overallPct = tasks.length ? Math.round((completedTotal / tasks.length) * 100) : 0;

  const items = useMemo(() => history(state, tasks), [state, tasks]);
  const s = useMemo(() => streak(items), [items]);

  const totalPlannedHours = useMemo(
    () => tasks.reduce((sum, t) => sum + (t.hours || 0), 0),
    [tasks]
  );
  const allWeeksSet = useMemo(() => new Set(weeks.map((w) => w.n)), [weeks]);
  const totalLoggedHours = useMemo(
    () => sumActualHours(state, tasks, allWeeksSet),
    [state, tasks, allWeeksSet]
  );

  const weeksCompleted = useMemo(
    () =>
      weeks.filter((w) => {
        const wt = tasks.filter((t) => t.week === w.n);
        return wt.length > 0 && wt.every((t) => state.taskProgress[t.id]?.status === 'Completed');
      }).length,
    [weeks, tasks, state.taskProgress]
  );

  const trackStats = useMemo(
    () =>
      dropdowns.tracks.map((track) => {
        const scoped = tasks.filter((t) => t.track === track);
        const done = scoped.filter((t) => state.taskProgress[t.id]?.status === 'Completed').length;
        const pct = scoped.length ? Math.round((done / scoped.length) * 100) : 0;
        return { track, total: scoped.length, done, pct };
      }),
    [dropdowns.tracks, tasks, state.taskProgress]
  );

  const monthStats = useMemo(
    () =>
      monthBuckets.map((m) => {
        const scoped = tasks.filter((t) => t.month === m.key);
        const planned = scoped.reduce((sum, t) => sum + (t.hours || 0), 0);
        const actual = sumActualHours(state, scoped, new Set(m.weeks));
        const pct = planned > 0 ? Math.min(100, (actual / planned) * 100) : 0;
        return { ...m, planned, actual, pct };
      }),
    [monthBuckets, tasks, state]
  );

  const activeInWindow = useMemo(() => {
    let count = 0;
    for (const d of s.active) {
      if (d >= hmStart && d <= hmEnd) count++;
    }
    return count;
  }, [s.active, hmStart, hmEnd]);

  const achievements = useMemo(() => {
    const w1Tasks = tasks.filter((t) => t.week === 1);
    const w1Done =
      w1Tasks.length > 0 &&
      w1Tasks.every((t) => state.taskProgress[t.id]?.status === 'Completed');
    const dsaSolvedWithDate = (state.dsaProblems || []).filter(
      (p) => p.status === 'Solved' && p.dateSolved
    ).length;
    const shippedProject = [
      ...(projects || []).map((p) => ({ ...p, ...(state.projectProgress?.[p.id] || {}) })),
      ...(state.customProjects || []),
    ].some((merged) => merged.status === 'Completed' && Boolean((merged.githubUrl || '').trim()));
    const direction = state.career?.capstoneDirection || state.career?.direction || '';
    const decisionLocked = Boolean(direction && direction !== 'Undecided / Pending');

    return [
      {
        id: 'first-session',
        title: 'First Focus Block',
        desc: 'Log your first study session',
        unlocked: (state.sessions || []).length >= 1,
        icon: <TimerIcon />,
      },
      {
        id: 'week-1',
        title: 'Week 1 Complete',
        desc: 'Finish all tasks in Week 1',
        unlocked: w1Done,
        icon: <CheckCircleIcon />,
      },
      {
        id: 'streak-7',
        title: '7-Day Streak',
        desc: 'Complete 1 full Mon–Sun week',
        unlocked: s.best >= 7,
        icon: <FlameIcon />,
      },
      {
        id: 'dsa-10',
        title: demoMeta ? '3 Problems Solved' : '10 DSA Solved',
        desc: demoMeta ? 'Solve 3 practice problems' : 'Solve 10 problems with dates',
        unlocked: dsaSolvedWithDate >= (demoMeta ? 3 : 10),
        icon: <NavIcon name="DSA" />,
      },
      {
        id: 'github-ship',
        title: demoMeta ? 'First Project Shipped' : 'First GitHub Ship',
        desc: 'Complete a project with repo link',
        unlocked: shippedProject,
        icon: <NavIcon name="Projects" />,
      },
      {
        id: 'march-decision',
        title: demoMeta ? 'Track Decision' : 'March Decision',
        desc: demoMeta ? 'Choose a focus direction' : 'Lock April Capstone emphasis',
        unlocked: decisionLocked,
        icon: <NavIcon name="Career" />,
      },
    ];
  }, [tasks, projects, state, s.best, demoMeta]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.prog-header, .prog-stat-card'), { y: 10, duration: 0.28, stagger: 0.035 });
        animateBars(q('.prog-bar-fill'));
        animateHeatmap(q('.hm-cell:not(.is-empty-slot)'));
        batchReveal(q('.prog-panel, .prog-ach-card'), { stagger: 0.035 });
      });
    },
    []
  );

  return (
    <div className="prog-page" ref={pageRef}>
      <header className="prog-header">
        <div>
          <div className="prog-kicker">
            {demoMeta ? 'SAMPLE ANALYTICS • RELATIVE TIMELINE' : '20-WEEK ANALYTICS • JAN 10 – MAY 31, 2027'}
          </div>
          <h1 className="prog-title">Progress</h1>
        </div>

        <div className="prog-rule-pill">
          <span className="prog-rule-icon">
            <FlameIcon />
          </span>
          <div>
            <div className="prog-rule-title">Streak Rule</div>
            <div className="prog-rule-sub">1 rest day per Mon–Sun week keeps streak</div>
          </div>
        </div>
      </header>

      <section className="prog-stats-grid" aria-label="Overall progress summary">
        <div className="prog-stat-card">
          <div className="prog-stat-label">OVERALL COMPLETION</div>
          <div className="prog-stat-val is-mint">{overallPct}%</div>
          <div className="prog-stat-sub">
            {completedTotal} / {tasks.length} tasks
          </div>
        </div>

        <div className="prog-stat-card">
          <div className="prog-stat-label">CURRENT STREAK</div>
          <div className="prog-stat-val is-amber">
            {s.current} {s.current === 1 ? 'day' : 'days'}
          </div>
          <div className="prog-stat-sub">
            Best: {s.best} {s.best === 1 ? 'day' : 'days'}
          </div>
        </div>

        <div className="prog-stat-card">
          <div className="prog-stat-label">LOGGED HOURS</div>
          <div className="prog-stat-val">{totalLoggedHours.toFixed(1)}h</div>
          <div className="prog-stat-sub">Planned: {totalPlannedHours.toFixed(0)}h</div>
        </div>

        <div className="prog-stat-card">
          <div className="prog-stat-label">WEEKS COMPLETED</div>
          <div className="prog-stat-val">
            {weeksCompleted} / {weeks.length}
          </div>
          <div className="prog-stat-sub">Completes when tasks do</div>
        </div>
      </section>

      <div className="prog-mid-grid">
        <section className="prog-panel" aria-label="Track Progress">
          <h2 className="prog-panel-title">Track Progress</h2>
          <div className="prog-bars-list">
            {trackStats.map((t) => (
              <div key={t.track} className="prog-bar-item">
                <div className="prog-bar-top">
                  <span>{t.track}</span>
                  <span className="prog-bar-nums">
                    {t.pct}% ({t.done}/{t.total})
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill prog-bar-fill" style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="prog-panel" aria-label="Planned vs Actual Hours">
          <div className="prog-panel-head">
            <h2 className="prog-panel-title">Planned vs Actual Hours</h2>
            <span className="prog-panel-hint">{demoMeta ? 'Weekly pace' : '9–12h / week'}</span>
          </div>
          <div className="prog-bars-list">
            {monthStats.map((m) => (
              <div key={m.key} className="prog-month-row">
                <span className="prog-month-label">{m.label}</span>
                <div className="progress-track">
                  <div className="progress-fill prog-bar-fill" style={{ width: `${m.pct}%` }} />
                </div>
                <span className="prog-month-nums">
                  {m.actual.toFixed(1)} / {m.planned.toFixed(1)}h
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="prog-panel" aria-label="Study Consistency Heatmap">
        <div className="prog-panel-head">
          <div>
            <h2 className="prog-panel-title">Study Consistency Heatmap</h2>
            <p className="prog-panel-sub">
              {demoMeta
                ? 'Active days & rest-day streak protection'
                : 'Jan 10 – May 31, 2027 • Active days & rest-day streak protection'}
            </p>
          </div>
          <div className="prog-hm-right">
            <div className="prog-hm-legend">
              <span className="hm-cell lvl-0" />
              <span>Off</span>
              <span className="hm-cell is-rest" />
              <span>Rest</span>
              <span className="hm-cell lvl-3" />
              <span>Active</span>
            </div>
            <span className="prog-panel-hint">{activeInWindow} active days</span>
          </div>
        </div>

        <div className="hm-scroll">
          <div className="hm-layout">
            <div className="hm-day-labels" aria-hidden="true">
              <span className="hm-month-spacer" />
              {HEATMAP_DAY_LABELS.map((label, idx) => (
                <span key={idx} className="hm-day-label">
                  {label}
                </span>
              ))}
            </div>

            <div className="hm-weeks-grid">
              {heatmapWeeks.map((week) => (
                <div key={week.col} className="hm-week-col">
                  <span className="hm-month-label">{week.month}</span>
                  {week.days.map((dateStr, rowIdx) => {
                    if (!dateStr) {
                      return (
                        <span key={rowIdx} className="hm-cell is-empty-slot" aria-hidden="true" />
                      );
                    }
                    const isActive = s.active.has(dateStr);
                    const isRest = !isActive && s.restDays.has(dateStr);
                    let cls = 'hm-cell lvl-0';
                    let title = `${dateStr}: No activity`;
                    if (isActive) {
                      cls = 'hm-cell lvl-3';
                      title = `${dateStr}: Active`;
                    } else if (isRest) {
                      cls = 'hm-cell is-rest';
                      title = `${dateStr}: Protected rest day`;
                    }
                    return <span key={dateStr} className={cls} title={title} />;
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="prog-panel" aria-label="Achievements">
        <div className="prog-panel-head">
          <h2 className="prog-panel-title">Achievements</h2>
          <span className="prog-panel-hint">{unlockedCount} / 6 unlocked</span>
        </div>

        <div className="prog-ach-grid">
          {achievements.map((a) => (
            <div key={a.id} className={`prog-ach-card ${a.unlocked ? 'is-unlocked' : ''}`}>
              <div className="prog-ach-icon">{a.icon}</div>
              <div className="prog-ach-body">
                <div className="prog-ach-title">{a.title}</div>
                <div className="prog-ach-desc">{a.desc}</div>
              </div>
              {a.unlocked && <span className="prog-ach-badge">Unlocked</span>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
