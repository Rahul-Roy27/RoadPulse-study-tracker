import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const RIBBON_VERTEX = /* glsl */ `
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIBBON_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
  }
`;

const COLOR_EDGE = new THREE.Color('#134639');
const COLOR_MID = new THREE.Color('#1d725b');
const COLOR_PINCH = new THREE.Color('#3be0a6');
const TMP_COLOR = new THREE.Color();

/**
 * Computes a point along one of two sculpted edge ribbons in 3D view space,
 * matching the pinched emerald hairline wave look across desktop & mobile.
 */
function sampleRibbonPoint(out, kind, u, t, vw, vh, phase, px = 0, py = 0) {
  const waveX = Math.sin(t * 3.8 - phase * 0.9 + u * 0.65) * 0.018 * Math.sin(Math.PI * t);
  const waveY = Math.cos(t * 4.2 - phase * 1.1 + u * 0.55) * 0.026 * Math.sin(Math.PI * t);
  const breathe = 1 + Math.sin(phase * 0.7) * 0.14;
  const isPortrait = vw < vh;
  const parallaxX = px * 0.024 * vw;
  const parallaxY = py * 0.024 * vh;

  if (kind === 'topRight') {
    // Sweeps along top-right edge and curves down the right border
    const p0x = (isPortrait ? 0.02 : 0.04) * vw;
    const p0y = 0.56 * vh;
    const p1x = ((isPortrait ? 0.24 : 0.26) + Math.sin(phase * 0.5) * 0.022) * vw;
    const p1y = ((isPortrait ? 0.40 : 0.36) + Math.cos(phase * 0.45) * 0.022) * vh;
    const p2x = ((isPortrait ? 0.44 : 0.46) + Math.cos(phase * 0.4) * 0.018) * vw;
    const p2y = ((isPortrait ? 0.26 : 0.21) + Math.sin(phase * 0.55) * 0.02) * vh;
    const p3x = 0.58 * vw;
    const p3y = (isPortrait ? 0.06 : -0.04) * vh;

    const omt = 1 - t;
    const bx =
      omt * omt * omt * p0x +
      3 * omt * omt * t * p1x +
      3 * omt * t * t * p2x +
      t * t * t * p3x;
    const by =
      omt * omt * omt * p0y +
      3 * omt * omt * t * p1y +
      3 * omt * t * t * p2y +
      t * t * t * p3y;
    const bz = -0.7 + Math.sin(t * Math.PI + phase * 0.4) * 0.55 + py * 0.25;

    // Ribbon width & helical twist create the crisp pinched waist near t ≈ 0.52
    const pinchT = 0.52 + Math.sin(phase * 0.45) * 0.035 + px * 0.035;
    const twistAngle = (t - pinchT) * 2.45 + Math.sin(phase * 0.65) * 0.32 + py * 0.22;
    const spread =
      (isPortrait ? 0.09 : 0.115) *
      Math.min(vw, vh) *
      breathe *
      (0.28 + Math.abs(t - pinchT) * 1.45);
    const radial = Math.sin(twistAngle) * spread;
    const depthOffset = Math.cos(twistAngle) * spread * 0.45;

    out.x = bx + waveX * vw + parallaxX + u * (radial * 0.65);
    out.y = by + waveY * vh + parallaxY + u * (radial * 0.78);
    out.z = bz + u * depthOffset;
  } else if (kind === 'topLeft') {
    // Balances the left/upper-left gutter past the sidebar on desktop and left edge on mobile
    const p0x = (isPortrait ? -0.04 : -0.34) * vw;
    const p0y = 0.56 * vh;
    const p1x = ((isPortrait ? -0.26 : -0.22) + Math.cos(phase * 0.46) * 0.022) * vw;
    const p1y = ((isPortrait ? 0.36 : 0.32) + Math.sin(phase * 0.5) * 0.022) * vh;
    const p2x = ((isPortrait ? -0.44 : -0.26) + Math.sin(phase * 0.42) * 0.02) * vw;
    const p2y = ((isPortrait ? 0.18 : 0.12) + Math.cos(phase * 0.54) * 0.022) * vh;
    const p3x = (isPortrait ? -0.58 : -0.42) * vw;
    const p3y = (isPortrait ? -0.04 : -0.14) * vh;

    const omt = 1 - t;
    const bx =
      omt * omt * omt * p0x +
      3 * omt * omt * t * p1x +
      3 * omt * t * t * p2x +
      t * t * t * p3x;
    const by =
      omt * omt * omt * p0y +
      3 * omt * omt * t * p1y +
      3 * omt * t * t * p2y +
      t * t * t * p3y;
    const bz = -0.65 + Math.cos(t * Math.PI + phase * 0.38) * 0.52 - px * 0.2;

    const pinchT = 0.48 + Math.cos(phase * 0.42) * 0.035 - px * 0.035;
    const twistAngle = (t - pinchT) * 2.4 + Math.cos(phase * 0.62) * 0.32 - py * 0.22;
    const spread =
      (isPortrait ? 0.08 : 0.10) *
      Math.min(vw, vh) *
      breathe *
      (0.26 + Math.abs(t - pinchT) * 1.45);
    const radial = Math.sin(twistAngle) * spread;
    const depthOffset = Math.cos(twistAngle) * spread * 0.45;

    out.x = bx - waveX * vw + parallaxX + u * (radial * 0.65);
    out.y = by + waveY * vh + parallaxY + u * (radial * 0.78);
    out.z = bz + u * depthOffset;
  } else {
    // Bottom sweeping wave: lower-left fan -> pinched emerald waist -> rising right edge fan
    const p0x = -0.58 * vw;
    const p0y = (isPortrait ? -0.34 : -0.26) * vh;
    const p1x = ((isPortrait ? -0.08 : -0.06) + Math.sin(phase * 0.42) * 0.025) * vw;
    const p1y = ((isPortrait ? -0.41 : -0.38) + Math.cos(phase * 0.52) * 0.028) * vh;
    const p2x = ((isPortrait ? 0.26 : 0.24) + Math.cos(phase * 0.48) * 0.022) * vw;
    const p2y = ((isPortrait ? -0.34 : -0.30) + Math.sin(phase * 0.58) * 0.026) * vh;
    const p3x = 0.58 * vw;
    const p3y = (isPortrait ? -0.08 : -0.04) * vh;

    const omt = 1 - t;
    const bx =
      omt * omt * omt * p0x +
      3 * omt * omt * t * p1x +
      3 * omt * t * t * p2x +
      t * t * t * p3x;
    const by =
      omt * omt * omt * p0y +
      3 * omt * omt * t * p1y +
      3 * omt * t * t * p2y +
      t * t * t * p3y;
    const bz = -0.5 + Math.cos((t - 0.55) * Math.PI + phase * 0.35) * 0.6 - py * 0.25;

    const pinchT = 0.64 + Math.cos(phase * 0.42) * 0.035 + px * 0.035;
    const twistAngle = (t - pinchT) * 2.65 + Math.cos(phase * 0.6) * 0.32 - py * 0.22;
    const fanShape = 0.14 + Math.pow(Math.abs(t - pinchT), 1.05) * 1.65;
    const spread = (isPortrait ? 0.115 : 0.14) * Math.min(vw, vh) * breathe * fanShape;

    out.x = bx + waveX * vw + parallaxX + u * (Math.cos(twistAngle) * spread * 0.26);
    out.y = by + waveY * vh + parallaxY + u * (Math.sin(twistAngle) * spread);
    out.z = bz + u * Math.cos(twistAngle) * spread * 0.55;
  }

  // Gentle local cursor repulsion when the pointer glides near a ribbon
  if (px !== 0 || py !== 0) {
    const cx = px * vw * 0.5;
    const cy = py * vh * 0.5;
    const dx = out.x - cx;
    const dy = out.y - cy;
    const radius = Math.min(vw, vh) * 0.34;
    const distSq = (dx * dx + dy * dy) / (radius * radius);
    if (distSq < 3.5) {
      const len = Math.hypot(dx, dy) || 1;
      const force = Math.exp(-distSq) * radius * 0.14;
      out.x += (dx / len) * force;
      out.y += (dy / len) * force;
      out.z += Math.exp(-distSq) * 0.28;
    }
  }
}

