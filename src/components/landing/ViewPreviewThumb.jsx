export function ViewPreviewThumb({ id }) {
  switch (id) {
    case 'Today':
      return (
        <div className="vpt-frame vpt-today" aria-hidden="true">
          <div className="vpt-sidebar">
            <span className="vpt-sb-brand" />
            <span className="vpt-sb-line is-active" />
            <span className="vpt-sb-line" />
            <span className="vpt-sb-line" />
            <span className="vpt-sb-line is-short" />
          </div>
          <div className="vpt-main">
            <div className="vpt-head-bar">
              <span className="vpt-bar is-title" />
              <span className="vpt-pill is-mint" />
            </div>
            <div className="vpt-today-split">
              <div className="vpt-queue">
                <div className="vpt-row is-active">
                  <span className="vpt-chk is-mint" />
                  <span className="vpt-line is-long" />
                </div>
                <div className="vpt-row">
                  <span className="vpt-chk is-done" />
                  <span className="vpt-line is-med" />
                </div>
                <div className="vpt-row">
                  <span className="vpt-chk" />
                  <span className="vpt-line is-short" />
                </div>
              </div>
              <div className="vpt-timer-box">
                <span className="vpt-ring" />
                <span className="vpt-timer-pill" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'Roadmap':
      return (
        <div className="vpt-frame vpt-roadmap" aria-hidden="true">
          <div className="vpt-stage-lanes">
            <div className="vpt-lane is-active">
              <span className="vpt-bar is-med" />
              <div className="vpt-lane-segs">
                <span className="is-mint" />
                <span />
                <span className="is-amber" />
              </div>
            </div>
            <div className="vpt-lane">
              <span className="vpt-bar is-short" />
              <div className="vpt-lane-segs">
                <span />
                <span />
                <span className="is-amber" />
              </div>
            </div>
            <div className="vpt-lane">
              <span className="vpt-bar is-med" />
              <div className="vpt-lane-segs">
                <span />
                <span />
                <span className="is-amber" />
              </div>
            </div>
            <div className="vpt-lane">
              <span className="vpt-bar is-short" />
              <div className="vpt-lane-segs">
                <span />
                <span />
                <span className="is-amber" />
              </div>
            </div>
          </div>
          <div className="vpt-rm-rows">
            <div className="vpt-row">
              <span className="vpt-dot is-mint" />
              <span className="vpt-line is-long" />
              <span className="vpt-pill" />
            </div>
            <div className="vpt-row">
              <span className="vpt-dot is-amber" />
              <span className="vpt-line is-med" />
              <span className="vpt-pill" />
            </div>
          </div>
        </div>
      );

    case 'LogFocus':
      return (
        <div className="vpt-frame vpt-logfocus" aria-hidden="true">
          <div className="vpt-timer-header">
            <div className="vpt-chip-row">
              <span className="vpt-pill is-mint" />
              <span className="vpt-pill" />
              <span className="vpt-pill" />
            </div>
            <span className="vpt-btn-mini" />
          </div>
          <div className="vpt-sprint-rows">
            <div className="vpt-row">
              <span className="vpt-dot is-mint" />
              <span className="vpt-line is-long" />
              <span className="vpt-badge-mint" />
            </div>
            <div className="vpt-row">
              <span className="vpt-dot is-mint" />
              <span className="vpt-line is-med" />
              <span className="vpt-badge-mint" />
            </div>
            <div className="vpt-row">
              <span className="vpt-dot" />
              <span className="vpt-line is-short" />
              <span className="vpt-badge-slate" />
            </div>
          </div>
        </div>
      );

    case 'DSA':
      return (
        <div className="vpt-frame vpt-dsa" aria-hidden="true">
          <div className="vpt-stat-strip">
            <div className="vpt-stat-box is-mint">
              <span className="vpt-bar is-short" />
            </div>
            <div className="vpt-stat-box">
              <span className="vpt-bar is-short" />
            </div>
            <div className="vpt-stat-box">
              <span className="vpt-bar is-short" />
            </div>
          </div>
          <div className="vpt-solve-grid">
            {Array.from({ length: 24 }, (_, idx) => (
              <span
                key={idx}
                className={
                  idx % 7 === 0 || idx === 3 || idx === 11 || idx === 16 || idx === 22
                    ? 'is-hi'
                    : idx % 3 === 0 || idx === 8 || idx === 19
                    ? 'is-mid'
                    : ''
                }
              />
            ))}
          </div>
        </div>
      );

    case 'Resources':
      return (
        <div className="vpt-frame vpt-resources" aria-hidden="true">
          <div className="vpt-chip-row">
            <span className="vpt-pill is-mint" />
            <span className="vpt-pill" />
            <span className="vpt-pill" />
          </div>
          <div className="vpt-res-rows">
            <div className="vpt-row">
              <span className="vpt-tag is-mint" />
              <span className="vpt-line is-long" />
              <span className="vpt-tag" />
            </div>
            <div className="vpt-row">
              <span className="vpt-tag is-amber" />
              <span className="vpt-line is-med" />
              <span className="vpt-tag" />
            </div>
            <div className="vpt-row">
              <span className="vpt-tag is-mint" />
              <span className="vpt-line is-short" />
              <span className="vpt-tag" />
            </div>
          </div>
        </div>
      );

    case 'Projects':
      return (
        <div className="vpt-frame vpt-projects" aria-hidden="true">
          <div className="vpt-proj-grid">
            <div className="vpt-proj-card is-active">
              <span className="vpt-bar is-med" />
              <div className="vpt-proj-tags">
                <span className="vpt-tag is-mint" />
                <span className="vpt-tag" />
              </div>
              <div className="vpt-meter">
                <span style={{ width: '74%' }} />
              </div>
            </div>
            <div className="vpt-proj-card">
              <span className="vpt-bar is-short" />
              <div className="vpt-proj-tags">
                <span className="vpt-tag is-amber" />
                <span className="vpt-tag" />
              </div>
              <div className="vpt-meter is-dim">
                <span style={{ width: '38%' }} />
              </div>
            </div>
          </div>
        </div>
      );

    case 'Career':
      return (
        <div className="vpt-frame vpt-career" aria-hidden="true">
          <div className="vpt-compare-cols">
            <div className="vpt-compare-card is-active">
              <span className="vpt-bar is-short" />
              <div className="vpt-rubric-bar">
                <span style={{ width: '82%' }} />
              </div>
              <div className="vpt-rubric-bar">
                <span style={{ width: '68%' }} />
              </div>
              <div className="vpt-rubric-bar">
                <span style={{ width: '76%' }} />
              </div>
            </div>
            <div className="vpt-compare-card">
              <span className="vpt-bar is-short" />
              <div className="vpt-rubric-bar is-amber">
                <span style={{ width: '64%' }} />
              </div>
              <div className="vpt-rubric-bar is-amber">
                <span style={{ width: '78%' }} />
              </div>
              <div className="vpt-rubric-bar is-amber">
                <span style={{ width: '52%' }} />
              </div>
            </div>
          </div>
        </div>
      );

    case 'Skills':
      return (
        <div className="vpt-frame vpt-skills" aria-hidden="true">
          {[
            { w: '82%', mint: true },
            { w: '66%', mint: true },
            { w: '54%', mint: false },
            { w: '42%', mint: false },
          ].map((item, idx) => (
            <div key={idx} className="vpt-skill-row">
              <span className="vpt-line is-short" />
              <div className="vpt-meter">
                <span className={item.mint ? 'is-mint' : 'is-slate'} style={{ width: item.w }} />
              </div>
              <span className="vpt-pill" />
            </div>
          ))}
        </div>
      );

    case 'Internships':
      return (
        <div className="vpt-frame vpt-kanban" aria-hidden="true">
          {['is-muted', 'is-amber', 'is-mint', 'is-mint'].map((tone, colIdx) => (
            <div key={colIdx} className="vpt-kb-col">
              <span className="vpt-kb-head" />
              <div className={`vpt-kb-card ${tone}`}>
                <span className="vpt-bar is-short" />
              </div>
              {colIdx < 2 && (
                <div className="vpt-kb-card">
                  <span className="vpt-bar is-med" />
                </div>
              )}
            </div>
          ))}
        </div>
      );

    case 'Progress':
      return (
        <div className="vpt-frame vpt-progress" aria-hidden="true">
          <div className="vpt-prog-bars">
            {[42, 68, 54, 86, 62, 92, 48].map((pct, idx) => (
              <div key={idx} className="vpt-prog-bar-track">
                <span style={{ height: `${pct}%` }} />
              </div>
            ))}
          </div>
          <div className="vpt-prog-hm">
            {Array.from({ length: 25 }, (_, idx) => (
              <span
                key={idx}
                className={
                  idx % 6 === 0 || idx === 9 || idx === 17
                    ? 'is-hi'
                    : idx % 3 === 0 || idx === 14
                    ? 'is-mid'
                    : ''
                }
              />
            ))}
          </div>
        </div>
      );

    case 'History':
      return (
        <div className="vpt-frame vpt-history" aria-hidden="true">
          <div className="vpt-tl-rail" />
          {[
            { active: true, w: 'is-long' },
            { active: true, w: 'is-med' },
            { active: false, w: 'is-long' },
            { active: true, w: 'is-short' },
          ].map((row, idx) => (
            <div key={idx} className="vpt-tl-row">
              <span className={`vpt-tl-dot ${row.active ? 'is-mint' : ''}`} />
              <div className="vpt-row vpt-tl-card">
                <span className={`vpt-line ${row.w}`} />
                <span className="vpt-pill" />
              </div>
            </div>
          ))}
        </div>
      );

    case 'WeeklyReview':
      return (
        <div className="vpt-frame vpt-review" aria-hidden="true">
          <div className="vpt-stat-strip">
            <div className="vpt-stat-box is-mint">
              <span className="vpt-bar is-short" />
            </div>
            <div className="vpt-stat-box">
              <span className="vpt-bar is-short" />
            </div>
            <div className="vpt-stat-box">
              <span className="vpt-bar is-short" />
            </div>
          </div>
          <div className="vpt-review-blocks">
            <div className="vpt-review-card">
              <span className="vpt-line is-med" />
              <span className="vpt-line is-long" />
            </div>
            <div className="vpt-review-card">
              <span className="vpt-line is-short" />
              <span className="vpt-line is-med" />
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="vpt-frame vpt-profile" aria-hidden="true">
          <div className="vpt-prof-head">
            <span className="vpt-avatar" />
            <div className="vpt-prof-lines">
              <span className="vpt-bar is-med" />
              <span className="vpt-line is-short" />
            </div>
            <span className="vpt-json-pill">JSON export</span>
          </div>
          <div className="vpt-toggle-row">
            <span className="vpt-line is-med" />
            <span className="vpt-toggle is-on" />
          </div>
          <div className="vpt-toggle-row">
            <span className="vpt-line is-short" />
            <span className="vpt-toggle" />
          </div>
        </div>
      );
  }
}
