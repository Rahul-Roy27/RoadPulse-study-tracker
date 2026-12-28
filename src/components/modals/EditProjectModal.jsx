import { useEffect, useState } from 'react';
import { day, uid } from '../../lib/dates.js';
import { DatePicker } from '../ui/DatePicker.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

export function EditProjectModal({ open, project, saved, dropdowns, onClose, setState, isDemo = false }) {
  const statusOptions = dropdowns.projectStatus || [
    'Not Started',
    'In Progress',
    'Completed',
    'Blocked',
    'On Hold',
  ];
  const trackOptions = [...new Set([...(dropdowns.tracks || []), 'Personal'])];

  const isCustomMode = !project || Boolean(project.isCustom);
  const isCustomEdit = Boolean(project?.isCustom);

  const [name, setName] = useState('');
  const [track, setTrack] = useState('Personal');
  const [estDate, setEstDate] = useState('');
  const [objective, setObjective] = useState('');
  const [stack, setStack] = useState('');
  const [features, setFeatures] = useState('');
  const [milestones, setMilestones] = useState('');
  const [status, setStatus] = useState('Not Started');
  const [actualDate, setActualDate] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [docsUrl, setDocsUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (project) {
      setName(project.name || '');
      setTrack(project.track || 'Personal');
      setEstDate(project.estDate || '');
      setObjective(project.objective || '');
      setStack(project.stack || '');
      setFeatures(project.features || '');
      setMilestones(project.milestones || '');
      setStatus(saved?.status || project.status || 'Not Started');
      setActualDate(saved?.actualDate ?? project.actualDate ?? '');
      setGithubUrl(saved?.githubUrl ?? project.githubUrl ?? '');
      setDemoUrl(saved?.demoUrl ?? project.demoUrl ?? '');
      setDocsUrl(saved?.docsUrl ?? project.docsUrl ?? '');
      setNotes(saved?.notes ?? project.notes ?? '');
    } else {
      setName('');
      setTrack('Personal');
      setEstDate('');
      setObjective('');
      setStack('');
      setFeatures('');
      setMilestones('');
      setStatus('Not Started');
      setActualDate('');
      setGithubUrl('');
      setDemoUrl('');
      setDocsUrl('');
      setNotes('');
    }
    setError('');
  }, [open, project, saved]);

  if (!open) return null;

  const handleStatusChange = (next) => {
    setStatus(next);
    if (next === 'Completed' && !actualDate) {
      setActualDate(day());
    }
    if (error) setError('');
  };

  const handleDelete = () => {
    if (!isCustomEdit) return;
    if (!window.confirm(`Delete "${project.name}"?`)) return;
    setState((s) => ({
      ...s,
      customProjects: (s.customProjects || []).filter((item) => item.id !== project.id),
    }));
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isCustomMode && !name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (status === 'Completed' && !githubUrl.trim()) {
      setError('Completed projects require a GitHub URL.');
      return;
    }

    if (isCustomMode) {
      const nextProject = {
        id: isCustomEdit ? project.id : uid(),
        isCustom: true,
        name: name.trim(),
        track,
        estDate: estDate.trim(),
        objective: objective.trim(),
        stack: stack.trim(),
        features: features.trim(),
        milestones: milestones.trim(),
        status,
        actualDate: actualDate.trim(),
        githubUrl: githubUrl.trim(),
        demoUrl: demoUrl.trim(),
        docsUrl: docsUrl.trim(),
        notes: notes.trim(),
      };

      setState((s) => {
        const current = s.customProjects || [];
        return {
          ...s,
          customProjects: isCustomEdit
            ? current.map((item) => (item.id === project.id ? nextProject : item))
            : [nextProject, ...current],
        };
      });
      onClose();
      return;
    }

    setState((s) => ({
      ...s,
      projectProgress: {
        ...(s.projectProgress || {}),
        [project.id]: {
          status,
          actualDate: actualDate.trim(),
          githubUrl: githubUrl.trim(),
          demoUrl: demoUrl.trim(),
          docsUrl: docsUrl.trim(),
          notes: notes.trim(),
        },
      },
    }));
    onClose();
  };

  const modalTitle = !project ? 'Add Personal Project' : project.name;
  const modalSubtitle = !project
    ? 'Track a side project or portfolio build alongside the roadmap'
    : `${project.track}${project.estDate ? ` • Est. ${project.estDate}` : ''}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={modalTitle}
      subtitle={modalSubtitle}
      width={isCustomMode ? 560 : 520}
    >
      <form onSubmit={handleSubmit} className="modal-form">
        {isCustomMode && (
          <>
            <label className="field">
              <span>Project Name *</span>
              <input
                type="text"
                placeholder={isDemo ? 'e.g. Sample Study Utility' : 'e.g. Real-Time Log Anomaly Detector'}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
              />
            </label>

            <div className="form-row-2">
              <div className="field">
                <span>Track</span>
                <Select
                  ariaLabel="Project track"
                  value={track}
                  onChange={setTrack}
                  options={trackOptions}
                />
              </div>

              <div className="field">
                <span>Target Date</span>
                <DatePicker
                  ariaLabel="Target Date"
                  value={estDate}
                  onChange={setEstDate}
                />
              </div>
            </div>

            <label className="field">
              <span>Objective</span>
              <textarea
                rows="2"
                placeholder="What problem does this project solve or demonstrate?"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              />
            </label>

            <div className="form-row-2">
              <label className="field">
                <span>Stack</span>
                <input
                  type="text"
                  placeholder={isDemo ? 'Modular JS, Local State, Tests' : 'Python, FastAPI, PostgreSQL, Docker'}
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Key Features</span>
                <input
                  type="text"
                  placeholder="Auth, streaming ingestion, tests"
                  value={features}
                  onChange={(e) => setFeatures(e.target.value)}
                />
              </label>
            </div>

            <label className="field">
              <span>Milestones</span>
              <input
                type="text"
                placeholder="Setup -> Core API -> Evaluation -> Deploy"
                value={milestones}
                onChange={(e) => setMilestones(e.target.value)}
              />
            </label>
          </>
        )}

        <div className="form-row-2">
          <div className="field">
            <span>Status</span>
            <Select
              ariaLabel="Project status"
              value={status}
              onChange={handleStatusChange}
              options={statusOptions}
            />
          </div>

          <div className="field">
            <span>Actual Completion Date</span>
            <DatePicker
              ariaLabel="Actual Completion Date"
              value={actualDate}
              onChange={setActualDate}
            />
          </div>
        </div>

        <label className="field">
          <span>GitHub URL {status === 'Completed' ? '(Required)' : ''}</span>
          <input
            type="url"
            placeholder="https://github.com/username/repo"
            value={githubUrl}
            onChange={(e) => {
              setGithubUrl(e.target.value);
              if (error) setError('');
            }}
          />
        </label>

        <div className="form-row-2">
          <label className="field">
            <span>Demo URL</span>
            <input
              type="url"
              placeholder="https://..."
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Docs URL</span>
            <input
              type="url"
              placeholder="https://..."
              value={docsUrl}
              onChange={(e) => setDocsUrl(e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Notes</span>
          <textarea
            rows="3"
            placeholder="Architecture notes, blockers, or demo highlights..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        {error && <div className="form-error">{error}</div>}

        <div className={`modal-actions ${isCustomEdit ? 'between' : ''}`}>
          {isCustomEdit && (
            <button
              type="button"
              className="btn btn-secondary is-danger-btn"
              onClick={handleDelete}
            >
              Delete
            </button>
          )}
          <div className="modal-actions-right">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {!project ? 'Add Project' : 'Save Project'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
