import { useMemo, useRef } from 'react';
import { ExternalLinkIcon } from '../components/ui/Icons.jsx';
import {
  batchReveal,
  bindScrollElevation,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';

function statusSlug(status) {
  return (status || 'Not Started').toLowerCase().replace(/\s+/g, '-');
}

function formatMilestones(text) {
  return (text || '').replace(/\s*->\s*/g, ' → ');
}

function ProjectLink({ label, url }) {
  return (
    <span className="proj-link-item">
      <span className="proj-link-label">{label}:</span>{' '}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="proj-link-anchor"
        >
          <span>Open</span>
          <ExternalLinkIcon />
        </a>
      ) : (
        <span className="proj-link-empty">—</span>
      )}
    </span>
  );
}

export function ProjectsPage({ roadmap, state, onEditProject, onAddProject }) {
  const projects = roadmap.projects || [];
  const customProjects = state.customProjects || [];
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const scrollRef = useRef(null);

  const mergedProjects = useMemo(
    () => [
      ...customProjects.map((p) => ({
        ...p,
        isCustom: true,
        status: p.status || 'Not Started',
      })),
      ...projects.map((p) => {
        const saved = state.projectProgress?.[p.id] || {};
        return {
          ...p,
          status: saved.status || p.status || 'Not Started',
          actualDate: saved.actualDate ?? p.actualDate ?? '',
          githubUrl: saved.githubUrl ?? p.githubUrl ?? '',
          demoUrl: saved.demoUrl ?? p.demoUrl ?? '',
          docsUrl: saved.docsUrl ?? p.docsUrl ?? '',
          notes: saved.notes ?? p.notes ?? '',
        };
      }),
    ],
    [projects, customProjects, state.projectProgress]
  );

  const counts = useMemo(
    () => ({
      planned: mergedProjects.length,
      completed: mergedProjects.filter((p) => p.status === 'Completed').length,
      inProgress: mergedProjects.filter((p) => p.status === 'In Progress').length,
      notStarted: mergedProjects.filter((p) => p.status === 'Not Started').length,
    }),
    [mergedProjects]
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.proj-header, .proj-stat-box'), {
          y: 10,
          duration: 0.28,
          stagger: 0.04,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        bindScrollElevation(scrollRef.current, headerRef.current);
        batchReveal(q('.proj-card'), { scroller: scrollRef.current, stagger: 0.04 });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (max-height: 540px)', () => {
        batchReveal(q('.proj-card'), { scroller: null, stagger: 0.04 });
      });
    },
    [customProjects.length]
  );

  return (
    <div className="proj-page" ref={pageRef}>
      <header ref={headerRef} className="proj-header">
        <div>
          <div className="proj-kicker">PORTFOLIO TRACKER • COMPLETED REQUIRES GITHUB URL</div>
          <h1 className="proj-title">Projects</h1>
        </div>

        <div className="proj-header-right">
          <div className="proj-header-stats" aria-label="Project status summary">
            <div className="proj-stat-box">
              <span className="proj-stat-label">Planned</span>
              <strong className="proj-stat-val">{counts.planned}</strong>
            </div>
            <div className="proj-stat-box">
              <span className="proj-stat-label">Completed</span>
              <strong className="proj-stat-val is-mint">{counts.completed}</strong>
            </div>
            <div className="proj-stat-box">
              <span className="proj-stat-label">In Progress</span>
              <strong className="proj-stat-val is-amber">{counts.inProgress}</strong>
            </div>
            <div className="proj-stat-box">
              <span className="proj-stat-label">Not Started</span>
              <strong className="proj-stat-val">{counts.notStarted}</strong>
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={onAddProject}>
            + Add Project
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="proj-scroll-area">
        <div className="proj-list">
          {mergedProjects.map((p) => (
            <article key={p.id} className="proj-card" aria-label={p.name}>
              <div className="proj-card-top">
                <div className="proj-card-badges">
                  {(!p.isCustom || (p.track && p.track !== 'Personal')) && (
                    <span className="proj-track-pill">{p.track}</span>
                  )}
                  {p.isCustom && <span className="proj-custom-pill">Personal</span>}
                  <span className="proj-est-date">
                    {p.estDate ? `Est. ${p.estDate}` : 'Self-paced'}
                    {p.actualDate ? ` • Shipped ${p.actualDate}` : ''}
                  </span>
                </div>

                <div className="proj-card-actions">
                  <span className={`proj-status-pill status-${statusSlug(p.status)}`}>
                    {p.status}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEditProject(p)}
                  >
                    Edit
                  </button>
                </div>
              </div>

              <h2 className="proj-card-title">{p.name}</h2>
              {p.objective && <p className="proj-card-obj">{p.objective}</p>}

              <div className="proj-meta-grid">
                <div className="proj-meta-col">
                  <div className="proj-meta-label">Stack</div>
                  <div className="proj-meta-val">{p.stack || '—'}</div>
                </div>

                <div className="proj-meta-col">
                  <div className="proj-meta-label">Key Features</div>
                  <div className="proj-meta-val">{p.features || '—'}</div>
                </div>

                <div className="proj-meta-col">
                  <div className="proj-meta-label">Milestones</div>
                  <div className="proj-meta-val">{formatMilestones(p.milestones) || '—'}</div>
                </div>
              </div>

              <div className="proj-links-row">
                <ProjectLink label="GitHub" url={p.githubUrl} />
                <ProjectLink label="Demo" url={p.demoUrl} />
                <ProjectLink label="Docs" url={p.docsUrl} />
              </div>

              {p.notes && <div className="proj-card-notes">Note: {p.notes}</div>}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
