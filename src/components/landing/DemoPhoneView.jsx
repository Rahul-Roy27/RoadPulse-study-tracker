import { forwardRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEMO_NAV_GROUPS } from '../../data/demoSample.js';
import { getCurrentWeek } from '../../lib/dates.js';
import { history, streak, sumActualHours } from '../../lib/streak.js';
import { BrandLogoIcon, CheckCircleIcon, MenuIcon, NavIcon, PlayIcon } from '../ui/Icons.jsx';

const PHONE_TABS = [
  { id: 'Today', label: 'Today', icon: 'Today' },
  { id: 'Roadmap', label: 'Roadmap', icon: 'Roadmap' },
  { id: 'DSA', label: 'Sets', icon: 'DSA' },
  { id: 'Progress', label: 'Progress', icon: 'Progress' },
];

export const DemoPhoneView = forwardRef(function DemoPhoneView(
  {
    roadmap,
    state,
    activeTab,
    onSelectTab,
    onToggleTask,
    timerSeconds,
    timerRunning,
    onToggleTimer,
    onResetTimer,
    onFinishTimer,
    className = '',
  },
  ref
) {
  const { weeks, tasks } = roadmap;
  const currentW = getCurrentWeek(weeks);
  const weekTasks = tasks.filter((t) => t.week === currentW.n).slice(0, 3);
  const plannedHrs = tasks.filter((t) => t.week === currentW.n).reduce((s, t) => s + (t.hours || 0), 0);
  const actualHrs = sumActualHours(state, tasks.filter((t) => t.week === currentW.n), new Set([currentW.n]));
  const items = history(state, tasks);
  const s = streak(items);
  const solvedCount = (state.dsaProblems || []).filter((p) => p.status === 'Solved').length;

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');

  return (
    <aside ref={ref} className={`lp-phone-shell ${className}`.trim()} aria-label="Phone companion preview">
      <div className="lp-phone-bezel">
        <div className="lp-phone-notch" aria-hidden="true" />
        <div className="lp-phone-screen">
          <div className="lp-phone-topbar">
            <span className="lp-phone-brand">
              <span className="lp-dash-brand-mark">
                <BrandLogoIcon />
              </span>
              <strong>RoadPulse</strong>
            </span>
            <span className="lp-browser-badge">W{currentW.n}/{weeks.length}</span>
          </div>

          <div className="lp-phone-body">
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === 'Today' ? (
                <motion.div
                  key="phone-today"
                  className="lp-phone-view-motion"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="lp-phone-card lp-phone-timer-card">
                    <div className="lp-phone-card-kicker">Focus Timer</div>
                    <div className="lp-phone-clock">{mins}:{secs}</div>
                    <div className="lp-phone-timer-btns">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        className="btn btn-primary lp-phone-btn"
                        onClick={onToggleTimer}
                      >
                        <PlayIcon />
                        <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        className="btn btn-secondary lp-phone-btn-sm"
                        onClick={onFinishTimer}
                      >
                        Log
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        className="btn btn-secondary lp-phone-btn-sm"
                        onClick={onResetTimer}
                      >
                        Reset
                      </motion.button>
                    </div>
                  </div>

                  <div className="lp-phone-card">
                    <div className="lp-dash-card-head">
                      <span className="lp-dash-card-title">Today&apos;s Queue</span>
                      <span className="lp-dash-card-meta is-mint">{s.current}d streak</span>
                    </div>
                    <div className="lp-phone-tasks">
                      {weekTasks.map((t) => {
                        const done = state.taskProgress?.[t.id]?.status === 'Completed';
                        return (
                          <motion.button
                            key={t.id}
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            className={`lp-phone-task ${done ? 'is-done' : ''}`}
                            aria-pressed={done}
                            onClick={() => onToggleTask(t)}
                          >
                            <span className={`lp-dash-check ${done ? 'is-checked' : ''}`}>
                              {done ? '✓' : ''}
                            </span>
                            <span className="lp-phone-task-label">{t.topic}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lp-phone-card lp-phone-metrics">
                    <div>
                      <span className="lp-phone-metric-lbl">Hours</span>
                      <strong>{actualHrs.toFixed(1)} / {plannedHrs.toFixed(1)}h</strong>
                    </div>
                    <div>
                      <span className="lp-phone-metric-lbl">Sets</span>
                      <strong>{solvedCount} solved</strong>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="phone-jump"
                  className="lp-phone-card lp-phone-nav-jump"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="lp-phone-card-kicker">Synced View</div>
                  <strong className="lp-phone-jump-title">
                    {DEMO_NAV_GROUPS.flatMap((g) => g.items).find((x) => x.id === activeTab)?.label ||
                      activeTab}
                  </strong>
                  <p className="lp-phone-jump-copy">
                    Viewing on desktop workspace. Tap any section below to switch views live.
                  </p>
                  <div className="lp-phone-quick-list">
                    {DEMO_NAV_GROUPS.flatMap((g) => g.items).map((item) => (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        className={`lp-phone-quick-btn ${activeTab === item.id ? 'is-active' : ''}`}
                        onClick={() => onSelectTab(item.id)}
                      >
                        <CheckCircleIcon />
                        <span>{item.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <nav className="lp-phone-bottom" aria-label="Phone preview tabs">
            {PHONE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`lp-phone-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectTab(tab.id)}
                >
                  <NavIcon name={tab.icon} size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              className={`lp-phone-tab ${
                !PHONE_TABS.some((x) => x.id === activeTab) ? 'is-active' : ''
              }`}
              onClick={() => onSelectTab(activeTab === 'Profile' ? 'Roadmap' : 'Profile')}
            >
              <MenuIcon size={15} />
              <span>More</span>
            </button>
          </nav>
        </div>
      </div>
    </aside>
  );
});
