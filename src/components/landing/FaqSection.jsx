import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const FAQS = [
  {
    id: 'what',
    q: 'What is RoadPulse?',
    a: 'RoadPulse turns multi-week learning plans into one daily workspace: up to three prioritized tasks per stage, a built-in focus timer, session history, problem set logs, and progress charts without juggling scattered spreadsheets.',
  },
  {
    id: 'storage',
    q: 'Where is my data saved?',
    a: 'Everything you log in the app stays in your browser using localStorage under key ai_de_roadmap_v1. There are no user accounts, no cloud tracking, and no server collecting your study logs or uploaded notes.',
  },
  {
    id: 'phone',
    q: 'Can I use RoadPulse on my phone?',
    a: 'Yes. Open it in any mobile browser for a responsive 390px layout with a fixed 5-tab bottom navigation bar, slide-out menu drawer, and mobile top-bar Back button.',
  },
  {
    id: 'backup',
    q: 'How do backups work?',
    a: 'Visit Profile & Backup inside the app to export your complete progress as a JSON file at any time. Before restoring an earlier file, RoadPulse validates the structure, shows a summary preview, and lets you download your current data first.',
  },
];

const EASE = [0.22, 1, 0.36, 1];

export function FaqSection() {
  const [openId, setOpenId] = useState(FAQS[0].id);

  return (
    <section id="faq" className="lp-faq-section" aria-labelledby="lp-faq-title">
      <div className="lp-section-wrap lp-faq-wrap">
        <motion.div
          className="lp-section-head"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.42, ease: EASE }}
        >
          <span className="lp-step-kicker">QUESTIONS &amp; ANSWERS</span>
          <h2 id="lp-faq-title" className="lp-section-title">
            Frequently asked questions
          </h2>
        </motion.div>

        <div className="lp-faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <motion.div
                key={item.id}
                className={`lp-faq-item ${isOpen ? 'is-open' : ''}`}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: EASE }}
              >
                <button
                  type="button"
                  className="lp-faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
                >
                  <span>{item.q}</span>
                  <motion.svg
                    className="lp-faq-chevron"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.24, ease: EASE }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </motion.svg>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      className="lp-faq-answer-clip"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: EASE }}
                    >
                      <div className="lp-faq-answer">
                        <p>{item.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
