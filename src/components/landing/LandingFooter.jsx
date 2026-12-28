import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrandLogoIcon } from '../ui/Icons.jsx';
import { scrollToJourneyBeat } from './LandingNav.jsx';

const EASE = [0.22, 1, 0.36, 1];

export function LandingFooter() {
  const handleNav = (e, progress, id) => {
    if (scrollToJourneyBeat(progress, id)) {
      e.preventDefault();
    }
  };

  const scrollTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer className="lp-footer">
      <motion.div
        className="lp-section-wrap lp-footer-inner"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="lp-footer-top">
          <div className="lp-footer-brand-col">
            <Link to="/" className="lp-nav-brand">
              <span className="lp-nav-mark">
                <BrandLogoIcon />
              </span>
              <span className="lp-nav-brand-text">RoadPulse</span>
            </Link>
            <p className="lp-footer-tagline">
              Clear daily next steps, focus timing, and steady momentum in one browser workspace.
            </p>
          </div>

          <nav className="lp-footer-links" aria-label="Footer navigation">
            <a
              href="#how-it-works"
              className="lp-footer-link"
              onClick={(e) => handleNav(e, 0.25, 'how-it-works')}
            >
              How it works
            </a>
            <a
              href="#live-demo"
              className="lp-footer-link"
              onClick={(e) => handleNav(e, 1, 'live-demo')}
            >
              Live demo
            </a>
            <a
              href="#explore-pages"
              className="lp-footer-link"
              onClick={(e) => handleNav(e, null, 'explore-pages')}
            >
              Views
            </a>
            <a
              href="#about"
              className="lp-footer-link"
              onClick={(e) => handleNav(e, null, 'about')}
            >
              About
            </a>
            <a
              href="#faq"
              className="lp-footer-link"
              onClick={(e) => handleNav(e, null, 'faq')}
            >
              FAQ
            </a>
            <Link to="/privacy" className="lp-footer-link">
              Privacy
            </Link>
          </nav>

          <motion.button
            type="button"
            className="btn btn-secondary lp-footer-top-btn"
            onClick={scrollTop}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
          >
            Back to top ↑
          </motion.button>
        </div>

        <div className="lp-footer-meta">
          <span>© 2027 RoadPulse</span>
          <span>Local-first browser study tracker</span>
        </div>
      </motion.div>

      <motion.div
        className="lp-footer-wordmark"
        aria-hidden="true"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 0.55, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        ROADPULSE
      </motion.div>
    </footer>
  );
}
