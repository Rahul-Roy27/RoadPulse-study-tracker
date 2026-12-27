import { useEffect, useRef, useState } from 'react';
import { CheckCircleIcon, ClockGreenIcon, FlagIcon, TimerIcon } from '../components/ui/Icons.jsx';
import { TaskCard } from '../components/ui/TaskCard.jsx';
import { getCurrentWeek } from '../lib/dates.js';
import { gsap, ScrollTrigger } from '../lib/motion.js';
import { history, streak } from '../lib/streak.js';

const STAGES = [
  { id: 1, label: 'JAN • Python Foundations', range: 'W1–4', weeks: [1, 2, 3, 4], stageName: 'Core Foundations' },
  { id: 2, label: 'FEB • SQL & FastAPI', range: 'W5–8', weeks: [5, 6, 7, 8], stageName: 'SQL, Pandas & FastAPI' },
  { id: 3, label: 'MAR • AI & Data Eng', range: 'W9–12', weeks: [9, 10, 11, 12], stageName: 'AI & Data Engineering' },
  { id: 4, label: 'APR • Capstone', range: 'W13–16', weeks: [13, 14, 15, 16], stageName: 'Hybrid Capstone (AI+DE)' },
  { id: 5, label: 'MAY • Interviews', range: 'W17–20', weeks: [17, 18, 19, 20], stageName: 'Portfolio & Interviews' },
];

