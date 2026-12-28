import { useMemo, useRef, useState } from 'react';
import { ExternalLinkIcon, SearchIcon } from '../components/ui/Icons.jsx';
import { Select } from '../components/ui/Select.jsx';
import {
  batchReveal,
  bindScrollElevation,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';

const CATEGORY_ORDER = [
  'Core Foundations',
  'Applied AI & Agents',
  'Data Engineering',
  'Hybrid Capstone (AI+DE)',
  'DSA (Parallel)',
  'Portfolio & Interviews',
  'Other',
];

function inferCategory(r) {
  if (r.category) return r.category;
  const t = r.topic.toLowerCase();
  if (t.includes('dsa')) return 'DSA (Parallel)';
  if (t.includes('interview') || t.includes('resume')) return 'Portfolio & Interviews';
  if (
    t.includes('ai') ||
    t.includes('llm') ||
    t.includes('rag') ||
    t.includes('mcp')
  ) {
    return 'Applied AI & Agents';
  }
  if (
    t.includes('data engineering') ||
    t.includes('airflow') ||
    t.includes('docker') ||
    t.includes('dbt')
  ) {
    return 'Data Engineering';
  }
  return 'Core Foundations';
}

export function ResourcesPage({ roadmap, state, setState, onAddResource, onEditResource }) {
  const baseResources = useMemo(
    () => (roadmap.resources || []).map((r) => ({ ...r, category: inferCategory(r), isCustom: false })),
    [roadmap.resources]
  );
  const customResources = useMemo(
    () => (state.customResources || []).map((r) => ({ ...r, category: inferCategory(r), isCustom: true })),
    [state.customResources]
  );

  const allResources = useMemo(
    () => [...customResources, ...baseResources],
    [customResources, baseResources]
  );

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const pageRef = useRef(null);
  const toolbarRef = useRef(null);
  const scrollRef = useRef(null);

  const counts = useMemo(() => {
    const primary = allResources.filter((r) => r.tier === 'Primary').length;
    const supplementary = allResources.filter((r) => r.tier === 'Supplementary').length;
    const personal = allResources.filter((r) => r.isCustom).length;
    return { all: allResources.length, primary, supplementary, personal };
  }, [allResources]);

  const baseCategories = useMemo(
    () => (roadmap.demoMeta ? roadmap.dropdowns?.tracks || CATEGORY_ORDER : CATEGORY_ORDER),
    [roadmap.demoMeta, roadmap.dropdowns]
  );

  const categories = useMemo(() => {
    const present = new Set(allResources.map((r) => r.category));
    return [
      'All Categories',
      ...baseCategories.filter((c) => present.has(c)),
      ...[...present].filter((c) => !baseCategories.includes(c)),
    ];
  }, [allResources, baseCategories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allResources.filter((r) => {
      if (categoryFilter !== 'All Categories' && r.category !== categoryFilter) return false;
      if (tierFilter === 'Personal' && !r.isCustom) return false;
      if (
        (tierFilter === 'Primary' || tierFilter === 'Supplementary') &&
        r.tier !== tierFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.topic.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        (r.notes || '').toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [allResources, search, tierFilter, categoryFilter]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const r of filtered) {
      const list = map.get(r.category) || [];
      list.push(r);
      map.set(r.category, list);
    }
    return CATEGORY_ORDER.filter((c) => map.has(c)).map((c) => ({
      category: c,
      items: map.get(c),
    }));
  }, [filtered]);

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.res-header, .res-toolbar'), { y: 10, duration: 0.28, stagger: 0.05 });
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
      const cards = q('.res-card');
      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        batchReveal(cards, { scroller: scrollRef.current, stagger: 0.03 });
      });
      mm.add('(prefers-reduced-motion: no-preference) and (max-height: 540px)', () => {
        batchReveal(cards, { scroller: null, stagger: 0.03 });
      });
    },
    [tierFilter, categoryFilter, search, customResources.length]
  );

  const handleOpenAttachment = async (r) => {
    if (!r.fileDataUrl) return;
    try {
      const res = await fetch(r.fileDataUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      const a = document.createElement('a');
      a.href = r.fileDataUrl;
      a.download = r.fileName || 'resource';
      a.click();
    }
  };

  const handleDeleteCustom = (r) => {
    if (!confirm(`Delete custom resource "${r.name}"?`)) return;
    setState((s) => ({
      ...s,
      customResources: (s.customResources || []).filter((x) => x.id !== r.id),
    }));
  };

  return (
    <div className="res-page" ref={pageRef}>
      <header className="res-header">
        <div>
          <div className="res-kicker">
            {roadmap.demoMeta ? 'SAMPLE RESOURCE LIBRARY • ORGANIZED BY STAGE' : 'CURATED FREE LIBRARY • ONE PRIMARY PER TOPIC'}
          </div>
          <h1 className="res-title">Resources</h1>
        </div>
        <div className="res-header-right">
          <span className="res-count">{filtered.length} resources</span>
          <button type="button" className="btn btn-primary btn-lg" onClick={onAddResource}>
            + Add Resource
          </button>
        </div>
      </header>

      <div ref={toolbarRef} className="res-toolbar">
        <div className="res-search-box">
          <SearchIcon />
          <input
            type="search"
            className="rm-search-input"
            placeholder="Search by topic, resource name, or notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search resources"
          />
        </div>

        <Select
          className="is-compact"
          ariaLabel="Filter by category"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={categories}
        />

        <div className="res-tier-group" role="group" aria-label="Filter by resource tier">
          <button
            type="button"
            className={`res-tier-btn ${tierFilter === 'All' ? 'is-active' : ''}`}
            onClick={() => setTierFilter('All')}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            className={`res-tier-btn ${tierFilter === 'Primary' ? 'is-active' : ''}`}
            onClick={() => setTierFilter('Primary')}
          >
            Primary ({counts.primary})
          </button>
          <button
            type="button"
            className={`res-tier-btn ${tierFilter === 'Supplementary' ? 'is-active' : ''}`}
            onClick={() => setTierFilter('Supplementary')}
          >
            Supplementary ({counts.supplementary})
          </button>
          {counts.personal > 0 && (
            <button
              type="button"
              className={`res-tier-btn ${tierFilter === 'Personal' ? 'is-active' : ''}`}
              onClick={() => setTierFilter('Personal')}
            >
              Added ({counts.personal})
            </button>
          )}
        </div>
      </div>

      <div className="res-scroll-area" ref={scrollRef}>
        {grouped.length === 0 ? (
          <div className="empty-card">No resources match your search.</div>
        ) : (
          <div className="res-sections">
          {grouped.map((group) => (
            <section key={group.category} className="res-section" aria-label={group.category}>
              <div className="res-section-head">
                <h2 className="res-section-title">{group.category}</h2>
                <span className="count-pill">{group.items.length}</span>
              </div>

              <div className="res-grid">
                {group.items.map((r) => {
                  const isPrimary = r.tier === 'Primary';
                  return (
                    <article key={r.id} className="res-card">
                      <div className="res-card-body">
                        <div className="res-card-top">
                          <span className="res-card-topic">
                            {r.topic} • {r.type}
                          </span>
                          <div className="res-badges">
                            {r.isCustom && <span className="res-custom-badge">Added</span>}
                            <span className={`res-tier-badge ${isPrimary ? 'is-primary' : ''}`}>
                              {r.tier}
                            </span>
                          </div>
                        </div>

                        <h3 className="res-card-title">{r.name}</h3>
                        {r.notes && <p className="res-card-notes">{r.notes}</p>}
                        {r.fileName && (
                          <span className="res-file-chip">PDF / File: {r.fileName}</span>
                        )}
                      </div>

                      <div className="res-card-foot">
                        <span className="res-card-meta">
                          {r.cost} • {r.priority} Priority
                        </span>

                        <div className="res-card-actions">
                          {r.isCustom && (
                            <>
                              <button
                                type="button"
                                className="btn-xs"
                                onClick={() => onEditResource(r)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn-xs is-danger"
                                onClick={() => handleDeleteCustom(r)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                          {r.fileDataUrl ? (
                            <button
                              type="button"
                              className="res-open-btn"
                              onClick={() => handleOpenAttachment(r)}
                            >
                              <span>Open File</span>
                              <ExternalLinkIcon />
                            </button>
                          ) : (
                            <a
                              href={r.url}
                              target="_blank"
                              rel="noreferrer"
                              className="res-open-btn"
                            >
                              <span>Open</span>
                              <ExternalLinkIcon />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
          </div>
        )}
      </div>
    </div>
  );
}
