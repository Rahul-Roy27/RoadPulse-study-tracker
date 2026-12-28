import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrandLogoIcon, MenuIcon, MoonIcon, SunIcon } from '../ui/Icons.jsx';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works', progress: 0.25 },
  { href: '#live-demo', label: 'Live demo', progress: 1 },
  { href: '#about', label: 'About', progress: null },
  { href: '#faq', label: 'FAQ', progress: null },
];

export function scrollToJourneyBeat(progress, fallbackId) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = typeof progress === 'number' ? ScrollTrigger.getById('lp-journey') : null;
  if (st) {
    const targetY = st.start + (st.end - st.start) * progress;
    window.scrollTo({ top: targetY, behavior: reduce ? 'auto' : 'smooth' });
    return true;
  }
  const el = fallbackId ? document.getElementById(fallbackId) : null;
  if (!el) return false;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  return true;
}

export function LandingNav({ theme = 'dark', onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isLight = theme === 'light';
  const themeLabel = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleAnchor = (e, item) => {
    setMenuOpen(false);
    const id = item.href.replace(/^#/, '');
    if (scrollToJourneyBeat(item.progress, id)) {
      e.preventDefault();
    }
  };

  return (
    <header className="lp-nav-wrap">
      <div className="lp-nav-inner">
        <Link to="/" className="lp-nav-brand" onClick={() => setMenuOpen(false)}>
          <span className="lp-nav-mark">
            <BrandLogoIcon />
          </span>
          <span className="lp-nav-brand-text">RoadPulse</span>
        </Link>

        <nav className="lp-nav-links" aria-label="Landing navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="lp-nav-link"
              onClick={(e) => handleAnchor(e, item)}
            >
              {item.label}
            </a>
          ))}

          <span className="lp-signin-wrap">
            <button
              type="button"
              className="lp-nav-signin"
              disabled
              aria-disabled="true"
              title="Accounts coming soon"
            >
              Sign in
            </button>
            <span className="lp-soon-pill">Soon</span>
          </span>

          <button
            type="button"
            className="lp-theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            aria-pressed={isLight}
            title={themeLabel}
          >
            {isLight ? <MoonIcon /> : <SunIcon />}
          </button>

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.14 }}>
            <Link to="/app" className="btn btn-primary lp-nav-cta">
              Get started
            </Link>
          </motion.div>
        </nav>

        <div className="lp-nav-mobile-actions">
          <button
            type="button"
            className="lp-theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            aria-pressed={isLight}
            title={themeLabel}
          >
            {isLight ? <MoonIcon /> : <SunIcon />}
          </button>
          <Link to="/app" className="btn btn-primary lp-nav-mobile-cta">
            Get started
          </Link>
          <button
            type="button"
            className="lp-nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="lp-mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <MenuIcon size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="lp-mobile-nav-drawer"
            className="lp-nav-drawer"
            aria-label="Mobile landing navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="lp-nav-drawer-link"
                onClick={(e) => handleAnchor(e, item)}
              >
                {item.label}
              </a>
            ))}
            <div className="lp-nav-drawer-signin">
              <span>Sign in</span>
              <span className="lp-soon-pill">Soon</span>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
