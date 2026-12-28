import { forwardRef, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEMO_NAV_GROUPS } from '../../data/demoSample.js';
import { day, getCurrentWeek, shift } from '../../lib/dates.js';
import { history, streak } from '../../lib/streak.js';
import { CareerPage } from '../../pages/CareerPage.jsx';
import { DsaPage } from '../../pages/DsaPage.jsx';
import { HistoryPage } from '../../pages/HistoryPage.jsx';
import { InternshipsPage } from '../../pages/InternshipsPage.jsx';
import { LogFocusPage } from '../../pages/LogFocusPage.jsx';
import { ProfilePage } from '../../pages/ProfilePage.jsx';
import { ProgressPage } from '../../pages/ProgressPage.jsx';
import { ProjectsPage } from '../../pages/ProjectsPage.jsx';
import { ResourcesPage } from '../../pages/ResourcesPage.jsx';
import { RoadmapPage } from '../../pages/RoadmapPage.jsx';
import { SkillsPage } from '../../pages/SkillsPage.jsx';
import { WeeklyReviewPage } from '../../pages/WeeklyReviewPage.jsx';
import { Sidebar } from '../layout/Sidebar.jsx';
import { PlayIcon } from '../ui/Icons.jsx';

const TIMER_PRESETS = [25, 45, 60];
const ALL_DEMO_TABS = [
  ...DEMO_NAV_GROUPS.flatMap((g) => g.items),
  { id: 'Profile', label: 'Profile', icon: 'Profile' },
];

