import { flushSync } from 'react-dom';

const state = {
  activeTransition: null,
  transitionAnim: null,
};

/**
 * Switches `data-theme` (`dark` | `light`) using a circular View Transition
 * centered on the trigger element, falling back smoothly when unsupported.
 */
export function runThemeTransition({ event, onApply, fallbackSelector = '.theme-toggle-btn' }) {
  const current =
    document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const nextTheme = current === 'light' ? 'dark' : 'light';

  const applyTheme = () => {
    document.documentElement.setAttribute('data-theme', nextTheme);
    onApply?.(nextTheme);
  };

  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || typeof document.startViewTransition !== 'function') {
    if (!reduceMotion) {
      document.documentElement.classList.add('theme-fading');
      window.setTimeout(() => document.documentElement.classList.remove('theme-fading'), 380);
    }
    applyTheme();
    return nextTheme;
  }

  if (state.transitionAnim) {
    state.transitionAnim.cancel();
    state.transitionAnim = null;
  }
  if (state.activeTransition) {
    try {
      state.activeTransition.skipTransition();
    } catch {
      // Ignore already-finished transition
    }
    state.activeTransition = null;
  }

  const triggerEl =
    event?.currentTarget instanceof Element
      ? event.currentTarget
      : document.querySelector(fallbackSelector);
  const rect = triggerEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.5;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.5;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => {
    flushSync(applyTheme);
  });
  state.activeTransition = transition;

  transition.ready
    .then(() => {
      if (state.activeTransition !== transition) return;
      state.transitionAnim = document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 460,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {});

  transition.finished.finally(() => {
    if (state.activeTransition === transition) {
      state.activeTransition = null;
      state.transitionAnim = null;
    }
  });

  return nextTheme;
}
