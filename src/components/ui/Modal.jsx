import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from '../../lib/motion.js';

export function Modal({ open, onClose, title, subtitle, children, width = 520 }) {
  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useLayoutEffect(() => {
    if (!open || !backdropRef.current || !panelRef.current) return undefined;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(backdropRef.current, {
          opacity: 0,
          duration: 0.18,
          ease: 'power2.out',
          clearProps: 'opacity',
        });
        gsap.from(panelRef.current, {
          y: 14,
          scale: 0.98,
          opacity: 0,
          duration: 0.24,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
    }, backdropRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      ref={backdropRef}
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        ref={panelRef}
        className="modal-panel"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title">{title}</h2>
            {subtitle && <p className="modal-sub">{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
