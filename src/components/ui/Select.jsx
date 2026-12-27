import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../../lib/motion.js';

export function Select({
  value,
  onChange,
  options,
  ariaLabel,
  className = '',
  placeholder = 'Select',
}) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [coords, setCoords] = useState(null);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const items = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string'
          ? { value: opt, label: opt }
          : { value: opt.value, label: opt.label, meta: opt.meta }
      ),
    [options]
  );

  const selectedIndex = Math.max(
    0,
    items.findIndex((i) => i.value === value)
  );
  const selectedItem = items.find((i) => i.value === value);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const minWidth = Math.max(rect.width, 168);
    const maxWidth = Math.min(window.innerWidth - 16, Math.max(minWidth, rect.width));
    const left = Math.min(rect.left, window.innerWidth - maxWidth - 8);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < 210 && spaceAbove > spaceBelow;

    setCoords({
      left: Math.max(8, left),
      width: maxWidth,
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      maxHeight: Math.min(248, (openUp ? spaceAbove : spaceBelow) - 14),
      openUp,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    setActiveIdx(selectedIndex);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !coords || !menuRef.current) return undefined;
    const selectedEl = menuRef.current.querySelector('.rp-select-option.is-selected');
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(menuRef.current, {
          y: coords.openUp ? 6 : -6,
          scaleY: 0.96,
          opacity: 0,
          duration: 0.18,
          ease: 'power3.out',
          transformOrigin: coords.openUp ? 'bottom center' : 'top center',
          clearProps: 'transform,opacity',
        });

        const opts = gsap.utils.toArray('.rp-select-option', menuRef.current).slice(0, 8);
        if (opts.length) {
          gsap.from(opts, {
            y: coords.openUp ? 4 : -4,
            opacity: 0,
            duration: 0.15,
            stagger: 0.014,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        }
      });
    }, menuRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [open, Boolean(coords)]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleScrollOrResize = (e) => {
      if (menuRef.current && e?.target && menuRef.current.contains(e.target)) {
        return;
      }
      setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open]);

  const pickItem = (item) => {
    onChange(item.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + items.length) % items.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(items.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (items[activeIdx]) pickItem(items[activeIdx]);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`rp-select-trigger ${open ? 'is-open' : ''} ${className}`.trim()}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
      >
        <span className="rp-select-value">{selectedItem ? selectedItem.label : placeholder}</span>
        <svg
          className="rp-select-chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open &&
        coords &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            className="rp-select-menu"
            style={{
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              maxHeight: `${Math.max(120, coords.maxHeight)}px`,
            }}
          >
            {items.map((item, idx) => {
              const isSelected = item.value === value;
              const isActive = idx === activeIdx;
              return (
                <li key={item.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    className={`rp-select-option ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-active' : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pickItem(item);
                    }}
                  >
                    <span className="rp-select-opt-label">{item.label}</span>
                    {item.meta && <span className="rp-select-opt-meta">{item.meta}</span>}
                    {isSelected && (
                      <svg
                        className="rp-select-check"
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </>
  );
}
