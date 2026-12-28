import { useEffect, useState } from 'react';
import { day, uid } from '../../lib/dates.js';
import { DatePicker } from '../ui/DatePicker.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

const DEFAULT_WORK_MODES = ['Remote', 'On-site', 'Hybrid'];
const DEFAULT_STATUSES = [
  'To Research',
  'Interested',
  'Preparing',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'No Response',
];

export function InternshipModal({
  open,
  onClose,
  initialItem,
  dropdowns,
  setState,
  isDemo = false,
}) {
  const workModes = dropdowns.workMode?.length ? dropdowns.workMode : DEFAULT_WORK_MODES;
  const statuses = dropdowns.internshipStatus?.length ? dropdowns.internshipStatus : DEFAULT_STATUSES;

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState(workModes[0]);
  const [applicationDate, setApplicationDate] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [stipend, setStipend] = useState('');
  const [status, setStatus] = useState(statuses[0]);
  const [followUpDate, setFollowUpDate] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [outcome, setOutcome] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setCompany(initialItem?.company || '');
    setRole(initialItem?.role || '');
    setJobLink(initialItem?.jobLink || '');
    setLocation(initialItem?.location || '');
    setWorkMode(initialItem?.workMode || workModes[0]);
    setApplicationDate(initialItem?.applicationDate || '');
    setEligibility(initialItem?.eligibility || '');
    setRequiredSkills(initialItem?.requiredSkills || '');
    setStipend(
      initialItem?.stipend !== undefined && initialItem?.stipend !== ''
        ? String(initialItem.stipend)
        : ''
    );
    setStatus(initialItem?.status || statuses[0]);
    setFollowUpDate(initialItem?.followUpDate || '');
    setInterviewDate(initialItem?.interviewDate || '');
    setInterviewNotes(initialItem?.interviewNotes || '');
    setOutcome(initialItem?.outcome || '');
    setNotes(initialItem?.notes || '');
  }, [open, initialItem]);

  const handleStatusChange = (next) => {
    setStatus(next);
    if (next === 'Applied' && !applicationDate) {
      setApplicationDate(day());
    }
    if (next === 'Interview' && !interviewDate) {
      setInterviewDate(day());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;

    const record = {
      id: initialItem?.id || uid(),
      company: company.trim(),
      role: role.trim(),
      jobLink: jobLink.trim(),
      location: location.trim(),
      workMode,
      applicationDate: applicationDate.trim(),
      eligibility: eligibility.trim(),
      requiredSkills: requiredSkills.trim(),
      stipend: stipend !== '' ? Math.max(0, Number(stipend) || 0) : '',
      status,
      followUpDate: followUpDate.trim(),
      interviewDate: interviewDate.trim(),
      interviewNotes: interviewNotes.trim(),
      outcome: outcome.trim(),
      notes: notes.trim(),
    };

    setState((s) => {
      const list = s.internships || [];
      const exists = list.some((i) => i.id === record.id);
      return {
        ...s,
        internships: exists
          ? list.map((i) => (i.id === record.id ? record : i))
          : [record, ...list],
      };
    });
    onClose();
  };

  const handleDelete = () => {
    if (!initialItem?.id) return;
    if (!confirm(`Delete "${initialItem.company} — ${initialItem.role}"?`)) return;
    setState((s) => ({
      ...s,
      internships: (s.internships || []).filter((i) => i.id !== initialItem.id),
    }));
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      width={620}
      title={
        isDemo
          ? initialItem
            ? 'Edit Application'
            : 'Add Application'
          : initialItem
            ? 'Edit Internship Application'
            : 'Add Internship Application'
      }
      subtitle={
        isDemo
          ? 'In-memory demo entry — resets on reload or Reset demo'
          : 'Log real target roles only — tracks all 15 workbook fields'
      }
    >
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="form-row-2">
          <label className="field">
            <span>Company Name *</span>
            <input
              type="text"
              placeholder={isDemo ? 'e.g. Sample Organization' : 'e.g. Sarvam AI'}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Role *</span>
            <input
              type="text"
              placeholder={isDemo ? 'e.g. Engineering Apprentice' : 'e.g. AI Engineering Intern'}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="form-row-3">
          <div className="field">
            <span>Application Status</span>
            <Select
              ariaLabel="Application Status"
              value={status}
              onChange={handleStatusChange}
              options={statuses}
            />
          </div>

          <div className="field">
            <span>Work Mode</span>
            <Select
              ariaLabel="Work Mode"
              value={workMode}
              onChange={setWorkMode}
              options={workModes}
            />
          </div>

          <label className="field">
            <span>{isDemo ? 'Compensation' : 'Stipend (₹/mo)'}</span>
            <input
              type="number"
              min="0"
              step="500"
              placeholder={isDemo ? '0' : '15000'}
              value={stipend}
              onChange={(e) => setStipend(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row-2">
          <label className="field">
            <span>Location</span>
            <input
              type="text"
              placeholder={isDemo ? 'City / Remote' : 'Bengaluru / Remote'}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Job Link</span>
            <input
              type="url"
              placeholder="https://..."
              value={jobLink}
              onChange={(e) => setJobLink(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row-3">
          <div className="field">
            <span>Application Date</span>
            <DatePicker
              ariaLabel="Application Date"
              value={applicationDate}
              onChange={setApplicationDate}
            />
          </div>

          <div className="field">
            <span>Follow-up Date</span>
            <DatePicker
              ariaLabel="Follow-up Date"
              value={followUpDate}
              onChange={setFollowUpDate}
            />
          </div>

          <div className="field">
            <span>Interview Date</span>
            <DatePicker
              ariaLabel="Interview Date"
              value={interviewDate}
              onChange={setInterviewDate}
            />
          </div>
        </div>

        <div className="form-row-2">
          <label className="field">
            <span>Eligibility</span>
            <input
              type="text"
              placeholder={isDemo ? 'e.g. 12 weeks, current term' : 'e.g. 2027/2028 batch, 6 months'}
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Required Skills</span>
            <input
              type="text"
              placeholder={isDemo ? 'Core skills, testing, notes...' : 'Python, FastAPI, RAG, SQL...'}
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row-2">
          <label className="field">
            <span>Interview Notes</span>
            <input
              type="text"
              placeholder="Rounds, questions asked..."
              value={interviewNotes}
              onChange={(e) => setInterviewNotes(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Outcome</span>
            <input
              type="text"
              placeholder="Next step or final result..."
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Additional Notes</span>
          <textarea
            rows="2"
            placeholder="Referral contact, tailored resume note..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className={`modal-actions ${initialItem ? 'between' : ''}`}>
          {initialItem && (
            <button type="button" className="btn btn-secondary is-danger-btn" onClick={handleDelete}>
              Delete
            </button>
          )}
          <div className="modal-actions-right">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Application
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
