import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarCheckIcon, CodeBoxIcon, SearchIcon } from '../components/ui/Icons.jsx';
import { Select } from '../components/ui/Select.jsx';
import { day, shift } from '../lib/dates.js';
import { gsap, ScrollTrigger } from '../lib/motion.js';

const HEATMAP_START = '2027-01-10';
const HEATMAP_END = '2027-05-31';
const DAY_LABELS = ['Sun', '', 'Tue', '', 'Thu', '', 'Sat'];
const MONTH_LABELS = new Map([
  [0, 'Jan'],
  [4, 'Feb'],
  [8, 'Mar'],
  [12, 'Apr'],
  [16, 'May'],
]);

function statusSlug(val) {
  return (val || 'Not Started').toLowerCase().replace(/\s+/g, '-');
}

function buildHeatmapWeeks() {
  const weeks = [];
  let cursor = HEATMAP_START;
  for (let col = 0; col < 21; col++) {
    const days = [];
    for (let row = 0; row < 7; row++) {
      days.push(cursor <= HEATMAP_END ? cursor : null);
      cursor = shift(cursor, 1);
    }
    weeks.push({ col, month: MONTH_LABELS.get(col) || '', days });
  }
  return weeks;
}

const HEATMAP_WEEKS = buildHeatmapWeeks();

