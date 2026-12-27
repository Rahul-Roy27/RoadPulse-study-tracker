import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { day } from '../../lib/dates.js';
import { gsap } from '../../lib/motion.js';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseIso(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m: m - 1, d };
}

function toIso(y, m, d) {
  const mm = String(m + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function formatDisplay(iso) {
  const p = parseIso(iso);
  if (!p) return '';
  return `${MONTHS_SHORT[p.m]} ${p.d}, ${p.y}`;
}

function buildMonthCells(viewYear, viewMonth) {
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();
  const cells = [];

  for (let i = firstDow - 1; i >= 0; i -= 1) {
    const d = daysInPrev - i;
    const prevDate = new Date(viewYear, viewMonth - 1, d);
    cells.push({
      iso: toIso(prevDate.getFullYear(), prevDate.getMonth(), d),
      dayNum: d,
      outside: true,
    });
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({
      iso: toIso(viewYear, viewMonth, d),
      dayNum: d,
      outside: false,
    });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    const nextDate = new Date(viewYear, viewMonth + 1, nextDay);
    cells.push({
      iso: toIso(nextDate.getFullYear(), nextDate.getMonth(), nextDay),
      dayNum: nextDay,
      outside: true,
    });
    nextDay += 1;
  }

  return cells;
}

export function DatePicker({
  value,
  onChange,
  ariaLabel,
  placeholder = 'dd-mm-yyyy',
  required = false,
  className = '',
}) {
  const todayIso = day();
  const initialParts = parseIso(value) || parseIso(todayIso);

  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState('days');
  const [viewYear, setViewYear] = useState(initialParts.y);
  const [viewMonth, setViewMonth] = useState(initialParts.m);
  const [coords, setCoords] = useState(null);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const cells = useMemo(() => buildMonthCells(viewYear, viewMonth), [viewYear, viewMonth]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(276, window.innerWidth - 16);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < 328 && spaceAbove > spaceBelow;

    setCoords({
      left,
      width,
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      maxHeight: Math.max(180, (openUp ? spaceAbove : spaceBelow) - 14),
      openUp,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    const target = parseIso(value) || parseIso(todayIso);
    setViewYear(target.y);
    setViewMonth(target.m);
    setViewMode('days');
    updatePosition();
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !coords || !menuRef.current) return undefined;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(menuRef.current, {
          y: coords.openUp ? 6 : -6,
          scale: 0.97,
          opacity: 0,
          duration: 0.16,
          ease: 'power3.out',
          transformOrigin: coords.openUp ? 'bottom center' : 'top center',
          clearProps: 'transform,opacity',
        });
      });
    }, menuRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [open, Boolean(coords)]);

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      setOpen(false);
    };

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScrollOrResize = (e) => {
      if (menuRef.current && e?.target && menuRef.current.contains(e.target)) return;
      setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open]);

  const stepMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectDate = (iso) => {
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const formatted = formatDisplay(value);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`rp-select-trigger rp-date-trigger ${open ? 'is-open' : ''} ${className}`.trim()}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`rp-select-value ${formatted ? '' : 'is-placeholder'}`}>
          {formatted || placeholder}
        </span>
        <svg
          className="rp-date-icon"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={menuRef}
            role="dialog"
            aria-label={ariaLabel || 'Choose date'}
            className="rp-date-menu"
            style={{
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              maxHeight: `${coords.maxHeight}px`,
            }}
          >
            <div className="rp-date-head">
              {viewMode === 'days' ? (
                <button
                  type="button"
                  className="rp-date-month-btn"
                  onClick={() => setViewMode('months')}
                >
                  <span>
                    {MONTHS_LONG[viewMonth]} {viewYear}
                  </span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  className="rp-date-month-btn"
                  onClick={() => setViewMode('days')}
                >
                  <span>{viewYear}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                </button>
              )}

              <div className="rp-date-nav">
                <button
                  type="button"
                  className="rp-date-nav-btn"
                  aria-label={viewMode === 'days' ? 'Previous month' : 'Previous year'}
                  onClick={() => (viewMode === 'days' ? stepMonth(-1) : setViewYear((y) => y - 1))}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="rp-date-nav-btn"
                  aria-label={viewMode === 'days' ? 'Next month' : 'Next year'}
                  onClick={() => (viewMode === 'days' ? stepMonth(1) : setViewYear((y) => y + 1))}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
            </div>

            {viewMode === 'days' ? (
              <>
                <div className="rp-date-weekdays" aria-hidden="true">
                  {WEEKDAYS.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>

                <div className="rp-date-grid">
                  {cells.map((cell) => {
                    const isSelected = cell.iso === value;
                    const isToday = cell.iso === todayIso;
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        className={`rp-date-cell ${cell.outside ? 'is-outside' : ''} ${
                          isToday ? 'is-today' : ''
                        } ${isSelected ? 'is-selected' : ''}`}
                        aria-label={cell.iso}
                        aria-pressed={isSelected}
                        onClick={() => selectDate(cell.iso)}
                      >
                        {cell.dayNum}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="rp-date-months">
                {MONTHS_SHORT.map((label, idx) => {
                  const isCurrent = idx === viewMonth;
                  return (
                    <button
                      key={label}
                      type="button"
                      className={`rp-date-month-cell ${isCurrent ? 'is-selected' : ''}`}
                      onClick={() => {
                        setViewMonth(idx);
                        setViewMode('days');
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="rp-date-foot">
              {!required ? (
                <button
                  type="button"
                  className="rp-date-foot-btn"
                  disabled={!value}
                  onClick={() => selectDate('')}
                >
                  Clear
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="rp-date-foot-btn is-today-btn"
                onClick={() => selectDate(todayIso)}
              >
                Today
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
