import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircleIcon,
  CodeInlineIcon,
  DownloadIcon,
  LinkIcon,
  TrashIcon,
  UploadIcon,
} from '../components/ui/Icons.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { day } from '../lib/dates.js';
import { staggerEnter, useGsapScope, withMotion } from '../lib/motion.js';
import { history, streak, sumActualHours } from '../lib/streak.js';
import { createEmptyState } from '../lib/sessionActions.js';

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isValidHttpUrl(val) {
  if (!val || !val.trim()) return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function formatLinkLabel(url) {
  if (!url || !isValidHttpUrl(url)) return 'Not added';
  try {
    const parsed = new URL(url.trim());
    const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '');
    return cleanPath || parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Not added';
  }
}

function formatHours(val) {
  const num = Number(val) || 0;
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
}

function formatExportTime(iso) {
  if (!iso) return 'Never exported';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function resizeProfilePhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (PNG, JPG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas image processing is unavailable.'));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/webp', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function validateBackupData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Backup root must be a JSON object.');
  }
  if (!Array.isArray(data.sessions)) {
    throw new Error('Missing sessions list.');
  }
  if (!data.taskProgress || typeof data.taskProgress !== 'object' || Array.isArray(data.taskProgress)) {
    throw new Error('Missing taskProgress map.');
  }
  const optionalArrays = ['dsaProblems', 'internships', 'customResources', 'customProjects'];
  for (const key of optionalArrays) {
    if (data[key] !== undefined && !Array.isArray(data[key])) {
      throw new Error(`Invalid ${key} format.`);
    }
  }
  const optionalMaps = ['profile', 'projectProgress', 'skillProgress', 'weeklyReviews', 'career'];
  for (const key of optionalMaps) {
    if (
      data[key] !== undefined &&
      (typeof data[key] !== 'object' || data[key] === null || Array.isArray(data[key]))
    ) {
      throw new Error(`Invalid ${key} format.`);
    }
  }
  return true;
}

