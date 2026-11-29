// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import {
  helper_296,
  helper_291,
  helper_292,
  personalFn_2,
  helper_303,
  kindClass_2,
  PlanningBody,
  CevRowView,
  CevBackdropView_2,
  helper_294,
  CevBackdropView,
} from '@/components/planning-calendar';
import {
  addDays,
  weekStart,
  value_132,
  shortDayMonth,
  absenceDays,
  dayKey_2,
  absenceClass,
} from '@/lib/calendar-utils';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { NbwBackdropView } from '@/app/page';
import { briefAccount, USERS, briefTraffic, displayBriefNumber } from '@/lib/briefly';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const kindClass = (kind) =>
  kind === 'יום צילום'
    ? 'shoot'
    : kind === 'פגישת לקוח'
      ? 'meeting'
      : kind === 'אירוע משרד'
        ? 'office'
        : 'team';

export const LEGEND = [
  ['פגישה פנימית', 'team'],
  ['פגישה חיצונית', 'meeting'],
  ['אירוע משרד', 'office'],
  ['אישי', 'personal'],
  ['חופשה', 'vacation'],
  ['מחלה', 'sick'],
  ['יום צילום', 'shoot'],
];

export const value_143 = {
  team: '#9a9a9a',
  meeting: '#d96ba8',
  shoot: '#d9a800',
  vacation: '#6f8bef',
  sick: '#e07a7a',
  office: '#9b84f0',
  personal: '#4fb3a2',
  away: '#9a9a9a',
};

export const helper_304 = (e) => {
  let t = e.match(/(\d+):(\d+)\s*-\s*(\d+):(\d+)/);
  if (!t) return '';
  let n = t[3] * 60 + +t[4] - (t[1] * 60 + +t[2]);
  return n >= 60 && n % 60 == 0
    ? n === 60
      ? 'שעה'
      : n === 120
        ? 'שעתיים'
        : n / 60 + ' שעות'
    : n > 60
      ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') + ' שעות'
      : n + ' דק׳';
};

