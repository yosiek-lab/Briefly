// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MenuSelect } from '@/components/menu-select';
import {
  ORG_ROLES,
  isFemaleName,
  helper_28,
  waitingFn,
  roleStatus,
  currentMemberSummaries,
  memberStatus,
  briefTraffic,
  USERS,
  briefAccount,
  displayBriefNumber,
} from '@/lib/briefly';
import { Checkbox } from '@/components/ui/checkbox';
import { UserAvatar } from '@/components/user-avatar';
import { rowMeta } from '@/lib/row-meta';

export function DepartmentEditor({ value: e, data: data, onClose: onClose, onSave: onSave }) {
  let [draft, setDraft] = useState(() => structuredClone(e)),
    [error, setError] = useState(''),
    members = data.members.filter((m) =>
      data.organization?.users.some((t) => t.memberId === m.id && t.active),
    ),
    managers =
      data.organization?.users.filter(
        (e) =>
          e.active &&
          ['accountManager', 'trafficManager', 'studioManager', 'creativeDirector'].includes(e.role),
      ) || [];
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="admin-modal" dir="rtl">
        <DialogTitle>
          {data.organization?.briefDepartments?.some((t) => t.id === e.id) ? 'עריכת מחלקה' : 'מחלקה חדשה'}
        </DialogTitle>
        <DialogDescription className="admin-modal-subtitle">
          שם, ניהול המחלקה ובעלי התפקיד שיופיעו בשיבוץ
        </DialogDescription>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            try {
              onSave(draft);
            } catch (e) {
              setError(e.message);
            }
          }}
        >
          <div className="admin-modal-scroll">
            <div className="admin-form-grid">
              <label>
                שם המחלקה וסוג הבריף
                <Input
                  required
                  autoFocus
                  value={draft.name}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      name: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                ניהול המחלקה
                <MenuSelect
                  value={draft.managerId || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      managerId: e.target.value,
                    })
                  }
                >
                  <option value="">בחירת מנהל</option>
                  {managers.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                      {' · '}
                      {e.job || e.jobTitle || ORG_ROLES[e.role]}
                    </option>
                  ))}
                </MenuSelect>
              </label>
            </div>
            <label className="configuration-check">
              <Checkbox
                checked={draft.enabled}
                onCheckedChange={(v) =>
                  setDraft({
                    ...draft,
                    enabled: v === true,
                  })
                }
              />
              הצגה ברשימת סוגי הבריפים
            </label>
            <fieldset>
              <legend>בעלי תפקיד במחלקה</legend>
              <div className="configuration-member-options">
                {members.map((m) => (
                  <label key={m.id}>
                    <Checkbox
                      checked={draft.memberIds.includes(m.id)}
                      onCheckedChange={(v) =>
                        setDraft({
                          ...draft,
                          memberIds:
                            v === true
                              ? [...draft.memberIds, m.id]
                              : draft.memberIds.filter((t) => t !== m.id),
                        })
                      }
                    />
                    <UserAvatar
                      id={data.organization?.users.find((t) => t.memberId === m.id)?.id || m.id}
                      name={m.name}
                      className="admin-avatar"
                    />
                    <span>
                      {m.name}
                      <small>{m.role === 'קופירייטרים' ? 'קופי' : m.role}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-modal-actions">
            <button className="btn green" type="submit">
              שמירת המחלקה
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const value_199 = ['קריאייטיב', 'סושיאל', 'סטודיו', 'סטודיו AI'];

export const value_200 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const helper_381 = (e) => String(e).padStart(2, '0');

export const helper_382 = (e) =>
  `${e.getFullYear()}-${helper_381(e.getMonth() + 1)}-${helper_381(e.getDate())}`;

export const helper_383 = (e, t) => {
  let n = new Date(e);
  return (n.setDate(n.getDate() + t), n);
};

export const helper_384 = (e, t) => {
  let n = helper_383(e, t);
  for (; n.getDay() === 5 || n.getDay() === 6;) n = helper_383(n, t);
  return n;
};

export const helper_385 = (e) => (e === 0 ? 'מהיום' : e === 1 ? 'יום אחד' : `${e} ימים`);

export const helper_386 = (e) => `${e.slice(8, 10)}.${e.slice(5, 7)}`;

export const value_201 = {
  ארט: 'קריאייטיב',
  קופירייטרים: 'קריאייטיב',
  'מנהל קריאייטיב': 'קריאייטיב',
  'מנהל סושיאל': 'סושיאל',
  'יוצרי תוכן': 'סושיאל',
  סטודיו: 'סטודיו',
  דיגיטל: 'סטודיו',
  'מנהלת הסטודיו': 'סטודיו',
  'מנהלת סטודיו AI': 'סטודיו AI',
  מושיין: 'סטודיו AI',
  'דיגיטל · AI': 'סטודיו AI',
};

export const helper_387 = (e) => value_201[e.role];

export const helper_388 = (e) => {
  let t = isFemaleName(e.name);
  return (
    {
      ארט: 'ארט',
      קופירייטרים: 'קופי',
      'מנהל קריאייטיב': t ? 'מנהלת קריאייטיב' : 'מנהל קריאייטיב',
      'מנהל סושיאל': t ? 'מנהלת סושיאל' : 'מנהל סושיאל',
      'יוצרי תוכן': t ? 'יוצרת תוכן' : 'יוצר תוכן',
      סטודיו: 'ביצוע',
      דיגיטל: 'דיגיטל',
      'מנהלת הסטודיו': t ? 'מנהלת הסטודיו' : 'מנהל הסטודיו',
      'מנהלת סטודיו AI': t ? 'מנהלת סטודיו AI' : 'מנהל סטודיו AI',
      מושיין: 'וידאו',
      'דיגיטל · AI': t ? 'יוצרת AI' : 'יוצר AI',
    }[e.role] || e.role
  );
};

export const helper_389 = (e, t) =>
  (e.absences || []).some((e) => e.from.slice(0, 10) <= t && t <= (e.to || e.from).slice(0, 10));

export const helper_390 = (e) => Math.max(0, ...e.history.map((e) => Date.parse(e.time) || 0));

export const helper_391 = (e, t) => (e ? Math.max(0, (t - e) / 36e5) : 0);

export const helper_392 = (e) => (e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0);

export const doneFn_9 = (e) => (e === 'done' ? [1, 0, 0] : e === 'working' ? [0, 1, 0] : [0, 0, 1]);

export const helper_393 = (e, t) => [e[0] + t[0], e[1] + t[1], e[2] + t[2]];

export const helper_394 = (e) => e[0] + e[1] + e[2];

export const helper_395 = (e) =>
  helper_28(e)
    ? 'q'
    : {
        done: 'g',
        working: 'b',
        waiting: 'w',
      }[waitingFn(e, e.work)];

export function activeFn_10(e, t = new Date()) {
  let n = t.getTime(),
    r = helper_382(t),
    i = helper_382(helper_384(t, 1)),
    a = helper_382(helper_384(t, -1)),
    o = e.briefs.filter((e) => !e.splitIds?.length),
    s = o.filter((e) => e.stage === 'active' && !e.frozen),
    c = (e) => waitingFn(e, e.work),
    l = (e) => rowMeta(e).dept,
    u = (e) => e.deadline.slice(0, 10) < r && c(e) !== 'done',
    d = (e) => `${e.client} · ${e.title}`,
    f = (e, t) =>
      helper_28(e)
        ? 'קופה מהירה'
        : t
          ? `באיחור, ${helper_386(e.deadline)}`
          : e.deadline.slice(0, 10) === r
            ? `היום, ${e.deadline.slice(11, 16)}`
            : e.deadline.slice(0, 10) === i
              ? `מחר, ${e.deadline.slice(11, 16)}`
              : `${helper_386(e.deadline)}, ${e.deadline.slice(11, 16)}`,
    p = s.filter(u),
    m = {
      active: s.length,
      working: s.filter((e) => c(e) === 'working').length,
      waiting: s.filter((e) => c(e) === 'waiting').length,
      done: s.filter((e) => c(e) === 'done').length,
      late: p.length,
      lateYesterday: p.filter((e) => e.deadline.slice(0, 10) === a).length,
    },
    h = o.filter((e) => e.stage === 'pending' || e.stage === 'placement'),
    g = s.filter((e) =>
      e.roles.some(
        (t) =>
          roleStatus(e, t) === 'done' &&
          e.assignees[t] &&
          !currentMemberSummaries(e).some((e) => e.role === t),
      ),
    ),
    _ = (e) =>
      (e.memberSummaries || [])
        .filter((t) => t.round === e.round && t.approval?.status === 'pending')
        .map((e) => Date.parse(e.approval.sentAt || e.savedAt) || 0),
    v = s.filter((e) => _(e).length),
    y = o.filter((e) => e.stage === 'completed'),
    b = o.filter((e) => e.stage === 'active' && e.frozen),
    x = (e) =>
      Date.parse([...e.history].reverse().find((e) => e.text.includes('הקפ'))?.time || '') || helper_390(e),
    S = {
      all: h.length + g.length + v.length + y.length,
      assign: h.length,
      assignAvg: helper_392(h.map((e) => helper_391(helper_390(e), n))),
      summary: g.length,
      summaryAvg: helper_392(g.map((e) => helper_391(helper_390(e), n))),
      approval: v.length,
      approvalAvg: helper_392(v.map((e) => helper_391(Math.min(..._(e)), n))),
      closing: y.length,
      closingAvg: helper_392(y.map((e) => helper_391(helper_390(e), n))),
      frozen: b.length,
      frozenOldest: Math.max(0, ...b.map((e) => Math.floor(helper_391(x(e), n) / 24))),
    },
    C = e.members.filter((e) => e.active !== false && helper_387(e)),
    w = Object.fromEntries(
      value_199.map((e) => {
        let t = C.filter((t) => helper_387(t) === e),
          n = s.filter((t) => l(t) === e),
          r = [
            n.filter((e) => c(e) === 'waiting').length,
            n.filter((e) => c(e) === 'working').length,
            n.filter((e) => c(e) === 'done').length,
          ];
        return [
          e,
          {
            people: t.length,
            per: t.length ? (n.length / t.length).toFixed(1) : '0',
            v: r,
          },
        ];
      }),
    ),
    T = (e) => ({
      l: `${e.name} · ${helper_388(e)}`,
      id: e.id,
      v: s
        .filter((t) => Object.values(t.assignees).includes(e.id))
        .reduce((t, n) => helper_393(t, doneFn_9(memberStatus(n, e.id))), [0, 0, 0]),
    }),
    E = (e) =>
      e
        .filter((e) => helper_394(e.v))
        .sort((e, t) => helper_394(t.v) - helper_394(e.v) || t.v[1] - e.v[1] || e.l.localeCompare(t.l, 'he')),
    D = (e) =>
      E(
        [...new Set(e.map((e) => e.client))].map((t) => ({
          l: t,
          v: e.filter((e) => e.client === t).reduce((e, t) => helper_393(e, doneFn_9(c(t))), [0, 0, 0]),
        })),
      ),
    O = (e) => (e === 'all' ? s : s.filter((t) => l(t) === e)),
    k = ['all', ...value_199],
    A = Object.fromEntries(k.map((e) => [e, E(C.filter((t) => e === 'all' || helper_387(t) === e).map(T))])),
    j = Object.fromEntries(k.map((e) => [e, D(O(e))])),
    M = [...s]
      .sort(
        (e, t) =>
          Number(u(t)) - Number(u(e)) ||
          Number(helper_28(t)) - Number(helper_28(e)) ||
          e.deadline.localeCompare(t.deadline),
      )
      .map((e) => ({
        id: e.id,
        name: d(e),
        dept: l(e),
        when: f(e, u(e)),
        late: u(e),
        tone: helper_395(e),
      })),
    N = Object.fromEntries(
      k.map((e) => {
        let t = O(e);
        return [
          e,
          [t.filter((e) => e.deadline.slice(0, 10) === r || helper_28(e)).length, t.filter(u).length],
        ];
      }),
    ),
    ee = (e) =>
      e === r
        ? 'היום'
        : e === i
          ? 'מחר'
          : `יום ${value_200[new Date(e + 'T12:00').getDay()]}, ${Number(e.slice(8, 10))}.${Number(e.slice(5, 7))}`,
    te = Object.fromEntries(
      value_199.map((e) => {
        let t = M.filter((t) => t.dept === e),
          n = new Map();
        for (let e of t) {
          let t = s.find((t) => t.id === e.id),
            i = e.late ? 'באיחור' : helper_28(t) ? r : t.deadline.slice(0, 10);
          (n.has(i) || n.set(i, []),
            n.get(i).push({
              id: e.id,
              tone: e.tone,
              name: e.name,
              when: e.when,
            }));
        }
        return [e, [...n].map(([e, t]) => [`${e === 'באיחור' ? 'באיחור' : ee(e)} · ${t.length}`, t])];
      }),
    ),
    P = (e) =>
      e.deadline.slice(0, 10) === r
        ? `להיום, ${e.deadline.slice(11, 16)}`
        : e.deadline.slice(0, 10) === i
          ? `למחר, ${e.deadline.slice(11, 16)}`
          : `ל-${helper_386(e.deadline)}, ${e.deadline.slice(11, 16)}`,
    F = (e) => `${Math.floor(e)}:${helper_381(Math.round((e % 1) * 60) % 60)}`,
    ne = (e) => {
      if (e.stage === 'pending') return 'ממתין לבדיקה ולשיבוץ';
      let t = e.roles.filter((t) => !e.assignees[t]);
      return t.length ? 'ממתין לשיבוץ ' + t.join(' ו') : 'ממתין לאישור השיבוץ';
    },
    I = [...new Set(h.map(briefTraffic))].map((e) => {
      let t = h
        .filter((t) => briefTraffic(t) === e)
        .sort((e, t) => helper_390(e) - helper_390(t))
        .map((e) => {
          let t = helper_391(helper_390(e), n);
          return {
            id: e.id,
            name: d(e),
            due: P(e),
            what: ne(e),
            time: F(t),
            late: t > S.assignAvg * 1.2 && t - S.assignAvg > 0.25,
          };
        });
      return [`${USERS[e]?.full || e} · ${t.length}`, t];
    }),
    L = [...new Set(b.map(briefTraffic))].map((e) => {
      let t = b
        .filter((t) => briefTraffic(t) === e)
        .sort((e, t) => x(e) - x(t))
        .map((e) => {
          let t = Math.floor(helper_391(x(e), n) / 24);
          return {
            id: e.id,
            name: d(e) + (e.freezeReason ? ' · ' + e.freezeReason : ''),
            who: USERS[briefAccount(e)]?.full || '',
            when: t === 0 ? 'היום' : t === 1 ? 'יום אחד' : `${t} ימים`,
          };
        });
      return [`${USERS[e]?.full || e} · ${t.length}`, t];
    }),
    R = C.length,
    z = C.filter((e) => !helper_389(e, r)).length,
    re = (e) =>
      Date.parse(
        [...e.history]
          .reverse()
          .find((e) => e.text.includes('סגרה את הבריף') || e.text.includes('סגר את הבריף'))?.time ||
          e.completion?.finishedAt ||
          '',
      ) || 0,
    B = (e) => !!e && helper_382(new Date(e)) === r,
    V = o.filter((e) => e.stage === 'closed' && B(re(e))),
    H = [...s, ...b, ...y, ...V],
    ie = {
      today: V.length,
      activeToday: H.length,
      rows: value_199.map((e) => ({
        dept: e,
        active: H.filter((t) => l(t) === e).length,
        closed: V.filter((t) => l(t) === e).length,
        summary: g.filter((t) => l(t) === e).length,
        approval: v.filter((t) => l(t) === e).length,
        closing: y.filter((t) => l(t) === e).length,
      })),
    },
    ae = (t) => e.members.find((e) => e.id === t)?.name || '',
    oe = (e) => {
      let t = new Date(e);
      return `${helper_381(t.getDate())}.${helper_381(t.getMonth() + 1)}, ${helper_381(t.getHours())}:${helper_381(t.getMinutes())}`;
    },
    se = [
      ...s.filter(helper_28).map((e) => {
        let t = e.assignees.סטודיו || Object.values(e.assignees).find(Boolean);
        return {
          id: e.id,
          num: displayBriefNumber(e),
          client: e.client,
          topic: e.title,
          account: USERS[briefAccount(e)]?.full || '',
          worker: ae(t) || 'טרם שובץ',
          closed: t && memberStatus(e, t) === 'done' ? 'ממתין לאישור' : 'בתיקונים',
          open: true,
        };
      }),
      ...o.flatMap((e) =>
        (e.completionHistory || [])
          .filter((e) => e.quick && B(Date.parse(e.finishedAt)))
          .map((t) => {
            let n = t.assignees?.סטודיו || Object.values(t.assignees || {}).find(Boolean);
            return {
              id: e.id,
              num: displayBriefNumber(e),
              client: e.client,
              topic: e.title,
              account: USERS[briefAccount(e)]?.full || '',
              worker: ae(n),
              closed: oe(Date.parse(t.finishedAt)),
              open: false,
            };
          }),
      ),
    ],
    ce = new Map();
  (se.forEach((e) => ce.set(e.client, (ce.get(e.client) || 0) + 1)),
    se.sort(
      (e, t) =>
        Number(t.open) - Number(e.open) ||
        ce.get(t.client) - ce.get(e.client) ||
        e.client.localeCompare(t.client, 'he'),
    ));
  let le = [],
    ue = 'מקור: נתוני היום',
    de = (e) => Math.max(1, Math.round((Date.parse(r) - Date.parse(e.deadline.slice(0, 10))) / 864e5));
  for (let e of [...p].sort((e, t) => e.deadline.localeCompare(t.deadline)).slice(0, 2))
    le.push({
      kind: 'alert',
      title: `${e.client} · בריף באיחור`,
      text: `הבריף '${e.title}' באיחור של ${de(e) === 1 ? 'יום' : de(e) + ' ימים'}.`,
      src: ue,
      link: 'לפתיחת הבריף',
      brief: e.id,
    });
  let U = s.filter((e) => e.deadline.slice(0, 10) === r && !helper_28(e)).filter((e) => c(e) === 'waiting');
  if (U.length) {
    let e = [...U].sort((e, t) => e.deadline.localeCompare(t.deadline))[0];
    le.push({
      kind: 'alert',
      title: U.length === 1 ? 'בריף להיום עוד לא התחיל' : `${U.length} בריפים להיום עוד לא התחילו`,
      text: `הקרוב: ${e.client} · '${e.title}', להגשה היום ב-${e.deadline.slice(11, 16)}.`,
      src: ue,
      link: 'לפתיחת הבריף',
      brief: e.id,
    });
  }
  let [fe, W] = [...ce].sort((e, t) => t[1] - e[1])[0] || ['', 0];
  W >= 2 &&
    le.push({
      kind: 'alert',
      title: `${fe} · ${W} קופות מהירות היום`,
      text: 'אולי שווה לפתוח בריף מסודר במקום תיקונים חוזרים.',
      src: 'מקור: קופה מהירה · היום',
      link: 'לרשימת הקופות המהירות',
      pop: 10,
    });
  let pe = [...h].sort((e, t) => helper_390(e) - helper_390(t))[0];
  pe &&
    helper_391(helper_390(pe), n) >= 1 &&
    le.push({
      kind: 'alert',
      title: `${pe.client} · ממתין לשיבוץ`,
      text: `הבריף '${pe.title}' ממתין ${helper_396(helper_391(helper_390(pe), n))} אצל ${USERS[briefTraffic(pe)]?.full || 'הטראפיק'}.`,
      src: 'מקור: זמני תגובה · היום',
      link: 'לפתיחת הבריף',
      brief: pe.id,
    });
  let me = [...b].sort((e, t) => x(e) - x(t))[0];
  me &&
    le.push({
      kind: 'insight',
      title: `${me.client} · בריף מוקפא`,
      text: `'${me.title}' מוקפא ${helper_385(Math.floor(helper_391(x(me), n) / 24))}${me.freezeReason ? ': ' + me.freezeReason : '.'}`,
      src: ue,
      link: 'לבריפים המוקפאים',
      pop: 7,
    });
  let he = value_199
    .flatMap((e) =>
      A[e].slice(0, 1).map((t) => ({
        d: e,
        r: t,
        per: Number(w[e].per),
      })),
    )
    .sort((e, t) => helper_394(t.r.v) - t.per - (helper_394(e.r.v) - e.per))[0];
  he &&
    helper_394(he.r.v) >= he.per * 1.5 &&
    helper_394(he.r.v) - he.per >= 2 &&
    le.push({
      kind: 'insight',
      title: 'העומס לא מתחלק שווה',
      text: `${he.r.l.split(' · ')[0]} עם ${helper_394(he.r.v)} בריפים, ממוצע ${he.d} ${he.per.toFixed(1)}.`,
      src: ue,
      link: 'להשוואת הצוות',
      pop: 3,
      dept: he.d,
    });
  let ge = value_199
    .filter((e) => w[e].people)
    .map((e) => ({
      d: e,
      n: Number(w[e].per),
    }))
    .sort((e, t) => t.n - e.n);
  ge.length > 1 &&
    ge[0].n - ge[ge.length - 1].n >= 1 &&
    le.push({
      kind: 'insight',
      title: `${ge[0].d} · המחלקה העמוסה היום`,
      text: `${ge[0].n.toFixed(1)} בריפים לאדם, מול ${ge[ge.length - 1].n.toFixed(1)} ב${ge[ge.length - 1].d}.`,
      src: ue,
      link: 'לפירוט המחלקה',
      pop: 1,
      dept: ge[0].d,
    });
  let _e = j.all[0];
  (_e &&
    le.push({
      kind: 'insight',
      title: `${_e.l} · הלקוח הפעיל ביותר`,
      text: `${helper_394(_e.v)} בריפים פתוחים: ${_e.v[1]} בעבודה, ${_e.v[2]} בהמתנה${_e.v[0] ? `, ${_e.v[0]} הסתיימו` : ''}.`,
      src: ue,
      link: 'לפירוט הלקוחות',
      pop: 4,
    }),
    s.length &&
      !p.length &&
      le.push({
        kind: 'good',
        title: 'אין בריפים באיחור',
        text: N.all[0] ? `כל ${N.all[0]} הבריפים של היום עדיין בזמן.` : 'כל הבריפים הפעילים בזמן.',
        src: ue,
      }));
  let ve = ie.rows.slice().sort((e, t) => t.closed - e.closed)[0];
  return (
    ve &&
      ve.closed >= 2 &&
      le.push({
        kind: 'good',
        title: `${ve.dept} · ${ve.closed} בריפים נסגרו היום`,
        text: `מתוך ${ve.active} בריפים שהיו פעילים היום במחלקה.`,
        src: ue,
        link: 'לבריפים שנסגרו היום',
        pop: 11,
      }),
    {
      top: m,
      wait: S,
      load: w,
      available: z,
      staff: R,
      clients: j,
      people: A,
      deadlines: M,
      todayBy: N,
      byDay: te,
      waiting: I,
      frozen: L,
      insights: [
        ...le.filter((e) => e.kind === 'alert').slice(0, 3),
        ...le.filter((e) => e.kind === 'insight').slice(0, 3),
        ...le.filter((e) => e.kind === 'good').slice(0, 2),
      ],
      closed: ie,
      quick: se,
    }
  );
}

export const helper_396 = (e) =>
  e < 1 ? `${Math.max(1, Math.round(e * 60))} דק׳` : `${(Math.round(e * 10) / 10).toString()} שעות`;
