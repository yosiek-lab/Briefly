// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { profilePhoto, userColor, userInitials } from '@/lib/user-appearance';
import { helper_147 } from '@/components/assign-wizard-v2';
import { mixed } from '@/components/v2/MixedText';
import { WizardToolsV2 } from '@/components/wizard-tools-v2';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export function UserAvatar({ id: e, name: name, className = '', preview: preview }) {
  let [failed, setFailed] = useState(''),
    photo = preview === void 0 ? profilePhoto(e) : preview,
    show = photo && failed !== photo.src,
    sprite = show && photo.portrait !== void 0,
    l = helper_147(e);
  return (
    <span
      className={'user-avatar ' + className + (show ? ' has-photo' : '') + (l ? ' is-unavailable' : '')}
      style={{
        background: userColor(e),
      }}
      title={l ? name + ' · ' + l : name}
      aria-label={l ? name + ' · ' + l : name}
      dir="rtl"
      data-user={e}
    >
      {show ? (
        <span className="avatar-photo-clip">
          <img
            src={photo.src}
            alt=""
            onError={() => setFailed(photo.src)}
            className={sprite ? 'avatar-portrait-sheet' : ''}
            style={
              sprite
                ? {
                    '--portrait-x': -(photo.portrait % 4) * 100 + '%',
                    '--portrait-y': -Math.floor(photo.portrait / 4) * 100 + '%',
                  }
                : void 0
            }
          />
        </span>
      ) : l ? (
        <span className="ua-initials">{userInitials(name)}</span>
      ) : (
        userInitials(name)
      )}
      {l && <i className="ua-dot" aria-hidden="true" />}
    </span>
  );
}

export function NbwBackdropView_5({
  head,
  heading,
  meta,
  onClose,
  onForm,
  children,
  buttons,
  note,
  label: c,
  scroll = true,
  size,
}) {
  useEffect(() => {
    let e = (e) => {
      e.key === 'Escape' && onClose();
    };
    return (window.addEventListener('keydown', e), () => window.removeEventListener('keydown', e));
  }, [onClose]);
  let d = typeof document < 'u' ? document.querySelector('.app-shell') || document.body : null;
  if (size) {
    let i = typeof meta == 'string' && meta ? head.sub + ' · ' + meta : head.sub,
      s = (
        <div
          className="nbw-backdrop bf2 bf2-pop"
          dir="rtl"
          lang="he"
          onPointerDown={(e) => {
            e.target === e.currentTarget && onClose();
          }}
        >
          <div
            className="ch5-shell is-form bf2-shell"
            data-size={size}
            style={{
              width: size === 'S' ? 480 : 632,
              maxWidth: 'calc(100vw - 32px)',
            }}
            role="dialog"
            aria-modal="true"
            aria-label={c || heading}
          >
            <button type="button" className="ch5-x" aria-label="סגירה" onClick={onClose}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <header className="ch5-head">
              <span className="bf2-logo">
                {head.logo ? (
                  <img src={'./client-logos/' + head.logo} alt="" />
                ) : (
                  <span>{head.client.slice(0, 1)}</span>
                )}
              </span>
              <div className="ch5-titles">
                <h2 dir="auto" title={head.title + ' · ' + heading}>
                  {mixed(head.title + ' · ' + heading)}
                </h2>
                <p title={typeof i == 'string' ? i : void 0}>
                  {mixed(i)}
                  {typeof meta != 'string' && meta ? (
                    <>
                      {' · '}
                      {meta}
                    </>
                  ) : null}
                </p>
              </div>
            </header>
            <div className="ch5-body bf2-pop-body">
              <div className={scroll ? 'bf2-scroll' : 'bf2-content'}>{children}</div>
            </div>
            <footer className="ch5-actions bf2-pop-actions">
              <div className="bf2-buttons">{buttons}</div>
            </footer>
          </div>
        </div>
      );
    return d ? createPortal(s, d) : s;
  }
  let p = (
    <div
      className="nbw-backdrop bf2"
      dir="rtl"
      lang="he"
      onPointerDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div className="nbw-card bf2-card" role="dialog" aria-modal="true" aria-label={c || heading}>
        <WizardToolsV2 onClose={onClose} onForm={onForm} />
        <header className="nbw-head bf2-head">
          <div className="nbw-head-brief">
            <span className="nbw-logo">
              {head.logo ? (
                <img src={'./client-logos/' + head.logo} alt="" />
              ) : (
                <span>{head.client.slice(0, 1)}</span>
              )}
            </span>
            <div className="nbw-head-text">
              <h2 dir="auto">
                {mixed(head.title)}
                {head.due && (
                  <span className="naw-head-due">
                    {' · '}
                    {mixed(head.due)}
                  </span>
                )}
              </h2>
              <p>{mixed(head.sub)}</p>
            </div>
          </div>
        </header>
        <div className="bf2-body">
          <div className="bf2-heading">
            <h3>{heading}</h3>
            {meta && <p>{typeof meta == 'string' ? mixed(meta) : meta}</p>}
          </div>
          <div className={scroll ? 'bf2-scroll' : 'bf2-content'}>{children}</div>
        </div>
        <div className="bf2-actions">
          <div className="bf2-buttons">{buttons}</div>
          {note && <p className="bf2-note">{note}</p>}
        </div>
      </div>
    </div>
  );
  return d ? createPortal(p, d) : p;
}

