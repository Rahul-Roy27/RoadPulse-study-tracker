import { useMemo, useRef, useState } from 'react';
import { ExternalLinkIcon, NavIcon, SearchIcon } from '../components/ui/Icons.jsx';
import { Select } from '../components/ui/Select.jsx';
import {
  batchReveal,
  bindScrollElevation,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';

const BOARD_COLUMNS = [
  { id: 'target', label: 'TARGET', statuses: ['To Research', 'Interested', 'Preparing'] },
  { id: 'applied', label: 'APPLIED', statuses: ['Applied'] },
  { id: 'followup', label: 'FOLLOW-UP', statuses: ['Assessment', 'No Response'] },
  { id: 'interview', label: 'INTERVIEW', statuses: ['Interview'] },
  { id: 'closed', label: 'OFFER / CLOSED', statuses: ['Offer', 'Rejected'] },
];

const APPLIED_STATUSES = new Set([
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'No Response',
]);

function formatStipend(val) {
  const num = Number(val);
  if (!num || num <= 0) return '—';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function InternshipsPage({
  roadmap,
  state,
  setState,
  onAddApplication,
  onEditApplication,
}) {
  const applications = state.internships || [];
  const { demoMeta } = roadmap;
  const statuses = roadmap.dropdowns?.internshipStatus || [];
  const workModes = roadmap.dropdowns?.workMode || [];

  const [viewMode, setViewMode] = useState('board');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [modeFilter, setModeFilter] = useState('All Modes');

  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const scrollRef = useRef(null);

  const stats = useMemo(() => {
    const stipends = applications
      .map((a) => Number(a.stipend))
      .filter((n) => !Number.isNaN(n) && n > 0);
    const avgStipend = stipends.length
      ? Math.round(stipends.reduce((sum, n) => sum + n, 0) / stipends.length)
      : 0;

    return {
      tracked: applications.length,
      applied: applications.filter((a) => APPLIED_STATUSES.has(a.status)).length,
      interviews: applications.filter((a) => a.status === 'Interview').length,
      offers: applications.filter((a) => a.status === 'Offer').length,
      rejections: applications.filter((a) => a.status === 'Rejected').length,
      avgStipend,
    };
  }, [applications]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== 'All Statuses' && a.status !== statusFilter) return false;
      if (modeFilter !== 'All Modes' && a.workMode !== modeFilter) return false;
      if (!q) return true;
      return (
        a.company.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q) ||
        (a.location || '').toLowerCase().includes(q) ||
        (a.requiredSkills || '').toLowerCase().includes(q)
      );
    });
  }, [applications, search, statusFilter, modeFilter]);

  const updateStatus = (id, nextStatus) => {
    setState((s) => ({
      ...s,
      internships: (s.internships || []).map((a) =>
        a.id === id ? { ...a, status: nextStatus } : a
      ),
    }));
  };

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.int-header, .int-stat-card'), {
          y: 10,
          duration: 0.28,
          stagger: 0.035,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        bindScrollElevation(scrollRef.current, headerRef.current);
      });
    },
    []
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      const targets = q('.int-col, .int-app-card, .int-empty-card, .int-table-row');
      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        batchReveal(targets, { scroller: scrollRef.current, stagger: 0.03 });
      });
      mm.add('(prefers-reduced-motion: no-preference) and (max-height: 540px)', () => {
        batchReveal(targets, { scroller: null, stagger: 0.03 });
      });
    },
    [viewMode, filtered.length]
  );

  return (
    <div className="int-page" ref={pageRef}>
      <header ref={headerRef} className="int-header">
        <div>
          <div className="int-kicker">
            {demoMeta
              ? 'APPLICATION PIPELINE • IN-MEMORY DEMO'
              : 'TARGET: PAID ₹15,000+/MO BY MAY 31, 2027 • ZERO FAKE COMPANIES'}
          </div>
          <h1 className="int-title">{demoMeta?.applicationsTitle || 'Internships'}</h1>
        </div>

        <div className="int-header-actions">
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'board' ? 'is-active' : ''}`}
              onClick={() => setViewMode('board')}
            >
              Board
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'is-active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>

          <button type="button" className="btn btn-primary btn-lg" onClick={onAddApplication}>
            + Add Application
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="int-scroll-area">
        <section className="int-stats-grid" aria-label="Internship pipeline metrics">
          <div className="int-stat-card">
            <span className="int-stat-label">Tracked</span>
            <strong className="int-stat-val">{stats.tracked}</strong>
          </div>
          <div className="int-stat-card">
            <span className="int-stat-label">Applied</span>
            <strong className="int-stat-val is-mint">{stats.applied}</strong>
          </div>
          <div className="int-stat-card">
            <span className="int-stat-label">Interviews</span>
            <strong className="int-stat-val is-amber">{stats.interviews}</strong>
          </div>
          <div className="int-stat-card">
            <span className="int-stat-label">Offers</span>
            <strong className="int-stat-val is-mint">{stats.offers}</strong>
          </div>
          <div className="int-stat-card">
            <span className="int-stat-label">Rejections</span>
            <strong className="int-stat-val">{stats.rejections}</strong>
          </div>
          <div className="int-stat-card">
            <span className="int-stat-label">{demoMeta ? 'Avg Listed' : 'Avg Stipend'}</span>
            <strong className="int-stat-val">
              {demoMeta
                ? stats.avgStipend > 0
                  ? stats.avgStipend.toLocaleString()
                  : '—'
                : `₹${stats.avgStipend.toLocaleString('en-IN')}`}
            </strong>
          </div>
        </section>

        {viewMode === 'board' ? (
          <>
            <div className="int-board-grid">
              {BOARD_COLUMNS.map((col) => {
                const colItems = applications.filter((a) => col.statuses.includes(a.status));
                return (
                  <section key={col.id} className="int-col" aria-label={col.label}>
                    <div className="int-col-head">
                      <span className="int-col-label">{col.label}</span>
                      <span className="int-col-count">{colItems.length}</span>
                    </div>

                    {colItems.length > 0 && (
                      <div className="int-col-list">
                        {colItems.map((app) => (
                          <div key={app.id} className="int-app-card">
                            <div className="int-app-top">
                              <strong className="int-app-company">{app.company}</strong>
                              {app.jobLink && (
                                <a
                                  href={app.jobLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="int-app-link"
                                  title="Open job posting"
                                >
                                  <ExternalLinkIcon />
                                </a>
                              )}
                            </div>

                            <div className="int-app-role">{app.role}</div>

                            <div className="int-app-meta">
                              <span>{app.workMode}</span>
                              {app.stipend ? (
                                <span>• {formatStipend(app.stipend)}/mo</span>
                              ) : null}
                            </div>

                            <div className="int-app-foot">
                              <Select
                                className="is-compact"
                                ariaLabel={`${app.company} status`}
                                value={app.status}
                                onChange={(v) => updateStatus(app.id, v)}
                                options={statuses}
                              />
                              <button
                                type="button"
                                className="btn btn-secondary btn-xs"
                                onClick={() => onEditApplication(app)}
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {applications.length === 0 && (
              <div className="int-empty-card">
                <span className="int-empty-icon">
                  <NavIcon name="Internships" />
                </span>
                <h2 className="int-empty-title">No applications logged yet</h2>
                <p className="int-empty-desc">
                  {demoMeta
                    ? 'Add sample roles to test the Kanban pipeline and filterable table views.'
                    : 'Zero fake companies pre-filled. Add real AI Engineering or Data Engineering target roles as you apply.'}
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={onAddApplication}
                >
                  + Add First Application
                </button>
              </div>
            )}
          </>
        ) : (
          <section className="int-table-panel" aria-label="Internship applications table">
            <div className="int-table-filters">
              <div className="dsa-search-box">
                <SearchIcon />
                <input
                  type="search"
                  className="rm-search-input"
                  placeholder="Search company, role, location, or skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search internship applications"
                />
              </div>

              <Select
                className="is-compact"
                ariaLabel="Filter by status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={['All Statuses', ...statuses]}
              />

              <Select
                className="is-compact"
                ariaLabel="Filter by work mode"
                value={modeFilter}
                onChange={setModeFilter}
                options={['All Modes', ...workModes]}
              />
            </div>

            {filtered.length === 0 ? (
              <div className="int-empty-card">
                <span className="int-empty-icon">
                  <NavIcon name="Internships" />
                </span>
                <h2 className="int-empty-title">
                  {applications.length === 0
                    ? 'No internship applications logged yet'
                    : 'No matching internship applications'}
                </h2>
                <p className="int-empty-desc">
                  {applications.length === 0
                    ? 'Zero fake companies pre-filled. Add real AI Engineering or Data Engineering target roles as you apply.'
                    : 'Try clearing the search query or status/mode filters.'}
                </p>
                {applications.length === 0 && (
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={onAddApplication}
                  >
                    + Add First Application
                  </button>
                )}
              </div>
            ) : (
              <div className="int-table-wrap">
                <div className="int-table-head" aria-hidden="true">
                  <span>COMPANY</span>
                  <span>ROLE</span>
                  <span>MODE</span>
                  <span>STIPEND</span>
                  <span>APPLIED</span>
                  <span>STATUS</span>
                  <span>FOLLOW-UP</span>
                  <span className="text-right">ACTION</span>
                </div>

                <div className="int-table-body">
                  {filtered.map((app) => (
                    <div key={app.id} className="int-table-row">
                      <div className="int-t-company">
                        <strong>{app.company}</strong>
                        {app.location && <span className="int-t-sub">{app.location}</span>}
                      </div>

                      <div className="int-t-role">
                        <span>{app.role}</span>
                        {app.jobLink && (
                          <a
                            href={app.jobLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="int-app-link"
                          >
                            <ExternalLinkIcon />
                          </a>
                        )}
                      </div>

                      <div className="int-t-meta">{app.workMode}</div>
                      <div className="int-t-num">{formatStipend(app.stipend)}</div>
                      <div className="int-t-date">{app.applicationDate || '—'}</div>

                      <div>
                        <Select
                          className="is-compact"
                          ariaLabel={`${app.company} status`}
                          value={app.status}
                          onChange={(v) => updateStatus(app.id, v)}
                          options={statuses}
                        />
                      </div>

                      <div className="int-t-date">{app.followUpDate || '—'}</div>

                      <div className="int-t-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onEditApplication(app)}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
