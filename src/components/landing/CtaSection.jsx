import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { scrollToJourneyBeat } from './LandingNav.jsx';

const EASE = [0.22, 1, 0.36, 1];

export function CtaSection() {
  const handleBackToDemo = (e) => {
    e.preventDefault();
    scrollToJourneyBeat(1, 'live-demo');
  };

  return (
    <section className="lp-cta-section" aria-labelledby="lp-cta-title">
      <div className="lp-section-wrap">
        <motion.div
          className="lp-cta-card"
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <div className="lp-cta-glow" aria-hidden="true" />
          <span className="lp-step-kicker">READY IN SECONDS</span>
          <h2 id="lp-cta-title" className="lp-cta-title">
            Your next step is waiting.
          </h2>
          <p className="lp-cta-sub">
            Open your local workspace right in the browser with built-in JSON backups, or test
            another focus block in the live demo above.
          </p>
          <div className="lp-cta-actions">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.16 }}>
              <Link to="/app" className="btn btn-primary lp-hero-btn">
                <span>Get started</span>
                <span aria-hidden="true">→</span>
              </Link>
            </motion.div>
            <motion.a
              href="#live-demo"
              className="btn btn-secondary lp-hero-btn"
              onClick={handleBackToDemo}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16 }}
            >
              Try the demo
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
