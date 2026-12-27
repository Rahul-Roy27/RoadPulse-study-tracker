import { PlayIcon } from './Icons.jsx';

export function TaskCard({
  task,
  progress,
  isPrimaryFocus,
  onDetail,
  onStartFocus,
  onLogSession,
  onLogDsa,
}) {
  const isDsa = task.track === 'DSA (Parallel)';
  const status = progress?.status || 'Not Started';
  const actual = progress?.actualHours || 0;

  let ctaLabel = 'Log Session';
  let ctaClass = 'btn btn-secondary';
  let ctaAction = () => onLogSession(task);
  let ctaIcon = null;

  if (isPrimaryFocus) {
    ctaLabel = 'Start Focus';
    ctaClass = 'btn btn-primary';
    ctaAction = () => onStartFocus(task);
    ctaIcon = <PlayIcon />;
  } else if (isDsa) {
    ctaLabel = 'Log DSA';
    ctaClass = 'btn btn-secondary';
    ctaAction = () => onLogDsa(task);
  }

  return (
    <article className="task-card">
      <div className="task-card-top">
        <div className="task-meta">
          <span className={isDsa ? 'track-label is-amber' : 'track-label is-mint'}>
            {task.track}
          </span>
          <span className="meta-dot">•</span>
          <span className="meta-planned">
            {(task.hours || 0).toFixed(1)} hrs planned
            {actual > 0 ? ` (${actual.toFixed(1)} logged)` : ''}
          </span>
          {status !== 'Not Started' && (
            <span className={`status-pill status-${status.toLowerCase().replace(/\s+/g, '-')}`}>
              {status}
            </span>
          )}
        </div>
        <span className="priority-pill">{task.priority} Priority</span>
      </div>

      <h3 className="task-title">{task.topic}</h3>
      <p className="task-desc">
        {task.task}
        {task.deliverables ? ` Deliverable: ${task.deliverables}.` : ''}
      </p>

      <div className="task-card-foot">
        <span className="task-note">{task.notes ? `Note: ${task.notes}` : ''}</span>
        <div className="task-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onDetail(task)}>
            Task Detail
          </button>
          <button type="button" className={ctaClass} onClick={ctaAction}>
            {ctaIcon}
            <span>{ctaLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
