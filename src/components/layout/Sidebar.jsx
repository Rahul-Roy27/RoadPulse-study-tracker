import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../../lib/motion.js';
import { BrandLogoIcon, MenuIcon, MoonIcon, NavIcon, SunIcon, UserIcon } from '../ui/Icons.jsx';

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

export function Sidebar({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  navGroups = NAV_GROUPS,
  profileLabel = 'Profile & Backup',
  brandSub = '20W AI+DE',
  showThemeToggle = true,
}) {
  const [tooltip, setTooltip] = useState(null);
  const tooltipRef = useRef(null);

  useEffect(() => {
    if (!collapsed) setTooltip(null);
  }, [collapsed]);

  useLayoutEffect(() => {
    if (!collapsed || !tooltip?.label || !tooltipRef.current) return undefined;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          tooltipRef.current,
          { x: -6, yPercent: -50, opacity: 0 },
          {
            x: 0,
            yPercent: -50,
            opacity: 1,
            duration: 0.16,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      });
    }, tooltipRef);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [collapsed, tooltip?.label]);

  useEffect(() => {
    if (!tooltip) return;
    const clear = () => setTooltip(null);
    window.addEventListener('scroll', clear, true);
    window.addEventListener('resize', clear);
    return () => {
      window.removeEventListener('scroll', clear, true);
      window.removeEventListener('resize', clear);
    };
  }, [tooltip]);

  const showTooltip = (e, meta) => {
    if (!collapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      ...meta,
      left: rect.right + 10,
      top: rect.top + rect.height / 2,
    });
  };

  const hideTooltip = () => setTooltip(null);

  const tooltipHandlers = (meta) => ({
    onMouseEnter: (e) => showTooltip(e, meta),
    onMouseLeave: hideTooltip,
    onFocus: (e) => showTooltip(e, meta),
    onBlur: hideTooltip,
  });

  const handleSelect = (id) => {
    hideTooltip();
    onSelectTab(id);
    onCloseMobile();
  };

  const themeLabel = theme === 'light' ? 'Dark theme' : 'Light theme';

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside
        className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <div className="brand-mark">
              <BrandLogoIcon />
            </div>
            <div className="brand-text">
              <div className="brand-name">RoadPulse</div>
              <div className="brand-sub">{brandSub}</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => {
              hideTooltip();
              onToggleCollapse();
            }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? undefined : 'Collapse sidebar'}
            {...tooltipHandlers({ label: 'Expand sidebar' })}
          >
            <MenuIcon size={15} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => (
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
                        {...tooltipHandlers({ label: item.label, active })}
                      >
                        <NavIcon name={item.icon || item.label} />
                        <span className="nav-item-label">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          {showThemeToggle && (
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={(e) => onToggleTheme(e)}
              aria-label={themeLabel}
              title={collapsed ? undefined : 'Toggle light/dark theme (T)'}
              {...tooltipHandlers({ label: themeLabel, kbd: 'T' })}
            >
              <span className="theme-toggle-left">
                {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                <span className="nav-item-label">{themeLabel}</span>
              </span>
              <kbd className="kbd-badge">T</kbd>
            </button>
          )}

          <button
            type="button"
            className={`nav-item settings-btn ${activeTab === 'Profile' ? 'is-active' : ''}`}
            aria-label={profileLabel}
            aria-current={activeTab === 'Profile' ? 'page' : undefined}
            onClick={() => handleSelect('Profile')}
            {...tooltipHandlers({ label: profileLabel, active: activeTab === 'Profile' })}
          >
            <UserIcon />
            <span className="nav-item-label">{profileLabel}</span>
          </button>
        </div>
      </aside>

      {collapsed && tooltip &&
        createPortal(
          <div
            ref={tooltipRef}
            className={`sidebar-tooltip ${tooltip.active ? 'is-active' : ''}`}
            style={{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }}
            role="tooltip"
          >
            <span>{tooltip.label}</span>
            {tooltip.kbd && <kbd className="kbd-badge">{tooltip.kbd}</kbd>}
          </div>,
          document.body
        )}
    </>
  );
}