function PointerDamp({ reducedMotion, pointerRef, targetPointerRef }) {
  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const damp = 1 - Math.exp(-3.6 * dt);
    pointerRef.current.x += (targetPointerRef.current.x - pointerRef.current.x) * damp;
    pointerRef.current.y += (targetPointerRef.current.y - pointerRef.current.y) * damp;
  });
  return null;
}

function RibbonMesh({ kind, strandCount, segments, reducedMotion, pointerRef }) {
  const viewport = useThree((s) => s.viewport);
  const vw = viewport.width;
  const vh = viewport.height;
  const phaseRef = useRef(0);
  const ptA = useMemo(() => ({ x: 0, y: 0, z: 0 }), []);

  const { geometry, material } = useMemo(() => {
    const vertCount = strandCount * segments * 2;
    const positions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const alphas = new Float32Array(vertCount);

    const pinchT = kind === 'topRight' ? 0.52 : kind === 'topLeft' ? 0.48 : 0.64;

    let ptr = 0;
    let cPtr = 0;
    let aPtr = 0;

    const writeVertex = (u, t) => {
      sampleRibbonPoint(ptA, kind, u, t, vw, vh, 0);
      positions[ptr++] = ptA.x;
      positions[ptr++] = ptA.y;
      positions[ptr++] = ptA.z;

      // Subtle emerald glow strongest around the pinched focal twist, fading cleanly at ends
      const endFade = Math.sin(Math.PI * t);
      const pinchFocus = Math.exp(-Math.pow((t - pinchT) * 3.1, 2));
      const strandCore = 1 - Math.abs(u) * 0.45;
      const alpha = (0.06 + pinchFocus * 0.24) * Math.pow(endFade, 0.65) * strandCore;

      if (pinchFocus > 0.35) {
        TMP_COLOR.lerpColors(COLOR_MID, COLOR_PINCH, (pinchFocus - 0.35) / 0.65);
      } else {
        TMP_COLOR.lerpColors(COLOR_EDGE, COLOR_MID, pinchFocus / 0.35);
      }

      colors[cPtr++] = TMP_COLOR.r;
      colors[cPtr++] = TMP_COLOR.g;
      colors[cPtr++] = TMP_COLOR.b;
      alphas[aPtr++] = alpha;
    };

    for (let s = 0; s < strandCount; s++) {
      const u = strandCount > 1 ? (s / (strandCount - 1)) * 2 - 1 : 0;
      for (let i = 0; i < segments; i++) {
        const t0 = i / segments;
        const t1 = (i + 1) / segments;
        writeVertex(u, t0);
        writeVertex(u, t1);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERTEX,
      fragmentShader: RIBBON_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    return { geometry: geo, material: mat };
    // Recreate vertex attributes only when topology or viewport changes
  }, [kind, strandCount, segments, vw, vh, ptA]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    phaseRef.current += dt * 0.55;
    const posAttr = geometry.getAttribute('position');
    const arr = posAttr.array;
    const phase = phaseRef.current;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    let ptr = 0;
    for (let s = 0; s < strandCount; s++) {
      const u = strandCount > 1 ? (s / (strandCount - 1)) * 2 - 1 : 0;
      for (let i = 0; i < segments; i++) {
        const t0 = i / segments;
        const t1 = (i + 1) / segments;
        sampleRibbonPoint(ptA, kind, u, t0, vw, vh, phase, px, py);
        arr[ptr++] = ptA.x;
        arr[ptr++] = ptA.y;
        arr[ptr++] = ptA.z;

        sampleRibbonPoint(ptA, kind, u, t1, vw, vh, phase, px, py);
        arr[ptr++] = ptA.x;
        arr[ptr++] = ptA.y;
        arr[ptr++] = ptA.z;
      }
    }
    posAttr.needsUpdate = true;
  });

  return <lineSegments geometry={geometry} material={material} frustumCulled={false} />;
}

export default function AmbientScene({ paused, reducedMotion, isMobile, onContextLost }) {
  const glCleanupRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const targetPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion || paused || isMobile) {
      targetPointerRef.current.x = 0;
      targetPointerRef.current.y = 0;
      return undefined;
    }

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetPointerRef.current.x = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
      targetPointerRef.current.y = Math.max(-1, Math.min(1, -((e.clientY / h) * 2 - 1)));
    };

    const onPointerLeave = () => {
      targetPointerRef.current.x = 0;
      targetPointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [reducedMotion, paused, isMobile]);

  useEffect(() => {
    return () => {
      if (glCleanupRef.current) {
        glCleanupRef.current();
        glCleanupRef.current = null;
      }
    };
  }, []);

  const strandCount = isMobile ? 9 : 16;
  const segments = isMobile ? 52 : 72;
  const frameloop = paused ? 'never' : reducedMotion ? 'demand' : 'always';

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={frameloop}
      camera={{ position: [0, 0, 10], fov: 42, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
        stencil: false,
        depth: false,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (e) => {
          e.preventDefault();
          onContextLost?.();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
        glCleanupRef.current = () => {
          canvas.removeEventListener('webglcontextlost', handleLost, false);
        };
      }}
    >
      <PointerDamp
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        targetPointerRef={targetPointerRef}
      />
      <RibbonMesh
        kind="topLeft"
        strandCount={strandCount}
        segments={segments}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
      <RibbonMesh
        kind="topRight"
        strandCount={strandCount}
        segments={segments}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
      <RibbonMesh
        kind="bottom"
        strandCount={strandCount}
        segments={segments}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
    </Canvas>
  );
}
