// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { WizardToolsV2 } from '@/components/wizard-tools-v2';
import { UserAvatar } from '@/components/user-avatar';
import { memberUser, memberStatus, helper_55, displayBriefNumber, deadlineText, dateAt, briefAccount } from '@/lib/briefly';
import { Doc } from '@/components/admin-stats-v2';
import { DateField } from '@/components/date-field';
import { memberPlanDate, planDay, memberQueue } from '@/lib/work-planning';
import { rowMeta } from '@/lib/row-meta';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { copyValue, helper_155 } from '@/app/page';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const TYPES = ['חופשה', 'מחלה', 'לא זמין', 'יום צילום'];

export const STATUS_2 = ['פעיל', 'חופשה', 'מחלה', 'לא זמין', 'יום צילום'];

export const label = (e) => (e === 'חופשה' ? 'בחופש' : e === 'יום צילום' ? 'ביום צילום' : e || 'לא זמין');

export const tone = (e) =>
  e === 'פעיל' ? 'active' : e === 'חופשה' ? 'vacation' : e === 'מחלה' ? 'sick' : 'away';

export const today = () => {
  let e = new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`;
};

export const plus = (e) => {
  let t = new Date();
  return (
    t.setDate(t.getDate() + e),
    `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
  );
};

export const Pencil = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M10.8 2.7l2.5 2.5L5.6 12.9 2.6 13.4l.5-3z" />
  </svg>
);

export const Trash = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 21 21"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M2.57 5.14H18" />
    <path d="M6.86 5.14V3.43c0-.95.77-1.71 1.71-1.71H12c.95 0 1.71.77 1.71 1.71v1.71" />
    <path d="M16.29 5.14v12c0 .95-.77 1.71-1.71 1.71H6c-.95 0-1.71-.77-1.71-1.71v-12" />
    <path d="M8.57 9.43v5.14M12 9.43v5.14" />
  </svg>
);

export const PlusCircle = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.1"
    strokeLinecap="round"
    aria-hidden
  >
    <circle cx="8" cy="8" r="6.6" />
    <path d="M8 5.2v5.6M5.2 8h5.6" />
  </svg>
);

