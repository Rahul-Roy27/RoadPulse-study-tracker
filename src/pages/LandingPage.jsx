import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutSection } from '../components/landing/AboutSection.jsx';
import { CtaSection } from '../components/landing/CtaSection.jsx';
import { DashboardStage } from '../components/landing/DashboardStage.jsx';
import { DemoPhoneView } from '../components/landing/DemoPhoneView.jsx';
import { FaqSection } from '../components/landing/FaqSection.jsx';
import { LandingFooter } from '../components/landing/LandingFooter.jsx';
import { LandingNav, scrollToJourneyBeat } from '../components/landing/LandingNav.jsx';
import { WorkspaceExplorer } from '../components/landing/WorkspaceExplorer.jsx';
import { AddResourceModal } from '../components/modals/AddResourceModal.jsx';
import { EditProjectModal } from '../components/modals/EditProjectModal.jsx';
import { EditSkillModal } from '../components/modals/EditSkillModal.jsx';
import { InternshipModal } from '../components/modals/InternshipModal.jsx';
import { LogDsaModal } from '../components/modals/LogDsaModal.jsx';
import { LogSessionModal } from '../components/modals/LogSessionModal.jsx';
import { TaskDetailModal } from '../components/modals/TaskDetailModal.jsx';
import { CheckCircleIcon, FlameIcon, TimerIcon } from '../components/ui/Icons.jsx';
import { day, getCurrentWeek } from '../lib/dates.js';
import { useDemoStore } from '../lib/demoStore.js';
import { appendStudySession } from '../lib/sessionActions.js';
import { runThemeTransition } from '../lib/themeTransition.js';
import '../styles/landing.css';

gsap.registerPlugin(ScrollTrigger);

const HERO_EASE = [0.22, 1, 0.36, 1];

const JOURNEY_STEPS = [
  {
    id: 'how-it-works',
    kicker: '01 • PICK A TASK',
    title: 'One clear next step.',
    body: 'See up to three tasks from your current stage.',
    chips: ['Queue cap: 3 tasks', 'Inspect task details'],
  },
  {
    id: 'journey-focus',
    kicker: '02 • FOCUS AND LOG',
    title: 'Time a block. Log it fast.',
    body: 'Run a 25, 45 or 60 minute timer and save your session.',
    chips: ['25 / 45 / 60m timer', 'One-click session log'],
  },
  {
    id: 'journey-progress',
    kicker: '03 • SEE PROGRESS',
    title: 'Momentum you can actually see.',
    body: 'Follow completion, study hours and streak.',
    chips: ['7-day bar pace', '1-rest-day streak rule'],
  },
];

const JOURNEY_BEATS = [
  { id: 'hero', label: 'Hero', progress: 0 },
  { id: 'how-it-works', label: '01 Queue', progress: 0.25 },
  { id: 'journey-focus', label: '02 Timer', progress: 0.54 },
  { id: 'journey-progress', label: '03 Momentum', progress: 0.80 },
  { id: 'live-demo', label: '04 Demo', progress: 1 },
];

