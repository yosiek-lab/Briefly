// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import {
  dateAt,
  helper_28,
  compareMemberPriority,
  allowed,
  visibleBrief,
  userRole,
  managedStudioMembers,
  isTraffic,
  canHandleTraffic,
  requirePermission,
  approveBrief,
  confirmBriefPlacement,
  reassignMember,
  markParallelCompletion,
} from '@/lib/briefly';
import { first } from '@/components/task-wizard';

export const WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function workDates() {
  let out = [dateAt(0).slice(0, 10)];
  for (let t = 1; out.length < 5 && t < 14; t++) {
    let n = dateAt(t),
      r = new Date(n.slice(0, 10) + 'T12:00:00').getDay();
    r !== 5 && r !== 6 && out.push(n.slice(0, 10));
  }
  return out;
}

export const WORK_DATES = workDates();

export const PLAN_DAYS = [
  ...WORK_DATES.map((e, t) => (t === 0 ? 'היום' : WEEKDAYS[new Date(e + 'T12:00:00').getDay()])),
  'בהמשך',
];

export function planDay(e) {
  let t = e.slice(0, 10),
    n = WORK_DATES.findIndex((e) => t <= e);
  return n < 0 ? 'בהמשך' : PLAN_DAYS[n];
}

export function dateForPlanDay(day) {
  let t = PLAN_DAYS.indexOf(day);
  if (t >= 0 && t < WORK_DATES.length) return WORK_DATES[t];
  let last = new Date(WORK_DATES[WORK_DATES.length - 1] + 'T12:00:00');
  return (last.setDate(last.getDate() + 1), last.toISOString().slice(0, 10));
}

export function helper_8(e) {
  if (e === 'בהמשך' || e === 'באיחור') return e;
  let t =
    e === 'מחר'
      ? WORK_DATES[1]
      : e === 'מחרתיים'
        ? WORK_DATES[2]
        : /^\d{4}-\d{2}-\d{2}/.test(e)
          ? e.slice(0, 10)
          : PLAN_DAYS.includes(e)
            ? dateForPlanDay(e)
            : '';
  return t
    ? `${t === WORK_DATES[0] ? 'היום' : WEEKDAYS[new Date(t + 'T12:00:00').getDay()]} · ${Number(t.slice(8, 10))}.${Number(t.slice(5, 7))}`
    : e;
}

export function memberPlanDate(b, memberId) {
  return helper_28(b)
    ? dateAt().slice(0, 10)
    : b.memberPlanDates?.[memberId] || b.priorityDate || dateAt().slice(0, 10);
}

export function memberPlanDay(b, memberId) {
  return planDay(memberPlanDate(b, memberId));
}

export function plannedMembers(b) {
  return [
    ...new Set([
      ...Object.values(b.assignees),
      ...Object.entries(b.approverAssignments || {})
        .filter(([role]) => !['טראפיק', 'תקציבאי/ת'].includes(role))
        .map(([, e]) => e),
      ...Object.values(b.roleApproverAssignments || {}).flatMap((e) => Object.values(e)),
    ]),
  ];
}

export function memberQueue(e, memberId, day) {
  return e.briefs
    .filter(
      (b) =>
        b.stage === 'active' &&
        !b.splitIds?.length &&
        plannedMembers(b).includes(memberId) &&
        (!day || memberPlanDay(b, memberId) === day),
    )
    .sort((n, b) => compareMemberPriority(e, memberId, n, b) || n.id - b.id);
}

export function sharedPlanDay(b) {
  let days = plannedMembers(b).map((t) => memberPlanDay(b, t)),
    unassigned = !Object.values(b.assignees || {}).some(Boolean);
  return (
    PLAN_DAYS.find((day) => days.includes(day)) ||
    planDay(unassigned && b.deadline ? b.deadline.slice(0, 10) : b.priorityDate || dateForPlanDay('היום'))
  );
}

export function sharedPlanRanks(e) {
  let ranks = new Map();
  for (let member of e.members)
    for (let day of PLAN_DAYS)
      memberQueue(e, member.id, day).forEach((b, index) => {
        sharedPlanDay(b) === day && ranks.set(b.id, Math.min(ranks.get(b.id) ?? 1 / 0, index + 1));
      });
  return ranks;
}