export function TodayPage({
  roadmap,
  state,
  onOpenDetail,
  onOpenLogSession,
  onOpenFocus,
  onOpenLogDsa,
}) {
  const { weeks, tasks, projects } = roadmap;
  const [showAllWeek, setShowAllWeek] = useState(false);

  const currentW = getCurrentWeek(weeks);
  const currentStage = STAGES.find((s) => s.weeks.includes(currentW.n)) || STAGES[0];

  const completedTotal = tasks.filter((t) => state.taskProgress[t.id]?.status === 'Completed').length;
  const weekTasks = tasks.filter((t) => t.week === currentW.n);
  const pendingWeekTasks = weekTasks.filter((t) => state.taskProgress[t.id]?.status !== 'Completed');
  const displayedTasks = showAllWeek ? weekTasks : pendingWeekTasks.slice(0, 3);

  const plannedWeekHours = weekTasks.reduce((sum, t) => sum + (t.hours || 0), 0);
  const weekTaskIds = new Set(weekTasks.map((t) => t.id));
  const actualWeekHours =
    weekTasks.reduce((sum, t) => {
      const saved = state.taskProgress[t.id]?.actualHours;
      if (saved !== undefined && saved !== null) {
        return sum + (Number(saved) || 0);
      }
      const taskSessionSum = state.sessions
        .filter((s) => s.taskId === t.id)
        .reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
      return sum + taskSessionSum;
    }, 0) +
    state.sessions
      .filter((s) => s.weekNumber === currentW.n && !weekTaskIds.has(s.taskId))
      .reduce((sum, s) => sum + (Number(s.hours) || 0), 0);
  const weekPct = plannedWeekHours > 0 ? Math.min(100, (actualWeekHours / plannedWeekHours) * 100) : 0;

  const items = history(state, tasks);
  const s = streak(items);

  const dsaSolved = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const projectsShipped = projects.filter(
    (p) => (state.projectProgress?.[p.id]?.status || p.status) === 'Completed'
  ).length;
  const internshipsApplied = (state.internships || []).filter((i) =>
    ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'No Response'].includes(i.status)
  ).length;

  const firstFocusId = displayedTasks.find((t) => t.track !== 'DSA (Parallel)')?.id || displayedTasks[0]?.id;
  const pageRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'transform,opacity' } });
      tl.from('.hero-meta-row, .hero-title, .hero-actions', {
        y: 12,
        opacity: 0,
        duration: 0.35,
        stagger: 0.06,
      })
        .from(
          '.stage-box',
          {
            y: 10,
            opacity: 0,
            duration: 0.3,
            stagger: 0.04,
          },
          '-=0.18'
        )
        .from(
          '.progress-fill',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.5,
            ease: 'power2.out',
          },
          '-=0.2'
        );

      ScrollTrigger.batch('.task-card, .pulse-card, .tip-card', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 14,
            opacity: 0,
            duration: 0.35,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, pageRef);

    return () => mm.revert();
  }, []);

  return (
    <div className="today-page" ref={pageRef}>
      <header className="hero-section">
        <div className="hero-meta-row">
          <span className="week-pill">Week {currentW.n} of {weeks.length}</span>
          <span className="hero-meta-text">
            {currentW.dateRange}, 2027 &nbsp;•&nbsp; Stage {currentStage.id}: {currentStage.stageName}
          </span>
        </div>

        <h1 className="hero-title">{currentW.objective}</h1>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => onOpenLogSession(weekTasks[0])}
          >
            <CheckCircleIcon />
            <span>Log Session</span>
          </button>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onOpenFocus(weekTasks[0])}
          >
            <TimerIcon />
            <span>Start 25m Focus</span>
          </button>
        </div>
      </header>

      <section className="route-card" aria-label="20-week roadmap progress">
        <div className="route-head">
          <div className="route-title-wrap">
            <h2 className="section-title-sm">The Route</h2>
            <span className="route-count">{completedTotal} / {tasks.length} tasks completed</span>
          </div>
          <div className="route-legend">
            <span className="legend-item">
              <i className="dot dot-mint" />
              <span>Your position (W{currentW.n})</span>
            </span>
            <span className="legend-item">
              <i className="dot dot-amber" />
              <span>Stage milestone</span>
            </span>
          </div>
        </div>

        <div className="stage-grid">
          {STAGES.map((stage) => {
            const isActiveStage = stage.id === currentStage.id;
            return (
              <div key={stage.id} className={`stage-box ${isActiveStage ? 'is-active' : ''}`}>
                <div className="stage-box-top">
                  <span className="stage-label">{stage.label}</span>
                  <span className="stage-range">{stage.range}</span>
                </div>
                <div className="stage-bars">
                  {stage.weeks.map((wn, idx) => {
                    const isMilestone = idx === 3;
                    const isCurrent = wn === currentW.n;
                    const wTasks = tasks.filter((t) => t.week === wn);
                    const wDone = wTasks.length > 0 && wTasks.every((t) => state.taskProgress[t.id]?.status === 'Completed');
                    let cls = 'week-bar';
                    if (isCurrent) cls += ' is-current';
                    else if (wDone) cls += ' is-done';
                    else if (isMilestone) cls += ' is-milestone';
                    return <span key={wn} className={cls} title={`Week ${wn}`} />;
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="today-columns">
        <section className="up-next-col" aria-label={`Up next in Week ${currentW.n}`}>
          <div className="col-head">
            <div className="col-head-left">
              <h2 className="section-title">Up next in Week {currentW.n}</h2>
              <span className="count-pill">{displayedTasks.length}</span>
            </div>
            <button
              type="button"
              className="link-btn"
              onClick={() => setShowAllWeek((v) => !v)}
            >
              {showAllWeek ? 'Show top 3' : `All ${weekTasks.length} Week ${currentW.n} tasks →`}
            </button>
          </div>

          <div className="task-stack">
            {displayedTasks.length > 0 ? (
              displayedTasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  progress={state.taskProgress[t.id]}
                  isPrimaryFocus={t.id === firstFocusId}
                  onDetail={onOpenDetail}
                  onStartFocus={onOpenFocus}
                  onLogSession={onOpenLogSession}
                  onLogDsa={onOpenLogDsa}
                />
              ))
            ) : (
              <div className="empty-card">
                All Week {currentW.n} tasks completed
              </div>
            )}
          </div>
        </section>

        <aside className="pulse-col" aria-label="Pulse summary">
          <div className="col-head">
            <h2 className="section-title">Pulse</h2>
          </div>

          <div className="pulse-stack">
            <div className="pulse-card">
              <div className="pulse-hours-top">
                <span className="pulse-sub">Week {currentW.n} Study Hours</span>
                <span className="pulse-clock-icon">
                  <ClockGreenIcon />
                </span>
              </div>
              <div className="pulse-hours-val">
                <span className="big-num">{actualWeekHours.toFixed(1)}</span>
                <span className="slash-num"> / {plannedWeekHours.toFixed(1)} hrs</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${weekPct}%` }} />
              </div>
              <div className="pulse-divider" />
              <div className="streak-row">
                <div>
                  <div className="pulse-sub">Current Streak</div>
                  <div className="streak-val">{s.current} {s.current === 1 ? 'day' : 'days'}</div>
                </div>
                <span className="rest-pill">1 rest day / wk</span>
              </div>
            </div>

            <div className="pulse-card">
              <h3 className="pulse-card-title">Roadmap Totals</h3>
              <div className="totals-list">
                <div className="totals-row">
                  <span>DSA problems solved</span>
                  <strong>{dsaSolved}</strong>
                </div>
                <div className="totals-row">
                  <span>Projects shipped (GitHub)</span>
                  <strong>{projectsShipped} / {projects.length}</strong>
                </div>
                <div className="totals-row">
                  <span>Internships applied</span>
                  <strong>{internshipsApplied}</strong>
                </div>
              </div>
            </div>

            <div className="tip-card">
              <span className="tip-icon">
                <FlagIcon />
              </span>
              <p className="tip-text">
                {state.sessions.length === 0
                  ? `Week ${currentW.n} starts ${currentW.dateRange}, 2027. Pick one task above or start a 25-minute focus timer to log your first session.`
                  : `You have logged ${state.sessions.length} study session${state.sessions.length === 1 ? '' : 's'} so far. Keep momentum steady with 45–60 min focused blocks.`}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
