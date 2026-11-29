// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export function PillPopover({ text: text, sizes: sizes, label: n, className = '', children: children }) {
  let [open, setOpen] = useState(false),
    ref = useRef(null),
    hoverAt = useRef(0),
    l = useRef(0),
    u = useRef(0);
  return (
    useEffect(
      () => () => {
        (window.clearTimeout(l.current), window.clearTimeout(u.current));
      },
      [],
    ),
    useEffect(() => {
      let other = (e) => {
        e.detail !== n && setOpen(false);
      };
      return (
        window.addEventListener('v2-hover-open', other),
        () => window.removeEventListener('v2-hover-open', other)
      );
    }, [n]),
    useEffect(() => {
      if (!open) return;
      let down = (e) => {
          ref.current?.contains(e.target) || setOpen(false);
        },
        key = (e) => {
          e.key === 'Escape' && setOpen(false);
        };
      return (
        document.addEventListener('mousedown', down),
        document.addEventListener('keydown', key),
        () => {
          (document.removeEventListener('mousedown', down), document.removeEventListener('keydown', key));
        }
      );
    }, [open]),
    (
      <div
        className={'pill-select ' + className}
        ref={ref}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
            if ((window.clearTimeout(l.current), open)) return;
            u.current = window.setTimeout(() => {
              (window.dispatchEvent(
                new CustomEvent('v2-hover-open', {
                  detail: n,
                }),
              ),
                (hoverAt.current = Date.now()),
                setOpen(true));
            }, 120);
          }
        }}
        onPointerLeave={(e) => {
          (e.pointerType === 'mouse' || e.pointerType === 'pen') &&
            (window.clearTimeout(u.current), (l.current = window.setTimeout(() => setOpen(false), 400)));
        }}
      >
        <button
          type="button"
          className="pill-select-button"
          aria-label={n}
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen((e) => (e && Date.now() - hoverAt.current < 1200 ? true : !e))}
        >
          <span className="pill-select-sizer">
            {[text, ...sizes.filter((t) => t !== text)].map((e, t) => (
              <span key={e} className={t ? '' : 'current'} aria-hidden={t ? true : void 0}>
                {e.includes(': ') ? (
                  <>
                    {e.slice(0, e.indexOf(': ') + 2)}
                    <b>{e.slice(e.indexOf(': ') + 2)}</b>
                  </>
                ) : (
                  e
                )}
              </span>
            ))}
          </span>
          {__jsx(ChevronDown, {
            size: 14,
            strokeWidth: 1.6,
            'aria-hidden': 'true',
          })}
        </button>
        {open && <div className="pill-select-menu">{children(() => setOpen(false))}</div>}
      </div>
    )
  );
}

export const copyValue_3 = [
  {
    key: 'art',
    label: 'ארטים',
    all: 'כל הארטים',
    roles: ['ארט'],
  },
  {
    key: 'copy',
    label: 'קופירייטרים',
    all: 'כל הקופירייטרים',
    roles: ['קופירייטרים'],
  },
  {
    key: 'cd',
    label: 'מנהלי קריאייטיב',
    all: 'כל מנהלי הקריאייטיב',
    pill: 'מ.קריאייטיב',
    roles: ['מנהל קריאייטיב'],
  },
  {
    key: 'accounts',
    label: 'תקציבאות',
  },
  {
    key: 'social',
    label: 'סושיאל',
    all: 'כל הסושיאל',
    roles: ['מנהל סושיאל', 'סושיאל', 'יוצרי תוכן'],
  },
  {
    key: 'studio',
    label: 'סטודיו',
    all: 'כל הסטודיו',
    roles: ['מנהלת הסטודיו', 'סטודיו', 'דיגיטל'],
  },
  {
    key: 'ai',
    label: 'סטודיו AI',
    all: 'כל סטודיו AI',
    roles: ['מנהלת סטודיו AI', 'דיגיטל · AI', 'מושיין', 'סטודיו AI'],
  },
  {
    key: 'clients',
    label: 'לקוחות',
  },
];

export function helper_177(e, t) {
  let n = copyValue_3.find((e) => e.key === t)?.roles;
  return n ? e.members.filter((e) => n.includes(e.role)).map((e) => e.id) : [];
}

export function accountFn_3(e, t) {
  if (!t) return;
  if (['account', 'accountManager'].includes(t.role)) return 'accounts';
  let n = e.members.find((e) => e.id === t.memberId)?.role;
  return copyValue_3.find((e) => n && e.roles?.includes(n))?.key;
}
