import { day } from '../../lib/dates.js';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

export function TaskDetailModal({
  task,
  state,
  setState,
  onClose,
  onLogSession,
  onStartFocus,
  dropdowns,
}) {
  if (!task) return null;
  const p = state.taskProgress[task.id] || {
    status: 'Not Started',
    actualHours: 0,
    evidenceLink: '',
    notes: '',
  };

  const save = (patch) => {
    setState((s) => ({
      ...s,
      taskProgress: {
        ...s.taskProgress,
        [task.id]: { ...p, ...patch },
      },
    }));
  };

  return (
    <Modal
      open={!!task}
      onClose={onClose}
      title={task.topic}
      subtitle={`Week ${task.week} • ${task.track} • ${(task.hours || 0).toFixed(1)} hrs planned • ${task.priority} Priority`}
      width={600}
    >
      <div className="detail-grid">
        <div className="detail-block">
          <div className="detail-label">Specific Tasks</div>
          <p className="detail-text">{task.task}</p>
        </div>
        <div className="detail-block">
          <div className="detail-label">Subtopics</div>
          <p className="detail-text">{task.subtopics}</p>
        </div>
        <div className="detail-block">
          <div className="detail-label">Practical Exercises</div>
          <p className="detail-text">{task.exercises}</p>
        </div>
        <div className="detail-block">
          <div className="detail-label">Deliverables</div>
          <p className="detail-text">{task.deliverables}</p>
        </div>
        <div className="detail-block">
          <div className="detail-label">Definition of Done</div>
          <p className="detail-text">{task.done}</p>
        </div>
        {task.notes && (
          <div className="detail-block">
            <div className="detail-label">Workbook Note</div>
            <p className="detail-text">{task.notes}</p>
          </div>
        )}

        <div className="form-row-2">
          <div className="field">
            <span>Status</span>
            <Select
              ariaLabel="Status"
              value={p.status}
              onChange={(val) =>
                save({
                  status: val,
                  completedDate: val === 'Completed' ? p.completedDate || day() : null,
                })
              }
              options={dropdowns.taskStatus}
            />
          </div>
          <div className="field">
            <span>Hours Logged</span>
            <div className="static-field">
              {(p.actualHours || 0).toFixed(2)} / {(task.hours || 0).toFixed(1)} hrs
            </div>
          </div>
        </div>

        <label className="field">
          <span>Evidence / GitHub Link</span>
          <input
            type="url"
            placeholder="https://github.com/..."
            value={p.evidenceLink || ''}
            onChange={(e) => save({ evidenceLink: e.target.value })}
          />
        </label>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              onLogSession(task);
            }}
          >
            Log Session
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onStartFocus(task);
            }}
          >
            Start 25m Focus
          </button>
        </div>
      </div>
    </Modal>
  );
}