export function compareSharedPlan(ranks, t, b) {
  return (
    Number(helper_28(b)) - Number(helper_28(t)) ||
    (ranks.get(t.id) ?? 1 / 0) - (ranks.get(b.id) ?? 1 / 0) ||
    t.deadline.localeCompare(b.deadline) ||
    t.id - b.id
  );
}

export function canPlanMember(e, actor, b, memberId, shared = false) {
  return !allowed(e, actor, 'priority') ||
    !visibleBrief(e, actor, b) ||
    !['active', 'placement'].includes(b.stage) ||
    b.splitIds?.length ||
    !plannedMembers(b).includes(memberId)
    ? false
    : userRole(actor) === 'studioManager'
      ? managedStudioMembers(e, actor).some((m) => m.id === memberId)
      : (shared && isTraffic(actor) && allowed(e, actor, 'overview')) || canHandleTraffic(b, actor);
}

export function placeMemberBrief(e, memberId, n, placement, actor, shared = false) {
  let b = e.briefs.find((e) => e.id === n);
  if (!b || !canPlanMember(e, actor, b, memberId, shared))
    throw Error('אין הרשאה לשינוי השיבוץ ברשימת העובד.');
  helper_28(b) &&
    (placement = {
      ...placement,
      date: dateAt().slice(0, 10),
    });
  {
    let i = memberQueue(e, memberId, planDay(placement.date)).filter((e) => e.id !== n),
      a = i.filter(helper_28).length,
      s = placement.beforeId === void 0 ? i.length : i.findIndex((e) => e.id === placement.beforeId);
    s >= 0 &&
      ((s = helper_28(b) ? Math.min(s, a) : Math.max(s, a)),
      (placement = {
        ...placement,
        beforeId: i[s]?.id,
      }));
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(placement.date) || !Number.isFinite(Date.parse(placement.date)))
    throw Error('יש לבחור יום עבודה תקין.');
  let day = planDay(placement.date),
    others = memberQueue(e, memberId, day).filter((e) => e.id !== n);
  if (placement.beforeId !== void 0 && !others.some((e) => e.id === placement.beforeId))
    throw Error('מיקום השיבוץ השתנה. יש לבחור מיקום ברשימה העדכנית.');
  let before = memberQueue(e, memberId, day).findIndex((e) => e.id === n),
    target =
      placement.beforeId === void 0 ? others.length : others.findIndex((e) => e.id === placement.beforeId);
  if (before === target && memberPlanDate(b, memberId) === placement.date) return e;
  let ids = memberQueue(e, memberId)
      .filter((e) => e.id !== n)
      .map((e) => e.id),
    anchor = placement.beforeId ?? others.at(-1)?.id,
    index = anchor === void 0 ? ids.length : ids.indexOf(anchor) + +(placement.beforeId === void 0);
  return (
    ids.splice(Math.max(0, index), 0, n),
    {
      ...e,
      memberOrders: {
        ...e.memberOrders,
        [memberId]: ids,
      },
      briefs: e.briefs.map((a) =>
        a.id === n
          ? {
              ...a,
              memberPlanDates: {
                ...a.memberPlanDates,
                [memberId]: placement.date,
              },
              priorityMove: {
                id: crypto.randomUUID(),
                memberId: memberId,
              },
              history: [
                ...a.history,
                {
                  time: new Date().toISOString(),
                  text:
                    'שיבוץ ברשימת ' +
                    (e.members.find((m) => m.id === memberId)?.name || memberId) +
                    ' ל' +
                    day +
                    ', מקום ' +
                    (target + 1) +
                    ' על ידי ' +
                    (e.organization?.users.find((e) => e.id === actor)?.name || actor),
                },
              ],
            }
          : a,
      ),
    }
  );
}