export function Bf2FieldView({ label: e, before, after }) {
  return (
    <section className="bf2-field">
      <h4>{e}</h4>
      <div className="bf2-box bf2-change">
        <p className="bf2-old">{mixed(before)}</p>
        <p className="bf2-new">{mixed(after)}</p>
      </div>
    </section>
  );
}

export function Bf2FieldView_2({ label: e, children }) {
  return (
    <section className="bf2-field">
      <h4>{e}</h4>
      {children}
    </section>
  );
}

export function Bf2BoxView({ people }) {
  return (
    <div className="bf2-box bf2-people">
      {people.map((e) => (
        <span key={e.id} className="bf2-person">
          <UserAvatar id={e.id} name={e.name} />
          <span>{mixed(e.label)}</span>
        </span>
      ))}
    </div>
  );
}

export function Bf2BoxView_2({ value: e, onChange, height, label: r, missing }) {
  return (
    <textarea
      className={'bf2-box bf2-area' + (missing ? ' is-missing' : '')}
      style={{
        height: height,
      }}
      aria-label={r}
      value={e}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Bf2BtnView({ kind = 'light', off, onClick, children }) {
  return (
    <button type="button" className={'bf2-btn is-' + kind} disabled={off} onClick={onClick}>
      {children}
    </button>
  );
}

export const sidebarFn = (e) => 'briefly-sidebar:' + e;

export const narrowFn = (e) => {
  try {
    return localStorage.getItem(sidebarFn(e)) === 'narrow';
  } catch {
    return false;
  }
};

export const value_57 =
  '.v2-nav-icons > button, .v2-nav-icons > .v2-menu-wrap > button, [data-slot="sidebar-footer"] button, [data-slot="sidebar-header"] button';

export function fdSidePinFn(e, t) {
  e.querySelectorAll(value_57).forEach((e) => {
    if (!e.classList.contains('fd-side-pin'))
      if (t) {
        let t = e.getAttribute('aria-label') || e.getAttribute('title') || e.dataset.sideTitle || '';
        (e.hasAttribute('title') &&
          ((e.dataset.sideTitle = e.getAttribute('title') || ''), e.removeAttribute('title')),
          t &&
            e.dataset.icontip !== t &&
            ((e.dataset.icontip = t), (e.dataset.sideTip = ''), (e.dataset.icontipAt = 'left')));
      } else
        'sideTip' in e.dataset &&
          (delete e.dataset.icontip,
          delete e.dataset.sideTip,
          delete e.dataset.icontipAt,
          'sideTitle' in e.dataset &&
            (e.setAttribute('title', e.dataset.sideTitle || ''), delete e.dataset.sideTitle));
  });
}

export function changeFn(e, t) {
  let [n, r] = useState(() => narrowFn(e)),
    [i, a] = useState(false);
  useEffect(() => {
    if (!t || typeof window > 'u') return;
    let e = window.matchMedia(`(min-width: 741px) and (max-width: ${t - 1}px)`),
      n = () => a(e.matches);
    return (n(), e.addEventListener('change', n), () => e.removeEventListener('change', n));
  }, [t]);
  let o = n || i,
    [s, c] = useState(false),
    [l, u] = useState(null);
  (useEffect(() => {
    s || u(null);
  }, [s]),
    useEffect(() => {
      c(false);
    }, [i]),
    useEffect(() => {
      (r(narrowFn(e)), c(false));
    }, [e]));
  let d = useCallback(() => c(false), []);
  useEffect(() => {
    if (!s) return;
    let e = (e) => {
        e.target?.closest?.('[data-side-pin], [role="menu"], [role="tooltip"]') || c(false);
      },
      t = (e) => {
        e.key === 'Escape' && c(false);
      },
      n = (e) => {
        e.target?.closest?.('[data-side-pin] .fd-side-stats button') && window.setTimeout(() => c(false), 0);
      };
    return (
      document.addEventListener('pointerdown', e, true),
      document.addEventListener('keydown', t),
      document.addEventListener('click', n, true),
      () => {
        (document.removeEventListener('pointerdown', e, true),
          document.removeEventListener('keydown', t),
          document.removeEventListener('click', n, true));
      }
    );
  }, [s]);
  useEffect(() => {
    if (!o || s || !l) return;
    let e = (e) => {
        e.target?.closest?.('[data-side-pin]') || u(null);
      },
      t = (e) => {
        e.key === 'Escape' && u(null);
      },
      // pills rendered through a portal (המספרים שלי) don't pass the nav's React click handler
      k = (e) => {
        e.target?.closest?.('[data-flyout] .fd-folder-pill') && window.setTimeout(() => u(null), 0);
      };
    return (
      document.addEventListener('pointerdown', e, true),
      document.addEventListener('keydown', t),
      document.addEventListener('click', k, true),
      () => {
        (document.removeEventListener('pointerdown', e, true),
          document.removeEventListener('keydown', t),
          document.removeEventListener('click', k, true));
      }
    );
  }, [o, s, l]);
  let p = useCallback(() => {
      (c(false), r(false));
      try {
        localStorage.setItem(sidebarFn(e), 'open');
      } catch {}
    }, [e]),
    m = useCallback(() => {
      if (i) {
        c((e) => !e);
        return;
      }
      if (s) {
        p();
        return;
      }
      r((t) => {
        let n = !t;
        try {
          localStorage.setItem(sidebarFn(e), n ? 'narrow' : 'open');
        } catch {}
        return n;
      });
    }, [e, i, s, p]),
    h = o && !s,
    g = (e) => {
      let t = e.target.closest?.('button, a[href], [role="button"]');
      return t && !t.classList.contains('fd-side-pin') ? t : null;
    },
    _ = (e) => {
      let t = g(e);
      if (!t) return;
      let n = t.getAttribute('data-side-sub'),
        r = n !== null && n !== '' && n !== 'page';
      if (h) {
        // 23.12: collapsed side menu never opens by itself. An icon with sub-pages opens them in a
        // flyout beside it (Figma Menu · Side flyout); any other click navigates and closes the flyout.
        if (r) {
          (e.stopPropagation(), e.preventDefault());
          let q = t.getBoundingClientRect(),
            side = t.closest('[data-side-pin]')?.getBoundingClientRect();
          (document.documentElement.style.setProperty('--fd-fly-top', Math.round(q.top - 6) + 'px'),
            document.documentElement.style.setProperty(
              '--fd-fly-right',
              Math.round(window.innerWidth - (side ? side.left : q.left) + 8) + 'px',
            ),
            u((k) => (k === n ? null : n)));
          return;
        }
        // a page whose sub-pages live on the page itself (המספרים שלי): go there, then show its flyout
        if (n === 'page' && t.hasAttribute('data-side-flyout')) {
          let q = t.getBoundingClientRect(),
            side = t.closest('[data-side-pin]')?.getBoundingClientRect();
          (document.documentElement.style.setProperty('--fd-fly-top', Math.round(q.top - 6) + 'px'),
            document.documentElement.style.setProperty(
              '--fd-fly-right',
              Math.round(window.innerWidth - (side ? side.left : q.left) + 8) + 'px',
            ));
          let open = l === 'page';
          window.setTimeout(() => u(open ? null : 'page'), 0);
          return;
        }
        window.setTimeout(() => u(null), 0);
        return;
      }
      if (s && r) {
        u(null);
        return;
      }
      !s ||
        n !== null ||
        t.hasAttribute('aria-haspopup') ||
        t.hasAttribute('aria-expanded') ||
        window.setTimeout(d, 0);
    },
    v = h;
  return (
    useEffect(() => {
      let e = document.querySelector('[data-side-pin]');
      e && fdSidePinFn(e, v);
    }),
    {
      narrow: o,
      peek: s,
      forced: i,
      collapsed: v,
      expanded: l,
      toggle: m,
      close: d,
      shellClass: s
        ? i
          ? 'side-peek side-over'
          : 'side-peek'
        : i
          ? 'side-narrow side-auto'
          : o
            ? 'side-narrow'
            : '',
      bind: {
        onClickCapture: _,
        'data-side-pin': '',
      },
    }
  );
}

export const RectGlyph_2 = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="3" stroke="#666" strokeWidth="1.5" />
    <path d="M15 4V20" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M7.5 9.5L10 12L7.5 14.5"
      stroke="#666"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const RectGlyph_3 = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="3" stroke="#666" strokeWidth="1.5" />
    <path d="M15 4V20" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M10 9.5L7.5 12L10 14.5"
      stroke="#666"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function FdSidePinView({ pin }) {
  let t = pin.collapsed || (pin.peek && !pin.forced),
    n = t ? 'הרחבת הסרגל' : 'צמצום הסרגל';
  return (
    <button
      type="button"
      className="fd-side-pin"
      aria-label={n}
      aria-pressed={!t}
      data-icontip={n}
      data-icontip-at={pin.collapsed ? 'left' : void 0}
      onClick={pin.toggle}
    >
      {__jsx(t ? RectGlyph_3 : RectGlyph_2, {})}
    </button>
  );
}

export const value_58 = 'cubic-bezier(.2,.8,.2,1)';

export const value_59 = 320;

export const value_60 = 240;

export const value_61 = 140;

export const value_62 = 30;

export const value_63 = 40;

export const helper_148 = () =>
  typeof window < 'u' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function BackwardsView({ open, children, ...n }) {
  let [r, i] = useState(open),
    a = useRef(null),
    o = useRef(true),
    s = useRef([]),
    c = () => {
      (s.current.forEach((e) => e.cancel()), (s.current = []));
    };
  return (
    useLayoutEffect(() => {
      let e = a.current;
      if (!e || e.closest('.side-narrow')) return;
      let t = Math.ceil(e.scrollHeight) + 'px';
      e.style.getPropertyValue('--fd-h') !== t && e.style.setProperty('--fd-h', t);
    }),
    useLayoutEffect(() => {
      if (o.current) {
        o.current = false;
        return;
      }
      if (open && !r) {
        i(true);
        return;
      }
      let t = a.current;
      if (!t || typeof t.animate != 'function') {
        open || i(false);
        return;
      }
      let n = t.getBoundingClientRect().height,
        l = [...t.children];
      if ((c(), helper_148())) {
        open || i(false);
        return;
      }
      if (open) {
        let e = t.getBoundingClientRect().height;
        t.style.overflow = 'hidden';
        let r = t.animate(
          [
            {
              height: (n === e ? 0 : n) + 'px',
            },
            {
              height: e + 'px',
            },
          ],
          {
            duration: value_59,
            easing: value_58,
          },
        );
        ((s.current = [
          r,
          ...l.map((e, t) =>
            e.animate(
              [
                {
                  opacity: 0,
                  transform: 'translateY(4px)',
                },
                {
                  opacity: 1,
                  transform: 'none',
                },
              ],
              {
                duration: value_60,
                delay: value_63 + Math.min(t, 7) * value_62,
                easing: value_58,
                fill: 'backwards',
              },
            ),
          ),
        ]),
          r.addEventListener('finish', () => {
            t.style.overflow = '';
          }),
          r.addEventListener('cancel', () => {
            t.style.overflow = '';
          }));
      } else {
        t.style.overflow = 'hidden';
        let e = t.animate(
          [
            {
              height: n + 'px',
            },
            {
              height: '0px',
            },
          ],
          {
            duration: value_59,
            easing: value_58,
            fill: 'forwards',
          },
        );
        ((s.current = [
          e,
          ...l.map((e) =>
            e.animate(
              [
                {
                  opacity: 1,
                },
                {
                  opacity: 0,
                },
              ],
              {
                duration: value_61,
                easing: value_58,
                fill: 'forwards',
              },
            ),
          ),
        ]),
          e.addEventListener('finish', () => {
            ((s.current = []), i(false));
          }));
      }
    }, [open, r]),
    r ? (
      <div ref={a} aria-hidden={open ? void 0 : true} {...n} className={(n.className || '') + ' fd-anim'}>
        {children}
      </div>
    ) : null
  );
}
