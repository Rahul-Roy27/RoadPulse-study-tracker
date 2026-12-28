import { useEffect, useMemo, useRef, useState } from 'react';
import { ListViewIcon, SearchIcon, WeeksGridIcon } from '../components/ui/Icons.jsx';
import { Select } from '../components/ui/Select.jsx';
import { day } from '../lib/dates.js';
import {
  batchReveal,
  bindScrollElevation,
  gsap,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';

const MONTHS = ['All Months', 'January', 'February', 'March', 'April', 'May'];

function statusSlug(status) {
  return (status || 'Not Started').toLowerCase().replace(/\s+/g, '-');
}

export function RoadmapPage({ roadmap, state, setState }) {
  const { weeks, tasks, dropdowns } = roadmap;
  const meta = roadmap.demoMeta;
  const monthOptions = meta?.phases || MONTHS;
  const [viewMode, setViewMode] = useState('weeks');
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState(monthOptions[0]);
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [selectedId, setSelectedId] = useState(tasks[0]?.id || '');
  const pageRef = useRef(null);
  const filterRef = useRef(null);
  const columnsRef = useRef(null);
  const listColRef = useRef(null);
  const prevTaskIdRef = useRef(selectedId);

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.rm-header, .rm-filter-bar'), { y: 10, duration: 0.28, stagger: 0.05 });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1081px) and (min-height: 541px)', () => {
        bindScrollElevation(listColRef.current, filterRef.current);
      });
      mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1080px) and (min-height: 541px)', () => {
        bindScrollElevation(columnsRef.current, filterRef.current);
      });
    },
    []
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      const items = q('.rm-week-card, .rm-flat-list .rm-task-row');
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1081px) and (min-height: 541px)', () => {
        batchReveal(items, { scroller: listColRef.current, stagger: 0.03 });
      });
      mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1080px) and (min-height: 541px)', () => {
        batchReveal(items, { scroller: columnsRef.current, stagger: 0.03 });
      });
      mm.add('(prefers-reduced-motion: no-preference) and (max-height: 540px)', () => {
        batchReveal(items, { scroller: null, stagger: 0.03 });
      });
    },
    [viewMode, monthFilter, statusFilter, search]
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      if (prevTaskIdRef.current === selectedId) return;
      prevTaskIdRef.current = selectedId;
      withMotion(mm, () => {
        gsap.from(q('.rm-inspector-card'), {
          y: 6,
          opacity: 0.65,
          duration: 0.2,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      });
    },
    [selectedId]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (monthFilter !== monthOptions[0] && t.month !== monthFilter) return false;
      const st = state.taskProgress[t.id]?.status || 'Not Started';
      if (statusFilter !== 'All Statuses' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        t.topic.toLowerCase().includes(q) ||
        t.subtopics.toLowerCase().includes(q) ||
        t.deliverables.toLowerCase().includes(q) ||
        t.task.toLowerCase().includes(q) ||
        t.track.toLowerCase().includes(q)
      );
    });
  }, [tasks, monthFilter, statusFilter, search, state.taskProgress]);

  const selectedTask = useMemo(
    () =>
      filteredTasks.find((t) => t.id === selectedId) ||
      tasks.find((t) => t.id === selectedId) ||
      filteredTasks[0] ||
      tasks[0],
    [filteredTasks, tasks, selectedId]
  );

  // Local draft state for the right-hand Inspector form
  const savedProgress = state.taskProgress[selectedTask?.id] || {};
  const [draftStatus, setDraftStatus] = useState(savedProgress.status || 'Not Started');
  const [draftHours, setDraftHours] = useState(String(savedProgress.actualHours ?? 0));
  const [draftLink, setDraftLink] = useState(savedProgress.evidenceLink || '');
  const [draftNotes, setDraftNotes] = useState(
    savedProgress.notes !== undefined ? savedProgress.notes : selectedTask?.notes || ''
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!selectedTask) return;
    const p = state.taskProgress[selectedTask.id] || {};
    setDraftStatus(p.status || 'Not Started');
    setDraftHours(String(p.actualHours ?? 0));
    setDraftLink(p.evidenceLink || '');
    setDraftNotes(p.notes !== undefined ? p.notes : selectedTask.notes || '');
    setSavedNotice(false);
  }, [
    selectedTask?.id,
    savedProgress.status,
    savedProgress.actualHours,
    savedProgress.evidenceLink,
    savedProgress.notes,
  ]);

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    const prev = state.taskProgress[selectedTask.id] || {};
    const parsedHours = Math.max(0, Number(draftHours) || 0);
    setState((s) => ({
      ...s,
      taskProgress: {
        ...s.taskProgress,
        [selectedTask.id]: {
          ...prev,
          status: draftStatus,
          actualHours: Number(parsedHours.toFixed(2)),
          evidenceLink: draftLink.trim(),
          notes: draftNotes,
          completedDate:
            draftStatus === 'Completed' ? prev.completedDate || day() : null,
        },
      },
    }));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const weekGroups = useMemo(() => {
    return weeks
      .map((w) => {
        const allInWeek = tasks.filter((t) => t.week === w.n);
        const visibleInWeek = filteredTasks.filter((t) => t.week === w.n);
        const doneCount = allInWeek.filter(
          (t) => state.taskProgress[t.id]?.status === 'Completed'
        ).length;
        return { week: w, allCount: allInWeek.length, doneCount, tasks: visibleInWeek };
      })
      .filter((g) => g.tasks.length > 0);
  }, [weeks, tasks, filteredTasks, state.taskProgress]);

  return (
    <div className="roadmap-page" ref={pageRef}>
      <header className="rm-header">
        <div>
          <div className="rm-meta">
            <span>{meta?.spanLabel || 'Jan 10 – May 31, 2027'}</span>
            <span> • </span>
            <span className="rm-meta-accent">
              {weeks.length} Weeks • {tasks.length} Tasks
            </span>
          </div>
          <h1 className="rm-title">{meta ? 'Roadmap' : 'Master Roadmap'}</h1>
        </div>

        <div className="view-toggle" role="group" aria-label="Roadmap view mode">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'weeks' ? 'is-active' : ''}`}
            onClick={() => setViewMode('weeks')}
          >
            <WeeksGridIcon />
            <span>Weeks</span>
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'list' ? 'is-active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <ListViewIcon />
            <span>List</span>
          </button>
        </div>
      </header>

      <div ref={filterRef} className="rm-filter-bar">
        <div className="rm-search-wrap">
          <SearchIcon />
          <input
            type="search"
            className="rm-search-input"
            placeholder="Search tasks, subtopics, or deliverables"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search roadmap tasks"
          />
        </div>

        <div className="rm-filter-controls">
          <Select
            className="is-compact"
            ariaLabel="Filter by phase"
            value={monthFilter}
            onChange={setMonthFilter}
            options={monthOptions}
          />

          <Select
            className="is-compact"
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All Statuses', ...dropdowns.taskStatus]}
          />

          <span className="rm-count">{filteredTasks.length} tasks</span>
        </div>
      </div>

      <div className="rm-columns" ref={columnsRef}>
        <div className="rm-list-col" ref={listColRef}>
          {filteredTasks.length === 0 ? (
            <div className="empty-card">
              No tasks match your current filters.
            </div>
          ) : viewMode === 'weeks' ? (
            <div className="rm-weeks-stack">
              {weekGroups.map(({ week, allCount, doneCount, tasks: wTasks }) => (
                <section key={week.n} className="rm-week-card" aria-label={`Week ${week.n}`}>
                  <div className="rm-week-head">
                    <div className="rm-week-title-row">
                      <h2 className="rm-week-name">Week {week.n}</h2>
                      <span className="rm-week-month">{week.month}</span>
                    </div>
                    <span className="rm-week-ratio">
                      {doneCount}/{allCount}
                    </span>
                  </div>
                  <p className="rm-week-obj">{week.objective}</p>

                  <div className="rm-week-tasks">
                    {wTasks.map((t) => {
                      const st = state.taskProgress[t.id]?.status || 'Not Started';
                      const isSelected = selectedTask?.id === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`rm-task-row ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => setSelectedId(t.id)}
                        >
                          <div className="rm-task-row-left">
                            <div className="rm-task-row-title">{t.topic}</div>
                            <div className="rm-task-row-sub">
                              {t.track} • {t.hours}h
                            </div>
                          </div>
                          <span className={`rm-status-badge status-${statusSlug(st)}`}>
                            {st}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="rm-flat-list">
              {filteredTasks.map((t) => {
                const st = state.taskProgress[t.id]?.status || 'Not Started';
                const isSelected = selectedTask?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`rm-task-row ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setSelectedId(t.id)}
                  >
                    <div className="rm-task-row-left">
                      <div className="rm-task-row-title">
                        <span className="rm-flat-week">W{t.week}</span> {t.topic}
                      </div>
                      <div className="rm-task-row-sub">
                        {t.month} • {t.track} • {t.hours}h • {t.priority} Priority
                      </div>
                    </div>
                    <span className={`rm-status-badge status-${statusSlug(st)}`}>{st}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedTask && (
          <aside className="rm-inspector" aria-label="Selected task details">
            <form onSubmit={handleSaveTask} className="rm-inspector-card">
              <div className="rm-insp-top">
                <span className="rm-insp-meta">
                  Week {selectedTask.week} • {selectedTask.track}
                </span>
                <span className="priority-pill">{selectedTask.priority}</span>
              </div>

              <h2 className="rm-insp-title">{selectedTask.topic}</h2>

              <div className="rm-insp-block">
                <div className="rm-insp-label">Specific Task</div>
                <p className="rm-insp-text">{selectedTask.task}</p>
              </div>

              <div className="rm-insp-block">
                <div className="rm-insp-label">Subtopics</div>
                <p className="rm-insp-text">{selectedTask.subtopics}</p>
              </div>

              <div className="rm-insp-block">
                <div className="rm-insp-label">Practical Exercises</div>
                <p className="rm-insp-text">{selectedTask.exercises}</p>
              </div>

              <div className="rm-insp-box-grid">
                <div className="rm-insp-subbox">
                  <div className="rm-insp-label">Deliverables</div>
                  <p className="rm-insp-text-sm">{selectedTask.deliverables}</p>
                </div>
                <div className="rm-insp-subbox">
                  <div className="rm-insp-label">Definition of Done</div>
                  <p className="rm-insp-text-sm">{selectedTask.done}</p>
                </div>
              </div>

              <div className="form-row-2">
                <div className="field">
                  <span>Status</span>
                  <Select
                    ariaLabel="Status"
                    value={draftStatus}
                    onChange={setDraftStatus}
                    options={dropdowns.taskStatus}
                  />
                </div>

                <label className="field">
                  <span>Actual Hours ({selectedTask.hours}h est)</span>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    value={draftHours}
                    onChange={(e) => setDraftHours(e.target.value)}
                  />
                </label>
              </div>

              <label className="field">
                <span>Evidence / GitHub Link</span>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={draftLink}
                  onChange={(e) => setDraftLink(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Notes</span>
                <textarea
                  rows="2"
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                />
              </label>

              <div className="rm-insp-foot">
                {savedNotice && <span className="rm-saved-msg">Saved</span>}
                <button type="submit" className="btn btn-primary">
                  Save Task
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
