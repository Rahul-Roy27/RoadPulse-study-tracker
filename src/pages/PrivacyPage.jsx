import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogoIcon, MoonIcon, SunIcon } from '../components/ui/Icons.jsx';
import { runThemeTransition } from '../lib/themeTransition.js';
import '../styles/landing.css';

export default function PrivacyPage() {
  const [theme, setTheme] = useState(() => {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = (event) => {
    runThemeTransition({
      event,
      fallbackSelector: '.lp-theme-toggle-btn',
      onApply: setTheme,
    });
  };

  const isLight = theme === 'light';
  const themeLabel = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <div className="lp-shell lp-privacy-shell" data-theme={theme}>
      <div className="lp-grid-bg" aria-hidden="true" />
      <header className="lp-nav-wrap">
        <div className="lp-nav-inner">
          <Link to="/" className="lp-nav-brand">
            <span className="lp-nav-mark">
              <BrandLogoIcon />
            </span>
            <span className="lp-nav-brand-text">RoadPulse</span>
          </Link>
          <div className="lp-privacy-actions">
            <button
              type="button"
              className="lp-theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={themeLabel}
              aria-pressed={isLight}
              title={themeLabel}
            >
              {isLight ? <MoonIcon /> : <SunIcon />}
            </button>
            <Link to="/" className="btn btn-secondary lp-nav-cta">
              Back home
            </Link>
            <Link to="/app" className="btn btn-primary lp-nav-cta">
              Open app
            </Link>
          </div>
        </div>
      </header>

      <main className="lp-privacy-main">
        <article className="lp-privacy-card">
          <span className="lp-step-kicker">PRIVACY POLICY</span>
          <h1>Your study data stays in your browser.</h1>
          <p className="lp-privacy-lead">
            RoadPulse is a local-first web application. It has no backend server, no user
            accounts, and no analytics or ad tracking.
          </p>

          <section className="lp-privacy-block">
            <h2>1. What is stored locally</h2>
            <p>
              When you use the workspace at <code>/app</code>, your profile fields, task statuses,
              study sessions, problem logs, project notes, skill progress, weekly reviews,
              applications, uploaded resource files (up to 1.5 MB), and resized profile avatar are
              saved only inside your browser&apos;s <code>localStorage</code> under key{' '}
              <code>ai_de_roadmap_v1</code>.
            </p>
          </section>

          <section className="lp-privacy-block">
            <h2>2. Landing page interactive demo</h2>
            <p>
              The interactive demo on <code>/</code> runs strictly in React memory. It never reads,
              modifies, or deletes your saved <code>ai_de_roadmap_v1</code> browser data, and resets
              when you click Reset demo or leave the page.
            </p>
          </section>

          <section className="lp-privacy-block">
            <h2>3. Cookies and network requests</h2>
            <p>
              RoadPulse does not set cookies or run third-party telemetry. Loading the page requests
              the <code>Inter</code> font stylesheet from Google Fonts (
              <code>fonts.googleapis.com</code>), which receives standard HTTP request headers from
              your browser.
            </p>
          </section>

          <section className="lp-privacy-block">
            <h2>4. Export, import, and permanent deletion</h2>
            <p>
              You have full control over your data under <strong>Profile &amp; Backup</strong> in
              the app: download a portable JSON backup anytime, preview a file before replacing data,
              or permanently wipe <code>ai_de_roadmap_v1</code> from your browser.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
