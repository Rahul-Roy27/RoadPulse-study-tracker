import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_QUERY = '(prefers-reduced-motion: no-preference)';

/**
 * Runs a component-scoped GSAP setup inside useLayoutEffect using gsap.context()
 * and gsap.matchMedia(), automatically reverting all tweens and ScrollTriggers.
 */
export function useGsapScope(scopeRef, setup, deps = []) {
  useLayoutEffect(() => {
    const scope = scopeRef?.current;
    if (!scope) return undefined;

    const q = gsap.utils.selector(scope);
    const mm = gsap.matchMedia();
    const ctx = gsap.context((self) => {
      const contextSafe = (fn) => self.add(fn);
      setup({ q, mm, ctx: self, contextSafe, scope });
    }, scope);

    return () => {
      mm.revert();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Runs a GSAP animation only when prefers-reduced-motion is not set.
 */
export function withMotion(mm, fn, query = REDUCED_QUERY) {
  mm.add(query, fn);
}

/**
 * Staggers a set of above-the-fold elements in smoothly and clears inline props.
 */
export function staggerEnter(targets, opts = {}) {
  const els = gsap.utils.toArray(targets);
  if (!els.length) return null;
  const {
    y = 10,
    x = 0,
    scale = 1,
    duration = 0.28,
    stagger = 0.04,
    ease = 'power3.out',
    delay = 0,
  } = opts;

  return gsap.from(els, {
    x,
    y,
    scale,
    opacity: 0,
    duration,
    delay,
    ease,
    stagger: gsap.utils.distribute({ base: 0, each: stagger, ease: 'power1.out' }),
    clearProps: 'transform,opacity',
  });
}

/**
 * Reveals below-the-fold or list elements via ScrollTrigger.batch without
 * a pre-entrance opacity flash.
 */
export function batchReveal(targets, opts = {}) {
  const els = gsap.utils.toArray(targets);
  if (!els.length) return [];

  const {
    scroller = null,
    y = 12,
    duration = 0.3,
    stagger = 0.035,
    batchMax = 8,
    interval = 0.05,
    start = 'top 96%',
    once = true,
  } = opts;

  gsap.set(els, { opacity: 0, y });

  const triggers = ScrollTrigger.batch(els, {
    ...(scroller ? { scroller } : {}),
    interval,
    batchMax,
    start,
    once,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration,
        ease: 'power3.out',
        stagger: gsap.utils.distribute({ base: 0, each: stagger, ease: 'power1.out' }),
        overwrite: true,
        clearProps: 'transform,opacity',
      });
    },
  });

  ScrollTrigger.refresh();
  return triggers;
}

/**
 * Animates horizontal progress bars from scaleX 0 to 1.
 */
export function animateBars(targets, opts = {}) {
  const els = gsap.utils.toArray(targets);
  if (!els.length) return null;
  const { duration = 0.5, amount = 0.22 } = opts;

  return gsap.from(els, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration,
    ease: 'power3.out',
    stagger: gsap.utils.distribute({ amount, ease: 'power2.out' }),
    clearProps: 'transform',
  });
}

/**
 * Animates heatmap cells in a smooth start-to-end wave.
 */
export function animateHeatmap(targets, opts = {}) {
  const els = gsap.utils.toArray(targets);
  if (!els.length) return null;
  const { duration = 0.24, amount = 0.26 } = opts;

  return gsap.from(els, {
    opacity: 0,
    scale: 0.72,
    duration,
    ease: 'power2.out',
    stagger: gsap.utils.distribute({ amount, from: 'start', ease: 'power2.out' }),
    clearProps: 'transform,opacity',
  });
}

/**
 * Syncs a `--scroll-elev` CSS variable (0..1) on a target element as a container scrolls.
 */
export function bindScrollElevation(scrollerEl, targetEl, distance = 48) {
  if (!scrollerEl || !targetEl) return null;
  const clamp01 = gsap.utils.clamp(0, 1);

  return ScrollTrigger.create({
    scroller: scrollerEl,
    start: 0,
    end: distance,
    onUpdate: (self) => {
      targetEl.style.setProperty('--scroll-elev', clamp01(self.progress).toFixed(3));
    },
  });
}

export { gsap, ScrollTrigger };