export function Cal2RailView({
  person,
  team,
  title: n,
  members = [],
  planning,
  railTarget,
  me: o,
  briefs = [],
  onAbsence,
  chatWith,
} = {}) {
  let [u, d] = useState(() => new Set()),
    [p, m] = useState(null),
    [h, g] = useState(null),
    [_, v] = useState('all'),
    y = person || team?.find((e) => e.name === _),
    [b] = useState(() => new Date()),
    x = (e) => {
      let t = new Date(e);
      for (; t.getDay() === 5 || t.getDay() === 6;) t.setDate(t.getDate() + 1);
      return t;
    },
    [S, C] = useState(() => x(new Date())),
    [w, T] = useState(() => x(new Date())),
    E = (e) => {
      let t = x(e);
      (T(t), C(t));
    },
    [D, O] = useState('week'),
    [A, j] = useState(null);
  helper_296();
  let M = helper_291(briefs),
    N = helper_292,
    [ee, te] = useState(''),
    P = planning ? '' : ee.trim().toLowerCase(),
    F = (...e) => !P || e.some((e) => !!e && e.toLowerCase().includes(P)),
    ne = (e) => {
      let t = e.src?.brief;
      return F(e.title, e.people, t?.client, t?.title, t?.number);
    },
    z = (e) => F(e.name),
    [re, B] = useState(null),
    [V, H] = useState(null),
    [ie, ae] = useState(null),
    [oe, se] = useState(null),
    ce = o?.name || person?.name,
    le = M.filter(
      (n) =>
        n.kind !== 'personal' ||
        n.organizer === ce ||
        (!!(person || team?.find((e) => e.name === _)) &&
          (person || team?.find((e) => e.name === _)).name === n.organizer),
    )
      .map((e) => personalFn_2(e, ce))
      .filter(ne),
    ue = (e) => {
      e.src ? H(e.src) : j(e);
    },
    de = (e) => {
      (N((t) =>
        e.id && t.some((t) => t.id === e.id)
          ? t.map((t) => {
              if (t.id !== e.id) return t;
              let n =
                  t.date.getTime() !== e.date.getTime() ||
                  t.start !== e.start ||
                  t.end !== e.end ||
                  !!t.allDay != !!e.allDay,
                r = new Date().toISOString();
              return {
                ...e,
                id: e.id,
                sentAt: n ? r : t.sentAt,
                movedAt: n ? r : t.movedAt,
              };
            })
          : [
              ...t,
              {
                ...e,
                id: Math.max(0, ...t.map((e) => e.id)) + 1,
                sentAt: new Date().toISOString(),
              },
            ],
      ),
        B(null),
        C(x(e.date)));
    },
    U = le.filter((e) => (!y || helper_303(e.people, y)) && !u.has(kindClass_2(e.kind))),
    fe = new Date(S.getFullYear(), S.getMonth(), 1),
    W = new Date(S.getFullYear(), S.getMonth() + 1, 0),
    pe = (
      D === 'day'
        ? [new Date(S.getFullYear(), S.getMonth(), S.getDate())]
        : D === 'week'
          ? Array.from(
              {
                length: 7,
              },
              (e, t) => addDays(weekStart(S), t),
            )
          : Array.from(
              {
                length: Math.ceil((fe.getDay() + W.getDate()) / 7) * 7,
              },
              (e, t) => addDays(weekStart(fe), t),
            )
    ).filter((e) => e.getDay() < 5),
    me =
      D === 'day'
        ? `${value_132[S.getDay()]} ${shortDayMonth(S)}`
        : D === 'week'
          ? `${value_132[pe[0].getDay()]} ${shortDayMonth(pe[0])} עד ${value_132[pe.at(-1).getDay()]} ${shortDayMonth(pe.at(-1))}`
          : S.toLocaleDateString('he-IL', {
              month: 'long',
              year: 'numeric',
            }),
    he = (e) => {
      (C(new Date(e.getFullYear(), e.getMonth(), e.getDate())), T(e), O('day'));
    },
    ge = (e) =>
      members
        .filter(z)
        .flatMap((t) =>
          t.absences
            .filter((t) => absenceDays(t, b).has(dayKey_2(e)))
            .map((e) => ({
              member: t,
              type: e.type,
            })),
        )
        .filter((e) => (!y || e.member.name === y.name) && !u.has(absenceClass(e.type))),
    _e = (e) =>
      e.toLocaleDateString('he-IL', {
        day: 'numeric',
        month: 'long',
      }),
    ve = new Date(S.getFullYear(), S.getMonth(), 1),
    ye = new Date(S.getFullYear(), S.getMonth() + 1, 0).getDate(),
    be = Array.from(
      {
        length: Math.ceil((ve.getDay() + ye) / 7) * 7,
      },
      (e, t) => new Date(S.getFullYear(), S.getMonth(), t - ve.getDay() + 1),
    ),
    xe = (e) => dayKey_2(weekStart(e)),
    Se = xe(S),
    G = (e) =>
      [
        ...new Set([
          ...le
            .filter((t) => dayKey_2(t.date) === dayKey_2(e) && (!y || helper_303(t.people, y)))
            .map((e) => kindClass_2(e.kind)),
          ...members
            .filter(z)
            .flatMap((t) =>
              t.absences.filter((t) => absenceDays(t, b).has(dayKey_2(e))).map((e) => absenceClass(e.type)),
            ),
        ]),
      ].slice(0, 3),
    Ce = le
      .filter((e) => dayKey_2(e.date) === dayKey_2(b) && (!y || helper_303(e.people, y)))
      .sort((e, t) => e.time.localeCompare(t.time)),
    we = S.toLocaleDateString('he-IL', {
      month: 'long',
      year: 'numeric',
    }),
    Te = (
      <div className="cal2-rail">
        <section className="cal2-box cal2-month" aria-label="לוח חודשי">
          <div className="v2-rail-heading cal2-box-head">
            <span className="cal2-ic" aria-hidden="true">
              <svg
                width="48"
                height="44"
                viewBox="0 0 48 44"
                fill="none"
                stroke="#666"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18.29 7.29v6M30.29 7.29v6" />
                <rect x="10.79" y="10.29" width="27" height="27" rx="3" />
                <path d="M10.79 19.29h27" />
                <g fill="#666" stroke="none">
                  <circle cx="18.29" cy="25.29" r="1.5" />
                  <circle cx="24.29" cy="25.29" r="1.5" />
                  <circle cx="30.29" cy="25.29" r="1.5" />
                  <circle cx="18.29" cy="31.29" r="1.5" />
                  <circle cx="24.29" cy="31.29" r="1.5" />
                  <circle cx="30.29" cy="31.29" r="1.5" />
                </g>
              </svg>
            </span>
            <div className="v2-rail-heading-text">
              <h2>{we.replace(/^ב/, '')}</h2>
              <p className="v2-rail-subtitle">בחירת יום מציגה את השבוע שלו</p>
            </div>
            <div className="cal2-month-nav">
              <button
                type="button"
                aria-label="החודש הקודם"
                onClick={() => C((e) => new Date(e.getFullYear(), e.getMonth() - 1, 1))}
              >
                {__jsx(ChevronRight, {
                  size: 16,
                  strokeWidth: 1.5,
                })}
              </button>
              <button
                type="button"
                aria-label="החודש הבא"
                onClick={() => C((e) => new Date(e.getFullYear(), e.getMonth() + 1, 1))}
              >
                {__jsx(ChevronLeft, {
                  size: 16,
                  strokeWidth: 1.5,
                })}
              </button>
            </div>
          </div>
          <div className="cal2-grid" role="grid">
            <div className="cal2-wk is-head">
              {['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'].map((e, t) => (
                <span key={e} className={t > 4 ? 'is-off' : ''}>
                  {e}
                </span>
              ))}
            </div>
            {Array.from(
              {
                length: be.length / 7,
              },
              (e, t) => {
                let n = be.slice(t * 7, t * 7 + 7),
                  r = n.find(Boolean);
                return (
                  <div key={t} className={'cal2-wk' + (r && D !== 'month' && xe(r) === Se ? ' is-week' : '')}>
                    {n.map((e, t) =>
                      e ? (
                        <button
                          key={t}
                          type="button"
                          className={
                            'cal2-d' +
                            (t > 4 ? ' is-off' : '') +
                            (e.getMonth() === S.getMonth() ? '' : ' is-out') +
                            (dayKey_2(e) === dayKey_2(b) ? ' is-today' : '')
                          }
                          onClick={() => {
                            (E(e), D === 'month' && O('week'));
                          }}
                        >
                          <b>{e.getDate()}</b>
                          <span className="cal2-dots">
                            {t <= 4 &&
                              G(e).map((e) => (
                                <i
                                  key={e}
                                  style={{
                                    background: value_143[e],
                                  }}
                                />
                              ))}
                          </span>
                        </button>
                      ) : (
                        <span key={t} className="cal2-d is-empty" />
                      ),
                    )}
                  </div>
                );
              },
            )}
          </div>
        </section>
        {planning ? (
          <div className="cal2-box cal2-insights" ref={m} />
        ) : (
          <section className="cal2-box cal2-todaybox" aria-label="הלו״ז שלי היום">
            <div className="v2-rail-heading cal2-box-head">
              <span className="cal2-ic" aria-hidden="true">
                <svg
                  width="48"
                  height="44"
                  viewBox="0 0 48 44"
                  fill="none"
                  stroke="#666"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="24" cy="22" r="16.2" />
                  <path d="M24 22v-9.72M24 22h6.48" />
                </svg>
              </span>
              <div className="v2-rail-heading-text">
                <h2>הלו״ז שלי היום</h2>
                <p className="v2-rail-subtitle">
                  {value_132[b.getDay()]}
                  {' · '}
                  {b.getDate()}.{b.getMonth() + 1}
                  {' · '}
                  {Ce.length === 1 ? 'אירוע אחד' : Ce.length + ' אירועים'}
                </p>
              </div>
            </div>
            <div className="cal2-schedule">
              {Ce.length ? (
                Ce.map((e) => (
                  <button key={e.id} type="button" className="cal2-item" onClick={() => ue(e)}>
                    <time dir="ltr">{e.time.split(' - ')[0]}</time>
                    <i
                      style={{
                        background: value_143[kindClass_2(e.kind)],
                      }}
                    />
                    <span>
                      <b>{e.title.replace(' - ', ' · ')}</b>
                      <small>
                        {e.place}
                        {helper_304(e.time) ? ' · ' + helper_304(e.time) : ''}
                      </small>
                    </span>
                  </button>
                ))
              ) : (
                <p className="cal2-none">אין אירועים היום.</p>
              )}
            </div>
          </section>
        )}
      </div>
    ),
    Ee = planning
      ? planning.compact
        ? 'תכנון בריפים'
        : 'תכנון עומסים'
      : n || (person ? 'היומן שלי' : 'יומן משרדי');
  return (
    <section
      className={
        'office-calendar pastel-calendar ' +
        (planning ? 'planning-calendar' : '') +
        (planning?.compact ? ' is-compact' : '')
      }
      aria-label={Ee}
    >
      <header className="calendar-toolbar cal2-head">
        <div className="cal2-title">
          <h1 className="design-list-title calendar-title" id="calendar-period-title">
            {Ee}
          </h1>
          {!planning && <span className="cal2-sync">מסונכרן עם Outlook · לפני 2 דק׳</span>}
        </div>
        {!planning && (
          <label className="fd-search cal2-search">
            <svg
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="8.5" cy="8.5" r="6" />
              <path d="M13 13l4.5 4.5" />
            </svg>
            <input
              aria-label="חיפוש אירועים"
              placeholder="חיפוש אירועים"
              value={ee}
              onChange={(e) => te(e.target.value)}
            />
          </label>
        )}
        <div className="cal2-actions">
          {planning && !planning.compact && <div className="cal2-filters" ref={g} />}
          <div className="cal2-toggle" role="group" aria-label="תצוגה">
            {(planning
              ? [
                  ['week', 'שבוע'],
                  ['month', 'חודש'],
                ]
              : [
                  ['day', 'יום'],
                  ['week', 'שבוע'],
                  ['month', 'חודש'],
                ]
            ).map(([e, t]) => (
              <button
                key={e}
                type="button"
                aria-pressed={D === e}
                onClick={() => {
                  (e === 'day' && C(w), O(e));
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <button type="button" className="cal2-today" onClick={() => E(new Date())}>
            היום
          </button>
          {!planning && onAbsence && (
            <button type="button" className="cal2-absence" onClick={onAbsence}>
              עדכון היעדרות
            </button>
          )}
          {!planning && (
            <button type="button" className="cal2-new" onClick={() => B({})}>
              + אירוע חדש
            </button>
          )}
        </div>
      </header>
      {!planning && (
        <div className="cal2-chips" role="group" aria-label="סוגי אירועים">
          <div className="cal2-chipset">
            {LEGEND.map(([e, t]) => (
              <button
                key={e}
                type="button"
                className={'cal2-chip ' + t}
                aria-pressed={!u.has(t)}
                onClick={() =>
                  d((e) => {
                    let n = new Set(e);
                    return (n.has(t) ? n.delete(t) : n.add(t), n);
                  })
                }
              >
                <i
                  style={{
                    '--dot': value_143[t],
                  }}
                />
                <span className="cal2-chip-t">{e}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {!planning && team && team.length > 0 && (
        <nav className="calendar-person-tabs" aria-label="יומן לפי בעלי תפקיד">
          {[
            {
              name: 'all',
              label: 'כל הצוות',
            },
            ...team.map((e) => ({
              name: e.name,
              label: e.name,
            })),
          ].map((e) => (
            <button key={e.name} type="button" aria-pressed={_ === e.name} onClick={() => v(e.name)}>
              {e.label}
            </button>
          ))}
        </nav>
      )}
      {planning ? (
        <PlanningBody
          data={{
            ...planning,
            railTarget: p,
            filtersTarget: h,
          }}
          days={pe}
          mode={D}
          today={b}
          month={S.getMonth()}
          events={le}
          rangeLabel={me}
          onEvent={ue}
        />
      ) : (
        <div key={D + dayKey_2(pe[0])} className="calendar-days-scroll">
          {D === 'day' ? (
            <PcDaylineView
              date={pe[0]}
              away={ge(pe[0])}
              items={U.filter((e) => dayKey_2(e.date) === dayKey_2(pe[0]))}
              onEvent={ue}
            />
          ) : D === 'month' ? (
            <PcMonthView
              days={pe}
              month={S.getMonth()}
              today={b}
              chosen={w}
              setChosen={T}
              itemsOf={(e) => U.filter((t) => dayKey_2(t.date) === dayKey_2(e))}
              awayOf={ge}
              onEvent={ue}
              onOpenDay={planning ? void 0 : he}
            />
          ) : (
            <div className={'pc-grid ' + D} role="group" aria-labelledby="calendar-period-title">
              {pe.map((e) => {
                let t = U.filter((t) => dayKey_2(t.date) === dayKey_2(e)),
                  n = ge(e);
                return (
                  <section
                    key={dayKey_2(e)}
                    className={'pc-day ' + (dayKey_2(e) === dayKey_2(w) ? 'is-chosen ' : '')}
                    onClick={(t) => {
                      t.target.closest('.pc-event') || T(e);
                    }}
                    onDoubleClick={(t) => {
                      !planning && !t.target.closest('.pc-event') && he(e);
                    }}
                  >
                    <h3>
                      <span>
                        {value_132[e.getDay()]}
                        {' · '}
                        {e.getDate()}.{e.getMonth() + 1}
                      </span>
                    </h3>
                    {n.map(({ member, type }) => (
                      <div key={member.id + type} className={'pc-event ' + absenceClass(type)}>
                        <time>כל היום</time>
                        <strong>
                          {type}
                          {' · '}
                          {member.name}
                        </strong>
                      </div>
                    ))}
                    {n.length > 0 && t.length > 0 && <hr className="pc-divider" />}
                    {t.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className={'pc-event ' + kindClass_2(e.kind)}
                        onClick={() => ue(e)}
                      >
                        <time dir="ltr">{e.time}</time>
                        <strong>
                          {e.title.replace(' - ', ' · ')}
                          {e.place ? ' · ' + e.place : ''}
                        </strong>
                      </button>
                    ))}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}
      <Dialog
        open={!!A}
        onOpenChange={(e) => {
          e || j(null);
        }}
      >
        <DialogContent dir="rtl" className="calendar-event-dialog">
          {A && (
            <>
              <DialogTitle>{A.title}</DialogTitle>
              <DialogDescription>אירוע פיקטיבי להדגמה</DialogDescription>
              <dl>
                <dt>מועד</dt>
                <dd>
                  {_e(A.date)}
                  {' · '}
                  <span dir="ltr">{A.time}</span>
                </dd>
                <dt>סוג האירוע</dt>
                <dd>{A.kind}</dd>
                <dt>מיקום</dt>
                <dd>{A.place}</dd>
                <dt>משתתפים</dt>
                <dd>{A.people}</dd>
              </dl>
              <p>{A.note}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
      {railTarget && createPortal(Te, railTarget)}
      {re && (
        <CevRowView
          date={w}
          me={ce || 'מאיה רוזן'}
          canOffice={o?.canOffice ?? true}
          briefs={briefs}
          initial={re.initial}
          onClose={() => B(null)}
          onSave={de}
        />
      )}
      {V && (
        <CevBackdropView_2
          event={M.find((e) => e.id === V.id) || V}
          me={ce || ''}
          onClose={() => H(null)}
          onEdit={() => {
            (B({
              initial: V,
            }),
              H(null));
          }}
          onReschedule={() => {
            (B({
              initial: V,
            }),
              H(null));
          }}
          onDuplicate={() => {
            (B({
              initial: {
                ...V,
                id: 0,
                title: V.title,
              },
            }),
              H(null));
          }}
          onCancel={() => ae(V)}
          onAnswer={(e) => {
            let t = ce || '';
            (helper_294(V.id, t, e),
              H(
                (n) =>
                  n && {
                    ...n,
                    invitees: n.invitees.some((e) => e.name === t)
                      ? n.invitees.map((n) =>
                          n.name === t
                            ? {
                                ...n,
                                rsvp: e,
                              }
                            : n,
                        )
                      : [
                          ...n.invitees,
                          {
                            name: t,
                            rsvp: e,
                          },
                        ],
                  },
              ));
          }}
          onChat={
            chatWith?.(V.organizer)
              ? () => {
                  let e = chatWith(V.organizer);
                  (H(null), e?.());
                }
              : void 0
          }
        />
      )}
      {oe && <CevBackdropView event={oe} onClose={() => se(null)} onSend={() => se(null)} />}
      {ie && (
        <NbwBackdropView
          top={ie.brief ? ie.brief.client + ' · ' + ie.title : ie.title}
          title="לבטל את האירוע?"
          text="ההודעה על הביטול תישלח מ-Outlook לכל המוזמנים."
          onClose={() => ae(null)}
          actions={[
            {
              label: 'ביטול האירוע',
              primary: true,
              onClick: () => {
                (N((e) => e.filter((e) => e.id !== ie.id)), ae(null), H(null));
              },
            },
            {
              label: 'חזרה',
              onClick: () => ae(null),
            },
          ]}
        />
      )}
    </section>
  );
}

export function PcDaylineView({ date: e, away, items, onEvent }) {
  let i = useRef(null);
  useEffect(() => {
    let e = i.current,
      t = e?.closest('.calendar-days-scroll');
    if (e && t) {
      let n = e.getBoundingClientRect(),
        r = t.getBoundingClientRect(),
        i = e.parentElement?.querySelector('.pc-dayline-head');
      t.scrollTop += n.top - r.top + 328 - (i ? i.offsetHeight + 8 : 0);
    }
  }, [e.getTime()]);
  let a = (e) => {
      let t = [...(e || '').matchAll(/(\d{1,2}):(\d{2})/g)].map((e) => e[1] * 60 + +e[2]),
        n = t[0] ?? 0,
        r = t[1] ?? n + 30;
      return [n, Math.max(r, n + 30)];
    },
    o = Array.from(
      {
        length: 25,
      },
      (e, t) => 0 + t,
    );
  return (
    <section
      className="pc-dayline"
      aria-label={value_132[e.getDay()] + ' ' + e.getDate() + '.' + (e.getMonth() + 1)}
    >
      <div className="pc-dayline-head">
        <h3>
          <span>
            {value_132[e.getDay()]}
            {' · '}
            {e.getDate()}.{e.getMonth() + 1}
          </span>
        </h3>
        {away.length > 0 && (
          <div className="pc-allday">
            <span className="pc-allday-label">כל היום</span>
            <div className="pc-tags">
              {away.map(({ member, type }) => (
                <span key={member.id + type} className={'pc-tag ' + absenceClass(type)}>
                  {type}
                  {' · '}
                  {member.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="pc-hours-scroll" ref={i}>
        <div
          className="pc-hours"
          style={{
            height: 1004,
          }}
        >
          {o.map((e) => (
            <div
              key={e}
              className="pc-hour"
              style={{
                top: (e - 0) * 41,
              }}
            >
              <time>{String(e).padStart(2, '0')}:00</time>
              <i />
            </div>
          ))}
          {items.map((e) => {
            let [t, n] = a(e.time),
              i = Math.max(0, ((t - 0) / 60) * 41),
              o = Math.max(22, ((n - t) / 60) * 41 - 4);
            return (
              <button
                key={e.id}
                type="button"
                className={'pc-bar ' + kindClass_2(e.kind)}
                style={{
                  top: i + 10,
                  height: o,
                }}
                onClick={() => onEvent(e)}
              >
                <span dir="ltr" className="pc-bar-time">
                  {e.time}
                </span>
                <span className="pc-bar-title">
                  {' · ' + e.title.replace(' - ', ' · ') + (e.place ? ' · ' + e.place : '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PcMonthView({
  days,
  month,
  today: n,
  chosen,
  setChosen,
  itemsOf,
  awayOf,
  onEvent,
  onOpenDay,
}) {
  return (
    <div className="pc-month">
      <div className="pc-month-head">
        {days.slice(0, 5).map((e) => (
          <span key={dayKey_2(e)}>{value_132[e.getDay()]}</span>
        ))}
      </div>
      <div className="pc-month-grid" role="group" aria-labelledby="calendar-period-title">
        {days.map((e) => {
          let n = [
              ...awayOf(e).map(({ member, type }) => ({
                key: member.id + type,
                cls: absenceClass(type),
                text: type + ' · ' + member.name,
                ev: null,
              })),
              ...itemsOf(e).map((e) => ({
                key: 'e' + e.id,
                cls: kindClass_2(e.kind),
                text: (e.time || '').split(' - ')[0] + ' ' + e.title.replace(' - ', ' · '),
                ev: e,
              })),
            ],
            l = e.getMonth() !== month;
          return (
            <section
              key={dayKey_2(e)}
              className={
                'pc-mday' + (dayKey_2(e) === dayKey_2(chosen) ? ' is-chosen' : '') + (l ? ' is-outside' : '')
              }
              onClick={(t) => {
                t.target.closest('.pc-chip') || setChosen(e);
              }}
              onDoubleClick={(t) => {
                onOpenDay && !t.target.closest('.pc-chip') && onOpenDay(e);
              }}
            >
              <h3>
                <span>{e.getDate()}</span>
              </h3>
              {n.slice(0, 3).map((e) =>
                e.ev ? (
                  <button
                    key={e.key}
                    type="button"
                    className={'pc-chip ' + e.cls}
                    onClick={() => onEvent(e.ev)}
                  >
                    {e.text}
                  </button>
                ) : (
                  <span key={e.key} className={'pc-chip ' + e.cls}>
                    {e.text}
                  </span>
                ),
              )}
              {n.length > 3 && (
                <small className="pc-more">
                  {'עוד '}
                  {n.length - 3}
                </small>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function activeFn_8(e) {
  let t = e.organization,
    n = (t) => e.members.find((e) => e.id === t)?.name,
    r = (e) => {
      let n = t?.users.find((t) => t.id === e),
        r = n && t?.teams.find((e) => e.id === n.teamId),
        i = r && t?.users.find((e) => e.id === r.managerId);
      return i && i.id !== e ? i.name : void 0;
    };
  return e.briefs
    .filter((e) => !e.splitIds?.length && ['active', 'pending', 'returned', 'completed'].includes(e.stage))
    .slice()
    .sort((e, t) => t.id - e.id)
    .map((e) => {
      let t = briefAccount(e),
        i = [
          USERS[t]?.full,
          USERS[briefTraffic(e)]?.full,
          ...Object.values(e.assignees || {}).map(n),
          r(t),
        ].filter((e) => !!e);
      return {
        id: e.id,
        number: displayBriefNumber(e),
        client: e.client,
        title: e.title,
        logo: CLIENT_LOGOS[e.client],
        people: [...new Set(i)],
      };
    });
}
