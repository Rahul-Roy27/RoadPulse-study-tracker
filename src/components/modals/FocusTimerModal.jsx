import { useEffect, useState } from 'react';
import { appendStudySession } from '../../lib/sessionActions.js';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

const FOCUS_SECONDS = 25 * 60;

export function FocusTimerModal({ open, onClose, initialTask, weekTasks, setState }) {
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [taskId, setTaskId] = useState(initialTask?.id || weekTasks[0]?.id || '');

  useEffect(() => {
    if (open) {
      setTaskId(initialTask?.id || weekTasks[0]?.id || '');
      setSecondsLeft(FOCUS_SECONDS);
      setRunning(true);
    } else {
      setRunning(false);
    }
  }, [open, initialTask, weekTasks]);

  useEffect(() => {
    if (!running || !open) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, open]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const logFocus = () => {
    const elapsedSeconds = FOCUS_SECONDS - secondsLeft;
    const elapsedMins = elapsedSeconds > 0 ? Math.max(1, Math.round(elapsedSeconds / 60)) : 25;
    const hours = Number((elapsedMins / 60).toFixed(2));
    const task = weekTasks.find((x) => x.id === taskId) || weekTasks[0];
    appendStudySession(setState, { task, hours, notes: '25m Focus session' });
    setRunning(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="25m Focus Timer"
      subtitle="Stay locked in on one task for 25 minutes"
    >
      <div className="focus-box">
        <div className="focus-clock">
          {mins}:{secs}
        </div>
        <div className="field">
          <span>Active Task</span>
          <Select
            ariaLabel="Active Task"
            value={taskId}
            onChange={setTaskId}
            options={weekTasks.map((t) => ({
              value: t.id,
              label: `W${t.week} — ${t.topic}`,
            }))}
          />
        </div>
        <div className="modal-actions center">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={secondsLeft === 0}
            onClick={() => setRunning((r) => !r)}
          >
            {running ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(FOCUS_SECONDS);
            }}
          >
            Reset
          </button>
          <button type="button" className="btn btn-primary" onClick={logFocus}>
            Complete &amp; Log
          </button>
        </div>
      </div>
    </Modal>
  );
}