export function focusFn(e, t, n, r, i) {
  let a = e.briefs.find((e) => e.id === t);
  if (!a) throw Error('הבריף לא נמצא.');
  let o = Object.fromEntries(
      Object.entries(n)
        .filter(([e, t]) => e.startsWith('focus:') && t.trim())
        .map(([e, t]) => [e.slice(6), t.trim()]),
    ),
    s = Object.keys(n)
      .filter((e) => e.startsWith('drop:'))
      .map((e) => e.slice(5)),
    c = Object.fromEntries(
      Object.entries(n)
        .filter(([e]) => e.startsWith('merge:'))
        .map(([e, t]) => [e.slice(6), JSON.parse(t)]),
    );
  if (
    ((n = Object.fromEntries(
      Object.entries(n).filter(
        ([e]) => !e.startsWith('focus:') && !e.startsWith('drop:') && !e.startsWith('merge:'),
      ),
    )),
    s.length || Object.keys(c).length)
  ) {
    let n = a.roles.filter((e) => !s.includes(e)),
      r = Object.fromEntries(Object.entries(a.roleTasks || {}).filter(([e]) => !s.includes(e))),
      i = {
        ...a,
        roles: n,
        roleTasks: r,
        mergedTasks: Object.keys(c).length
          ? {
              ...(a.mergedTasks || {}),
              ...c,
            }
          : a.mergedTasks,
      };
    ((a = i),
      (e = {
        ...e,
        briefs: e.briefs.map((e) => (e.id === t ? i : e)),
      }));
  }
  let l = Object.keys(n).filter((e) => e.includes('#') && !e.includes(':') && !a.roles.includes(e));
  if (l.length || Object.keys(o).length || Object.keys(a.trafficFocus || {}).length) {
    let r = [...a.roles];
    for (let e of l.sort()) {
      let t = first(e),
        n = Math.max(...r.map((e, n) => (first(e) === t ? n : -1)));
      r.splice(n + 1, 0, e);
    }
    let i = r.filter((e) => !e.includes('#') || n[e]);
    a = {
      ...a,
      roles: i,
      trafficFocus: Object.keys(o).length ? o : void 0,
    };
    let s = a;
    e = {
      ...e,
      briefs: e.briefs.map((e) => (e.id === t ? s : e)),
    };
  }
  if ((requirePermission(e, i, 'approve'), !canHandleTraffic(a, i))) throw Error('אין הרשאה לאישור הבריף.');
  for (let e of a.roles)
    if (n[e] && !r[n[e]]) throw Error('יש לקבוע מיקום ברשימת המשימות של כל בעל תפקיד ששובץ.');
  let u = r[value_5];
  u &&
    ((r = {
      ...r,
    }),
    delete r[value_5]);
  let d = approveBrief(
      a.stage === 'placement'
        ? {
            ...e,
            briefs: e.briefs.map((e) =>
              e.id === t
                ? {
                    ...e,
                    stage: 'pending',
                  }
                : e,
            ),
          }
        : e,
      t,
      n,
      i,
    ),
    f = d.briefs.find((e) => e.id === t);
  for (let e of f.splitIds || [t]) {
    let t = d.briefs.find((t) => t.id === e);
    for (let n of new Set(Object.values(t.assignees))) d = placeMemberBrief(d, n, e, r[n], i);
    d = confirmBriefPlacement(d, e, i);
  }
  return u ? helper_9(d, t, u) : d;
}

export const value_5 = '__prio';

export function helper_9(e, t, n) {
  let r = n.date.slice(0, 10),
    i = e.briefs
      .filter((e) => e.id !== t && (e.priorityDate || '').slice(0, 10) === r)
      .sort((e, t) => e.priority - t.priority),
    a = n.beforeId === void 0 ? void 0 : i.find((e) => e.id === n.beforeId),
    o = a
      ? a.priority - 0.5
      : i.length
        ? i.at(-1).priority + 0.5
        : Math.min(0, ...e.briefs.map((e) => e.priority)) - 1;
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            priorityDate: r,
            priority: o,
          }
        : e,
    ),
  };
}

export function helper_10(e, t, n, r, i, a) {
  return placeMemberBrief(reassignMember(e, t, n, r, a), r, t, i, a);
}

export function helper_11(e, t, n, r, i, a) {
  return markParallelCompletion(focusFn(e, t, n, r, a), t, i, a);
}