export function AvailabilityFormV2({ member: member, onClose: onClose, onSave: onSave }) {
  let [m, setM] = useState(() => structuredClone(member)),
    [menu, setMenu] = useState(null),
    status = m.active ? 'פעיל' : m.reason || 'לא זמין',
    setStatus = (e) => {
      if ((setMenu(null), e === 'פעיל')) {
        setM({
          ...m,
          active: true,
          reason: '',
        });
        return;
      }
      let t = m.absences.some((t) => t.type === e);
      setM({
        ...m,
        active: false,
        reason: e,
        absences: t
          ? m.absences
          : [
              {
                type: e,
                from: today(),
                to: e === 'מחלה' ? '' : plus(1),
                note: '',
              },
              ...m.absences,
            ],
      });
    },
    edit = (e, patch) =>
      setM({
        ...m,
        absences: m.absences.map((n, r) =>
          r === e
            ? {
                ...n,
                ...patch,
              }
            : n,
        ),
      }),
    node = (
      <div
        className="nbw-backdrop naf"
        dir="rtl"
        lang="he"
        onPointerDown={(e) => {
          e.target === e.currentTarget && onClose();
        }}
      >
        <form
          className="nbw-card naf-card"
          role="dialog"
          aria-modal="true"
          aria-label={'זמינות והערות · ' + m.name}
          onSubmit={(e) => {
            (e.preventDefault(), onSave(m));
          }}
        >
          <WizardToolsV2 onClose={onClose} />
          <header className="nbw-head">
            <div className="nbw-head-brief">
              <span className="nbw-logo naw-person-logo">
                <UserAvatar id={memberUser(m.id)} name={m.name} />
              </span>
              <div className="nbw-head-text">
                <h2>
                  {'זמינות והערות · '}
                  {m.name}
                </h2>
              </div>
            </div>
          </header>
          <div className="nbw-scroll naf-scroll">
            <section className="naf-sec">
              <h3>סטטוס נוכחי</h3>
              <div className="naf-drop">
                <button
                  type="button"
                  className="naf-input naf-status"
                  data-tone={tone(status)}
                  aria-expanded={menu === 'status'}
                  onClick={() => setMenu(menu === 'status' ? null : 'status')}
                >
                  <span>{status === 'פעיל' ? 'פעיל' : label(status)}</span>
                  <Doc />
                </button>
                {menu === 'status' && (
                  <div className="nbw-menu naf-menu" role="listbox">
                    {STATUS_2.map((e) => (
                      <button
                        key={e}
                        type="button"
                        role="option"
                        aria-selected={e === status}
                        className={e === status ? 'nbw-on' : ''}
                        onClick={() => setStatus(e)}
                      >
                        {e === 'פעיל' ? 'פעיל' : label(e)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
            <section className="naf-sec">
              <h3>היעדרויות מתוכננות</h3>
              {m.absences.map((e, t) => (
                <div key={t} className="naf-row" data-tone={tone(e.type)}>
                  <div className="naf-drop naf-type">
                    <div className="naf-input" data-tone={tone(e.type)}>
                      <button
                        type="button"
                        className="naf-type-btn"
                        aria-label="סוג היעדרות"
                        aria-expanded={menu === 'type' + t}
                        onClick={() => setMenu(menu === 'type' + t ? null : 'type' + t)}
                      >
                        {label(e.type)}
                      </button>
                      <span className="naf-tools">
                        <button
                          type="button"
                          aria-label="עריכת סוג ההיעדרות"
                          onClick={() => setMenu('type' + t)}
                        >
                          <Pencil />
                        </button>
                        <button
                          type="button"
                          aria-label="מחיקת ההיעדרות"
                          onClick={() =>
                            setM({
                              ...m,
                              absences: m.absences.filter((_, n) => n !== t),
                            })
                          }
                        >
                          <Trash />
                        </button>
                      </span>
                    </div>
                    {menu === 'type' + t && (
                      <div className="nbw-menu naf-menu" role="listbox">
                        {TYPES.map((n) => (
                          <button
                            key={n}
                            type="button"
                            role="option"
                            aria-selected={n === e.type}
                            className={n === e.type ? 'nbw-on' : ''}
                            onClick={() => {
                              (edit(t, {
                                type: n,
                              }),
                                setMenu(null));
                            }}
                          >
                            {label(n)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <DateField
                    className="naf-input naf-date"
                    data-tone={tone(e.type)}
                    prefix="מתאריך:"
                    value={e.from}
                    onChange={(e) =>
                      edit(t, {
                        from: e.target.value,
                      })
                    }
                  />
                  <DateField
                    className="naf-input naf-date"
                    data-tone={tone(e.type)}
                    prefix="עד תאריך:"
                    emptyText="אין צפי"
                    clearLabel={e.type === 'מחלה' ? 'אין צפי' : void 0}
                    value={e.to}
                    onChange={(e) =>
                      edit(t, {
                        to: e.target.value,
                      })
                    }
                  />
                </div>
              ))}
              <button
                type="button"
                className="naf-add"
                onClick={() =>
                  setM({
                    ...m,
                    absences: [
                      ...m.absences,
                      {
                        type: 'חופשה',
                        from: plus(1),
                        to: plus(2),
                        note: '',
                      },
                    ],
                  })
                }
              >
                <PlusCircle />
                <span>הוספת היעדרות</span>
              </button>
            </section>
            <section className="naf-sec">
              <h3>הערות</h3>
              <textarea
                className="naf-input naf-notes"
                value={m.notes}
                onChange={(e) =>
                  setM({
                    ...m,
                    notes: e.target.value,
                  })
                }
                aria-label="הערות"
              />
            </section>
          </div>
          <div className="nbw-actions">
            <button type="submit" className="nbw-btn nbw-primary">
              שמירת שינויים
            </button>
            <button type="button" className="nbw-btn nbw-light" onClick={onClose}>
              ביטול
            </button>
          </div>
        </form>
      </div>
    );
  return typeof document < 'u' ? createPortal(node, document.body) : node;
}

export const value_130 = ['חופשה', 'מחלה', 'לא זמין', 'יום צילום'];

export const sickValue = {
  חופשה: 'vac',
  מחלה: 'sick',
  'לא זמין': 'away',
  'יום צילום': 'shoot',
};

export const value_131 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const helper_270 = (e) => String(e).padStart(2, '0');

export const helper_271 = (e) =>
  `${e.getFullYear()}-${helper_270(e.getMonth() + 1)}-${helper_270(e.getDate())}`;

export const helper_272 = () => helper_271(new Date());

export const helper_273 = (e) => value_131[new Date(e + 'T12:00:00').getDay()];

export const helper_274 = (e) => `${Number(e.slice(8, 10))}.${Number(e.slice(5, 7))}`;

export const helper_275 = (e) => `${helper_274(e)}.${e.slice(2, 4)}`;

export const helper_276 = (e) => (e === helper_272() ? 'היום' : helper_273(e)) + ' · ' + helper_274(e);

export const activeFn_7 = (e) => e.stage === 'active' && !e.splitIds?.length;

export const doneFn_6 = (e, t) =>
  e.briefs.filter(
    (e) => activeFn_7(e) && Object.values(e.assignees).includes(t) && memberStatus(e, t) !== 'done',
  ).length;

export function helper_277(e, t = helper_272()) {
  let n = e.absences.find((e) => e.from && e.from.slice(0, 10) <= t && (!e.to || e.to.slice(0, 10) >= t));
  return n ? n.type : e.active ? 'פעיל' : e.reason || 'לא זמין';
}

export const helper_278 = (e) =>
  e === 'פעיל'
    ? 'פעיל'
    : e === 'חופשה'
      ? 'בחופש'
      : e === 'מחלה'
        ? 'במחלה'
        : e === 'יום צילום'
          ? 'ביום צילום'
          : e;

export const awayFn = (e) => (e === 'פעיל' ? 'ok' : sickValue[e] || 'away');

export function doneFn_7(e, t, n) {
  if (!n?.from) return [];
  let r = n.from.slice(0, 10),
    i = (n.to || n.from).slice(0, 10),
    a = (() => {
      let e = new Date(i + 'T12:00:00');
      do e.setDate(e.getDate() + 1);
      while (e.getDay() >= 5);
      return helper_271(e);
    })();
  return e.briefs
    .filter((e) => activeFn_7(e) && Object.values(e.assignees).includes(t) && memberStatus(e, t) !== 'done')
    .flatMap((e) => {
      let n = memberPlanDate(e, t).slice(0, 10),
        o = e.deadline.slice(0, 10);
      if (!((n >= r && n <= i) || (o >= r && o <= a))) return [];
      let s = e.roles.find((n) => e.assignees[n] === t),
        c = new Set([n]);
      for (
        let e = new Date(r + 'T12:00:00');
        helper_271(e) <= i && helper_271(e) <= o;
        e.setDate(e.getDate() + 1)
      )
        e.getDay() < 5 && helper_271(e) >= n && c.add(helper_271(e));
      return [...c].map((t) => ({
        b: e,
        role: s,
        day: t,
        when: t < r ? 'before' : t <= i ? 'during' : 'after',
      }));
    })
    .sort((e, t) => e.day.localeCompare(t.day) || e.b.priority - t.b.priority);
}

export const Glyph_70 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M10.8 2.7l2.5 2.5L5.6 12.9 2.6 13.4l.5-3z" />
  </svg>
);

export const Glyph_71 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 21 21"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M2.57 5.14H18" />
    <path d="M6.86 5.14V3.43c0-.95.77-1.71 1.71-1.71H12c.95 0 1.71.77 1.71 1.71v1.71" />
    <path d="M16.29 5.14v12c0 .95-.77 1.71-1.71 1.71H6c-.95 0-1.71-.77-1.71-1.71v-12" />
    <path d="M8.57 9.43v5.14M12 9.43v5.14" />
  </svg>
);

export const Glyph_72 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden
  >
    <path d="M3 3l10 10M13 3L3 13" />
  </svg>
);

export const CircleGlyph_7 = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    aria-hidden
  >
    <circle cx="10" cy="10" r="8" />
    <path d="M10 5.5V10h3.5" />
  </svg>
);

export const Glyph_73 = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M3 7h13l-3-3M17 13H4l3 3" />
  </svg>
);

export const CircleGlyph_8 = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <circle cx="10" cy="10" r="8" />
    <path d="M6.5 10.2l2.4 2.3 4.6-4.8" />
  </svg>
);

export function AbsHeadView({
  data,
  actor,
  actorName,
  teams,
  state,
  onState,
  onClose,
  onSave,
  onOpenBrief,
  onSwap,
  onRevert,
  onApprove,
  canEditNotes = true,
}) {
  let m = data.members.find((e) => e.id === state.memberId),
    h = state.team || teams[0],
    [g, _] = useState(null),
    [v, y] = useState(false),
    [b, x] = useState(null),
    [S, C] = useState(null),
    [w, T] = useState(false),
    [E, D] = useState(m ? structuredClone(m) : null),
    [pq, setPq] = useState(''),
    O = state.draft || {
      type: '',
      from: '',
      to: '',
      note: '',
    },
    A = (e) =>
      onState({
        ...state,
        draft: {
          ...O,
          ...e,
        },
      }),
    j = (t) => {
      let n = data.members.find((e) => e.id === t);
      (D(structuredClone(n)),
        onState({
          ...state,
          memberId: t,
          draft: void 0,
          step: 'form',
        }),
        _(null),
        C(null));
    },
    M = S !== null && E ? E.absences[S] : void 0,
    N = M || (O.type && O.from ? O : void 0),
    ee = useMemo(() => {
      if (!m) return [];
      let t = doneFn_7(data, m.id, N),
        n = N?.from?.slice(0, 10) || '',
        r = (N?.to || N?.from || '').slice(0, 10);
      for (let a of state.changes) {
        if (a.from !== m.id || t.some((e) => e.b.id === a.briefId)) continue;
        let i = data.briefs.find((e) => e.id === a.briefId);
        i &&
          t.push({
            b: i,
            role: a.role,
            day: a.fromDate,
            when: a.fromDate < n ? 'before' : a.fromDate <= r ? 'during' : 'after',
          });
      }
      return t.sort((e, t) => e.day.localeCompare(t.day) || e.b.priority - t.b.priority);
    }, [data, m, N, state.changes]),
    te = new Set(ee.map((e) => e.b.id)).size,
    P = (m ? data.members.filter((e) => e.role === m.role && e.id !== m.id) : [])
      .flatMap((e) =>
        e.absences
          .filter((e) => (e.to || e.from || '9999') >= helper_272())
          .map((t) => ({
            x: e,
            a: t,
          })),
      )
      .sort((e, t) => e.a.from.localeCompare(t.a.from)),
    F = () => {
      if (!E) return;
      let e = [
          ...E.absences,
          ...(O.type && O.from
            ? [
                {
                  ...O,
                },
              ]
            : []),
        ].sort((e, t) => e.from.localeCompare(t.from)),
        t = helper_277({
          ...E,
          absences: e,
          active: true,
          reason: '',
        });
      onSave({
        ...E,
        absences: e,
        active: t === 'פעיל',
        reason: t === 'פעיל' ? '' : t,
      });
    },
    ne = (e) => state.changes.find((t) => t.briefId === e),
    z = (e, t) => (
      <div className="abs-head">
        <h2 className="abs-title">{e}</h2>
        {t && <p className="abs-sub">{t}</p>}
      </div>
    ),
    re = (
      <button type="button" className="abs-x" aria-label="סגירה" onClick={onClose}>
        <Glyph_72 />
      </button>
    ),
    B = (e) =>
      e.from
        ? `מ${helper_273(e.from.slice(0, 10))} ${helper_275(e.from)} · עד ${e.to ? helper_273(e.to.slice(0, 10)) + ' ' + helper_275(e.to) : 'אין צפי'}`
        : '',
    V = (e, t) => {
      let n = t === 'new',
        r = sickValue[e.type] || '',
        i = (e) =>
          n
            ? A(e)
            : E &&
              D({
                ...E,
                absences: E.absences.map((n, r) =>
                  r === t
                    ? {
                        ...n,
                        ...e,
                      }
                    : n,
                ),
              }),
        a = (n && b === -1) || b === t,
        o = !n && S !== t;
      return (
        <div key={String(t)} className={'abs-arow' + (r ? ' t-' + r : '')}>
          <div className="abs-field abs-type">
            {o ? (
              <span className="abs-in">
                <span title={e.type}>{e.type}</span>
                <span className="abs-tools">
                  <button type="button" aria-label="עריכה" onClick={() => C(t)}>
                    <Glyph_70 />
                  </button>
                  <button
                    type="button"
                    aria-label="מחיקה"
                    onClick={() =>
                      E &&
                      D({
                        ...E,
                        absences: E.absences.filter((e, n) => n !== t),
                      })
                    }
                  >
                    <Glyph_71 />
                  </button>
                </span>
              </span>
            ) : (
              <button type="button" className="abs-in" onClick={() => x(a ? null : n ? -1 : t)}>
                <span className={e.type ? '' : 'abs-ph'}>{e.type || 'בחירת סוג היעדרות'}</span>
                <Doc />
              </button>
            )}
            {a && (
              <div className="abs-menu" role="menu">
                {value_130.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => {
                      (i({
                        type: e,
                      }),
                        x(null));
                    }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="abs-field">
            <DateField
              shortYear
              className="abs-in abs-date"
              value={e.from.slice(0, 10)}
              prefix={e.from ? helper_273(e.from.slice(0, 10)) + ' · ' : ''}
              emptyText="מתאריך"
              readOnly={o}
              onChange={(e) =>
                i({
                  from: e.target.value,
                })
              }
            />
          </div>
          <div className="abs-field">
            <DateField
              shortYear
              className="abs-in abs-date"
              value={(e.to || '').slice(0, 10)}
              prefix={e.to ? helper_273(e.to.slice(0, 10)) + ' · ' : ''}
              emptyText={e.type === 'מחלה' && e.from ? 'אין צפי' : 'עד תאריך'}
              readOnly={o}
              onChange={(e) =>
                i({
                  to: e.target.value,
                })
              }
            />
          </div>
        </div>
      );
    },
    H = (e) =>
      m &&
      e?.from &&
      te > 0 && (
        <p className="abs-impact">
          <i aria-hidden />
          {te} {te === 1 ? 'בריף מושפע' : 'בריפים מושפעים'}
          {' מההיעדרות · '}
          <button
            type="button"
            onClick={() =>
              onState({
                ...state,
                draft: O.type ? O : state.draft,
                step: 'impact',
              })
            }
          >
            הצגה
          </button>
        </p>
      ),
    ie;
  if (state.step === 'impact' && m && N) {
    let t = [...new Set(ee.map((e) => e.day))],
      n = new Set(state.changes.map((e) => e.briefId)).size,
      r = 0;
    ie = (
      <>
        {z(
          'בריפים מושפעים מההיעדרות',
          `${m.name} · ${helper_55(m.name, m.role)} · ${N.type} · ${B(N)}${state.changes.length ? ` · ${n} מתוך ${te} בריפים טופלו` : ''}`,
        )}
        <div className="abs-content abs-scroll">
          {t.map((t) => {
            let n = ee.filter((e) => e.day === t),
              i = n[0].when;
            return (
              <section key={t} className="abs-day">
                <h3>
                  {helper_276(t)}
                  {' · '}
                  <em>
                    {i === 'before'
                      ? 'לפני תחילת ההיעדרות'
                      : i === 'during'
                        ? 'במהלך ההיעדרות'
                        : 'אחרי החזרה'}
                  </em>
                </h3>
                {n.map(({ b: n, role }) => {
                  r++;
                  let a = ne(n.id),
                    o = a && data.members.find((e) => e.id === a.to),
                    s = rowMeta(n);
                  return (
                    <div
                      key={n.id + t}
                      className={'abs-brief s-' + memberStatus(n, a ? a.to : m.id) + (a ? ' is-moved' : '')}
                    >
                      <button type="button" className="abs-brief-main" onClick={() => onOpenBrief(n.id)}>
                        {/* Figma 10167:102244: owner avatar, client name, then number · title · dept · action in small type */}
                        <UserAvatar id={briefAccount(n)} className="abs-brief-owner" />
                        <span className="abs-n">{r}.</span> {n.client} <span className="abs-dot">•</span>{' '}
                        <small className="abs-brief-meta">
                          {displayBriefNumber(n)}
                          {' · '}
                          {n.title}
                          {' · '}
                          {s.dept}
                          {a && o ? ` · הועבר ל${o.name}` : ` · ${s.action}`}
                        </small>
                      </button>
                      <span className="abs-brief-end">
                        <button
                          type="button"
                          className="abs-swap"
                          aria-label={a ? 'פתיחת ההחלפה מחדש' : 'החלפת בעל תפקיד'}
                          title={a ? 'פתיחת ההחלפה מחדש' : 'החלפת בעל תפקיד'}
                          onClick={() =>
                            onSwap(
                              n.id,
                              (a &&
                                Object.keys(data.briefs.find((e) => e.id === n.id).assignees).find(
                                  (t) => data.briefs.find((e) => e.id === n.id).assignees[t] === a.to,
                                )) ||
                                role,
                              t,
                              E && N && !M
                                ? {
                                    ...E,
                                    absences: [
                                      ...E.absences,
                                      {
                                        ...N,
                                      },
                                    ].sort((e, t) => e.from.localeCompare(t.from)),
                                  }
                                : E || void 0,
                            )
                          }
                        >
                          {__jsx(a ? CircleGlyph_8 : Glyph_73, {})}
                        </button>
                        <CircleGlyph_7 />
                        <span className="abs-dl">
                          {Number(n.deadline.slice(8, 10)) + '.' + Number(n.deadline.slice(5, 7)) + ' · ' + n.deadline.slice(11, 16)}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </section>
            );
          })}
          {!t.length && <p className="abs-empty">אין בריפים מושפעים</p>}
        </div>
        <div className="abs-actions">
          {state.changes.length > 0 && (
            <button
              type="button"
              className="abs-btn is-red"
              onClick={() =>
                onState({
                  ...state,
                  step: 'summary',
                })
              }
            >
              סיכום ואישור שינויים
            </button>
          )}
          <button
            type="button"
            className={'abs-btn ' + (state.changes.length ? 'is-grey' : 'is-red')}
            onClick={() =>
              onState({
                ...state,
                step: 'form',
              })
            }
          >
            חזרה לעדכון היעדרות
          </button>
        </div>
      </>
    );
  } else if (state.step === 'summary' && m) {
    let t = (t) => data.members.find((e) => e.id === t)?.name || '';
    ie = (
      <>
        {z(`סיכום ואישור שינויי שיבוצים (${state.changes.length})`)}
        <div className="abs-content abs-scroll">
          <div className="abs-sum">
            {state.changes.map((n) => {
              let r = data.briefs.find((e) => e.id === n.briefId),
                i = CLIENT_LOGOS[r.client];
              return (
                <div key={n.briefId + n.role} className="abs-sum-row">
                  <button type="button" className="abs-sum-brief" onClick={() => onOpenBrief(r.id)}>
                    <span className="abs-logo">
                      {i ? <img src={'./client-logos/' + i} alt="" /> : r.client.slice(0, 2)}
                    </span>
                    <span>
                      <strong>{r.title}</strong>
                      <small>
                        {r.client}
                        {' · ל- '}
                        {deadlineText(r.deadline)}
                      </small>
                    </span>
                  </button>
                  <span className="abs-sum-p">
                    <UserAvatar id={memberUser(n.from)} name={t(n.from)} />
                    <span>
                      <strong>
                        הועבר מ{t(n.from)}
                        {', '}
                        {helper_55(t(n.from), n.role)}
                      </strong>
                      <small>
                        מ{helper_273(n.fromDate)} {helper_274(n.fromDate)}
                      </small>
                    </span>
                  </span>
                  <span className="abs-sum-p">
                    <UserAvatar id={memberUser(n.to)} name={t(n.to)} />
                    <span>
                      <strong>
                        ל{t(n.to)}
                        {', '}
                        {helper_55(t(n.to), n.role)}
                      </strong>
                      <small>
                        ל{helper_273(n.toDate)} {helper_274(n.toDate)}
                      </small>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="abs-sum-del"
                    aria-label="ביטול השינוי"
                    title="ביטול השינוי"
                    onClick={() => onRevert(n)}
                  >
                    <Glyph_71 />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <div className="abs-actions">
          <button type="button" className="abs-btn is-red" onClick={onApprove}>
            אישור
          </button>
          <button
            type="button"
            className="abs-btn is-grey"
            onClick={() =>
              onState({
                ...state,
                step: 'impact',
              })
            }
          >
            ביטול
          </button>
        </div>
      </>
    );
  } else
    ie = (
      <>
        {z('עדכון היעדרות')}
        <div className="abs-content abs-scroll">
          <div className="abs-sec">
            <p className="abs-label">בחירת בעל תפקיד</p>
            {/* Figma 9985:51002 steps 1-2: before a choice the field is a search by name or role. */}
            {!m ? (
              <div className="abs-field abs-search">
                <label className="abs-in abs-search-in">
                  <input
                    value={pq}
                    placeholder="חיפוש לפי שם או תפקיד"
                    aria-label="חיפוש לפי שם או תפקיד"
                    onChange={(e) => setPq(e.target.value)}
                  />
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <circle cx="8.5" cy="8.5" r="6" />
                    <path d="M13 13l4.5 4.5" />
                  </svg>
                </label>
                {pq.trim() && (
                  <div className="abs-menu abs-search-menu" role="listbox">
                    {(() => {
                      let q = pq.trim(),
                        list = [...new Map(teams.flatMap((t) => helper_155(data, t)).map((x) => [x.id, x])).values()].filter(
                          (x) => (x.name + ' ' + helper_55(x.name, x.role) + ' ' + x.role).includes(q),
                        );
                      return list.length ? (
                        list.slice(0, 8).map((x) => (
                          <button key={x.id} type="button" role="option" onClick={() => (setPq(''), j(x.id))}>
                            <UserAvatar id={memberUser(x.id)} name={x.name} />
                            <span>
                              {x.name}
                              {' · '}
                              {helper_55(x.name, x.role)}
                            </span>
                          </button>
                        ))
                      ) : (
                        <p className="abs-search-empty">לא נמצאו בעלי תפקיד</p>
                      );
                    })()}
                  </div>
                )}
              </div>
            ) : (
            <button
              type="button"
              className="abs-in abs-person"
              aria-label="החלפת בעל התפקיד"
              onClick={() => onState({ ...state, memberId: void 0, draft: void 0 })}
            >
              {m ? (
                <>
                  <UserAvatar id={memberUser(m.id)} name={m.name} />
                  <span>
                    {m.name}
                    {' · '}
                    {helper_55(m.name, m.role)}
                    {' · '}
                    {doneFn_6(data, m.id)}
                    {' בריפים פעילים'}
                  </span>
                  <span className={'abs-pill p-' + awayFn(helper_277(m))}>{helper_278(helper_277(m))}</span>
                </>
              ) : (
                <span className="abs-ph">בחירה מרשימה</span>
              )}
              <svg className="abs-person-search" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="6" />
                <path d="M13 13l4.5 4.5" />
              </svg>
            </button>
            )}
          </div>
          <div className="abs-sec">
            <p className="abs-label">הוספת היעדרות</p>
            {m ? (
              V(O, 'new')
            ) : (
              <div className="abs-arow is-off">
                <div className="abs-field">
                  <button type="button" className="abs-in" disabled>
                    <span className="abs-ph">בחירת סוג היעדרות</span>
                    <Doc />
                  </button>
                </div>
                <div className="abs-field">
                  <DateField
                    shortYear
                    className="abs-in abs-date"
                    value=""
                    emptyText="מתאריך"
                    disabled
                    onChange={() => {}}
                  />
                </div>
                <div className="abs-field">
                  <DateField
                    shortYear
                    className="abs-in abs-date"
                    value=""
                    emptyText="עד תאריך"
                    disabled
                    onChange={() => {}}
                  />
                </div>
              </div>
            )}
            {S === null && H(O.type && O.from ? O : void 0)}
          </div>
          <div className="abs-sec">
            <p className="abs-label">היעדרויות מתוכננות</p>
            {E && E.absences.length ? (
              <div className="abs-list">
                {E.absences.map((e, t) => (
                  <div key={t}>
                    {V(e, t)}
                    {S === t && H(e)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="abs-box abs-ph">{m ? 'אין היעדרויות מתוכננות' : 'יופיעו לאחר בחירת בעל תפקיד'}</p>
            )}
          </div>
          <div className="abs-sec">
            <p className="abs-label">הערות</p>
            {m && E ? (
              <div className={'abs-box abs-notes-box' + (w ? ' is-editing' : '')}>
                {w ? (
                  <textarea
                    className="abs-notes"
                    autoFocus
                    rows={1}
                    value={E.notes}
                    placeholder="הערות טראפיק"
                    aria-label="הערות טראפיק"
                    onChange={(e) =>
                      D({
                        ...E,
                        notes: e.target.value,
                      })
                    }
                  />
                ) : (
                  <span className={'abs-notes-text' + (E.notes ? '' : ' abs-ph')} title={E.notes || void 0}>
                    {E.notes || 'אין הערות'}
                  </span>
                )}
                {canEditNotes && (
                  <span className="abs-tools">
                    <button type="button" aria-label="עריכת הערות" onClick={() => T(true)}>
                      <Glyph_70 />
                    </button>
                    <button
                      type="button"
                      aria-label="מחיקת ההערות"
                      disabled={!E.notes}
                      onClick={() => {
                        (D({
                          ...E,
                          notes: '',
                        }),
                          T(false));
                      }}
                    >
                      <Glyph_71 />
                    </button>
                  </span>
                )}
              </div>
            ) : (
              <p className="abs-box abs-ph">יופיעו לאחר בחירת בעל תפקיד</p>
            )}
          </div>
          <div className="abs-sec">
            <p className="abs-label">
              היעדרויות מתוכננות בצוות
              {m
                ? ' · ' +
                  (copyValue.find((e) => e.roles.includes(m.role))?.label || helper_55(m.name, m.role))
                : ''}
            </p>
            {m ? (
              <div className="abs-box abs-team">
                {P.length ? (
                  P.map(({ x: e, a: t }, n) => (
                    <p key={n}>
                      <i className={'d-' + (sickValue[t.type] || 'away')} />
                      {e.name}
                      {' · '}
                      {t.type}
                      <small>
                        {helper_274(t.from)}
                        {t.to
                          ? t.to.slice(0, 10) === t.from.slice(0, 10)
                            ? ''
                            : '-' + helper_274(t.to)
                          : ' · אין צפי'}
                      </small>
                    </p>
                  ))
                ) : (
                  <span className="abs-ph">אין היעדרויות מתוכננות בצוות</span>
                )}
              </div>
            ) : (
              <p className="abs-box abs-ph">יופיעו לאחר בחירת בעל תפקיד</p>
            )}
          </div>
        </div>
        <div className="abs-actions">
          <button type="button" className="abs-btn is-red" disabled={!E} onClick={F}>
            שמירה
          </button>
          <button type="button" className="abs-btn is-grey" onClick={onClose}>
            ביטול
          </button>
        </div>
      </>
    );
  let ae = helper_155(data, h);
  return createPortal(
    <div
      className="abs-backdrop"
      dir="rtl"
      lang="he"
      onPointerDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div className="abs-win abs-m" role="dialog" aria-modal="true" aria-label="עדכון היעדרות">
        {re}
        {ie}
      </div>
      {g !== null && (
        <div
          className="abs-backdrop is-top"
          onPointerDown={(e) => {
            e.target === e.currentTarget && _(null);
          }}
        >
          <div
            className="abs-win abs-pick abs-s"
            role="dialog"
            aria-modal="true"
            aria-label="בחירת בעלי תפקיד"
          >
            <button type="button" className="abs-x" aria-label="סגירה" onClick={() => _(null)}>
              <Glyph_72 />
            </button>
            <div className="abs-head">
              <h2 className="abs-title">בחירת בעל תפקיד</h2>
            </div>
            <div className="abs-pick-top">
              {teams.length > 1 ? (
                <div className="abs-field">
                  <button type="button" className="abs-in abs-team-dd" onClick={() => y(!v)}>
                    <span>{copyValue.find((e) => e.key === h)?.label}</span>
                    <Doc />
                  </button>
                  {v && (
                    <div className="abs-menu" role="menu">
                      {teams.map((e) => (
                        <button
                          key={e}
                          type="button"
                          onClick={() => {
                            (onState({
                              ...state,
                              team: e,
                            }),
                              y(false));
                          }}
                        >
                          {copyValue.find((t) => t.key === e)?.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
              <p className="abs-sub">
                {'זמינות להיום: '}
                {helper_276(helper_272()).replace('היום · ', value_131[new Date().getDay()] + ' · ')}
              </p>
            </div>
            <div className="abs-cards">
              {ae.map((t) => {
                let n = helper_277(t),
                  r = t.absences.find((e) => e.type === n)?.to;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={'abs-card t-' + awayFn(n) + (g === t.id ? ' is-sel' : '')}
                    onClick={() => _(t.id)}
                    onDoubleClick={() => j(t.id)}
                  >
                    <UserAvatar id={memberUser(t.id)} name={t.name} />
                    <span className="abs-card-t">
                      <strong>{t.name}</strong>
                      <small>
                        {n === 'פעיל'
                          ? ''
                          : r
                            ? `חוזר${t.name && /ה$|ית$/.test(t.name.split(' ')[0]) ? 'ת' : ''} ב-${helper_274(r)} · `
                            : n === 'מחלה'
                              ? 'אין צפי חזרה · '
                              : ''}
                        {doneFn_6(data, t.id)}
                        {' בריפים פעילים'}
                      </small>
                    </span>
                    <span className={'abs-pill p-' + awayFn(n)}>{helper_278(n)}</span>
                  </button>
                );
              })}
            </div>
            <div className="abs-actions">
              <button type="button" className="abs-btn is-red" disabled={!g} onClick={() => g && j(g)}>
                אישור
              </button>
              <button type="button" className="abs-btn is-grey" onClick={() => _(null)}>
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

export const helper_279 = (e) => `${Number(e.slice(8, 10))}.${Number(e.slice(5, 7))}`;

export const helper_280 = (e) => {
  let t = new Date(e.slice(0, 10) + 'T12:00');
  do t.setDate(t.getDate() + 1);
  while (t.getDay() === 5 || t.getDay() === 6);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};

export const vacationValue = {
  חופשה: ['בחופש', 'vacation'],
  מחלה: ['מחלה', 'sick'],
  'יום צילום': ['ביום צילום', 'away'],
  'לא זמין': ['לא זמין', 'away'],
};

export function NbwBackdropView_6({ data, brief, title: n, people, currentId, tagFor, onClose, onSelect }) {
  let c = dateAt(0).slice(0, 10),
    l = currentId ? memberPlanDate(brief, currentId).slice(0, 10) : (brief.priorityDate || c).slice(0, 10),
    u = planDay(l) === 'בהמשך',
    d = u || l < c ? c : l,
    p = (e, t) =>
      e.absences.find((e) => e.from <= t && e.to >= t) ||
      (!e.active && t === c
        ? {
            type: e.reason || 'לא זמין',
            from: c,
            to: c,
          }
        : void 0),
    [m, h] = useState(null),
    g = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][new Date(d + 'T12:00').getDay()],
    _ = u ? 'היום' : (d === c ? 'היום' : g) + ' · ' + helper_279(d),
    v = `${helper_279(brief.deadline)}, ${brief.deadline.slice(11, 16)}`,
    y = [...people].sort((e, t) => Number(t.id === currentId) - Number(e.id === currentId));
  return (
    <div
      className="nbw-backdrop apl-modal"
      dir="rtl"
      lang="he"
      onPointerDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div className="nbw-exit apl-ask cfm ssp" role="dialog" aria-modal="true" aria-label={n}>
        <button type="button" className="nbw-pick-x" aria-label="סגירה" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <p className="nbw-exit-top">
          {brief.client}
          {' · '}
          {brief.title}
          {' · הגשה: '}
          {v}
        </p>
        <div className="ssp-title">
          <h3>{n}</h3>
          <p className="ssp-day">
            {'זמינות ליום השיבוץ: '}
            {_}
          </p>
        </div>
        <div className="ssp-list" role="listbox" aria-label={n}>
          {y.map((t) => {
            let n = p(t, d),
              r = !n && p(t, c),
              o = t.id === currentId,
              s = memberQueue(data, t.id).length,
              [l, u] = n ? vacationValue[n.type] || [n.type, 'away'] : ['פעיל', 'active'],
              f = [
                o && 'משובץ כעת',
                n && `חוזר ב-${helper_279(helper_280(n.to))}`,
                r && `${(vacationValue[r.type] || [r.type])[0]} היום`,
                `${s} בריפים פעילים`,
                tagFor?.(t.id),
              ]
                .filter(Boolean)
                .join(' · ');
            return (
              <button
                key={t.id}
                type="button"
                role="option"
                className={'ssp-card' + (m === t.id ? ' is-on' : '') + (n ? ' is-off' : '')}
                aria-selected={m === t.id}
                disabled={!!n || o}
                onClick={() => h(t.id)}
              >
                <UserAvatar id={memberUser(t.id)} name={t.name} />
                <span className="tsv-card-name">
                  <strong>{t.name}</strong>
                  <small>{f}</small>
                </span>
                <span className={'tsv-state ' + u}>{l}</span>
              </button>
            );
          })}
        </div>
        <div className="nbw-exit-actions">
          <button
            type="button"
            className="nbw-btn nbw-primary"
            disabled={!m}
            onClick={() => m && onSelect(m)}
          >
            שיבוץ
          </button>
          <button type="button" className="nbw-btn nbw-light" onClick={onClose}>
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
}
