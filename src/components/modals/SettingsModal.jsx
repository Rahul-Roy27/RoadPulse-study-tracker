import { day } from '../../lib/dates.js';
import { Modal } from '../ui/Modal.jsx';

export function SettingsModal({ open, onClose, state, setState }) {
  const backup = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadpulse-${day()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const restore = async (e) => {
    const input = e.target;
    try {
      const file = input.files?.[0];
      if (!file) return;
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.sessions) || !data.taskProgress) throw new Error();
      if (confirm('Replace current data with this backup?')) {
        setState((s) => ({ ...s, ...data }));
        onClose();
      }
    } catch {
      alert('That file is not a RoadPulse backup.');
    } finally {
      input.value = '';
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings & Backup"
      subtitle="Local data is saved under key ai_de_roadmap_v1"
    >
      <div className="modal-form">
        <div className="form-row-2">
          {['name', 'college', 'branch', 'goal', 'github', 'linkedin'].map((k) => (
            <label key={k} className="field">
              <span>{k[0].toUpperCase() + k.slice(1)}</span>
              <input
                value={state.profile?.[k] || ''}
                onChange={(e) =>
                  setState((s) => ({
                    ...s,
                    profile: { ...s.profile, [k]: e.target.value },
                  }))
                }
              />
            </label>
          ))}
        </div>
        <div className="modal-actions between">
          <button type="button" className="btn btn-secondary" onClick={backup}>
            Download JSON Backup
          </button>
          <label className="btn btn-primary file-btn">
            <span>Restore Backup</span>
            <input type="file" accept=".json" onChange={restore} hidden />
          </label>
        </div>
      </div>
    </Modal>
  );
}
