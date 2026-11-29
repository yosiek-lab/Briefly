// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect, useLayoutEffect, isValidElement, cloneElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { addressesAsFemale, helper_55 } from '@/lib/briefly';
import { UserAvatar } from '@/components/user-avatar';
import { adminHref } from '@/lib/app-routes';

export function Textarea({ className: className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40',
        className,
      )}
      {...props}
    />
  );
}

export const trafficValue = [
  {
    key: 'traffic',
    label: 'טראפיק',
  },
  {
    key: 'accounts',
    label: 'תקציבאות',
  },
  {
    key: 'art',
    label: 'ארטים',
  },
  {
    key: 'copy',
    label: 'קופירייטרים',
  },
  {
    key: 'social',
    label: 'סושיאל',
  },
  {
    key: 'studio',
    label: 'סטודיו',
  },
  {
    key: 'ai',
    label: 'סטודיו AI',
  },
  {
    key: 'cd',
    label: 'מנהלי קריאייטיב',
  },
];

export const value_71 = {
  art: [['ארט']],
  copy: [['קופירייטרים']],
  cd: [['מנהל קריאייטיב']],
  social: [['מנהל סושיאל'], ['יוצרי תוכן', 'סושיאל']],
  studio: [['מנהלת הסטודיו'], ['סטודיו'], ['דיגיטל']],
  ai: [['מנהלת סטודיו AI'], ['דיגיטל · AI'], ['מושיין', 'סטודיו AI']],
};

export const value_72 = {};

export const value_73 = ['מנהלת הסטודיו', 'מנהל סושיאל', 'מנהלת סטודיו AI'];

export const studioManagerFn = (e) => (e.role === 'studioManager' ? 'מנהלת הסטודיו' : e.job || '');

export function trafficFn_5(e) {
  return ['traffic', 'trafficManager'].includes(e.role)
    ? 'traffic'
    : ['account', 'accountManager'].includes(e.role)
      ? 'accounts'
      : Object.keys(value_71).find((t) => value_71[t].some((t) => t.includes(studioManagerFn(e))));
}

export function trafficManagerFn(e) {
  let t = addressesAsFemale(e.name, e.id),
    n = studioManagerFn(e);
  return e.role === 'trafficManager'
    ? 'מ. טראפיק'
    : e.role === 'traffic'
      ? 'טראפיק'
      : e.role === 'accountManager'
        ? 'מ. לקוחות'
        : e.role === 'account'
          ? t
            ? 'תקציבאית'
            : 'תקציבאי'
          : n === 'ארט'
            ? 'ארט'
            : n === 'קופירייטרים'
              ? 'קופי'
              : n === 'מנהלת הסטודיו'
                ? 'מ. סטודיו'
                : n === 'מנהל סושיאל'
                  ? 'מ. סושיאל'
                  : n === 'מנהלת סטודיו AI'
                    ? 'מ. סטודיו AI'
                    : n === 'סטודיו'
                      ? t
                        ? 'ביצועיסטית'
                        : 'ביצועיסט'
                      : n === 'מנהל קריאייטיב'
                        ? 'מ. קריאייטיב'
                        : helper_55(e.name, n);
}

export const helper_169 = (e, t) => e.name.localeCompare(t.name, 'he');

export function adminFn_4(e, t) {
  let n = e.users.filter((e) => e.active && e.role !== 'admin' && trafficFn_5(e) === t);
  if (t === 'traffic' || t === 'accounts') {
    let r = t === 'traffic' ? 'traffic' : 'account',
      i = e.teams
        .filter((e) => e.kind === r)
        .map((e) => ({
          manager: n.find((t) => t.id === e.managerId),
          members: n.filter((t) => t.teamId === e.id && t.id !== e.managerId).sort(helper_169),
        }))
        .filter((e) => e.manager || e.members.length),
      a = new Set(i.flatMap((e) => [e.manager?.id, ...e.members.map((e) => e.id)])),
      o = n.filter((e) => !a.has(e.id)).sort(helper_169);
    return o.length
      ? [
          ...i,
          {
            members: o,
          },
        ]
      : i;
  }
  let r = value_71[t].map((e) => n.filter((t) => e.includes(studioManagerFn(t))).sort(helper_169)),
    i = r.flat().filter((e) => value_73.includes(studioManagerFn(e))),
    a = value_72[t] || [],
    o = r
      .map((e, t) => ({
        title: a[t],
        members: e.filter((e) => !i.includes(e)),
      }))
      .filter((e) => e.members.length);
  return o.length
    ? o.map((e, t) => ({
        manager: t === 0 ? i[0] : void 0,
        title: e.title,
        members: e.members,
      }))
    : i.length
      ? [
          {
            manager: i[0],
            members: [],
          },
        ]
      : [];
}