export const DashboardStage = forwardRef(function DashboardStage(
  {
    interactive = false,
    fullscreen = false,
    onToggleFullscreen,
    onLoadSample,
    onResetDemo,
    roadmap,
    state,
    setState,
    theme = 'dark',
    onToggleTheme,
    journeyBeat = 0,
    activeTab,
    onSelectTab,
    onToggleTask,
    timerPreset,
    onSelectPreset,
    timerSeconds,
    timerRunning,
    onToggleTimer,
    onResetTimer,
    onFinishTimer,
    onOpenTaskDetail,
    onOpenLogSession,
    onAddDsa,
    onEditDsa,
    onAddResource,
    onEditResource,
    onAddProject,
    onEditProject,
    onEditSkill,
    onAddApplication,
    onEditApplication,
    className = '',
  },
  ref
) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const currentW = getCurrentWeek(roadmap.weeks);
  const weekTasks = useMemo(
    () => roadmap.tasks.filter((t) => t.week === currentW.n),
    [roadmap.tasks, currentW.n]
  );
  const queueTasks = weekTasks.slice(0, 3);
  const extraTasksCount = Math.max(0, weekTasks.length - 3);
  const inProgressCount = weekTasks.filter(
    (t) => state.taskProgress?.[t.id]?.status === 'In Progress'
  ).length;
  const completedWeekCount = weekTasks.filter(
    (t) => state.taskProgress?.[t.id]?.status === 'Completed'
  ).length;

  const weeklyBars = useMemo(() => {
    const today = day();
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const iso = shift(today, -i);
      const dt = new Date(`${iso}T12:00`);
      const label = dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
      const hrs = (state.sessions || [])
        .filter((s) => s.date === iso)
        .reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
      days.push({ iso, label, hrs });
    }
    const maxHrs = Math.max(1.2, ...days.map((d) => d.hrs));
    return days.map((d) => ({
      ...d,
      pct: d.hrs > 0 ? Math.max(14, Math.min(100, Math.round((d.hrs / maxHrs) * 100))) : 8,
    }));
  }, [state.sessions]);

  const streakData = useMemo(() => {
    const items = history(state, roadmap.tasks);
    return streak(items);
  }, [state, roadmap.tasks]);

  const streakCells = useMemo(() => {
    const today = day();
    const cells = [];
    for (let i = 34; i >= 0; i -= 1) {
      const iso = shift(today, -i);
      const hasSession = (state.sessions || []).some((s) => s.date === iso);
      const isActive = streakData.active.has(iso);
      const isRest = streakData.restDays.has(iso);
      const hoursToday = (state.sessions || [])
        .filter((s) => s.date === iso)
        .reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
      let lvl = 0;
      if (isActive) {
        lvl = hoursToday >= 0.75 ? 3 : hasSession ? 2 : 1;
      } else if (isRest) {
        lvl = 1;
      }
      cells.push({ iso, lvl });
    }
    return cells;
  }, [state.sessions, streakData]);

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');
  const totalPresetSeconds = timerPreset * 60;
  const ringCircumference = 289;
  const ringOffset =
    totalPresetSeconds > 0
      ? Math.round(ringCircumference * (1 - timerSeconds / totalPresetSeconds))
      : 0;

  const sidebarVisualTab = !interactive
    ? journeyBeat === 2
      ? 'LogFocus'
      : journeyBeat === 3
      ? 'Progress'
      : activeTab
    : activeTab;

  const urlSlug =
    !interactive && activeTab === 'Today'
      ? journeyBeat === 1
        ? 'today · queue'
        : journeyBeat === 2
        ? 'today · focus'
        : journeyBeat === 3
        ? 'today · momentum'
        : 'today'
      : activeTab.toLowerCase();

  const activeViewNode =
    activeTab === 'Today' ? (
      <div className="lp-dash-main">
        <div className="lp-dash-topbar">
          <div>
            <div className="lp-dash-kicker">
              Stage {currentW.n} • {currentW.month} • {currentW.dateRange}
            </div>
            <div className="lp-dash-heading">{currentW.objective}</div>
          </div>
          <div className="lp-dash-top-actions">
            <span className="lp-dash-status-pill">
              {completedWeekCount}/{weekTasks.length} completed
            </span>
            {interactive && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="btn btn-secondary lp-bar-btn"
                onClick={() => onOpenLogSession(weekTasks[0])}
              >
                + Log Session
              </motion.button>
            )}
          </div>
        </div>

        <div className="lp-dash-grid-top">
          <div className="lp-dash-card lp-layer-tasks" data-depth-layer="tasks">
            <div className="lp-layer-glow" aria-hidden="true" />
            <div className="lp-dash-card-head">
              <span className="lp-dash-card-title">Active Queue</span>
              <span className="lp-dash-card-head-right">
                <span className="lp-scrub-badge" data-scrub="task-step-pill">
                  +1 completed
                </span>
                <span className="lp-dash-card-meta is-mint">
                  {inProgressCount} in progress
                </span>
              </span>
            </div>

            <div className="lp-dash-task-list">
              {queueTasks.map((t, idx) => {
                const status = state.taskProgress?.[t.id]?.status || 'Not Started';
                const done = status === 'Completed';
                const active = status === 'In Progress';
                const isFirstScrub = idx === 0;
                const isSecondScrub = idx === 1;
                return (
                  <motion.div
                    key={t.id}
                    layout={interactive ? 'position' : false}
                    whileHover={interactive ? { x: 2 } : undefined}
                    whileTap={interactive ? { scale: 0.99 } : undefined}
                    transition={{ duration: 0.16 }}
                    data-scrub={isFirstScrub ? 'task-row-1' : isSecondScrub ? 'task-row-2' : undefined}
                    className={`lp-dash-task-item ${active ? 'is-active' : ''} ${
                      done ? 'is-done' : ''
                    }`}
                  >
                    {isSecondScrub && (
                      <span className="lp-scrub-active-ring" data-scrub="task-active-ring" aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      aria-label={`Mark "${t.topic}" complete`}
                      className={`lp-dash-check-btn ${done ? 'is-done' : ''} ${
                        active ? 'is-mint' : ''
                      }`}
                      onClick={() => onToggleTask(t)}
                    >
                      {done ? '✓' : ''}
                      {isFirstScrub && (
                        <span className="lp-scrub-check-fill" data-scrub="task-check-fill" aria-hidden="true">
                          ✓
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      className="lp-dash-task-btn"
                      onClick={() => onOpenTaskDetail(t)}
                    >
                      <span className="lp-dash-task-name-wrap">
                        <span className="lp-dash-task-name">{t.topic}</span>
                        {isFirstScrub && (
                          <span className="lp-scrub-strike" data-scrub="task-strike" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                    <span className="lp-dash-task-dur">
                      {Math.round((t.hours || 0.5) * 60)} min
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <div className="lp-dash-task-foot">
              <button
                type="button"
                className="lp-dash-foot-link"
                onClick={() => onSelectTab('Roadmap')}
              >
                {extraTasksCount > 0 ? `+ ${extraTasksCount} more in Roadmap →` : 'Open Roadmap →'}
              </button>
              <span>
                {(weekTasks.reduce((s, t) => s + (t.hours || 0), 0)).toFixed(1)} hrs planned
              </span>
            </div>
          </div>

          <div className="lp-dash-card lp-layer-timer" data-depth-layer="timer">
            <div className="lp-layer-glow" aria-hidden="true" />
            <div className="lp-dash-timer-head">
              <span className="lp-dash-card-title">Focus Timer</span>
              <span className="lp-dash-card-head-right">
                <span className="lp-scrub-badge" data-scrub="timer-logged-pill">
                  +0.5h logged
                </span>
                <div className="lp-dash-presets" role="group" aria-label="Timer duration">
                  {TIMER_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`lp-dash-preset-btn ${timerPreset === m ? 'is-active' : ''}`}
                      onClick={() => onSelectPreset(m)}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </span>
            </div>

            <div className="lp-dash-ring-wrap">
              <svg className="lp-dash-ring-svg" viewBox="0 0 112 112" aria-hidden="true">
                <circle cx="56" cy="56" r="46" className="lp-dash-ring-track" />
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  data-scrub="timer-ring-arc"
                  className={`lp-dash-ring-arc ${!interactive ? 'is-scrub-controlled' : ''}`}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="lp-dash-ring-center">
                <strong className="lp-dash-clock">
                  <span className={interactive ? '' : 'is-hidden'}>{mins}:{secs}</span>
                  <span className={`lp-clock-scrub ${interactive ? 'is-hidden' : ''}`} data-scrub="timer-clock">
                    25:00
                  </span>
                </strong>
                <span className="lp-dash-clock-sub">
                  <span className={interactive ? '' : 'is-hidden'}>
                    {timerRunning ? 'Running' : 'Remaining'}
                  </span>
                  <span className={`lp-sub-scrub ${interactive ? 'is-hidden' : ''}`} data-scrub="timer-sub">
                    Remaining
                  </span>
                </span>
              </div>
            </div>

            <div className="lp-dash-timer-controls">
              <motion.button
                type="button"
                whileTap={interactive ? { scale: 0.96 } : undefined}
                className="btn btn-primary lp-dash-timer-cta"
                onClick={onToggleTimer}
              >
                <span className="lp-scrub-cta-glow" data-scrub="timer-cta-glow" aria-hidden="true" />
                <PlayIcon />
                <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={interactive ? { scale: 0.96 } : undefined}
                className="btn btn-secondary lp-bar-btn"
                onClick={onResetTimer}
              >
                Reset
              </motion.button>
              <motion.button
                type="button"
                whileTap={interactive ? { scale: 0.96 } : undefined}
                className="btn btn-secondary lp-bar-btn"
                onClick={onFinishTimer}
              >
                Log
              </motion.button>
            </div>
          </div>
        </div>

        <div className="lp-dash-grid-bottom lp-layer-analytics" data-depth-layer="analytics">
          <div className="lp-layer-glow" aria-hidden="true" />
          <div className="lp-dash-card">
            <div className="lp-dash-card-head">
              <span className="lp-dash-card-title">Weekly Progress</span>
              <span className="lp-dash-card-head-right">
                <span className="lp-scrub-badge" data-scrub="prog-delta">
                  +0.5h today
                </span>
                <span className="lp-dash-card-meta">
                  {(state.sessions || []).reduce((a, s) => a + (Number(s.hours) || 0), 0).toFixed(1)}h logged
                </span>
              </span>
            </div>
            <div className="lp-dash-bars" aria-hidden="true">
              {weeklyBars.map((b, idx) => (
                <div key={b.iso} className="lp-dash-bar-col" title={`${b.label}: ${b.hrs}h`}>
                  <div className="lp-dash-bar-track">
                    <motion.div
                      className="lp-dash-bar-fill"
                      initial={false}
                      animate={{ height: `${b.pct}%` }}
                      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    />
                    {idx >= 4 && (
                      <span
                        className="lp-scrub-bar-surge"
                        data-scrub="bar-surge"
                        style={{ height: `${idx === 6 ? 92 : idx === 5 ? 76 : 62}%` }}
                      />
                    )}
                  </div>
                  <span className="lp-dash-bar-label">{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lp-dash-card">
            <div className="lp-dash-card-head">
              <span className="lp-dash-card-title">
                {streakData.current}-day streak
              </span>
              <span className="lp-dash-card-head-right">
                <span className="lp-scrub-badge" data-scrub="streak-delta">
                  +1 day
                </span>
                <span className="lp-dash-card-meta is-mint">
                  {streakData.current > 0 ? 'Active' : 'Ready'}
                </span>
              </span>
            </div>
            <div className="lp-dash-hm-grid" aria-hidden="true">
              {streakCells.map((cell, idx) => (
                <span
                  key={cell.iso}
                  className={`lp-dash-hm-cell lvl-${cell.lvl}`}
                  title={cell.iso}
                >
                  {idx >= 21 && (
                    <span className="lp-scrub-hm-surge" data-scrub="hm-surge" />
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    ) : activeTab === 'Roadmap' ? (
      <RoadmapPage roadmap={roadmap} state={state} setState={setState} />
    ) : activeTab === 'LogFocus' ? (
      <LogFocusPage roadmap={roadmap} state={state} setState={setState} />
    ) : activeTab === 'DSA' ? (
      <DsaPage
        roadmap={roadmap}
        state={state}
        setState={setState}
        onAddProblem={onAddDsa}
        onEditProblem={onEditDsa}
      />
    ) : activeTab === 'Resources' ? (
      <ResourcesPage
        roadmap={roadmap}
        state={state}
        setState={setState}
        onAddResource={onAddResource}
        onEditResource={onEditResource}
      />
    ) : activeTab === 'Projects' ? (
      <ProjectsPage
        roadmap={roadmap}
        state={state}
        onAddProject={onAddProject}
        onEditProject={onEditProject}
      />
    ) : activeTab === 'Career' ? (
      <CareerPage roadmap={roadmap} state={state} setState={setState} />
    ) : activeTab === 'Skills' ? (
      <SkillsPage roadmap={roadmap} state={state} onEditSkill={onEditSkill} />
    ) : activeTab === 'Internships' ? (
      <InternshipsPage
        roadmap={roadmap}
        state={state}
        setState={setState}
        onAddApplication={onAddApplication}
        onEditApplication={onEditApplication}
      />
    ) : activeTab === 'Progress' ? (
      <ProgressPage roadmap={roadmap} state={state} />
    ) : activeTab === 'History' ? (
      <HistoryPage
        roadmap={roadmap}
        state={state}
        setState={setState}
        onLogSession={() => onOpenLogSession(weekTasks[0])}
        onEditSession={(s) => onOpenLogSession(null, s)}
        onEditDsa={onEditDsa}
        onOpenTaskDetail={onOpenTaskDetail}
      />
    ) : activeTab === 'WeeklyReview' ? (
      <WeeklyReviewPage roadmap={roadmap} state={state} setState={setState} />
    ) : (
      <ProfilePage roadmap={roadmap} state={state} setState={setState} demoMode />
    );

  return (
    <div
      ref={ref}
      className={`lp-stage-perspective ${fullscreen ? 'is-fullscreen' : ''} ${className}`.trim()}
    >
      <div
        className={`lp-dash-slab ${interactive ? 'is-interactive' : 'is-preview'} ${
          fullscreen ? 'is-fullscreen' : ''
        }`}
        inert={!interactive ? '' : undefined}
      >
        <div className="lp-dash-edge" aria-hidden="true" />
        <div className="lp-dash-window">
          <div className="lp-browser-bar">
            <div className="lp-browser-dots" aria-hidden="true">
              <span className="lp-dot is-close" />
              <span className="lp-dot is-min" />
              <span className="lp-dot is-max" />
            </div>

            <div className="lp-browser-url">
              roadpulse.app / {urlSlug}
            </div>

            <div className="lp-browser-right">
              {fullscreen && (
                <>
                  <button type="button" className="btn btn-secondary lp-bar-btn" onClick={onLoadSample}>
                    Sample data
                  </button>
                  <button type="button" className="btn btn-secondary lp-bar-btn" onClick={onResetDemo}>
                    Reset demo
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary lp-bar-btn"
                    onClick={onToggleFullscreen}
                  >
                    Exit full screen
                  </button>
                </>
              )}
              {!fullscreen && <span className="lp-browser-badge">Week {currentW.n}</span>}
            </div>
          </div>

          {interactive && (
            <div className="lp-mobile-demo-tabs" role="tablist" aria-label="Demo pages">
              {ALL_DEMO_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === item.id}
                  className={`lp-mobile-demo-tab ${activeTab === item.id ? 'is-active' : ''}`}
                  onClick={() => onSelectTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <div className="lp-dash-body">
            <Sidebar
              activeTab={sidebarVisualTab}
              onSelectTab={onSelectTab}
              theme={theme}
              onToggleTheme={onToggleTheme}
              collapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
              mobileOpen={false}
              onCloseMobile={() => {}}
              navGroups={DEMO_NAV_GROUPS}
              profileLabel="Profile"
              brandSub="4W SAMPLE"
              showThemeToggle
            />

            <div className="lp-demo-app-wrap">
              {interactive ? (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeTab}
                    className="lp-demo-view-motion"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {activeViewNode}
                  </motion.div>
                </AnimatePresence>
              ) : (
                activeViewNode
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
