import { useMemo, useRef } from 'react';
import { DatePicker } from '../components/ui/DatePicker.jsx';
import { Select } from '../components/ui/Select.jsx';
import {
  batchReveal,
  bindScrollElevation,
  staggerEnter,
  useGsapScope,
  withMotion,
} from '../lib/motion.js';

const RATING_OPTIONS = [
  { value: '', label: '—' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
];

export function CareerPage({ roadmap, state, setState }) {
  const { demoMeta } = roadmap;
  const careerData = roadmap.career || { exploration: [], criteria: [] };
  const explorationItems = careerData.exploration || [];
  const criteriaItems = careerData.criteria || [];
  const statusOptions = roadmap.dropdowns?.taskStatus || [
    'Not Started',
    'In Progress',
    'Completed',
    'Blocked',
  ];
  const directionOptions = roadmap.dropdowns?.careerDirection || [
    'Undecided / Pending',
    'Balanced Hybrid (AI + DE Capstone)',
    'AI-Leaning Hybrid Capstone',
    'DE-Leaning Hybrid Capstone',
  ];

  const careerState = state.career || {};
  const expMap = careerState.exploration || {};
  const critMap = careerState.criteria || {};
  const capstoneDirection = careerState.capstoneDirection || 'Undecided / Pending';
  const decisionDate = careerState.decisionDate || '';
  const rationale = careerState.rationale || '';

  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const scrollRef = useRef(null);

  const { aiTotal, deTotal } = useMemo(() => {
    let ai = 0;
    let de = 0;
    for (const c of criteriaItems) {
      const row = critMap[c.id] || {};
      ai += Number(row.ai) || 0;
      de += Number(row.de) || 0;
    }
    return { aiTotal: ai, deTotal: de };
  }, [criteriaItems, critMap]);

  const updateExp = (id, patch) => {
    setState((s) => {
      const prev = s.career || {};
      const prevExp = prev.exploration || {};
      return {
        ...s,
        career: {
          ...prev,
          exploration: {
            ...prevExp,
            [id]: { ...(prevExp[id] || {}), ...patch },
          },
        },
      };
    });
  };

  const updateCrit = (id, patch) => {
    setState((s) => {
      const prev = s.career || {};
      const prevCrit = prev.criteria || {};
      return {
        ...s,
        career: {
          ...prev,
          criteria: {
            ...prevCrit,
            [id]: { ...(prevCrit[id] || {}), ...patch },
          },
        },
      };
    });
  };

  const updateDecision = (patch) => {
    setState((s) => ({
      ...s,
      career: {
        ...(s.career || {}),
        ...patch,
      },
    }));
  };

  useGsapScope(
    pageRef,
    ({ q, mm }) => {
      withMotion(mm, () => {
        staggerEnter(q('.car-header, .car-emphasis-badge'), {
          y: 10,
          duration: 0.28,
          stagger: 0.04,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
        bindScrollElevation(scrollRef.current, headerRef.current);
        batchReveal(q('.car-panel, .car-exp-row'), {
          scroller: scrollRef.current,
          stagger: 0.035,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference) and (max-height: 540px)', () => {
        batchReveal(q('.car-panel, .car-exp-row'), { scroller: null, stagger: 0.035 });
      });
    },
    []
  );

  const isUndecided = capstoneDirection === 'Undecided / Pending';

  return (
    <div className="car-page" ref={pageRef}>
      <header ref={headerRef} className="car-header">
        <div>
          <div className="car-kicker">
            {demoMeta ? 'TRACK COMPARISON • HANDS-ON CHECKPOINT' : 'MARCH CHECKPOINT • AI VS DATA ENGINEERING'}
          </div>
          <h1 className="car-title">{demoMeta?.trackExplorerTitle || 'Career Exploration'}</h1>
        </div>

        <div className="car-emphasis-badge">
          <span className="car-emphasis-label">
            {demoMeta?.directionLabel || 'Capstone Emphasis'}
          </span>
          <strong className={`car-emphasis-val ${isUndecided ? 'is-amber' : 'is-mint'}`}>
            {capstoneDirection}
          </strong>
        </div>
      </header>

      <div ref={scrollRef} className="car-scroll-area">
        <section className="car-panel" aria-label="Part 1: Hands-On Exploration">
          <h2 className="car-panel-title">
            {demoMeta ? 'Part 1: Hands-On Track Exploration (1–5 Ratings)' : 'Part 1: March Hands-On Exploration (1–5 Ratings)'}
          </h2>

          <div className="car-exp-list">
            {explorationItems.map((item) => {
              const row = expMap[item.id] || {};
              const status = row.status || 'Not Started';
              const interest = row.interest || '';
              const confidence = row.confidence || '';
              const difficulty = row.difficulty || '';

              return (
                <div key={item.id} className="car-exp-row">
                  <div className="car-exp-info">
                    <div className="car-exp-meta">
                      {item.track} • {item.miniProject}
                    </div>
                    <div className="car-exp-skill">{item.skill}</div>
                    <div className="car-exp-task">{item.task}</div>
                  </div>

                  <div className="car-exp-controls">
                    <div className="car-exp-status">
                      <Select
                        className="is-compact"
                        ariaLabel={`${item.skill} completion status`}
                        value={status}
                        onChange={(v) => updateExp(item.id, { status: v })}
                        options={statusOptions}
                      />
                    </div>

                    <div className="car-rating-group">
                      <span className="car-rating-label">Interest</span>
                      <Select
                        className="is-compact car-rating-select"
                        ariaLabel={`${item.skill} interest rating`}
                        value={interest}
                        onChange={(v) => updateExp(item.id, { interest: v })}
                        options={RATING_OPTIONS}
                      />
                    </div>

                    <div className="car-rating-group">
                      <span className="car-rating-label">Confidence</span>
                      <Select
                        className="is-compact car-rating-select"
                        ariaLabel={`${item.skill} confidence rating`}
                        value={confidence}
                        onChange={(v) => updateExp(item.id, { confidence: v })}
                        options={RATING_OPTIONS}
                      />
                    </div>

                    <div className="car-rating-group">
                      <span className="car-rating-label">Difficulty</span>
                      <Select
                        className="is-compact car-rating-select"
                        ariaLabel={`${item.skill} difficulty rating`}
                        value={difficulty}
                        onChange={(v) => updateExp(item.id, { difficulty: v })}
                        options={RATING_OPTIONS}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="car-panel" aria-label="Part 2: Decision Comparison">
          <div className="car-part2-head">
            <h2 className="car-panel-title">
              {demoMeta ? 'Part 2: Side-by-Side Track Comparison' : 'Part 2: End-of-March Decision Comparison'}
            </h2>
            <div className="car-totals">
              <span>
                {demoMeta ? 'Track A Total: ' : 'AI Total: '}
                <strong className="is-mint">{aiTotal}</strong> / {criteriaItems.length * 5}
              </span>
              <span>
                {demoMeta ? 'Track B Total: ' : 'DE Total: '}
                <strong className="is-amber">{deTotal}</strong> / {criteriaItems.length * 5}
              </span>
            </div>
          </div>

          <div className="car-crit-table">
            <div className="car-crit-head" aria-hidden="true">
              <span>EVALUATION CRITERION</span>
              <span>{demoMeta ? 'TRACK A (1–5)' : 'APPLIED AI (1–5)'}</span>
              <span>{demoMeta ? 'TRACK B (1–5)' : 'DATA ENG (1–5)'}</span>
              <span>EVIDENCE &amp; OBSERVATIONS</span>
            </div>

            <div className="car-crit-body">
              {criteriaItems.map((c) => {
                const row = critMap[c.id] || {};
                return (
                  <div key={c.id} className="car-crit-row">
                    <div className="car-crit-label">{c.label}</div>

                    <div className="car-crit-select">
                      <span className="car-mobile-col-label">Applied AI (1–5)</span>
                      <Select
                        className="is-compact"
                        ariaLabel={`${c.label} Applied AI score`}
                        value={row.ai || ''}
                        onChange={(v) => updateCrit(c.id, { ai: v })}
                        options={RATING_OPTIONS}
                      />
                    </div>

                    <div className="car-crit-select">
                      <span className="car-mobile-col-label">Data Eng (1–5)</span>
                      <Select
                        className="is-compact"
                        ariaLabel={`${c.label} Data Engineering score`}
                        value={row.de || ''}
                        onChange={(v) => updateCrit(c.id, { de: v })}
                        options={RATING_OPTIONS}
                      />
                    </div>

                    <div className="car-crit-evidence">
                      <input
                        type="text"
                        aria-label={`${c.label} evidence`}
                        placeholder="Evidence..."
                        value={row.evidence || ''}
                        onChange={(e) => updateCrit(c.id, { evidence: e.target.value })}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="car-decision-row">
            <div className="field">
              <span>{demoMeta?.directionLabel || 'April Capstone Emphasis'}</span>
              <Select
                ariaLabel="April Capstone Emphasis"
                value={capstoneDirection}
                onChange={(v) => updateDecision({ capstoneDirection: v })}
                options={directionOptions}
              />
            </div>

            <div className="field">
              <span>Decision Date</span>
              <DatePicker
                ariaLabel="Decision Date"
                value={decisionDate}
                onChange={(val) => updateDecision({ decisionDate: val })}
              />
            </div>

            <label className="field">
              <span>Written Decision Rationale</span>
              <input
                type="text"
                placeholder={
                  demoMeta
                    ? 'Why I chose this direction based on hands-on notes...'
                    : 'Why I chose this emphasis based on March evidence...'
                }
                value={rationale}
                onChange={(e) => updateDecision({ rationale: e.target.value })}
              />
            </label>
          </div>
        </section>
      </div>
    </div>
  );
}
