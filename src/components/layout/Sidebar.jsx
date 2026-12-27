import { BrandLogoIcon, MoonIcon, NavIcon, SunIcon } from '../ui/Icons.jsx';

export const NAV_GROUPS = [
  {
    label: 'STUDY',
    items: [
      { id: 'Today', label: 'Today' },
      { id: 'Roadmap', label: 'Roadmap' },
      { id: 'LogFocus', label: 'Log & Focus' },
      { id: 'DSA', label: 'DSA' },
      { id: 'Resources', label: 'Resources' },
    ],
  },
  {
    label: 'CAREER',
    items: [
      { id: 'Projects', label: 'Projects' },
      { id: 'Career', label: 'Career' },
      { id: 'Skills', label: 'Skills' },
      { id: 'Internships', label: 'Internships' },
    ],
  },
  {
    label: 'REVIEW',
    items: [
      { id: 'Progress', label: 'Progress' },
      { id: 'History', label: 'History' },
      { id: 'WeeklyReview', label: 'Weekly Review' },
    ],
  },
];

export function Sidebar({ activeTab, onSelectTab, theme, onToggleTheme, onOpenSettings, mobileOpen, onCloseMobile }) {
  const handleSelect = (id) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <BrandLogoIcon />
          </div>
          <div className="brand-text">
            <div className="brand-name">RoadPulse</div>
            <div className="brand-sub">20W AI+DE</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="nav-group">
              <div className="nav-group-label">{group.label}</div>
              <ul className="nav-list">
                {group.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`nav-item ${active ? 'is-active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => handleSelect(item.id)}
                      >
                        <NavIcon name={item.label} />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            title="Toggle light/dark theme (T)"
          >
            <span className="theme-toggle-left">
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
              <span>{theme === 'light' ? 'Dark theme' : 'Light theme'}</span>
            </span>
            <kbd className="kbd-badge">T</kbd>
          </button>

          <button
            type="button"
            className="nav-item settings-btn"
            onClick={() => {
              onCloseMobile();
              onOpenSettings();
            }}
          >
            <NavIcon name="Skills" />
            <span>Settings &amp; Backup</span>
          </button>
        </div>
      </aside>
    </>
  );
}
