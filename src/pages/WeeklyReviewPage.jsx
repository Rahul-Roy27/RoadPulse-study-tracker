import { useEffect, useMemo, useRef, useState } from 'react';
import { Select } from '../components/ui/Select.jsx';
import { day, getCurrentWeek } from '../lib/dates.js';
import {
  bindScrollElevation,
  gsap,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';
import { sumActualHours } from '../lib/streak.js';

const EMPTY_REVIEW = {
  planned: '',
  completed: '',
  missed: '',
  dsaSessions: '0',
  challenge: '',
  learned: '',
  needsRevision: '',
  projectProgress: '',
  nextPriorities: '',
  updatedDate: '',
};

export function WeeklyReviewPage({ roadmap, state, setState }) {
  const { weeks, tasks, demoMeta } = roadmap;
  const [weekNum, setWeekNum] = useState(() => getCurrentWeek(weeks).n);
  const [savedNotice, setSavedNotice] = useState(false);
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const scrollRef = useRef(null);
  const prevWeekRef = useRef(weekNum);

  const activeWeek = useMemo(
    () => weeks.find((w) => w.n === Number(weekNum)) || weeks[0],
    [weeks, weekNum]
  );

  const saved = state.weeklyReviews?.[activeWeek.n] || EMPTY_REVIEW;
  const [draft, setDraft] = useState({ ...EMPTY_REVIEW, ...saved });

  useEffect(() => {
    const entry = state.weeklyReviews?.[activeWeek.n] || EMPTY_REVIEW;
    setDraft({
      ...EMPTY_REVIEW,
      ...entry,
      dsaSessions:
        entry.dsaSessions !== undefined && entry.dsaSessions !== ''
          ? String(entry.dsaSessions)
          : '0',
    });
    setSavedNotice(false);
  }, [activeWeek.n]);

  const metrics = useMemo(() => {
    const wTasks = tasks.filter((t) => t.week === activeWeek.n);
    const doneTasks = wTasks.filter(
      (t) => state.taskProgress[t.id]?.status === 'Completed'
    ).length;
    const completionPct = wTasks.length
      ? Math.round((doneTasks / wTasks.length) * 100)
      : 0;
    const plannedHrs = wTasks.reduce((sum, t) => sum + (t.hours || 0), 0);
    const actualHrs = sumActualHours(state, wTasks, new Set([activeWeek.n]));
    const dsaSolved = (state.dsaProblems || []).filter(
      (p) =>
        p.status === 'Solved' &&
        p.dateSolved &&
        p.dateSolved >= activeWeek.start &&
        p.dateSolved <= activeWeek.end
    ).length;

    return { completionPct, plannedHrs, actualHrs, dsaSolved };
  }, [tasks, activeWeek, state]);

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.wr-header, .wr-panel'), { y: 10, duration: 0.28, stagger: 0.05 });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        bindScrollElevation(scrollRef.current, headerRef.current);
      });
    },
    []
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      if (prevWeekRef.current === activeWeek.n) return;
      prevWeekRef.current = activeWeek.n;
      withMotion(mm, () => {
        gsap.from(q('.wr-metric-box, .wr-obj-title'), {
          y: 5,
          opacity: 0.6,
          duration: 0.22,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      });
    },
    [activeWeek.n]
  );

  const updateField = (key, val) => {
    setDraft((d) => ({ ...d, [key]: val }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const record = {
      ...draft,
      updatedDate: day(),
    };
    setState((s) => ({
      ...s,
      weeklyReviews: {
        ...(s.weeklyReviews || {}),
        [activeWeek.n]: record,
      },
    }));
    setDraft(record);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="wr-page" ref={pageRef}>
      <header ref={headerRef} className="wr-header">
        <div>
          <div className="wr-kicker">
            {demoMeta ? 'WEEKLY REFLECTION • AUTO-FILLED METRICS' : 'SUNDAY 10-MIN REFLECTION • AUTO-FILLED METRICS'}
          </div>
          <h1 className="wr-title">Weekly Review</h1>
        </div>

        <div className="wr-week-control">
          <span className="wr-week-label">Week</span>
          <Select
            className="is-compact"
            ariaLabel="Select week"
            value={String(activeWeek.n)}
            onChange={(v) => setWeekNum(Number(v))}
            options={weeks.map((w) => ({
              value: String(w.n),
              label: `Week ${w.n}`,
              meta: state.weeklyReviews?.[w.n]?.updatedDate ? 'Saved' : w.dateRange,
            }))}
          />
        </div>
      </header>

      <div ref={scrollRef} className="wr-scroll-area">
        <section className="wr-panel" aria-label={`Week ${activeWeek.n} summary`}>
        <div>
          <div className="wr-obj-kicker">WEEK {activeWeek.n} OBJECTIVE</div>
          <h2 className="wr-obj-title">{activeWeek.objective}</h2>
        </div>

        <div className="wr-metrics-grid">
          <div className="wr-metric-box">
            <div className="wr-metric-label">Completion % (Auto)</div>
            <div className="wr-metric-val is-mint">{metrics.completionPct}%</div>
          </div>

          <div className="wr-metric-box">
            <div className="wr-metric-label">Actual / Planned Hrs (Auto)</div>
            <div className="wr-metric-val">
              {metrics.actualHrs.toFixed(1)} / {metrics.plannedHrs.toFixed(1)}h
            </div>
          </div>

          <div className="wr-metric-box">
            <div className="wr-metric-label">
              {demoMeta ? 'Problems Solved (Auto)' : 'DSA Solved (Auto)'}
            </div>
            <div className="wr-metric-val is-amber">{metrics.dsaSolved}</div>
          </div>

          <div className="wr-metric-box">
            <label className="wr-sessions-field">
              <span className="wr-metric-label">
                {demoMeta ? 'Practice Sessions' : 'DSA Sessions'}
              </span>
              <input
                type="number"
                min="0"
                max="50"
                value={draft.dsaSessions}
                onChange={(e) => updateField('dsaSessions', e.target.value)}
              />
            </label>
          </div>
        </div>
      </section>

      <form onSubmit={handleSave} className="wr-panel">
        <div className="wr-grid-3">
          <label className="field">
            <span>What I Planned</span>
            <textarea
              rows="3"
              placeholder="Key tasks and sessions planned for this week..."
              value={draft.planned}
              onChange={(e) => updateField('planned', e.target.value)}
            />
          </label>

          <label className="field">
            <span>What I Completed</span>
            <textarea
              rows="3"
              placeholder="Finished tasks, shipped code, or solved patterns..."
              value={draft.completed}
              onChange={(e) => updateField('completed', e.target.value)}
            />
          </label>

          <label className="field">
            <span>What I Missed</span>
            <textarea
              rows="3"
              placeholder="Skipped items (never double next week's work)..."
              value={draft.missed}
              onChange={(e) => updateField('missed', e.target.value)}
            />
          </label>

          <label className="field">
            <span>Biggest Challenge</span>
            <textarea
              rows="3"
              placeholder="Distractions, blockers, or tough concepts..."
              value={draft.challenge}
              onChange={(e) => updateField('challenge', e.target.value)}
            />
          </label>

          <label className="field">
            <span>What I Learned</span>
            <textarea
              rows="3"
              placeholder="Core takeaways and mental models..."
              value={draft.learned}
              onChange={(e) => updateField('learned', e.target.value)}
            />
          </label>

          <label className="field">
            <span>What Needs Revision</span>
            <textarea
              rows="3"
              placeholder="Topics or DSA problems to revisit..."
              value={draft.needsRevision}
              onChange={(e) => updateField('needsRevision', e.target.value)}
            />
          </label>
        </div>

        <div className="wr-grid-2">
          <label className="field">
            <span>Project Progress</span>
            <input
              type="text"
              placeholder="Current milestone status..."
              value={draft.projectProgress}
              onChange={(e) => updateField('projectProgress', e.target.value)}
            />
          </label>

          <label className="field">
            <span>Next Week&apos;s Priorities</span>
            <input
              type="text"
              placeholder={demoMeta ? 'Top 1–3 priorities for next week...' : 'Top 1–3 priorities (9–12h realistic scope)...'}
              value={draft.nextPriorities}
              onChange={(e) => updateField('nextPriorities', e.target.value)}
            />
          </label>
        </div>

        <div className="wr-foot">
          <span className="wr-rule">
            Rule: Never double next week&apos;s work after a missed week.
          </span>
          <div className="wr-foot-actions">
            {savedNotice && <span className="rm-saved-msg">Saved</span>}
            <button type="submit" className="btn btn-primary btn-lg">
              Save Weekly Review
            </button>
          </div>
        </div>
      </form>
      </div>
    </div>
  );
}
