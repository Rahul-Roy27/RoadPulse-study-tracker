import { Component, Suspense, lazy, useEffect, useState } from 'react';

const AmbientScene = lazy(() => import('./AmbientScene.jsx'));

function checkWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return true;
  } catch {
    return false;
  }
}

class AmbientErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally silent fallback to solid background if WebGL or chunk loading fails
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function AmbientBackground({ theme = 'dark' }) {
  const isDark = theme !== 'light';
  const [hasEnteredDark, setHasEnteredDark] = useState(() => isDark);
  const [mounted, setMounted] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [paused, setPaused] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(max-width: 768px)').matches
      : false
  );

  useEffect(() => {
    if (isDark && !hasEnteredDark) {
      setHasEnteredDark(true);
    }
  }, [isDark, hasEnteredDark]);

  // Defer WebGL check until dark mode is actually needed, and keep context warm once created
  useEffect(() => {
    if (!hasEnteredDark) return;
    setMounted(true);
    setWebglReady(checkWebGLSupport());
  }, [hasEnteredDark]);

  useEffect(() => {
    if (!hasEnteredDark) return undefined;

    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 768px)');
    const onMotion = (e) => setReducedMotion(e.matches);
    const onMobile = (e) => setIsMobile(e.matches);

    setReducedMotion(motionMq.matches);
    setIsMobile(mobileMq.matches);

    motionMq.addEventListener('change', onMotion);
    mobileMq.addEventListener('change', onMobile);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      motionMq.removeEventListener('change', onMotion);
      mobileMq.removeEventListener('change', onMobile);
    };
  }, [hasEnteredDark]);

  if (!hasEnteredDark || !mounted || !webglReady) {
    return null;
  }

  return (
    <div className={`ambient-bg ${isDark ? '' : 'is-hidden'}`} aria-hidden="true">
      <AmbientErrorBoundary>
        <Suspense fallback={null}>
          <AmbientScene
            paused={paused || !isDark}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            onContextLost={() => setWebglReady(false)}
          />
        </Suspense>
      </AmbientErrorBoundary>
    </div>
  );
}
