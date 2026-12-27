import { useMemo, useRef, useState } from 'react';
import { ExternalLinkIcon } from '../components/ui/Icons.jsx';
import { Select } from '../components/ui/Select.jsx';
import {
  batchReveal,
  bindScrollElevation,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';

function isUrl(val) {
  return typeof val === 'string' && /^https?:\/\//i.test(val.trim());
}

export function SkillsPage({ roadmap, state, onEditSkill }) {
  const baseSkills = roadmap.skills || [];
  const statusOptions = roadmap.dropdowns?.skillStatus || [
    'Not Started',
    'Learning',
    'Practicing',
    'Project-Verified',
    'Needs Revision',
  ];

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  const pageRef = useRef(null);
  const toolbarRef = useRef(null);
  const scrollRef = useRef(null);

  const mergedSkills = useMemo(
    () =>
      baseSkills.map((s) => {
        const saved = state.skillProgress?.[s.id] || {};
        return {
          ...s,
          currentLevel: saved.currentLevel || s.currentLevel || 'None',
          status: saved.status || s.status || 'Not Started',
          evidence: saved.evidence ?? s.evidence ?? '',
          lastReviewed: saved.lastReviewed ?? s.lastReviewed ?? '',
          notes: saved.notes ?? s.notes ?? '',
        };
      }),
    [baseSkills, state.skillProgress]
  );

  const categories = useMemo(() => {
    const seen = new Set();
    const list = ['All Categories'];
    for (const s of mergedSkills) {
      if (s.category && !seen.has(s.category)) {
        seen.add(s.category);
        list.push(s.category);
      }
    }
    return list;
  }, [mergedSkills]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedSkills.filter((s) => {
      if (categoryFilter !== 'All Categories' && s.category !== categoryFilter) return false;
      if (statusFilter !== 'All Statuses' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.skill.toLowerCase().includes(q) ||
        s.resource.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.evidence || '').toLowerCase().includes(q)
      );
    });
  }, [mergedSkills, search, categoryFilter, statusFilter]);

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.sk-header, .sk-toolbar'), {
          y: 10,
          duration: 0.28,
          stagger: 0.04,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        bindScrollElevation(scrollRef.current, toolbarRef.current);
      });
    },
    []
  );

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      const rows = q('.sk-row');
      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        batchReveal(rows, { scroller: scrollRef.current, batchMax: 12, stagger: 0.02 });
      });
      mm.add('(prefers-reduced-motion: no-preference) and (max-height: 540px)', () => {
        batchReveal(rows, { scroller: null, batchMax: 12, stagger: 0.02 });
      });
    },
    [search, categoryFilter, statusFilter]
  );

  return (
    <div className="sk-page" ref={pageRef}>
      <header className="sk-header">
        <div>
          <div className="sk-kicker">EVIDENCE-BASED MATRIX • {baseSkills.length} CORE SKILLS</div>
          <h1 className="sk-title">Skills Tracker</h1>
        </div>
        <span className="sk-count">{filtered.length} skills</span>
      </header>

      <div ref={toolbarRef} className="sk-toolbar">
        <div className="sk-search-box">
          <input
            type="search"
            className="rm-search-input"
            placeholder="Search skill or resource..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search skill or resource"
          />
        </div>

        <Select
          ariaLabel="Filter by category"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={categories}
        />

        <Select
          ariaLabel="Filter by status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={['All Statuses', ...statusOptions]}
        />
      </div>

      <section className="sk-panel" aria-label="Skills matrix">
        <div className="sk-table-head" aria-hidden="true">
          <span>SKILL</span>
          <span>CATEGORY</span>
          <span>CURRENT → TARGET</span>
          <span>RESOURCE</span>
          <span>EVIDENCE</span>
          <span>REVIEW DATE</span>
          <span className="text-right">ACTION</span>
        </div>

        <div ref={scrollRef} className="sk-table-body">
          {filtered.length === 0 ? (
            <div className="sk-empty">No skills match your current search or filter.</div>
          ) : (
            filtered.map((s) => (
              <div key={s.id} className="sk-row">
                <div className="sk-col-skill">{s.skill}</div>
                <div className="sk-col-cat">{s.category}</div>
                <div className="sk-col-level">
                  {s.currentLevel} → {s.targetLevel}
                </div>
                <div className="sk-col-res">{s.resource}</div>
                <div className="sk-col-ev">
                  {isUrl(s.evidence) ? (
                    <a
                      href={s.evidence}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sk-ev-link"
                    >
                      <span>Link</span>
                      <ExternalLinkIcon />
                    </a>
                  ) : s.evidence ? (
                    <span className="sk-ev-text" title={s.evidence}>
                      {s.evidence}
                    </span>
                  ) : (
                    <span className="sk-muted">—</span>
                  )}
                </div>
                <div className="sk-col-date">{s.lastReviewed || '—'}</div>
                <div className="sk-col-action">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEditSkill(s)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
