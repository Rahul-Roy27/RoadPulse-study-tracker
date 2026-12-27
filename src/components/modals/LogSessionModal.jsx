import { useEffect, useState } from 'react';
import { day } from '../../lib/dates.js';
import { appendStudySession } from '../../lib/store.js';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

export function LogSessionModal({ open, onClose, initialTask, weekTasks, setState }) {
  const [taskId, setTaskId] = useState(initialTask?.id || weekTasks[0]?.id || '');
  const [date, setDate] = useState(day());
  const [hours, setHours] = useState('1.0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setTaskId(initialTask?.id || weekTasks[0]?.id || '');
      setDate(day());
      setHours('1.0');
      setNotes('');
    }
  }, [open, initialTask, weekTasks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const h = Number(hours);
    if (!h || h <= 0) return;
    const task = weekTasks.find((x) => x.id === taskId) || initialTask;
    appendStudySession(setState, { task, hours: h, date, notes: notes.trim() });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Study Session"
      subtitle="Record focused study time toward your weekly goal"
    >
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="field">
          <span>Task</span>
          <Select
            ariaLabel="Task"
            value={taskId}
            onChange={setTaskId}
            options={weekTasks.map((t) => ({
              value: t.id,
              label: `W${t.week} — ${t.topic}`,
              meta: `${t.hours}h`,
            }))}
          />
        </div>

        <div className="form-row-2">
          <label className="field">
            <span>Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field">
            <span>Actual Hours</span>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="16"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Session Notes (optional)</span>
          <input
            type="text"
            placeholder="What did you build or learn?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Session
          </button>
        </div>
      </form>
    </Modal>
  );
}