export function DsaPage({ roadmap, state, setState, onAddProblem, onEditProblem }) {
  const { dropdowns } = roadmap;
  const problems = state.dsaProblems || [];
  const revisions = dropdowns.dsaRevision || ['Pending', 'Done', 'N/A'];

  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All Topics');
  const [diffFilter, setDiffFilter] = useState('All Difficulties');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [platformFilter, setPlatformFilter] = useState('All Platforms');
  const pageRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.dsa-header, .dsa-stat-card', {
        y: 10,
        opacity: 0,
        duration: 0.3,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      ScrollTrigger.batch('.dsa-panel', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 14,
            opacity: 0,
            duration: 0.34,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, pageRef);
    return () => mm.revert();
  }, []);

  const stats = useMemo(() => {
    const solved = problems.filter((p) => p.status === 'Solved');
    return {
      solved: solved.length,
      attempted: problems.length,
      revising: problems.filter((p) => p.status === 'Revising').length,
      easy: solved.filter((p) => p.difficulty === 'Easy').length,
      medium: solved.filter((p) => p.difficulty === 'Medium').length,
      hard: solved.filter((p) => p.difficulty === 'Hard').length,
    };
  }, [problems]);

  const solvedByDate = useMemo(() => {
    const counts = new Map();
    for (const p of problems) {
      if (p.status === 'Solved' && p.dateSolved) {
        counts.set(p.dateSolved, (counts.get(p.dateSolved) || 0) + 1);
      }
    }
    return counts;
  }, [problems]);

  const revisionQueue = useMemo(() => {
    return problems.filter(
      (p) =>
        p.status === 'Revising' ||
        p.revision1 === 'Pending' ||
        p.revision2 === 'Pending'
    );
  }, [problems]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (topicFilter !== 'All Topics' && p.topic !== topicFilter) return false;
      if (diffFilter !== 'All Difficulties' && p.difficulty !== diffFilter) return false;
      if (statusFilter !== 'All Statuses' && p.status !== statusFilter) return false;
      if (platformFilter !== 'All Platforms' && p.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        (p.problemNumber || '').toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.topic || '').toLowerCase().includes(q)
      );
    });
  }, [problems, search, topicFilter, diffFilter, statusFilter, platformFilter]);

  const updateProblem = (id, patch) => {
    setState((s) => ({
      ...s,
      dsaProblems: s.dsaProblems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProblem = (p) => {
    if (!confirm(`Delete "${p.name}" from DSA log?`)) return;
    setState((s) => ({
      ...s,
      dsaProblems: s.dsaProblems.filter((x) => x.id !== p.id),
    }));
  };

  const cycleRevision = (p, field) => {
    const current = p[field] || revisions[0];
    const next = revisions[(revisions.indexOf(current) + 1) % revisions.length];
    updateProblem(p.id, { [field]: next });
  };

  return (
    <div className="dsa-page" ref={pageRef}>
      <header className="dsa-header">
        <div>
          <div className="dsa-kicker">PARALLEL TRACK • JAN 10 – MAY 31, 2027</div>
          <h1 className="dsa-title">DSA Tracker</h1>
        </div>
        <button type="button" className="btn btn-primary btn-lg" onClick={onAddProblem}>
          <span>+ Add Problem</span>
        </button>
      </header>

      <section className="dsa-stats-grid" aria-label="DSA performance summary">
        <div className="dsa-stat-card">
          <div className="dsa-stat-label">SOLVED</div>
          <div className="dsa-stat-value is-mint">{stats.solved}</div>
        </div>
        <div className="dsa-stat-card">
          <div className="dsa-stat-label">ATTEMPTED</div>
          <div className="dsa-stat-value">{stats.attempted}</div>
        </div>
        <div className="dsa-stat-card">
          <div className="dsa-stat-label">REVISING</div>
          <div className="dsa-stat-value is-amber">{stats.revising}</div>
        </div>
        <div className="dsa-stat-card">
          <div className="dsa-stat-label">EASY</div>
          <div className="dsa-stat-value">{stats.easy}</div>
        </div>
        <div className="dsa-stat-card">
          <div className="dsa-stat-label">MEDIUM</div>
          <div className="dsa-stat-value">{stats.medium}</div>
        </div>
        <div className="dsa-stat-card">
          <div className="dsa-stat-label">HARD</div>
          <div className="dsa-stat-value">{stats.hard}</div>
        </div>
      </section>

      <div className="dsa-mid-grid">
        <section className="dsa-panel" aria-label="20-Week Solve Heatmap">
          <div className="dsa-panel-head">
            <div>
              <h2 className="dsa-panel-title">20-Week Solve Heatmap</h2>
              <p className="dsa-panel-sub">Jan 10 – May 31, 2027 • Driven by Date Solved</p>
            </div>
            <div className="dsa-legend">
              <span>0</span>
              <span className="hm-cell lvl-0" />
              <span className="hm-cell lvl-1" />
              <span className="hm-cell lvl-2" />
              <span className="hm-cell lvl-3" />
              <span>3+</span>
            </div>
          </div>

          <div className="hm-scroll">
            <div className="hm-layout">
              <div className="hm-day-labels" aria-hidden="true">
                <span className="hm-month-spacer" />
                {DAY_LABELS.map((label, idx) => (
                  <span key={idx} className="hm-day-label">
                    {label}
                  </span>
                ))}
              </div>

              <div className="hm-weeks-grid">
                {HEATMAP_WEEKS.map((week) => (
                  <div key={week.col} className="hm-week-col">
                    <span className="hm-month-label">{week.month}</span>
                    {week.days.map((dateStr, rowIdx) => {
                      if (!dateStr) {
                        return <span key={rowIdx} className="hm-cell is-empty-slot" aria-hidden="true" />;
                      }
                      const count = solvedByDate.get(dateStr) || 0;
                      const level = count >= 3 ? 3 : count;
                      return (
                        <span
                          key={dateStr}
                          className={`hm-cell lvl-${level}`}
                          title={`${dateStr}: ${count} solved`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="dsa-panel" aria-label="Revision Queue">
          <div className="dsa-panel-head">
            <h2 className="dsa-panel-title">Revision Queue</h2>
            <span className="count-pill">{revisionQueue.length} due</span>
          </div>

          {revisionQueue.length === 0 ? (
            <div className="dsa-empty-box">
              <span className="dsa-empty-icon">
                <CalendarCheckIcon />
              </span>
              <p className="dsa-empty-copy">
                No revisions due. Problems marked Revising or with Pending revisions appear here.
              </p>
            </div>
          ) : (
            <div className="dsa-rev-list">
              {revisionQueue.map((p) => (
                <div key={p.id} className="dsa-rev-item">
                  <button
                    type="button"
                    className="dsa-rev-main"
                    onClick={() => onEditProblem(p)}
                  >
                    <span className="dsa-rev-name">
                      {p.problemNumber ? `#${p.problemNumber} ` : ''}
                      {p.name}
                    </span>
                    <span className="dsa-rev-meta">
                      {p.topic} • {p.difficulty}
                    </span>
                  </button>
                  <div className="dsa-rev-pills">
                    <button
                      type="button"
                      className={`rev-pill rev-${(p.revision1 || 'Pending').toLowerCase().replace('/', '')}`}
                      onClick={() => cycleRevision(p, 'revision1')}
                      title="Click to cycle Revision 1"
                    >
                      R1: {p.revision1 || 'Pending'}
                    </button>
                    <button
                      type="button"
                      className={`rev-pill rev-${(p.revision2 || 'Pending').toLowerCase().replace('/', '')}`}
                      onClick={() => cycleRevision(p, 'revision2')}
                      title="Click to cycle Revision 2"
                    >
                      R2: {p.revision2 || 'Pending'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="dsa-panel" aria-label="DSA problem log">
        <div className="dsa-panel-head">
          <h2 className="dsa-panel-title">Problems</h2>
          <span className="dsa-problem-count">{filteredProblems.length} problems</span>
        </div>

        <div className="dsa-filter-row">
          <div className="dsa-search-box">
            <SearchIcon />
            <input
              type="search"
              className="rm-search-input"
              placeholder="Search # or problem name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search DSA problems"
            />
          </div>

          <Select
            className="is-compact"
            ariaLabel="Filter by topic"
            value={topicFilter}
            onChange={setTopicFilter}
            options={['All Topics', ...dropdowns.dsaTopics]}
          />

          <Select
            className="is-compact"
            ariaLabel="Filter by difficulty"
            value={diffFilter}
            onChange={setDiffFilter}
            options={['All Difficulties', ...dropdowns.dsaDifficulty]}
          />

          <Select
            className="is-compact"
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All Statuses', ...dropdowns.dsaStatus]}
          />

          <Select
            className="is-compact"
            ariaLabel="Filter by platform"
            value={platformFilter}
            onChange={setPlatformFilter}
            options={['All Platforms', ...dropdowns.dsaPlatform]}
          />
        </div>

        <div className="dsa-table-wrap">
          <div className="dsa-table-head">
            <span>#</span>
            <span>PROBLEM NAME</span>
            <span>TOPIC</span>
            <span>DIFFICULTY</span>
            <span>PLATFORM</span>
            <span>STATUS</span>
            <span>DATE SOLVED</span>
            <span>REV 1 / REV 2</span>
            <span className="text-right">ACTIONS</span>
          </div>

          {problems.length === 0 ? (
            <div className="dsa-empty-table">
              <div className="dsa-empty-badge">
                <CodeBoxIcon />
              </div>
              <h3 className="dsa-empty-heading">No DSA problems logged yet</h3>
              <p className="dsa-empty-desc">
                Add your first problem from LeetCode, GFG, or Striver A2Z. Solved problems require a Date Solved to update your 20-week heatmap.
              </p>
              <button type="button" className="btn btn-primary" onClick={onAddProblem}>
                + Add First Problem
              </button>
            </div>
          ) : filteredProblems.length === 0 ? (
            <div className="dsa-empty-box">
              <p className="dsa-empty-copy">No problems match your current filters.</p>
            </div>
          ) : (
            <div className="dsa-table-body">
              {filteredProblems.map((p) => (
                <div key={p.id} className="dsa-table-row">
                  <span className="dsa-col-num">{p.problemNumber || '—'}</span>

                  <div className="dsa-col-name">
                    {p.link ? (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="dsa-problem-link"
                      >
                        {p.name}
                      </a>
                    ) : (
                      <span className="dsa-problem-text">{p.name}</span>
                    )}
                    {p.revisionNotes && (
                      <span className="dsa-problem-note">{p.revisionNotes}</span>
                    )}
                  </div>

                  <span className="dsa-col-meta">{p.topic}</span>

                  <span>
                    <span className={`diff-pill diff-${(p.difficulty || 'Easy').toLowerCase()}`}>
                      {p.difficulty}
                    </span>
                  </span>

                  <span className="dsa-col-meta">{p.platform}</span>

                  <span>
                    <Select
                      ariaLabel={`Status for ${p.name}`}
                      className={`is-inline status-${statusSlug(p.status)}`}
                      value={p.status}
                      onChange={(next) => {
                        updateProblem(p.id, {
                          status: next,
                          dateSolved: next === 'Solved' ? p.dateSolved || day() : p.dateSolved,
                        });
                      }}
                      options={dropdowns.dsaStatus}
                    />
                  </span>

                  <span className="dsa-col-date">{p.dateSolved || '—'}</span>

                  <div className="dsa-col-revs">
                    <button
                      type="button"
                      className={`rev-pill rev-${(p.revision1 || 'Pending').toLowerCase().replace('/', '')}`}
                      onClick={() => cycleRevision(p, 'revision1')}
                      title="Click to cycle Revision 1"
                    >
                      {p.revision1 || 'Pending'}
                    </button>
                    <button
                      type="button"
                      className={`rev-pill rev-${(p.revision2 || 'Pending').toLowerCase().replace('/', '')}`}
                      onClick={() => cycleRevision(p, 'revision2')}
                      title="Click to cycle Revision 2"
                    >
                      {p.revision2 || 'Pending'}
                    </button>
                  </div>

                  <div className="dsa-col-actions">
                    <button
                      type="button"
                      className="btn-xs"
                      onClick={() => onEditProblem(p)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-xs is-danger"
                      onClick={() => deleteProblem(p)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
