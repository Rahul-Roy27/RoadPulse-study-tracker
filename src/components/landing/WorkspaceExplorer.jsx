import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { DEMO_NAV_GROUPS } from '../../data/demoSample.js';
import { getCurrentWeek } from '../../lib/dates.js';
import { history, streak } from '../../lib/streak.js';
import { ViewPreviewThumb } from './ViewPreviewThumb.jsx';

const GROUPS = [
  { id: 'ALL', label: 'All views' },
  { id: 'STUDY', label: 'Study' },
  { id: 'CAREER', label: 'Career & Projects' },
  { id: 'REVIEW', label: 'Review & Backup' },
];

const CUES = {
  Today: 'Priority queue & focus timer',
  Roadmap: 'Stage timeline & filters',
  LogFocus: 'Timed sprint logger',
  DSA: 'Practice sets & revisions',
  Resources: 'Library, links & PDFs',
  Projects: 'Milestones & builds',
  Career: '1–5 focus track rubrics',
  Skills: 'Skill level tracker',
  Internships: 'Application pipeline',
  Progress: 'Charts & streak grid',
  History: 'Session activity stream',
  WeeklyReview: 'Guided weekly reflection',
  Profile: 'Local browser backup',
};

const EASE = [0.22, 1, 0.36, 1];

export function WorkspaceExplorer({
  roadmap,
  state,
  activeTab,
  onSelectDemoPage,
}) {
  const [group, setGroup] = useState('ALL');

  const currentW = getCurrentWeek(roadmap.weeks);
  const weekTasks = useMemo(
    () => roadmap.tasks.filter((t) => t.week === currentW.n),
    [roadmap.tasks, currentW.n]
  );

  const doneCount = useMemo(
    () =>
      roadmap.tasks.filter((t) => state.taskProgress?.[t.id]?.status === 'Completed').length,
    [roadmap.tasks, state.taskProgress]
  );

  const streakData = useMemo(() => {
    const items = history(state, roadmap.tasks);
    return streak(items);
  }, [state, roadmap.tasks]);

  const filteredCards = useMemo(() => {
    const badges = {
      Today: `${weekTasks.length} queued`,
      Roadmap: `${roadmap.weeks.length} stages • ${roadmap.tasks.length} tasks`,
      LogFocus: `${(state.sessions || []).length} logged`,
      DSA: `${(state.dsaProblems || []).length} entries`,
      Resources: `${roadmap.resources.length + (state.customResources || []).length} saved`,
      Projects: `${roadmap.projects.length + (state.customProjects || []).length} builds`,
      Career: `${roadmap.career.exploration.length} tracks`,
      Skills: `${roadmap.skills.length} tracked`,
      Internships: `${(state.internships || []).length} active`,
      Progress: `${streakData.current}d streak`,
      History: `${(state.sessions || []).length + (state.dsaProblems || []).length} events`,
      WeeklyReview: `${Object.keys(state.weeklyReviews || {}).length} saved`,
      Profile: 'JSON export',
    };

    const grouped = DEMO_NAV_GROUPS.flatMap((g) =>
      g.items.map((item) => ({
        ...item,
        group: g.label,
        badge: badges[item.id] || '',
        cue: CUES[item.id] || '',
      }))
    );

    grouped.push({
      id: 'Profile',
      label: 'Profile',
      icon: 'Profile',
      group: 'REVIEW',
      badge: badges.Profile,
      cue: CUES.Profile,
    });

    if (group === 'ALL') return grouped;
    return grouped.filter((c) => c.group === group);
  }, [group, roadmap, state, weekTasks.length, streakData.current]);

  // Repeat narrow filtered groups cleanly so one loop segment exceeds 1920px with zero gaps
  const { stripItems, durationSec } = useMemo(() => {
    const repeats = filteredCards.length < 7 ? Math.ceil(8 / filteredCards.length) : 1;
    const expanded = [];
    for (let r = 0; r < repeats; r += 1) {
      filteredCards.forEach((card) => {
        expanded.push({ ...card, copyIndex: r });
      });
    }
    const sec = Math.max(34, Math.min(64, Math.round(expanded.length * 4.5)));
    return { stripItems: expanded, durationSec: sec };
  }, [filteredCards]);

  const renderCard = (card, isDuplicateTrack) => {
    const isCurrent = activeTab === card.id;
    const isRepeated = isDuplicateTrack || card.copyIndex > 0;
    return (
      <button
        key={`${isDuplicateTrack ? 'dup' : 'main'}-${card.copyIndex}-${card.id}`}
        type="button"
        tabIndex={isRepeated ? -1 : 0}
        aria-hidden={isRepeated ? 'true' : undefined}
        data-marquee-repeat={card.copyIndex > 0 ? 'true' : undefined}
        className={`lp-mq-card ${isCurrent ? 'is-active' : ''}`}
        onClick={() => onSelectDemoPage(card.id)}
      >
        <div className="lp-mq-thumb">
          <ViewPreviewThumb id={card.id} />
        </div>

        <div className="lp-mq-foot">
          <div className="lp-mq-title-row">
            <span className="lp-mq-title">{card.label}</span>
            <span className="lp-mq-action">
              <span>{isCurrent ? 'Viewing in demo' : 'Open in demo'}</span>
              <span className="lp-mq-arrow" aria-hidden="true">
                →
              </span>
            </span>
          </div>
          <div className="lp-mq-meta">
            <span className="lp-mq-count">{card.badge}</span>
            <span aria-hidden="true">•</span>
            <span className="lp-mq-cue">{card.cue}</span>
          </div>
        </div>
      </button>
    );
  };

  return (
    <section
      id="explore-pages"
      className="lp-explorer-section"
      aria-labelledby="lp-explorer-title"
    >
      <div className="lp-section-wrap">
        <motion.div
          className="lp-explorer-head"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <div className="lp-explorer-title-col">
            <span className="lp-step-kicker">WORKSPACE ARCHITECTURE • 13 VIEWS</span>
            <h2 id="lp-explorer-title" className="lp-section-title">
              Every view stays in sync
            </h2>
          </div>

          <div className="lp-explorer-live-meta" aria-label="Current demo counts">
            <span className="lp-explorer-stat">
              <strong>
                {doneCount}/{roadmap.tasks.length}
              </strong>{' '}
              tasks
            </span>
            <span className="lp-explorer-sep" aria-hidden="true">
              •
            </span>
            <span className="lp-explorer-stat">
              <strong>{(state.sessions || []).length}</strong> blocks
            </span>
            <span className="lp-explorer-sep" aria-hidden="true">
              •
            </span>
            <span className="lp-explorer-stat">
              <strong>{streakData.current}d</strong> streak
            </span>
          </div>
        </motion.div>

        <div className="lp-explorer-filters" role="tablist" aria-label="Filter demo pages">
          {GROUPS.map((g) => {
            const active = group === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`lp-exp-filter-btn ${active ? 'is-active' : ''}`}
                onClick={() => setGroup(g.id)}
              >
                {active && (
                  <motion.span
                    layoutId="lp-exp-filter-pill"
                    className="lp-exp-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="lp-exp-filter-txt">{g.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="lp-marquee-viewport"
        style={{ '--marquee-duration': `${durationSec}s` }}
        role="region"
        aria-label="Workspace pages carousel"
      >
        <div key={group} className="lp-marquee-track">
          <div className="lp-marquee-group">
            {stripItems.map((card) => renderCard(card, false))}
          </div>
          <div className="lp-marquee-group is-duplicate" aria-hidden="true">
            {stripItems.map((card) => renderCard(card, true))}
          </div>
        </div>
      </div>
    </section>
  );
}