export default function LandingPage() {
  const { roadmap, state, setState, loadSample, resetDemo } = useDemoStore();
  const [demoTab, setDemoTab] = useState('Today');
  const [fullscreen, setFullscreen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  });

  // Shared live Focus Timer state (synced between Desktop Demo and Phone Companion)
  const [timerPreset, setTimerPreset] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Demo modals (scoped strictly to in-memory demo store)
  const [detailTask, setDetailTask] = useState(null);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [sessionTask, setSessionTask] = useState(null);
  const [editingSession, setEditingSession] = useState(null);
  const [dsaOpen, setDsaOpen] = useState(false);
  const [editingDsa, setEditingDsa] = useState(null);
  const [resourceOpen, setResourceOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [projectOpen, setProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editingSkill, setEditingSkill] = useState(null);
  const [internshipOpen, setInternshipOpen] = useState(false);
  const [editingInternship, setEditingInternship] = useState(null);

  const anyModalOpen = Boolean(
    detailTask ||
      sessionOpen ||
      dsaOpen ||
      resourceOpen ||
      projectOpen ||
      editingSkill ||
      internshipOpen
  );

  const shellRef = useRef(null);
  const stageRef = useRef(null);
  const dashboardRef = useRef(null);
  const phoneRef = useRef(null);
  const heroCopyRef = useRef(null);
  const step01Ref = useRef(null);
  const step02Ref = useRef(null);
  const step03Ref = useRef(null);
  const demoHeadRef = useRef(null);
  const scrollCueRef = useRef(null);
  const journeyRailRef = useRef(null);
  const interactiveRef = useRef(false);
  const beatRef = useRef(0);
  const [journeyBeat, setJourneyBeat] = useState(0);

  const [demoInteractive, setDemoInteractive] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return isMobile || isReduced;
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

  useEffect(() => {
    const onKey = (e) => {
      if (anyModalOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }
      if (e.key === 't' || e.key === 'T') {
        toggleTheme();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anyModalOpen]);

  // Countdown interval for Demo Focus Timer
  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Escape key exits Fullscreen Demo only when no child modal is open
  useEffect(() => {
    if (!fullscreen || anyModalOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, anyModalOpen]);

  // Pause ScrollTrigger pin while fullscreen overlay is active so fixed positioning is unclipped
  useEffect(() => {
    const st = ScrollTrigger.getById('lp-journey');
    if (!st) return undefined;
    if (fullscreen) {
      st.disable(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      st.enable(false);
      ScrollTrigger.refresh();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [fullscreen]);

  // Faint emerald cursor-following grid glow (off on touch & reduced motion)
  useEffect(() => {
    const el = shellRef.current;
    if (!el || typeof window === 'undefined' || !window.matchMedia) return undefined;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const allowMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!canHover.matches || !allowMotion.matches) return undefined;

    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;

    const updateGlow = () => {
      rafId = 0;
      const cellSize = 48;
      const gx = Math.floor(pointerX / cellSize) * cellSize;
      const gy = Math.floor(pointerY / cellSize) * cellSize;
      el.style.setProperty('--glow-x', `${pointerX}px`);
      el.style.setProperty('--glow-y', `${pointerY}px`);
      el.style.setProperty('--cell-x', `${gx}px`);
      el.style.setProperty('--cell-y', `${gy}px`);
      el.style.setProperty('--grid-on', '1');
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      if (!rafId) rafId = window.requestAnimationFrame(updateGlow);
    };

    const onLeave = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      el.style.setProperty('--grid-on', '0');
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // GSAP ScrollTrigger pinned 3D -> flat journey choreography
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const dashWrap = dashboardRef.current;
    const phoneEl = phoneRef.current;
    if (!stage || !dashWrap) return undefined;

    const q = gsap.utils.selector(dashWrap);
    const slab = q('.lp-dash-slab')[0];
    const edge = q('.lp-dash-edge')[0];
    const tasksLayer = q('[data-depth-layer="tasks"]')[0];
    const timerLayer = q('[data-depth-layer="timer"]')[0];
    const analyticsLayer = q('[data-depth-layer="analytics"]')[0];
    const tasksGlow = tasksLayer?.querySelector('.lp-layer-glow');
    const timerGlow = timerLayer?.querySelector('.lp-layer-glow');
    const analyticsGlow = analyticsLayer?.querySelector('.lp-layer-glow');

    // Internal dynamic UI scrub targets (simulate queue progress, timer countdown, chart surge)
    const taskCheckFill = q('[data-scrub="task-check-fill"]')[0];
    const taskStrike = q('[data-scrub="task-strike"]')[0];
    const taskRow1 = q('[data-scrub="task-row-1"]')[0];
    const taskActiveRing = q('[data-scrub="task-active-ring"]')[0];
    const taskStepPill = q('[data-scrub="task-step-pill"]')[0];
    const timerRingArc = q('[data-scrub="timer-ring-arc"]')[0];
    const timerClockEl = q('[data-scrub="timer-clock"]')[0];
    const timerSubEl = q('[data-scrub="timer-sub"]')[0];
    const timerCtaGlow = q('[data-scrub="timer-cta-glow"]')[0];
    const timerLoggedPill = q('[data-scrub="timer-logged-pill"]')[0];
    const progDeltaPill = q('[data-scrub="prog-delta"]')[0];
    const streakDeltaPill = q('[data-scrub="streak-delta"]')[0];
    const barSurges = q('[data-scrub="bar-surge"]');
    const hmSurges = q('[data-scrub="hm-surge"]');

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      interactiveRef.current = false;
      setDemoInteractive(false);

      const getRightX = () => {
        const w = stage.clientWidth || window.innerWidth;
        return Math.round(Math.min(w * 0.215, 295));
      };
      const getLeftX = () => -getRightX();
      const getPreviewScale = () => {
        const w = stage.clientWidth || window.innerWidth;
        if (w < 1020) return 0.56;
        if (w < 1240) return 0.64;
        return 0.72;
      };
      const getEndX = () => {
        const w = stage.clientWidth || window.innerWidth;
        return w >= 1200 ? -154 : 0;
      };
      const getEndScale = () => {
        const w = stage.clientWidth || window.innerWidth;
        if (w >= 1200) return 1;
        return Number(Math.min(1, (w * 0.88) / 900).toFixed(3));
      };

      const syncInitialState = () => {
        gsap.set(slab, {
          x: getRightX(),
          y: 0,
          scale: getPreviewScale(),
          rotationY: -18,
          rotationX: 8,
          transformOrigin: 'center center',
        });
      };

      syncInitialState();
      gsap.set(edge, { opacity: 1 });
      gsap.set([heroCopyRef.current], { opacity: 1, y: 0, pointerEvents: 'auto' });
      if (scrollCueRef.current) {
        gsap.set(scrollCueRef.current, { opacity: 1, pointerEvents: 'auto' });
      }
      if (journeyRailRef.current) {
        gsap.set(journeyRailRef.current, { opacity: 1, pointerEvents: 'auto' });
      }
      gsap.set([step01Ref.current, step02Ref.current, step03Ref.current], {
        opacity: 0,
        y: 24,
        pointerEvents: 'none',
      });
      gsap.set(demoHeadRef.current, { opacity: 0, y: 18, pointerEvents: 'none' });
      if (phoneEl) {
        gsap.set(phoneEl, { opacity: 0, x: 32, pointerEvents: 'none' });
      }
      gsap.set([tasksLayer, timerLayer, analyticsLayer], { z: 0, scale: 1, opacity: 1 });
      gsap.set([tasksGlow, timerGlow, analyticsGlow], { opacity: 0 });

      // Reset internal dashboard scrub layers cleanly
      if (taskCheckFill) gsap.set(taskCheckFill, { opacity: 0, scale: 0.4 });
      if (taskStrike) gsap.set(taskStrike, { scaleX: 0, transformOrigin: 'left center' });
      if (taskRow1) gsap.set(taskRow1, { opacity: 1 });
      if (taskActiveRing) gsap.set(taskActiveRing, { opacity: 0 });
      if (taskStepPill) gsap.set(taskStepPill, { opacity: 0, y: 4 });
      if (timerRingArc) gsap.set(timerRingArc, { strokeDashoffset: 0 });
      if (timerCtaGlow) gsap.set(timerCtaGlow, { opacity: 0 });
      if (timerLoggedPill) gsap.set(timerLoggedPill, { opacity: 0, y: 4 });
      if (progDeltaPill) gsap.set(progDeltaPill, { opacity: 0, y: 4 });
      if (streakDeltaPill) gsap.set(streakDeltaPill, { opacity: 0, y: 4 });
      if (barSurges.length) {
        gsap.set(barSurges, { scaleY: 0, opacity: 0, transformOrigin: 'bottom center' });
      }
      if (hmSurges.length) gsap.set(hmSurges, { opacity: 0, scale: 0.5 });

      ScrollTrigger.addEventListener('refreshInit', syncInitialState);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'lp-journey',
          trigger: stage,
          start: 'top top+=68',
          end: '+=4800',
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const nextInteractive = p >= 0.95;
            if (nextInteractive !== interactiveRef.current) {
              interactiveRef.current = nextInteractive;
              if (nextInteractive && timerRingArc) {
                gsap.set(timerRingArc, { clearProps: 'strokeDashoffset' });
              }
              setDemoInteractive(nextInteractive);
            }
            const nextBeat =
              p < 0.12 ? 0 : p < 0.39 ? 1 : p < 0.68 ? 2 : p < 0.90 ? 3 : 4;
            if (nextBeat !== beatRef.current) {
              beatRef.current = nextBeat;
              setJourneyBeat(nextBeat);
            }
            if (!nextInteractive && timerClockEl) {
              if (p < 0.44) {
                timerClockEl.textContent = '25:00';
                if (timerSubEl) timerSubEl.textContent = 'Remaining';
              } else if (p <= 0.60) {
                const ratio = gsap.utils.clamp(0, 1, (p - 0.44) / 0.15);
                const secsLeft = Math.round(25 * 60 * (1 - ratio * 0.62));
                const mmStr = String(Math.floor(secsLeft / 60)).padStart(2, '0');
                const ssStr = String(secsLeft % 60).padStart(2, '0');
                timerClockEl.textContent = `${mmStr}:${ssStr}`;
                if (timerSubEl) {
                  timerSubEl.textContent = ratio >= 0.94 ? 'Block logged' : 'Focusing...';
                }
              } else if (p < 0.88) {
                timerClockEl.textContent = '09:30';
                if (timerSubEl) timerSubEl.textContent = 'Block logged';
              } else {
                timerClockEl.textContent = '25:00';
                if (timerSubEl) timerSubEl.textContent = 'Remaining';
              }
            }
            if (heroCopyRef.current) {
              heroCopyRef.current.style.pointerEvents = p < 0.12 ? 'auto' : 'none';
            }
            if (scrollCueRef.current) {
              scrollCueRef.current.style.pointerEvents = p < 0.08 ? 'auto' : 'none';
            }
            if (journeyRailRef.current) {
              journeyRailRef.current.style.pointerEvents = p < 0.90 ? 'auto' : 'none';
            }
            if (demoHeadRef.current) {
              demoHeadRef.current.style.pointerEvents = p >= 0.92 ? 'auto' : 'none';
            }
            if (phoneEl) {
              phoneEl.style.pointerEvents = p >= 0.95 ? 'auto' : 'none';
            }
          },
        },
      });

      // Fade downward scroll arrow smoothly right as scroll begins
      if (scrollCueRef.current) {
        tl.to(scrollCueRef.current, { opacity: 0, duration: 0.06 }, 0.01);
      }
      if (journeyRailRef.current) {
        tl.to(journeyRailRef.current, { opacity: 0, duration: 0.07 }, 0.88);
      }

      // Hero -> Stop 01 (0.14..0.34 plateau): Hero fades out, Stop 01 holds ~960px, task ticks & advances
      tl.to(heroCopyRef.current, { opacity: 0, y: -22, duration: 0.09 }, 0.04)
        .to(slab, { rotationY: -15, rotationX: 7, duration: 0.12 }, 0.05)
        .to(step01Ref.current, { opacity: 1, y: 0, duration: 0.08 }, 0.11)
        .to(tasksLayer, { z: 58, scale: 1.045, duration: 0.09 }, 0.11)
        .to(tasksGlow, { opacity: 1, duration: 0.09 }, 0.11)
        .to([timerLayer, analyticsLayer], { opacity: 0.44, duration: 0.09 }, 0.11);

      if (taskCheckFill) tl.to(taskCheckFill, { opacity: 1, scale: 1, duration: 0.06 }, 0.17);
      if (taskStrike) tl.to(taskStrike, { scaleX: 1, duration: 0.07 }, 0.18);
      if (taskRow1) tl.to(taskRow1, { opacity: 0.62, duration: 0.07 }, 0.18);
      if (taskActiveRing) tl.to(taskActiveRing, { opacity: 1, duration: 0.07 }, 0.19);
      if (taskStepPill) tl.to(taskStepPill, { opacity: 1, y: 0, duration: 0.06 }, 0.20);

      // Stop 01 -> Stop 02 (0.45..0.64 plateau): Glide slab left mirrored, timer lifts & counts down
      tl.to(step01Ref.current, { opacity: 0, y: -20, duration: 0.07 }, 0.34)
        .to(tasksLayer, { z: 0, scale: 1, duration: 0.07 }, 0.34)
        .to(tasksGlow, { opacity: 0, duration: 0.07 }, 0.34)
        .to([timerLayer, analyticsLayer], { opacity: 1, duration: 0.06 }, 0.36)
        .to(slab, { x: getLeftX, rotationY: 16, rotationX: 7, duration: 0.11 }, 0.36)
        .to(step02Ref.current, { opacity: 1, y: 0, duration: 0.08 }, 0.43)
        .to(timerLayer, { z: 66, scale: 1.06, duration: 0.09 }, 0.43)
        .to(timerGlow, { opacity: 1, duration: 0.09 }, 0.43)
        .to([tasksLayer, analyticsLayer], { opacity: 0.44, duration: 0.09 }, 0.43);

      if (timerRingArc) tl.to(timerRingArc, { strokeDashoffset: 179, duration: 0.15 }, 0.44);
      if (timerCtaGlow) tl.to(timerCtaGlow, { opacity: 1, duration: 0.06 }, 0.45);
      if (timerLoggedPill) tl.to(timerLoggedPill, { opacity: 1, y: 0, duration: 0.05 }, 0.56);

      // Stop 02 -> Stop 03 (0.73..0.88 plateau): Glide slab right, bars & heatmap ignite
      tl.to(step02Ref.current, { opacity: 0, y: -20, duration: 0.07 }, 0.64)
        .to(timerLayer, { z: 0, scale: 1, duration: 0.07 }, 0.64)
        .to(timerGlow, { opacity: 0, duration: 0.07 }, 0.64)
        .to([tasksLayer, analyticsLayer], { opacity: 1, duration: 0.06 }, 0.66)
        .to(slab, { x: getRightX, rotationY: -16, rotationX: 7, duration: 0.11 }, 0.66)
        .to(step03Ref.current, { opacity: 1, y: 0, duration: 0.08 }, 0.72)
        .to(analyticsLayer, { z: 60, scale: 1.045, duration: 0.09 }, 0.72)
        .to(analyticsGlow, { opacity: 1, duration: 0.09 }, 0.72)
        .to([tasksLayer, timerLayer], { opacity: 0.44, duration: 0.09 }, 0.72);

      if (barSurges.length) {
        tl.to(barSurges, { opacity: 1, scaleY: 1, duration: 0.09, stagger: 0.02 }, 0.73);
      }
      if (hmSurges.length) {
        tl.to(hmSurges, { opacity: 1, scale: 1, duration: 0.07, stagger: 0.005 }, 0.74);
      }
      if (progDeltaPill) tl.to(progDeltaPill, { opacity: 1, y: 0, duration: 0.05 }, 0.76);
      if (streakDeltaPill) tl.to(streakDeltaPill, { opacity: 1, y: 0, duration: 0.05 }, 0.77);

      // Stop 03 -> End (0.88..0.98): Flatten centered, clear preview overlays, reveal Live Demo & Phone view
      tl.to(step03Ref.current, { opacity: 0, y: -20, duration: 0.06 }, 0.88)
        .to(analyticsLayer, { z: 0, scale: 1, duration: 0.07 }, 0.88)
        .to(analyticsGlow, { opacity: 0, duration: 0.07 }, 0.88)
        .to(
          [
            taskCheckFill,
            taskStrike,
            taskActiveRing,
            taskStepPill,
            timerCtaGlow,
            timerLoggedPill,
            progDeltaPill,
            streakDeltaPill,
          ].filter(Boolean),
          { opacity: 0, duration: 0.06 },
          0.89
        );

      if (taskRow1) tl.to(taskRow1, { opacity: 1, duration: 0.06 }, 0.89);
      if (timerRingArc) tl.to(timerRingArc, { strokeDashoffset: 0, duration: 0.07 }, 0.89);
      if (barSurges.length) tl.to(barSurges, { opacity: 0, scaleY: 0, duration: 0.06 }, 0.89);
      if (hmSurges.length) tl.to(hmSurges, { opacity: 0, duration: 0.06 }, 0.89);

      tl.to([tasksLayer, timerLayer], { opacity: 1, duration: 0.06 }, 0.89)
        .to(edge, { opacity: 0, duration: 0.08 }, 0.89)
        .to(
          slab,
          { x: getEndX, y: 34, scale: getEndScale, rotationY: 0, rotationX: 0, duration: 0.09 },
          0.89
        )
        .to(demoHeadRef.current, { opacity: 1, y: 0, duration: 0.07 }, 0.92);

      if (phoneEl) {
        tl.to(phoneEl, { opacity: 1, x: 0, duration: 0.07 }, 0.93);
      }

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', syncInitialState);
        tl.kill();
      };
    });

    mm.add('(max-width: 768px), (prefers-reduced-motion: reduce)', () => {
      interactiveRef.current = true;
      setDemoInteractive(true);
      gsap.set(
        [
          slab,
          edge,
          tasksLayer,
          timerLayer,
          analyticsLayer,
          taskCheckFill,
          taskStrike,
          taskRow1,
          taskActiveRing,
          taskStepPill,
          timerRingArc,
          timerCtaGlow,
          timerLoggedPill,
          progDeltaPill,
          streakDeltaPill,
          ...barSurges,
          ...hmSurges,
        ].filter(Boolean),
        { clearProps: 'all' }
      );
      gsap.set(
        [heroCopyRef.current, step01Ref.current, step02Ref.current, step03Ref.current, demoHeadRef.current],
        { clearProps: 'all' }
      );
      if (scrollCueRef.current) gsap.set(scrollCueRef.current, { clearProps: 'all' });
      if (journeyRailRef.current) gsap.set(journeyRailRef.current, { clearProps: 'all' });
      if (phoneEl) gsap.set(phoneEl, { clearProps: 'all' });
    });

    return () => mm.revert();
  }, []);

  const currentW = getCurrentWeek(roadmap.weeks);
  const weekTasks = roadmap.tasks.filter((t) => t.week === currentW.n);

  const handleToggleTask = (task) => {
    setState((s) => {
      const prev = s.taskProgress?.[task.id] || {
        status: 'Not Started',
        actualHours: 0,
        evidenceLink: '',
      };
      const done = prev.status === 'Completed';
      return {
        ...s,
        taskProgress: {
          ...(s.taskProgress || {}),
          [task.id]: {
            ...prev,
            status: done ? 'Not Started' : 'Completed',
            completedDate: done ? null : day(),
          },
        },
      };
    });
  };

  const handleSelectPreset = (mins) => {
    setTimerRunning(false);
    setTimerPreset(mins);
    setTimerSeconds(mins * 60);
  };

  const handleToggleTimer = () => {
    if (timerSeconds === 0) {
      setTimerSeconds(timerPreset * 60);
    }
    setTimerRunning((r) => !r);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(timerPreset * 60);
  };

  const handleFinishTimer = () => {
    const elapsedSeconds = timerPreset * 60 - timerSeconds;
    const loggedMins =
      elapsedSeconds >= 60 ? Math.round(elapsedSeconds / 60) : timerPreset;
    const hours = Number((loggedMins / 60).toFixed(2));
    const targetTask =
      weekTasks.find((t) => state.taskProgress?.[t.id]?.status !== 'Completed') || weekTasks[0];

    appendStudySession(setState, {
      task: targetTask,
      taskTopic: targetTask?.topic || 'Focused study block',
      weekNumber: currentW.n,
      track: targetTask?.track || roadmap.dropdowns.tracks[0],
      hours,
      status: 'Completed',
      date: day(),
      notes: `${timerPreset}m timer focus block`,
    });

    setTimerRunning(false);
    setTimerSeconds(timerPreset * 60);
  };

  const handleLoadSample = () => {
    setTimerRunning(false);
    setTimerPreset(25);
    setTimerSeconds(25 * 60);
    loadSample();
  };

  const handleResetDemo = () => {
    setTimerRunning(false);
    setTimerPreset(25);
    setTimerSeconds(25 * 60);
    resetDemo();
  };

  const handleScrollDemo = (e) => {
    e.preventDefault();
    scrollToJourneyBeat(1, 'live-demo');
  };

  const handleSelectExplorerPage = (tabId) => {
    setDemoTab(tabId);
    scrollToJourneyBeat(1, 'live-demo');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={shellRef} className="lp-shell" data-theme={theme}>
        <div className="lp-grid-bg" aria-hidden="true">
          <div className="lp-grid-cell-highlight" />
        </div>

        <LandingNav theme={theme} onToggleTheme={toggleTheme} />

        <main className={`lp-main ${fullscreen ? 'is-demo-fullscreen' : ''}`}>
          <section
            ref={stageRef}
            className={`lp-stage-section ${fullscreen ? 'is-fullscreen' : ''}`}
            aria-label="RoadPulse interactive showcase"
          >
            <div className={`lp-stage-viewport ${fullscreen ? 'is-fullscreen' : ''}`}>
              <div className="lp-stage-corner is-tl" aria-hidden="true" />
              <div className="lp-stage-corner is-tr" aria-hidden="true" />
              <div className="lp-stage-corner is-bl" aria-hidden="true" />
              <div className="lp-stage-corner is-br" aria-hidden="true" />

              <div ref={heroCopyRef} className="lp-lane-left lp-step-hero">
                <motion.div
                  className="lp-hero-eyebrow"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, ease: HERO_EASE }}
                >
                  <span className="lp-live-dot" aria-hidden="true" />
                  <span>LOCAL-FIRST STUDY WORKSPACE</span>
                </motion.div>

                <motion.h1
                  className="lp-hero-title"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.05, ease: HERO_EASE }}
                >
                  Know what
                  <br />
                  to do next<span className="lp-mint-dot">.</span>
                </motion.h1>

                <motion.p
                  className="lp-hero-sub"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.1, ease: HERO_EASE }}
                >
                  Follow any learning roadmap without scattered sheets. Pick your next step, run a
                  focus block, and keep momentum.
                </motion.p>

                <motion.div
                  className="lp-hero-actions"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.15, ease: HERO_EASE }}
                >
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.15 }}>
                    <Link to="/app" className="btn btn-primary lp-hero-btn">
                      <span>Get started</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </motion.div>
                  <motion.a
                    href="#live-demo"
                    className="btn btn-secondary lp-hero-btn"
                    onClick={handleScrollDemo}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                  >
                    Try the demo
                  </motion.a>
                </motion.div>

                <motion.div
                  className="lp-hero-specs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.22, ease: HERO_EASE }}
                >
                  <span className="lp-hero-spec">
                    <CheckCircleIcon />
                    <span>3-task daily queue</span>
                  </span>
                  <span className="lp-hero-spec">
                    <TimerIcon />
                    <span>25 / 45 / 60m timer</span>
                  </span>
                  <span className="lp-hero-spec">
                    <FlameIcon />
                    <span>Streak + JSON export</span>
                  </span>
                </motion.div>
              </div>

              <div
                ref={step01Ref}
                id="how-it-works"
                className="lp-lane-left lp-journey-copy"
                aria-label="Step 1"
              >
                <span className="lp-step-kicker">{JOURNEY_STEPS[0].kicker}</span>
                <h2 className="lp-step-title">{JOURNEY_STEPS[0].title}</h2>
                <p className="lp-step-body">{JOURNEY_STEPS[0].body}</p>
                <div className="lp-step-chips">
                  {JOURNEY_STEPS[0].chips.map((chip) => (
                    <span key={chip} className="lp-step-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div ref={step02Ref} className="lp-lane-right lp-journey-copy" aria-label="Step 2">
                <span className="lp-step-kicker">{JOURNEY_STEPS[1].kicker}</span>
                <h2 className="lp-step-title">{JOURNEY_STEPS[1].title}</h2>
                <p className="lp-step-body">{JOURNEY_STEPS[1].body}</p>
                <div className="lp-step-chips">
                  {JOURNEY_STEPS[1].chips.map((chip) => (
                    <span key={chip} className="lp-step-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div ref={step03Ref} className="lp-lane-left lp-journey-copy" aria-label="Step 3">
                <span className="lp-step-kicker">{JOURNEY_STEPS[2].kicker}</span>
                <h2 className="lp-step-title">{JOURNEY_STEPS[2].title}</h2>
                <p className="lp-step-body">{JOURNEY_STEPS[2].body}</p>
                <div className="lp-step-chips">
                  {JOURNEY_STEPS[2].chips.map((chip) => (
                    <span key={chip} className="lp-step-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div ref={demoHeadRef} id="live-demo" className="lp-demo-head">
                <div className="lp-demo-head-row">
                  <h2 className="lp-demo-title">Try RoadPulse right here. No sign-up.</h2>
                  <div className="lp-demo-controls" role="group" aria-label="Demo workspace controls">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      className="btn btn-secondary lp-demo-ctrl-btn"
                      onClick={handleLoadSample}
                    >
                      Sample data
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      className="btn btn-secondary lp-demo-ctrl-btn"
                      onClick={handleResetDemo}
                    >
                      Reset demo
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      className="btn btn-secondary lp-demo-ctrl-btn"
                      aria-pressed={fullscreen}
                      onClick={() => setFullscreen((f) => !f)}
                    >
                      {fullscreen ? 'Exit full screen' : 'Full screen'}
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className={`lp-dash-anchor ${fullscreen ? 'is-fullscreen' : ''}`}>
                {!fullscreen && <div className="lp-slab-aura" aria-hidden="true" />}

                <DashboardStage
                  ref={dashboardRef}
                  interactive={demoInteractive || fullscreen}
                  fullscreen={fullscreen}
                  onToggleFullscreen={() => setFullscreen((f) => !f)}
                  onLoadSample={handleLoadSample}
                  onResetDemo={handleResetDemo}
                  roadmap={roadmap}
                  state={state}
                  setState={setState}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  journeyBeat={journeyBeat}
                  activeTab={demoTab}
                  onSelectTab={setDemoTab}
                  onToggleTask={handleToggleTask}
                  timerPreset={timerPreset}
                  onSelectPreset={handleSelectPreset}
                  timerSeconds={timerSeconds}
                  timerRunning={timerRunning}
                  onToggleTimer={handleToggleTimer}
                  onResetTimer={handleResetTimer}
                  onFinishTimer={handleFinishTimer}
                  onOpenTaskDetail={(t) => setDetailTask(t)}
                  onOpenLogSession={(t, existing = null) => {
                    setSessionTask(t);
                    setEditingSession(existing);
                    setSessionOpen(true);
                  }}
                  onAddDsa={() => {
                    setEditingDsa(null);
                    setDsaOpen(true);
                  }}
                  onEditDsa={(p) => {
                    setEditingDsa(p);
                    setDsaOpen(true);
                  }}
                  onAddResource={() => {
                    setEditingResource(null);
                    setResourceOpen(true);
                  }}
                  onEditResource={(r) => {
                    setEditingResource(r);
                    setResourceOpen(true);
                  }}
                  onAddProject={() => {
                    setEditingProject(null);
                    setProjectOpen(true);
                  }}
                  onEditProject={(p) => {
                    setEditingProject(p);
                    setProjectOpen(true);
                  }}
                  onEditSkill={(sk) => setEditingSkill(sk)}
                  onAddApplication={() => {
                    setEditingInternship(null);
                    setInternshipOpen(true);
                  }}
                  onEditApplication={(item) => {
                    setEditingInternship(item);
                    setInternshipOpen(true);
                  }}
                />

                {!fullscreen && (
                  <DemoPhoneView
                    ref={phoneRef}
                    roadmap={roadmap}
                    state={state}
                    activeTab={demoTab}
                    onSelectTab={setDemoTab}
                    onToggleTask={handleToggleTask}
                    timerSeconds={timerSeconds}
                    timerRunning={timerRunning}
                    onToggleTimer={handleToggleTimer}
                    onResetTimer={handleResetTimer}
                    onFinishTimer={handleFinishTimer}
                  />
                )}
              </div>

              {!fullscreen && (
                <div ref={scrollCueRef} className="lp-scroll-cue-anchor">
                  <motion.button
                    type="button"
                    className="lp-scroll-cue"
                    aria-label="Scroll down to explore RoadPulse"
                    onClick={() => scrollToJourneyBeat(0.25, 'how-it-works')}
                    whileHover={{ y: 2 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <span className="lp-scroll-cue-label">Scroll</span>
                    <motion.span
                      className="lp-scroll-cue-arrow-stack"
                      animate={{ y: [0, 5, 0] }}
                      transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
                      aria-hidden="true"
                    >
                      <svg
                        className="lp-scroll-cue-chevron is-primary"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                      <motion.svg
                        className="lp-scroll-cue-chevron is-echo"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        animate={{ opacity: [0.25, 0.85, 0.25] }}
                        transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </motion.svg>
                    </motion.span>
                  </motion.button>
                </div>
              )}

              {!fullscreen && (
                <nav
                  ref={journeyRailRef}
                  className="lp-journey-rail"
                  aria-label="Guided tour steps"
                >
                  {JOURNEY_BEATS.map((beat, idx) => {
                    const active = journeyBeat === idx;
                    return (
                      <button
                        key={beat.id}
                        type="button"
                        className={`lp-rail-btn ${active ? 'is-active' : ''}`}
                        aria-current={active ? 'step' : undefined}
                        onClick={() => scrollToJourneyBeat(beat.progress, beat.id)}
                      >
                        {active && (
                          <motion.span
                            layoutId="lp-rail-active"
                            className="lp-rail-pill-bg"
                            transition={{ type: 'spring', stiffness: 390, damping: 32 }}
                          />
                        )}
                        <span className="lp-rail-label">{beat.label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>
          </section>

          <WorkspaceExplorer
            roadmap={roadmap}
            state={state}
            activeTab={demoTab}
            onSelectDemoPage={handleSelectExplorerPage}
          />

          <AboutSection />

          <FaqSection />
          <CtaSection />
        </main>

        <LandingFooter />

        <TaskDetailModal
          task={detailTask}
          state={state}
          setState={setState}
          dropdowns={roadmap.dropdowns}
          onClose={() => setDetailTask(null)}
          onLogSession={(t) => {
            setSessionTask(t);
            setEditingSession(null);
            setSessionOpen(true);
          }}
          onStartFocus={() => {
            setDemoTab('Today');
            setTimerRunning(true);
          }}
        />

        <LogSessionModal
          open={sessionOpen}
          onClose={() => {
            setSessionOpen(false);
            setEditingSession(null);
          }}
          initialTask={sessionTask}
          initialSession={editingSession}
          weekTasks={weekTasks}
          state={state}
          setState={setState}
        />

        <LogDsaModal
          open={dsaOpen}
          onClose={() => {
            setDsaOpen(false);
            setEditingDsa(null);
          }}
          initialProblem={editingDsa}
          dropdowns={roadmap.dropdowns}
          setState={setState}
          isDemo
        />

        <AddResourceModal
          open={resourceOpen}
          onClose={() => {
            setResourceOpen(false);
            setEditingResource(null);
          }}
          initialResource={editingResource}
          dropdowns={roadmap.dropdowns}
          categories={roadmap.dropdowns.tracks}
          setState={setState}
          isDemo
        />

        <EditProjectModal
          open={projectOpen}
          project={editingProject}
          saved={
            editingProject && !editingProject.isCustom
              ? state.projectProgress?.[editingProject.id]
              : null
          }
          dropdowns={roadmap.dropdowns}
          onClose={() => {
            setProjectOpen(false);
            setEditingProject(null);
          }}
          setState={setState}
          isDemo
        />

        <EditSkillModal
          skill={editingSkill}
          saved={editingSkill ? state.skillProgress?.[editingSkill.id] : null}
          dropdowns={roadmap.dropdowns}
          onClose={() => setEditingSkill(null)}
          setState={setState}
        />

        <InternshipModal
          open={internshipOpen}
          onClose={() => {
            setInternshipOpen(false);
            setEditingInternship(null);
          }}
          initialItem={editingInternship}
          dropdowns={roadmap.dropdowns}
          setState={setState}
          isDemo
        />
      </div>
    </MotionConfig>
  );
}
