import { useEffect, useState } from 'react';
import { uid } from '../../lib/dates.js';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

const RESOURCE_CATEGORIES = [
  'Core Foundations',
  'Applied AI & Agents',
  'Data Engineering',
  'Hybrid Capstone (AI+DE)',
  'DSA (Parallel)',
  'Portfolio & Interviews',
  'Other',
];

const RESOURCE_TYPES = [
  'Link / Article',
  'PDF / Document',
  'Documentation',
  'Video / Course',
  'GitHub Repo',
  'Online Book',
  'Interactive Labs',
  'Other',
];

const TIERS = ['Primary', 'Supplementary', 'Personal'];
const COSTS = ['Free', 'Paid', 'Freemium'];
const MAX_FILE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB safe localStorage cap

export function AddResourceModal({ open, onClose, initialResource, dropdowns, setState, categories, isDemo = false }) {
  const isEdit = Boolean(initialResource);
  const categoryOptions = categories?.length ? categories : RESOURCE_CATEGORIES;

  const [name, setName] = useState('');
  const [category, setCategory] = useState(categoryOptions[0]);
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('Link / Article');
  const [tier, setTier] = useState('Personal');
  const [priority, setPriority] = useState('Medium');
  const [cost, setCost] = useState('Free');
  const [sourceKind, setSourceKind] = useState('url'); // url | file
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [fileError, setFileError] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setFileError('');
    if (initialResource) {
      setName(initialResource.name || '');
      setCategory(initialResource.category || categoryOptions[0]);
      setTopic(initialResource.topic || '');
      setType(initialResource.type || 'Link / Article');
      setTier(initialResource.tier || 'Personal');
      setPriority(initialResource.priority || 'Medium');
      setCost(initialResource.cost || 'Free');
      setSourceKind(initialResource.fileDataUrl ? 'file' : 'url');
      setUrl(initialResource.url || '');
      setFileName(initialResource.fileName || '');
      setFileDataUrl(initialResource.fileDataUrl || '');
      setNotes(initialResource.notes || '');
    } else {
      setName('');
      setCategory(categoryOptions[0]);
      setTopic('');
      setType('Link / Article');
      setTier('Personal');
      setPriority('Medium');
      setCost('Free');
      setSourceKind('url');
      setUrl('');
      setFileName('');
      setFileDataUrl('');
      setNotes('');
    }
  }, [open, initialResource]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setFileError('');
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        isDemo
          ? 'File exceeds 1.5 MB demo preview limit. Use a smaller file or paste a web link.'
          : 'File exceeds 1.5 MB browser storage limit. Use a smaller PDF or paste a Drive/web link.'
      );
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name);
      setFileDataUrl(String(reader.result || ''));
      if (!name.trim()) {
        setName(file.name.replace(/\.[^.]+$/, ''));
      }
      if (file.name.toLowerCase().endsWith('.pdf')) {
        setType('PDF / Document');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (sourceKind === 'url' && !url.trim()) return;
    if (sourceKind === 'file' && !fileDataUrl) {
      setFileError('Please attach a PDF or document, or switch to Web / Drive Link.');
      return;
    }

    const entry = {
      id: initialResource?.id || `custom_res_${uid()}`,
      isCustom: true,
      name: name.trim(),
      category,
      topic: topic.trim() || category,
      type,
      tier,
      priority,
      cost,
      url: sourceKind === 'url' ? url.trim() : '',
      fileName: sourceKind === 'file' ? fileName : '',
      fileDataUrl: sourceKind === 'file' ? fileDataUrl : '',
      notes: notes.trim(),
    };

    setState((s) => ({
      ...s,
      customResources: isEdit
        ? (s.customResources || []).map((r) => (r.id === initialResource.id ? entry : r))
        : [entry, ...(s.customResources || [])],
    }));
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Resource' : 'Add Resource'}
      subtitle="Save your own links, docs, videos, or PDFs (up to 1.5 MB)"
      width={560}
    >
      <form onSubmit={handleSubmit} className="modal-form">
        <label className="field">
          <span>Resource Title</span>
          <input
            type="text"
            placeholder={isDemo ? 'e.g. Guided Workflow Handbook' : 'e.g. Designing Data-Intensive Applications Ch. 1'}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>

        <div className="form-row-2">
          <div className="field">
            <span>Category</span>
            <Select
              ariaLabel="Category"
              value={category}
              onChange={setCategory}
              options={categoryOptions}
            />
          </div>
          <label className="field">
            <span>Topic</span>
            <input
              type="text"
              placeholder={isDemo ? 'e.g. Practice Topic' : 'e.g. RAG Eval, System Design'}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row-3">
          <div className="field">
            <span>Type</span>
            <Select
              ariaLabel="Type"
              value={type}
              onChange={setType}
              options={RESOURCE_TYPES}
            />
          </div>
          <div className="field">
            <span>Tier</span>
            <Select
              ariaLabel="Tier"
              value={tier}
              onChange={setTier}
              options={TIERS}
            />
          </div>
          <div className="field">
            <span>Priority</span>
            <Select
              ariaLabel="Priority"
              value={priority}
              onChange={setPriority}
              options={dropdowns.priority}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <span>Source</span>
            <div className="res-source-tabs">
              <button
                type="button"
                className={`res-source-tab ${sourceKind === 'url' ? 'is-active' : ''}`}
                onClick={() => setSourceKind('url')}
              >
                Web / Drive Link
              </button>
              <button
                type="button"
                className={`res-source-tab ${sourceKind === 'file' ? 'is-active' : ''}`}
                onClick={() => setSourceKind('file')}
              >
                Upload PDF / File
              </button>
            </div>
          </div>

          <div className="field">
            <span>Cost</span>
            <Select
              ariaLabel="Cost"
              value={cost}
              onChange={setCost}
              options={COSTS}
            />
          </div>
        </div>

        {sourceKind === 'url' ? (
          <label className="field">
            <span>URL</span>
            <input
              type="url"
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </label>
        ) : (
          <div className="field">
            <span>Attach PDF or Document (max 1.5 MB)</span>
            <label className="res-file-drop">
              <input
                type="file"
                accept=".pdf,.md,.txt,.doc,.docx,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                hidden
              />
              <span>
                {fileName ? `Attached: ${fileName}` : 'Choose a PDF or file from your computer'}
              </span>
            </label>
            {fileError && <span className="res-file-error">{fileError}</span>}
          </div>
        )}

        <label className="field">
          <span>Notes (optional)</span>
          <input
            type="text"
            placeholder="Why this resource is useful or which chapters to read"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {isEdit ? 'Save Changes' : 'Add Resource'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
