import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircleIcon } from '../components/ui/Icons.jsx';
import { Select } from '../components/ui/Select.jsx';
import { day, getCurrentWeek } from '../lib/dates.js';
import { gsap, ScrollTrigger } from '../lib/motion.js';
import { appendStudySession } from '../lib/store.js';

const PRESETS = [25, 45, 60];

export function LogFocusPage({ roadmap, state, setState }) {
  const { weeks, tasks, dropdowns } = roadmap;
  const sessions = state.sessions || [];

  // Timer state
  const [presetMins, setPresetMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerStatus, setTimerStatus] = useState('Ready'); // Ready | Running | Paused | Done

  // Log form state
  const [date, setDate] = useState(day());
  const [track, setTrack] = useState(dropdowns.tracks[0]);
  const [mainTask, setMainTask] = useState('');
  const [plannedHours, setPlannedHours] = useState('1.0');
  const [actualHours, setActualHours] = useState('0.5');
  const [status, setStatus] = useState('Completed');
  const [interruptionNotes, setInterruptionNotes] = useState('');
  const [notes, setNotes] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [taskMenuOpen, setTaskMenuOpen] = useState(false);
  const [activeTaskIdx, setActiveTaskIdx] = useState(-1);

  const pageRef = useRef(null);
  const comboboxRef = useRef(null);

  useEffect(() => {
    if (timerStatus !== 'Running') return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerStatus('Done');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerStatus]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.lf-header, .lf-card', {
        y: 10,
        opacity: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      ScrollTrigger.batch('.lf-session-row', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 12,
            opacity: 0,
            duration: 0.3,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }, pageRef);
    return () => mm.revert();
  }, []);

  const totalActual = useMemo(
    () => sessions.reduce((sum, s) => sum + (Number(s.hours) || 0), 0),
    [sessions]
  );

  const trackTasks = useMemo(
    () => tasks.filter((t) => t.track === track),
    [tasks, track]
  );

  const filteredTrackTasks = useMemo(() => {
    const q = mainTask.trim().toLowerCase();
    if (!q) return trackTasks;
    return trackTasks.filter(
      (t) =>
        t.topic.toLowerCase().includes(q) ||
        `w${t.week}`.includes(q)
    );
  }, [trackTasks, mainTask]);

  useEffect(() => {
    if (!taskMenuOpen) return;
    const handleOutside = (e) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target)) {
        setTaskMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [taskMenuOpen]);

  const selectSuggestedTask = (t) => {
    setMainTask(t.topic);
    setPlannedHours((t.hours || 1).toFixed(1));
    setTaskMenuOpen(false);
  };

  const handleTaskKeyDown = (e) => {
    if (!taskMenuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setTaskMenuOpen(true);
      setActiveTaskIdx(0);
      return;
    }
    if (!taskMenuOpen || filteredTrackTasks.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveTaskIdx((i) => (i + 1) % filteredTrackTasks.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveTaskIdx((i) => (i <= 0 ? filteredTrackTasks.length - 1 : i - 1));
    } else if (e.key === 'Enter' && activeTaskIdx >= 0) {
      const picked = filteredTrackTasks[activeTaskIdx];
      if (picked) {
        e.preventDefault();
        selectSuggestedTask(picked);
      }
    } else if (e.key === 'Escape') {
      setTaskMenuOpen(false);
    }
  };

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [sessions]
  );

  const handleSelectPreset = (mins) => {
    setPresetMins(mins);
    setSecondsLeft(mins * 60);
    setTimerStatus('Ready');
  };

  const handleStart = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(presetMins * 60);
    }
    setTimerStatus('Running');
  };

  const handlePause = () => {
    if (timerStatus === 'Running') {
      setTimerStatus('Paused');
    }
  };

  const handleFinish = () => {
    const elapsedSeconds = presetMins * 60 - secondsLeft;
    const elapsedHrs =
      elapsedSeconds > 0
        ? Math.max(0.05, Number((elapsedSeconds / 3600).toFixed(2)))
        : Number((presetMins / 60).toFixed(2));
    setActualHours(String(elapsedHrs));
    setTimerStatus('Ready');
    setSecondsLeft(presetMins * 60);
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const actual = Number(actualHours);
    if (!mainTask.trim() || !actual || actual <= 0) return;

    const matchedTask =
      tasks.find(
        (t) => t.topic.toLowerCase() === mainTask.trim().toLowerCase()
      ) || null;
    const weekByDate =
      weeks.findLast((w) => w.start <= date) || getCurrentWeek(weeks);

    appendStudySession(setState, {
      task: matchedTask,
      taskTopic: mainTask.trim(),
      weekNumber: matchedTask?.week || weekByDate.n,
      track,
      plannedHours: Number(plannedHours) || 0,
      hours: actual,
      status,
      date,
      interruptionNotes: interruptionNotes.trim(),
      notes: notes.trim(),
    });

    setMainTask('');
    setInterruptionNotes('');
    setNotes('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleDeleteSession = (session) => {
    if (!confirm(`Delete session "${session.taskTopic}" (${session.hours}h)?`)) return;
    setState((s) => {
      const nextProgress = { ...s.taskProgress };
      if (session.taskId && nextProgress[session.taskId]) {
        const prev = nextProgress[session.taskId];
        nextProgress[session.taskId] = {
          ...prev,
          actualHours: Math.max(
            0,
            Number(((prev.actualHours || 0) - (Number(session.hours) || 0)).toFixed(2))
          ),
        };
      }
      return {
        ...s,
        sessions: s.sessions.filter((x) => x.id !== session.id),
        taskProgress: nextProgress,
      };
    });
  };

  const minsStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsStr = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="lf-page" ref={pageRef}>
      <header className="lf-header">
        <div>
          <div className="lf-kicker">Daily Study Tracker • Max 3 priorities / day</div>
          <h1 className="lf-title">Log &amp; Focus</h1>
        </div>
        <div className="lf-header-stats">
          <span>
            Sessions: <strong>{sessions.length}</strong>
          </span>
          <span>
            Actual: <strong className="is-mint">{totalActual.toFixed(1)}h</strong>
          </span>
        </div>
      </header>

      <div className="lf-top-grid">
        <section className="lf-card" aria-label="Focus Timer">
          <div className="lf-card-head">
            <h2 className="lf-card-title">Focus Timer</h2>
            <span className={`lf-status-pill is-${timerStatus.toLowerCase()}`}>
              {timerStatus}
            </span>
          </div>

          <div className="lf-presets">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                className={`lf-preset-btn ${presetMins === m ? 'is-active' : ''}`}
                onClick={() => handleSelectPreset(m)}
              >
                {m} min
              </button>
            ))}
          </div>

          <div className="lf-clock-box">
            <div className="lf-clock-digits">
              {minsStr}:{secsStr}
            </div>
            <div className="lf-clock-hint">Finish sends elapsed time to Log form</div>
          </div>

          <div className="lf-timer-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStart}
              disabled={timerStatus === 'Running'}
            >
              {timerStatus === 'Paused' ? 'Resume' : 'Start'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handlePause}
              disabled={timerStatus !== 'Running'}
            >
              Pause
            </button>
            <button
              type="button"
              className="btn btn-outline-mint"
              onClick={handleFinish}
            >
              Finish
            </button>
          </div>
        </section>

        <section className="lf-card" aria-label="Log Study Session">
          <h2 className="lf-card-title">Log Study Session</h2>

          <form onSubmit={handleSaveSession} className="lf-form">
            <div className="form-row-2">
              <label className="field">
                <span>Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </label>

              <div className="field">
                <span>Learning Track</span>
                <Select
                  ariaLabel="Learning Track"
                  value={track}
                  onChange={setTrack}
                  options={dropdowns.tracks}
                />
              </div>
            </div>

            <div className="field" ref={comboboxRef}>
              <span>Main Task</span>
              <div className="lf-combobox">
                <div className="lf-combobox-input-wrap">
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={taskMenuOpen}
                    aria-autocomplete="list"
                    aria-controls="lf-task-menu"
                    placeholder="e.g. Python Basics & Dev Setup"
                    value={mainTask}
                    onFocus={() => {
                      setTaskMenuOpen(true);
                      setActiveTaskIdx(-1);
                    }}
                    onChange={(e) => {
                      setMainTask(e.target.value);
                      setTaskMenuOpen(true);
                      setActiveTaskIdx(-1);
                    }}
                    onKeyDown={handleTaskKeyDown}
                    required
                  />
                  <button
                    type="button"
                    className="lf-combobox-toggle"
                    aria-label="Toggle task suggestions"
                    onClick={() => setTaskMenuOpen((o) => !o)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points={taskMenuOpen ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
                    </svg>
                  </button>
                </div>

                {taskMenuOpen && filteredTrackTasks.length > 0 && (
                  <ul id="lf-task-menu" role="listbox" className="lf-combobox-menu">
                    {filteredTrackTasks.map((t, idx) => (
                      <li key={t.id} role="option" aria-selected={idx === activeTaskIdx}>
                        <button
                          type="button"
                          className={`lf-combobox-option ${idx === activeTaskIdx ? 'is-active' : ''}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            selectSuggestedTask(t);
                          }}
                        >
                          <span className="lf-combobox-week">W{t.week}</span>
                          <span className="lf-combobox-topic">{t.topic}</span>
                          <span className="lf-combobox-hours">{t.hours}h</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="form-row-3">
              <label className="field">
                <span>Planned (hrs)</span>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="16"
                  value={plannedHours}
                  onChange={(e) => setPlannedHours(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Actual (hrs)</span>
                <input
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="16"
                  value={actualHours}
                  onChange={(e) => setActualHours(e.target.value)}
                  required
                />
              </label>

              <div className="field">
                <span>Status</span>
                <Select
                  ariaLabel="Status"
                  value={status}
                  onChange={setStatus}
                  options={dropdowns.taskStatus}
                />
              </div>
            </div>

            <div className="form-row-2">
              <label className="field">
                <span>Interruption / Distraction Notes</span>
                <input
                  type="text"
                  placeholder="Optional: phone, context switch"
                  value={interruptionNotes}
                  onChange={(e) => setInterruptionNotes(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Additional Notes</span>
                <input
                  type="text"
                  placeholder="What clicked or what's next"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
            </div>

            <div className="lf-form-foot">
              {savedNotice && <span className="rm-saved-msg">Session saved</span>}
              <button type="submit" className="btn btn-primary btn-lg">
                <CheckCircleIcon />
                <span>Save Session</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="lf-card" aria-label="Recent Sessions">
        <div className="lf-card-head">
          <h2 className="lf-card-title">Recent Sessions</h2>
          {sessions.length > 0 && (
            <span className="dsa-problem-count">{sessions.length} logged</span>
          )}
        </div>

        {sortedSessions.length === 0 ? (
          <div className="lf-empty-box">
            No study sessions logged yet. Use the timer or form above to record your first session.
          </div>
        ) : (
          <div className="lf-sessions-list">
            {sortedSessions.map((s) => (
              <div key={s.id} className="lf-session-row">
                <div className="lf-session-main">
                  <div className="lf-session-title">
                    <span className="rm-flat-week">W{s.weekNumber || 1}</span>
                    <span>{s.taskTopic}</span>
                    {s.track && <span className="lf-session-track">• {s.track}</span>}
                  </div>
                  <div className="lf-session-sub">
                    <span>{s.date}</span>
                    <span>•</span>
                    <span>
                      {Number(s.hours || 0).toFixed(2)}h actual
                      {s.plannedHours ? ` / ${Number(s.plannedHours).toFixed(1)}h planned` : ''}
                    </span>
                    {s.interruptionNotes && <span>• Distraction: {s.interruptionNotes}</span>}
                    {s.notes && <span>• {s.notes}</span>}
                  </div>
                </div>

                <div className="lf-session-right">
                  {s.status && (
                    <span
                      className={`rm-status-badge status-${s.status.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {s.status}
                    </span>
                  )}
                  <button
                    type="button"
                    className="btn-xs is-danger"
                    onClick={() => handleDeleteSession(s)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
