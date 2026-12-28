import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircleIcon, DownloadIcon, FlameIcon } from '../ui/Icons.jsx';

const PILLARS = [
  {
    id: 'queue',
    icon: CheckCircleIcon,
    title: 'Focused daily execution',
    body: 'Surfaces up to three active tasks per stage alongside a 25/45/60-minute focus timer, problem revision queue, and practice log.',
  },
  {
    id: 'streak',
    icon: FlameIcon,
    title: 'Built-in rest-day streaks',
    body: 'One rest day per Monday–Sunday week keeps your study streak intact so consistent progress matters more than burnout.',
  },
  {
    id: 'local',
    icon: DownloadIcon,
    title: 'Local-first & portable',
    body: 'Runs in your browser with no account wall or tracking—export validated JSON backups, preview restores, or reset anytime.',
  },
];

const EASE = [0.22, 1, 0.36, 1];

export function AboutSection() {
  return (
    <section id="about" className="lp-about-section" aria-labelledby="lp-about-title">
      <div className="lp-section-wrap">
        <div className="lp-about-grid">
          <motion.div
            className="lp-about-copy"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <span className="lp-step-kicker">ABOUT ROADPULSE</span>
            <h2 id="lp-about-title" className="lp-section-title">
              Built to keep long roadmaps finishable.
            </h2>
            <p className="lp-about-lead">
              Multi-week study plans usually stall in scattered spreadsheets and bloated to-do lists
              where every week looks equally urgent.
            </p>
            <p className="lp-about-body">
              RoadPulse brings your curriculum timeline, daily priority queue, focus timer, problem
              revisions, project milestones, and weekly reviews into one quiet browser workspace—so
              you spend your energy studying instead of maintaining trackers.
            </p>
            <div className="lp-about-links">
              <Link to="/privacy" className="lp-about-link">
                <span>Read how local storage &amp; privacy work</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </motion.div>

          <div className="lp-about-pillars">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.id}
                  className="lp-about-card"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.38, delay: idx * 0.06, ease: EASE }}
                >
                  <div className="lp-about-card-icon" aria-hidden="true">
                    <Icon size={17} />
                  </div>
                  <div className="lp-about-card-text">
                    <h3 className="lp-about-card-title">{item.title}</h3>
                    <p className="lp-about-card-body">{item.body}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
