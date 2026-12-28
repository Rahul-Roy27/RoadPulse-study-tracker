import { useEffect, useState } from 'react';
import { day, uid } from '../../lib/dates.js';
import { DatePicker } from '../ui/DatePicker.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

export function LogDsaModal({ open, onClose, initialProblem, dropdowns, setState, isDemo = false }) {
  const isEdit = Boolean(initialProblem);
  const revisions = dropdowns.dsaRevision || ['Pending', 'Done', 'N/A'];
  const defaultPlatform = dropdowns.dsaPlatform?.[0] || 'LeetCode';

  const [problemNumber, setProblemNumber] = useState('');
  const [name, setName] = useState('');
  const [topic, setTopic] = useState(dropdowns.dsaTopics[0]);
  const [difficulty, setDifficulty] = useState('Easy');
  const [platform, setPlatform] = useState(defaultPlatform);
  const [status, setStatus] = useState('Solved');
  const [dateAttempted, setDateAttempted] = useState(day());
  const [dateSolved, setDateSolved] = useState(day());
  const [revision1, setRevision1] = useState(revisions[0]);
  const [revision2, setRevision2] = useState(revisions[0]);
  const [link, setLink] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialProblem) {
      setProblemNumber(initialProblem.problemNumber || '');
      setName(initialProblem.name || '');
      setTopic(initialProblem.topic || dropdowns.dsaTopics[0]);
      setDifficulty(initialProblem.difficulty || 'Easy');
      setPlatform(initialProblem.platform || defaultPlatform);
      setStatus(initialProblem.status || 'Solved');
      setDateAttempted(initialProblem.dateAttempted || '');
      setDateSolved(initialProblem.dateSolved || '');
      setRevision1(initialProblem.revision1 || revisions[0]);
      setRevision2(initialProblem.revision2 || revisions[0]);
      setLink(initialProblem.link || '');
      setNotes(initialProblem.revisionNotes || '');
    } else {
      const today = day();
      setProblemNumber('');
      setName('');
      setTopic(dropdowns.dsaTopics[0]);
      setDifficulty('Easy');
      setPlatform(defaultPlatform);
      setStatus('Solved');
      setDateAttempted(today);
      setDateSolved(today);
      setRevision1(revisions[0]);
      setRevision2(revisions[0]);
      setLink('');
      setNotes('');
    }
  }, [open, initialProblem, dropdowns]);

  const handleStatusChange = (nextStatus) => {
    setStatus(nextStatus);
    if (nextStatus === 'Solved' && !dateSolved) {
      setDateSolved(day());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const entry = {
      id: initialProblem?.id || uid(),
      problemNumber: problemNumber.trim(),
      name: name.trim(),
      topic,
      difficulty,
      platform,
      status,
      dateAttempted,
      dateSolved: status === 'Solved' ? dateSolved || day() : dateSolved,
      revision1,
      revision2,
      link: link.trim(),
      revisionNotes: notes.trim(),
    };

    setState((s) => ({
      ...s,
      dsaProblems: isEdit
        ? s.dsaProblems.map((p) => (p.id === initialProblem.id ? entry : p))
        : [entry, ...s.dsaProblems],
    }));
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isDemo
          ? isEdit
            ? 'Edit Problem'
            : 'Log Problem'
          : isEdit
            ? 'Edit DSA Problem'
            : 'Log DSA Problem'
      }
      subtitle={
        isDemo
          ? 'Mark Status = Solved with Date Solved to update your sample heatmap'
          : 'Mark Status = Solved with Date Solved to light up your 20-week heatmap'
      }
      width={560}
    >
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="form-row-dsa-title">
          <label className="field">
            <span>Problem #</span>
            <input
              type="text"
              placeholder="e.g. 1"
              value={problemNumber}
              onChange={(e) => setProblemNumber(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Problem Name</span>
            <input
              type="text"
              placeholder="e.g. Two Sum"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="form-row-2">
          <div className="field">
            <span>Topic</span>
            <Select
              ariaLabel="Topic"
              value={topic}
              onChange={setTopic}
              options={dropdowns.dsaTopics}
            />
          </div>
          <div className="field">
            <span>Difficulty</span>
            <Select
              ariaLabel="Difficulty"
              value={difficulty}
              onChange={setDifficulty}
              options={dropdowns.dsaDifficulty}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <span>Platform</span>
            <Select
              ariaLabel="Platform"
              value={platform}
              onChange={setPlatform}
              options={dropdowns.dsaPlatform}
            />
          </div>
          <div className="field">
            <span>Status</span>
            <Select
              ariaLabel="Status"
              value={status}
              onChange={handleStatusChange}
              options={dropdowns.dsaStatus}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <span>Date Attempted</span>
            <DatePicker
              ariaLabel="Date Attempted"
              value={dateAttempted}
              onChange={setDateAttempted}
            />
          </div>
          <div className="field">
            <span>Date Solved</span>
            <DatePicker
              ariaLabel="Date Solved"
              value={dateSolved}
              onChange={setDateSolved}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <span>Revision 1</span>
            <Select
              ariaLabel="Revision 1"
              value={revision1}
              onChange={setRevision1}
              options={revisions}
            />
          </div>
          <div className="field">
            <span>Revision 2</span>
            <Select
              ariaLabel="Revision 2"
              value={revision2}
              onChange={setRevision2}
              options={revisions}
            />
          </div>
        </div>

        <label className="field">
          <span>Problem URL (optional)</span>
          <input
            type="url"
            placeholder="https://leetcode.com/problems/..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
        </label>

        <label className="field">
          <span>Revision Notes (optional)</span>
          <input
            type="text"
            placeholder="Time/space complexity, key pattern"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {isEdit ? 'Save Changes' : 'Save Problem'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