export function ProfilePage({ roadmap, state, setState, demoMode = false }) {
  const { weeks, tasks, projects, demoMeta } = roadmap;
  const savedProfile = state.profile || {};

  const [name, setName] = useState(savedProfile.name || '');
  const [college, setCollege] = useState(savedProfile.college || '');
  const [branch, setBranch] = useState(savedProfile.branch || '');
  const [weeklyHours, setWeeklyHours] = useState(
    savedProfile.weeklyHours !== undefined && savedProfile.weeklyHours !== ''
      ? String(savedProfile.weeklyHours)
      : '0'
  );
  const [goal, setGoal] = useState(savedProfile.goal || '');
  const [github, setGithub] = useState(savedProfile.github || '');
  const [linkedin, setLinkedin] = useState(savedProfile.linkedin || '');
  const [photo, setPhoto] = useState(savedProfile.photo || '');
  const [photoLabel, setPhotoLabel] = useState(
    savedProfile.photo ? 'Saved photo' : 'No photo selected'
  );

  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [backupError, setBackupError] = useState('');
  const [backupNotice, setBackupNotice] = useState('');
  const [importCandidate, setImportCandidate] = useState(null);
  const [downloadedBeforeImport, setDownloadedBeforeImport] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const pageRef = useRef(null);
  const photoInputRef = useRef(null);
  const importInputRef = useRef(null);
  const savedTimerRef = useRef(null);

  useEffect(() => {
    const p = state.profile || {};
    setName(p.name || '');
    setCollege(p.college || '');
    setBranch(p.branch || '');
    setWeeklyHours(
      p.weeklyHours !== undefined && p.weeklyHours !== '' ? String(p.weeklyHours) : '0'
    );
    setGoal(p.goal || '');
    setGithub(p.github || '');
    setLinkedin(p.linkedin || '');
    setPhoto(p.photo || '');
    setPhotoLabel(p.photo ? 'Saved photo' : 'No photo selected');
    setFormError('');
  }, [state.profile]);

  useEffect(
    () => () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    },
    []
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.pb-header, .pb-card, .pb-danger-wrap'), {
          y: 10,
          duration: 0.28,
          stagger: 0.045,
        });
      });
    },
    []
  );

  const stats = useMemo(() => {
    const items = history(state, tasks);
    const s = streak(items);
    const completedTasks = tasks.filter(
      (t) => state.taskProgress?.[t.id]?.status === 'Completed'
    ).length;
    const dsaSolved = (state.dsaProblems || []).filter((p) => p.status === 'Solved').length;

    const customProjects = state.customProjects || [];
    const totalProjects = projects.length + customProjects.length;
    const completedProjects =
      projects.filter(
        (p) => (state.projectProgress?.[p.id]?.status || p.status) === 'Completed'
      ).length + customProjects.filter((p) => p.status === 'Completed').length;

    const allWeeks = new Set(weeks.map((w) => w.n));
    const totalHours = sumActualHours(state, tasks, allWeeks);

    return {
      streakDays: s.current,
      completedTasks,
      totalTasks: tasks.length,
      dsaSolved,
      completedProjects,
      totalProjects,
      totalHours,
    };
  }, [state, tasks, projects, weeks]);

  const handlePhotoSelect = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      const resized = await resizeProfilePhoto(file);
      setPhoto(resized);
      setPhotoLabel(file.name);
      setSavedNotice(false);
    } catch (err) {
      setFormError(err.message || 'Could not process the selected photo.');
    } finally {
      input.value = '';
    }
  };

  const handleRemovePhoto = () => {
    setPhoto('');
    setPhotoLabel('No photo selected');
    setSavedNotice(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setFormError('');

    const parsedHours = weeklyHours.trim() === '' ? 0 : Number(weeklyHours);
    if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 168) {
      setFormError('Weekly study hours must be between 0 and 168.');
      return;
    }
    if (!isValidHttpUrl(github)) {
      setFormError('GitHub link must be a valid URL starting with https:// or http://.');
      return;
    }
    if (!isValidHttpUrl(linkedin)) {
      setFormError('LinkedIn link must be a valid URL starting with https:// or http://.');
      return;
    }

    setState((s) => ({
      ...s,
      profile: {
        ...(s.profile || {}),
        name: name.trim(),
        college: college.trim(),
        branch: branch.trim(),
        weeklyHours: Number(parsedHours.toFixed(1)),
        goal: goal.trim(),
        github: github.trim(),
        linkedin: linkedin.trim(),
        photo,
      },
    }));

    setSavedNotice(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedNotice(false), 2400);
  };

  const triggerExport = () => {
    const nowIso = new Date().toISOString();
    const payload = { ...state, lastExportAt: nowIso };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadpulse-${day()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setState((s) => ({ ...s, lastExportAt: nowIso }));
    setBackupError('');
    setBackupNotice('Backup downloaded.');
  };

  const handleImportFile = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setBackupError('');
    setBackupNotice('');

    try {
      const parsed = JSON.parse(await file.text());
      validateBackupData(parsed);
      setDownloadedBeforeImport(false);
      setImportCandidate({ fileName: file.name, data: parsed });
    } catch {
      setBackupError('Invalid RoadPulse backup file. Existing data was not modified.');
    } finally {
      input.value = '';
    }
  };

  const confirmImport = () => {
    if (!importCandidate) return;
    const incoming = importCandidate.data;
    setState((s) => ({
      ...createEmptyState({
        theme: incoming.theme || s.theme,
        sidebarCollapsed:
          incoming.sidebarCollapsed !== undefined ? incoming.sidebarCollapsed : s.sidebarCollapsed,
      }),
      ...incoming,
      profile: { ...(incoming.profile || {}) },
      taskProgress: { ...(incoming.taskProgress || {}) },
      projectProgress: { ...(incoming.projectProgress || {}) },
      skillProgress: { ...(incoming.skillProgress || {}) },
      weeklyReviews: { ...(incoming.weeklyReviews || {}) },
      career: { ...(incoming.career || {}) },
      sessions: [...(incoming.sessions || [])],
      dsaProblems: [...(incoming.dsaProblems || [])],
      internships: [...(incoming.internships || [])],
      customResources: [...(incoming.customResources || [])],
      customProjects: [...(incoming.customProjects || [])],
    }));
    setImportCandidate(null);
    setBackupError('');
    setBackupNotice('Backup restored.');
  };

  const handleDeleteAll = (e) => {
    e.preventDefault();
    if (deleteConfirm !== 'DELETE') return;
    setState((s) =>
      createEmptyState({
        theme: s.theme,
        sidebarCollapsed: s.sidebarCollapsed,
      })
    );
    setDeleteConfirm('');
    setDeleteOpen(false);
    setBackupError('');
    setBackupNotice('');
    setSavedNotice(false);
  };

  const summaryName = savedProfile.name?.trim() || 'Not added';
  const summaryHours = formatHours(savedProfile.weeklyHours ?? 0);
  const summaryBranch = savedProfile.branch?.trim() || 'Not added';
  const summaryCollege = savedProfile.college?.trim() || 'Not added';
  const summaryGoal = savedProfile.goal?.trim() || 'Not added';
  const hasGithub = Boolean(savedProfile.github?.trim() && isValidHttpUrl(savedProfile.github));
  const hasLinkedin = Boolean(
    savedProfile.linkedin?.trim() && isValidHttpUrl(savedProfile.linkedin)
  );

  const importSummary = useMemo(() => {
    if (!importCandidate) return null;
    const d = importCandidate.data;
    const completed = Object.values(d.taskProgress || {}).filter(
      (x) => x?.status === 'Completed'
    ).length;
    return {
      profileName: d.profile?.name?.trim() || 'Not added',
      sessions: (d.sessions || []).length,
      tasksDone: completed,
      dsa: (d.dsaProblems || []).length,
      internships: (d.internships || []).length,
      customProjects: (d.customProjects || []).length,
    };
  }, [importCandidate]);

  return (
    <div className="pb-page" ref={pageRef}>
      <header className="pb-header">
        <h1 className="pb-title">{demoMode ? 'Profile' : 'Profile & Backup'}</h1>
        <p className="pb-subtitle">
          {demoMode
            ? 'In-memory demo profile and workspace summary (does not read or save browser storage).'
            : 'Manage your student details, weekly study target, and portable roadmap backups.'}
        </p>
      </header>

      <section className="pb-card pb-summary-card" aria-label="Profile overview">
        <div className="pb-summary-top">
          <div className="pb-identity">
            <div className="pb-avatar" aria-hidden={!savedProfile.photo}>
              {savedProfile.photo ? (
                <img src={savedProfile.photo} alt={summaryName} className="pb-avatar-img" />
              ) : (
                <span>{getInitials(savedProfile.name)}</span>
              )}
            </div>

            <div className="pb-identity-text">
              <div className="pb-name-row">
                <h2 className="pb-name">{summaryName}</h2>
                <span className="pb-target-pill">{summaryHours} hrs / week</span>
              </div>
              <div className="pb-meta-line">
                Branch: {summaryBranch} &nbsp;•&nbsp; College: {summaryCollege}
              </div>
              <div className="pb-meta-line">Goal: {summaryGoal}</div>
            </div>
          </div>

          <div className="pb-social-pills">
            {hasGithub ? (
              <a
                href={savedProfile.github.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="pb-social-pill is-linked"
                title={savedProfile.github.trim()}
              >
                <CodeInlineIcon />
                <span>GitHub: {formatLinkLabel(savedProfile.github)}</span>
              </a>
            ) : (
              <span className="pb-social-pill">
                <CodeInlineIcon />
                <span>GitHub: Not added</span>
              </span>
            )}

            {hasLinkedin ? (
              <a
                href={savedProfile.linkedin.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="pb-social-pill is-linked"
                title={savedProfile.linkedin.trim()}
              >
                <LinkIcon />
                <span>LinkedIn: {formatLinkLabel(savedProfile.linkedin)}</span>
              </a>
            ) : (
              <span className="pb-social-pill">
                <LinkIcon />
                <span>LinkedIn: Not added</span>
              </span>
            )}
          </div>
        </div>

        <div className="pb-stats-divider" />

        <div className="pb-stats-grid" aria-label="Roadmap summary stats">
          <div className="pb-stat-item">
            <span className="pb-stat-label">Streak</span>
            <strong className="pb-stat-val">
              {stats.streakDays} {stats.streakDays === 1 ? 'day' : 'days'}
            </strong>
          </div>
          <div className="pb-stat-item">
            <span className="pb-stat-label">Tasks done</span>
            <strong className="pb-stat-val">
              {stats.completedTasks} / {stats.totalTasks}
            </strong>
          </div>
          <div className="pb-stat-item">
            <span className="pb-stat-label">{demoMeta?.problemLabel || 'DSA solved'}</span>
            <strong className="pb-stat-val">{stats.dsaSolved}</strong>
          </div>
          <div className="pb-stat-item">
            <span className="pb-stat-label">Projects completed</span>
            <strong className="pb-stat-val">
              {stats.completedProjects} / {stats.totalProjects}
            </strong>
          </div>
          <div className="pb-stat-item">
            <span className="pb-stat-label">Study hours</span>
            <strong className="pb-stat-val">{formatHours(stats.totalHours)} hrs</strong>
          </div>
        </div>
      </section>

      <section className="pb-card" aria-label="Edit Profile">
        <div className="pb-section-head">
          <h2 className="pb-card-title">Edit Profile</h2>
          <p className="pb-card-sub">Leave any field blank if you prefer to fill it in later.</p>
        </div>

        <form onSubmit={handleSaveProfile} className="pb-form">
          <div className="form-row-2">
            <label className="field">
              <span>Name</span>
              <input
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="field">
              <span>College</span>
              <input
                type="text"
                placeholder="College or university"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
              />
            </label>
          </div>

          <div className="form-row-2">
            <label className="field">
              <span>Branch</span>
              <input
                type="text"
                placeholder={demoMode ? 'e.g. Sample Study Track' : 'e.g. B.Tech CSE (AI & ML)'}
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Weekly study hours</span>
              <input
                type="number"
                min="0"
                max="168"
                step="0.5"
                placeholder="0"
                value={weeklyHours}
                onChange={(e) => {
                  setWeeklyHours(e.target.value);
                  if (formError) setFormError('');
                }}
              />
            </label>
          </div>

          <label className="field">
            <span>Goal</span>
            <input
              type="text"
              placeholder="Target role or internship milestone"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="field">
              <span>GitHub link</span>
              <input
                type="text"
                inputMode="url"
                placeholder="https://github.com/username"
                value={github}
                onChange={(e) => {
                  setGithub(e.target.value);
                  if (formError) setFormError('');
                }}
              />
            </label>

            <label className="field">
              <span>LinkedIn link</span>
              <input
                type="text"
                inputMode="url"
                placeholder="https://linkedin.com/in/username"
                value={linkedin}
                onChange={(e) => {
                  setLinkedin(e.target.value);
                  if (formError) setFormError('');
                }}
              />
            </label>
          </div>

          <div className="field">
            <span>Profile photo</span>
            <div className="pb-photo-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => photoInputRef.current?.click()}
              >
                <UploadIcon />
                <span>Upload photo</span>
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                hidden
              />
              <span className="pb-photo-status">{photoLabel}</span>
              {photo && (
                <button type="button" className="link-btn" onClick={handleRemovePhoto}>
                  Remove
                </button>
              )}
            </div>
          </div>

          {formError && <div className="form-error">{formError}</div>}

          <div className="pb-form-foot">
            {savedNotice ? (
              <span className="pb-saved-msg" role="status">
                <CheckCircleIcon />
                <span>Changes saved</span>
              </span>
            ) : (
              <span />
            )}
            <button type="submit" className="btn btn-primary pb-save-btn">
              Save changes
            </button>
          </div>
        </form>
      </section>

      <section className="pb-card pb-row-card" aria-label="Data and Backup">
        <div className="pb-row-info">
          <h2 className="pb-card-title">Data &amp; Backup</h2>
          <p className="pb-card-sub">
            {demoMode
              ? 'Download a sample JSON snapshot or preview restoring a backup inside this demo session.'
              : 'Download a copy of your roadmap progress or restore from an earlier backup file.'}
          </p>
          <div className="pb-export-meta">
            Last export: {formatExportTime(state.lastExportAt)}
          </div>
          {backupError && <div className="form-error pb-inline-msg">{backupError}</div>}
          {backupNotice && (
            <div className="pb-saved-msg pb-inline-msg" role="status">
              <CheckCircleIcon />
              <span>{backupNotice}</span>
            </div>
          )}
        </div>

        <div className="pb-row-actions">
          <button type="button" className="btn btn-secondary pb-action-btn" onClick={triggerExport}>
            <DownloadIcon />
            <span>Export backup</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary pb-action-btn"
            onClick={() => importInputRef.current?.click()}
          >
            <UploadIcon />
            <span>Import backup</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            hidden
          />
        </div>
      </section>

      <div className="pb-danger-wrap">
        <section className="pb-card pb-danger-card" aria-label="Danger Zone">
          <div className="pb-row-info">
            <h2 className="pb-danger-title">Danger Zone</h2>
            <p className="pb-card-sub">
              {demoMode
                ? 'Clear the current in-memory demo profile, practice logs, problem sets, and applications.'
                : 'Permanently remove your profile, study logs, DSA progress, and internship tracker entries.'}
            </p>
          </div>

          <button
            type="button"
            className="btn pb-danger-btn"
            onClick={() => {
              setDeleteConfirm('');
              setDeleteOpen(true);
            }}
          >
            <TrashIcon />
            <span>Delete all data</span>
          </button>
        </section>
      </div>

      <Modal
        open={Boolean(importCandidate)}
        onClose={() => setImportCandidate(null)}
        title="Import Backup Preview"
        subtitle={importCandidate ? `File: ${importCandidate.fileName}` : ''}
      >
        {importSummary && (
          <div className="modal-form">
            <div className="pb-preview-grid">
              <div className="pb-preview-item">
                <span>Profile</span>
                <strong>{importSummary.profileName}</strong>
              </div>
              <div className="pb-preview-item">
                <span>Tasks done</span>
                <strong>{importSummary.tasksDone}</strong>
              </div>
              <div className="pb-preview-item">
                <span>Study sessions</span>
                <strong>{importSummary.sessions}</strong>
              </div>
              <div className="pb-preview-item">
                <span>{demoMeta?.problemLabel || 'DSA problems'}</span>
                <strong>{importSummary.dsa}</strong>
              </div>
              <div className="pb-preview-item">
                <span>Custom projects</span>
                <strong>{importSummary.customProjects}</strong>
              </div>
              <div className="pb-preview-item">
                <span>{demoMeta?.applicationsTitle || 'Internships'}</span>
                <strong>{importSummary.internships}</strong>
              </div>
            </div>

            <p className="pb-modal-warn">
              {demoMode ? (
                'Importing replaces only this in-memory demo state. Saved browser data is untouched.'
              ) : (
                <>
                  Importing replaces all current data in <code>ai_de_roadmap_v1</code>. You can
                  download your current data first to keep a safe copy.
                </>
              )}
            </p>

            <div className="modal-actions between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  triggerExport();
                  setDownloadedBeforeImport(true);
                }}
              >
                <DownloadIcon />
                <span>
                  {downloadedBeforeImport ? 'Current data downloaded' : 'Download current data first'}
                </span>
              </button>

              <div className="modal-actions-right">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setImportCandidate(null)}
                >
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={confirmImport}>
                  Replace data
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteConfirm('');
        }}
        title={demoMode ? 'Clear Demo Data' : 'Delete All RoadPulse Data'}
        subtitle={
          demoMode
            ? 'Clears only this in-memory demo workspace.'
            : 'This permanently clears localStorage key ai_de_roadmap_v1 and cannot be undone.'
        }
      >
        <form onSubmit={handleDeleteAll} className="modal-form">
          <p className="pb-modal-warn">
            {demoMode
              ? 'Type DELETE below to clear all in-memory demo entries back to empty.'
              : 'Type DELETE below to confirm removing your profile, study logs, DSA entries, custom projects, skills, reviews, and internships.'}
          </p>

          <label className="field">
            <span>Confirmation</span>
            <input
              type="text"
              placeholder="Type DELETE"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              autoFocus
            />
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setDeleteOpen(false);
                setDeleteConfirm('');
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn pb-danger-solid-btn"
              disabled={deleteConfirm !== 'DELETE'}
            >
              Delete all data
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
