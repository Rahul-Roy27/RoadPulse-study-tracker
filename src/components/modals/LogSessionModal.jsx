import { useEffect, useState } from 'react';
import { day } from '../../lib/dates.js';
import { appendStudySession, updateStudySession } from '../../lib/sessionActions.js';
import { DatePicker } from '../ui/DatePicker.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

export function LogSessionModal({
  open,
  onClose,
  initialTask,
  initialSession,
  weekTasks,
  setState,
}) {
  const isEdit = Boolean(initialSession);
  const [taskId, setTaskId] = useState(initialTask?.id || weekTasks[0]?.id || '');
  const [customTopic, setCustomTopic] = useState('');
  const [date, setDate] = useState(day());
  const [hours, setHours] = useState('1.0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialSession) {
      setTaskId(initialSession.taskId || '');
      setCustomTopic(initialSession.taskTopic || '');
      setDate(initialSession.date || day());
      setHours(String(initialSession.hours ?? 1));
      setNotes(initialSession.notes || '');
    } else {
      setTaskId(initialTask?.id || weekTasks[0]?.id || '');
      setCustomTopic('');
      setDate(day());
      setHours('1.0');
      setNotes('');
    }
  }, [open, initialTask, initialSession, weekTasks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const h = Number(hours);
    const sessionDate = date || day();
    if (!h || h <= 0) return;
    if (isEdit) {
      updateStudySession(setState, initialSession, {
        taskTopic: customTopic.trim() || initialSession.taskTopic,
        date: sessionDate,
        hours: h,
        notes: notes.trim(),
      });
    } else {
      const task = weekTasks.find((x) => x.id === taskId) || initialTask;
      appendStudySession(setState, { task, hours: h, date: sessionDate, notes: notes.trim() });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Study Session' : 'Log Study Session'}
      subtitle="Record focused study time toward your weekly goal"
    >
      <form onSubmit={handleSubmit} className="modal-form">
        {isEdit ? (
          <label className="field">
            <span>Task / Session Topic</span>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              required
            />
          </label>
        ) : (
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
        )}

        <div className="form-row-2">
          <div className="field">
            <span>Date</span>
            <DatePicker ariaLabel="Session date" value={date} onChange={setDate} required />
          </div>
          <label className="field">
            <span>Actual Hours</span>
            <input
              type="number"
              step="0.25"
              min="0.05"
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
            {isEdit ? 'Save Changes' : 'Save Session'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
