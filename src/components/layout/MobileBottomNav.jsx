import { MenuIcon, NavIcon } from '../ui/Icons.jsx';

const PRIMARY_MOBILE_TABS = [
  { id: 'Today', label: 'Today', icon: 'Today' },
  { id: 'Roadmap', label: 'Roadmap', icon: 'Roadmap' },
  { id: 'DSA', label: 'DSA', icon: 'DSA' },
  { id: 'Progress', label: 'Progress', icon: 'Progress' },
];

export function MobileBottomNav({
  activeTab,
  mobileOpen,
  onSelectTab,
  onToggleMore,
  tabs = PRIMARY_MOBILE_TABS,
  className = '',
}) {
  const primaryIdx = tabs.findIndex((item) => item.id === activeTab);
  const activeIdx = mobileOpen || primaryIdx === -1 ? tabs.length : primaryIdx;
  const isMoreActive = activeIdx === tabs.length;

  return (
    <nav
      className={`mobile-bottom-bar ${className}`.trim()}
      aria-label="Mobile quick navigation"
      style={{ '--active-idx': activeIdx }}
    >
      <span className="mobile-tab-glide" aria-hidden="true">
        <span className="mobile-tab-glide-pill" />
      </span>

      {tabs.map((item, idx) => {
        const active = activeIdx === idx;
        return (
          <button
            key={item.id}
            type="button"
            className={`mobile-tab-btn ${active ? 'is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelectTab(item.id)}
          >
            <span className="mobile-tab-icon">
              {item.id === 'Roadmap' ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="6" cy="6" r="2.2" />
                  <circle cx="18" cy="6" r="2.2" />
                  <circle cx="12" cy="18" r="2.2" />
                  <path d="M6 8.2v1.8a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V8.2" />
                  <line x1="12" y1="13" x2="12" y2="15.8" />
                </svg>
              ) : (
                <NavIcon name={item.icon || item.label} size={18} />
              )}
            </span>
            <span className="mobile-tab-label">{item.label}</span>
          </button>
        );
      })}

      <button
        type="button"
        className={`mobile-tab-btn ${isMoreActive ? 'is-active' : ''}`}
        aria-expanded={mobileOpen}
        aria-label="More pages and settings"
        onClick={onToggleMore}
      >
        <span className="mobile-tab-icon">
          <MenuIcon size={18} />
        </span>
        <span className="mobile-tab-label">More</span>
      </button>
    </nav>
  );
}