export function PswItemView({ organization, current, onSelect, children }) {
  let i = organization.users.find((e) => e.id === current),
    a = i ? trafficFn_5(i) : void 0,
    [o, s] = useState(false),
    [c, l] = useState(a || 'groups'),
    [u, d] = useState(null),
    p = useRef(null),
    m = useRef(null);
  (useEffect(() => {
    o && l(a || 'groups');
  }, [o, a]),
    useLayoutEffect(() => {
      if (!o) return;
      let e = () => {
        let e = p.current;
        if (!e) return;
        let t = e.closest('.nav-sidebar') || e,
          n = e.closest('.fd-side-profile') || e,
          r = t.getBoundingClientRect(),
          i = n.getBoundingClientRect();
        d({
          left: r.right,
          top: Math.max(8, i.bottom + 14),
        });
      };
      return (e(), addEventListener('resize', e), () => removeEventListener('resize', e));
    }, [o]),
    useEffect(() => {
      if (!o) return;
      let e = (e) => {
          let t = e.target;
          !m.current?.contains(t) && !p.current?.contains(t) && s(false);
        },
        t = (e) => {
          e.key === 'Escape' && s(false);
        };
      return (
        document.addEventListener('pointerdown', e, true),
        document.addEventListener('keydown', t),
        () => {
          (document.removeEventListener('pointerdown', e, true), document.removeEventListener('keydown', t));
        }
      );
    }, [o]));
  let h = (e) => trafficValue.find((t) => t.key === e).label,
    _ = (e, r = false) => (
      <button
        key={e.id}
        type="button"
        role="menuitem"
        className={'psw-item psw-person' + (r ? ' is-manager' : '') + (e.id === current ? ' is-picked' : '')}
        aria-current={e.id === current || void 0}
        onClick={() => {
          (s(false), e.id !== current && onSelect(e.id));
        }}
      >
        <UserAvatar id={e.id} name={e.name} className="psw-avatar" />
        <span className="psw-text">
          <span className="psw-name">
            {e.name}
            {' · '}
            {trafficManagerFn(e)}
          </span>
        </span>
      </button>
    ),
    v = (
      <>
        {a ? (
          <button type="button" role="menuitem" className="psw-item psw-head" onClick={() => l(a)}>
            <span className="psw-label">{h(a)}</span>
          </button>
        ) : (
          <a role="menuitem" className="psw-item psw-head" href={adminHref()}>
            <span className="psw-label">אדמין</span>
          </a>
        )}
        <span className="psw-divider" aria-hidden="true" />
        {trafficValue
          .filter((e) => e.key !== a)
          .map((e) => (
            <button key={e.key} type="button" role="menuitem" className="psw-item" onClick={() => l(e.key)}>
              <span className="psw-label">{e.label}</span>
            </button>
          ))}
        {a && (
          <a role="menuitem" className="psw-item" href={adminHref()}>
            <span className="psw-label">אדמין</span>
          </a>
        )}
      </>
    ),
    y = (t) => (
      <>
        <button
          type="button"
          className="psw-item psw-head"
          aria-label={`החלפת קבוצה · ${h(t)}`}
          onClick={() => l('groups')}
        >
          <span className="psw-label">{h(t)}</span>
        </button>
        <span className="psw-divider" aria-hidden="true" />
        <div className="psw-list">
          {adminFn_4(organization, t).map((e, t) => (
            <div key={t} className="psw-section">
              {t > 0 && <span className="psw-divider" aria-hidden="true" />}
              {e.title && (
                <span className="psw-subhead" role="presentation">
                  {e.title}
                </span>
              )}
              {e.manager && _(e.manager, true)}
              {e.members.map((e) => _(e))}
            </div>
          ))}
        </div>
      </>
    ),
    b = [
      {
        key: 'groups',
        body: v,
      },
      ...trafficValue.map((e) => ({
        key: e.key,
        body: y(e.key),
      })),
    ],
    x =
      o && u
        ? createPortal(
            <div
              ref={m}
              className="psw"
              role="menu"
              aria-label="מעבר בין פרופילים"
              dir="rtl"
              style={{
                right: Math.max(8, innerWidth - u.left),
                top: u.top,
              }}
            >
              <div className="psw-stack">
                {b.map((e) => (
                  <div
                    key={e.key}
                    className={
                      'psw-view' + (e.key === 'groups' ? '' : ' is-group') + (e.key === c ? ' is-active' : '')
                    }
                    aria-hidden={e.key !== c || void 0}
                    inert={e.key !== c || void 0}
                  >
                    {e.body}
                  </div>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null;
  return (
    <>
      {isValidElement(children)
        ? cloneElement(children, {
            ref: (e) => {
              p.current = e;
            },
            onClick: () => s((e) => !e),
            'aria-haspopup': 'menu',
            'aria-expanded': o,
          })
        : children}
      {x}
    </>
  );
}
