import { useEffect, useState } from 'react';
import { day } from '../../lib/dates.js';
import { DatePicker } from '../ui/DatePicker.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

export function EditSkillModal({ skill, saved, dropdowns, onClose, setState }) {
  const levelOptions = dropdowns.skillLevel || [
    'None',
    'Beginner',
    'Elementary',
    'Intermediate',
    'Advanced',
  ];
  const statusOptions = dropdowns.skillStatus || [
    'Not Started',
    'Learning',
    'Practicing',
    'Project-Verified',
    'Needs Revision',
  ];

  const [currentLevel, setCurrentLevel] = useState('None');
  const [status, setStatus] = useState('Not Started');
  const [lastReviewed, setLastReviewed] = useState('');
  const [evidence, setEvidence] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!skill) return;
    setCurrentLevel(saved?.currentLevel || skill.currentLevel || 'None');
    setStatus(saved?.status || skill.status || 'Not Started');
    setLastReviewed(saved?.lastReviewed ?? skill.lastReviewed ?? '');
    setEvidence(saved?.evidence ?? skill.evidence ?? '');
    setNotes(saved?.notes ?? skill.notes ?? '');
  }, [skill, saved]);

  if (!skill) return null;

  const handleStatusChange = (next) => {
    setStatus(next);
    if ((next === 'Practicing' || next === 'Project-Verified') && !lastReviewed) {
      setLastReviewed(day());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setState((s) => ({
      ...s,
      skillProgress: {
        ...(s.skillProgress || {}),
        [skill.id]: {
          currentLevel,
          status,
          lastReviewed: lastReviewed.trim(),
          evidence: evidence.trim(),
          notes: notes.trim(),
        },
      },
    }));
    onClose();
  };

  return (
    <Modal
      open={Boolean(skill)}
      onClose={onClose}
      title={skill.skill}
      subtitle={`${skill.category} • Target: ${skill.targetLevel} • ${skill.priority} Priority`}
    >
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="form-row-2">
          <div className="field">
            <span>Current Level</span>
            <Select
              ariaLabel="Current skill level"
              value={currentLevel}
              onChange={setCurrentLevel}
              options={levelOptions}
            />
          </div>

          <div className="field">
            <span>Status</span>
            <Select
              ariaLabel="Skill status"
              value={status}
              onChange={handleStatusChange}
              options={statusOptions}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <span>Review Date</span>
            <DatePicker
              ariaLabel="Review Date"
              value={lastReviewed}
              onChange={setLastReviewed}
            />
          </div>

          <div className="field">
            <span>Resource</span>
            <div className="static-field">{skill.resource}</div>
          </div>
        </div>

        <label className="field">
          <span>Practical Evidence (Code / Repo / Solved Problems)</span>
          <input
            type="text"
            placeholder="https://github.com/... or concise proof"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
          />
        </label>

        <label className="field">
          <span>Notes</span>
          <textarea
            rows="3"
            placeholder="What clicked, gaps to fix, or revision plan..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Skill
          </button>
        </div>
      </form>
    </Modal>
  );
}
