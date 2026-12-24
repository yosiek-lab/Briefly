// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import {
  isSystemMessage,
  messageTargets,
  messageResolvedFor,
  isRoundSummaryMessage,
  resolveMessageFor,
  normalizeSystemMessage,
} from '@/lib/message-rules';
import { first } from '@/components/task-wizard';
import { rowMeta } from '@/lib/row-meta';
import { trafficReminderTargets } from '@/lib/traffic-reminders';
import { reconcileWorkflowNotifications } from '@/lib/notification-policy';
import { initializeAnalytics, collectAnalytics, preserveDemoScenario } from '@/lib/analytics';
import {
  defaultUserAppearance,
  reviewedDashboardAppearance,
  configuredUserAppearance,
  PASTEL_APPEARANCE,
  validAppearance,
} from '@/lib/dashboard-appearance';
import {
  installProfilePhotos,
  userInitials,
  userColor,
  value_12,
  value_11,
  DEMO_PORTRAITS,
  value_9,
  EXTRA_DEMO_PORTRAITS,
  value_10,
} from '@/lib/user-appearance';
import { matchesBriefFocus } from '@/lib/brief-focus';
import { LABEL_ROLE } from '@/components/brief-wizard-v2';

export function briefFn(e, t, n) {
  if (
    t.recipient !== 'all' ||
    t.card ||
    t.resolved ||
    t.channel ||
    t.deletedAt ||
    isSystemMessage(t) ||
    t.kind ||
    t.privateKey ||
    n.includes(t.author) ||
    memberUser(t.author) === memberUser(n[0]) ||
    n.some((e) => t.resolutions?.[e]) ||
    purgedFn(e, t) !== 'brief' ||
    n.some((t) => helper_82(e, t) || e.chatGuestLog?.some((e) => e.guest === t))
  )
    return false;
  let r = [
    briefTraffic(e),
    ...helper_19(e).map((e) => e.id),
    ...Object.values(e.assignees || {}),
    ...helper_33(e),
  ]
    .filter(Boolean)
    .map((e) => memberUser(e) || e);
  return (
    n.some((e) => r.includes(memberUser(e) || e)) ||
    e.messages.some((e) => n.includes(e.author) && !e.system && !e.privateKey && !e.deletedAt)
  );
}

export function personalAttention(briefs, viewer) {
  let aliases = [viewer, userMember(viewer)].filter(Boolean);
  return briefs
    .flatMap((brief) =>
      brief.messages
        .filter(
          (m) =>
            (briefFn(brief, m, aliases) && !brief.chatMutes?.[viewer]?.includes('brief')) ||
            (m.card
              ? !m.deletedAt &&
                doneFn(brief, m) &&
                !aliases.includes(m.author) &&
                messageTargets(m).some((e) => aliases.includes(e) && !messageResolvedFor(m, e))
              : !(
                  brief.chatMutes?.[viewer]?.length && brief.chatMutes[viewer].includes(purgedFn(brief, m))
                ) &&
                !m.channel &&
                !m.deletedAt &&
                m.kind !== 'brief-return' &&
                m.kind !== 'revision-return' &&
                m.noticeContext?.type !== 'brief-approval' &&
                m.noticeContext?.type !== 'studio-correction' &&
                m.kind !== 'brief-receipt' &&
                m.kind !== 'brief-assignment' &&
                !(m.id === brief.revision?.notificationId && !brief.frozen) &&
                !isSystemMessage(m) &&
                !isRoundSummaryMessage(m) &&
                !aliases.includes(m.author) &&
                messageTargets(m).some((e) => aliases.includes(e) && !messageResolvedFor(m, e))),
        )
        .map((message) => ({
          brief: brief,
          message: message,
        })),
    )
    .sort((e, b) => Date.parse(b.message.time) - Date.parse(e.message.time));
}

export function helper_17(e, t, n = new Date().toISOString()) {
  let r = messageTargets(e).find((e) => e === t || e === userMember(t));
  return !r && e.recipient === 'all' && !isSystemMessage(e) && !e.resolved
    ? {
        ...e,
        resolutions: {
          ...(e.resolutions || {}),
          [t]: n,
        },
      }
    : r
      ? resolveMessageFor(e, r, n)
      : e;
}

export const USERS = {
  traffic2: {
    name: 'דנה לוין',
    full: 'דנה לוין',
    role: 'טראפיק',
    letter: 'ד',
    color: '#b5d4ff',
  },
  trafficManager: {
    name: 'מיכל רז',
    full: 'מיכל רז',
    role: 'מנהלת טראפיק',
    letter: 'מ',
    color: '#e1c9ee',
  },
  account2: {
    name: 'נועה לוי',
    full: 'נועה לוי',
    role: 'תקציבאית',
    letter: 'נ',
    color: '#f5d3b5',
  },
  manager: {
    name: 'יעל כהן',
    full: 'יעל כהן',
    role: 'מנהלת לקוחות',
    letter: 'י',
    color: '#e1c9ee',
  },
  traffic: {
    name: 'מאיה רוזן',
    full: 'מאיה רוזן',
    role: 'טראפיק',
    letter: 'מ',
    color: '#d2f477',
  },
  account: {
    name: 'רעות ברק',
    full: 'רעות ברק',
    role: 'תקציבאית',
    letter: 'ר',
    color: '#b5d4ff',
  },
  art: {
    name: 'יניב אשואל',
    full: 'יניב אשואל',
    role: 'ארט',
    letter: 'י',
    color: '#d4bff7',
  },
  copy: {
    name: 'דניאל גולן',
    full: 'דניאל גולן',
    role: 'קופירייטרים',
    letter: 'ד',
    color: '#ffd5a5',
  },
  manager2: {
    name: 'קרן שגיא',
    full: 'קרן שגיא',
    role: 'מנהלת לקוחות',
    letter: 'ק',
    color: '#f5d3b5',
  },
  account3: {
    name: 'גיא נחום',
    full: 'גיא נחום',
    role: 'תקציבאי',
    letter: 'ג',
    color: '#d2f477',
  },
  account4: {
    name: 'ענבל רוזנטל',
    full: 'ענבל רוזנטל',
    role: 'תקציבאית',
    letter: 'ע',
    color: '#d4bff7',
  },
};

export const ACCOUNTS = ['account', 'account2', 'account3', 'account4'];

export const CLIENTS = [
  {
    name: 'נובה מרקט',
    traffic: 'traffic',
    accounts: ['account'],
  },
  {
    name: 'לומינה',
    traffic: 'traffic',
    accounts: ['account'],
  },
  {
    name: 'דיסקונט',
    traffic: 'traffic',
    accounts: ['account'],
  },
  {
    name: 'פרונטו קפה',
    traffic: 'traffic',
    accounts: ['account2'],
  },
  {
    name: 'בזק',
    traffic: 'traffic2',
    accounts: ['account2'],
  },
  {
    name: 'דנונה',
    traffic: 'traffic2',
    accounts: ['account2'],
  },
  {
    name: 'פלאפון',
    traffic: 'traffic2',
    accounts: ['account'],
  },
  {
    name: 'לוגיטק פתרונות',
    traffic: 'traffic2',
    accounts: ['account2'],
  },
  {
    name: "תפוצ'יפס",
    traffic: 'traffic',
    accounts: ['account3'],
  },
  {
    name: 'מילקי',
    traffic: 'traffic2',
    accounts: ['account3'],
  },
  {
    name: 'ORA',
    traffic: 'traffic',
    accounts: ['account3'],
  },
  {
    name: 'PayBox',
    traffic: 'traffic',
    accounts: ['account4'],
  },
  {
    name: 'yes',
    traffic: 'traffic2',
    accounts: ['account4'],
  },
  {
    name: 'כלל',
    traffic: 'traffic2',
    accounts: ['account4'],
  },
  {
    name: 'אדלר חומסקי',
    traffic: 'traffic',
    accounts: ['account', 'account2', 'account3', 'account4'],
  },
];

export const TRAFFICS = ['traffic', 'traffic2'];

export const CLIENT_OWNER = {
  'נובה מרקט': 'account',
  לומינה: 'account',
  דיסקונט: 'account',
  פלאפון: 'account',
  בזק: 'account2',
  דנונה: 'account2',
  'פרונטו קפה': 'account2',
  'לוגיטק פתרונות': 'account2',
  "תפוצ'יפס": 'account3',
  מילקי: 'account3',
  ORA: 'account3',
  PayBox: 'account4',
  yes: 'account4',
  כלל: 'account4',
  'אדלר חומסקי': 'account',
};

export function accountClients(account) {
  return CLIENTS.filter((t) => t.accounts.includes(account)).map((e) => e.name);
}

export function clientTraffic(client) {
  return CLIENTS.find((t) => t.name === client)?.traffic || 'traffic';
}

export function briefTraffic(b) {
  return b.trafficId || clientTraffic(b.client);
}

export function isTraffic(actor) {
  return ['traffic', 'trafficManager'].includes(userRole(actor));
}

export function canHandleTraffic(b, actor) {
  if (!userActive(actor)) return false;
  let org = currentOrganization,
    user = org?.users.find((e) => e.id === actor),
    permissions = org && user ? effectivePermissions(org, user) : [];
  if (isTraffic(actor))
    return (
      briefTraffic(b) === actor ||
      (permissions.includes('overviewAct') &&
        (userRole(actor) === 'trafficManager' || permissions.includes('overview')))
    );
  if (userRole(actor) !== 'studioManager' || !permissions.includes('overviewAct')) return false;
  let teamIds = org?.teams.filter((e) => e.kind === 'studio' && e.managerId === actor).map((e) => e.id) || [];
  return (
    Object.values(b.assignees).some((e) =>
      org?.users.some((t) => t.memberId === e && t.role === 'studio' && teamIds.includes(t.teamId)),
    ) ||
    helper_33(b).includes(userMember(actor)) ||
    b.studioReview?.reviewer === userMember(actor)
  );
}

export function requireTraffic(e, t, actor) {
  let b = e.briefs.find((e) => e.id === t);
  if (!b) throw Error('הבריף לא נמצא.');
  let who = actor || briefTraffic(b);
  if ((requirePermission(e, who, 'view'), !canHandleTraffic(b, who)))
    throw Error('הבריף מטופל אצל טראפיקית אחרת.');
  return who;
}

export function trafficBriefs(e, scope) {
  return e.briefs.filter((b) => scope === 'all' || briefTraffic(b) === scope);
}

export function trafficPendingKey(b) {
  return `${b.id}:${b.history.length}`;
}

export function trafficPending(b) {
  return (!b.splitIds?.length && b.stage === 'pending') || b.revision?.status === 'pending';
}

export function unreadTrafficBriefs(e, scope, viewer) {
  return trafficBriefs(e, scope).filter(
    (b) =>
      trafficPending(b) &&
      !(e.trafficSeen?.[canActOnBrief(e, viewer, b) ? viewer : briefTraffic(b)] || []).includes(
        trafficPendingKey(b),
      ),
  );
}

export function markTrafficSeen(e, scope, viewer, view = 'all') {
  return {
    ...e,
    trafficSeen: {
      ...e.trafficSeen,
      [viewer]: [
        ...new Set([
          ...(e.trafficSeen?.[viewer] || []),
          ...trafficBriefs(e, scope)
            .filter(
              (b) =>
                trafficPending(b) && (view === 'all' || b.stage === 'pending') && canActOnBrief(e, viewer, b),
            )
            .map(trafficPendingKey),
        ]),
      ],
    },
  };
}

export function routeTraffic(b, trafficId) {
  let old = briefTraffic(b);
  return {
    ...b,
    trafficId: trafficId,
    completion: b.completion
      ? {
          authorId: 'traffic',
          ...b.completion,
        }
      : void 0,
    completionHistory: b.completionHistory?.map((e) => ({
      authorId: 'traffic',
      ...e,
    })),
    approverAssignments: Object.fromEntries(
      Object.entries(b.approverAssignments || {}).map(([role, n]) => [
        role,
        role === 'טראפיק' ? trafficId : n,
      ]),
    ),
    messages: b.messages.map((m) =>
      !m.resolved && (m.recipient === old || m.recipient === 'traffic')
        ? {
            ...m,
            recipient: trafficId,
          }
        : m,
    ),
  };
}

export function ensureTrafficOwners(e) {
  return {
    ...e,
    trafficSeen: e.trafficSeen || {
      traffic: (e.pendingSeen || '').split('|').filter(Boolean),
    },
    briefs: e.briefs.map((b) => (b.trafficId ? b : routeTraffic(b, clientTraffic(b.client)))),
  };
}

export function routeDraft(draft, existing) {
  let n =
    draft.trafficOverride && draft.trafficId && TRAFFICS.includes(draft.trafficId) ? draft.trafficId : void 0;
  return routeTraffic(
    {
      ...draft,
      trafficId: existing ? briefTraffic(existing) : void 0,
      trafficOverride: n ? true : existing?.trafficOverride || false,
    },
    n ||
      (existing && (existing.trafficOverride || existing.client === draft.client)
        ? briefTraffic(existing)
        : clientTraffic(draft.client)),
  );
}

export function validateClient(draft, existing) {
  if (!accountClients(briefAccount(draft)).includes(draft.client))
    throw Error('יש לבחור לקוח מתוך רשימת הלקוחות של ניהול הלקוח.');
}

export function discardBriefDraft(e, t, actor) {
  let b = e.briefs.find((e) => e.id === t);
  if (!b) return e;
  if (b.stage !== 'draft' || !canManageBrief(b, actor)) throw Error('אין הרשאה למחוק את הבריף');
  return {
    ...e,
    briefs: e.briefs.filter((e) => e.id !== t),
  };
}

export function saveBriefDraft(e, draft, actor) {
  requirePermission(e, actor, e.briefs.some((b) => b.id === draft.id) ? 'edit' : 'create');
  let existing = e.briefs.find((b) => b.id === draft.id);
  if (!canManageBrief(existing || draft, actor)) throw Error('אין הרשאה לעריכת הבריף');
  draft.client && validateClient(draft, existing);
  let saved = routeDraft(
    {
      ...draft,
      stage: 'draft',
    },
    existing,
  );
  return {
    ...e,
    nextId: Math.max(e.nextId, draft.id + 1),
    briefs: existing ? e.briefs.map((b) => (b.id === saved.id ? saved : b)) : [...e.briefs, saved],
  };
}

export function transferTraffic(e, t, target, actor) {
  if ((requirePermission(e, actor, 'transferTraffic'), userRole(actor) !== 'trafficManager'))
    throw Error('רק מנהלת הטראפיק יכולה להעביר בריף בין טראפיקיות.');
  if ((requireTraffic(e, t, actor), !TRAFFICS.includes(target))) throw Error('יש לבחור טראפיקית.');
  let b = e.briefs.find((e) => e.id === t);
  if (!b) throw Error('הבריף לא נמצא.');
  if (briefTraffic(b) === target) return e;
  let text =
      USERS[actor].full +
      ' העבירה את הטיפול בבריף מ' +
      USERS[briefTraffic(b)].full +
      ' ל' +
      USERS[target].full +
      '.',
    moved = {
      ...routeTraffic(b, target),
      trafficOverride: true,
      history: [...b.history, log(text)],
    };
  return sendInfoNotice(
    sendSystemMessage(
      {
        ...e,
        briefs: e.briefs.map((e) => (e.id === t ? moved : e)),
      },
      t,
      actor,
      target,
      text,
    ),
    t,
    actor,
    [target, briefAccount(b), ...Object.values(b.assignees).map(memberUser)],
    'הטראפיק בבריף השתנתה ל' + USERS[target].full + '.',
    {
      type: 'traffic',
      target: target,
    },
  );
}

export function helper_18(e) {
  return e.trafficHome || briefTraffic(e);
}

export function transferFn(e, t, n, r, i) {
  if (!TRAFFICS.includes(n)) throw Error('רק טראפיקית יכולה לשנות שיבוצי טראפיק.');
  let a = n,
    o = TRAFFICS.find((e) => e !== a),
    s = r === 'transfer' ? a : o,
    c = r === 'transfer' ? o : a,
    l = [],
    u = e.briefs.map((e) => {
      if (!t.includes(e.id)) return e;
      if (i === 'make-perm') {
        if (briefTraffic(e) !== a || !e.trafficHome) return e;
        let t = {
          ...e,
          trafficHome: void 0,
          history: [
            ...e.history,
            log(
              USERS[a].full +
                ' לקחה את הבריף לטיפולה באופן קבוע (היה בהשאלה מ' +
                USERS[e.trafficHome].full +
                ').',
            ),
          ],
        };
        return (l.push(t), t);
      }
      if (briefTraffic(e) !== s) return e;
      let r = helper_18(e);
      if ((i === 'return' && r !== c) || (i !== 'return' && r !== s)) return e;
      let o = i === 'temp' ? r : void 0,
        u = s,
        d = {
          ...e,
          trafficId: c,
          trafficHome: o === c ? void 0 : o,
          trafficOverride: true,
          approverAssignments: Object.fromEntries(
            Object.entries(e.approverAssignments || {}).map(([e, t]) => [e, e === 'טראפיק' ? c : t]),
          ),
          messages: e.messages.map((e) =>
            !e.resolved && !e.privateKey && (e.recipient === u || e.recipient === 'traffic')
              ? {
                  ...e,
                  recipient: c,
                }
              : e,
          ),
          history: [
            ...e.history,
            log(
              USERS[n].full +
                (i === 'return' ? ' השיבה את הבריף ל' : ' העבירה את הטיפול בבריף ל') +
                USERS[c].full +
                (i === 'temp' ? ' (זמנית).' : '.'),
            ),
          ],
        };
      return (l.push(d), d);
    });
  if (!l.length) return e;
  let d = new Date().toISOString(),
    f = (e) =>
      i === 'make-perm'
        ? 'עבר לטיפול ' + USERS[a].full + ' באופן קבוע'
        : i === 'return'
          ? 'חזר לטיפול ' + USERS[c].full
          : 'עבר לטיפול ' + USERS[c].full + (i === 'temp' ? ' · זמנית' : ''),
    p = [...(e.planUpdates || [])],
    m = (e, t) => {
      !t.length ||
        e === n ||
        p.push({
          kind: 'handover',
          id: 'th-' + d + '-' + e,
          time: d,
          actor: n,
          to: e,
          items: t.map((e) => ({
            briefId: e.id,
            line: f(e),
          })),
        });
    };
  m(o, l);
  for (let e of [...new Set(l.map((e) => briefAccount(e)))])
    m(
      e,
      l.filter((t) => briefAccount(t) === e),
    );
  return {
    ...e,
    briefs: u,
    planUpdates: p,
  };
}

export function helper_19(e) {
  let t = e.accounts?.length
    ? e.accounts
    : [
        {
          id: briefAccount(e),
          lead: true,
        },
      ];
  return [...t.filter((e) => e.lead), ...t.filter((e) => !e.lead)];
}

export function helper_20(e, t) {
  return e.accountId === t || !!e.accounts?.some((e) => e.id === t);
}

export function overviewBrief(e) {
  let t = currentOrganization,
    n = t?.users.find((t) => t.id === e);
  return !t || !n
    ? [e]
    : t.users.filter((p) => p.active && p.role === 'account' && p.teamId === n.teamId).map((p) => p.id);
}

export function draftFn(e, t) {
  if (t.stage === 'draft') return false;
  let n = overviewBrief(e);
  return helper_19(t).some((e) => n.includes(e.id));
}

export function joinFn(e, t, n, r) {
  let i = e.briefs.find((e) => e.id === t);
  if (!i) throw Error('הבריף לא נמצא.');
  let a = helper_19(i).map((e) => ({
      ...e,
    })),
    o = n,
    s = USERS[n]?.full || '',
    c = [];
  if (r.kind === 'join') {
    if (!overviewBrief(n).includes(o) && userRole(n) !== 'accountManager')
      throw Error('אפשר להצטרף רק לבריפים של הצוות.');
    if (a.some((e) => e.id === o)) return e;
    a.push({
      id: o,
      lead: false,
    });
    for (let e of a.filter((e) => e.lead))
      c.push({
        to: e.id,
        line: s + ' הצטרפה לבריף כשותפה.',
      });
  } else {
    if (!helper_20(i, n) && !canManageBrief(i, n)) throw Error('אין הרשאה לשנות את התקציבאות בבריף.');
    if (r.kind === 'add') {
      if (a.some((e) => e.id === r.id)) return e;
      (a.push({
        id: r.id,
        lead: false,
      }),
        c.push({
          to: r.id,
          line: s + ' צירפה אותך לבריף כשותפה.',
        }));
    }
    if (r.kind === 'remove') {
      let t = a.find((e) => e.id === r.id);
      if (!t) return e;
      if (t.lead && a.filter((e) => e.lead).length === 1) throw Error('לבריף צריכה להיות מובילה אחת לפחות.');
      ((a = a.filter((e) => e.id !== r.id)),
        r.id !== n &&
          c.push({
            to: r.id,
            line: s + ' הסירה אותך מהבריף.',
          }));
    }
    if (r.kind === 'toggle-lead') {
      let t = a.find((e) => e.id === r.id);
      if (!t) return e;
      if (t.lead && a.filter((e) => e.lead).length === 1) throw Error('לבריף צריכה להיות מובילה אחת לפחות.');
      ((t.lead = !t.lead),
        r.id !== n &&
          c.push({
            to: r.id,
            line: t.lead ? s + ' הגדירה אותך כמובילה בבריף.' : s + ' הגדירה אותך כשותפה בבריף.',
          }));
    }
  }
  let l = a.find((e) => e.lead).id,
    u = {
      ...i,
      accounts: a.length > 1 ? a : void 0,
      accountId: l,
      history: [
        ...i.history,
        log(r.kind === 'join' ? s + ' הצטרפה לבריף כשותפה.' : s + ' עדכנה את התקציבאות בבריף.'),
      ],
    },
    d = new Date().toISOString(),
    f = [
      ...(e.planUpdates || []),
      ...c
        .filter((e) => e.to !== n)
        .map((e, t) => ({
          kind: 'share',
          id: 'acc-' + d + '-' + t + '-' + e.to,
          time: d,
          actor: n,
          to: e.to,
          title: i.client + ' · ' + i.title,
          items: [
            {
              briefId: i.id,
              line: e.line,
            },
          ],
        })),
    ];
  return {
    ...e,
    briefs: e.briefs.map((e) => (e.id === t ? u : e)),
    planUpdates: f,
  };
}

export function shareFn(e, t, n, r, i) {
  let a = e.briefs.find((e) => e.id === t);
  if (!a) throw Error('הבריף לא נמצא.');
  let o = isFemaleName(n),
    s = [],
    c = {
      ...a,
    };
  if (i.figmaLink !== void 0) {
    let e = i.figmaLink.trim();
    if (!/^https?:\/\//i.test(e)) throw Error('צריך קישור מלא לקובץ הפיגמה.');
    e !== a.figmaLink &&
      ((c.figmaLink = e), s.push(n + (o ? ' עדכנה' : ' עדכן') + ' את הקישור לקובץ העבודה בפיגמה.'));
  }
  if (i.folderLink !== void 0) {
    let e = i.folderLink.trim();
    if (!e) throw Error('צריך נתיב לתיקיית הבריף.');
    e !== a.folderLink &&
      ((c.folderLink = e),
      s.push(
        n +
          (a.folderLink
            ? (o ? ' עדכנה' : ' עדכן') + ' את הנתיב לתיקיית הבריף.'
            : (o ? ' צירפה' : ' צירף') + ' את הנתיב לתיקיית הבריף.'),
      ));
  }
  if (!s.length) return e;
  c.history = [...a.history, ...s.map((e) => log(e))];
  let l = new Date().toISOString(),
    u = [...new Set([briefTraffic(a), briefAccount(a)])].filter((e) => e !== r),
    d = [
      ...(e.planUpdates || []),
      ...u.map((e, t) => ({
        kind: 'share',
        id: 'links-' + l + '-' + t + '-' + e,
        time: l,
        actor: r,
        to: e,
        title: a.client + ' · ' + a.title,
        items: s.map((e) => ({
          briefId: a.id,
          line: e,
        })),
      })),
    ];
  return {
    ...e,
    briefs: e.briefs.map((e) => (e.id === t ? c : e)),
    planUpdates: d,
  };
}

export function briefAccount(b) {
  return b?.accountId || 'account';
}

export function displayBriefNumber(b) {
  return b.briefNumber?.trim() || String(b.id);
}

export function completedKey(b) {
  return `${b.id}:${b.round}:${b.completion?.finishedAt || 'completed'}`;
}

export function unreadCompletedBriefs(e, account, viewer = account) {
  let seen = new Set(e.completedSeen?.[viewer] || []);
  return e.briefs.filter(
    (b) =>
      briefAccount(b) === account &&
      b.stage === 'completed' &&
      !b.splitIds?.length &&
      !seen.has(completedKey(b)),
  );
}

export function markCompletedSeen(e, account, viewer = account) {
  return {
    ...e,
    completedSeen: {
      ...e.completedSeen,
      [viewer]: [
        ...new Set([
          ...(e.completedSeen?.[viewer] || []),
          ...unreadCompletedBriefs(e, account, viewer).map(completedKey),
        ]),
      ],
    },
  };
}

export function returnedKey(b) {
  let notice = b.messages.findLast(
    (m) =>
      m.kind === 'brief-return' ||
      m.kind === 'revision-return' ||
      /^(הבריף|העדכון) הוחזר להשלמות:/.test(m.text),
  );
  return `${b.id}:${b.round}:${notice?.id || b.history.at(-1)?.time || ''}:${returnInstructions(b)}`;
}

export function unreadReturnedBriefs(e, account, viewer = account) {
  let seen = new Set(e.returnedSeen?.[viewer] || []);
  return e.briefs.filter(
    (b) =>
      briefAccount(b) === account &&
      !b.splitIds?.length &&
      (b.stage === 'returned' || b.revision?.status === 'returned') &&
      !seen.has(returnedKey(b)),
  );
}

export function markReturnedSeen(e, account, viewer = account) {
  return {
    ...e,
    returnedSeen: {
      ...e.returnedSeen,
      [viewer]: [
        ...new Set([
          ...(e.returnedSeen?.[viewer] || []),
          ...unreadReturnedBriefs(e, account, viewer).map(returnedKey),
        ]),
      ],
    },
  };
}

export function canManageBrief(b, actor) {
  if (!userActive(actor)) return false;
  if (actor === briefAccount(b) || helper_20(b, actor)) return true;
  let org = currentOrganization,
    r = org?.users.find((e) => e.id === actor);
  return !org || !r || !effectivePermissions(org, r).includes('overviewAct')
    ? false
    : r.role === 'accountManager'
      ? managedAccounts(actor).includes(briefAccount(b))
      : r.role === 'account' &&
        effectivePermissions(org, r).includes('overview') &&
        org.users.some((p) => p.id === briefAccount(b) && p.role === 'account' && p.teamId === r.teamId);
}

export function ensureAccounts(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      if (b.accountId) return b;
      let accountId =
        CLIENT_OWNER[b.client] ||
        (['בזק', 'דנונה', 'פרונטו קפה'].includes(b.client) ? 'account2' : 'account');
      return {
        ...b,
        accountId: accountId,
        approverAssignments: Object.fromEntries(
          Object.entries(b.approverAssignments || {}).map(([role, n]) => [
            role,
            n === 'account' ? accountId : n,
          ]),
        ),
        messages: b.messages.map((m) => ({
          ...m,
          recipient: !m.resolved && m.recipient === 'account' ? accountId : m.recipient,
        })),
      };
    }),
  };
}

export function transferAccount(e, t, target, actor) {
  if ((requirePermission(e, actor, 'transferAccount'), userRole(actor) !== 'accountManager'))
    throw Error('רק מ. לקוחות יכולים להעביר בריף בתקציבאות.');
  if (!managedAccounts(actor).includes(target)) throw Error('יש לבחור תקציבאות מתוך הצוות שלך.');
  let b = e.briefs.find((e) => e.id === t);
  if (!b) throw Error('הבריף לא נמצא.');
  if (!canManageBrief(b, actor) || !accountClients(target).includes(b.client))
    throw Error('ניהול הלקוח צריך להיות מורשה ללקוח ובצוות שלך.');
  if (briefAccount(b) === target) return e;
  let root = b.parentId || b.id,
    ids = e.briefs.filter((e) => e.id === root || e.parentId === root).map((e) => e.id),
    next = {
      ...e,
      briefs: e.briefs.map((e) => {
        if (!ids.includes(e.id)) return e;
        let old = briefAccount(e),
          text =
            USERS[actor].full +
            ' העבירה את הבריף מניהולה של ' +
            USERS[old].full +
            ' לניהולה של ' +
            USERS[target].full +
            '. התיקייה וסטטוס העבודה נשמרו.';
        return {
          ...e,
          accountId: target,
          approverAssignments: Object.fromEntries(
            Object.entries(e.approverAssignments || {}).map(([role, person]) => [
              role,
              person === old ? target : person,
            ]),
          ),
          messages: [
            ...e.messages.map((m) =>
              !m.resolved && m.recipient === old
                ? {
                    ...m,
                    recipient: target,
                  }
                : m,
            ),
            {
              id: messageId(),
              author: actor,
              recipient: 'all',
              system: true,
              text: text,
              time: new Date().toISOString(),
              resolved: true,
            },
          ],
          history: [...e.history, log(text)],
        };
      }),
    };
  return ids.reduce((state, bid) => {
    let current = state.briefs.find((e) => e.id === bid);
    return sendInfoNotice(
      state,
      bid,
      actor,
      [target, briefTraffic(current), ...Object.values(current.assignees).map(memberUser)],
      'ניהול הלקוח בבריף השתנה ל' + USERS[target].full + '.',
      {
        type: 'account',
        target: target,
      },
    );
  }, next);
}

export const WORK = {
  waiting: 'בהמתנה',
  working: 'בעבודה',
  done: 'הסתיים',
};

export const DEPTS = {
  creative: 'קריאייטיב',
  studio: 'סטודיו',
  combined: 'משולב',
};

export const STAGES = {
  draft: 'טיוטה',
  pending: 'ממתין לאישור טראפיק',
  returned: 'ממתין להשלמות מניהול הלקוח',
  placement: 'ממתין לאישור שיבוץ',
  active: 'מאושר לעבודה',
  completed: 'בוצע וממתין לסגירה',
  closed: 'נסגר סופית',
};

export const STUDIO_ROLES = ['סטודיו', 'דיגיטל', 'מושיין', 'דיגיטל · AI'];

export const value_16 = {
  סטודיו: 'ביצועיסט',
  מושיין: 'וידאו',
  'דיגיטל · AI': 'יוצר AI',
};

export const value_17 = {
  סטודיו: 'ביצועיסטים',
  מושיין: 'וידאו ומושיין',
  'דיגיטל · AI': 'יוצרי AI',
};

export const ROLES = ['ארט', 'קופירייטרים', ...STUDIO_ROLES];

export const APPROVER_ROLES = [
  ...new Set([
    'ארט',
    'קופירייטרים',
    'מנהלת הסטודיו',
    'מנהלת סטודיו AI',
    'מנהל קריאייטיב',
    'מנהל סושיאל',
    'יוצרי תוכן',
    'תקציבאי/ת',
    'טראפיק',
  ]),
];

export function allowedApproverRoles(department) {
  return department === 'studio'
    ? [
        'ארט',
        'קופירייטרים',
        'מנהל קריאייטיב',
        'מנהלת הסטודיו',
        'מנהלת סטודיו AI',
        'יוצרי תוכן',
        'מנהל סושיאל',
      ]
    : department === 'creative'
      ? ['מנהל קריאייטיב', 'מנהל סושיאל']
      : APPROVER_ROLES;
}

export const ROLE_GROUPS = [
  {
    id: 'creative',
    label: 'קריאייטיב',
    roles: ['ארט', 'קופירייטרים', 'מנהל קריאייטיב', 'יוצרי תוכן', 'מנהל סושיאל'],
  },
  {
    id: 'studio',
    label: 'סטודיו',
    roles: STUDIO_ROLES,
  },
];

export function departmentGroups(department) {
  let custom = currentOrganization?.briefDepartments?.find((t) => t.id === department);
  return custom
    ? [
        {
          id: custom.id,
          label: custom.name,
          roles: [
            ...new Set(
              currentOrganization.users
                .filter((e) => e.memberId && custom.memberIds.includes(e.memberId))
                .map((e) => e.job || ORG_ROLES[e.role]),
            ),
          ],
        },
      ]
    : ROLE_GROUPS.filter((g) => department === 'combined' || g.id === department);
}

export const STUDIO_INFORMED_ROLES = [
  'ארט',
  'קופירייטרים',
  'מנהל קריאייטיב',
  'מנהלת הסטודיו',
  'מנהלת סטודיו AI',
  'יוצרי תוכן',
  'מנהל סושיאל',
];

export function informedOptions(b) {
  let creative = ['ארט', 'קופירייטרים', 'מנהל קריאייטיב', 'יוצרי תוכן', 'מנהל סושיאל'];
  return (
    b.department === 'creative'
      ? creative
      : b.department === 'studio'
        ? STUDIO_INFORMED_ROLES
        : b.department === 'combined'
          ? [...new Set([...creative, ...STUDIO_INFORMED_ROLES])]
          : []
  ).filter((t) => !(b.approvers || []).includes(t) && !b.roles.includes(t));
}

export function allowedRoles(department) {
  return departmentGroups(department).flatMap((g) => g.roles);
}

export function departmentMembers(department) {
  return currentOrganization?.briefDepartments?.find((t) => t.id === department)?.memberIds;
}

export function briefTypeOptions() {
  return Object.entries(DEPTS).filter(
    ([e]) => currentOrganization?.briefDepartments?.find((t) => t.id === e)?.enabled !== false,
  );
}

export function workflowFields(formId, department) {
  return (currentOrganization?.briefFields || []).filter(
    (n) =>
      n.enabled &&
      (n.formId || 'brief') === formId &&
      (!n.departments.length || n.departments.includes(department)),
  );
}

export function customBriefFields(department) {
  return workflowFields('brief', department);
}

export function customFieldText(values) {
  return Object.entries(values || {})
    .filter(([, v]) => v !== '')
    .map(([e, v]) => (currentOrganization?.briefFields?.find((t) => t.id === e)?.label || e) + ': ' + v)
    .join('\n');
}

export function validateCustomFields(b) {
  for (let t of customBriefFields(b.department)) {
    let n = b.customValues?.[t.id]?.trim() || '';
    if (t.required && !n) throw Error('יש להשלים את השדה ' + t.label);
    if (n && t.type === 'number' && !Number.isFinite(Number(n))) throw Error('יש להזין מספר בשדה ' + t.label);
    if (n && t.type === 'select' && !t.options.includes(n)) throw Error('יש לבחור ערך תקין בשדה ' + t.label);
  }
}

export function validateDepartmentAssignment(b, assign) {
  let ids = departmentMembers(b.department);
  if (ids && b.roles.some((e) => !!assign[e] && !ids.includes(assign[e])))
    throw Error('יש לשבץ בעלי תפקיד מתוך המחלקה של הבריף.');
}

export function normalizeRoles(b) {
  b = {
    ...b,
    approvers: b.approvers?.map((e) => e.replace('ניהול לקוח', 'תקציבאי/ת')),
    approverAssignments: Object.fromEntries(
      Object.entries(b.approverAssignments || {}).map(([e, t]) => [e === 'ניהול לקוח' ? 'תקציבאי/ת' : e, t]),
    ),
  };
  let rename = (v) =>
    Object.fromEntries(Object.entries(v).map(([e, t]) => [e === 'ביצועיסט' ? 'סטודיו' : e, t]));
  b = {
    ...b,
    roles: b.roles.map((e) => (e === 'ביצועיסט' ? 'סטודיו' : e)),
    roleTasks: rename(b.roleTasks),
    assignees: rename(b.assignees),
    ...(b.roleWork
      ? {
          roleWork: rename(b.roleWork),
        }
      : {}),
  };
  let n = allowedRoles(b.department),
    roles = [...new Set(b.roles)].filter((e) => n.includes(first(e))),
    selected = (values) => Object.fromEntries(Object.entries(values).filter(([e]) => roles.includes(e))),
    performs = roles.includes('מנהל קריאייטיב'),
    cleanApprovers = (list, dept, partRoles) => [
      ...new Set(
        (list || [])
          .map((e) => e.split(' · ').at(-1))
          .filter(
            (e) =>
              allowedApproverRoles(dept).includes(e) &&
              !(partRoles.includes('מנהל קריאייטיב') && e === 'מנהל קריאייטיב'),
          ),
      ),
    ],
    partApprovers,
    partInformed;
  if (b.department === 'combined') {
    ((partApprovers = {}), (partInformed = {}));
    for (let g of ROLE_GROUPS) {
      let partRoles = roles.filter((e) => g.roles.includes(e)),
        dept = g.id,
        a = cleanApprovers(b.partApprovers ? b.partApprovers[g.id] : b.approvers, dept, partRoles),
        l = informedOptions({
          roles: partRoles,
          department: dept,
          approvers: a,
        });
      ((partApprovers[g.id] = a),
        (partInformed[g.id] = [
          ...new Set(b.partInformed ? b.partInformed[g.id] || [] : b.informed || []),
        ].filter((e) => l.includes(e))));
    }
  }
  let approvers = partApprovers
      ? [...new Set(Object.values(partApprovers).flat())]
      : cleanApprovers(b.approvers, b.department, performs ? ['מנהל קריאייטיב'] : []),
    options = informedOptions({
      roles: roles,
      department: b.department,
      approvers: approvers,
    }),
    informed = partInformed
      ? [...new Set(Object.values(partInformed).flat())]
      : [...new Set(b.informed || [])].filter((e) => options.includes(e)),
    informedAssignments = Object.fromEntries(
      Object.entries(b.informedAssignments || {}).filter(([e]) => informed.includes(e)),
    );
  return {
    ...b,
    partApprovers: partApprovers,
    partInformed: partInformed,
    approvers: approvers,
    approverAssignments: Object.fromEntries(
      Object.entries(b.approverAssignments || {}).filter(([e]) => approvers.includes(e)),
    ),
    informed: informed.length ? informed : void 0,
    informedAssignments: Object.keys(informedAssignments).length ? informedAssignments : void 0,
    roles: roles,
    roleTasks: selected(b.roleTasks),
    assignees: selected(b.assignees),
    ...(b.roleWork
      ? {
          roleWork: selected(b.roleWork),
        }
      : {}),
  };
}

export function changeDepartment(b, department) {
  return normalizeRoles({
    ...b,
    department: department,
  });
}

export const STATISTICS_DEMO_MEMBERS = [
  {
    id: 'art-demo-4',
    name: 'איתי שפירא',
    role: 'ארט',
  },
  {
    id: 'art-demo-5',
    name: 'ליה רז',
    role: 'ארט',
  },
  {
    id: 'copy-demo-3',
    name: 'עומר בן דוד',
    role: 'קופירייטרים',
  },
  {
    id: 'copy-demo-4',
    name: 'מאיה הדר',
    role: 'קופירייטרים',
  },
  {
    id: 'copy-demo-5',
    name: 'אלון שחר',
    role: 'קופירייטרים',
  },
].map((m) => ({
  ...m,
  active: true,
  reason: '',
  notes: 'בעל תפקיד פיקטיבי להמחשת פעילות המשרד',
  absences: [],
}));

export const socialManagerValue = [
  {
    id: 'social-manager',
    name: 'דניאל מורג',
    role: 'מנהל סושיאל',
  },
  {
    id: 'social-1',
    name: 'הילה מזרחי',
    role: 'יוצרי תוכן',
  },
  {
    id: 'social-2',
    name: 'אביב כהן',
    role: 'יוצרי תוכן',
  },
  {
    id: 'social-3',
    name: 'נוי פרידמן',
    role: 'יוצרי תוכן',
  },
  {
    id: 'social-4',
    name: 'עמית סלע',
    role: 'יוצרי תוכן',
  },
  {
    id: 'social-5',
    name: 'ליאור דהן',
    role: 'יוצרי תוכן',
  },
  {
    id: 'digital-1',
    name: 'עדי שלום',
    role: 'דיגיטל',
  },
  {
    id: 'digital-2',
    name: 'רון אלמוג',
    role: 'דיגיטל',
  },
  {
    id: 'digital-3',
    name: 'מורן ביטון',
    role: 'דיגיטל',
  },
  {
    id: 'studio-ai-manager',
    name: 'אלה פיינמן',
    role: 'מנהלת סטודיו AI',
  },
].map((e) => ({
  ...e,
  active: true,
  reason: '',
  notes: '',
  absences: [],
}));

export const EXTRA_MEMBERS = [
  ...STATISTICS_DEMO_MEMBERS,
  ...socialManagerValue,
  ...[1, 2, 3, 4].map((e) => ({
    id: 'creative-director-' + e,
    name: ['אורי לביא', 'תמר רונן', 'עידו ברק', 'נועה שחר'][e - 1],
    role: 'מנהל קריאייטיב',
    active: true,
    reason: '',
    notes: '',
    absences: [],
  })),
  {
    id: 'studio-manager-demo',
    name: 'מיכל שפירא',
    role: 'מנהלת הסטודיו',
    active: true,
    reason: '',
    notes: '',
    absences: [],
  },
  {
    id: 'motion-demo',
    name: 'עומר דגן',
    role: 'מושיין',
    active: true,
    reason: '',
    notes: '',
    absences: [],
  },
  {
    id: 'digital-ai-demo',
    name: 'אייל שחר',
    role: 'דיגיטל · AI',
    active: true,
    reason: '',
    notes: '',
    absences: [],
  },
  ...[
    {
      id: 'studio-second',
      name: 'תמר הדר',
      role: 'סטודיו',
    },
    {
      id: 'photoshop-second',
      name: 'אלון כרמי',
      role: 'סטודיו',
    },
    {
      id: 'motion-second',
      name: 'שירה פלג',
      role: 'מושיין',
    },
    {
      id: 'digital-ai-second',
      name: 'רועי ארבל',
      role: 'דיגיטל · AI',
    },
  ].map((m) => ({
    ...m,
    active: true,
    reason: '',
    notes: '',
    absences: [],
  })),
];

export const copyWording = (text) =>
  text
    .replace(/(?<![א-ת])קופירייטרים(?=:)/g, 'קופי')
    .replace(/(חלופות|כיווני|מסמך|עדכון) קופירייטרים(?![א-ת])/g, '$1 קופי');

export function migrateCopywriterLabel(e) {
  let rename = (text) =>
    (text === 'קופי'
      ? 'קופירייטרים'
      : / · קופי$/.test(text)
        ? text.replace(/קופי$/, 'קופירייטרים')
        : text.includes('קופירייטרים')
          ? copyWording(text)
          : text
    )
      .replace(/דיגיטל ו[--]?AI|AI ו[--]?דיגיטל/g, 'דיגיטל · AI')
      .replace(/פוטושופ/g, 'טיפול תמונה');
  return typeof e == 'string'
    ? rename(e)
    : Array.isArray(e)
      ? e.map(migrateCopywriterLabel)
      : e && typeof e == 'object'
        ? Object.fromEntries(
            Object.entries(e).map(([key, item]) => [rename(key), migrateCopywriterLabel(item)]),
          )
        : e;
}

export const MANAGER_APPROVER_DEMO = [
  ['בזק', 'מהלך סיבוב לבית', 'מנהלת הסטודיו', 'studio-manager-demo'],
  ['פלאפון', 'ערכת שילוט לסניפים', 'מנהלת הסטודיו', 'studio-manager-demo'],
  ['לוגיטק פתרונות', 'וריאציות רקע לקמפיין דיגיטלי', 'מנהלת הסטודיו', 'studio-manager-demo'],
  ['לומינה', 'צריבות לקטלוג הדיגיטלי', 'מנהלת הסטודיו', 'studio-manager-demo'],
  ['בזק', 'סטוריז מונפשים למבצע', 'מנהלת הסטודיו', 'studio-manager-demo'],
  ['נובה מרקט', 'מבצעי סוף השבוע', 'מנהל קריאייטיב', 'creative-director-3'],
  ['לומינה', 'קמפיין כלי בית', 'מנהל קריאייטיב', 'creative-director-3'],
  ['לומינה', 'השקת קולקציית תאורה לבית', 'מנהל קריאייטיב', 'creative-director-3'],
  ['בזק', 'מהלך סיבים לבית · מודעות שכונתיות', 'מנהל קריאייטיב', 'creative-director-3'],
  ['דנונה', 'קמפיין יוגורט חלבון חדש', 'מנהל קריאייטיב', 'creative-director-1'],
  ['נובה מרקט', 'קולקציית החורף', 'מנהל קריאייטיב', 'creative-director-1'],
];

export function seedManagerApprovers(e) {
  if (e.demoManagerApproversSeeded2) return e;
  let open = (b) => b.stage === 'active' && !b.splitIds?.length && Object.keys(b.assignees).length > 0,
    pick = new Map();
  e.briefs
    .filter((b) => open(b) && b.department === 'studio' && !b.approverAssignments?.['מנהלת הסטודיו'])
    .sort((e, b) => e.deadline.localeCompare(b.deadline))
    .slice(0, 5)
    .forEach((b) => pick.set(b.id, ['מנהלת הסטודיו', 'studio-manager-demo']));
  for (let [r, i, role, o] of MANAGER_APPROVER_DEMO.filter((e) => e[2] === 'מנהל קריאייטיב')) {
    let b = e.briefs.find(
      (e) =>
        open(e) &&
        e.client === r &&
        e.title === i &&
        e.department === 'creative' &&
        !e.approverAssignments?.[role],
    );
    b && !pick.has(b.id) && pick.set(b.id, [role, o]);
  }
  return {
    ...e,
    demoManagerApproversSeeded2: true,
    briefs: e.briefs.map((b) => {
      let hit = pick.get(b.id);
      return hit
        ? {
            ...b,
            approvers: [...new Set([...(b.approvers || []), hit[0]])],
            approverAssignments: {
              ...(b.approverAssignments || {}),
              [hit[0]]: hit[1],
            },
          }
        : b;
    }),
  };
}

export function isWeekendDate(e) {
  if (!e) return false;
  let t = new Date(e.slice(0, 10) + 'T12:00:00Z').getUTCDay();
  return t === 5 || t === 6;
}

export function nextWorkday(e) {
  if (!isWeekendDate(e)) return e;
  let t = new Date(e.slice(0, 10) + 'T12:00:00Z');
  return (
    t.setUTCDate(t.getUTCDate() + (t.getUTCDay() === 5 ? 2 : 1)),
    t.toISOString().slice(0, 10) + e.slice(10)
  );
}

export const WEEKEND_DEADLINE_ERROR = 'מועד ההגשה נופל ביום שישי או שבת. יש לבחור יום בין ראשון לחמישי.';

export function skipWeekendDeadlines(state) {
  let changed = false,
    n = dateAt().slice(0, 10),
    briefs = state.briefs.map((b) => {
      if ((b.stage === 'closed' || b.stage === 'completed') && b.deadline.slice(0, 10) < n) return b;
      let deadline = nextWorkday(b.deadline),
        priorityDate = b.priorityDate && nextWorkday(b.priorityDate);
      return deadline === b.deadline && priorityDate === b.priorityDate
        ? b
        : ((changed = true),
          {
            ...b,
            deadline: deadline,
            ...(b.priorityDate
              ? {
                  priorityDate: priorityDate,
                }
              : {}),
          });
    });
  return changed
    ? {
        ...state,
        briefs: briefs,
      }
    : state;
}

export const summaryApprovalValue = new Set(['summary-approval', 'studio-correction', 'member-summary']);

export function completedFn(e, t = new Date().toISOString(), n) {
  let r = (t) =>
      t !== void 0 && (t < e.round || (t === e.round && ['completed', 'closed'].includes(e.stage))),
    i = false,
    a = e.messages.map((a) => {
      if (a.resolved && !a.card) return a;
      let o = helper_72(e, a),
        s = a.summaryRef?.round ?? o?.summaryRef?.round ?? a.round,
        c = a.card && a.card.status !== 'done' && a.card.type !== 'transfer';
      return !(
        o ||
        a.summaryRef ||
        summaryApprovalValue.has(a.noticeContext?.type || '') ||
        a.kind === 'brief-assignment' ||
        c
      ) ||
        !r(s) ||
        (a.resolved && !c)
        ? a
        : ((i = true),
          {
            ...a,
            resolved: true,
            resolvedAt: a.resolvedAt || t,
            ...(n && !a.resolvedBy
              ? {
                  resolvedBy: n,
                }
              : {}),
            ...(c
              ? {
                  card: {
                    ...a.card,
                    status: 'done',
                  },
                }
              : {}),
            ...(a.recipient === 'everyone'
              ? {
                  resolutions: Object.fromEntries(
                    (a.recipients || []).map((e) => [e, a.resolutions?.[e] || t]),
                  ),
                }
              : {}),
          });
    });
  return i
    ? {
        ...e,
        messages: a,
      }
    : e;
}

export function helper_21(e) {
  let t = false,
    n = e.briefs.map((e) => {
      let n = completedFn(e, e.history.at(-1)?.time);
      return (n !== e && (t = true), n);
    });
  return t
    ? {
        ...e,
        briefs: n,
      }
    : e;
}

export function helper_22(e) {
  return e.briefs.some((e) => e.updated && !e.approvedUpdate?.changes?.length)
    ? {
        ...e,
        briefs: e.briefs.map((e) =>
          e.updated && !e.approvedUpdate?.changes?.length
            ? {
                ...e,
                updated: false,
                updateSeen: [],
              }
            : e,
        ),
      }
    : e;
}

export function helper_23(e) {
  return helper_22(helper_21(helper_59(e.storySeed ? helper_24(e) : helper_26(helper_25(e)))));
}

export function helper_24(e) {
  return (
    (e = migrateCopywriterLabel(e)),
    (e = helper_27(e)),
    e.organization &&
      ((e = {
        ...e,
        organization: upgradeOrganization(e.organization),
      }),
      installOrganization(e.organization)),
    ensureChatMetadata(syncOrgMembers(ensureAccounts(ensureTrafficOwners(e))))
  );
}

export function helper_25(e) {
  return activeFn_3(
    helper_77(
      activeFn_4(
        completedFn_3(
          unsplitPendingCombined(
            mergeTaskIntoBackground(
              dropRepeatedPulse(
                assignClientOwners(
                  skipWeekendDeadlines(
                    enrichDemoSummaries(
                      ensureTrafficSystemNotices(
                        ensureTrafficStackExample(
                          trimDemoApprovers(
                            ensureTrafficThreadExample(
                              ensureTrafficAttentionExtra(
                                spreadSeedTimes(
                                  multiApproverSourceFn(
                                    ensureInformedExamples(seedManagerApprovers(normalizeStateBase(e))),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export const value_18 = 'ליאור עובדיה';

export const value_19 = 'מנהל המערכת';

export function adminFn(e) {
  let t = e.organization,
    n = t?.users.find((e) => e.id === 'admin'),
    r =
      n && n.name === value_19
        ? t.users.map((e) =>
            e.id === 'admin'
              ? {
                  ...e,
                  name: value_18,
                }
              : e,
          )
        : void 0,
    i = e.audit?.some((e) => e.actorId === 'admin' && e.actorName === value_19)
      ? e.audit.map((e) =>
          e.actorId === 'admin' && e.actorName === value_19
            ? {
                ...e,
                actorName: value_18,
              }
            : e,
        )
      : void 0;
  if (!r && !i) return e;
  let a = {
    ...e,
    ...(r
      ? {
          organization: {
            ...t,
            users: r,
          },
        }
      : {}),
    ...(i
      ? {
          audit: i,
        }
      : {}),
  };
  return (r && installOrganization(a.organization), a);
}

export const quietUri1Value = [
  {
    brief: 4842,
    id: 'quiet-uri-1',
    kind: 'msg',
    author: 'account',
    to: 'member-creative-director-1',
    text: 'אורי, לפני שהסבב יוצא ללקוח, אפשר לעבור על הכיוון של מנורת השולחן ולאשר את הקופי הסופי?',
    ago: 35,
  },
  {
    brief: 4842,
    id: 'quiet-uri-2',
    kind: 'msg',
    author: 'traffic',
    to: 'member-creative-director-1',
    text: 'אורי, הלקוח ביקש לשמור את הכיוון השני לסבב הבא. כדאי להעיר על הסיכום כשתתפנה.',
    ago: 80,
  },
  {
    brief: 4842,
    id: 'quiet-uri-3',
    kind: 'info',
    author: 'traffic',
    to: 'member-creative-director-1',
    text: 'הביצוע של הסבב הסתיים והסיכום נשלח לרעות ברק.',
    ago: 120,
  },
  {
    brief: 4842,
    id: 'quiet-uri-4',
    kind: 'info',
    author: 'traffic',
    to: 'member-creative-director-1',
    text: 'יניב אשואל ודנה אבידר סיימו את העבודה על הסבב.',
    ago: 150,
  },
  {
    brief: 4953,
    id: 'quiet-itai-1',
    kind: 'msg',
    author: 'traffic',
    to: 'member-itai',
    text: 'איתי, הלקוח ביקש להוסיף גרסה של המודעה ברוחב חצי עמוד. אפשר להכניס את זה לסבב הנוכחי?',
    ago: 25,
  },
  {
    brief: 4830,
    id: 'quiet-itai-2',
    kind: 'msg',
    author: 'traffic2',
    to: 'member-itai',
    text: 'איתי, קבצי הלוגו המעודכנים של בזק נמצאים בתיקיית הבריף. אפשר לוודא שהבאנרים עוברים לגרסה החדשה?',
    ago: 70,
  },
  {
    brief: 4848,
    id: 'quiet-itai-3',
    kind: 'info',
    author: 'traffic2',
    to: 'member-itai',
    text: 'דנה לוין צירפה לבריף את צילומי המוצר החדשים של ערכת העבודה.',
    ago: 100,
  },
  {
    brief: 4834,
    id: 'quiet-itai-4',
    kind: 'info',
    author: 'traffic',
    to: 'member-itai',
    text: 'רעות ברק עדכנה את רשימת המוצרים לקטלוג. העדכון מחכה בתיאור הבריף.',
    ago: 140,
  },
  {
    brief: 4869,
    id: 'quiet-morag-1',
    kind: 'info',
    author: 'traffic',
    to: 'member-social-manager',
    text: 'רעות ברק צירפה את לוח ההשקה של דיסקונט. התאריכים מעודכנים בבריף.',
    ago: 90,
  },
  {
    brief: 4867,
    id: 'quiet-morag-2',
    kind: 'info',
    author: 'traffic',
    to: 'member-social-manager',
    text: 'מאיה רוזן עדכנה את רשימת הקמפיינים לרבעון בגאנט של נובה מרקט.',
    ago: 130,
  },
  {
    brief: 4872,
    id: 'quiet-ella-1',
    kind: 'info',
    author: 'traffic2',
    to: 'member-studio-ai-manager',
    text: 'דנה לוין צירפה את הערות הלקוח על הוויזואלים מהסבב הקודם.',
    ago: 95,
  },
  {
    brief: 4870,
    id: 'quiet-ella-2',
    kind: 'info',
    author: 'traffic',
    to: 'member-studio-ai-manager',
    text: 'נועה לוי אישרה את רפרנסי הצבע לקונספט של פרונטו קפה.',
    ago: 135,
  },
];

export function notifyInformed(e) {
  let b = Date.now(),
    n = false,
    r = e.briefs.map((targets) => {
      let r = quietUri1Value.filter(
        (t) => t.brief === targets.id && !targets.messages.some((e) => e.id === t.id),
      );
      return r.length
        ? ((n = true),
          {
            ...targets,
            messages: [
              ...targets.messages,
              ...r.map((memberId) => {
                let time = new Date(b - memberId.ago * 6e4).toISOString();
                return memberId.kind === 'msg'
                  ? {
                      id: memberId.id,
                      author: memberId.author,
                      recipient: memberId.to,
                      round: targets.round,
                      text: memberId.text,
                      time: time,
                      resolved: false,
                    }
                  : {
                      id: memberId.id,
                      kind: 'info-notice',
                      author: memberId.author,
                      recipient: 'all',
                      infoRecipients: [memberId.to],
                      round: targets.round,
                      system: true,
                      text: memberId.text,
                      time: time,
                      resolved: true,
                    };
              }),
            ],
          })
        : targets;
    });
  return n
    ? {
        ...e,
        briefs: r,
      }
    : e;
}

export const itaiValue = {
  4913: 'itai',
  4911: 'studio-second',
  4880: 'photoshop-second',
};

export function workingFn(e) {
  let t = e.members.filter((e) => e.role === 'סטודיו' && e.active).map((e) => e.id),
    n = false,
    r = e.briefs.map((e) => {
      if (!helper_28(e) || (e.roles.length === 1 && STUDIO_ROLES.includes(first(e.roles[0])))) return e;
      n = true;
      let r = Object.values(e.assignees).filter(Boolean),
        i = r.length
          ? itaiValue[e.id] && t.includes(itaiValue[e.id])
            ? itaiValue[e.id]
            : t[e.id % Math.max(1, t.length)]
          : '',
        a = Object.values(e.roleWork || {}),
        o = a.includes('working') ? 'working' : a.length && a.every((e) => e === 'done') ? 'done' : 'waiting',
        s = [
          ...new Set(
            Object.values(e.roleTasks || {})
              .map((e) => (e || '').trim())
              .filter(Boolean),
          ),
        ].join(' '),
        c = e.memberPlanDates
          ? Object.fromEntries(Object.entries(e.memberPlanDates).filter(([e]) => !r.includes(e)))
          : void 0,
        l = e.memberPlanDates && r.map((t) => e.memberPlanDates[t]).find(Boolean);
      return {
        ...e,
        department: 'studio',
        rowDept: 'סטודיו',
        studioKind: 'סקיצות',
        actions: ['תיקונים'],
        quickFix: true,
        roles: ['סטודיו'],
        roleLabels: void 0,
        roleTasks: {
          סטודיו: s || e.task,
        },
        assignees: i
          ? {
              סטודיו: i,
            }
          : {},
        roleWork: i
          ? {
              סטודיו: o,
            }
          : {},
        approvers: [],
        approverAssignments: {},
        roleApprovers: void 0,
        roleApproverAssignments: void 0,
        ...(c
          ? {
              memberPlanDates: {
                ...c,
                ...(i && l
                  ? {
                      [i]: l,
                    }
                  : {}),
              },
            }
          : {}),
      };
    });
  return n
    ? {
        ...e,
        briefs: r,
      }
    : e;
}

export const value_20 = {
  4827: {
    rows: {
      סטודיו: {
        performed:
          'הותאם המאסטר של קמפיין הסיבים לשישה גדלי באנרים: 300×250, 728×90, 160×600, 320×50, 970×250 ו-1080×1080.\nבסבב הזה עודכנו המחירים לפי ההנחיה של בזק, הוחלפה ההערה המשפטית לנוסח החדש, והוגדל הלוגו בגדלים הקטנים כדי לעמוד בהנחיות המותג.\nכל הבאנרים נבדקו במשקל (עד 150KB) ובקריאות במובייל.',
        sent: 'שישה באנרים סופיים ב-JPG וב-HTML5, וקובצי מקור פתוחים\nקובץ PDF לאישור הלקוח, עם כל הגדלים בעמוד אחד',
        links: [
          'Bezeq_Fiber_Banners_HTML5.zip',
          'Bezeq_Fiber_Banners_JPG.zip',
          'Bezeq_Fiber_Banners_Source.zip',
          'Bezeq_Fiber_Approval.pdf',
        ],
      },
    },
  },
  4828: {
    rows: {
      קופירייטרים: {
        performed:
          'בסבב 3 נסגר הקופי לפי ההערות של דנונה מהסבב הקודם:\n• כותרת: "הקיץ הכי מתוק שלך"\n• טקסט משנה מעודכן עם שלושת הטעמים החדשים: וניל קרמל, שוקולד מנטה ופירות יער\n• הנעה לפעולה: "מחכים לכם במקרר של הסופר"\nבוצעה הגהה סופית ובדיקה מול ההנחיות על סימון התזונה.',
        sent: 'מסמך קופי סופי עם הכותרת, טקסט המשנה וההנעה לפעולה',
        links: ['Danone_Desserts_Copy_v3.docx'],
      },
      ארט: {
        performed:
          'עודכן המאסטר לפי הכיוון שאושר: הקינוחים על רקע קיצי בהיר עם אדי קור, והכותרת בראש הקומפוזיציה. הוגדל אזור המוצר, הרקע הוחלף לתכלת לפי בקשת הלקוח, ונבדקו מיקום הלוגו ומדבקת "חדש".\nהמאסטר מוכן להתאמות של הסטודיו.',
        sent: 'מאסטר מאושר למודעת ההשקה, ב-PDF ובקובץ פתוח',
        links: [
          'Danone_Desserts_KV_Master.pdf',
          'Danone_Desserts_KV_Master.psd',
          'Danone_Desserts_Preview.jpg',
        ],
      },
    },
  },
  4839: {
    rows: {
      סטודיו: {
        performed:
          'עוצב דיוור השדרוג ללקוחות הקיימים בשתי גרסאות, למחשב ולמובייל, לפי המאסטר של קמפיין הסיבים.\nהדיוור בנוי משלושה חלקים: כותרת עם ההטבה, שלושה יתרונות של השדרוג עם אייקונים, וכפתור "לשדרוג עכשיו".\nהתמונות נחתכו ליישום במערכת הדיוור של בזק, עם טקסט חלופי לכל תמונה.',
        sent: 'עיצוב הדיוור למחשב ולמובייל, לאישור\nתיקיית תמונות חתוכות ליישום, עם טבלת טקסטים חלופיים',
        links: [
          'Bezeq_Upgrade_Mail_Desktop.jpg',
          'Bezeq_Upgrade_Mail_Mobile.jpg',
          'Bezeq_Upgrade_Mail_Slices.zip',
          'Bezeq_Upgrade_Alt_Texts.xlsx',
        ],
      },
    },
  },
  4842: {
    deliverables:
      'מודעת השקה למנורת השולחן החדשה לפרסום בדיגיטל, סטורי לאינסטגרם בגודל 1080×1920 וקובצי מקור פתוחים להמשך עבודה בסטודיו.',
    rows: {
      קופירייטרים: {
        performed:
          'נכתבו שתי חלופות לכותרת המובילה: "אור שנבנה סביבך" ו"השולחן שלך, באור חדש".\nטקסט משנה על שלוש עוצמות האור והטעינה האלחוטית בבסיס, והנעה לפעולה לעמוד המוצר באתר.\nבוצעה הגהה והתאמה לשפה המותגית של לומינה.',
        sent: 'מסמך קופי עם שתי חלופות הכותרת, טקסט המשנה וההנעה לפעולה',
        links: ['Lumina_Copy_v3.docx'],
      },
      ארט: {
        performed:
          'פותח כיוון חזותי חם ומינימליסטי: המנורה על שולחן עבודה ביתי בשעות הערב, עם אור רך שמבליט את המוצר. הוכנו שתי סקיצות למודעה, ונבדקו היררכיית הכותרות, הצבעוניות ומיקום הלוגו.',
        sent: 'מצגת הכיוון העיצובי ושתי הסקיצות למודעת ההשקה',
        links: ['Lumina_Direction_v2.pdf', 'Lumina_Sketch_01.jpg', 'Lumina_Sketch_02.jpg'],
      },
      'ארט#2': {
        performed:
          'עוצב פוסטר A3 לנקודות המכירה בשתי גרסאות צבע, חמה וקרה, עם הכותרת והלוגו לפי הכיוון שנבחר. הקבצים מוכנים להדפסה.',
        sent: 'פוסטר A3 בשתי גרסאות הצבע, PDF מוכן להדפסה',
        links: ['Lumina_Poster_A3_warm.pdf', 'Lumina_Poster_A3_cool.pdf'],
      },
    },
  },
  4843: {
    rows: {
      סטודיו: {
        performed:
          'בסבב 2 הוטמעו ההערות של דיסקונט על הדיוור:\n1. הכותרת שונתה ל"ההטבות שהמשפחה שלך צריכה" והוגדלה במובייל\n2. נוספה רצועת הטבה רביעית, הנחה בקייטנות הקיץ\n3. הכפתור הוחלף לירוק של דיסקונט והועבר לראש הדיוור\nשתי הגרסאות נבדקו בתצוגה של Outlook ושל Gmail.',
        sent: 'דיוור סופי למחשב ולמובייל: קובצי JPG לאישור וקובץ HTML ליישום',
        links: [
          'Discount_Family_Mail_Desktop.jpg',
          'Discount_Family_Mail_Mobile.jpg',
          'Discount_Family_Mail.html',
          'Discount_Family_Mail_Source.zip',
        ],
      },
    },
  },
  4845: {
    rows: {
      קופירייטרים: {
        performed:
          'נכתב קופי לקמפיין הסיבים לעסקים קטנים, בטון ישיר ומעשי:\n• כותרת: "העסק שלך לא מחכה. גם האינטרנט לא."\n• שלוש שורות יתרונות: מהירות גבוהה, תמיכה עסקית מסביב לשעון והתקנה בלי השבתה\n• הנעה לפעולה: "בדקו זמינות בכתובת העסק"\nנוסף נוסח מקוצר לפוסט ולעמוד הפתיחה של המצגת.',
        sent: 'מסמך קופי עם הנוסח המלא והמקוצר',
        links: ['Bezeq_SMB_Copy_v2.docx'],
      },
      ארט: {
        performed:
          'עוצבו המודעה, הפוסט ועמוד הפתיחה למצגת בשפה של קמפיין הסיבים: בעלת בית קפה שכונתי מול מסך הקופה, עם קווי האור של הסיבים שעוברים בחלל. בסבב הזה הוחלפה התמונה לבעלת עסק אמיתית יותר, והטקסט המשפטי הוקטן לפי ההנחיות.',
        sent: 'מודעה, פוסט ועמוד פתיחה למצגת, ב-PDF ובקבצים פתוחים',
        links: ['Bezeq_SMB_Ad.pdf', 'Bezeq_SMB_Post_1080.jpg', 'Bezeq_SMB_Deck_Cover.pptx'],
      },
    },
  },
  4846: {
    rows: {
      סטודיו: {
        performed:
          'נסגרו לדפוס שלושה שלטים לסדרת היוגורטים העונתית: שלט מדף, וובלר ושלט מקרר בגודל 50×70.\nבסבב 3:\n• הוחלפו תמונות המוצר לגרסה המעודכנת של האריזה\n• הצבעים הומרו ל-CMYK לפי הפרופיל של בית הדפוס, עם 3 מ"מ גלישה וסימני חיתוך\n• הטקסטים נבדקו מול האריזה בפועל\nהוכנה מצגת מסירה עם הדמיות בסניף.',
        sent: 'שלושה קובצי PDF סגורים לדפוס\nמצגת מסירה עם הדמיות בסניף',
        links: [
          'Danone_Seasonal_Shelf_Print.pdf',
          'Danone_Seasonal_Wobbler_Print.pdf',
          'Danone_Seasonal_Fridge_50x70_Print.pdf',
          'Danone_Seasonal_Handover.pdf',
        ],
      },
    },
  },
  4954: {
    rows: {
      קופירייטרים: {
        performed:
          'נכתב הקונספט "חוסכים להם את המחר" ושלוש כותרות למודעות העיתונות, כל אחת לגיל אחר: לידה, כיתה א\' ובר או בת מצווה.\nנכתבו טקסטי גוף קצרים שמסבירים את ההפקדה החודשית ואת ההטבה של דיסקונט.',
        sent: 'מסמך הקונספט והכותרות למודעות העיתונות',
        links: ['Discount_Kids_Concept.docx'],
      },
      'קופירייטרים#2': {
        performed:
          'נכתבו הטקסטים לדיגיטל: כותרת וכותרת משנה למאסטר, שלוש וריאציות קצרות לבאנרים, והערה משפטית לפי ההנחיות של הבנק. בוצעה הגהה לכל החומרים.',
        sent: 'מסמך הטקסטים לדיגיטל, כולל ההערה המשפטית',
        links: ['Discount_Kids_Digital_Copy.docx'],
      },
      ארט: {
        performed:
          'פותח המאסטר לדיגיטל: איור בקו נקי של קופת חיסכון שגדלה יחד עם הילד, בצבעי דיסקונט. נבנתה מערכת טיפוגרפית לכותרות ולמספרים.',
        sent: 'מאסטר דיגיטל מאושר וקובץ פתוח',
        links: ['Discount_Kids_Master.pdf', 'Discount_Kids_Master.psd'],
      },
      'ארט#2': {
        performed:
          'עוצבו שלוש מודעות העיתונות לפי המאסטר, בגודל עמוד מלא וחצי עמוד, עם התאמה של האיור לכל גיל. הקבצים נסגרו לדפוס.',
        sent: 'שלוש מודעות עיתונות סגורות לדפוס',
        links: ['Discount_Kids_Press_Ads.pdf'],
      },
    },
  },
};

export function helper_26(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      let t = value_20[e.id];
      if (!t || !e.completion) return e;
      let n = (e) =>
          e?.map((e) => {
            let n = t.rows[e.role];
            return n
              ? {
                  ...e,
                  performed: n.performed,
                  sent: n.sent,
                  links: n.links.join('\n'),
                }
              : e;
          }),
        r = e.completion,
        i = n(r.memberSummaries) || [],
        a = {
          ...r,
          memberSummaries: i,
          ...(i.length
            ? {
                performed: i.map((e) => e.performed).join('\n'),
                sent: i.map((e) => e.sent).join('\n'),
                links: i
                  .filter((e) => e.links)
                  .map((e) => e.role.replace(/#\d+$/, '') + ' · ' + e.name + '\n' + e.links)
                  .join('\n\n'),
              }
            : {}),
        };
      return {
        ...e,
        ...(t.deliverables
          ? {
              deliverables: t.deliverables,
            }
          : {}),
        completion: a,
        memberSummaries: n(e.memberSummaries),
        completionHistory: (e.completionHistory || []).map((e) => (e.round === a.round && !e.quick ? a : e)),
      };
    }),
  };
}

export function completedFn_2(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id !== 4842 || e.stage !== 'completed' || e.approvers?.length
        ? e.id === 4842 && !e.topic
          ? {
              ...e,
              topic: 'מהלך',
            }
          : e
        : {
            ...e,
            topic: e.topic || 'מהלך',
            approvers: ['מנהל קריאייטיב'],
            roleApprovers: {
              ארט: ['מנהל קריאייטיב'],
              קופירייטרים: [],
            },
            approverAssignments: {
              ...(e.approverAssignments || {}),
              'מנהל קריאייטיב': 'creative-director-1',
            },
          },
    ),
  };
}

export function completedFn_3(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      if (
        e.id !== 4842 ||
        e.stage !== 'completed' ||
        e.roles.includes('ארט#2') ||
        !e.completion?.memberSummaries?.length
      )
        return e;
      let t = e.completion,
        n = {
          ...t.memberSummaries[0],
          memberId: 'dana',
          name: 'דנה אבידר',
          role: 'ארט#2',
          performed: 'עוצב פוסטר A3 לקמפיין בשתי גרסאות צבע, עם הכותרת והלוגו לפי הכיוון שנבחר.',
          sent: 'שתי גרסאות הפוסטר הועברו לרעות באמצעות הטראפיק.',
          links: 'Lumina_Poster_A3.pdf',
        },
        r = {
          ...t,
          memberSummaries: [...t.memberSummaries, n],
          roleTasks: {
            ...(t.roleTasks || e.roleTasks),
            'ארט#2': 'פוסטר A3 לקמפיין, בהתאם לכיוון שנבחר.',
          },
          assignees: {
            ...(t.assignees || e.assignees),
            'ארט#2': 'dana',
          },
        };
      return {
        ...e,
        roles: ['ארט', 'ארט#2', ...e.roles.filter((e) => e !== 'ארט')],
        assignees: {
          ...e.assignees,
          'ארט#2': 'dana',
        },
        roleWork: {
          ...e.roleWork,
          'ארט#2': 'done',
        },
        roleTasks: {
          ...e.roleTasks,
          'ארט#2': 'פוסטר A3 לקמפיין, בהתאם לכיוון שנבחר.',
        },
        memberSummaries: [...(e.memberSummaries || []), n],
        completion: r,
        completionHistory: (e.completionHistory || []).map((e) => (e.round === r.round ? r : e)),
      };
    }),
  };
}

export function unsplitPendingCombined(e) {
  let parents = e.briefs.filter(
    (b) =>
      b.department === 'combined' &&
      b.stage === 'pending' &&
      b.splitIds?.length &&
      b.splitIds.every((t) => {
        let n = e.briefs.find((e) => e.id === t);
        return !n || n.stage === 'pending';
      }),
  );
  if (!parents.length) return e;
  let drop = new Set(parents.flatMap((b) => b.splitIds || [])),
    ids = new Set(parents.map((b) => b.id));
  return {
    ...e,
    briefs: e.briefs
      .filter((b) => !drop.has(b.id))
      .map((b) =>
        ids.has(b.id)
          ? {
              ...b,
              splitIds: void 0,
            }
          : b,
      ),
  };
}

export function mergeTaskIntoBackground(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      let task = (b.task || '').trim(),
        parts = Object.entries(b.partTasks || {}).filter(([, v]) => (v || '').trim());
      if (!task && !parts.length) return b;
      let derived = !!task && task.split('\n').every((e) => /^[^:\n]{1,24}:\s/.test(e)),
        bg = (b.background || '').trim(),
        add = (e) => {
          e && !bg.includes(e) && (bg = bg ? bg + '\n\n' + e : e);
        };
      task && !derived && add(task);
      for (let [e, v] of parts) add((ROLE_GROUPS.find((g) => g.id === e)?.label || e) + ': ' + v.trim());
      return {
        ...b,
        background: bg,
        task: '',
        partTasks: parts.length ? {} : b.partTasks,
      };
    }),
  };
}

export function assignClientOwners(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      let owner = CLIENT_OWNER[b.client];
      return owner && b.accountId && b.accountId !== owner && !accountClients(b.accountId).includes(b.client)
        ? {
            ...b,
            accountId: owner,
          }
        : b;
    }),
  };
}

export function helper_27(e) {
  let t = 'טיפול תמונה',
    n = 'סטודיו',
    r = {
      סטודיו: 'ביצועיסט',
      'טיפול תמונה': 'ביצועיסט',
      'וידאו ומושן': 'וידאו',
      'וידאו ומושיין': 'וידאו',
    };
  if (
    (e.briefs.some((e) => Object.values(e.roleLabels || {}).some((e) => e.split(' + ').some((e) => r[e]))) &&
      (e = {
        ...e,
        briefs: e.briefs.map((e) =>
          e.roleLabels
            ? {
                ...e,
                roleLabels: Object.fromEntries(
                  Object.entries(e.roleLabels).map(([e, t]) => [
                    e,
                    [...new Set(t.split(' + ').map((e) => r[e] || e))].join(' + '),
                  ]),
                ),
              }
            : e,
        ),
      }),
    !e.members.some((e) => e.role === t) && !e.briefs.some((e) => e.roles.some((e) => e === t)))
  )
    return e;
  let i = (e) => {
      let t = e.roles.includes(n),
        r = n;
      if (t) {
        let t = 2;
        for (; e.roles.includes(n + '#' + t);) t++;
        r = n + '#' + t;
      }
      return r;
    },
    a = (e, t, n) =>
      e && t in e ? Object.fromEntries(Object.entries(e).map(([e, r]) => [e === t ? n : e, r])) : e,
    o = e.briefs.map((e) => {
      if (!e.roles.includes(t) && !(e.memberSummaries || []).some((e) => e.role === t)) return e;
      let r = e.roles.includes(t) ? i(e) : n,
        o = (e) =>
          e?.map((e) =>
            e.role === t
              ? {
                  ...e,
                  role: r,
                }
              : e,
          ),
        s = (e) =>
          e && {
            ...e,
            memberSummaries: o(e.memberSummaries),
            roleTasks: a(e.roleTasks, t, r),
            assignees: a(e.assignees, t, r),
          };
      return {
        ...e,
        roles: e.roles.map((e) => (e === t ? r : e)),
        assignees: a(e.assignees, t, r),
        roleWork: a(e.roleWork, t, r),
        roleTasks: a(e.roleTasks, t, r),
        roleLabels: a(e.roleLabels, t, r),
        trafficFocus: a(e.trafficFocus, t, r),
        memberSummaries: o(e.memberSummaries),
        completion: s(e.completion),
        completionHistory: e.completionHistory?.map((e) => s(e)),
        messages: e.messages.map((e) =>
          e.summaryRef?.role === t
            ? {
                ...e,
                summaryRef: {
                  ...e.summaryRef,
                  role: r,
                },
              }
            : e.noticeContext?.role === t
              ? {
                  ...e,
                  noticeContext: {
                    ...e.noticeContext,
                    role: r,
                  },
                }
              : e.memberRole === t
                ? {
                    ...e,
                    memberRole: r,
                  }
                : e,
        ),
      };
    }),
    s = e.organization && {
      ...e.organization,
      users: e.organization.users.map((e) =>
        e.job === t
          ? {
              ...e,
              job: n,
            }
          : e,
      ),
    };
  return {
    ...e,
    briefs: o,
    members: e.members.map((e) =>
      e.role === t
        ? {
            ...e,
            role: n,
          }
        : e,
    ),
    organization: s,
  };
}

export function normalizeStateBase(e) {
  return (
    (e = migrateCopywriterLabel(e)),
    (e = helper_27(e)),
    (e = {
      ...e,
      organization:
        e.organization ||
        createOrganization([
          ...e.members,
          ...EXTRA_MEMBERS.filter((m) => !e.members.some((e) => e.id === m.id)),
        ]),
    }),
    (e.organization = upgradeOrganization(e.organization)),
    installOrganization(e.organization),
    (e = {
      ...e,
      briefs: e.briefs.map((b) =>
        b.demoKey === 'studio-art-review' && b.title === 'התאמות קמפיין דיגיטל לאישור ארט'
          ? {
              ...b,
              title: 'התאמות קמפיין דיגיטל',
            }
          : b,
      ),
    }),
    (e = ensureDemoFreezeRequests(e)),
    (e = ensureCompletedExamples(ensureRoundExamples(splitPendingCombined(ensureStudioReviewDemo(e))))),
    (e = ensureNoaExamples(e)),
    (e = ensurePresentationExamples(e)),
    (e = helper_44(e)),
    (e = ensureTrafficOwners(e)),
    (e = ensureAttentionExamples(ensureRoundConversations(e))),
    (e = ensureOverdueExamples(e)),
    (e = refreshDemoDeadlines(e)),
    (e = ensureStudioWorkExamples(e)),
    (e = activeFn(e)),
    (e = ensureCreativeWorkExamples(e)),
    (e = ensureFourPersonStudioExample(e)),
    (e = ensurePendingRevisionExample(e)),
    (e = ensureChatMetadata(e)),
    (e = rollOverWorkPlan(e)),
    adminFn(
      notifyInformed(
        workingFn(
          completedFn_2(
            helper_46(
              ensureDemoDailyDistribution(
                curateDemoTrafficMessages(
                  refreshDemoDeadlines(
                    finishDemoNormalization(
                      ensureReviewDemo(
                        syncOrgMembers(
                          ensureDemoSummaries(
                            backfillStatusChat(
                              ensureAccounts({
                                ...e,
                                briefs: e.briefs.map((b) => {
                                  let mapped = {
                                    ...b.approverAssignments,
                                  };
                                  for (let entry of b.approvers || []) {
                                    if (!entry.includes(' · ')) continue;
                                    let role = entry.split(' · ').at(-1),
                                      name = entry.split(' · ')[0],
                                      person = e.members.find((m) => m.name === name && m.role === role);
                                    person
                                      ? (mapped[role] = person.id)
                                      : role === 'תקציבאי/ת'
                                        ? (mapped[role] = 'account')
                                        : role === 'טראפיק' && (mapped[role] = 'traffic');
                                  }
                                  return normalizeRoles({
                                    ...b,
                                    approverAssignments: mapped,
                                  });
                                }),
                                members: [
                                  ...e.members.map((m) =>
                                    m.id === 'shani'
                                      ? {
                                          ...m,
                                          name: 'שני לביא',
                                        }
                                      : ['studio-manager-demo', 'motion-demo', 'digital-ai-demo'].includes(
                                            m.id,
                                          )
                                        ? {
                                            ...m,
                                            name: EXTRA_MEMBERS.find((t) => t.id === m.id)?.name || m.name,
                                          }
                                        : m.role === 'ביצועיסט'
                                          ? {
                                              ...m,
                                              role: 'סטודיו',
                                            }
                                          : m.id.startsWith('creative-director-') &&
                                              /^מנהל קריאייטיב [1-4]$/.test(m.name)
                                            ? {
                                                ...m,
                                                name:
                                                  EXTRA_MEMBERS.find((t) => t.id === m.id)?.name || m.name,
                                              }
                                            : m,
                                  ),
                                  ...EXTRA_MEMBERS.filter((m) => !e.members.some((e) => e.id === m.id)),
                                ],
                              }),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    )
  );
}

export function dateAt(days = 0, t = '16:00') {
  let parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jerusalem',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value]),
  );
  return (
    new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + days))
      .toISOString()
      .slice(0, 10) +
    'T' +
    t
  );
}

/** The date `n` working days (Sun-Thu) before `day` (YYYY-MM-DD). */
export function workdaysBefore(day, n) {
  let d = new Date(day + 'T12:00:00Z');
  for (let i = 0; i < n; ) {
    d.setUTCDate(d.getUTCDate() - 1);
    let w = d.getUTCDay();
    if (w !== 5 && w !== 6) i++;
  }
  return d.toISOString().slice(0, 10);
}

/**
 * 23.12 demo: two of Maya's active briefs stay overdue (1 and 2 working days late) so the
 * "באיחור" tab of the deadline sort can be seen. refreshDemoDeadlines keeps them in the past.
 */
export function ensureOverdueExamples(state) {
  if (state.demoOverdueMarked) return state;
  let picks = state.briefs
    .filter((b) => b.stage === 'active' && briefTraffic(b) === 'traffic' && b.department !== 'studio' && !b.frozen)
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 2)
    .map((b) => b.id);
  if (picks.length < 2) return state;
  return {
    ...state,
    demoOverdueMarked: true,
    briefs: state.briefs.map((b) => {
      let i = picks.indexOf(b.id);
      return i < 0 ? b : { ...b, demoLateDays: i + 1 };
    }),
  };
}

export function ensureSummaryExamples(state) {
  if (state.demoSummaryMarked) return state;
  let next = state,
    made = {},
    perAccount = { account: 2 },
    notes = [
      ['מצרף את הסקיצות. הנבחרת מסומנת בקובץ, אשמח להערות עד מחר בצהריים.', 'פותח הכיוון החזותי, הוכנו שתי סקיצות ונבדקו היררכיית הכותרות והצבעוניות.'],
      ['סיימתי את הסבב. עברתי על כל ההערות מהפגישה, אשמח שתעברי לפני שליחה ללקוח.', 'עודכנו הטקסטים לפי ההערות, הותאמו הגדלים לכל הפורמטים והוכנו קבצים סופיים.'],
      ['הכל מוכן מצידי. הקבצים בתיקייה, תגידי אם צריך עוד משהו.', 'הוכנו שלוש חלופות, נבחרה אחת והותאמה לכל המידות.'],
    ],
    k = 0;
  for (let b of state.briefs) {
    let acc = briefAccount(b),
      cap = perAccount[acc] ?? (Object.keys(made).filter((a) => a !== 'account').length < 1 || made[acc] ? 1 : 0);
    if ((made[acc] || 0) >= cap) continue;
    if (b.stage !== 'active' || b.frozen || b.splitIds?.length || b.demoLateDays) continue;
    let role = b.roles.find(
      (r) =>
        b.assignees[r] &&
        roleStatus(b, r) === 'working' &&
        !summaryApprover(next, b, b.assignees[r], r).length &&
        !(b.memberSummaries || []).some((s) => s.role === r && s.round === b.round),
    );
    if (!role) continue;
    let [note, performed] = notes[k % notes.length];
    try {
      next = sendMemberSummary(next, b.id, b.assignees[role], role, {
        note: note,
        performed: performed,
        sent: '',
        links: ['Sketches.pdf', 'Final.zip', 'Layouts.pdf'][k % 3],
        info: b.roles
          .filter((r) => r !== role && b.assignees[r])
          .map((r) => memberUser(b.assignees[r]))
          .slice(0, 1),
      });
      made[acc] = (made[acc] || 0) + 1;
      k++;
    } catch {}
    if ((made.account || 0) >= 2 && Object.keys(made).length >= 2) break;
  }
  return { ...next, demoSummaryMarked: true };
}

export function refreshDemoDeadlines(state, t = dateAt().slice(0, 10)) {
  let refresh = 'demo-day:' + t,
    open = (b) => b.stage !== 'closed' && b.stage !== 'completed',
    dayNumber = (e) => Date.parse(e.slice(0, 10) + 'T00:00:00Z') / 864e5,
    days = state.briefs
      .filter(open)
      .map((b) => dayNumber(b.deadline))
      .filter(Number.isFinite),
    previous = state.deadlineRefresh?.match(/^demo-day:(\d{4}-\d\d-\d\d)$/)?.[1],
    shift = previous
      ? Math.max(0, dayNumber(t) - dayNumber(previous))
      : days.length
        ? Math.max(0, dayNumber(t) - Math.min(...days))
        : 0,
    move = (e) => {
      let day = dayNumber(e);
      return Number.isFinite(day)
        ? new Date((day + shift) * 864e5).toISOString().slice(0, 10) + e.slice(10)
        : e;
    },
    changed = state.deadlineRefresh !== refresh,
    snapshots = {
      ...state.demoScheduleSnapshot,
    },
    briefs = state.briefs.map((b) => {
      if (!open(b)) return b;
      let key = String(b.id),
        old = snapshots[key],
        currentRevision = b.revision?.content.deadline,
        shifted = shift ? move(b.deadline) : b.deadline,
        deadline = b.demoLateDays
          ? workdaysBefore(t, b.demoLateDays) + (b.deadline || '').slice(10)
          : shifted && shifted.slice(0, 10) < t && /^\d{4}-\d\d-\d\d/.test(shifted)
            ? t + shifted.slice(10)
            : shifted,
        priorityDate = b.priorityDate && shift ? move(b.priorityDate) : b.priorityDate,
        revisionDeadline = currentRevision && shift ? move(currentRevision) : currentRevision,
        m = {
          deadline: deadline,
          priorityDate: priorityDate,
          revisionDeadline: revisionDeadline,
          manualDeadline: false,
          manualPriority: false,
          manualRevision: false,
        };
      return (
        (!old || Object.keys(m).some((field) => m[field] !== old[field])) &&
          ((snapshots[key] = m), (changed = true)),
        deadline === b.deadline && priorityDate === b.priorityDate && revisionDeadline === currentRevision
          ? b
          : ((changed = true),
            {
              ...b,
              deadline: deadline,
              priorityDate: priorityDate,
              ...(b.revision && revisionDeadline
                ? {
                    revision: {
                      ...b.revision,
                      content: {
                        ...b.revision.content,
                        deadline: revisionDeadline,
                      },
                    },
                  }
                : {}),
            })
      );
    }),
    absenceIds = new Set([
      'roni',
      'dana',
      'shani',
      'michal',
      state.members.find((m) => m.role === 'קופירייטרים' && !['daniel', 'shani'].includes(m.id))?.id,
      state.members.find((m) => m.role === 'ארט' && !['yaniv', 'dana', 'roni'].includes(m.id))?.id,
    ]),
    absenceSnapshots = {
      ...state.demoAbsenceSnapshot,
    },
    members = state.members.map((m) => {
      let n = m.absences?.[0];
      if (!state.reviewDemoSeeded || !absenceIds.has(m.id) || m.absences.length !== 1 || !n || n.note)
        return m;
      let old = absenceSnapshots[m.id],
        manual = !!old?.manual || (!!old && (old.from !== n.from || old.to !== n.to)),
        a = shift && !manual ? move(n.from) : n.from,
        o = n.to && shift && !manual ? move(n.to) : n.to;
      return (
        (!old || old.from !== a || old.to !== o || old.manual !== manual) &&
          ((absenceSnapshots[m.id] = {
            from: a,
            to: o,
            manual: manual,
          }),
          (changed = true)),
        a === n.from && o === n.to
          ? m
          : ((changed = true),
            {
              ...m,
              absences: [
                {
                  ...n,
                  from: a,
                  to: o,
                },
              ],
            })
      );
    });
  return changed
    ? {
        ...state,
        deadlineRefresh: refresh,
        demoScheduleSnapshot: snapshots,
        demoAbsenceSnapshot: absenceSnapshots,
        briefs: briefs,
        members: members,
      }
    : state;
}

export function dayGroup(deadline) {
  let t = dateAt().slice(0, 10),
    tomorrow = dateAt(1).slice(0, 10),
    day = deadline.slice(0, 10);
  return day < t ? 'באיחור' : day === t ? 'היום' : day === tomorrow ? 'מחר' : 'בהמשך';
}

export const PRIORITY_BUCKETS = ['היום', 'מחר', 'בהמשך'];

export function workdayAt(e) {
  let t = nextWorkday(dateAt().slice(0, 10));
  for (let n = 0; n < e; n++)
    t = nextWorkday(new Date(Date.parse(t + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10));
  return t;
}

export function priorityBucket(b) {
  let day = nextWorkday((b.priorityDate || dateAt()).slice(0, 10));
  return day <= workdayAt(0) ? 'היום' : day === workdayAt(1) ? 'מחר' : 'בהמשך';
}

export function rollOverWorkPlan(e, t = dateAt().slice(0, 10)) {
  let carried = new Set(
      e.briefs
        .filter(
          (b) =>
            b.stage === 'active' &&
            !b.splitIds?.length &&
            !!b.priorityDate &&
            b.priorityDate.slice(0, 10) < t,
        )
        .map((b) => b.id),
    ),
    overdue = (b, n) => (b.memberPlanDates?.[n] || b.priorityDate || t).slice(0, 10) < t,
    planned = e.briefs.some(
      (b) =>
        b.stage === 'active' &&
        !b.splitIds?.length &&
        [...Object.values(b.assignees), ...helper_33(b)].some((t) => overdue(b, t)),
    );
  if (!carried.size && !planned) return e;
  let memberOrders = {
    ...e.memberOrders,
  };
  for (let member of e.members) {
    let assigned = e.briefs.filter(
      (b) =>
        b.stage === 'active' &&
        !b.splitIds?.length &&
        [...Object.values(b.assignees), ...helper_33(b)].includes(member.id),
    );
    assigned.some((b) => overdue(b, member.id)) &&
      (memberOrders[member.id] = assigned
        .sort(
          (n, b) =>
            Number(overdue(b, member.id)) - Number(overdue(n, member.id)) ||
            compareMemberPriority(e, member.id, n, b),
        )
        .map((b) => b.id));
  }
  return {
    ...e,
    memberOrders: memberOrders,
    briefs: e.briefs.map((b) => ({
      ...b,
      ...(carried.has(b.id)
        ? {
            priorityDate: t,
          }
        : {}),
      ...(b.stage === 'active' && b.memberPlanDates
        ? {
            memberPlanDates: Object.fromEntries(
              Object.entries(b.memberPlanDates).map(([e, n]) => [e, n < t ? t : n]),
            ),
          }
        : {}),
    })),
  };
}

export function deadlineText(e) {
  if (!e) return 'לא נקבע';
  let group = dayGroup(e);
  return `${group === 'בהמשך' ? `${Number(e.slice(8, 10))}.${Number(e.slice(5, 7))}` : group}, ${e.slice(11, 16)}`;
}

export function log(text) {
  return {
    time: new Date().toISOString(),
    text: text,
  };
}

export function newBrief(e) {
  return {
    id: e,
    client: '',
    title: '',
    background: '',
    task: '',
    deliverables: '',
    materials: '',
    deadline: nextWorkday(dateAt(1)),
    department: 'creative',
    roles: ['ארט', 'קופירייטרים'],
    roleTasks: {},
    assignees: {},
    stage: 'draft',
    work: 'waiting',
    frozen: false,
    updated: false,
    round: 1,
    request: 'בריף חדש',
    previousSummary: '',
    feedback: '',
    priority: e,
    messages: [],
    history: [],
  };
}

export function seed() {
  installOrganization(createOrganization([]));
  let titles = [
      ['נובה מרקט', 'קולקציית החורף'],
      ['נובה מרקט', 'מבצעי סוף השבוע'],
      ['בזק', 'מהלך סיבים לבית'],
      ['דנונה', 'קמפיין יוגורט חלבון חדש'],
      ['לומינה', 'השקת קולקציית תאורה לבית'],
      ['לומינה', 'קמפיין כלי בית'],
      ['נובה מרקט', 'מועדון לקוחות'],
      ['דיסקונט', 'ריטוש תמונה של עדן'],
      ['לומינה', 'סדרת טיפוח לבית'],
      ['נובה מרקט', 'ארוחות למשרד'],
      ['פלאפון', 'קמפיין השקה לאייפון'],
      ['לוגיטק פתרונות', 'פריסת גדלים לבאנרים'],
    ],
    ids = [4330, 4325, 4323, 4321, 4825, 4328, 4329, 4322, 4331, 4334, 4320, 4741],
    briefs = titles.map(([client, n], r) => ({
      ...newBrief(ids[r]),
      client: client,
      title: n,
      priority: r,
      stage: 'active',
      work: [0, 1, 3, 5].includes(r) ? 'working' : r >= 10 ? 'done' : 'waiting',
      department: [2, 7, 11].includes(r) ? 'studio' : 'creative',
      roles: [2, 7, 11].includes(r) ? ['סטודיו'] : ['ארט', 'קופירייטרים'],
      assignees: [2, 7, 11].includes(r)
        ? {
            סטודיו: 'itai',
          }
        : {
            ארט: r === 8 ? 'dana' : 'yaniv',
            קופירייטרים: 'daniel',
          },
      deadline: dateAt(r > 6 ? 1 : +(r === 0), r % 2 ? '14:00' : '16:00'),
      background: `פיתוח מהלך תקשורתי עבור ${client}, תוך שמירה על השפה המותגית והמסרים המאושרים.`,
      task: `${r === 0 ? 'להציע שפה חזותית לקולקציה ולפתח סקיצת כיוון בשיתוף דניאל גולן, בהתאם לקופי.' : 'להכין כיוון עיצובי ולהתאים את התוצרים בהתאם לבריף ולחומרי הלקוח.'}`,
      deliverables: 'שתי סקיצות למודעה דיגיטלית בגודל 1080×1080 וקובץ מקור פתוח.',
      roleTasks: {
        ארט: 'פיתוח שפה חזותית וסקיצה לכיוון הנבחר.',
        קופירייטרים: 'שתי חלופות כותרת וטקסט משנה.',
      },
      history: [log('הבריף אושר ושובץ על ידי ' + USERS[clientTraffic(client)].full)],
    }));
  ((briefs[3].updated = true),
    (briefs[9].frozen = true),
    (briefs[9].work = 'working'),
    (briefs[4].previousSummary =
      'הצוותים שעבדו: קופי דניאל גולן · ארט יניב אשואל\nמה בוצע: פותחו שתי חלופות קופי ועוצבה מודעת השקה.\nמה נשלח לניהול הלקוח: מצגת Lumina_Launch_R1.pdf ושתי סקיצות JPG.'),
    (briefs[4].work = 'done'));
  let pending = {
    ...newBrief(4822),
    client: 'פרונטו קפה',
    title: 'עדכון תפריט חורף',
    stage: 'pending',
    task: 'עדכון המסרים והעיצוב לפי תפריט החורף החדש.',
    background: 'עדכון התפריט בקמפיין הקיים לקראת החורף, תוך שמירה על השפה העיצובית.',
    deliverables: 'שני באנרים מעודכנים ועדכון עמוד נחיתה.',
    priority: 20,
    history: [log('רעות שלחה את הבריף לאישור טראפיק')],
  };
  return (
    briefs.push(pending),
    (briefs[3].messages = [
      {
        id: 'seed-1',
        author: 'art',
        recipient: clientTraffic(briefs[3].client),
        text:
          USERS[clientTraffic(briefs[3].client)].full + ', אפשר לוודא שהכותרת מאושרת לפני שאני ממשיך לעיצוב?',
        time: new Date().toISOString(),
        resolved: false,
      },
    ]),
    (briefs[0].messages = [
      {
        id: 'seed-2',
        author: 'account',
        recipient: 'all',
        text: 'החומרים מעודכנים. אם חסר משהו, כתבו כאן ונשלים.',
        time: new Date().toISOString(),
        resolved: false,
      },
      {
        id: 'seed-3',
        author: 'traffic',
        recipient: 'art',
        text: 'יניב, נתחיל בכיוון הראשון. הסקיצה להצגה מחר בבוקר.',
        time: new Date().toISOString(),
        resolved: false,
      },
    ]),
    helper_23({
      version: 1,
      briefs: briefs,
      nextId: 4826,
      pendingSeen: '',
      members: [
        {
          id: 'yaniv',
          name: 'יניב אשואל',
          role: 'ארט',
          active: true,
          reason: '',
          notes: 'ביום חמישי עובד מהבית',
          absences: [],
        },
        {
          id: 'dana',
          name: 'דנה אבידר',
          role: 'ארט',
          active: true,
          reason: '',
          notes: '',
          absences: [],
        },
        {
          id: 'roni',
          name: 'רוני משולם',
          role: 'ארט',
          active: false,
          reason: 'חופשה',
          notes: 'חזרה משוערת בשבוע הבא',
          absences: [],
        },
        {
          id: 'daniel',
          name: 'דניאל גולן',
          role: 'קופירייטרים',
          active: true,
          reason: '',
          notes: '',
          absences: [],
        },
        {
          id: 'shani',
          name: 'שני לביא',
          role: 'קופירייטרים',
          active: true,
          reason: '',
          notes: 'יום צילום מחר',
          absences: [],
        },
        {
          id: 'itai',
          name: 'איתי רוזן',
          role: 'סטודיו',
          active: true,
          reason: '',
          notes: '',
          absences: [],
        },
        {
          id: 'michal',
          name: 'מיכל הדר',
          role: 'סטודיו',
          active: false,
          reason: 'מחלה',
          notes: 'חזרה משוערת מחר',
          absences: [],
        },
      ],
    })
  );
}

export function helper_28(e) {
  return !!rowMeta(e).quickFix;
}

export function waitingFn(e, t) {
  return e.frozen ? 'waiting' : helper_28(e) && t !== 'done' ? 'working' : t;
}

export function compareMemberPriority(e, memberId, n, b) {
  let ids = Number(helper_28(b)) - Number(helper_28(n));
  if (ids) return ids;
  let a = e.memberOrders?.[memberId] || [],
    o = a.indexOf(n.id),
    s = a.indexOf(b.id);
  return (o < 0 ? 2 ** 53 - 1 : o) - (s < 0 ? 2 ** 53 - 1 : s) || n.priority - b.priority;
}

export function messageId() {
  return typeof crypto.randomUUID == 'function'
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, '0')).join('');
}

export function trafficReminderText(kind, actor) {
  return (
    (USERS[actor]?.name || 'הטראפיק').split(' ')[0] +
    (userRole(actor) === 'trafficManager' ? ' מנהלת הטראפיק' : ' הטראפיק') +
    ' מבקשת להזכיר לך שהיא ממתינה לטיפולך ' +
    (kind === 'approval'
      ? 'באישור הבריף.'
      : kind === 'work'
        ? 'בסיום העבודה. מועד ההגשה עבר.'
        : kind === 'start'
          ? 'בהתחלת העבודה. מועד ההגשה מתקרב.'
          : kind === 'soon'
            ? 'בסיום העבודה. מועד ההגשה מתקרב.'
            : kind === 'receipt'
              ? 'באישור קבלת הבריף.'
              : 'בכתיבת סיכום הביצוע.')
  );
}

export function sendTrafficReminder(e, t, kind, actor, only, customText) {
  if ((requireTraffic(e, t, actor), requirePermission(e, actor, 'comment'), !isTraffic(actor)))
    throw Error('רק הטראפיק יכולה לשלוח תזכורת טיפול.');
  let b = e.briefs.find((e) => e.id === t),
    recipients = trafficReminderTargets(e, b, kind).filter(
      (e) => e !== actor && (!only || e === only || e === memberUser(only)),
    );
  if (!recipients.length) return e;
  let time = new Date().toISOString(),
    sender =
      (USERS[actor]?.name || 'הטראפיק').split(' ')[0] +
      (userRole(actor) === 'trafficManager' ? ' מנהלת הטראפיק' : ' הטראפיק'),
    text = customText?.trim() || trafficReminderText(kind, actor),
    messages = recipients.map((recipient) => ({
      id: messageId(),
      author: actor,
      recipient: recipient,
      infoRecipients: [recipient],
      channel: 'assistant',
      workflow: {
        type: 'traffic-reminder',
        scope: kind,
        value: kind === 'approval' ? b.studioReview?.submittedAt : void 0,
      },
      round: b.round,
      text: text,
      time: time,
      resolved: false,
    }));
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: [...e.messages, ...messages],
            history: [
              ...e.history,
              {
                time: time,
                text:
                  sender +
                  ' שלחה תזכורת אישית ' +
                  (kind === 'approval'
                    ? 'לאישור הבריף'
                    : kind === 'work' || kind === 'soon'
                      ? 'לסיום העבודה'
                      : kind === 'start'
                        ? 'להתחלת העבודה'
                        : kind === 'receipt'
                          ? 'לאישור קבלת הבריף'
                          : 'להשלמת סיכום הביצוע') +
                  ' אל ' +
                  recipients.map((e) => USERS[e]?.full || e).join(', '),
              },
            ],
          }
        : e,
    ),
  };
}

export function ensureTrafficReminderExamples(e) {
  if (e.demoTrafficRemindersSeeded) return e;
  let next = e;
  for (let kind of ['approval', 'summary']) {
    let candidates = e.briefs
      .filter((b) => trafficReminderTargets(e, b, kind).length > 0)
      .slice(0, kind === 'approval' ? 1 : 2);
    for (let b of candidates) next = sendTrafficReminder(next, b.id, kind, briefTraffic(b));
  }
  return {
    ...next,
    demoTrafficRemindersSeeded: true,
  };
}

export function briefMessageRecipients(state, b, author) {
  let ids = [
    briefTraffic(b),
    briefAccount(b),
    ...chatMembers(state, b).map((m) => memberUser(m.id)),
    ...helper_33(b).map(memberUser),
  ];
  return [...new Set(ids)].filter((e) => e !== author && userActive(e));
}

export function sendMessage(state, briefId, author, recipient, text, replyTo) {
  let brief = state.briefs.find((b) => b.id === briefId);
  if (
    (requirePermission(state, author, 'comment'),
    !brief ||
      !(
        canActOnBrief(state, author, brief) ||
        (helper_82(brief, author) && activeValue.includes(brief.stage))
      ))
  )
    throw Error('הבריף זמין לצפייה בלבד.');
  return appendMessage(state, briefId, author, recipient, text, replyTo);
}

export function appendMessage(state, briefId, author, recipient, text, replyTo, o = true) {
  if (!text.trim()) return state;
  let owner = state.briefs.find((b) => b.id === briefId);
  if (!owner) return state;
  let repliedTo = replyTo ? owner.messages.find((e) => e.id === replyTo) : void 0;
  (repliedTo &&
    recipient === repliedTo.author &&
    repliedTo.replyRecipient &&
    (recipient = repliedTo.replyRecipient),
    recipient === 'account' && (recipient = briefAccount(owner)),
    recipient === 'traffic' && (recipient = briefTraffic(owner)));
  let group;
  recipient.startsWith('group:') &&
    ((group = [
      ...new Set(
        recipient
          .slice(6)
          .split(',')
          .filter((e) => e && e !== author),
      ),
    ]),
    group.length === 1 ? ((recipient = group[0]), (group = void 0)) : (recipient = 'everyone'));
  let time = new Date().toISOString(),
    recipients = group || (recipient === 'everyone' ? briefMessageRecipients(state, owner, author) : void 0),
    f = memberUser(author) || author,
    p = (e) =>
      helper_70(e) && approvedFn_2(e) !== 'approved' && (memberUser(e.recipient) || e.recipient) === f,
    m = (e) =>
      !p(e) &&
      (e.id === replyTo ||
        (e.author !== author &&
          (recipient === 'everyone' ||
            recipient === 'all' ||
            (group ? group.includes(e.author) : e.author === recipient))));
  return {
    ...state,
    briefs: state.briefs.map((b) =>
      b.id === briefId
        ? {
            ...b,
            messages: [
              ...b.messages.map((e) => (o && m(e) ? helper_17(e, author, time) : e)),
              {
                id: messageId(),
                author: author,
                recipient: recipient,
                recipients: recipients,
                recipientGroup: group ? true : void 0,
                replyTo: replyTo,
                system: false,
                round: b.round,
                text: text.trim(),
                time: time,
                resolved: false,
              },
            ],
          }
        : b,
    ),
  };
}

export function sendSystemMessage(state, t, author, _recipient, text) {
  let next = appendMessage(state, t, author, 'all', text, void 0, false);
  return {
    ...next,
    briefs: next.briefs.map((b) =>
      b.id === t
        ? {
            ...b,
            messages: b.messages.map((m, n) =>
              n === b.messages.length - 1
                ? {
                    ...m,
                    system: true,
                    resolved: true,
                  }
                : m,
            ),
          }
        : b,
    ),
  };
}

export function sendInfoNotice(state, t, author, recipients, text, noticeContext) {
  let b = state.briefs.find((e) => e.id === t);
  if (!b) return state;
  let notice = {
    id: messageId(),
    author: author,
    recipient: 'all',
    noticeContext: noticeContext,
    infoRecipients: [...new Set(recipients)],
    kind: 'info-notice',
    system: true,
    round: b.round,
    text: text,
    time: new Date().toISOString(),
    resolved: true,
  };
  return {
    ...state,
    briefs: state.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: [...e.messages, notice],
          }
        : e,
    ),
  };
}

export function splitPendingCombined(e) {
  let next = Math.max(e.nextId, ...e.briefs.map((b) => b.id + 1)),
    briefs = [...e.briefs];
  for (let b of e.briefs.filter(
    (e) => e.department === 'combined' && e.stage === 'pending' && !e.splitIds?.length,
  )) {
    let children = ROLE_GROUPS.map((g, n) => {
      let child = normalizeRoles({
        ...b,
        approvers: b.partApprovers?.[g.id] ?? b.approvers,
        informed: b.partInformed?.[g.id] ?? b.informed,
        materials: b.partMaterials?.[g.id] ?? b.materials,
        partApprovers: void 0,
        partInformed: void 0,
        partMaterials: void 0,
        partTasks: void 0,
        approvalOf: g.id === 'creative' ? b.approvalOf : void 0,
        id: next++,
        parentId: b.id,
        splitIds: void 0,
        department: g.id,
        title: b.title + ' · ' + g.label,
        priority: b.priority + n / 10,
        assignees: {},
        roleWork: {},
        messages: [],
        history: [log('נשלח לאישור טראפיק מתוך בריף משולב ' + displayBriefNumber(b))],
      });
      return {
        ...child,
        task:
          b.partTasks?.[g.id]?.trim() ||
          copyWording(child.roles.map((e) => e + ': ' + (b.roleTasks[e] || b.task)).join('\n')),
      };
    });
    briefs = briefs
      .map((t) =>
        t.id === b.id
          ? {
              ...t,
              splitIds: children.map((e) => e.id),
            }
          : t,
      )
      .concat(children);
  }
  return {
    ...e,
    nextId: next,
    briefs: briefs,
  };
}

export function submitBrief(state, draft, actor = briefAccount(draft)) {
  if (
    (requirePermission(state, actor, 'submit'),
    requirePermission(state, actor, state.briefs.some((b) => b.id === draft.id) ? 'edit' : 'create'),
    !canManageBrief(draft, actor))
  )
    throw Error('אין הרשאה לעריכת הבריף');
  if (((draft = normalizeRoles(draft)), validateCustomFields(draft), !draft.roles.length))
    throw Error('יש לבחור לפחות תפקיד אחד.');
  if (
    draft.department === 'combined' &&
    ROLE_GROUPS.some((g) => !g.roles.some((e) => draft.roles.includes(e)))
  )
    throw Error('בבריף משולב יש לבחור תפקיד אחד לפחות בכל מחלקה.');
  let existing = state.briefs.find((b) => b.id === draft.id);
  (validateClient(draft, existing), (draft = routeDraft(draft, existing)));
  let request = briefCompletionRequest(existing || draft),
    sent = {
      ...draft,
      stage: 'pending',
      completionRequest: request
        ? {
            ...request,
            resubmittedAt: new Date().toISOString(),
          }
        : void 0,
      feedback: '',
      messages: draft.messages.map((m) =>
        existing &&
        ((m.kind === 'brief-return' && existing.stage === 'returned') ||
          m.noticeContext?.type === 'brief-approval') &&
        !m.resolved
          ? {
              ...m,
              resolved: true,
              resolvedBy: actor,
              resolvedAt: new Date().toISOString(),
            }
          : m,
      ),
      history: [
        ...draft.history,
        log(
          USERS[actor].full + ' ' + helper_65(USERS[actor].full, 'שלח', 'שלחה') + ' את הבריף לאישור טראפיק',
        ),
      ],
    },
    next = {
      ...state,
      nextId: Math.max(state.nextId, draft.id + 1),
      briefs: existing
        ? state.briefs.map((b) => (b.id === sent.id ? sent : b))
        : [
            ...state.briefs,
            {
              ...sent,
              priority: Math.max(...state.briefs.map((b) => b.priority), 0) + 1,
            },
          ],
    };
  return (
    (next = appendMessage(
      next,
      sent.id,
      actor,
      briefTraffic(sent),
      USERS[actor].full +
        ' ' +
        helper_65(USERS[actor].full, 'שלח', 'שלחה') +
        ' את הבריף לאישור ולשיבוץ צוות.',
    )),
    (next = {
      ...next,
      briefs: next.briefs.map((b) =>
        b.id === sent.id
          ? {
              ...b,
              messages: b.messages.map((m, n) =>
                n === b.messages.length - 1
                  ? {
                      ...m,
                      noticeContext: {
                        type: 'brief-approval',
                      },
                    }
                  : m,
              ),
            }
          : b,
      ),
    }),
    existing?.stage === 'returned' && request
      ? sendInfoNotice(
          next,
          sent.id,
          actor,
          [request.requestedBy],
          'חזר לאחר השלמות מ' + USERS[actor].full + '.',
        )
      : next
  );
}

export function approvalAssignments(e, b, assign) {
  return Object.fromEntries(
    (b.approvers || [])
      .filter((role) => role === 'טראפיק' || !!(assign['approval:' + role] || b.approverAssignments?.[role]))
      .map((role) => {
        let i =
          role === 'טראפיק' ? briefTraffic(b) : assign['approval:' + role] || b.approverAssignments?.[role];
        if (
          !(role === 'תקציבאי/ת'
            ? ACCOUNTS.includes(i)
            : role === 'טראפיק'
              ? TRAFFICS.includes(i)
              : e.members.some((m) => m.id === i && m.role === role && userActive(memberUser(m.id))))
        )
          throw Error('יש לשבץ גורם מאשר לתפקיד ' + role);
        return [role, i];
      }),
  );
}

export const value_21 = /^approval:(.+)@(.+)$/;

export function helper_29(e, t) {
  let n = first(t),
    r = e.roleApprovers?.[n];
  return (e.approvers || []).filter((e) => !r || r.includes(e));
}

export function helper_30(e, t, n) {
  return (
    e.roleApproverAssignments?.[t]?.[n] ||
    e.roleApproverAssignments?.[first(t)]?.[n] ||
    e.approverAssignments?.[n]
  );
}

export function helper_31(e, t, n) {
  return (e.extraApprovers || [])
    .filter(
      (r) =>
        r.role === t &&
        (n === void 0 || !r.of || r.of === n || (first(r.of) === n && !e.roles.includes(r.of))),
    )
    .map((e) => e.id);
}

export function helper_32(e) {
  return [
    ...new Set(
      [...Object.values(e.informedAssignments || {}), ...(e.extraInformed || []).map((e) => e.id)].filter(
        Boolean,
      ),
    ),
  ];
}

export function helper_33(e) {
  return [
    ...new Set(
      [
        ...Object.values(e.approverAssignments || {}),
        ...Object.values(e.roleApproverAssignments || {}).flatMap((e) => Object.values(e)),
        ...(e.extraApprovers || []).map((e) => e.id),
      ].filter(Boolean),
    ),
  ];
}

export function helper_34(e, t, n, r) {
  let i = Object.keys(n).filter((e) => value_21.test(e)),
    a = [...new Set([...t.roles.map(first), ...t.roles])],
    o = {};
  if (i.length)
    for (let s of i) {
      let [, i, c] = s.match(value_21),
        l = n[s];
      if (!(
        !l ||
        !a.includes(c) ||
        !(t.approvers || []).includes(i) ||
        NON_APPROVAL_ROLES.includes(i) ||
        l === r[i]
      )) {
        if (!e.members.some((e) => e.id === l && e.role === i && userActive(memberUser(e.id))))
          throw Error('יש לשבץ גורם מאשר לתפקיד ' + i);
        (o[c] ||= {})[i] = l;
      }
    }
  else
    for (let [e, n] of Object.entries(t.roleApproverAssignments || {}))
      if (a.includes(e))
        for (let [i, a] of Object.entries(n))
          r[i] && a !== r[i] && (t.approvers || []).includes(i) && ((o[e] ||= {})[i] = a);
  return Object.keys(o).length ? o : void 0;
}

export const value_22 = ['מנהל קריאייטיב', 'מנהלת הסטודיו', 'מנהלת סטודיו AI', 'מנהל סושיאל'];

export function extrasFn(e, t, n, r, i) {
  if (!('extras' in n))
    return {
      extraApprovers: t.extraApprovers,
      extraInformed: t.extraInformed,
    };
  let a = {};
  try {
    a = JSON.parse(n.extras || '{}');
  } catch {
    a = {};
  }
  let o = (t) =>
      !!t &&
      typeof t.id == 'string' &&
      e.members.some(
        (e) =>
          e.id === t.id && (e.role === t.role || value_22.includes(e.role)) && userActive(memberUser(e.id)),
      ),
    s = new Set(),
    c = (e) => !s.has(e) && !!s.add(e),
    l = (a.approvers || [])
      .filter(
        (e) =>
          o(e) &&
          (t.approvers || []).includes(e.role) &&
          !NON_APPROVAL_ROLES.includes(e.role) &&
          (!e.of || t.roles.includes(e.of) || t.roles.map(first).includes(e.of)) &&
          e.id !==
            (e.of
              ? helper_30(
                  {
                    ...t,
                    approverAssignments: r,
                  },
                  e.of,
                  e.role,
                )
              : r[e.role]) &&
          c(e.role + '@' + (e.of || '') + '=' + e.id),
      )
      .map((e) => ({
        role: e.role,
        id: e.id,
        ...(e.of
          ? {
              of: e.of,
            }
          : {}),
        ...(e.added
          ? {
              added: true,
            }
          : {}),
      })),
    u = (a.informed || [])
      .filter(
        (e) =>
          o(e) &&
          (t.informed || []).includes(e.role) &&
          e.id !== i?.[e.role] &&
          c('i:' + e.role + '=' + e.id),
      )
      .map((e) => ({
        role: e.role,
        id: e.id,
        ...(e.added
          ? {
              added: true,
            }
          : {}),
      }));
  return {
    extraApprovers: l.length ? l : void 0,
    extraInformed: u.length ? u : void 0,
  };
}

export function informedAssignmentsFrom(e, b, assign) {
  let out = Object.fromEntries(
    (b.informed || [])
      .map((role) => [role, assign['informed:' + role] || b.informedAssignments?.[role]])
      .filter(
        ([role, n]) =>
          !!n && e.members.some((m) => m.id === n && m.role === role && userActive(memberUser(m.id))),
      ),
  );
  return Object.keys(out).length ? out : void 0;
}

export function assignInformed(e, t, role, personId, actor = 'traffic') {
  requirePermission(e, actor, 'assign');
  let b = e.briefs.find((e) => e.id === t);
  if (
    !b ||
    !canHandleTraffic(b, actor) ||
    b.stage !== 'active' ||
    b.splitIds?.length ||
    !(b.informed || []).includes(role) ||
    !e.members.some((m) => m.id === personId && m.role === role)
  )
    throw Error('לא ניתן לשבץ בעל תפקיד לידיעה.');
  let name = e.members.find((m) => m.id === personId).name;
  return notifyBriefAssignment(
    {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              informedAssignments: {
                ...(e.informedAssignments || {}),
                [role]: personId,
              },
              history: [...e.history, log(USERS[actor].full + ' שיבצה את ' + name + ' לידיעה')],
            }
          : e,
      ),
    },
    t,
    actor,
    [personId],
  );
}

export function approveBrief(state, t, n, actor) {
  ((actor = requireTraffic(state, t, actor)),
    requirePermission(state, actor, 'approve'),
    (state = helper_23(state)));
  let b = state.briefs.find((e) => e.id === t);
  if (
    !b ||
    b.stage !== 'pending' ||
    !b.roles.length ||
    b.roles.some(
      (t) =>
        !!n[t] &&
        !state.members.some((m) => m.id === n[t] && m.role === first(t) && userActive(memberUser(m.id))),
    )
  )
    throw Error('יש לבחור בעל תפקיד מתאים לתפקיד.');
  if (b.frozen) throw Error('יש להסיר את ההקפאה לפני אישור הבריף.');
  if (b.department === 'combined' && ROLE_GROUPS.some((g) => !g.roles.some((e) => b.roles.includes(e))))
    throw Error('בבריף משולב יש לבחור תפקיד אחד לפחות בכל מחלקה.');
  validateDepartmentAssignment(b, n);
  let approved = {
    ...b,
    messages: b.messages.map((m) =>
      m.noticeContext?.type === 'brief-approval' && !m.resolved
        ? {
            ...m,
            resolved: true,
            resolvedBy: actor,
            resolvedAt: new Date().toISOString(),
          }
        : m,
    ),
    ...(() => {
      let t = approvalAssignments(state, b, n),
        r = informedAssignmentsFrom(state, b, n);
      return {
        approverAssignments: t,
        roleApproverAssignments: helper_34(state, b, n, t),
        informedAssignments: r,
        ...extrasFn(state, b, n, t, r),
      };
    })(),
    assignees: Object.fromEntries(b.roles.filter((e) => !!n[e]).map((e) => [e, n[e]])),
    roleWork: Object.fromEntries(b.roles.map((e) => [e, 'waiting'])),
    stage: 'placement',
    completionRequest: void 0,
    trafficDraft: void 0,
    parallelCompletion: void 0,
    work: 'waiting',
    frozen: false,
    updated: b.round > 1,
    feedback: '',
    priorityDate: dateAt().slice(0, 10),
    priority: Math.min(0, ...state.briefs.map((e) => e.priority)) - 1,
    placementNoticeDismissed: false,
    history: [...b.history, log(USERS[actor].full + ' בחרה צוות וממתינה לאישור השיבוץ')],
  };
  if (b.splitIds?.length) {
    let o = {
      ...state,
      briefs: state.briefs.map((e) => (e.id === t ? approved : e)),
    };
    for (let childId of b.splitIds)
      o.briefs.find((t) => t.id === childId)?.stage === 'pending' && (o = approveBrief(o, childId, n, actor));
    return o;
  }
  if (b.department !== 'combined')
    return {
      ...state,
      briefs: state.briefs.map((e) => (e.id === t ? approved : e)),
    };
  let next = Math.max(state.nextId, ...state.briefs.map((e) => e.id + 1)),
    children = ROLE_GROUPS.map((g, t) => {
      let child = normalizeRoles({
        ...approved,
        approvers: approved.partApprovers?.[g.id] ?? approved.approvers,
        informed: approved.partInformed?.[g.id] ?? approved.informed,
        materials: approved.partMaterials?.[g.id] ?? approved.materials,
        approvalOf: g.id === 'creative' ? approved.approvalOf : void 0,
        partApprovers: void 0,
        partInformed: void 0,
        partMaterials: void 0,
        partTasks: void 0,
        id: next + t,
        parentId: b.id,
        splitIds: void 0,
        department: g.id,
        title: `${b.title} · ${g.label}`,
        priority: approved.priority - 2 + t,
        messages: [],
        history: [log(`נוצר מבריף משולב ${displayBriefNumber(b)} · ${g.label}`)],
      });
      return {
        ...child,
        task:
          b.partTasks?.[g.id]?.trim() ||
          copyWording(child.roles.map((e) => e + ': ' + (b.roleTasks[e] || b.task)).join('\n')),
      };
    });
  return {
    ...state,
    nextId: next + 2,
    briefs: [
      ...state.briefs.map((e) =>
        e.id === t
          ? {
              ...approved,
              splitIds: children.map((e) => e.id),
              history: [...approved.history, log('הבריף פוצל לבריף קריאייטיב ולבריף סטודיו')],
            }
          : e,
      ),
      ...children,
    ],
  };
}

export function confirmBriefPlacement(state, t, actor) {
  ((actor = requireTraffic(state, t, actor)), requirePermission(state, actor, 'approve'));
  let brief = state.briefs.find((b) => b.id === t);
  if (!brief || brief.stage !== 'placement' || brief.splitIds?.length)
    throw Error('הבריף אינו ממתין לאישור שיבוץ.');
  if (brief.frozen) throw Error('יש להסיר את ההקפאה לפני אישור השיבוץ.');
  let confirmed = {
      ...brief,
      stage: 'active',
      placementNoticeDismissed: void 0,
      roundApprovals: recordRoundApproval(brief, actor),
      history: [...brief.history, log(USERS[actor].full + ' אישרה את מיקום הבריף והעבירה אותו לצוותים')],
    },
    next = {
      ...state,
      briefs: state.briefs.map((b) => (b.id === t ? confirmed : b)),
    };
  if (brief.parentId) {
    let parent = next.briefs.find((b) => b.id === brief.parentId);
    parent?.stage === 'placement' &&
      parent.splitIds?.every((childId) => next.briefs.find((b) => b.id === childId)?.stage === 'active') &&
      (next = {
        ...next,
        briefs: next.briefs.map((b) =>
          b.id === parent.id
            ? {
                ...b,
                stage: 'active',
                roundApprovals: recordRoundApproval(b, actor),
                assignees: Object.assign(
                  {},
                  ...next.briefs
                    .filter((child) => child.parentId === parent.id)
                    .map((child) => child.assignees),
                ),
                history: [...b.history, log('כל חלקי הבריף אושרו והועברו לצוותים')],
              }
            : b,
        ),
      });
  }
  return (
    (next = sendSystemMessage(
      next,
      t,
      actor,
      'all',
      USERS[actor].name.split(' ')[0] + ' אישרה את הבריף והעבירה אותו לטיפול הצוותים.',
    )),
    notifyBriefAssignment(acknowledgeBriefAssignment(next, t, actor), t, actor)
  );
}

export function pendingBriefAssignment(b, memberId) {
  if (b.stage !== 'active' || b.splitIds?.length || !Object.values(b.assignees).includes(memberId)) return;
  let notice = b.messages.findLast(
    (m) => m.kind === 'brief-assignment' && m.memberId === memberId && m.round === b.round,
  );
  return notice && !notice.resolved ? notice : void 0;
}

export function memberReviewNeedsApproval(b, memberId) {
  return (
    b.stage === 'active' &&
    !b.splitIds?.length &&
    !!b.studioReview &&
    b.studioReview.reviewer === memberId &&
    b.studioReview.status === 'pending'
  );
}

export function notifyBriefAssignment(e, t, actor, memberIds) {
  let b = e.briefs.find((e) => e.id === t);
  if (!b || b.stage !== 'active' || b.splitIds?.length) return e;
  let assigned = helper_32(b),
    targets = [...new Set(memberIds || assigned)].filter(
      (e) => assigned.includes(e) && userActive(memberUser(e)),
    );
  if (!targets.length) return e;
  let time = new Date().toISOString(),
    messages = targets.map((m) => ({
      id: messageId(),
      kind: 'info-notice',
      author: actor,
      recipient: 'all',
      infoRecipients: [memberUser(m)],
      round: b.round,
      system: true,
      text: 'קיבלת בריף לידיעה מ' + USERS[actor].name.split(' ')[0] + ' הטראפיק. אין משימה ואין צורך באישור.',
      time: time,
      resolved: true,
    }));
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: [...e.messages, ...messages],
          }
        : e,
    ),
  };
}

export function acknowledgeBriefAssignment(e, t, actor, r) {
  let b = e.briefs.find((e) => e.id === t);
  if (!b || b.stage !== 'active' || b.splitIds?.length) return e;
  let name = new Set(Object.values(b.assignees)),
    o = [...new Set(r || name)].filter((e) => name.has(e) && userActive(memberUser(e))),
    time = new Date().toISOString(),
    notice = b.messages.map((e) =>
      e.kind === 'brief-assignment' &&
      !e.resolved &&
      (!name.has(e.memberId || '') || o.includes(e.memberId || ''))
        ? {
            ...e,
            resolved: true,
            resolvedAt: time,
          }
        : e,
    );
  for (let memberId of o) {
    let r = e.members.find((m) => m.id === memberId);
    r &&
      (notice.push({
        id: messageId(),
        kind: 'brief-assignment',
        author: actor,
        recipient: memberUser(memberId),
        memberId: memberId,
        round: b.round,
        system: false,
        text:
          r.name +
          ', קיבלת בריף חדש: ' +
          b.title +
          ' · ' +
          b.client +
          '. יש לאשר את קבלת הבריף לפני תחילת העבודה.',
        time: time,
        resolved: false,
      }),
      notice.push({
        id: messageId(),
        kind: 'info-notice',
        author: actor,
        recipient: 'all',
        infoRecipients: [memberUser(memberId)],
        round: b.round,
        system: true,
        text:
          'קיבלת בריף חדש מ' +
          USERS[actor].name.split(' ')[0] +
          ' הטראפיק, יש לאשר את קבלת הבריף לפני תחילת העבודה.',
        time: time,
        resolved: true,
      }));
  }
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: notice,
          }
        : e,
    ),
  };
}

export function viewFn(e, t, n) {
  requirePermission(e, n, 'view');
  let r = e.briefs.find((e) => e.id === t),
    i = userMember(n);
  if (!r || !i) return e;
  let a = pendingBriefAssignment(r, i);
  if (!a || a.recipient !== n) return e;
  let o = e.members.find((e) => e.id === i)?.name || USERS[n]?.full || n,
    s = new Date().toISOString(),
    c = o + ' - הבריף ' + displayBriefNumber(r) + ' · ' + r.title + ' נקרא וקבלתו אושרה.',
    l = {
      id: messageId(),
      kind: 'brief-receipt',
      author: n,
      recipient: briefTraffic(r),
      memberId: i,
      round: r.round,
      system: false,
      text: c,
      time: s,
      resolved: false,
      replyTo: a.id,
    };
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: [
              ...e.messages.map((e) =>
                e.id === a.id
                  ? {
                      ...e,
                      resolved: true,
                      resolvedBy: n,
                      resolvedAt: s,
                    }
                  : e,
              ),
              {
                ...l,
                kind: 'info-notice',
                recipient: 'all',
                infoRecipients: [briefTraffic(r)],
                system: true,
                resolved: true,
                text: o + ' ' + helper_65(o, 'אישר', 'אישרה') + ' את קבלת הבריף.',
              },
            ],
            history: [
              ...e.history,
              {
                time: s,
                text: o + ' ' + helper_65(o, 'אישר', 'אישרה') + ' את קבלת הבריף',
              },
            ],
          }
        : e,
    ),
  };
}

export function sendReturnNotice(e, t, actor, text, kind) {
  let next = e.briefs.find((e) => e.id === t),
    o = appendMessage(e, t, actor, briefAccount(next), text),
    s =
      kind === 'brief-return'
        ? {
            type: 'completion',
            phase: next.stage === 'returned' ? 'before' : 'after',
            status: 'pending',
          }
        : void 0;
  return {
    ...o,
    briefs: o.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: e.messages.map((m, r) =>
              r === e.messages.length - 1
                ? {
                    ...m,
                    kind: kind,
                    system: false,
                    resolved: false,
                    ...(s
                      ? {
                          card: s,
                          privateKey: helper_68(actor, briefAccount(next)),
                        }
                      : {}),
                  }
                : m,
            ),
          }
        : e,
    ),
  };
}

export function doneFn(e, t) {
  let n = t.card;
  return !n || n.status === 'done' || t.resolved
    ? false
    : n.type === 'completion'
      ? e.stage === 'returned' || !!e.parallelCompletion
      : n.type === 'freeze-request' || n.type === 'stop-request'
        ? !e.frozen && !['closed', 'completed', 'stopped'].includes(e.stage)
        : true;
}

export function doneFn_2(e, t, n, r, i, a) {
  let o = appendMessage(e, t, n, r, i);
  return {
    ...o,
    briefs: o.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: e.messages.map((t, i) =>
              i === e.messages.length - 1
                ? {
                    ...t,
                    card: a,
                    system: false,
                    resolved: a.status === 'done',
                    privateKey: helper_68(n, r),
                  }
                : t,
            ),
          }
        : e,
    ),
  };
}

export function helper_35(e, t = true) {
  if (!e) return '';
  let n = new Date(e);
  return isNaN(n.getTime())
    ? ''
    : ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][n.getDay()] +
        ' ' +
        n.getDate() +
        '.' +
        (n.getMonth() + 1) +
        (t
          ? ' · ' + String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0')
          : '');
}

export function extensionFn(e, t, n, r) {
  let i = e.briefs.find((e) => e.id === t);
  if (!i) return e;
  if (!r.trim()) throw Error('יש לכתוב למה צריך להאריך ועד מתי.');
  let a = doneFn_2(e, t, n, briefAccount(i), 'בקשת הארכת מועד: ' + r.trim(), {
    type: 'extension',
    status: 'pending',
    note: r.trim(),
    prev: i.deadline,
  });
  return (
    (a = {
      ...a,
      briefs: a.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              history: [
                ...e.history,
                log(
                  USERS[n].full +
                    ' ' +
                    helper_65(USERS[n].full, 'ביקש', 'ביקשה') +
                    ' הארכת מועד: ' +
                    r.trim(),
                ),
              ],
            }
          : e,
      ),
    }),
    a
  );
}

export function deadlineFn(e, t, n, r, i, a) {
  let o = e.briefs.find((e) => e.id === t);
  if (!o) return e;
  {
    let e = new Date(r);
    if (!isNaN(e.getTime())) {
      let t = (e) => String(e).padStart(2, '0');
      r = `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}T${t(e.getHours())}:${t(e.getMinutes())}`;
    }
  }
  if (o.deadline && Date.parse(r) <= Date.parse(o.deadline)) throw Error('אפשר רק לדחות את מועד ההגשה.');
  let s = USERS[n]?.full || '',
    c = o.deadline,
    l = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              deadline: r,
              history: [
                ...e.history,
                log(
                  s +
                    ' ' +
                    helper_65(s, 'עדכן', 'עדכנה') +
                    ' את מועד ההגשה: ' +
                    helper_35(c) +
                    ' ← ' +
                    helper_35(r) +
                    (i ? ' · ' + i : ''),
                ),
              ],
            }
          : e,
      ),
    },
    u = [...new Set(a.filter((e) => e && e !== n))];
  u.length &&
    (l = sendInfoNotice(
      l,
      t,
      n,
      u,
      'מועד ההגשה עודכן ל' + helper_35(r) + '\nהיה: ' + helper_35(c) + (i ? '\n' + i : ''),
      {
        type: 'deadline',
        deadline: r,
        prev: c,
      },
    ));
  let d = o.messages.findLast((e) => e.card?.type === 'extension' && e.card.status !== 'done');
  l = doneFn_4(l, t, ['extension']);
  let f = d?.author || briefTraffic(o);
  return (
    f &&
      f !== n &&
      (l = doneFn_2(l, t, n, f, 'עדכנתי את מועד ההגשה ל' + helper_35(r) + '.', {
        type: 'extension-done',
        status: 'pending',
        deadline: r,
        prev: c,
        note: i || void 0,
      })),
    l
  );
}

export function stopFn(e, t, n, r, i, a) {
  let o = e.briefs.find((e) => e.id === t);
  if (!o) return e;
  if (!i) throw Error('יש לבחור סיבה.');
  if (i === 'אחר' && !a.trim()) throw Error('ב"אחר" יש לפרט את הסיבה.');
  let s = briefTraffic(o),
    c = USERS[n]?.full || '',
    l = doneFn_2(
      e,
      t,
      n,
      s,
      (r === 'stop' ? 'בקשת עצירה: ' : 'בקשת הקפאה: ') + i + (a.trim() ? ' · ' + a.trim() : ''),
      {
        type: r === 'stop' ? 'stop-request' : 'freeze-request',
        status: 'pending',
        reason: i,
        note: a.trim() || void 0,
        action: r,
      },
    );
  return (
    (l = {
      ...l,
      briefs: l.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              holdRequest: {
                kind: r,
                reason: i,
                note: a.trim() || void 0,
                by: n,
                at: new Date().toISOString(),
              },
              history: [
                ...e.history,
                log(
                  c +
                    ' ' +
                    helper_65(c, 'ביקש', 'ביקשה') +
                    (r === 'stop' ? ' לעצור' : ' להקפיא') +
                    ' את הבריף: ' +
                    i +
                    (a.trim() ? ' · ' + a.trim() : ''),
                ),
              ],
            }
          : e,
      ),
    }),
    l
  );
}

export function stopFn_2(e, t, n, r, i, a, o) {
  let s = e.briefs.find((e) => e.id === t);
  if (!s) return e;
  if (!i) throw Error('יש לבחור סיבה.');
  if (i === 'אחר' && !a.trim()) throw Error('ב"אחר" יש לכתוב הערה.');
  let c = USERS[n]?.full || '',
    l = new Date().toISOString(),
    u = [t, ...(s.splitIds || [])],
    d = i + (a.trim() ? '\n' + a.trim() : ''),
    f = {
      kind: r,
      reason: i,
      note: a.trim() || void 0,
      at: l,
      by: n,
      requestedBy: s.holdRequest?.by,
    },
    p = {
      ...e,
      briefs: e.briefs.map((e) =>
        u.includes(e.id)
          ? {
              ...e,
              frozen: true,
              holdKind: r,
              holdReason: i,
              holdNote: a.trim() || void 0,
              holdRequest: void 0,
              freezeReason: 'סיבת ההקפאה: ' + i + (a.trim() ? '\nמה נדרש: ' + a.trim() : ''),
              holdLog: [...(e.holdLog || []), f],
              history: [
                ...e.history,
                log(
                  c +
                    ' ' +
                    (r === 'stop'
                      ? helper_65(c, 'עצר', 'עצרה') + ' את הבריף: '
                      : helper_65(c, 'הקפיא', 'הקפיאה') + ' את הבריף: ') +
                    i +
                    (a.trim() ? ' · ' + a.trim() : ''),
                ),
              ],
            }
          : e,
      ),
    },
    m = [...new Set(o.filter((e) => e && e !== n))];
  for (let e of u)
    p = sendWorkNotice(
      p,
      e,
      'all',
      r === 'stop'
        ? 'הבריף נעצר. יש לעצור פעולות בבריף עד להודעה חדשה.'
        : 'הבריף מוקפא. יש לעצור פעולות בבריף עד להודעה חדשה. הפרטים באייקון ההקפאה בשורת הבריף.',
      n,
    );
  m.length &&
    (p = sendInfoNotice(p, t, n, m, (r === 'stop' ? 'הבריף נעצר · ' : 'הבריף הוקפא · ') + d, {
      type: 'freeze',
      frozen: true,
    }));
  let h = s.messages.findLast(
    (e) => (e.card?.type === 'freeze-request' || e.card?.type === 'stop-request') && e.card.status !== 'done',
  );
  return (
    (p = doneFn_4(p, t, ['freeze-request', 'stop-request'])),
    h &&
      h.author !== n &&
      (p = doneFn_2(p, t, n, h.author, (r === 'stop' ? 'עצרתי' : 'הקפאתי') + ' את הבריף. הצוות עודכן.', {
        type: 'request-done',
        status: 'pending',
        action: r,
      })),
    p
  );
}

export function freezeFn(e, t, n, r, i) {
  let a = e.briefs.find((e) => e.id === t);
  if (!a) return e;
  let o = USERS[n]?.full || '',
    s = new Date().toISOString(),
    c = [t, ...(a.splitIds || [])],
    l = {
      ...e,
      briefs: e.briefs.map((e) => {
        if (!c.includes(e.id)) return e;
        let t = [...(e.holdLog || [])],
          n = t.length
            ? {
                ...t[t.length - 1],
              }
            : void 0;
        return (
          n && !n.endedAt && ((n.endedAt = s), (n.endNote = r.trim() || void 0), (t[t.length - 1] = n)),
          {
            ...e,
            frozen: false,
            holdKind: void 0,
            holdReason: void 0,
            holdNote: void 0,
            freezeReason: '',
            holdLog: t,
            history: [
              ...e.history,
              log(
                o +
                  ' ' +
                  helper_65(o, 'החזיר', 'החזירה') +
                  ' את הבריף לעבודה' +
                  (r.trim() ? ': ' + r.trim() : ''),
              ),
            ],
          }
        );
      }),
    };
  for (let e of c) l = sendWorkNotice(l, e, 'all', 'הבריף חזר לעבודה.' + (r.trim() ? ' ' + r.trim() : ''), n);
  let u = [...new Set(i.filter((e) => e && e !== n))];
  return (
    u.length &&
      (l = sendInfoNotice(l, t, n, u, 'הבריף חזר לעבודה' + (r.trim() ? '\n' + r.trim() : ''), {
        type: 'freeze',
        frozen: false,
      })),
    l
  );
}

export function transferFn_2(e, t, n, r, i, a) {
  let o = e.briefs.find((e) => e.id === t);
  if (!o) throw Error('הבריף לא נמצא.');
  if (!r || r === n) throw Error('יש לבחור תקציבאות אחרת.');
  if (o.accountTransfer)
    throw Error('הבריף כבר ממתין לאישור קבלה של ' + (USERS[o.accountTransfer.to]?.full || '') + '.');
  let s = briefAccount(o),
    c = [t, ...i.filter((n) => n !== t && !e.briefs.find((e) => e.id === n)?.accountTransfer)],
    l = new Date().toISOString(),
    u = USERS[n]?.full || '',
    d = USERS[r]?.full || r,
    f = helper_65(u, 'העביר', 'העבירה'),
    p = doneFn_2(e, t, n, r, 'הבריף מועבר אלייך' + (a.trim() ? ': ' + a.trim() : ''), {
      type: 'transfer',
      status: 'pending',
      note: a.trim() || void 0,
      linked: c.slice(1),
      from: n,
      target: r,
    }),
    m = p.briefs.find((e) => e.id === t)?.messages.at(-1)?.id,
    h = {
      from: s,
      to: r,
      by: n,
      at: l,
      note: a.trim() || void 0,
      main: t,
      cardId: m,
    };
  return (
    (p = {
      ...p,
      briefs: p.briefs.map((e) =>
        c.includes(e.id)
          ? {
              ...e,
              accountTransfer: h,
              history: [
                ...e.history,
                log(
                  u +
                    ' ' +
                    f +
                    ' את הבריף ל' +
                    d +
                    ' · ממתין לאישור קבלה' +
                    (a.trim() ? ': ' + a.trim() : ''),
                ),
              ],
            }
          : e,
      ),
    }),
    p
  );
}

export function doneFn_3(e, t, n) {
  let r = e.briefs.find((e) => e.id === t),
    i = r?.accountTransfer;
  if (!r || !i) throw Error('הבריף אינו ממתין לאישור קבלה.');
  if (i.to !== n) throw Error('רק מי שהבריף מועבר אליה יכולה לאשר את הקבלה.');
  let a = i.from,
    o = i.to,
    s = e.briefs
      .filter((e) => e.accountTransfer && e.accountTransfer.main === i.main && e.accountTransfer.to === o)
      .map((e) => e.id),
    c = new Date().toISOString(),
    l = USERS[i.by]?.full || '',
    u = USERS[o]?.full || o,
    d = helper_65(l, 'העביר', 'העבירה'),
    f = helper_65(u, 'אישר', 'אישרה'),
    p = (e) => {
      if (!e || !e.startsWith('p:')) return e;
      let t = e.slice(2).split('|');
      if (!t.includes(a)) return e;
      let n = t.find((e) => e !== a) || '';
      return n === o ? e : helper_68(o, n);
    };
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      if (!s.includes(e.id)) return e;
      let t = l + ' ' + d + ' את הבריף ל' + u + (i.note ? ': ' + i.note : ''),
        r = e.accounts?.length
          ? [
              {
                id: o,
                lead: true,
              },
              ...e.accounts
                .filter((e) => e.id !== a && e.id !== o)
                .map((e) => ({
                  ...e,
                  lead: false,
                })),
            ]
          : e.accounts;
      return {
        ...e,
        accountTransfer: void 0,
        accountId: o,
        ...(r
          ? {
              accounts: r.length > 1 ? r : void 0,
            }
          : {}),
        approverAssignments: Object.fromEntries(
          Object.entries(e.approverAssignments || {}).map(([e, t]) => [e, t === a ? o : t]),
        ),
        messages: e.messages.map((e) =>
          e.id === i.cardId && e.card
            ? {
                ...e,
                card: {
                  ...e.card,
                  status: 'done',
                },
                resolved: true,
                resolvedBy: n,
                resolvedAt: c,
              }
            : {
                ...e,
                ...(!e.resolved && e.recipient === a
                  ? {
                      recipient: o,
                    }
                  : {}),
                ...(e.privateKey && e.id !== i.cardId
                  ? {
                      privateKey: p(e.privateKey),
                    }
                  : {}),
              },
        ),
        reminders: (e.reminders || []).map((e) =>
          e.owner === a
            ? {
                ...e,
                owner: o,
              }
            : e,
        ),
        history: [...e.history, log(t), log(u + ' ' + f + ' את קבלת הבריף')],
      };
    }),
  };
}

export function doneFn_4(e, t, n) {
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: e.messages.map((e) =>
              e.card && n.includes(e.card.type) && e.card.status !== 'done'
                ? {
                    ...e,
                    card: {
                      ...e.card,
                      status: 'done',
                    },
                    resolved: true,
                    resolvedAt: new Date().toISOString(),
                  }
                : e,
            ),
          }
        : e,
    ),
  };
}

export function saveTrafficDraft(state, t, assign, plans, actor, note) {
  return {
    ...state,
    briefs: state.briefs.map((b) =>
      b.id === t
        ? {
            ...b,
            trafficDraft: {
              assign: {
                ...assign,
              },
              plans: {
                ...plans,
              },
              note: note?.trim() || void 0,
              savedAt: new Date().toISOString(),
              savedBy: actor,
            },
            history: [...b.history, log(USERS[actor].full + ' שמרה שיבוץ צוות לבריף')],
          }
        : b,
    ),
  };
}

export function markParallelCompletion(state, t, note, actor) {
  let b = state.briefs.find((e) => e.id === t);
  if (!b) return state;
  let ids = [t, ...(b.splitIds || [])],
    request = {
      text: note.trim(),
      requestedBy: actor,
      requestedAt: new Date().toISOString(),
    };
  return sendReturnNotice(
    {
      ...state,
      briefs: state.briefs.map((e) =>
        ids.includes(e.id)
          ? {
              ...e,
              completionRequest: request,
              parallelCompletion: true,
              feedback: note.trim(),
              history: [
                ...e.history,
                log(USERS[actor].full + ' הכניסה לעבודה במקביל להשלמת פרטים: ' + note.trim()),
              ],
            }
          : e,
      ),
    },
    t,
    actor,
    'הבריף נכנס לעבודה במקביל להשלמת פרטים: ' + note.trim(),
    'brief-return',
  );
}

export function returnBrief(state, t, note, actor) {
  if (
    ((actor = requireTraffic(state, t, actor)),
    requirePermission(state, actor, 'return'),
    state.briefs.find((b) => b.id === t)?.frozen)
  )
    throw Error('יש להסיר את ההקפאה לפני החזרת הבריף להשלמות.');
  if (!note.trim()) throw Error('יש להסביר אילו השלמות נדרשות.');
  return sendReturnNotice(
    {
      ...state,
      briefs: state.briefs.map((b) =>
        b.id === t
          ? {
              ...b,
              stage: 'returned',
              messages: b.messages.map((m) =>
                m.noticeContext?.type === 'brief-approval' && !m.resolved
                  ? {
                      ...m,
                      resolved: true,
                      resolvedBy: actor,
                      resolvedAt: new Date().toISOString(),
                    }
                  : m,
              ),
              completionRequest: {
                text: note.trim(),
                requestedBy: actor,
                requestedAt: new Date().toISOString(),
              },
              feedback: note.trim(),
              history: [...b.history, log(USERS[actor].full + ' החזירה להשלמות: ' + note.trim())],
            }
          : b,
      ),
    },
    t,
    actor,
    'הבריף הוחזר להשלמות: ' + note.trim(),
    'brief-return',
  );
}

export function revisionNeedsApproval(b) {
  return !!b.revision && (b.revision.status !== 'draft' || !!b.revision.approvalRequired);
}

export function briefCompletionRequest(b) {
  let revision = !!b.revision,
    stored = revision ? b.revision?.completionRequest : b.completionRequest;
  if (stored) return stored;
  if (!revision && !['returned', 'pending', 'draft'].includes(b.stage)) return;
  let after = revision
      ? b.approvedUpdate?.approvedAt
      : b.roundApprovals?.findLast((t) => t.round === b.round)?.approvedAt,
    message = b.messages.findLast(
      (m) =>
        (!after || m.time > after) &&
        (revision
          ? m.kind === 'revision-return' || m.text.startsWith('העדכון הוחזר להשלמות:')
          : m.kind === 'brief-return' || m.text.startsWith('הבריף הוחזר להשלמות:')) &&
        (!m.round || m.round === b.round),
    ),
    a = b.history.findLast(
      (h) =>
        (!after || h.time > after) &&
        (revision ? h.text.includes('החזירה את העדכון להשלמות:') : h.text.includes('החזירה להשלמות:')),
    ),
    text =
      (revision ? b.revision?.feedback : b.feedback) ||
      message?.text.replace(/^.*?(?:הוחזר להשלמות:|הדרישות להשלמות:)\s*/, '') ||
      a?.text.split('להשלמות:').slice(1).join('להשלמות:').trim();
  if (text)
    return {
      text: text,
      requestedBy:
        message?.author ||
        Object.entries(USERS).find(([, e]) => a?.text.startsWith(e.full + ' '))?.[0] ||
        briefTraffic(b),
      requestedAt: message?.time || a?.time || '',
      ...((revision ? b.revision?.status === 'pending' : b.stage === 'pending')
        ? {
            resubmittedAt: b.revision?.submittedAt || b.history.at(-1)?.time,
          }
        : {}),
    };
}

export function returnedFromCompletion(b) {
  return (b.stage === 'pending' || b.revision?.status === 'pending') && !!briefCompletionRequest(b);
}

export function returnInstructions(b) {
  return b.revision?.status === 'returned' ? b.revision.feedback : b.feedback;
}

export function updateReturnInstructions(e, t, note, actor) {
  (requireTraffic(e, t, actor), requirePermission(e, actor, 'return'));
  let b = e.briefs.find((e) => e.id === t),
    revision = b.revision?.status === 'returned';
  if (!revision && b.stage !== 'returned') throw Error('הבריף אינו ממתין להשלמות.');
  let o = note.trim();
  if (!o) throw Error('יש לפרט אילו השלמות נדרשות.');
  if (o === returnInstructions(b).trim()) return e;
  let text = USERS[actor].full + ' עדכנה את הדרישות להשלמות: ' + o;
  return sendReturnNotice(
    {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              ...(revision
                ? {
                    revision: {
                      ...e.revision,
                      feedback: o,
                      completionRequest: {
                        text: o,
                        requestedBy: actor,
                        requestedAt: new Date().toISOString(),
                      },
                    },
                  }
                : {
                    feedback: o,
                    completionRequest: {
                      text: o,
                      requestedBy: actor,
                      requestedAt: new Date().toISOString(),
                    },
                  }),
              history: [...e.history, log(text)],
              messages: e.messages.map((m) =>
                !m.resolved &&
                (revision
                  ? m.kind === 'revision-return' || m.text.startsWith('העדכון הוחזר להשלמות:')
                  : m.kind === 'brief-return' || m.text.startsWith('הבריף הוחזר להשלמות:'))
                  ? {
                      ...m,
                      resolved: true,
                    }
                  : m,
              ),
            }
          : e,
      ),
    },
    t,
    actor,
    text,
    revision ? 'revision-return' : 'brief-return',
  );
}

export function workerAlerts(e, memberId, now = new Date()) {
  let alerts = [];
  for (let b of e.briefs) {
    if (b.splitIds?.length || b.frozen || !['active', 'completed'].includes(b.stage)) continue;
    let mine = b.roles.filter((role) => b.assignees[role] === memberId);
    for (let role of mine)
      roleStatus(b, role) === 'done' &&
        !currentMemberSummaries(b).some((e) => e.role === role) &&
        !(b.stage === 'active' && changesFn_2(b, role)) &&
        alerts.push({
          id: `summary:${b.id}:${role}`,
          briefId: b.id,
          kind: 'summary',
          role: role,
          title: 'חסרה הודעת סיום',
          detail:
            b.stage === 'active' ? 'סומן סיימתי' : 'הבריף הועבר להמשך טיפול, והודעת הסיום שלך חסרה בתיעוד.',
        });
    if (b.stage !== 'active') continue;
    let a = new Date(b.deadline).getTime();
    (mine.some((role) => roleStatus(b, role) === 'waiting') &&
      Number.isFinite(a) &&
      a <= now.getTime() + 1440 * 60 * 1e3 &&
      alerts.push({
        id: `deadline:${b.id}`,
        briefId: b.id,
        kind: 'deadline',
        title: a < now.getTime() ? 'מועד ההגשה עבר' : 'מועד ההגשה מתקרב',
        detail: 'העבודה שלך עדיין לא התחילה · ' + deadlineText(b.deadline),
      }),
      memberReviewNeedsApproval(b, memberId) &&
        alerts.push({
          id: `approval:${b.id}`,
          briefId: b.id,
          kind: 'approval',
          title: 'ביצוע ממתין לאישורך',
          detail: 'הצוות סיים את הביצוע והחומרים מוכנים לבדיקה שלך.',
        }));
  }
  return alerts.sort(
    (e, b) =>
      ['update', 'summary', 'approval', 'deadline'].indexOf(e.kind) -
      ['update', 'summary', 'approval', 'deadline'].indexOf(b.kind),
  );
}

export function nextRound(b, actor = briefAccount(b)) {
  if (currentOrganization) {
    let e = currentOrganization.users.find((e) => e.id === actor);
    if (!e || !effectivePermissions(currentOrganization, e).includes('close'))
      throw Error('אין הרשאה לפתיחת סבב המשך.');
  }
  if (!canManageBrief(b, actor)) throw Error('רק ניהול הלקוח האחראי או מנהלת הלקוחות יכולה לפתוח סבב המשך.');
  if (b.frozen) throw Error('יש להסיר את ההקפאה לפני פתיחת סבב המשך.');
  return {
    ...helper_84(b),
    completionRequest: void 0,
    priorityDate: void 0,
    memberSummaries: [],
    completionHistory: roundCompletions(b),
    completion: void 0,
    approvals: void 0,
    studioReview: void 0,
    approvedUpdate: void 0,
    updateSeen: [],
    revision: void 0,
    splitIds: void 0,
    round: b.round + 1,
    request: 'סבב תיקונים',
    stage: 'draft',
    work: 'waiting',
    task: '',
    deliverables: '',
    materials: '',
    feedback: '',
    assignees: {},
    approverAssignments: {},
    roleWork: {},
    roleTasks: {},
    previousSummary: b.completion
      ? completionText(b.completion)
      : b.previousSummary || `סיכום סבב ${b.round}\nמה בוצע: ${b.task}\nתוצרים: ${b.deliverables}`,
  };
}

export function roleStatus(b, role) {
  return b.assignees[role] ? (b.roleWork?.[role] ?? b.work) : 'waiting';
}

export function memberStatus(b, memberId) {
  let states = b.roles.filter((n) => b.assignees[n] === memberId).map((t) => roleStatus(b, t));
  return states.length && states.every((e) => e === 'done')
    ? 'done'
    : states.some((e) => e !== 'waiting')
      ? 'working'
      : 'waiting';
}

export function setMemberWorkStatus(state, t, memberId, next) {
  let b = state.briefs.find((e) => e.id === t);
  if (
    !b ||
    b.frozen ||
    b.stage !== 'active' ||
    !b.roles.some((e) => b.assignees[e] === memberId) ||
    memberStatus(b, memberId) === next
  )
    return state;
  if (pendingBriefAssignment(b, memberId)) throw Error('יש לאשר את קבלת הבריף לפני תחילת העבודה.');
  if (!['waiting', 'working', 'done'].includes(next)) throw Error('סטטוס לא מוכר.');
  requirePermission(state, memberUser(memberId), next === 'working' ? 'start' : 'finish');
  let roleWork = Object.fromEntries(
      b.roles.map((e) => [e, b.assignees[e] === memberId ? next : roleStatus(b, e)]),
    ),
    work =
      b.roles.some((e) => b.assignees[e]) &&
      b.roles.filter((e) => b.assignees[e]).every((e) => roleWork[e] === 'done')
        ? 'done'
        : Object.values(roleWork).some((e) => e !== 'waiting')
          ? 'working'
          : 'waiting';
  return recordMemberStatus(
    {
      ...state,
      briefs: state.briefs.map((s) =>
        s.id === t
          ? {
              ...s,
              roleWork: roleWork,
              work: work,
              memberSummaries: (s.memberSummaries || []).map((e) =>
                next === 'working' &&
                e.memberId === memberId &&
                e.round === b.round &&
                s.assignees[e.role] === memberId
                  ? {
                      ...e,
                      needsReview: true,
                    }
                  : e,
              ),
              messages:
                next === 'working'
                  ? s.messages.map((m) =>
                      m.noticeContext?.type === 'studio-correction' &&
                      m.recipient === memberUser(memberId) &&
                      m.round === b.round
                        ? {
                            ...m,
                            resolved: true,
                          }
                        : !m.system &&
                            m.summaryStatus === 'pending' &&
                            !m.summaryRef?.approval &&
                            m.summaryRef?.memberId === memberId &&
                            m.summaryRef.round === b.round
                          ? {
                              ...m,
                              summaryStatus: 'fixing',
                              resolved: true,
                            }
                          : m,
                    )
                  : s.messages,
              history: [
                ...s.history,
                log(
                  ((e) =>
                    `${e} ${helper_65(e, 'עדכן', 'עדכנה')} סטטוס: ${next === 'done' ? 'הסתיים' : WORK[next]}`)(
                    state.members.find((m) => m.id === memberId)?.name ?? memberId,
                  ),
                ),
              ],
            }
          : s,
      ),
    },
    t,
    memberId,
    next,
  );
}

export const CONTENT_LABELS = {
  briefNumber: 'מספר הבריף',
  client: 'לקוח',
  title: 'שם הבריף',
  background: 'רקע',
  task: 'המשימה עכשיו',
  deliverables: 'תוצרים נדרשים',
  materials: 'חומרים וקישורים',
  deadline: 'מועד הגשה',
  department: 'סוג הבריף',
  roles: 'תפקידים נדרשים',
  roleTasks: 'הנחיות לצוות',
  approvers: 'גורמים מאשרים',
  informed: 'תפקידים לידיעה',
  customValues: 'שדות נוספים',
};

export function briefContent(b) {
  let {
    client,
    title: n,
    background,
    task,
    deliverables,
    materials,
    deadline,
    department,
    roles,
    roleTasks,
    approvers = [],
    informed = [],
    customValues = {},
  } = normalizeRoles(b);
  return {
    briefNumber: displayBriefNumber(b),
    client: client,
    title: n,
    background: background,
    task: task,
    deliverables: deliverables,
    materials: materials,
    deadline: deadline,
    department: department,
    roles: roles,
    roleTasks: roleTasks,
    approvers: approvers,
    informed: informed,
    customValues: customValues,
  };
}

export function revisionDraft(b) {
  return normalizeRoles({
    ...b,
    ...b.revision?.content,
    feedback: b.revision?.feedback || '',
  });
}

export function resolveRevisionNotice(b) {
  return {
    ...b,
    messages: b.messages.map((m) =>
      m.id === b.revision?.notificationId
        ? {
            ...m,
            resolved: true,
          }
        : m,
    ),
  };
}

export function saveBriefRevision(e, draft, submit, actor = briefAccount(draft)) {
  if (
    (requirePermission(e, actor, 'edit'),
    submit && requirePermission(e, actor, 'submit'),
    !canManageBrief(draft, actor))
  )
    throw Error('אין הרשאה לעריכת הבריף');
  let b = e.briefs.find((e) => e.id === draft.id);
  if (!b || b.stage !== 'active') throw Error('ניתן לעדכן רק בריף פעיל.');
  (validateClient(draft, b), submit && validateCustomFields(draft));
  let content = briefContent(draft);
  if (content.department !== b.department) throw Error('עדכון בריף פעיל נשאר במחלקה שאליה שובץ.');
  if (
    submit &&
    (!content.client.trim() ||
      !content.title.trim() ||
      !content.deliverables.trim() ||
      !content.deadline ||
      !content.roles.length)
  )
    throw Error('יש להשלים את שדות החובה והתפקידים.');
  if (
    submit &&
    content.department === 'combined' &&
    ROLE_GROUPS.some((g) => !g.roles.some((e) => content.roles.includes(e)))
  )
    throw Error('יש לבחור תפקיד בכל מחלקה.');
  if (submit && JSON.stringify(content) === JSON.stringify(briefContent(b)))
    throw Error('לא בוצעו שינויים בבריף.');
  submit &&
    (e = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === b.id
          ? {
              ...e,
              messages: e.messages.map((m) =>
                m.kind === 'revision-return' || m.text.startsWith('העדכון הוחזר להשלמות:')
                  ? {
                      ...m,
                      resolved: true,
                    }
                  : m,
              ),
            }
          : e,
      ),
    });
  let request = briefCompletionRequest(b),
    revision = {
      approvalRequired: submit || revisionNeedsApproval(b),
      completionRequest: request
        ? {
            ...request,
            ...(submit
              ? {
                  resubmittedAt: new Date().toISOString(),
                }
              : {}),
          }
        : void 0,
      content: content,
      status: submit ? 'pending' : 'draft',
      feedback: submit ? '' : b.revision?.feedback || '',
      submittedAt: new Date().toISOString(),
    },
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === b.id
          ? {
              ...resolveRevisionNotice(e),
              revision: revision,
              history: [
                ...e.history,
                log(
                  USERS[actor].full +
                    (submit ? ' שלחה עדכון לבריף הפעיל לאישור טראפיק' : ' שמרה טיוטת עדכון'),
                ),
              ],
            }
          : e,
      ),
    };
  return (
    submit &&
      ((next = sendSystemMessage(
        next,
        b.id,
        actor,
        'traffic',
        b.frozen
          ? 'נשלחו תיקונים לבריף המוקפא לבדיקת הטראפיק.'
          : 'נשלח עדכון לבריף הפעיל לאישור הטראפיק לפני העברתו לצוותים.',
      )),
      (next = sendInfoNotice(
        next,
        b.id,
        actor,
        [briefTraffic(b)],
        USERS[actor].full + ' עדכנה את הבריף. העדכון ממתין לאישורך.',
        {
          type: 'revision',
          submittedAt: revision.submittedAt,
        },
      )),
      b.frozen &&
        ((next = appendMessage(
          next,
          b.id,
          actor,
          briefTraffic(b),
          USERS[actor].full +
            ' ' +
            helper_65(USERS[actor].full, 'עדכן', 'עדכנה') +
            ' את הבריף המוקפא. העדכון ממתין לאישורך, והאישור יבטל גם את ההקפאה.',
        )),
        (next = {
          ...next,
          briefs: next.briefs.map((e) =>
            e.id === b.id && e.revision
              ? {
                  ...e,
                  revision: {
                    ...e.revision,
                    notificationId: e.messages.at(-1).id,
                  },
                }
              : e,
          ),
        }))),
    next
  );
}

export function approveBriefRevision(e, t, assign, actor) {
  ((actor = requireTraffic(e, t, actor)), requirePermission(e, actor, 'approve'));
  let b = e.briefs.find((e) => e.id === t);
  if (!b || b.stage !== 'active' || b.revision?.status !== 'pending') throw Error('אין עדכון שממתין לאישור.');
  if (b.frozen) throw Error('יש להסיר את ההקפאה לפני אישור העדכון.');
  let a = b.revision.content;
  if (
    (validateDepartmentAssignment(
      {
        ...b,
        ...a,
      },
      assign,
    ),
    a.roles.some(
      (t) =>
        !!assign[t] &&
        !e.members.some((m) => m.id === assign[t] && m.role === first(t) && userActive(memberUser(m.id))),
    ))
  )
    throw Error('יש לשבץ בעל תפקיד מתאים לתפקיד.');
  let apply = (old, content) => {
      let a = Object.fromEntries(content.roles.filter((e) => !!assign[e]).map((e) => [e, assign[e]])),
        roleWork = Object.fromEntries(
          content.roles.map((e) => [
            e,
            old.assignees[e] === assign[e] && roleStatus(old, e) !== 'done' ? roleStatus(old, e) : 'waiting',
          ]),
        );
      return routeDraft(
        normalizeRoles({
          ...resolveRevisionNotice(old),
          ...content,
          memberSummaries: [],
          ...(() => {
            let r = approvalAssignments(
              e,
              {
                ...old,
                ...content,
              },
              assign,
            );
            return {
              approverAssignments: r,
              roleApproverAssignments: helper_34(
                e,
                {
                  ...old,
                  ...content,
                },
                assign,
                r,
              ),
            };
          })(),
          informedAssignments: informedAssignmentsFrom(
            e,
            normalizeRoles({
              ...old,
              ...content,
            }),
            assign,
          ),
          assignees: a,
          roleWork: roleWork,
          work: Object.values(roleWork).some((v) => v === 'working') ? 'working' : 'waiting',
          revision: void 0,
          approvals: void 0,
          updated: true,
          updateSeen: [],
          approvedUpdate: {
            approvedAt: new Date().toISOString(),
            changes: contentChanges(old, content),
          },
          frozen: false,
          freezeReason: '',
          history: [
            ...old.history,
            log(USERS[actor].full + ' אישרה את העדכון והעבירה את הבריף המעודכן לצוות'),
          ],
        }),
        old,
      );
    },
    ids = [t, ...(b.splitIds || [])],
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? apply(e, a)
          : b.splitIds?.includes(e.id)
            ? apply(e, {
                ...briefContent(
                  normalizeRoles({
                    ...e,
                    ...a,
                    department: e.department,
                    title: a.title + ' · ' + DEPTS[e.department],
                  }),
                ),
                task: '',
              })
            : e,
      ),
    };
  for (let bid of ids) {
    let target = next.briefs.find((e) => e.id === bid),
      old = e.briefs.find((e) => e.id === bid);
    ((next = sendWorkNotice(
      next,
      bid,
      target.assignees.ארט === 'yaniv' && !target.splitIds?.length ? 'art' : 'all',
      'הבריף עודכן באישור הטראפיק. יש לעיין בפרטים המעודכנים לפני המשך העבודה.',
      actor,
    )),
      (next = acknowledgeBriefAssignment(
        next,
        bid,
        actor,
        [...new Set(Object.values(target.assignees))].filter(
          (memberId) => !Object.values(old.assignees).includes(memberId),
        ),
      )),
      (next = notifyBriefAssignment(
        next,
        bid,
        actor,
        Object.values(target.informedAssignments || {}).filter(
          (memberId) => !Object.values(old.informedAssignments || {}).includes(memberId),
        ),
      )));
  }
  return next;
}

export function returnBriefRevision(e, t, note, actor) {
  if (((actor = requireTraffic(e, t, actor)), requirePermission(e, actor, 'return'), !note.trim()))
    throw Error('יש לפרט אילו השלמות נדרשות.');
  let b = e.briefs.find((e) => e.id === t);
  if (!b || b.stage !== 'active' || b.revision?.status !== 'pending') throw Error('אין עדכון שממתין לאישור.');
  if (b.frozen) throw Error('יש להסיר את ההקפאה לפני החזרת העדכון.');
  return sendReturnNotice(
    {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...resolveRevisionNotice(e),
              revision: {
                ...b.revision,
                status: 'returned',
                approvalRequired: true,
                completionRequest: {
                  text: note.trim(),
                  requestedBy: actor,
                  requestedAt: new Date().toISOString(),
                },
                feedback: note.trim(),
              },
              history: [...e.history, log(USERS[actor].full + ' החזירה את העדכון להשלמות: ' + note.trim())],
            }
          : e,
      ),
    },
    t,
    actor,
    'העדכון הוחזר להשלמות: ' + note.trim(),
    'revision-return',
  );
}

export function freezeFormValues(note = '') {
  let index = note.indexOf('\nמה נדרש: ');
  return {
    reason: (index < 0 ? note : note.slice(0, index)).replace(/^סיבת ההקפאה: /, ''),
    required: index < 0 ? '' : note.slice(index + 10),
  };
}

export function setBriefFrozen(e, t, frozen, note = '', actor) {
  ((actor = requireTraffic(e, t, actor)), requirePermission(e, actor, 'freeze'));
  let b = e.briefs.find((e) => e.id === t);
  if (!b || (b.frozen === frozen && (!frozen || b.freezeReason === note.trim()))) return e;
  if (frozen && !note.trim()) throw Error('יש לציין סיבה להקפאת הבריף.');
  let ids = [t, ...(b.splitIds || [])],
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        ids.includes(e.id)
          ? {
              ...e,
              frozen: frozen,
              freezeReason: frozen ? note.trim() : '',
              history: [
                ...e.history,
                log(
                  frozen
                    ? USERS[actor].full +
                        (b.frozen ? ' עדכנה את הנחיות ההקפאה: ' : ' הקפיאה את הבריף: ') +
                        note.trim()
                    : USERS[actor].full + ' הסירה את ההקפאה',
                ),
              ],
            }
          : e,
      ),
    };
  for (let bid of ids) {
    let target = next.briefs.find((t) => t.id === bid);
    ((next = sendWorkNotice(
      next,
      bid,
      target.assignees.ארט === 'yaniv' && !target.splitIds?.length ? 'art' : 'all',
      frozen
        ? 'הבריף מוקפא. יש לעצור פעולות בבריף עד להודעה חדשה. הפרטים באייקון ההקפאה בשורת הבריף.'
        : 'ההקפאה הוסרה. הבריף חזר לסטטוס הקודם.',
      actor,
    )),
      (next = sendInfoNotice(
        next,
        bid,
        actor,
        [briefAccount(target), ...Object.values(target.assignees).map(memberUser)],
        frozen
          ? 'הבריף הוקפא על ידי ' + USERS[actor].full + '.'
          : 'ההקפאה הוסרה על ידי ' + USERS[actor].full + '.',
        {
          type: 'freeze',
          frozen: frozen,
        },
      )));
  }
  return (
    (next = sendSystemMessage(
      next,
      t,
      actor,
      'account',
      frozen ? 'בריף מוקפא - ' + note.trim() : 'ההקפאה הוסרה באישור הטראפיק. הבריף חזר לסטטוס הקודם.',
    )),
    next
  );
}

export function helper_36(e = '') {
  let t = freezeFormValues(e);
  return [t.reason.trim(), t.required.trim()].filter(Boolean).join('\n');
}

export function freezeFn_2(e, t, n, r) {
  ((r = requireTraffic(e, t, r)), requirePermission(e, r, 'freeze'));
  let i = e.briefs.find((e) => e.id === t);
  if (!i || !i.frozen) throw Error('הבריף אינו מוקפא.');
  let a = n.trim();
  if (!a) throw Error('יש לציין סיבה להקפאת הבריף.');
  if (helper_36(i.freezeReason) === a) return e;
  let o = [t, ...(i.splitIds || [])];
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      o.includes(e.id)
        ? {
            ...e,
            freezeReason: a,
            history: [...e.history, log(USERS[r].full + ' עדכנה את סיבת ההקפאה: ' + a)],
          }
        : e,
    ),
  };
}

export function sendWorkNotice(
  e,
  t,
  recipient,
  text,
  actor = briefTraffic(e.briefs.find((b) => b.id === t)),
) {
  let next = sendSystemMessage(
    {
      ...e,
      briefs: e.briefs.map((b) =>
        b.id === t
          ? {
              ...b,
              messages: b.messages.map((m) =>
                m.kind === 'work-notice' ||
                (isTraffic(m.author) &&
                  ['הבריף מוקפא.', 'הבריף עודכן באישור', 'ההקפאה הוסרה.'].some((t) => m.text.startsWith(t)))
                  ? {
                      ...m,
                      resolved: true,
                    }
                  : m,
              ),
            }
          : b,
      ),
    },
    t,
    actor,
    recipient,
    text,
  );
  return {
    ...next,
    briefs: next.briefs.map((b) =>
      b.id === t
        ? {
            ...b,
            messages: b.messages.map((m, n) =>
              n === b.messages.length - 1
                ? {
                    ...m,
                    kind: 'work-notice',
                  }
                : m,
            ),
          }
        : b,
    ),
  };
}

export function backfillStatusChat(e) {
  if (e.statusChatBackfilled) return e;
  let result = e;
  for (let b of e.briefs)
    if (!(!['active', 'completed', 'closed'].includes(b.stage) || b.splitIds?.length))
      for (let memberId of new Set(b.roles.map((e) => b.assignees[e]).filter(Boolean))) {
        let status = memberStatus(b, memberId);
        if (
          status === 'waiting' ||
          b.messages.some((m) => m.kind === 'member-status' && m.memberId === memberId && m.round === b.round)
        )
          continue;
        let person = e.members.find((m) => m.id === memberId);
        if (!person) continue;
        let o = (work) => {
          let summary = currentMemberSummaries(b).find((e) => e.memberId === memberId),
            time =
              b.history
                .filter(
                  (h) =>
                    h.text.includes(person.name) && h.text.includes(work === 'working' ? 'בעבודה' : 'סיימתי'),
                )
                .at(-1)?.time ||
              (work === 'done' ? summary?.savedAt || b.completion?.finishedAt : void 0) ||
              b.history.at(-1)?.time ||
              b.messages.at(-1)?.time ||
              new Date().toISOString();
          ((result = recordMemberStatus(result, b.id, memberId, work)),
            (result = {
              ...result,
              briefs: result.briefs.map((t) =>
                t.id === b.id
                  ? {
                      ...t,
                      messages: t.messages.map((m, a) =>
                        a === t.messages.length - 1
                          ? {
                              ...m,
                              id: 'demo-status-' + b.id + '-' + b.round + '-' + memberId + '-' + work,
                              time: time,
                            }
                          : m,
                      ),
                    }
                  : t,
              ),
            }));
        };
        (o('working'), status === 'done' && o('done'));
      }
  return {
    ...result,
    statusChatBackfilled: true,
  };
}

export function recordMemberStatus(e, t, memberId, status, updateSummary = false) {
  let person = e.members.find((m) => m.id === memberId);
  return person
    ? {
        ...e,
        briefs: e.briefs.map((b) => {
          if (b.id !== t) return b;
          let details = currentMemberSummaries(b).filter((e) => e.memberId === memberId),
            s = details
              .map(
                (e) =>
                  'מה בוצע: ' +
                  e.performed +
                  '\nמה נשלח ולמי: ' +
                  e.sent +
                  (e.links ? '\nקישורים לחומרים: ' + e.links : ''),
              )
              .join('\n\n'),
            resumed =
              b.messages.some(
                (m) =>
                  m.kind === 'member-status' &&
                  m.memberId === memberId &&
                  m.round === b.round &&
                  m.workStatus === 'done',
              ) || details.length > 0,
            text =
              status === 'working'
                ? resumed
                  ? 'ממשיך עבודה'
                  : 'התחלתי עבודה'
                : status === 'waiting'
                  ? 'החזרתי את המשימה להמתנה'
                  : 'סיימתי עבודה' + (s ? '\n' + s : '\nסיכום הביצוע טרם מולא.'),
            u = b.messages.findLast(
              (m) => m.kind === 'member-status' && m.memberId === memberId && m.round === b.round,
            );
          if (updateSummary && u?.workStatus === 'done')
            return {
              ...b,
              messages: b.messages.map((m) =>
                m.id === u.id
                  ? {
                      ...m,
                      text: text,
                    }
                  : m,
              ),
            };
          let event = {
            id: messageId(),
            author: memberUser(memberId),
            memberId: memberId,
            memberName: person.name,
            memberRole: person.role,
            kind: 'member-status',
            system: true,
            infoRecipients: [...new Set([briefTraffic(b), briefAccount(b)])],
            round: b.round,
            workStatus: status,
            recipient: 'all',
            text: text,
            time: new Date().toISOString(),
            resolved: true,
          };
          return {
            ...b,
            messages: [...b.messages, event],
          };
        }),
      }
    : e;
}

export function currentMemberSummaries(b) {
  return (b.memberSummaries || []).filter(
    (t) =>
      t.round === b.round &&
      b.roles.includes(t.role) &&
      b.assignees[t.role] === t.memberId &&
      roleStatus(b, t.role) === 'done' &&
      !t.needsReview &&
      (!t.approval || t.approval.status === 'approved'),
  );
}

export function summaryNeedsConfirmation(b, role) {
  return (b.memberSummaries || []).some(
    (n) => n.round === b.round && n.role === role && b.assignees[role] === n.memberId && !!n.needsReview,
  );
}

export function memberSummaryAction(b, role) {
  let summary = (b.memberSummaries || []).find(
    (n) => n.round === b.round && n.role === role && n.memberId === b.assignees[role],
  );
  return summary
    ? summary.needsReview
      ? {
          mode: 'edit',
          label: 'אישור או עדכון הסיכום',
        }
      : {
          mode: 'view',
          label: 'צפיה בסיכום ביצוע',
        }
    : {
        mode: 'create',
        label: 'סיכום ביצוע',
      };
}

export function teamCompletionFields(b, members) {
  let summaries = currentMemberSummaries(b),
    section = (key) =>
      b.roles
        .map((role) => {
          let a = summaries.find((e) => e.role === role),
            name = members.find((m) => m.id === b.assignees[role])?.name || 'טרם שובץ';
          return role + ' · ' + name + ':\n' + (a?.[key] || 'טרם הוגש סיכום ביצוע');
        })
        .join('\n\n');
  return {
    performed: section('performed'),
    sent: section('sent'),
    links: summaries
      .filter((e) => e.links)
      .map((e) => e.role + ' · ' + e.name + '\n' + e.links)
      .join('\n\n'),
  };
}

export const helper_37 = (e) => e.round + (e.quick ? e.quick / 100 : 0);

export const helper_38 = (e) =>
  (e.completionHistory || []).filter((t) => t.round === e.round && t.quick).length + 1;

export const helper_39 = (e) => !!e.quickFix && e.request === 'קופה מהירה';

export const helper_40 = (e) => e.roundKind === 'fix' && e.request === 'תיקוני סבב' && !!e.quickBase;

export const helper_41 = (e) => helper_39(e) || helper_40(e);

export function roundCompletions(b) {
  let rounds = new Map();
  for (let n of b.completionHistory || []) rounds.set(helper_37(n), n);
  return (
    b.completion && rounds.set(helper_37(b.completion), b.completion),
    [...rounds.values()].sort((e, t) => helper_37(e) - helper_37(t))
  );
}

export function completionRecipient(b, t) {
  if (t.recipientName) return t.recipientName;
  let mentioned = ACCOUNTS.filter((e) => (t.sent + ' ' + t.notes).includes(USERS[e].full));
  if (mentioned.length) return mentioned.map((e) => USERS[e].full).join(' · ');
  let account = briefAccount(b);
  for (let event of [...b.history].sort((e, t) => Date.parse(t.time) - Date.parse(e.time))) {
    if (Date.parse(event.time) <= Date.parse(t.finishedAt)) continue;
    let former = ACCOUNTS.find((e) => event.text.includes('מניהולה של ' + USERS[e].full + ' לניהולה של '));
    former && (account = former);
  }
  return USERS[account].full;
}

export function completionText(e) {
  return (
    'סיכום סבב ' +
    e.round +
    '\nהצוותים שעבדו: ' +
    e.team +
    '\nמה בוצע: ' +
    e.performed +
    '\nמה נשלח ולמי: ' +
    (e.recipientName ? e.recipientName + ' · ' : '') +
    e.sent +
    (e.links ? '\nחומרים וקישורים: ' + e.links : '') +
    (e.notes ? '\nהערות: ' + e.notes : '')
  );
}

export function helper_42(e) {
  return {
    background: e.background,
    clientFeedback: e.clientFeedback,
    deliverables: e.deliverables,
    materials: e.materials,
    partMaterials: e.partMaterials
      ? {
          ...e.partMaterials,
        }
      : void 0,
    deadline: e.deadline,
    figmaLink: draftFn_2(e),
    roles: [...e.roles],
    roleLabels: e.roleLabels
      ? {
          ...e.roleLabels,
        }
      : void 0,
    directions: e.directions,
    rowDept: rowMeta(e).dept,
    actions: e.actions?.length ? [...e.actions] : [rowMeta(e).action],
  };
}

export function finishBrief(e, t, fields, confirmed, actor) {
  ((actor = requireTraffic(e, t, actor)), requirePermission(e, actor, 'complete'));
  let b = e.briefs.find((e) => e.id === t);
  if (!b || b.stage !== 'active' || b.splitIds?.length) throw Error('יש לסיים את הביצוע בבריף העבודה הפעיל.');
  if (b.frozen) throw Error('יש להסיר את ההקפאה לפני סיום הביצוע.');
  if (b.studioReview && b.studioReview.status !== 'approved')
    throw Error('יש לקבל את אישור הארט לביצוע לפני העברה לניהול הלקוח.');
  if (!b.studioReview && approvalsPending(b).length && approvalRoles(b).some((e) => b.approvals?.[e]))
    throw Error('יש לקבל את אישור כל הגורמים המאשרים לפני המסירה לניהול הלקוח.');
  if (b.revision) throw Error('יש להשלים את הטיפול בעדכון הבריף לפני סיום הביצוע.');
  let summaries = currentMemberSummaries(b);
  if (!confirmed || !summaries.length) throw Error('נדרש סיכום ביצוע של בעל תפקיד ואישור הטראפיק לסיום.');
  let aggregate = teamCompletionFields(b, e.members),
    completion = fields.folderLink?.trim() || void 0,
    l = {
      authorId: actor,
      recipientName: USERS[briefAccount(b)].full,
      ...aggregate,
      snapshot: helper_42(b),
      ...(completion
        ? {
            folderLink: completion,
          }
        : {}),
      notes: fields.notes.trim(),
      memberSummaries: structuredClone(summaries),
      roleTasks: {
        ...b.roleTasks,
      },
      assignees: {
        ...b.assignees,
      },
      trafficFocus: b.trafficFocus
        ? {
            ...b.trafficFocus,
          }
        : void 0,
      mergedTasks: b.mergedTasks ? structuredClone(b.mergedTasks) : void 0,
      request: b.request,
      round: b.round,
      ...(helper_41(b)
        ? {
            quick: helper_38(b),
          }
        : {}),
      team: b.roles
        .map((t) => t + ' ' + (e.members.find((m) => m.id === b.assignees[t])?.name || 'לא שובץ'))
        .join(' · '),
      finishedAt: new Date().toISOString(),
    },
    u = {
      ...e,
      briefs: e.briefs
        .map((e) =>
          e.id === t
            ? {
                ...e,
                stage: 'completed',
                work: 'done',
                roleWork: Object.fromEntries(e.roles.map((e) => [e, 'done'])),
                ...(completion
                  ? {
                      folderLink: completion,
                    }
                  : {}),
                completion: l,
                completionHistory: [...(e.completionHistory || []), l],
                updated: false,
                history: [
                  ...e.history,
                  log(USERS[actor].full + ' סיימה את הביצוע והעבירה סיכום לניהול הלקוח'),
                ],
              }
            : e,
        )
        .map((e) => (e.id === t ? completedFn(e, void 0, actor) : e)),
    };
  return (
    (u.briefs = u.briefs.map((e) => (e.id === t ? helper_84(e) : e))),
    sendInfoNotice(
      u,
      t,
      actor,
      [briefAccount(b)],
      'הביצוע הסתיים והבריף הועבר ל' + USERS[briefAccount(b)].full,
    )
  );
}

export function updateCompletionNotes(e, t, notes, actor) {
  requirePermission(e, actor, 'complete');
  let b = e.briefs.find((e) => e.id === t);
  if (!b || !canHandleTraffic(b, actor) || !b.completion || !['completed', 'closed'].includes(b.stage))
    throw Error('רק הטראפיק יכולה לעדכן את ההערות בסיכום ביצוע שהושלם.');
  let a = notes.trim();
  if (a === b.completion.notes) return e;
  let completion = {
    ...b.completion,
    notes: a,
  };
  return sendInfoNotice(
    sendSystemMessage(
      {
        ...e,
        briefs: e.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                completion: completion,
                completionHistory: e.completionHistory?.map((e) =>
                  e.round === completion.round && e.finishedAt === completion.finishedAt
                    ? {
                        ...e,
                        notes: a,
                      }
                    : e,
                ),
                history: [
                  ...e.history,
                  log(USERS[actor].full + ' עדכנה הערות להמשך טיפול בסיכום סבב ' + completion.round),
                ],
              }
            : e,
        ),
      },
      t,
      actor,
      briefAccount(b),
      'עודכנו הערות הטראפיק בסיכום הביצוע, סבב ' + completion.round + ':\n' + (a || 'ההערות הוסרו.'),
    ),
    t,
    actor,
    [briefAccount(b)],
    'הערות הטראפיק בסיכום הביצוע עודכנו.',
  );
}

export function closeBrief(e, t, actor = briefAccount(e.briefs.find((b) => b.id === t))) {
  if ((requirePermission(e, actor, 'close'), !e.briefs.some((b) => b.id === t && canManageBrief(b, actor))))
    throw Error('רק ניהול הלקוח האחראי או מנהלת הלקוחות יכולה לסגור בריף.');
  let r = e.briefs.find((e) => e.id === t);
  if (!r || r.stage !== 'completed') throw Error('אפשר לסגור בריף רק לאחר סיכום הביצוע על ידי הטראפיק.');
  if (r.frozen) throw Error('יש להסיר את ההקפאה לפני סגירת הבריף.');
  let i = {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            stage: 'closed',
            messages: e.messages.map((m) =>
              m.kind === 'work-notice'
                ? {
                    ...m,
                    resolved: true,
                  }
                : m,
            ),
            history: [...e.history, log(USERS[actor].name + ' סגרה את הבריף לאחר אישור הלקוח')],
          }
        : e,
    ),
  };
  return (
    (i.briefs = i.briefs.map((e) => (e.id === t ? helper_84(e) : e))),
    sendInfoNotice(
      sendSystemMessage(i, t, actor, 'traffic', 'הבריף נסגר סופית לאחר אישור הלקוח ונשמר בארכיון.'),
      t,
      actor,
      [briefTraffic(r)],
      'ניהול הלקוח סגר את הבריף לאחר אישור הלקוח.',
    )
  );
}

export function helper_43(e) {
  let t = new Date(e);
  return !e || isNaN(t.getTime())
    ? 'לא נקבע'
    : ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][t.getDay()] +
        ' · ' +
        t.getDate() +
        '.' +
        (t.getMonth() + 1) +
        ' · ' +
        String(t.getHours()).padStart(2, '0') +
        ':' +
        String(t.getMinutes()).padStart(2, '0');
}

export function contentChanges(b, t) {
  let old = briefContent(b),
    display = (key, v) =>
      key === 'customValues'
        ? customFieldText(v)
        : key === 'deadline'
          ? helper_43(String(v))
          : key === 'department'
            ? DEPTS[v]
            : Array.isArray(v)
              ? v.join(' · ')
              : typeof v == 'object'
                ? Object.entries(v)
                    .map(([e, t]) => e + ': ' + t)
                    .join('\n')
                : String(v || 'לא הוזן');
  return Object.keys(CONTENT_LABELS)
    .sort((e, t) => Number(t === 'deadline') - Number(e === 'deadline'))
    .filter(
      (e) =>
        JSON.stringify(e === 'informed' ? old[e] || [] : old[e]) !==
        JSON.stringify(e === 'informed' ? t[e] || [] : t[e]),
    )
    .map((e) => ({
      label: CONTENT_LABELS[e],
      before: display(e, old[e]),
      after: display(e, t[e]),
    }));
}

export function acknowledgeUpdate(e, t, memberId) {
  let b = e.briefs.find((e) => e.id === t);
  if (!b || !b.updated || b.updateSeen?.includes(memberId) || !Object.values(b.assignees).includes(memberId))
    return e;
  let name = e.members.find((m) => m.id === memberId)?.name || memberId,
    a = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              updateSeen: [...(e.updateSeen || []), memberId],
              messages: e.messages.map((m) =>
                m.kind === 'work-notice' && m.recipient === 'art' && memberId === 'yaniv' && !e.frozen
                  ? {
                      ...m,
                      resolved: true,
                    }
                  : m,
              ),
              history: [
                ...e.history,
                log(
                  name +
                    ' ' +
                    helper_65(name, 'אישר', 'אישרה') +
                    ' שקרא' +
                    (isFemaleName(name) ? 'ה' : '') +
                    ' את עדכון הבריף',
                ),
              ],
            }
          : e,
      ),
    },
    o = isFemaleName(name);
  return sendInfoNotice(
    sendSystemMessage(
      a,
      t,
      memberUser(memberId),
      'all',
      name +
        (o
          ? ' קראה את עדכון הבריף ואישרה שהבינה את השינויים.'
          : ' קרא את עדכון הבריף ואישר שהבין את השינויים.'),
    ),
    t,
    memberUser(memberId),
    [briefTraffic(b)],
    name + (o ? ' אישרה שקראה את עדכון הבריף.' : ' אישר שקרא את עדכון הבריף.'),
  );
}

export const value_23 = {
  'קמפיין חטיפים חדשים': 'קמפיין יוגורט חלבון חדש',
  'קמפיין קפה קר לדרך': 'קמפיין משקה יוגורט לדרך',
  'הפסקת קפה קרה בדרך לעבודה': 'משקה יוגורט כארוחת בוקר בדרך לעבודה',
  'מודעות למארזי שוקולד לחג': 'מודעות למארזי קינוחים לחג',
  'להציע כיוון למארזי שוקולד לחג.': 'להציע כיוון למארזי קינוחים לחג.',
  'שילוט למקררי משקאות': 'שילוט למקררי מוצרי חלב',
  'השקת סדרת חטיפים · קמפיין קיץ': 'השקת סדרת קינוחים · קמפיין קיץ',
  'שילוט לסדרת משקאות עונתית': 'שילוט לסדרת יוגורטים עונתית',
  'מארזי קפה לעונת הסתיו': 'מארזי יוגורט לעונת הסתיו',
};

export function renameDemoClient(e) {
  return e.briefs.some((e) => e.client === 'שטראוס')
    ? {
        ...e,
        briefs: e.briefs.map((b) => {
          if (b.client !== 'שטראוס') return b;
          let text = JSON.stringify(b).replace(/שטראוס/g, 'דנונה');
          for (let [e, n] of Object.entries(value_23)) text = text.split(e).join(n);
          return JSON.parse(text);
        }),
      }
    : e;
}

export function helper_44(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      let t = JSON.stringify(e);
      return /Crown Bingo|קראון בינגו/.test(t)
        ? JSON.parse(t.replace(/Crown Bingo|קראון בינגו/g, 'דנונה'))
        : e;
    }),
  };
}

export function tapuSummerFn(e) {
  let t = [
    {
      key: 'tapu-summer',
      client: "תפוצ'יפס",
      title: 'קמפיין טעמי קיץ',
      days: 1,
      hour: '16:00',
      stage: 'active',
      work: 'working',
      task: 'לפתח שני כיווני קריאייטיב לסדרת טעמי הקיץ, עם דגש על רגעי נשנוש עם חברים.',
      deliverables: 'שתי סקיצות לפוסט וסטורי ושלוש חלופות כותרת.',
    },
    {
      key: 'tapu-pack',
      client: "תפוצ'יפס",
      title: 'התאמות אריזה למבצע',
      days: 3,
      hour: '12:00',
      studio: true,
      stage: 'active',
      work: 'waiting',
      task: 'להתאים את עיצוב האריזה המאושר לשלושה גדלים ולהוסיף את מדבקת המבצע.',
      deliverables: 'שלושה קובצי אריזה סגורים לדפוס.',
    },
    {
      key: 'tapu-stand',
      client: "תפוצ'יפס",
      title: 'עמדת תצוגה לסופרמרקטים',
      days: 6,
      hour: '14:00',
      stage: 'pending',
      work: 'waiting',
      task: 'להציע עמדת תצוגה לסדרה החדשה, עם מסר אחד ברור ומקום למחיר.',
      deliverables: 'הדמיה של העמדה ומאסטר לשילוט.',
    },
    {
      key: 'milky-back',
      client: 'מילקי',
      title: 'קמפיין חזרה ללימודים',
      days: 0,
      hour: '18:00',
      stage: 'active',
      work: 'working',
      task: 'לפתח כיוון קריאייטיבי לחזרה ללימודים, שמציג את מילקי כפינוק אחרי יום ארוך.',
      deliverables: 'מודעה דיגיטלית, פוסט וסטורי.',
    },
    {
      key: 'milky-new',
      client: 'מילקי',
      title: 'השקת טעם חדש',
      days: 4,
      hour: '16:00',
      stage: 'active',
      work: 'waiting',
      task: 'להציע שפה להשקת הטעם החדש, כולל כותרות וקונספט צילום.',
      deliverables: 'שתי חלופות קונספט ושלוש כותרות.',
    },
    {
      key: 'milky-banners',
      client: 'מילקי',
      title: 'באנרים לאתר הקמעונאות',
      days: 2,
      hour: '12:00',
      studio: true,
      stage: 'active',
      work: 'working',
      task: 'להתאים את המאסטר המאושר לארבעה גדלי באנרים לאתר.',
      deliverables: 'ארבעה באנרים וקובצי מקור.',
    },
    {
      key: 'ora-launch',
      client: 'ORA',
      title: 'השקת קולקציית סתיו',
      days: 2,
      hour: '18:00',
      stage: 'active',
      work: 'waiting',
      task: 'לבנות מהלך השקה לקולקציית הסתיו, בשפה נקייה ואלגנטית.',
      deliverables: 'מודעת השקה, פוסט וסטורי.',
    },
    {
      key: 'ora-lookbook',
      client: 'ORA',
      title: 'לוקבוק דיגיטלי',
      days: 5,
      hour: '14:00',
      studio: true,
      stage: 'active',
      work: 'waiting',
      task: 'לעמד לוקבוק דיגיטלי בן שמונה עמודים לפי הצילומים שאושרו.',
      deliverables: 'קובץ PDF וקובץ מקור.',
    },
    {
      key: 'ora-mailing',
      client: 'ORA',
      title: 'דיוור לחברות המועדון',
      days: 7,
      hour: '12:00',
      stage: 'pending',
      work: 'waiting',
      task: 'להכין דיוור לחברות המועדון עם הטבת השקה ותמונות מהקולקציה.',
      deliverables: 'עיצוב דיוור למחשב ולמובייל.',
    },
    {
      key: 'paybox-groups',
      client: 'PayBox',
      title: 'קמפיין קבוצות תשלום',
      days: 1,
      hour: '12:00',
      stage: 'active',
      work: 'working',
      task: 'לפתח קמפיין שממחיש כמה קל לאסוף כסף לקבוצה, עם דגש על אירועים משפחתיים.',
      deliverables: 'שני כיווני קופי וסקיצה למודעה.',
    },
    {
      key: 'paybox-app',
      client: 'PayBox',
      title: 'מסכי אפליקציה למבצע',
      days: 3,
      hour: '16:00',
      studio: true,
      stage: 'active',
      work: 'waiting',
      task: 'לעצב שלושה מסכי אפליקציה למבצע ההצטרפות לפי מערכת העיצוב.',
      deliverables: 'שלושה מסכים וקובצי מסירה.',
    },
    {
      key: 'paybox-students',
      client: 'PayBox',
      title: 'מהלך לסטודנטים',
      days: 8,
      hour: '18:00',
      stage: 'pending',
      work: 'waiting',
      task: 'להציע מהלך לסטודנטים לקראת פתיחת שנת הלימודים.',
      deliverables: 'קונספט, פוסט וסטורי.',
    },
    {
      key: 'yes-series',
      client: 'yes',
      title: 'קמפיין סדרה חדשה',
      days: 0,
      hour: '14:00',
      stage: 'active',
      work: 'working',
      task: 'לפתח כיוון לקמפיין הסדרה החדשה, עם דגש על הדמויות ועל תאריך העלייה.',
      deliverables: 'מודעה, פוסט וסטורי.',
    },
    {
      key: 'yes-billboard',
      client: 'yes',
      title: 'שלטי חוצות לעונה החדשה',
      days: 4,
      hour: '12:00',
      studio: true,
      stage: 'active',
      work: 'working',
      task: 'להתאים את המאסטר לשלושה גדלי שלטי חוצות ולבדוק קריאות מרחוק.',
      deliverables: 'שלושה קובצי שילוט סגורים.',
    },
    {
      key: 'yes-bundle',
      client: 'yes',
      title: 'מבצע חבילת צפייה',
      days: 6,
      hour: '16:00',
      stage: 'pending',
      work: 'waiting',
      task: 'להכין מהלך למבצע חבילת הצפייה עם מחיר והנעה להצטרפות.',
      deliverables: 'מודעה דיגיטלית ורצועת אתר.',
    },
    {
      key: 'clal-pension',
      client: 'כלל',
      title: 'קמפיין חיסכון פנסיוני',
      days: 2,
      hour: '16:00',
      stage: 'active',
      work: 'waiting',
      task: 'לפתח כיוון שמסביר חיסכון פנסיוני בשפה פשוטה ואנושית.',
      deliverables: 'שני כיווני קריאייטיב ושלוש כותרות.',
    },
    {
      key: 'clal-mailing',
      client: 'כלל',
      title: 'דיוור ללקוחות ביטוח רכב',
      days: 1,
      hour: '12:00',
      studio: true,
      stage: 'active',
      work: 'working',
      task: 'לעצב דיוור חידוש ביטוח רכב עם פרטי ההטבה וכפתור מעבר.',
      deliverables: 'עיצוב דיוור למחשב ולמובייל.',
    },
    {
      key: 'clal-video',
      client: 'כלל',
      title: 'תסריט לסרטון הסבר',
      days: 9,
      hour: '14:00',
      stage: 'pending',
      work: 'waiting',
      task: 'לכתוב תסריט לסרטון הסבר קצר על תהליך הגשת תביעה דיגיטלית.',
      deliverables: 'תסריט וסטוריבורד ראשוני.',
    },
  ];
  if (t.every((t) => e.briefs.some((e) => e.demoKey === 'keren-team-' + t.key))) return e;
  let n = [...e.briefs],
    r = Math.max(e.nextId, ...n.map((e) => e.id + 1)),
    i = Math.max(0, ...n.map((e) => e.priority)) + 1,
    a = ['yaniv', 'dana', 'art-demo-4', 'art-demo-5'],
    o = ['daniel', 'shani', 'copy-demo-3', 'copy-demo-4', 'copy-demo-5'],
    s = ['itai', 'studio-second'];
  for (let [e, c] of t.entries()) {
    let t = 'keren-team-' + c.key;
    if (n.some((e) => e.demoKey === t)) continue;
    let l = CLIENT_OWNER[c.client] || 'account3',
      u = USERS[l]?.full || '',
      d = r++,
      f = c.studio ? ['סטודיו'] : ['ארט', 'קופירייטרים'],
      p = c.stage === 'active',
      m = p
        ? c.studio
          ? {
              סטודיו: s[e % 2],
            }
          : {
              ארט: a[e % a.length],
              קופירייטרים: o[e % o.length],
            }
        : {},
      h = clientTraffic(c.client),
      g = USERS[h].full,
      _ = {
        ...newBrief(d),
        demoKey: t,
        briefNumber: String(d),
        accountId: l,
        trafficId: h,
        client: c.client,
        title: c.title,
        deadline: dateAt(c.days, c.hour),
        priority: i++,
        department: c.studio ? 'studio' : 'creative',
        roles: f,
        roleTasks: Object.fromEntries(
          f.map((e) => [
            e,
            e === 'קופירייטרים' ? 'לנסח שתי חלופות כותרת וטקסטים תומכים בהתאם למשימה.' : c.task,
          ]),
        ),
        assignees: m,
        roleWork: Object.fromEntries(Object.keys(m).map((e) => [e, c.work])),
        stage: c.stage,
        work: c.work,
        background: `מהלך עבור ${c.client}: ${c.title}. התוצרים יתבססו על השפה המותגית המאושרת ויותאמו לערוצי הפרסום.`,
        task: c.task,
        deliverables: c.deliverables,
        history: [log(u + ' ' + helper_65(u, 'פתח', 'פתחה') + ' את הבריף')],
        messages: [],
      };
    (p && _.history.push(log(g + ' אישרה את הבריף ושיבצה את הצוות')), n.push(_));
  }
  return {
    ...e,
    briefs: n,
    nextId: r,
  };
}

export function traffic2Fn(e) {
  if (e.briefs.some((e) => e.frozen && briefTraffic(e) === 'traffic2')) return e;
  let t =
    e.briefs
      .filter(
        (e) =>
          e.stage === 'active' &&
          !e.frozen &&
          !e.quickFix &&
          !e.splitIds?.length &&
          briefTraffic(e) === 'traffic2' &&
          Object.values(e.assignees).some(Boolean),
      )
      .sort((e, t) => e.id - t.id)[1] ||
    e.briefs.find((e) => e.stage === 'active' && briefTraffic(e) === 'traffic2');
  return t
    ? {
        ...e,
        briefs: e.briefs.map((e) =>
          e.id === t.id
            ? {
                ...e,
                frozen: true,
                freezeReason: 'ממתינים לאישור הלקוח על המחירים והנוסח המשפטי. אין להמשיך בביצוע עד לעדכון.',
                history: [
                  ...e.history,
                  log(
                    USERS.traffic2.full +
                      ' הקפיאה את הבריף: ממתינים לאישור הלקוח על המחירים והנוסח המשפטי. אין להמשיך בביצוע עד לעדכון.',
                  ),
                ],
              }
            : e,
        ),
      }
    : e;
}

export function frozenFn(e) {
  let t = e;
  for (let n of e.briefs) {
    if (
      !n.frozen ||
      n.messages.some((e) => e.workflow?.type === 'frozen' || e.workflow?.type === 'freeze-updated')
    )
      continue;
    let e = t.briefs.find((e) => e.id === n.id),
      r = reconcileWorkflowNotifications(
        {
          ...t,
          briefs: t.briefs.map((e) =>
            e.id === n.id
              ? {
                  ...e,
                  frozen: false,
                  freezeReason: '',
                }
              : e,
          ),
        },
        t,
        briefTraffic(e),
      ),
      i = [...e.history].reverse().find((e) => /הקפיא/.test(e.text))?.time,
      a = new Set(e.messages.map((e) => e.id));
    t = {
      ...r,
      briefs: r.briefs.map((e) =>
        e.id !== n.id || !i
          ? e
          : {
              ...e,
              messages: e.messages.map((e) =>
                a.has(e.id)
                  ? e
                  : {
                      ...e,
                      time: i,
                    },
              ),
            },
      ),
    };
  }
  return t;
}

export function novaReelsFn(e) {
  e = {
    ...e,
    briefs: e.briefs.filter(
      (e) =>
        !(e.rowDept === 'סושיאל' && !e.roles.length && /^(dept-|manager-portfolio-)/.test(e.demoKey || '')),
    ),
  };
  let t = [
    {
      key: 'nova-reels',
      client: 'נובה מרקט',
      title: 'רילס למבצע סוף השבוע',
      days: 0,
      hour: '14:00',
      who: 'social-1',
      work: 'working',
      action: 'תוצרי סושיאל',
      task: 'להפיק שלושה רילס קצרים למבצע סוף השבוע, עם מחיר בולט והנעה לסניף.',
      deliverables: 'שלושה רילס של 15 שניות וכיתוב לכל אחד.',
    },
    {
      key: 'danone-tiktok',
      client: 'דנונה',
      title: 'סדרת טיקטוק ליוגורט החלבון',
      days: 1,
      hour: '12:00',
      who: 'social-1',
      work: 'waiting',
      action: 'תוצרי סושיאל',
      task: 'לכתוב ולהפיק סדרה של ארבעה סרטוני טיקטוק סביב ארוחת בוקר מהירה.',
      deliverables: 'ארבעה סרטונים, כיתובים ותגיות.',
    },
    {
      key: 'pronto-ugc',
      client: 'פרונטו קפה',
      title: 'תוכן גולשים לתפריט הבוקר',
      days: 0,
      hour: '16:00',
      who: 'social-2',
      work: 'working',
      action: 'התאמת תוכן',
      task: 'לבחור ולהתאים תוכן גולשים לתפריט הבוקר, עם מיתוג אחיד.',
      deliverables: 'שישה פוסטים מותאמים ופוסט סיכום.',
    },
    {
      key: 'partner-stories',
      client: 'פלאפון',
      title: 'סטוריז לחבילת חו״ל',
      days: 2,
      hour: '11:00',
      who: 'social-2',
      work: 'waiting',
      action: 'תוצרי סושיאל',
      task: 'להפיק סטוריז אינטראקטיביים עם סקר ושאלה לחבילת הגלישה בחו״ל.',
      deliverables: 'חמישה סטוריז עם סטיקרים אינטראקטיביים.',
    },
    {
      key: 'milky-challenge',
      client: 'מילקי',
      title: 'אתגר טיקטוק לחזרה ללימודים',
      days: 0,
      hour: '18:00',
      who: 'social-3',
      work: 'working',
      action: 'תוצרי סושיאל',
      task: 'לבנות אתגר טיקטוק קליל לחזרה ללימודים ולהפיק סרטון פתיחה.',
      deliverables: 'סרטון פתיחה, תסריט קצר ומדריך למשפיענים.',
    },
    {
      key: 'ora-insta',
      client: 'ORA',
      title: 'קרוסלת אינסטגרם לקולקציה',
      days: 3,
      hour: '14:00',
      who: 'social-3',
      work: 'waiting',
      action: 'תוצרי סושיאל',
      task: 'לעצב קרוסלה של שמונה תמונות לקולקציית הסתיו, בשפה נקייה ואלגנטית.',
      deliverables: 'קרוסלה של שמונה שקופיות וכיתוב.',
    },
    {
      key: 'yes-countdown',
      client: 'yes',
      title: 'ספירה לאחור לסדרה החדשה',
      days: 0,
      hour: '18:00',
      who: 'social-4',
      work: 'working',
      action: 'תוצרי סושיאל',
      task: 'להפיק סדרת פוסטים לספירה לאחור עד עליית הסדרה, אחד לכל יום.',
      deliverables: 'חמישה פוסטים וחמישה סטוריז.',
    },
    {
      key: 'paybox-gantt',
      client: 'PayBox',
      title: 'גאנט תוכן לחודש הבא',
      days: 4,
      hour: '12:00',
      who: 'social-4',
      work: 'waiting',
      action: 'גאנט',
      task: 'לבנות גאנט תוכן לחודש הבא, עם שלושה פוסטים בשבוע ושני נושאים מובילים.',
      deliverables: 'גאנט חודשי ודוגמה לפוסט מכל נושא.',
    },
    {
      key: 'clal-live',
      client: 'כלל',
      title: 'לייב שאלות ותשובות על פנסיה',
      days: 2,
      hour: '16:00',
      who: 'social-5',
      work: 'waiting',
      action: 'התאמת תוכן',
      task: 'להכין מהלך ללייב שאלות ותשובות על חיסכון פנסיוני, כולל פוסט הזמנה.',
      deliverables: 'פוסט הזמנה, סטורי תזכורת ורשימת שאלות.',
    },
    {
      key: 'bezeq-community',
      client: 'בזק',
      title: 'מענה לקהילה במבצע הגלישה',
      days: 0,
      hour: '13:00',
      who: 'social-5',
      work: 'done',
      action: 'התאמת תוכן',
      task: 'להכין תשובות מוכנות לשאלות נפוצות בתגובות על מבצע הגלישה.',
      deliverables: 'מסמך תשובות ותבניות למענה.',
    },
    {
      key: 'ai-lumina',
      client: 'לומינה',
      title: 'הדמיות AI לחללי מגורים',
      days: 0,
      hour: '15:00',
      ai: true,
      who: 'digital-ai-demo',
      work: 'working',
      action: 'תמונות AI',
      task: 'לייצר הדמיות של מנורות הקולקציה בחללי מגורים שונים, באור יום ובערב.',
      deliverables: 'שש הדמיות ברזולוציה מלאה.',
    },
    {
      key: 'ai-danone',
      client: 'דנונה',
      title: 'רקעים לצילומי מוצר',
      days: 2,
      hour: '12:00',
      ai: true,
      who: 'digital-ai-demo',
      work: 'waiting',
      action: 'תמונות AI',
      task: 'לייצר רקעים לצילומי היוגורטים, בגוונים של מערכת העיצוב.',
      deliverables: 'עשרה רקעים וקובצי מקור.',
    },
    {
      key: 'ai-yes',
      client: 'yes',
      title: 'וידאו AI לטיזר הסדרה',
      days: 0,
      hour: '17:00',
      ai: true,
      who: 'digital-ai-second',
      work: 'working',
      action: 'וידאו AI',
      task: 'להפיק טיזר וידאו קצר בסגנון הסדרה, לפי הסטוריבורד שאושר.',
      deliverables: 'טיזר של 10 שניות בשני יחסי מסך.',
    },
    {
      key: 'ai-tapu',
      client: "תפוצ'יפס",
      title: 'דמויות AI לסדרת הטעמים',
      days: 3,
      hour: '14:00',
      ai: true,
      who: 'digital-ai-second',
      work: 'waiting',
      action: 'תמונות AI',
      task: 'לפתח דמות לכל טעם בסדרה, בסגנון אחיד ומשחקי.',
      deliverables: 'ארבע דמויות ושלוש תנוחות לכל דמות.',
    },
  ];
  if (t.every((t) => e.briefs.some((e) => e.demoKey === 'dept-' + t.key))) return e;
  let n = [...e.briefs],
    r = Math.max(e.nextId, ...n.map((e) => e.id + 1)),
    i = Math.max(0, ...n.map((e) => e.priority)) + 1;
  for (let a of t) {
    let t = 'dept-' + a.key;
    if (n.some((e) => e.demoKey === t) || !e.members.some((e) => e.id === a.who)) continue;
    let o = CLIENT_OWNER[a.client] || 'account',
      s = USERS[o]?.full || '',
      c = clientTraffic(a.client),
      l = USERS[c].full,
      u = a.ai ? 'דיגיטל · AI' : 'יוצרי תוכן',
      d = r++,
      f = {
        ...newBrief(d),
        demoKey: t,
        briefNumber: String(d),
        accountId: o,
        trafficId: c,
        client: a.client,
        title: a.title,
        deadline: dateAt(a.days, a.hour),
        priority: i++,
        department: a.ai ? 'studio' : 'creative',
        rowDept: a.ai ? 'סטודיו AI' : 'סושיאל',
        actions: [a.action],
        roles: [u],
        roleTasks: {
          [u]: a.task,
        },
        assignees: {
          [u]: a.who,
        },
        roleWork: {
          [u]: a.work,
        },
        stage: 'active',
        work: a.work,
        background: `מהלך עבור ${a.client}: ${a.title}. התוצרים יתבססו על השפה המותגית המאושרת ויותאמו לערוצי הפרסום.`,
        task: a.task,
        deliverables: a.deliverables,
        history: [
          log(s + ' ' + helper_65(s, 'פתח', 'פתחה') + ' את הבריף'),
          log(l + ' אישרה את הבריף ושיבצה את הצוות'),
        ],
        messages: [],
      };
    n.push(f);
  }
  return {
    ...e,
    briefs: n,
    nextId: r,
  };
}

export function ensureNoaExamples(e) {
  let examples = [
      {
        key: 'iced-coffee',
        client: 'דנונה',
        title: 'קמפיין משקה יוגורט לדרך',
        days: 0,
        hour: '18:00',
        stage: 'active',
        work: 'working',
        task: 'לפתח שני כיווני קריאייטיב שמדגישים משקה יוגורט כארוחת בוקר בדרך לעבודה.',
        deliverables: 'שתי סקיצות לפוסט וסטורי ושלוש חלופות כותרת.',
      },
      {
        key: 'family-internet',
        client: 'בזק',
        title: 'באנרים לחבילת גלישה משפחתית',
        days: 1,
        hour: '12:00',
        studio: true,
        stage: 'active',
        work: 'waiting',
        task: 'להתאים את המאסטר המאושר לחמישה גדלי באנרים, תוך שמירה על קריאות המחיר.',
        deliverables: 'חמישה באנרים וקובצי מקור מסודרים.',
      },
      {
        key: 'breakfast',
        client: 'פרונטו קפה',
        title: 'השקת תפריט ארוחות בוקר',
        days: 3,
        hour: '18:00',
        stage: 'active',
        work: 'waiting',
        task: 'להציע שפה חזותית וכותרות לתפריט הבוקר החדש, עם דגש על חומרי גלם טריים.',
        deliverables: 'מודעת השקה, פוסט וסטורי.',
      },
      {
        key: 'chocolate-gifts',
        client: 'דנונה',
        title: 'מודעות למארזי קינוחים לחג',
        days: 4,
        hour: '16:00',
        stage: 'active',
        work: 'working',
        updated: true,
        task: 'לעדכן את כיוון המארזים לפי צילום המוצר החדש ולהבליט את אפשרות המשלוח.',
        deliverables: 'שתי מודעות דיגיטליות ומאסטר לשילוט בחנות.',
      },
      {
        key: 'travel-stories',
        client: 'פלאפון',
        title: 'סטוריז לחבילת גלישה בחו״ל',
        days: 5,
        hour: '11:00',
        studio: true,
        stage: 'active',
        work: 'working',
        task: 'להפיק שלושה סטוריז לפי המאסטר, עם מחיר, נפח גלישה והנעה לרכישה.',
        deliverables: 'שלושה קובצי סטורי בגודל 1080×1920.',
      },
      {
        key: 'garden-lighting',
        client: 'לומינה',
        title: 'קטלוג תאורת גינה',
        days: 2,
        hour: '15:30',
        studio: true,
        stage: 'active',
        work: 'done',
        review: true,
        task: 'לעמד ארבעה עמודי קטלוג ולבדוק התאמה בין התמונות, שמות הדגמים והמחירים.',
        deliverables: 'קטלוג PDF בן ארבעה עמודים וקובץ מקור.',
      },
      {
        key: 'young-savers',
        client: 'דיסקונט',
        title: 'קמפיין חיסכון לצעירים',
        days: 6,
        hour: '18:00',
        stage: 'active',
        work: 'working',
        frozen: true,
        task: 'לפתח כיוון קריאייטיבי שממחיש חיסכון למטרה אישית בשפה צעירה ופשוטה.',
        deliverables: 'שני כיווני קופי וסקיצה למודעה.',
      },
      {
        key: 'hosting-bundles',
        client: 'נובה מרקט',
        title: 'מבצע מארזי אירוח',
        days: 7,
        hour: '14:00',
        stage: 'pending',
        work: 'waiting',
        task: 'להכין מהלך למארזי אירוח, עם הצעת ערך ברורה והמחשה של תכולת המארז.',
        deliverables: 'מודעת מבצע, פוסט ורצועת אתר.',
      },
      {
        key: 'workstations',
        client: 'לוגיטק פתרונות',
        title: 'עמוד נחיתה לעמדות עבודה',
        days: 4,
        hour: '12:00',
        studio: true,
        stage: 'returned',
        work: 'waiting',
        task: 'לעצב עמוד נחיתה שמציג שלושה פתרונות לעמדות עבודה וכולל טופס יצירת קשר.',
        deliverables: 'עיצוב למחשב ולמובייל וקובץ מסירה לפיתוח.',
      },
      {
        key: 'coffee-preorder',
        client: 'פרונטו קפה',
        title: 'מודעות להזמנת קפה מראש',
        days: 1,
        hour: '18:00',
        stage: 'active',
        work: 'done',
        task: 'להכין כותרת וסקיצה המדגישות הזמנה מראש ואיסוף מהיר מהסניף.',
        deliverables: 'מודעת אפליקציה ושתי התאמות לרשתות החברתיות.',
      },
      {
        key: 'upgrade-mailing',
        client: 'בזק',
        title: 'דיוור שדרוג ללקוחות קיימים',
        days: 0,
        hour: '13:00',
        studio: true,
        stage: 'completed',
        work: 'done',
        task: 'לעצב דיוור עם הצעת השדרוג, פרטי החבילה וכפתור מעבר להזמנה.',
        deliverables: 'עיצוב דיוור למחשב ולמובייל וקובצי תמונה ליישום.',
      },
      {
        key: 'drinks-signage',
        client: 'דנונה',
        title: 'שילוט למקררי מוצרי חלב',
        days: -1,
        hour: '16:00',
        studio: true,
        stage: 'closed',
        work: 'done',
        task: 'להכין שילוט מדף ומדבקות מקרר בהתאם למידות ולרשימת המוצרים שאושרו.',
        deliverables: 'שלושה קובצי PDF סגורים לדפוס וקובצי מקור.',
      },
    ],
    briefs = [...e.briefs],
    next = Math.max(e.nextId, ...briefs.map((b) => b.id + 1)),
    priority = Math.max(0, ...briefs.map((b) => b.priority)) + 1;
  for (let [index, a] of examples.entries()) {
    let demoKey = 'noa-expanded-' + a.key;
    if (briefs.some((e) => e.demoKey === demoKey)) continue;
    let traffic = clientTraffic(a.client),
      trafficName = USERS[traffic].full,
      c = next++,
      now = new Date().toISOString(),
      roles = a.studio ? ['סטודיו'] : ['ארט', 'קופירייטרים'],
      assigned = ['active', 'completed', 'closed'].includes(a.stage),
      f = assigned
        ? a.studio
          ? {
              סטודיו: index % 2 ? 'itai' : 'studio-second',
            }
          : {
              ארט: index === 2 ? 'dana' : 'yaniv',
              קופירייטרים: index === 2 || a.frozen ? 'shani' : 'daniel',
            }
        : {},
      feedback =
        a.stage === 'returned' ? 'יש להשלים את מידות אזורי התוכן ואת נוסח הטופס המאושר לפני השיבוץ.' : '',
      b = {
        ...newBrief(c),
        demoKey: demoKey,
        accountId: 'account2',
        client: a.client,
        title: a.title,
        deadline: dateAt(a.days, a.hour),
        priority: priority++,
        department: a.studio ? 'studio' : 'creative',
        roles: roles,
        roleTasks: Object.fromEntries(
          roles.map((role) => [
            role,
            role === 'קופירייטרים' ? 'לנסח שתי חלופות כותרת וטקסטים תומכים בהתאם למשימה.' : a.task,
          ]),
        ),
        assignees: f,
        roleWork: Object.fromEntries(Object.keys(f).map((role) => [role, a.work])),
        stage: a.stage,
        work: a.work,
        frozen: !!a.frozen,
        feedback: feedback,
        background: `מהלך עבור ${a.client}: ${a.title}. התוצרים יתבססו על השפה המותגית המאושרת ויותאמו לערוצי הפרסום.`,
        task: a.task,
        deliverables: a.deliverables,
        history: [log('נועה לוי פתחה את הבריף')],
        messages: [],
      };
    (assigned && b.history.push(log(trafficName + ' אישרה את הבריף ושיבצה את הצוות')),
      a.frozen &&
        ((b.freezeReason =
          'ממתינים לאישור הלקוח על תנאי החיסכון והנוסח המשפטי. נועה תעדכן את הבריף לאחר קבלת האישור; אין להמשיך בביצוע לפני אישור מאיה.'),
        b.history.push(log(trafficName + ' הקפיאה את הבריף עד להשלמת אישור הלקוח'))),
      feedback &&
        (b.history.push(log(trafficName + ' החזירה להשלמות: ' + feedback)),
        b.messages.push({
          id: 'noa-return-' + c,
          author: traffic,
          recipient: 'account2',
          text: feedback,
          time: now,
          resolved: false,
        })),
      a.updated &&
        ((b.updated = true),
        (b.approvedUpdate = {
          approvedAt: now,
          changes: [
            {
              label: 'הרקע',
              before: 'להציע כיוון למארזי קינוחים לחג.',
              after: a.task,
            },
          ],
        }),
        b.messages.push({
          id: 'noa-update-' + c,
          author: traffic,
          recipient: 'all',
          text: 'צילום המוצר החדש אושר. יש לעדכן את הסקיצות בהתאם להנחיות בבריף.',
          time: now,
          resolved: false,
        })),
      a.review &&
        ((b.approvers = ['ארט']),
        (b.approverAssignments = {
          ארט: 'yaniv',
        }),
        (b.studioReview = {
          status: 'pending',
          reviewer: 'yaniv',
          performed: 'עומדו ארבעה עמודי קטלוג ונבדקו התמונות, שמות הדגמים והמחירים.',
          materials: 'ארבעה עמודי קטלוג PDF מוכנים לבדיקת ארט.',
          attachments: [],
          feedback: '',
          submittedAt: now,
        }),
        b.messages.push({
          id: 'noa-review-' + c,
          author: traffic,
          recipient: 'art',
          text: 'הקטלוג מוכן. יניב, נדרש אישורך לפני ההעברה לנועה.',
          time: now,
          resolved: false,
        })),
      (a.stage === 'completed' || a.stage === 'closed') &&
        ((b.completion = {
          authorId: traffic,
          round: 1,
          team: 'סטודיו: ' + (f.סטודיו === 'itai' ? 'איתי רוזן' : 'תמר הדר'),
          performed: 'הושלמו העיצוב וההתאמות ונבדקו התוצרים מול הבריף המאושר.',
          sent: a.deliverables,
          links: '',
          notes: 'התוצרים הועברו לנועה לבדיקה מול הלקוח.',
          finishedAt: now,
        }),
        (b.completionHistory = [b.completion]),
        b.history.push(log('הביצוע הסתיים והסיכום נשלח לנועה')),
        b.messages.push({
          id: 'noa-completed-' + c,
          author: traffic,
          recipient: 'account2',
          text: completionText(b.completion),
          time: now,
          resolved: a.stage === 'closed',
        }),
        a.stage === 'closed' && b.history.push(log('נועה סגרה את הבריף לאחר אישור הלקוח'))),
      briefs.push(b));
  }
  return {
    ...e,
    briefs: briefs,
    nextId: next,
  };
}

export function ensureStudioReviewDemo(e) {
  if (e.briefs.some((b) => b.demoKey === 'studio-art-review'))
    return {
      ...e,
      briefs: e.briefs.map((b) =>
        b.demoKey === 'studio-art-review' &&
        b.client === 'דנונה' &&
        b.title === 'התאמות קמפיין דיגיטל' &&
        b.studioReview?.status === 'pending'
          ? {
              ...b,
              client: 'פלאפון',
              title: 'השקת אייפונים',
              trafficId: clientTraffic('פלאפון'),
              studioReview: {
                ...b.studioReview,
                submittedAt: new Date(
                  Math.min(Date.parse(b.studioReview.submittedAt) || Date.now(), Date.now() - 4 * 36e5),
                ).toISOString(),
              },
            }
          : b,
      ),
    };
  let t = Math.max(e.nextId, ...e.briefs.map((b) => b.id + 1)),
    now = new Date(Date.now() - 4 * 36e5).toISOString(),
    example = {
      ...newBrief(t),
      demoKey: 'studio-art-review',
      approvers: ['יניב אשואל · ארט'],
      accountId: 'account',
      trafficId: clientTraffic('פלאפון'),
      client: 'פלאפון',
      title: 'השקת אייפונים',
      department: 'studio',
      roles: ['סטודיו'],
      roleTasks: {
        סטודיו: 'התאמת המאסטר המאושר לפורמטים של הקמפיין והכנת החומרים לבדיקת ארט.',
      },
      assignees: {
        סטודיו: 'itai',
      },
      roleWork: {
        סטודיו: 'done',
      },
      stage: 'active',
      work: 'done',
      priority: Math.max(...e.briefs.map((b) => b.priority), 0) + 1,
      background: 'התאמות סטודיו למהלך השקת האייפונים לפני מסירת התוצרים לניהול הלקוח.',
      task: 'בדיקת ההתאמות שבוצעו לפי המאסטר הקריאייטיבי המאושר.',
      deliverables: 'פריסת באנרים לקמפיין דיגיטל וסיכום ביצוע.',
      materials: './studio-review-demo.html',
      studioReview: {
        status: 'pending',
        reviewer: 'yaniv',
        performed:
          'הסטודיו הכין התאמות למאסטר המאושר, עדכן את פריסת הכותרות ובדק את מיקום הלוגו והדמות. החומרים מוכנים לבדיקת הארט. מצורף צילום משטח עבודה להמחשת הבדיקה.',
        materials: './studio-review-demo.html',
        attachments: [
          {
            name: 'צילום משטח העבודה.png',
            url: './figma-workspace.png',
          },
          {
            name: 'סיכום ביצוע.txt',
            url: './studio-execution-summary.txt',
          },
        ],
        feedback: '',
        submittedAt: now,
      },
      messages: [
        {
          id: 'studio-review-' + t,
          author: clientTraffic('פלאפון'),
          recipient: 'art',
          text: 'הסטודיו סיים את ההתאמות. יניב, נדרש אישורך לביצוע לפני העברה לניהול הלקוח.',
          time: now,
          resolved: false,
        },
      ],
      history: [
        {
          time: now,
          text: 'הסטודיו סיים את הביצוע. נשלח לבדיקת ארט',
        },
      ],
    };
  return {
    ...e,
    nextId: t + 1,
    briefs: [...e.briefs, example],
  };
}

export function decideStudioReview(e, t, decision, note, reviewer) {
  requirePermission(e, memberUser(reviewer), 'review');
  let b = e.briefs.find((e) => e.id === t);
  if (
    !b ||
    b.stage !== 'active' ||
    b.frozen ||
    b.studioReview?.status !== 'pending' ||
    b.studioReview.reviewer !== reviewer
  )
    throw Error('הביצוע אינו ממתין לאישורך כרגע.');
  if (decision === 'changes' && !note.trim()) throw Error('יש לפרט אילו תיקונים נדרשים.');
  let next = {
      ...e,
      briefs: e.briefs.map((a) =>
        a.id === t
          ? {
              ...a,
              memberSummaries: decision === 'changes' ? [] : a.memberSummaries,
              studioReview: {
                ...a.studioReview,
                status: decision,
                feedback: note.trim(),
                decisionAt: new Date().toISOString(),
              },
              work: decision === 'changes' ? 'waiting' : 'done',
              roleWork: Object.fromEntries(
                a.roles.map((e) => [e, decision === 'changes' ? 'waiting' : 'done']),
              ),
              messages: a.messages.map((m) =>
                m.recipient === memberUser(reviewer) && m.text.startsWith('הסטודיו סיים את ההתאמות.')
                  ? {
                      ...m,
                      resolved: true,
                    }
                  : m,
              ),
              history: [
                ...a.history,
                log(
                  decision === 'approved'
                    ? (e.members.find((m) => m.id === reviewer)?.name || 'המאשר') + ' אישר את ביצוע הסטודיו'
                    : 'נשלחו תיקונים: ' + note.trim(),
                ),
              ],
            }
          : a,
      ),
    },
    reviewerName = e.members.find((m) => m.id === reviewer)?.name || 'הגורם המאשר';
  next = sendInfoNotice(
    next,
    t,
    memberUser(reviewer),
    [briefTraffic(b)],
    decision === 'approved'
      ? reviewerName + ' אישר את הבריף.'
      : 'נשלחו תיקונים. ' + reviewerName + ' ביקש: ' + note.trim(),
  );
  let c = [...new Set(Object.values(b.assignees))].filter(Boolean);
  if (decision === 'approved')
    return sendInfoNotice(
      next,
      t,
      memberUser(reviewer),
      c.map(memberUser),
      reviewerName + ' אישר את הביצוע.',
    );
  for (let memberId of c) {
    let person = e.members.find((m) => m.id === memberId);
    ((next = appendMessage(
      next,
      t,
      memberUser(reviewer),
      memberUser(memberId),
      reviewerName + ' שלח תיקונים לביצוע' + (person ? ' עבור ' + person.name : '') + ': ' + note.trim(),
    )),
      (next = {
        ...next,
        briefs: next.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                messages: e.messages.map((m, r) =>
                  r === e.messages.length - 1
                    ? {
                        ...m,
                        noticeContext: {
                          type: 'studio-correction',
                          target: memberId,
                        },
                      }
                    : m,
                ),
              }
            : e,
        ),
      }));
  }
  return next;
}

export function resubmitStudioReview(e, t, actor) {
  ((actor = requireTraffic(e, t, actor)), requirePermission(e, actor, 'approve'));
  let b = e.briefs.find((e) => e.id === t);
  if (!b || b.frozen || b.studioReview?.status !== 'changes') return e;
  if (
    b.roles.some(
      (role) =>
        !b.assignees[role] ||
        roleStatus(b, role) !== 'done' ||
        !currentMemberSummaries(b).some((summary) => summary.role === role),
    )
  )
    throw Error('יש להמתין לסיום התיקונים ולסיכומי הביצוע לפני שליחה חוזרת לאישור.');
  let next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              work: 'done',
              roleWork: Object.fromEntries(e.roles.map((e) => [e, 'done'])),
              studioReview: {
                ...e.studioReview,
                status: 'pending',
                submittedAt: new Date().toISOString(),
                decisionAt: void 0,
              },
              history: [...e.history, log('הטראפיק אישרה שבוצעו התיקונים ושלחה שוב לאישור ארט')],
            }
          : e,
      ),
    },
    text = 'הסטודיו סיים את ההתאמות. התיקונים בוצעו והחומרים ממתינים לבדיקה חוזרת.';
  return appendMessage(
    sendSystemMessage(next, t, actor, memberUser(b.studioReview.reviewer), text),
    t,
    actor,
    memberUser(b.studioReview.reviewer),
    text,
  );
}

export function chatMembers(e, b) {
  let parentId = b.parentId || (b.splitIds?.length ? b.id : void 0),
    related = parentId ? e.briefs.filter((e) => e.parentId === parentId) : [b],
    ids = new Set(related.flatMap((e) => [...Object.values(e.assignees), ...helper_33(e)]));
  return (b.studioReview && ids.add(b.studioReview.reviewer), e.members.filter((m) => ids.has(m.id)));
}

export const value_24 = {
  4841: {
    1: 'R:\\2026\\NovaMarket\\4841_WeekendSale',
  },
  4842: {
    1: 'R:\\2026\\Lumina\\4842_DeskLamp',
    3: 'R:\\2026\\Lumina\\4842_DeskLamp',
  },
  4843: {
    2: 'R:\\2026\\Discount\\4843_FamilyMailer',
  },
};

export const value_25 = 4834;

export function helper_45(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      if (e.id === value_25 && e.figmaRequired === void 0 && !e.figmaLink)
        return {
          ...e,
          figmaRequired: false,
        };
      let t = value_24[e.id];
      if (!t) return e;
      let n = (e) =>
          t[e.round] && e.folderLink === void 0
            ? {
                ...e,
                folderLink: t[e.round],
              }
            : e,
        r = e.completionHistory?.map(n),
        i = e.completion && n(e.completion),
        a = [...(r || []), ...(i ? [i] : [])]
          .filter((e) => e.folderLink)
          .sort((e, t) => e.round - t.round)
          .at(-1)?.folderLink;
      return {
        ...e,
        completionHistory: r,
        completion: i,
        folderLink: e.folderLink || a,
      };
    }),
  };
}

export function helper_46(e) {
  return helper_47(helper_45(helper_48(e)));
}

export function helper_47(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id !== 4841 || !e.completionHistory?.some((e) => e.round === 1 && e.snapshot && !e.snapshot.actions)
        ? e
        : {
            ...e,
            completionHistory: e.completionHistory.map((e) =>
              e.round === 1 && e.snapshot && !e.snapshot.actions
                ? {
                    ...e,
                    snapshot: {
                      ...e.snapshot,
                      rowDept: 'קריאייטיב',
                      actions: ['מאסטרים'],
                    },
                  }
                : e,
            ),
          },
    ),
  };
}

export function helper_48(e) {
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id !== 4841 || !e.completionHistory?.some((e) => e.round === 1 && !e.snapshot)
        ? e
        : {
            ...e,
            completionHistory: e.completionHistory.map((t) => {
              if (t.round !== 1 || t.snapshot) return t;
              let n = new Date(t.finishedAt),
                r = isNaN(n.getTime())
                  ? e.deadline
                  : new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1, 16, 0).toISOString(),
                i = (e) => String(e).padStart(2, '0'),
                a = new Date(r),
                o = isNaN(a.getTime())
                  ? e.deadline
                  : `${a.getFullYear()}-${i(a.getMonth() + 1)}-${i(a.getDate())}T${i(a.getHours())}:${i(a.getMinutes())}`,
                s = Object.keys(t.assignees || e.assignees),
                c = s.find((e) => first(e) === 'ארט'),
                l = s.find((e) => first(e) === 'קופירייטרים'),
                u = {
                  ...(t.roleTasks || {}),
                };
              return (
                c &&
                  !t.roleTasks?.[c] &&
                  (u[c] =
                    'שני כיווני עיצוב למודעת המבצע: אחד סביב מחיר אחד בולט ואחד סביב סל המוצרים של סוף השבוע. לוגו נובה בפינה העליונה ובצבעי המותג.'),
                l &&
                  !t.roleTasks?.[l] &&
                  (u[l] = 'שתי חלופות כותרת לכל כיוון וטקסט משנה קצר עם תאריכי המבצע.'),
                {
                  ...t,
                  roleTasks: u,
                  assignees: t.assignees || {
                    ...e.assignees,
                  },
                  request: t.request || 'בריף חדש',
                  snapshot: {
                    background:
                      'נובה מרקט יוצאת במבצע סוף השבוע בכל הסניפים. המהלך צריך להציג את המבצע בפשטות: מחיר אחד בולט, המוצרים המובילים ותאריכי המבצע.',
                    deliverables: 'שני כיוונים למודעת מבצע\nסטורי לרשתות\nבאנר לאתר',
                    materials: 'Nova_brandbook.pdf\nNova_Weekend_prices.xlsx',
                    deadline: o,
                    figmaLink: draftFn_2(e),
                    roles: s,
                  },
                }
              );
            }),
          },
    ),
  };
}

export function ensureRoundExamples(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      if (
        b.demoKey?.startsWith('noa-expanded-') ||
        b.demoKey?.startsWith('presentation-rounds-') ||
        b.demoKey?.startsWith('studio-portfolio-') ||
        b.completionHistory?.length ||
        !['לומינה', 'לוגיטק פתרונות'].includes(b.client) ||
        (b.client === 'לומינה' && b.id !== 4825)
      )
        return b;
      let studio = b.department === 'studio',
        rows = studio
          ? [
              ['הוכנה פריסת גדלים ראשונית לבאנרים לפי המאסטר המאושר.', 'מצגת פריסות ושש סקיצות JPG.'],
              ['עודכנו הכותרות ומיקום הלוגו בעקבות הערות הארט.', 'פריסות מעודכנות לבדיקה שנייה.'],
              ['בוצעו תיקוני יישור ובדיקת המידות לקראת מסירה.', 'קבצים סופיים וסיכום בדיקת הסטודיו.'],
            ]
          : [
              ['פותחו שתי חלופות קופי ועוצבה מודעת השקה.', 'מצגת Lumina_Launch_R1.pdf ושתי סקיצות JPG.'],
              ['נבחר כיוון והותאמו הכותרת והמסר לפי הערות הלקוח.', 'מודעה מעודכנת ומצגת סבב 2.'],
            ],
        r = rows.map(([performed, sent], i) => ({
          round: i + 1,
          team: studio ? 'סטודיו: איתי · אישור ארט: יניב אשואל' : 'קופי: דניאל גולן · ארט: יניב אשואל',
          performed: performed,
          sent: sent,
          links: '',
          notes: 'סבב לדוגמה לצורך ההדגמה.',
          finishedAt: new Date(Date.now() - (rows.length - i) * 864e5).toISOString(),
        }));
      return {
        ...b,
        completionHistory: r,
        round: Math.max(b.round, r.length + 1),
        previousSummary: completionText(r.at(-1)),
      };
    }),
  };
}

export function ensureCompletedExamples(e) {
  let next = Math.max(e.nextId, ...e.briefs.map((b) => b.id + 1)),
    briefs = [...e.briefs];
  for (let e of [
    {
      key: 'completed-bezeq-demo',
      client: 'בזק',
      title: 'קמפיין סיבים · התאמות דיגיטל',
      studio: true,
      rows: [
        ['הוכנו שש התאמות לפורמטים דיגיטליים לפי המאסטר המאושר.', 'מצגת פריסות ושישה קובצי JPG.'],
        ['תוקנו הכותרות ומיקום הלוגו לפי הערות הארט ונבדקו המידות.', 'שישה באנרים סופיים וקובצי מקור.'],
      ],
    },
    {
      key: 'completed-strauss-demo',
      client: 'דנונה',
      title: 'השקת סדרת קינוחים · קמפיין קיץ',
      studio: false,
      rows: [
        ['פותחו שני כיווני קופי ועוצבו סקיצות ראשוניות.', 'מצגת עם שתי חלופות קריאייטיב.'],
        ['פותח הכיוון שנבחר ועודכנו הכותרת וצילום המוצר.', 'מצגת כיוון נבחר ושלוש סקיצות.'],
        [
          'הוטמעו הערות הלקוח ונבדקו המסרים והעיצוב לפני מסירה.',
          'מודעת השקה מאושרת ומאסטר להמשך עבודת הסטודיו.',
        ],
      ],
    },
  ]) {
    if (briefs.some((b) => b.demoKey === e.key)) continue;
    let team = e.studio ? 'סטודיו: איתי רוזן · אישור ארט: יניב אשואל' : 'ארט: יניב אשואל · קופי: דניאל גולן',
      i = e.rows.map(([performed, sent], i) => ({
        authorId: clientTraffic(e.client),
        round: i + 1,
        team: team,
        performed: performed,
        sent: sent,
        links: '',
        notes: 'סבב לדוגמה למצגת.',
        finishedAt: new Date(Date.now() - (e.rows.length - i) * 864e5).toISOString(),
      })),
      completion = i.at(-1);
    briefs.push({
      ...newBrief(next++),
      demoKey: e.key,
      client: e.client,
      title: e.title,
      department: e.studio ? 'studio' : 'creative',
      roles: e.studio ? ['סטודיו'] : ['ארט', 'קופירייטרים'],
      assignees: e.studio
        ? {
            סטודיו: 'itai',
          }
        : {
            ארט: 'yaniv',
            קופירייטרים: 'daniel',
          },
      roleWork: e.studio
        ? {
            סטודיו: 'done',
          }
        : {
            ארט: 'done',
            קופירייטרים: 'done',
          },
      stage: 'completed',
      work: 'done',
      round: i.length,
      background: 'דוגמה לבריף שהביצוע שלו הסתיים וממתין לסגירה או להמשך עבודה.',
      task: completion.performed,
      deliverables: completion.sent,
      completion: completion,
      completionHistory: i,
      previousSummary: completionText(i[i.length - 2]),
      history: i.map((e) => ({
        time: e.finishedAt,
        text: 'סבב ' + e.round + ' הסתיים: ' + e.performed,
      })),
      messages: [
        {
          id: 'completion-' + e.key,
          author: clientTraffic(e.client),
          recipient: 'account',
          text: completionText(completion),
          time: completion.finishedAt,
          resolved: false,
        },
      ],
    });
  }
  return {
    ...e,
    nextId: next,
    briefs: briefs,
  };
}

export function memberBriefs(e, memberId, includeApprovals = false) {
  return e.briefs
    .filter(
      (b) =>
        b.stage === 'active' &&
        !b.splitIds?.length &&
        (Object.values(b.assignees).includes(memberId) ||
          (includeApprovals && helper_33(b).includes(memberId))),
    )
    .sort((n, b) => compareMemberPriority(e, memberId, n, b));
}

export function trafficFn(e, t, n, r, i = 'traffic') {
  let a = e.briefs.find((e) => e.id === t);
  if (!a) throw Error('הבריף לא נמצא.');
  let o = first(n),
    s = a.roles.filter((e) => first(e) === o).map(helper_53);
  if (s.length >= 3) throw Error('אפשר לשבץ עד שלושה בעלי תפקיד לתפקיד.');
  if (a.roles.some((e) => first(e) === o && a.assignees[e] === r)) throw Error('כבר יש שיבוץ לתפקיד הזה.');
  let c = 2;
  for (; s.includes(c);) c++;
  let l = o + '#' + c,
    u = [...a.roles],
    d = Math.max(...u.map((e, t) => (first(e) === o ? t : -1)));
  return (
    u.splice(d + 1, 0, l),
    reassignMember(
      {
        ...e,
        briefs: e.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                roles: u,
                roleWork: {
                  ...(e.roleWork || {}),
                  [l]: 'waiting',
                },
              }
            : e,
        ),
      },
      t,
      l,
      r,
      i,
    )
  );
}

export function trafficFn_2(e, t, n, r, i = 'traffic') {
  requirePermission(e, i, 'assign');
  let a = e.briefs.find((e) => e.id === t);
  if (
    !a ||
    !canHandleTraffic(a, i) ||
    a.stage !== 'active' ||
    n === r ||
    first(n) !== first(r) ||
    !a.roles.includes(n) ||
    !a.roles.includes(r)
  )
    throw Error('לא ניתן למזג את המשימות.');
  if (a.roleWork?.[r] === 'done' || a.roleWork?.[n] === 'done') throw Error('אי אפשר למזג עבודה שהסתיימה.');
  let o = a.assignees[n],
    s = a.assignees[r],
    c = (t) => e.members.find((e) => e.id === t)?.name || '',
    l = {
      from: c(o).split(' ')[0] || '',
      task: helper_54(a, n),
      focus: a.trafficFocus?.[n],
    },
    u = r,
    d = n,
    f = {
      ...a,
      mergedTasks: {
        ...(a.mergedTasks || {}),
      },
    },
    p = [...(f.mergedTasks[n] || [])];
  (n.includes('#') ||
    ((u = n),
    (d = r),
    (f = {
      ...f,
      assignees: {
        ...f.assignees,
        [u]: s,
      },
      roleWork: {
        ...(f.roleWork || {}),
        [u]: f.roleWork?.[r] || 'waiting',
      },
      trafficFocus: {
        ...(f.trafficFocus || {}),
        [u]: f.trafficFocus?.[r] || '',
      },
    }),
    (f.mergedTasks[u] = [...(a.mergedTasks?.[r] || [])])),
    (f.mergedTasks[u] = [...(f.mergedTasks[u] || []), l, ...p]));
  let m = (e, t) => {
    if (!e) return e;
    let n = {
      ...e,
    };
    return (delete n[t], n);
  };
  f = {
    ...f,
    roles: f.roles.filter((e) => e !== d),
    assignees: m(f.assignees, d),
    roleWork: m(f.roleWork, d),
    trafficFocus: m(f.trafficFocus, d),
    mergedTasks: m(f.mergedTasks, d),
    history: [...f.history, log(`המשימה של ${c(o)} מוזגה אל ${c(s)} על ידי ${USERS[i]?.full || i}`)],
  };
  let h =
    o && o !== s && !f.roles.some((e) => f.assignees[e] === o)
      ? {
          ...e.memberOrders,
          [o]: (e.memberOrders?.[o] || []).filter((e) => e !== t),
        }
      : e.memberOrders;
  return {
    ...e,
    memberOrders: h,
    briefs: e.briefs.map((e) => (e.id === t ? f : e)),
  };
}

export function trafficFn_3(e, t, n, r = 'traffic') {
  requirePermission(e, r, 'assign');
  let i = e.briefs.find((e) => e.id === t);
  if (!i || !n.includes('#') || !i.roles.includes(n) || !canHandleTraffic(i, r))
    throw Error('לא ניתן להסיר את בעל התפקיד.');
  let a = i.assignees[n],
    o = e.members.find((e) => e.id === a)?.name || '',
    s = (e) => {
      if (!e) return e;
      let t = {
        ...e,
      };
      return (delete t[n], t);
    },
    c = i.roles.some((e) => e !== n && i.assignees[e] === a);
  return {
    ...e,
    memberOrders:
      c || !a
        ? e.memberOrders
        : {
            ...e.memberOrders,
            [a]: (e.memberOrders?.[a] || []).filter((e) => e !== t),
          },
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            roles: e.roles.filter((e) => e !== n),
            assignees: s(e.assignees),
            roleWork: s(e.roleWork),
            roleTasks: s(e.roleTasks),
            trafficFocus: s(e.trafficFocus),
            history: [
              ...e.history,
              log(
                (o ? o + (isFemaleName(o) ? ' הוסרה' : ' הוסר') : 'השיבוץ הוסר') +
                  ' מהבריף על ידי ' +
                  (USERS[r]?.full || r),
              ),
            ],
          }
        : e,
    ),
  };
}

export function reassignMember(e, t, role, memberId, actor = 'traffic') {
  if (
    (requirePermission(e, actor, 'assign'),
    userRole(actor) === 'studioManager' && !managedStudioMembers(e, actor).some((m) => m.id === memberId))
  )
    throw Error('יש לבחור בעל תפקיד מתוך הסטודיו שלך.');
  let b = e.briefs.find((e) => e.id === t),
    person = e.members.find((m) => m.id === memberId && m.role === first(role));
  if (
    !b ||
    !canHandleTraffic(b, actor) ||
    b.stage !== 'active' ||
    b.splitIds?.length ||
    !b.roles.includes(role) ||
    !person ||
    !userActive(memberUser(memberId))
  )
    throw Error('לא ניתן לבצע את שינוי השיבוץ.');
  if (
    userRole(actor) === 'studioManager' &&
    b.assignees[role] &&
    !managedStudioMembers(e, actor, true).some((m) => m.id === b.assignees[role])
  )
    throw Error('אפשר להעביר רק עבודה של אנשי הסטודיו שבאחריותך.');
  validateDepartmentAssignment(b, {
    ...b.assignees,
    [role]: memberId,
  });
  let previous = b.assignees[role];
  if (previous === memberId) return e;
  let roleWork = Object.fromEntries(b.roles.map((e) => [e, e === role ? 'waiting' : roleStatus(b, e)])),
    work = Object.values(roleWork).some((v) => v !== 'waiting') ? 'working' : 'waiting',
    description =
      USERS[actor].full +
      ' שינתה את שיבוץ ' +
      role +
      ' מ' +
      (e.members.find((m) => m.id === previous)?.name || 'טרם שובץ') +
      ' ל' +
      person.name +
      '. המשימה הועברה למצב בהמתנה.',
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              memberSummaries: e.memberSummaries,
              assignees: {
                ...e.assignees,
                [role]: memberId,
              },
              roleWork: roleWork,
              work: work,
              updateSeen: (e.updateSeen || []).filter((v) => v !== memberId),
              history: [...e.history, log(description)],
            }
          : e.id === b.parentId
            ? {
                ...e,
                assignees: {
                  ...e.assignees,
                  [role]: memberId,
                },
              }
            : e,
      ),
    },
    updated = next.briefs.find((e) => e.id === t);
  return (
    chatMembers(next, updated).some((m) => m.id === 'yaniv') ||
      (next = {
        ...next,
        briefs: next.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                messages: e.messages.map((m) =>
                  m.recipient === 'art'
                    ? {
                        ...m,
                        resolved: true,
                      }
                    : m,
                ),
              }
            : e,
        ),
      }),
    (next = acknowledgeBriefAssignment(
      sendSystemMessage(next, t, actor, memberId === 'yaniv' ? 'art' : 'all', description),
      t,
      actor,
      [memberId],
    )),
    sendInfoNotice(
      next,
      t,
      actor,
      [
        briefAccount(b),
        briefTraffic(b),
        ...Object.values(updated.assignees)
          .filter((e) => e !== memberId)
          .map(memberUser),
      ],
      'השיבוץ לתפקיד ' + role + ' השתנה ל' + person.name + '.',
      {
        type: 'assignment',
        role: role,
        target: memberId,
      },
    )
  );
}

export function assignApprover(e, t, role, personId, actor = 'traffic') {
  requirePermission(e, actor, 'assign');
  let b = e.briefs.find((e) => e.id === t);
  if (
    !b ||
    !canHandleTraffic(b, actor) ||
    b.stage !== 'active' ||
    b.splitIds?.length ||
    !(b.approvers || []).includes(role) ||
    role === 'טראפיק'
  )
    throw Error('לא ניתן לשבץ גורם מאשר.');
  if (
    !(role === 'תקציבאי/ת'
      ? ACCOUNTS.includes(personId)
      : e.members.some((m) => m.id === personId && m.role === role && userActive(memberUser(m.id))))
  )
    throw Error('יש לשבץ גורם מאשר לתפקיד ' + role);
  let previous = b.approverAssignments?.[role];
  if (previous === personId) return e;
  let name = (t) => e.members.find((m) => m.id === t)?.name || USERS[t]?.full || 'טרם שובץ',
    description =
      USERS[actor].full +
      ' שיבצה ' +
      name(personId) +
      ' כגורם מאשר (' +
      role +
      ')' +
      (previous ? ' במקום ' + name(previous) : '') +
      '.',
    pendingApproval =
      b.approvals?.[role] && b.approvals[role].status !== 'approved'
        ? {
            ...b.approvals,
            [role]: {
              ...b.approvals[role],
              reviewer: personId,
            },
          }
        : b.approvals;
  return startApprovals(
    sendInfoNotice(
      {
        ...e,
        briefs: e.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                approverAssignments: {
                  ...e.approverAssignments,
                  [role]: personId,
                },
                roleApproverAssignments: helper_49(e.roleApproverAssignments, role),
                approvals: pendingApproval,
                history: [...e.history, log(description)],
              }
            : e,
        ),
      },
      t,
      actor,
      [role === 'תקציבאי/ת' ? personId : memberUser(personId)],
      'שובצת כגורם מאשר (' + role + ') בבריף ' + displayBriefNumber(b) + ' · ' + b.title + '.',
      {
        type: 'assignment',
        role: role,
        target: personId,
      },
    ),
    t,
    actor,
  );
}

export function helper_49(e, t) {
  if (!e) return e;
  let n = Object.fromEntries(
    Object.entries(e)
      .map(([e, n]) => [e, Object.fromEntries(Object.entries(n).filter(([e]) => e !== t))])
      .filter(([, e]) => Object.keys(e).length),
  );
  return Object.keys(n).length ? n : void 0;
}

export const NON_APPROVAL_ROLES = ['טראפיק', 'תקציבאי/ת'];

export function approvalRoles(b) {
  return (b.approvers || []).filter((t) => !NON_APPROVAL_ROLES.includes(t) && !!b.approverAssignments?.[t]);
}

export function approverUser(role, t) {
  return role === 'תקציבאי/ת' ? t : memberUser(t);
}

export function helper_50(e) {
  return approvalRoles(e).flatMap((t) => {
    let n = e.approverAssignments[t],
      r = [
        ...new Set(
          [
            ...e.roles.filter((n) => helper_29(e, n).includes(t)).map((n) => helper_30(e, n, t)),
            ...helper_31(e, t),
          ].filter((e) => e && e !== n),
        ),
      ];
    return [
      {
        key: t,
        role: t,
        reviewer: n,
      },
      ...r.map((e) => ({
        key: t + '|' + e,
        role: t,
        reviewer: e,
      })),
    ];
  });
}

export function helper_51(e) {
  return e.split('|')[0];
}

export function helper_52(e, t, n) {
  return e.approverAssignments?.[t] === n ? t : t + '|' + n;
}

export function approvalsPending(b) {
  return helper_50(b)
    .filter((t) => b.approvals?.[t.key]?.status !== 'approved')
    .map((e) => e.key);
}

export function myApprovalRole(b, viewer) {
  return Object.entries(b.approvals || {}).find(
    ([e, n]) => n.status === 'pending' && approverUser(helper_51(e), n.reviewer) === viewer,
  )?.[0];
}

export function teamReady(b, memberIds) {
  let roles = b.roles.filter((n) => !!b.assignees[n] && (!memberIds || memberIds.includes(b.assignees[n])));
  return (
    roles.length > 0 &&
    roles.every((t) => roleStatus(b, t) === 'done' && currentMemberSummaries(b).some((e) => e.role === t))
  );
}

export function startApprovals(e, t, actor) {
  let b = e.briefs.find((e) => e.id === t);
  if (
    !b ||
    b.stage !== 'active' ||
    b.frozen ||
    b.splitIds?.length ||
    b.studioReview ||
    !approvalRoles(b).length
  )
    return e;
  let now = new Date().toISOString(),
    approvals = {
      ...(b.approvals || {}),
    },
    sent = [],
    s = {};
  for (let { key: role, reviewer: reviewer } of helper_50(b)) {
    let n = approvals[role];
    ((s[role] = reviewer),
      !n && teamReady(b)
        ? ((approvals[role] = {
            status: 'pending',
            reviewer: reviewer,
            sentAt: now,
          }),
          sent.push(role))
        : n?.status === 'changes' &&
          teamReady(b, n.targets) &&
          ((approvals[role] = {
            ...n,
            status: 'pending',
            reviewer: reviewer,
            sentAt: now,
          }),
          sent.push(role)));
  }
  if (!sent.length) return e;
  let next = {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            approvals: approvals,
            history: [
              ...e.history,
              log('הבריף נשלח לאישור: ' + [...new Set(sent.map(helper_51))].join(' · ')),
            ],
          }
        : e,
    ),
  };
  for (let role of sent)
    next = sendInfoNotice(
      next,
      t,
      actor,
      [approverUser(helper_51(role), s[role])],
      'הבריף ' + displayBriefNumber(b) + ' · ' + b.title + ' ממתין לאישורך.',
    );
  return sendInfoNotice(next, t, actor, [briefTraffic(b)], 'הבריף נשלח לאישור.');
}

export function decideApproval(e, t, role, decision, note, targets, actor) {
  let b = e.briefs.find((e) => e.id === t),
    c = b?.approvals?.[role];
  if (
    !b ||
    !c ||
    b.stage !== 'active' ||
    b.frozen ||
    c.status !== 'pending' ||
    approverUser(helper_51(role), c.reviewer) !== actor
  )
    throw Error('הבריף אינו ממתין לאישורך כרגע.');
  let now = new Date().toISOString(),
    name = e.members.find((m) => m.id === c.reviewer)?.name || USERS[actor]?.full || 'הגורם המאשר';
  if (decision === 'approved')
    return sendInfoNotice(
      {
        ...e,
        briefs: e.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                approvals: {
                  ...e.approvals,
                  [role]: {
                    ...c,
                    status: 'approved',
                    approvedAt: now,
                  },
                },
                history: [...e.history, log(name + ' אישר/ה את הביצוע')],
              }
            : e,
        ),
      },
      t,
      actor,
      [briefTraffic(b)],
      name + ' אישר/ה את הביצוע.',
    );
  let members = [...new Set(targets)].filter((e) => b.roles.some((t) => b.assignees[t] === e));
  if (!note.trim()) throw Error('יש לפרט מה צריך לתקן.');
  if (!members.length) throw Error('יש לבחור למי מבעלי התפקיד ההערות מיועדות.');
  let roleWork = Object.fromEntries(
      b.roles.map((e) => [e, members.includes(b.assignees[e]) ? 'waiting' : roleStatus(b, e)]),
    ),
    work = Object.values(roleWork).some((v) => v !== 'waiting') ? 'working' : 'waiting',
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              roleWork: roleWork,
              work: work,
              approvals: {
                ...e.approvals,
                [role]: {
                  ...c,
                  status: 'changes',
                  changesAt: now,
                  note: note.trim(),
                  targets: members,
                },
              },
              memberSummaries: (e.memberSummaries || []).map((t) =>
                t.round === e.round && members.includes(t.memberId)
                  ? {
                      ...t,
                      needsReview: true,
                    }
                  : t,
              ),
              history: [...e.history, log(name + ' שלח/ה הערות לתיקון')],
            }
          : e,
      ),
    };
  for (let memberId of members)
    ((next = appendMessage(
      next,
      t,
      actor,
      memberUser(memberId),
      name + ' ' + helper_65(name, 'שלח', 'שלחה') + ' הערות לתיקון: ' + note.trim(),
    )),
      (next = {
        ...next,
        briefs: next.briefs.map((n) =>
          n.id === t
            ? {
                ...n,
                messages: n.messages.map((m, r) =>
                  r === n.messages.length - 1
                    ? {
                        ...m,
                        noticeContext: {
                          type: 'studio-correction',
                          target: memberId,
                        },
                      }
                    : m,
                ),
              }
            : n,
        ),
      }));
  return sendInfoNotice(
    next,
    t,
    actor,
    [briefTraffic(b)],
    name +
      ' ' +
      helper_65(name, 'שלח', 'שלחה') +
      ' הערות לתיקון ל' +
      members.map((m) => e.members.find((e) => e.id === m)?.name || m).join(' ול') +
      '.',
  );
}

export const FEMALE_FIRST_NAMES = new Set([
  'דנה',
  'מיכל',
  'נועה',
  'יעל',
  'מאיה',
  'רעות',
  'ליה',
  'תמר',
  'שירה',
  'שני',
  'נגה',
  'עדי',
  'הילה',
  'רונית',
  'קרן',
  'ענבל',
  'אורית',
  'גלית',
  'שרון',
  'ליאת',
  'נוי',
  'ליאור',
  'מורן',
  'אלה',
]);

export const helper_53 = (e) => Number((e || '').split('#')[1] || 1);

export const helper_54 = (e, t) => e.roleTasks?.[t] || e.roleTasks?.[first(t)] || '';

export const value_26 = {
  'תקציבאי/ת': 'תקציבאית',
  תקציבאי: 'תקציבאית',
  ביצועיסט: 'ביצועיסטית',
  'יוצר תוכן': 'יוצרת תוכן',
};

export function genderRole(name, role) {
  return (
    (role = first(role)),
    role === 'תקציבאי/ת'
      ? isFemaleName(name)
        ? 'תקציבאית'
        : 'תקציבאי'
      : value_26[role] && isFemaleName(name)
        ? value_26[role]
        : role
  );
}

export function helper_55(e, t) {
  t = first(t);
  let n = isFemaleName(e);
  return t === 'דיגיטל · AI'
    ? n
      ? 'יוצרת AI'
      : 'יוצר AI'
    : value_16[t]
      ? genderRole(e, value_16[t])
      : t === 'קופירייטרים'
        ? 'קופי'
        : t === 'יוצרי תוכן'
          ? n
            ? 'יוצרת תוכן'
            : 'יוצר תוכן'
          : t === 'מנהל סושיאל'
            ? n
              ? 'מנהלת סושיאל'
              : 'מנהל סושיאל'
            : t === 'מנהל קריאייטיב'
              ? n
                ? 'מנהלת קריאייטיב'
                : 'מנהל קריאייטיב'
              : genderRole(e, t);
}

export function helper_56(e, t) {
  t = first(t);
  let n = {
    סטודיו: 'ביצועיסט',
    מושיין: 'וידאו',
    'יוצרי תוכן': 'סושיאל',
    'דיגיטל · AI': 'AI',
    'סטודיו AI': 'AI',
    'מנהל קריאייטיב': 'מ. קריאייטיב',
    'מנהלת הסטודיו': 'מ. סטודיו',
    'מנהלת סטודיו AI': 'מ. סטודיו AI',
    'מנהל סושיאל': 'מ. סושיאל',
    'מנהלת לקוחות': 'מ. לקוחות',
    ביצוע: 'ביצוע',
    קופירייטרים: 'קופי',
  };
  return n[t] ? genderRole(e, n[t]) : helper_55(e, t);
}

export const value_27 = new Set(['ליאור עובדיה']);

export function isFemaleName(name) {
  let t = (name || '').trim();
  return !value_27.has(t) && FEMALE_FIRST_NAMES.has(t.split(' ')[0]);
}

export function addressesAsFemale(name, userId) {
  let n = userId
    ? currentOrganization?.users.find((e) => e.id === userId)
    : currentOrganization?.users.find((t) => t.name === name);
  return n?.address ? n.address === 'f' : isFemaleName(name);
}

export const value_28 = {
  ך: 'כ',
  ם: 'מ',
  ן: 'נ',
  ף: 'פ',
  ץ: 'צ',
};

export function helper_57(e, t) {
  return e
    .replace(/([\u05d0-\u05ea]+)ה\/תה(?![\u05d0-\u05ea])/g, (e, n) => n + (t ? 'תה' : 'ה'))
    .replace(/([\u05d0-\u05ea]+)ו\/ה(?![\u05d0-\u05ea])/g, (e, n) => n + (t ? 'ה' : 'ו'))
    .replace(/([\u05d0-\u05ea]+)\/(ה|ת|י)(?![\u05d0-\u05ea])/g, (e, n, r) =>
      t ? n.slice(0, -1) + (value_28[n.slice(-1)] || n.slice(-1)) + r : n,
    );
}

export const value_29 = /[\u05d0-\u05ea]+\/(?:תה|ה|ת|י)(?![\u05d0-\u05ea])/g;

export function helper_58(e, t) {
  if (!e || !e.includes('/') || ((value_29.lastIndex = 0), !value_29.test(e))) return e;
  let n = [
      ...(currentOrganization?.users || []).map((e) => ({
        name: e.name,
        f: addressesAsFemale(e.name, e.id),
      })),
      ...Object.values(USERS).map((e) => ({
        name: e.full,
        f: isFemaleName(e.full),
      })),
    ].filter((e) => e.name),
    r = t && (t.name || t.id) ? addressesAsFemale(t.name || USERS[t.id]?.full || '', t.id) : false;
  return e.replace(value_29, (t, i) => {
    let a = e.slice(0, i),
      o = -1,
      s = r;
    for (let e of n) {
      let t = a.lastIndexOf(e.name);
      t > o && ((o = t), (s = e.f));
    }
    return helper_57(t, s);
  });
}

export function helper_59(e) {
  let t = false,
    n = e.briefs.map((n) => {
      let r = false,
        i = n.messages.map((t) => {
          if (!t.text || !t.text.includes('/')) return t;
          let n = helper_58(t.text, {
            name:
              t.memberName ||
              USERS[t.author]?.full ||
              e.members.find((e) => e.id === t.author || memberUser(e.id) === t.author)?.name,
            id: t.author,
          });
          return n === t.text
            ? t
            : ((r = true),
              {
                ...t,
                text: n,
              });
        }),
        a = n.history.map((e) => {
          if (!e.text || !e.text.includes('/')) return e;
          let t = helper_58(e.text);
          return t === e.text
            ? e
            : ((r = true),
              {
                ...e,
                text: t,
              });
        });
      return r
        ? ((t = true),
          {
            ...n,
            messages: i,
            history: a,
          })
        : n;
    }),
    r = false,
    i = e.audit?.map((e) => {
      if (
        !e.changes?.some(
          (e) =>
            (e.after || '').includes('/') || (e.before || '').includes('/') || (e.field || '').includes('/'),
        )
      )
        return e;
      let t = e.changes.map((e) => {
        let t = helper_58(e.after || ''),
          n = helper_58(e.before || ''),
          r = e.field === 'תקציבאי/ת' ? 'ניהול הלקוח' : helper_58(e.field || '');
        return t === e.after && n === e.before && r === e.field
          ? e
          : {
              ...e,
              after: t,
              before: n,
              field: r,
            };
      });
      return t.every((t, n) => t === e.changes[n])
        ? e
        : ((r = true),
          {
            ...e,
            changes: t,
          });
    });
  return t || r
    ? {
        ...e,
        briefs: t ? n : e.briefs,
        ...(r
          ? {
              audit: i,
            }
          : {}),
      }
    : e;
}

export function helper_60(e, t, n) {
  return helper_57(e, addressesAsFemale(t || '', n));
}

export function helper_61(e) {
  let t = currentOrganization?.users.find((t) => e.startsWith(t.name + ' '));
  return helper_57(e, t ? addressesAsFemale(t.name, t.id) : isFemaleName(e));
}

export function helper_62(e, t, n) {
  return e.length > 1 ? n : helper_60(t, e[0]);
}

export let value_30 = false;

export function helper_63(e) {
  value_30 = e;
}

export function helper_64() {
  return value_30;
}

export function helper_65(e, t, n) {
  return isFemaleName(e) ? n : t;
}

export function definiteRole(role) {
  return role.replace(/^(מנהל|מנהלת)\s+(?!ה)/, '$1 ה');
}

export function helper_66(e) {
  return e?.approvals?.length ? e.approvals : e?.approval ? [e.approval] : [];
}

export function changesFn(e) {
  let t = e.find((e) => e.status === 'changes');
  if (t) return t;
  let n = e.find((e) => e.status === 'pending');
  return n
    ? {
        ...n,
        status: 'pending',
      }
    : {
        ...e[0],
        status: 'approved',
        decidedAt: e
          .map((e) => e.decidedAt || '')
          .sort()
          .at(-1),
      };
}

export function summaryApprover(e, b, memberId, r) {
  let i = r || b.roles.find((e) => b.assignees[e] === memberId),
    a = i ? helper_29(b, i) : b.approvers || [],
    o = [];
  for (let role of approvalRoles(b).filter((e) => a.includes(e))) {
    let reviewer = i ? helper_30(b, i, role) : b.approverAssignments[role];
    if (!reviewer || reviewer === memberId) continue;
    let user = approverUser(role, reviewer);
    if (!(!userActive(user) || o.some((e) => e.user === user))) {
      o.push({
        role: role,
        reviewer: reviewer,
        user: user,
        name: e.members.find((e) => e.id === reviewer)?.name || USERS[user]?.full || reviewer,
      });
      for (let a of helper_31(b, role, i)) {
        let t = approverUser(role, a);
        a === memberId ||
          !userActive(t) ||
          o.some((e) => e.user === t) ||
          o.push({
            role: role,
            reviewer: a,
            user: t,
            name: e.members.find((m) => m.id === a)?.name || USERS[t]?.full || a,
          });
      }
    }
  }
  return o;
}

export function changesFn_2(e, t) {
  let n = memberSummaryFor(e, t);
  return !!n && !n.needsReview && n.approval?.status !== 'changes';
}

export function memberSummaryFor(b, role) {
  return (b.memberSummaries || []).find(
    (n) => n.round === b.round && n.role === role && n.memberId === b.assignees[role],
  );
}

export function approvedFn(e, t) {
  if (t.system || !t.summaryRef || t.summaryRef.approval) return [];
  let n = t.summaryRef,
    r = helper_66(
      (e.memberSummaries || []).find(
        (e) => e.round === n.round && e.role === n.role && e.memberId === n.memberId,
      ),
    );
  return !r.length || r.some((e) => e.status !== 'approved')
    ? []
    : r
        .map(
          (e) =>
            currentOrganization?.users.find((t) => t.memberId === e.reviewer || t.id === e.reviewer)?.name ||
            USERS[approverUser(e.role, e.reviewer)]?.full ||
            '',
        )
        .filter(Boolean);
}

export function summaryThreadRoot(b, role, round) {
  return b?.messages.find(
    (m) =>
      m.system && m.kind === 'member-summary' && m.summaryRef?.role === role && m.summaryRef.round === round,
  )?.id;
}

export function pushMessages(e, t, messages) {
  return {
    ...e,
    briefs: e.briefs.map((e) =>
      e.id === t
        ? {
            ...e,
            messages: [...e.messages, ...messages],
          }
        : e,
    ),
  };
}

export function sendMemberSummary(e, t, memberId, role, fields) {
  let author = memberUser(memberId);
  requirePermission(e, author, 'summarize');
  let o = e.briefs.find((e) => e.id === t),
    person = e.members.find((m) => m.id === memberId);
  if (
    !o ||
    !person ||
    o.stage !== 'active' ||
    o.frozen ||
    o.splitIds?.length ||
    !o.roles.includes(role) ||
    o.assignees[role] !== memberId ||
    roleStatus(o, role) === 'waiting'
  )
    throw Error('ניתן לשלוח סיכום רק למשימה שלך שנמצאת בעבודה בבריף פעיל.');
  if (!fields.performed.trim()) throw Error('יש לפרט מה עשית.');
  let now = new Date().toISOString(),
    approver = summaryApprover(e, o, memberId, role),
    u = approver[0],
    info = [...new Set([briefTraffic(o), ...fields.info])].filter(
      (e) => e !== author && e !== briefAccount(o) && userActive(e),
    ),
    summary = {
      memberId: memberId,
      name: person.name,
      role: role,
      round: o.round,
      ...(fields.figma?.trim()
        ? {
            figma: fields.figma.trim(),
          }
        : {}),
      ...(fields.figmaItems?.length
        ? {
            figmaItems: fields.figmaItems,
          }
        : {}),
      ...(fields.files?.length
        ? {
            files: fields.files,
          }
        : {}),
      ...(fields.folder
        ? {
            folder: true,
          }
        : {}),
      note: fields.note.trim(),
      performed: fields.performed.trim(),
      sent: fields.sent.trim(),
      links: fields.links.trim(),
      info: info,
      savedAt: now,
      approval: u
        ? {
            role: u.role,
            reviewer: u.reviewer,
            status: 'pending',
            sentAt: now,
          }
        : void 0,
      ...(approver.length > 1
        ? {
            approvals: approver.map((e) => ({
              role: e.role,
              reviewer: e.reviewer,
              status: 'pending',
              sentAt: now,
            })),
          }
        : {}),
    },
    roleWork = Object.fromEntries(o.roles.map((e) => [e, e === role ? 'done' : roleStatus(o, e)])),
    work =
      o.roles.some((e) => o.assignees[e]) &&
      o.roles.filter((e) => o.assignees[e]).every((e) => roleWork[e] === 'done')
        ? 'done'
        : Object.values(roleWork).some((v) => v !== 'waiting')
          ? 'working'
          : 'waiting',
    settled = (m) =>
      (m.summaryRef?.role === role && m.summaryRef.round === o.round && !m.system && !m.resolved) ||
      (m.noticeContext?.type === 'studio-correction' &&
        m.recipient === author &&
        m.round === o.round &&
        !m.resolved) ||
      (!!m.replyTo &&
        m.recipient === author &&
        !m.resolved &&
        o.messages.some(
          (t) => t.id === m.replyTo && t.summaryRef?.role === role && t.summaryRef.round === o.round,
        )),
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              ...(fields.folderLink?.trim() && !e.folderLink
                ? {
                    folderLink: fields.folderLink.trim(),
                  }
                : {}),
              roleWork: roleWork,
              work: work,
              memberSummaries: [
                ...(e.memberSummaries || []).filter((e) => !(e.role === role && e.round === o.round)),
                summary,
              ],
              messages: e.messages
                .filter(
                  (m) =>
                    !(
                      m.noticeContext?.type === 'summary-approval' &&
                      m.noticeContext.role === role &&
                      m.noticeContext.target === memberId
                    ),
                )
                .map((m) =>
                  settled(m)
                    ? {
                        ...m,
                        resolved: true,
                        resolvedBy: author,
                        resolvedAt: now,
                      }
                    : m,
                )
                .map((e) =>
                  !e.system &&
                  e.summaryRef?.role === role &&
                  e.summaryRef.round === o.round &&
                  e.summaryStatus === 'pending'
                    ? {
                        ...e,
                        summaryStatus: 'fixing',
                      }
                    : e,
                ),
              history: [
                ...e.history,
                log(
                  person.name +
                    ' ' +
                    helper_65(person.name, 'שלח', 'שלחה') +
                    (u ? ' סיכום ביצוע לאישור ' + u.name : ' סיכום ביצוע') +
                    ' · סבב ' +
                    o.round,
                ),
              ],
            }
          : e,
      ),
    };
  if (!u) return routeMemberSummary(next, t, role);
  let chatId = messageId(),
    ref = {
      memberId: memberId,
      role: role,
      round: o.round,
      approval: true,
    },
    short = (t) => {
      let n = e.members.find((e) => e.id === t.reviewer);
      return n ? helper_55(n.name, n.role) : definiteRole(t.role);
    },
    b = (t) => e.members.find((e) => e.id === t.reviewer)?.role || t.role;
  approver.map((e) => e.name + ' · ' + approvalShortRole(b(e))).join(' ו');
  let x = approver.map((e) => e.name + ', ' + short(e)).join(' ו');
  return (
    (next = pushMessages(next, t, [
      {
        id: chatId,
        author: author,
        recipient: 'all',
        system: true,
        kind: 'member-summary',
        replyTo: summaryThreadRoot(o, role, o.round),
        summaryRef: ref,
        memberId: memberId,
        memberName: person.name,
        memberRole: role,
        round: o.round,
        text: 'התוצרים בבדיקה אצל ' + approver.map((pastVerb) => pastVerb.name).join(' ו'),
        time: now,
        resolved: true,
      },
      ...approver.map((e) => ({
        id: messageId(),
        author: author,
        recipient: e.user,
        system: false,
        privateKey: helper_68(author, e.user),
        summaryStatus: 'pending',
        summaryRef: {
          ...ref,
          chatId: chatId,
        },
        memberId: memberId,
        memberName: person.name,
        memberRole: role,
        round: o.round,
        text:
          'הודעת סיום: ' +
          (summary.note ||
            'היי ' +
              e.name.split(' ')[0] +
              ', נדרש אישורך על התוצרים לפני שליחה ל' +
              (USERS[briefAccount(o)]?.full || 'ניהול הלקוח')),
        time: now,
        resolved: false,
      })),
    ])),
    sendInfoNotice(
      next,
      t,
      author,
      [briefTraffic(o)],
      person.name +
        ' · ' +
        helper_55(person.name, role) +
        ' ' +
        helper_65(person.name, 'שלח', 'שלחה') +
        ' את סיכום הבריף לאישור ' +
        x,
      {
        type: 'summary-approval',
        role: role,
        target: memberId,
      },
    )
  );
}

export function approvalShortRole(role) {
  return role.replace(/^(מנהל|מנהלת)\s+(ה)?/, 'מ. ');
}

export function routeMemberSummary(e, t, role) {
  let b = e.briefs.find((e) => e.id === t),
    i = b && memberSummaryFor(b, role);
  if (!b || !i) return e;
  let author = memberUser(i.memberId),
    now = new Date().toISOString(),
    chatId = messageId(),
    ref = {
      memberId: i.memberId,
      role: role,
      round: b.round,
    },
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              memberSummaries: (e.memberSummaries || []).map((m) =>
                m === i
                  ? {
                      ...m,
                      sentAt: now,
                    }
                  : m,
              ),
            }
          : e,
      ),
    };
  next = pushMessages(next, t, [
    {
      id: chatId,
      author: author,
      recipient: 'all',
      system: true,
      kind: 'member-summary',
      replyTo: summaryThreadRoot(b, role, b.round),
      summaryRef: ref,
      memberId: i.memberId,
      memberName: i.name,
      memberRole: role,
      round: b.round,
      text:
        (helper_71(b, role) > 0 ? 'הודעת הסיום עודכנה ל' : 'הודעת סיום נשלחה ל') +
        (USERS[briefAccount(b)]?.full || 'ניהול הלקוח'),
      time: now,
      resolved: true,
    },
    {
      id: messageId(),
      author: author,
      recipient: briefAccount(b),
      system: false,
      summaryStatus: 'pending',
      summarySeq: helper_71(b, role) + 1,
      ...(closedFn_2(b) === author
        ? {
            privateKey: helper_69(b),
          }
        : {}),
      summaryRef: {
        ...ref,
        chatId: chatId,
      },
      memberId: i.memberId,
      memberName: i.name,
      memberRole: role,
      round: b.round,
      text: 'הודעת סיום: ' + (i.note || i.performed || 'סיימתי את העבודה על הבריף.'),
      time: now,
      resolved: false,
    },
  ]);
  let info = (i.info || [briefTraffic(b)]).filter((e) => e !== author);
  return (
    info.length &&
      (next = pushMessages(next, t, [
        {
          id: messageId(),
          author: author,
          recipient: briefAccount(b),
          kind: 'info-notice',
          system: true,
          infoRecipients: info,
          noticeContext: {
            type: 'member-summary',
            role: role,
            target: i.memberId,
          },
          summaryRef: ref,
          memberId: i.memberId,
          memberName: i.name,
          memberRole: role,
          round: b.round,
          text: i.note || '',
          time: now,
          resolved: true,
        },
      ])),
    next
  );
}

export function decideMemberSummary(e, t, role, decision, note, actor) {
  let b = e.briefs.find((e) => e.id === t),
    s = b && memberSummaryFor(b, role),
    c = helper_66(s),
    l = c.find((e) => e.status === 'pending' && approverUser(e.role, e.reviewer) === actor);
  if (!b || !s || !l || s.approval?.status !== 'pending' || b.stage !== 'active' || b.frozen)
    throw Error('הסיכום אינו ממתין לאישורך כרגע.');
  let now = new Date().toISOString(),
    approverName = e.members.find((m) => m.id === l.reviewer)?.name || USERS[actor]?.full || 'הגורם המאשר',
    request = b.messages.filter(
      (m) =>
        m.summaryRef?.approval &&
        m.summaryRef.role === role &&
        m.summaryRef.round === b.round &&
        !m.system &&
        !m.resolved,
    ),
    p = request.findLast((e) => e.recipient === actor) || request.at(-1),
    approval = c.length > 1,
    h = (e) => e.role === l.role && e.reviewer === l.reviewer,
    g = (e, t, extra = {}, i = false, o = false) => {
      let l = c.map((e) => (h(e) ? t : e));
      return {
        ...e,
        memberSummaries: (e.memberSummaries || []).map((m) =>
          m === s
            ? {
                ...m,
                ...extra,
                approval: approval ? changesFn(l) : t,
                ...(approval
                  ? {
                      approvals: l,
                    }
                  : {}),
              }
            : m,
        ),
        messages: e.messages
          .filter(
            (m) =>
              o ||
              !(
                m.noticeContext?.type === 'summary-approval' &&
                m.noticeContext.role === role &&
                m.noticeContext.target === s.memberId
              ),
          )
          .map((m) =>
            m.id === p?.id || (i && request.some((t) => t.id === m.id))
              ? {
                  ...m,
                  resolved: true,
                  resolvedBy: actor,
                  resolvedAt: now,
                }
              : m,
          ),
      };
    };
  if (decision === 'approved') {
    let r = c.map((e) =>
        h(e)
          ? {
              ...e,
              status: 'approved',
              decidedAt: now,
            }
          : e,
      ),
      i = r.every((e) => e.status === 'approved'),
      f = {
        ...e,
        briefs: e.briefs.map((e) => {
          if (e.id !== t) return e;
          let y = g(
              e,
              {
                ...l,
                status: 'approved',
                decidedAt: now,
              },
              {},
              false,
              !i,
            ),
            r = (e) => helper_66(e).find(h),
            all = y.roles
              .filter((e) => y.assignees[e] && y.assignees[e] !== l.reviewer && r(memberSummaryFor(y, e)))
              .every((e) => r(memberSummaryFor(y, e))?.status === 'approved');
          return {
            ...y,
            approvals: all
              ? {
                  ...y.approvals,
                  [helper_52(y, l.role, l.reviewer)]: {
                    status: 'approved',
                    reviewer: l.reviewer,
                    sentAt: l.sentAt,
                    approvedAt: now,
                  },
                }
              : y.approvals,
            history: [...y.history, log(approverName + ' אישר/ה את סיכום הביצוע של ' + s.name)],
          };
        }),
      },
      m = r
        .filter((e) => e.status === 'pending')
        .map((t) => e.members.find((e) => e.id === t.reviewer)?.name || USERS[t.reviewer]?.full || '');
    return (
      (f = pushMessages(f, t, [
        {
          id: messageId(),
          author: actor,
          recipient: 'all',
          system: true,
          kind: 'member-summary',
          replyTo: summaryThreadRoot(b, role, b.round),
          summaryRef: {
            memberId: s.memberId,
            role: role,
            round: b.round,
            approval: true,
          },
          memberId: s.memberId,
          memberName: s.name,
          memberRole: role,
          round: b.round,
          text: 'התוצרים אושרו על ידי ' + approverName + (m.length ? ' · ממתין לאישור ' + m.join(' ו') : ''),
          workflow: {
            type: 'deliverables-approved',
          },
          time: now,
          resolved: true,
        },
      ])),
      (f = {
        ...f,
        briefs: f.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                messages: e.messages.map((e) =>
                  e.id === p?.id
                    ? {
                        ...e,
                        summaryStatus: 'approved',
                      }
                    : e,
                ),
              }
            : e,
        ),
      }),
      i ? routeMemberSummary(f, t, role) : f
    );
  }
  if (!note.trim()) throw Error('יש לפרט מה צריך לתקן.');
  let roleWork = Object.fromEntries(b.roles.map((e) => [e, e === role ? 'working' : roleStatus(b, e)])),
    next = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...g(
                e,
                {
                  ...l,
                  status: 'changes',
                  decidedAt: now,
                  note: note.trim(),
                },
                {
                  needsReview: true,
                },
                true,
              ),
              roleWork: roleWork,
              work: 'working',
              history: [
                ...e.history,
                log(approverName + ' החזיר/ה את סיכום הביצוע של ' + s.name + ' לתיקונים'),
              ],
            }
          : e,
      ),
    };
  return (
    (next = appendMessage(next, t, actor, memberUser(s.memberId), note.trim(), p?.id)),
    sendInfoNotice(
      next,
      t,
      actor,
      [briefTraffic(b)],
      approverName +
        ' ' +
        helper_65(approverName, 'החזיר', 'החזירה') +
        ' את סיכום הביצוע של ' +
        s.name +
        ' · ' +
        helper_55(s.name, role) +
        ' עם הערות לתיקון.',
      {
        type: 'summary-approval',
        role: role,
        target: s.memberId,
      },
    )
  );
}

export function restoreCompletedBrief(e, t, actor = briefAccount(e.briefs.find((b) => b.id === t))) {
  requirePermission(e, actor, 'close');
  let r = e.briefs.find((e) => e.id === t);
  if (!r || !canManageBrief(r, actor) || r.stage !== 'closed')
    throw Error('רק ניהול הלקוח יכול להחזיר בריף מהארכיון.');
  if (r.frozen) throw Error('יש להסיר את ההקפאה לפני החזרת הבריף מהארכיון.');
  let text = USERS[actor].full + ' החזירה את הבריף מהארכיון לבריפים לטיפול, ללא פתיחת סבב חדש.';
  return sendSystemMessage(
    {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              stage: 'completed',
              history: [...e.history, log(text)],
            }
          : e,
      ),
    },
    t,
    actor,
    'traffic',
    text,
  );
}

export function ensureDemoSummaries(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      if (!['active', 'completed', 'closed'].includes(b.stage) || b.splitIds?.length) return b;
      let summaries = [...(b.memberSummaries || [])];
      for (let role of b.roles) {
        let member = e.members.find((m) => m.id === b.assignees[role]);
        if (!member) continue;
        let events = b.messages.filter(
          (m) => m.kind === 'member-status' && m.memberId === member.id && m.round === b.round,
        );
        if (events.some((m) => !m.id.startsWith('demo-status-'))) {
          let firstDone = events.find((m) => m.workStatus === 'done'),
            saved = b.history.some((h) =>
              [' שמר/ה', ' שמר', ' שמרה'].some(
                (n) => h.text === member.name + n + ' סיכום ביצוע לסבב ' + b.round,
              ),
            );
          if (b.stage === 'active' && firstDone && !firstDone.id.startsWith('demo-status-') && !saved) {
            let index = summaries.findIndex(
              (e) =>
                e.role === role &&
                e.memberId === member.id &&
                e.round === b.round &&
                e.sent.endsWith('\nסיכום פיקטיבי לצורך ההדגמה.'),
            );
            index >= 0 && summaries.splice(index, 1);
          }
          continue;
        }
        if (
          roleStatus(b, role) !== 'done' ||
          summaries.some((e) => e.role === role && e.memberId === member.id && e.round === b.round)
        )
          continue;
        let [performed, sent] = {
          ארט: [
            'פותח הכיוון החזותי, הוכנו שתי סקיצות ונבדקו היררכיית הכותרות, צבעוניות ומיקום הלוגו.',
            'מצגת כיוון עיצובי ושתי סקיצות לתצוגה',
          ],
          קופירייטרים: [
            'נכתבו שתי חלופות לכותרת, טקסט משנה והנעה לפעולה. בוצעה הגהה והתאמה לשפה המותגית.',
            'מסמך קופי עם הכותרות והטקסטים להטמעה בעיצוב',
          ],
          סטודיו: [
            'בוצעו התאמות לפי המאסטר, עודכנו הטקסטים ונבדקו יישורים, שוליים וקריאות בפורמטים הנדרשים.',
            'קובצי תצוגה וקובצי מקור של ההתאמות',
          ],
          'טיפול תמונה': [
            'בוצעו ריטוש, ניקוי רקע ותיקוני צבע. נבדקו שילוב התמונה בעיצוב ואיכות הייצוא.',
            'תמונות מעובדות וקובץ מקור בשכבות',
          ],
          מושיין: [
            'הוכנה אנימציה לפי הכיוון שנבחר, עודכנו מעברים ותזמונים ונבדקה קריאות הטקסט לאורך הסרטון.',
            'סרטון תצוגה וקובץ הפרויקט',
          ],
          'דיגיטל · AI': [
            'הוכנו וריאציות דיגיטליות, בוצעו התאמות לפורמטים ונבדקו פרטי התמונה, הטקסט והלוגו.',
            'וריאציות נבחרות וקבצים מותאמים לדיגיטל',
          ],
          'מנהלת הסטודיו': [
            'רוכזו התוצרים ונבדקו שלמות הקבצים, שמות הגרסאות והתאמה לדרישות המסירה.',
            'רשימת תוצרים וסיכום בדיקת הסטודיו',
          ],
        }[role] || ['הושלמה המשימה ונבדקה ההתאמה להנחיות הבריף.', 'התוצרים וסיכום העבודה'];
        (b.client + '' + b.title + b.round,
          summaries.push({
            memberId: member.id,
            name: member.name,
            role: role,
            round: b.round,
            performed: performed,
            sent:
              sent +
              ' הועברו ל' +
              USERS[briefAccount(b)].full +
              ' באמצעות הטראפיק.\nסיכום פיקטיבי לצורך ההדגמה.',
            links: '',
            savedAt: b.completion?.finishedAt || b.history.at(-1)?.time || new Date().toISOString(),
          }));
      }
      return {
        ...b,
        memberSummaries: summaries,
      };
    }),
  };
}

export const DEMO_FICTIVE = '\nסיכום פיקטיבי לצורך ההדגמה.';

export const CLIENT_SLUG = {
  בזק: 'Bezeq',
  לומינה: 'Lumina',
  'נובה מרקט': 'Nova',
  פלאפון: 'Pelephone',
  דנונה: 'Strauss',
  דיסקונט: 'Discount',
  לוגיטק: 'Logitech',
  'פרונטו קפה': 'Pronto',
  פרונטו: 'Pronto',
  'לוגיטק פתרונות': 'Logitech',
};

export function demoFiles(client, role, n) {
  let r = CLIENT_SLUG[client] || 'Brief',
    i = 'https://drive.briefly.demo/' + r + '_' + n + '/';
  return (
    {
      ארט: [r + '_KV_v2.pdf', r + '_Banner_1080x1080.jpg', r + '_Story_1080x1920.png'],
      קופירייטרים: [r + '_Copy_v3.docx', r + '_Headlines.pdf'],
      סטודיו: [r + '_Adapts.zip', r + '_Print_Ready.pdf', r + '_Preview.jpg'],
      'טיפול תמונה': [r + '_Retouch.psd', r + '_Final.jpg'],
      מושיין: [r + '_Motion_15s.mp4', r + '_Motion_Project.zip'],
      'דיגיטל · AI': [r + '_AI_Variations.zip', r + '_Selected.png'],
      'מנהל קריאייטיב': [r + '_Concept_Deck.pdf'],
      'מנהלת הסטודיו': [r + '_Delivery_List.xlsx'],
    }[role] || [r + '_Delivery.pdf']
  )
    .map((e) => (/^https?:/.test(e) ? e : i + e))
    .join('\n');
}

export function demoNote(account, role) {
  let n = (account || '').split(' ')[0];
  return (
    {
      ארט:
        'היי ' +
        n +
        ', מצרף את הכיוון החזותי והסקיצות. אשמח שתעברי ותגידי אם יש משהו שהלקוח יאהב יותר, ואז אפתח אותו.',
      קופירייטרים:
        'היי ' + n + ', הטקסטים מוכנים בשתי חלופות. אם הלקוח מעדיף טון אחר אשמח לדעת לפני שאני ממשיך.',
      סטודיו: 'היי ' + n + ', כל ההתאמות מוכנות ובדוקות לפי המאסטר. הקבצים הפתוחים בתיקייה.',
      'טיפול תמונה': 'היי ' + n + ', הריטושים מוכנים. יש גם גרסה עם רקע בהיר אם תרצו.',
      מושיין: 'היי ' + n + ', האנימציה מוכנה בגרסת 15 שניות. אפשר לקצר ל-6 שניות אם צריך.',
      'דיגיטל · AI': 'היי ' + n + ', בחרתי את הווריאציות החזקות והתאמתי אותן לפורמטים של הדיגיטל.',
    }[role] || 'היי ' + n + ', העבודה הושלמה והחומרים מצורפים.'
  );
}

export function enrichSummary(b, t, n, finished) {
  if (
    !t.sent.endsWith(DEMO_FICTIVE) &&
    (t.info ||
      b.history.some(
        (h) =>
          h.text.startsWith(t.name + ' ') &&
          /^(שמר|שמרה|שמר\/ה|שלח|שלחה|שלח\/ה) סיכום ביצוע/.test(h.text.slice(t.name.length + 1)),
      ))
  )
    return t;
  let account = USERS[briefAccount(b)]?.full || '',
    next = t;
  if (
    (t.sent.endsWith(DEMO_FICTIVE) &&
      (next = {
        ...next,
        sent: t.sent.slice(0, -28),
      }),
    next.note ||
      (next = {
        ...next,
        note: demoNote(account, t.role),
      }),
    next.links ||
      (next = {
        ...next,
        links: demoFiles(b.client, t.role, b.id),
      }),
    !next.approval && finished)
  ) {
    let role = approvalRoles(b).find((n) => helper_29(b, t.role).includes(n)),
      reviewer = role && helper_30(b, t.role, role);
    if (role && reviewer && reviewer !== t.memberId && n.members.some((m) => m.id === reviewer)) {
      let e = new Date(Date.parse(t.savedAt) + 60 * 6e4).toISOString();
      next = {
        ...next,
        approval: {
          role: role,
          reviewer: reviewer,
          status: 'approved',
          sentAt: t.savedAt,
          decidedAt: e,
        },
        sentAt: next.sentAt || new Date(Date.parse(e) + 5 * 6e4).toISOString(),
      };
    }
  }
  return (
    !next.sentAt &&
      !next.approval &&
      (next = {
        ...next,
        sentAt: next.savedAt,
      }),
    next
  );
}

export function enrichDemoSummaries(e) {
  let changed = false,
    briefs = e.briefs.map((b) => {
      let finished = ['completed', 'closed'].includes(b.stage),
        sums = (b.memberSummaries || []).map((i) => {
          let a = enrichSummary(b, i, e, finished || i.round < b.round);
          return (a !== i && (changed = true), a);
        }),
        fixCompletion = (r) => {
          let rows = r.memberSummaries;
          if (!rows?.length) {
            rows = b.roles
              .map((role) => {
                let m = e.members.find((e) => e.id === b.assignees[role]);
                return m
                  ? {
                      memberId: m.id,
                      name: m.name,
                      role: role,
                      round: r.round,
                      performed: '',
                      sent: '',
                      links: '',
                      savedAt: r.finishedAt,
                    }
                  : null;
              })
              .filter(Boolean);
            let t = (role) => sums.find((t) => t.role === role && t.round === r.round);
            rows = rows.map(
              (e) =>
                t(e.role) || {
                  ...e,
                  performed: r.performed.split('\n').filter(Boolean)[0] || 'העבודה הושלמה לפי הבריף.',
                  sent: (r.sent || 'התוצרים').split('\n').filter(Boolean)[0],
                },
            );
          }
          let enriched = rows.map((t) => enrichSummary(b, t, e, true)),
            notes =
              r.notes && r.notes !== 'סבב לדוגמה למצגת.'
                ? r.notes
                : 'החומרים הועברו לניהול הלקוח לבדיקה מול הלקוח. אם נדרש סבב נוסף אשמח לקבל את ההערות עד סוף השבוע.';
          return JSON.stringify(enriched) !== JSON.stringify(r.memberSummaries) || notes !== r.notes
            ? ((changed = true),
              {
                ...r,
                memberSummaries: enriched,
                notes: notes,
              })
            : r;
        },
        completion = b.completion ? fixCompletion(b.completion) : b.completion,
        s = b.completionHistory?.map(fixCompletion);
      return {
        ...b,
        memberSummaries: b.memberSummaries ? sums : b.memberSummaries,
        completion: completion,
        completionHistory: s,
      };
    });
  return changed
    ? {
        ...e,
        briefs: briefs,
      }
    : e;
}

export function ensureDemoFreezeRequests(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      if (!b.frozen) return b;
      let existing = freezeFormValues(b.freezeReason);
      if (existing.reason.trim() && (existing.required.trim() || !b.freezeReason.startsWith('סיבת ההקפאה: ')))
        return b;
      let officeMeals = b.title.includes('ארוחות למשרד'),
        reason =
          existing.reason.trim() ||
          (officeMeals
            ? 'הלקוח עדכן את הרכב ארוחות המשרד ואת מחיר המבצע. חסרים מחירון מאושר ותמונות של המנות החדשות, ולכן אין להמשיך בקופי ובעיצוב.'
            : 'חסרים אישור לקוח למסרים וחומרי עבודה מעודכנים עבור ' +
              b.client +
              ' · ' +
              b.title +
              '. העבודה נעצרה כדי למנוע ביצוע לפי מידע לא סופי.'),
        required =
          existing.required.trim() ||
          (officeMeals
            ? 'יש לקבל מהלקוח רשימת מנות ומחירים סופית, תוקף המבצע ותמונות מאושרות. יש לעדכן את הבריף, לצרף את החומרים ולשלוח לטראפיק האחראית לבדיקה. הצוותים ימשיכו לעבוד רק לאחר אישור הטראפיק וביטול ההקפאה.'
            : 'יש להשלים אישור לקוח בכתב למסרים ולתוצרים, לצרף חומרים סופיים ולאשר מועד הגשה מעודכן. יש לשלוח את הבריף המעודכן לטראפיק האחראית לבדיקה. חידוש העבודה יתבצע רק לאחר אישור הטראפיק וביטול ההקפאה.');
      return {
        ...b,
        freezeReason: 'סיבת ההקפאה: ' + reason + '\nמה נדרש: ' + required,
      };
    }),
  };
}

export function personalizeDemoMessage(b, m) {
  return b.demoKey?.startsWith('studio-portfolio-') &&
    m.id === b.demoKey + '-reply' &&
    m.text === 'בדקתי את הפורמטים והשלמתי את ההתאמות. אפשר לעבור על התוצרים לקראת מסירה?'
    ? {
        ...m,
        text: `סיימתי את ההתאמות של ${b.title}. אפשר לעבור על התוצרים לקראת מסירה?`,
      }
    : b.demoKey?.startsWith('creative-portfolio-') &&
        m.id === b.demoKey + '-delivery' &&
        m.text === 'העדכונים בוצעו והתוצרים מוכנים לבדיקה. שמרתי גם את קובצי המקור.'
      ? {
          ...m,
          text: `סיימתי את העבודה על ${b.title}. התוצרים וקובצי המקור מוכנים לבדיקה.`,
        }
      : m;
}

export function demoWorkDates() {
  let out = [dateAt(0).slice(0, 10)];
  for (let t = 1; out.length < 8 && t < 20; t++) {
    let n = dateAt(t).slice(0, 10),
      r = new Date(n + 'T12:00:00').getDay();
    r !== 5 && r !== 6 && out.push(n);
  }
  return out;
}

export function ensureDemoDailyDistribution(e) {
  if (e.demoDailyDistributionVersion === 3) return e;
  let dates = demoWorkDates(),
    active = e.briefs.filter((b) => b.stage === 'active' && !b.splitIds?.length),
    assigned = new Map(),
    state = (b) =>
      b.work === 'done' || (b.roles.length > 0 && b.roles.every((t) => b.roleWork?.[t] === 'done'))
        ? 'done'
        : b.work === 'working' || Object.values(b.roleWork || {}).some((v) => v === 'working' || v === 'done')
          ? 'working'
          : 'waiting',
    plan = [
      [4, 6, 2],
      [3, 5, 3],
      [2, 3, 3],
      [0, 2, 3],
    ];
  for (let owner of ['traffic', 'traffic2']) {
    let mine = active
        .filter((b) => briefTraffic(b) === owner)
        .sort((e, b) => e.deadline.localeCompare(b.deadline) || e.priority - b.priority || e.id - b.id),
      pools = {
        done: mine.filter((b) => state(b) === 'done'),
        working: mine.filter((b) => state(b) === 'working'),
        waiting: mine.filter((b) => state(b) === 'waiting'),
      };
    (plan.forEach((counts, day) =>
      ['done', 'working', 'waiting'].forEach((n, i) =>
        pools[n].splice(0, counts[i]).forEach((b) => assigned.set(b.id, day)),
      ),
    ),
      pools.done.forEach((b) => assigned.set(b.id, 0)),
      pools.working.forEach((b, t) => assigned.set(b.id, t % 3 == 2 ? 4 : 1)),
      pools.waiting.forEach((b, t) => assigned.set(b.id, t % 3 == 0 ? 4 : 5 + (t % 3))));
  }
  let snapshots = {
      ...e.demoScheduleSnapshot,
    },
    briefs = e.briefs.map((b) => {
      let offset = assigned.get(b.id);
      if (offset === void 0) return b;
      let priorityDate = dates[Math.min(offset, dates.length - 1)],
        deadline = b.deadline.slice(0, 10) < priorityDate ? priorityDate + b.deadline.slice(10) : b.deadline;
      return (
        (snapshots[String(b.id)] = {
          ...snapshots[String(b.id)],
          deadline: deadline,
          priorityDate: priorityDate,
          revisionDeadline: b.revision?.content.deadline,
          manualPriority: false,
        }),
        {
          ...b,
          priorityDate: priorityDate,
          deadline: deadline,
          memberPlanDates: void 0,
        }
      );
    });
  return {
    ...e,
    briefs: briefs,
    demoScheduleSnapshot: snapshots,
    demoDailyDistributionVersion: 3,
  };
}

export function finishDemoNormalization(e) {
  let normalized = frozenFn(
      traffic2Fn(
        novaReelsFn(
          tapuSummerFn(
            renameDemoClient(
              closedFn(
                ensureYanivFutureExamples(
                  ensureWorkPlanSeparation(
                    ensureDemoPriorityMix(
                      ensureOversightChats(
                        oversightPendingFn(ensureOversightExamples(ensureWorkloadExamples(e))),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
    briefs = normalized.briefs.map((original) => {
      let extraDemoReview =
          ['noa-expanded-garden-lighting', 'presentation-rounds-logitech-digital'].includes(
            original.demoKey || '',
          ) &&
          original.studioReview?.status === 'pending' &&
          original.studioReview.reviewer === 'yaniv',
        b = extraDemoReview
          ? {
              ...original,
              studioReview: void 0,
            }
          : original,
        r =
          b.demoKey === 'keren-team-paybox-students' && b.stage === 'pending' && !b.approvers?.length
            ? {
                ...b,
                approvers: ['מנהל קריאייטיב'],
                informed: ['מנהל סושיאל'],
              }
            : b,
        duplicateTitle =
          r.demoKey === 'creative-portfolio-art-demo-5-0' && r.title === 'שפה חזותית למבצע סוף השבוע'
            ? 'שפה חזותית למבצע סוף השבוע · גרסת סטורי'
            : r.demoKey === 'creative-portfolio-copy-demo-4-0' && r.title === 'מסרים לקמפיין המועדון'
              ? 'מסרים לקמפיין המועדון · גרסת דיוור'
              : null,
        frozenWaitingDemo =
          r.frozen && r.work === 'waiting' && (r.id === 4334 || r.demoKey === 'noa-expanded-young-savers');
      return {
        ...r,
        ...(duplicateTitle
          ? {
              title: duplicateTitle,
            }
          : {}),
        work: frozenWaitingDemo ? 'working' : r.work,
        roleWork: frozenWaitingDemo
          ? Object.fromEntries(r.roles.map((role) => [role, 'working']))
          : r.roleWork,
        messages: r.messages
          .filter(
            (m) =>
              !extraDemoReview ||
              !['noa-review-', 'presentation-rounds-logitech-digital-review'].some((prefix) =>
                m.id.startsWith(prefix),
              ),
          )
          .map((m) =>
            m.kind === 'brief-receipt'
              ? {
                  ...m,
                  kind: 'info-notice',
                  system: true,
                  recipient: 'all',
                  infoRecipients: [briefTraffic(r)],
                  resolved: true,
                  text: (m.memberName || USERS[m.author]?.full || 'בעל התפקיד') + ' אישר את קבלת הבריף.',
                }
              : duplicateTitle && m.id === r.demoKey + '-briefing'
                ? {
                    ...m,
                    text: m.text.replace(r.title, duplicateTitle),
                  }
                : m,
          )
          .map((m) =>
            personalizeDemoMessage(
              {
                ...r,
                title: duplicateTitle || r.title,
              },
              m,
            ),
          ),
      };
    }),
    noaCompleted = briefs
      .filter((b) => briefAccount(b) === 'account2' && b.stage === 'completed' && !b.splitIds?.length)
      .sort(
        (e, b) => Date.parse(b.completion?.finishedAt || '') - Date.parse(e.completion?.finishedAt || ''),
      ),
    seenByNoa = new Set(normalized.completedSeen?.account2 || []),
    unreadDemo = noaCompleted.filter((b) => !!b.demoKey && !seenByNoa.has(completedKey(b))),
    completedSeen =
      unreadDemo.length > 2
        ? {
            ...normalized.completedSeen,
            account2: [...seenByNoa, ...unreadDemo.slice(2).map(completedKey)],
          }
        : normalized.completedSeen;
  return initializeAnalytics(
    repairDemoWorkTimes(
      ensureTrafficReminderExamples({
        ...normalized,
        briefs: briefs,
        completedSeen: completedSeen,
      }),
    ),
  );
}

export function ensureOversightExamples(e) {
  if (e.oversightExamplesSeeded) return e;
  let t = (e) => new Date(Date.now() - e * 36e5).toISOString(),
    briefs = [...e.briefs],
    next = Math.max(e.nextId, ...briefs.map((b) => b.id + 1)),
    add = (key, brief) => {
      briefs.some((b) => b.demoKey === key) || briefs.push(brief);
    },
    number = () => next++,
    receiptId = number(),
    receiptKey = 'oversight-bezeq-fiber';
  add(receiptKey, {
    ...newBrief(receiptId),
    demoKey: receiptKey,
    client: 'בזק',
    title: 'מהלך סיבים לבית · מודעות שכונתיות',
    accountId: 'account2',
    trafficId: 'traffic2',
    department: 'creative',
    roles: ['ארט'],
    assignees: {
      ארט: 'yaniv',
    },
    roleTasks: {
      ארט: 'לפתח התאמות של המודעה למסרים בכל שכונה.',
    },
    roleWork: {
      ארט: 'waiting',
    },
    stage: 'active',
    work: 'waiting',
    deadline: dateAt(1, '15:00'),
    priority: 7.4,
    background: 'הרחבת פריסת הסיבים לבתים בשכונות החדשות.',
    task: 'להתאים את המודעה המקומית ולבדוק קריאות יתרונות השירות.',
    deliverables: 'שלוש מודעות דיגיטל לפי שכונה.',
    roundApprovals: [
      {
        round: 1,
        approvedAt: t(6),
        actor: 'traffic2',
      },
    ],
    history: [
      {
        time: t(6),
        text: 'דנה לוין אישרה את שיבוץ יניב',
      },
      {
        time: t(5),
        text: 'יניב אישר את קבלת הבריף',
      },
    ],
    messages: [
      {
        id: receiptKey + '-brief',
        author: 'traffic2',
        recipient: 'art',
        text: 'יניב, הלקוח אישר את הפריסה. שלוש ההתאמות למודעות השכונתיות מוכנות לעבודה.',
        time: t(6),
        resolved: true,
        resolvedAt: t(5),
        resolvedBy: 'art',
      },
      {
        id: receiptKey + '-receipt',
        author: 'art',
        recipient: 'all',
        kind: 'info-notice',
        system: true,
        infoRecipients: ['traffic2'],
        text: 'יניב אישר את קבלת הבריף.',
        time: t(5),
        resolved: true,
      },
      {
        id: receiptKey + '-detail',
        author: 'art',
        recipient: 'traffic2',
        text: 'קיבלתי. אתחיל מהשכונה שבה המבצע מסתיים ראשון ואעלה סקיצה לבדיקתך.',
        time: t(4.8),
        resolved: true,
        resolvedAt: t(4.5),
        resolvedBy: 'traffic2',
      },
      {
        id: receiptKey + '-response',
        author: 'traffic2',
        recipient: 'all',
        text: 'מצוין. נועה אישרה שהמחירים והקישור לעמוד הנחיתה סופיים.',
        time: t(4.5),
        resolved: true,
      },
    ],
  });
  let returnedId = number(),
    l = 'oversight-lumina-weekend';
  add(l, {
    ...newBrief(returnedId),
    demoKey: l,
    client: 'לומינה',
    title: 'מבצעי סופשבוע',
    accountId: 'account',
    trafficId: 'traffic',
    stage: 'returned',
    work: 'waiting',
    deadline: dateAt(2, '16:00'),
    priority: 11.3,
    background: 'הטבת סוף שבוע לקולקציית התאורה.',
    task: 'לעדכן מסרים ומחירים לפני שיבוץ העיצוב.',
    deliverables: 'מודעת רשת וסטורי.',
    feedback: 'יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',
    completionRequest: {
      text: 'יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',
      requestedBy: 'traffic',
      requestedAt: t(27),
    },
    history: [
      {
        time: t(31),
        text: 'רעות ברק שלחה את הבריף לטראפיק',
      },
      {
        time: t(27),
        text: 'מאיה רוזן החזירה את הבריף להשלמות',
      },
    ],
    messages: [
      {
        id: l + '-request',
        author: 'account',
        recipient: 'traffic',
        text: 'מאיה, מחיר ההטבה עדיין בבדיקת הלקוח. האם אפשר להתחיל עם המבנה הקיים?',
        time: t(31),
        resolved: true,
        resolvedAt: t(27),
        resolvedBy: 'traffic',
      },
      {
        id: l + '-return',
        author: 'traffic',
        recipient: 'account',
        kind: 'brief-return',
        text: 'הבריף הוחזר להשלמות: יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',
        time: t(27),
        resolved: false,
      },
    ],
  });
  for (let [client, n, hoursAgo] of [
    ['נובה מרקט', 'תצוגת מועדון לקוחות', 44],
    ['דיסקונט', 'דיוור הטבות לסתיו', 39],
  ]) {
    let o = number(),
      key = 'oversight-pending-' + o,
      when = t(hoursAgo / 60);
    add(key, {
      ...newBrief(o),
      demoKey: key,
      client: client,
      title: n,
      accountId: 'account',
      trafficId: 'traffic',
      stage: 'pending',
      work: 'waiting',
      deadline: dateAt(1, '17:00'),
      priority: 12 + o / 1e5,
      background: 'מהלך לקוח חדש שממתין לבדיקת היקף העבודה.',
      task: 'לאשר את המסרים ולשבץ צוות מתאים.',
      deliverables: 'מודעה דיגיטלית והתאמה למובייל.',
      history: [
        {
          time: when,
          text: 'רעות ברק שלחה את הבריף לאישור טראפיק',
        },
      ],
      messages: [
        {
          id: key + '-message',
          author: 'account',
          recipient: 'traffic',
          text: 'מאיה, הבריף המעודכן נשלח לבדיקה. החומרים ומועד ההגשה סוכמו עם הלקוח.',
          time: when,
          resolved: false,
        },
      ],
    });
  }
  return {
    ...e,
    briefs: briefs,
    nextId: next,
    oversightExamplesSeeded: true,
  };
}

export const discountAutumnBenefitsValue = 'discount-autumn-benefits';

export function oversightPendingFn(e) {
  let t =
    e.briefs.find((e) => e.linkGroup === discountAutumnBenefitsValue && e.rowDept !== 'סושיאל') ||
    e.briefs.find(
      (e) => e.demoKey?.startsWith('oversight-pending-') && e.client === 'דיסקונט' && e.stage === 'pending',
    );
  if (!t) return e;
  let n = 'linked-pending-discount-autumn-social';
  if (t.linkGroup === discountAutumnBenefitsValue && e.briefs.some((e) => e.demoKey === n)) return e;
  let r = displayBriefNumber(t),
    i = e.briefs.map((e) =>
      e.id !== t.id || e.linkGroup
        ? e
        : {
            ...e,
            linkGroup: discountAutumnBenefitsValue,
            briefNumber: r,
            title: 'הטבות לסתיו',
            rowDept: 'קריאייטיב',
            actions: ['קונספטים'],
            background: 'מהלך הטבות לסתיו ללקוחות הבנק: דיוור, מודעות דיגיטל ותוכן לרשתות.',
            task: 'לפתח קונספט להטבות הסתיו ולהציג את ההטבה המרכזית בשפה פשוטה.',
            deliverables: 'מודעה דיגיטלית והתאמה למובייל.',
          },
    );
  if (i.some((e) => e.demoKey === n))
    return {
      ...e,
      briefs: i,
    };
  let a = Math.max(e.nextId, ...i.map((e) => e.id + 1)),
    o = new Date(Date.parse(t.history.at(-1)?.time || new Date().toISOString()) + 6e4).toISOString(),
    s = {
      ...newBrief(a),
      demoKey: n,
      linkGroup: discountAutumnBenefitsValue,
      briefNumber: r,
      client: 'דיסקונט',
      title: 'הטבות לסתיו',
      accountId: t.accountId,
      trafficId: t.trafficId,
      department: 'creative',
      rowDept: 'סושיאל',
      actions: ['תוצרי סושיאל'],
      roles: ['יוצרי תוכן'],
      roleTasks: {
        'יוצרי תוכן': 'להפיק סטוריז ופוסט להטבות הסתיו, לפי הקונספט שיאושר בקריאייטיב.',
      },
      stage: 'pending',
      work: 'waiting',
      deadline: t.deadline,
      priority: t.priority + 0.001,
      background: 'מהלך הטבות לסתיו ללקוחות הבנק: דיוור, מודעות דיגיטל ותוכן לרשתות.',
      task: 'להפיק תוכן לרשתות להטבות הסתיו.',
      deliverables: 'שלושה סטוריז ופוסט פיד.',
      history: [
        {
          time: o,
          text: 'רעות ברק שלחה את הבריף לאישור טראפיק',
        },
      ],
      messages: [],
    };
  return {
    ...e,
    briefs: [...i, s],
    nextId: a + 1,
  };
}

export const value_31 = [
  [
    {
      name: 'הערות_לקוח.pdf',
    },
    {
      name: 'באנר ראשי בפיגמה',
      link: true,
    },
    {
      name: 'תמונות_מוצר_סבב_ראשון_2026.zip',
    },
    {
      name: 'לוגו_מועדון.ai',
    },
    {
      name: 'סטורי_9x16.png',
    },
    {
      name: 'פיד_1x1.jpg',
    },
    {
      name: 'תסריט_סרטון.doc',
    },
    {
      name: 'תקציב_מדיה.xls',
    },
    {
      name: 'סרטון_15s.mp4',
    },
  ],
  [
    {
      name: 'הנחיות_לקוח.pdf',
    },
    {
      name: 'מסמך_מיתוג_מעודכן.pdf',
    },
    {
      name: 'לוח השראה בפיגמה',
      link: true,
    },
  ],
  [
    {
      name: 'צילום_מוצר_מאושר.jpg',
    },
    {
      name: 'קריינות_סופית.wav',
    },
  ],
];

export function closedFn(e) {
  let t = Date.now(),
    n = e.briefs
      .filter(
        (e) =>
          !['closed', 'completed', 'draft'].includes(e.stage) &&
          e.messages.some((t) => t.id === 'round-chat-' + e.id + '-1-0'),
      )
      .sort(
        (e, n) => Math.abs(Date.parse(e.deadline) - t) - Math.abs(Date.parse(n.deadline) - t) || e.id - n.id,
      )
      .slice(0, value_31.length)
      .map((e) => e.id);
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      let t = n.indexOf(e.id),
        r = t >= 0 ? value_31[t] : void 0;
      return e.messages.some((t) => t.files || (r && t.id === 'round-chat-' + e.id + '-1-0'))
        ? {
            ...e,
            messages: e.messages.map((t) =>
              t.id === 'round-chat-' + e.id + '-1-0' && r
                ? {
                    ...t,
                    files: r,
                  }
                : t.files && t.id.startsWith('round-chat-')
                  ? {
                      ...t,
                      files: void 0,
                    }
                  : t,
            ),
          }
        : e;
    }),
  };
}

export function ensureOversightChats(e) {
  if (e.oversightChatsSeeded) return e;
  let prompts = {
      ארט: [
        'הצילום הסופי של המוצר כבר אושר, או שכדאי לבנות את הסקיצה עם תמונת מקום?',
        'הצילום המאושר צורף לבריף. כדאי להתחיל ממנו כדי שלא נצטרך להחליף קומפוזיציה בסיום.',
      ],
      קופירייטרים: [
        'האם להדגיש את ההטבה או את היתרון של השירות בכותרת הראשונה?',
        'הלקוח ביקש שהיתרון יוביל. את ההטבה נציין בטקסט המשנה עם התוקף המאושר.',
      ],
      סטודיו: [
        'יש אישור סופי למחיר ולשורת התנאים לפני סגירת הפורמטים?',
        'כן, ניהול הלקוח אישר את המחיר בקובץ האחרון. נבדוק יחד את הפורמט הקטן לפני ייצוא.',
      ],
      'טיפול תמונה': [
        'איזה צילום הוא הרפרנס לאיזון הצבעים של כל הסדרה?',
        'הצילום הראשון בתיקיית החומרים אושר כרפרנס. עדכני אותי אם אחד הקבצים חסר.',
      ],
      מושיין: [
        'הקריינות נעולה? שינוי שלה ישפיע על תזמון הכותרות.',
        'הגרסה המצורפת היא הסופית. אפשר להתחיל אנימציה ולשלוח בדיקת תזמון קצרה לפני ייצוא.',
      ],
      'דיגיטל · AI': [
        'יש מגבלות לשינוי הרקע סביב המוצר כדי לשמור על דיוק האריזה?',
        'כן. משאירים את הצילום והמוצר כפי שאושרו, ומחליפים רק את סביבת הרקע.',
      ],
    },
    briefs = e.briefs.map((b) => {
      if (
        !b.demoKey?.startsWith('workload-20260926-') ||
        !b.demoKey.endsWith('-0') ||
        b.messages.some((m) => m.id.startsWith('oversight-chat-'))
      )
        return b;
      let memberId = Object.values(b.assignees)[0],
        member = e.members.find((m) => m.id === memberId),
        pair = prompts[member?.role || ''];
      if (!member || !pair) return b;
      let owner = briefTraffic(b),
        worker = memberUser(memberId),
        c = (e) => new Date(Date.now() - e * 36e5).toISOString(),
        messages = [
          {
            id: 'oversight-chat-' + b.id + '-question',
            author: worker,
            recipient: owner,
            text: pair[0],
            round: b.round,
            time: c(3.5),
            resolved: true,
            resolvedBy: owner,
            resolvedAt: c(2.8),
          },
          {
            id: 'oversight-chat-' + b.id + '-answer',
            author: owner,
            recipient: worker,
            text: pair[1],
            round: b.round,
            time: c(2.8),
            resolved: true,
          },
          {
            id: 'oversight-chat-' + b.id + '-client',
            author: briefAccount(b),
            recipient: 'all',
            text: 'עדכנתי את פרטי הלקוח ומועד ההגשה בבריף. אם משהו לא תואם לחומרים, כתבו כאן לפני המסירה.',
            round: b.round,
            time: c(2.1),
            resolved: true,
          },
        ];
      return {
        ...b,
        messages: [...b.messages, ...messages].sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
      };
    });
  return {
    ...e,
    briefs: briefs,
    oversightChatsSeeded: true,
  };
}

export function plannedWorkDay(work, count) {
  return work === 'done'
    ? (count.done++, 0)
    : work === 'working'
      ? +(count.working++ % 3 == 1)
      : [0, 1, 2, 2][count.waiting++ % 4];
}

export function ensureWorkPlanSeparation(e) {
  if (e.workPlanSeparated) return e;
  let counts = {},
    briefs = [...e.briefs]
      .sort((e, b) => e.priority - b.priority)
      .map((b) => {
        if (b.stage !== 'active' || b.splitIds?.length || b.priorityDate) return b;
        let count = (counts[briefTraffic(b)] ??= {
          waiting: 0,
          working: 0,
          done: 0,
        });
        return {
          ...b,
          priorityDate: dateAt(plannedWorkDay(b.work, count)).slice(0, 10),
        };
      }),
    days = new Map(briefs.map((b) => [b.id, b.priorityDate]));
  return {
    ...e,
    workPlanSeparated: true,
    briefs: e.briefs.map((b) =>
      days.get(b.id)
        ? {
            ...b,
            priorityDate: days.get(b.id),
          }
        : b,
    ),
  };
}

export function ensureDemoPriorityMix(e) {
  if (e.demoPriorityMixSeeded) return e;
  let baseIds = new Set([4330, 4325, 4323, 4321, 4825, 4328, 4329, 4322, 4331, 4334, 4320, 4741]),
    counts = {},
    briefs = e.briefs.map((b) => {
      if (b.stage !== 'active' || b.splitIds?.length || (!b.demoKey && !baseIds.has(b.id)) || b.priorityDate)
        return b;
      let count = (counts[briefTraffic(b)] ??= {
        waiting: 0,
        working: 0,
        done: 0,
      });
      return {
        ...b,
        priorityDate: dateAt(plannedWorkDay(b.work, count)).slice(0, 10),
      };
    }),
    ordered = [...briefs].sort((e, b) => e.priority - b.priority),
    pool = {
      היום: [],
      מחר: [],
      בהמשך: [],
    };
  for (let b of ordered) b.stage === 'active' && !b.splitIds?.length && pool[priorityBucket(b)].push(b);
  let pattern = ['היום', 'מחר', 'היום', 'בהמשך'],
    s = [];
  for (; Object.values(pool).some((items) => items.length);)
    for (let bucket of pattern) {
      let next = pool[bucket].shift();
      next && s.push(next);
    }
  let result = ordered.map((b) => (b.stage === 'active' && !b.splitIds?.length ? s.shift() : b)),
    rank = new Map(result.map((b, index) => [b.id, index]));
  return {
    ...e,
    briefs: briefs.map((b) => ({
      ...b,
      priority: rank.get(b.id),
    })),
    demoPriorityMixSeeded: true,
  };
}

export function repairDemoWorkTimes(e) {
  if (e.demoWorkTimesRepaired) return e;
  let originalIds = [4330, 4325, 4323, 4321, 4825, 4328, 4329, 4322, 4331, 4334, 4320, 4741];
  return {
    ...e,
    demoWorkTimesRepaired: true,
    briefs: e.briefs.map((b) => {
      if (
        (!b.demoKey && !originalIds.includes(b.id)) ||
        !['active', 'completed', 'closed'].includes(b.stage) ||
        b.splitIds?.length
      )
        return b;
      let messages = [...b.messages];
      for (let memberId of new Set(Object.values(b.assignees))) {
        let status = memberStatus(b, memberId),
          member = e.members.find((m) => m.id === memberId);
        if (status === 'waiting' || !member) continue;
        let events = messages.filter(
            (m) => m.kind === 'member-status' && m.memberId === memberId && m.round === b.round,
          ),
          done = events.findLast((m) => m.workStatus === 'done'),
          finishedAt =
            done?.time ||
            currentMemberSummaries(b).find((e) => e.memberId === memberId)?.savedAt ||
            b.completion?.finishedAt,
          approvedAt = b.roundApprovals?.find((e) => e.round === b.round)?.approvedAt,
          end = Math.min(Date.now(), Date.parse(finishedAt || '') || Date.now()),
          approval = Date.parse(approvedAt || '');
        if (!events.some((m) => m.workStatus === 'working')) {
          let start = Number.isFinite(approval) ? Math.min(end, approval + 36e5) : end - 36e5;
          messages.push({
            id: `demo-status-repair-${b.id}-${b.round}-${memberId}-working`,
            author: memberUser(memberId),
            recipient: 'all',
            system: true,
            kind: 'member-status',
            memberId: memberId,
            memberName: member.name,
            memberRole: member.role,
            round: b.round,
            workStatus: 'working',
            text: member.name + ' התחיל/ה עבודה.',
            time: new Date(start).toISOString(),
            resolved: true,
          });
        }
        status === 'done' &&
          !done &&
          messages.push({
            id: `demo-status-repair-${b.id}-${b.round}-${memberId}-done`,
            author: memberUser(memberId),
            recipient: 'all',
            system: true,
            kind: 'member-status',
            memberId: memberId,
            memberName: member.name,
            memberRole: member.role,
            round: b.round,
            workStatus: 'done',
            text: member.name + ' סיים/ה עבודה.',
            time: new Date(end).toISOString(),
            resolved: true,
          });
      }
      return {
        ...b,
        messages: messages.sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
      };
    }),
  };
}

export function ensureWorkloadExamples(e) {
  if (e.workloadExamplesSeeded) return e;
  let plans = {
      ארט: [
        [
          'שפה חזותית למועדון הלקוחות',
          'לפיתוח כיוון חזותי שמציג את יתרונות המועדון באופן פשוט, חם ואנושי.',
          'שתי סקיצות למודעה ומצגת כיוון.',
        ],
        [
          'מודעת השקה לשירות חדש',
          'לבניית היררכיה לכותרת, צילום והנעה לפעולה על בסיס הקופי המאושר.',
          'מאסטר למודעה וסטורי.',
        ],
        [
          'כיוון עיצובי לקמפיין סתיו',
          'לעיצוב עולם גרפי עונתי עם דגש על מוצר מרכזי ויישום בשתי קומפוזיציות.',
          'שתי חלופות עיצוב ופלטת צבעים.',
        ],
        [
          'קונספט חזותי למהלך תדמית',
          'לפיתוח רעיון חזותי שממחיש את הבטחת המותג ויישומו במודעה ובשילוט.',
          'מצגת קונספט ושלוש הדמיות.',
        ],
      ],
      קופירייטרים: [
        [
          'מסרים להשקת שירות דיגיטלי',
          'לכתיבת מסר מוביל שמסביר את השירות והיתרון שלו בשפה ישירה ונגישה.',
          'שלוש כותרות, טקסט מודעה וחמישה CTA.',
        ],
        [
          'תסריט לסרטון תדמית קצר',
          'לכתיבת סרטון בן 20 שניות עם פתיח, יתרון מרכזי וסיום עם הנעה לפעולה.',
          'שתי חלופות תסריט וטקסט קריינות.',
        ],
        [
          'דיוור הטבות ללקוחות חוזרים',
          'לכתיבת דיוור קצר שמציג שלוש הטבות עם כותרות ברורות ותנאי מימוש.',
          'שורת נושא, כותרת וגוף דיוור.',
        ],
        [
          'סדרת פוסטים לחודש הקרוב',
          'לכתיבת ארבעה פוסטים בזוויות שונות ולשמירה על טון מותג אחיד.',
          'ארבעה פוסטים וגרסאות לסטורי.',
        ],
      ],
      סטודיו: [
        [
          'ערכת שילוט לסניפים',
          'להתאמת המאסטר המאושר לשלוש מידות שילוט ובדיקת גלישה, צבעים וקריאות.',
          'שלושה קובצי PDF לדפוס ומקור.',
        ],
        [
          'עמוד מוצר למובייל',
          'לעימוד עמוד מוצר עם תמונה, יתרונות ופרטי רכישה בהתאם למערכת העיצוב.',
          'עיצוב למחשב ולמובייל.',
        ],
        [
          'קטלוג מוצרים עונתי',
          'לעימוד ארבעה עמודים לפי סדר המוצרים המאושר וביצוע הגהת מספרי דגמים.',
          'ארבעה עמודי PDF וקובץ מקור.',
        ],
        [
          'התאמות קמפיין לפרסום דיגיטלי',
          'להכנת שש מידות מהמאסטר ולבדיקת אזורי ביטחון ולוגו בכל פורמט.',
          'שישה באנרים בקובצי JPG ומקור.',
        ],
      ],
      'טיפול תמונה': [
        [
          'ריטוש סדרת צילומי מוצר',
          'לניקוי אבק והחזרי אור ולאיזון צבעים בשישה צילומים לפי הדוגמה המאושרת.',
          'שש תמונות TIFF וקובצי PSD.',
        ],
        [
          'שילוב מוצר בסביבת שימוש',
          'לשילוב צילום המוצר בסביבה המאושרת תוך התאמת פרספקטיבה, אור וצל.',
          'שתי קומפוזיציות וקובצי שכבות.',
        ],
        [
          'הרחבת צילום למודעה רוחבית',
          'להרחבת הרקע משני צדי הצילום ושמירה על אזור נקי לכותרת.',
          'צילום ביחסי 16:9 ו-4:5.',
        ],
        [
          'צריבות לקטלוג החדש',
          'לצריבת שמונה פריטים וליצירת צל אחיד בלי לפגוע בפרטים עדינים.',
          'שמונה קובצי PNG ומקור.',
        ],
      ],
      מושיין: [
        [
          'פתיח מונפש לסדרת תוכן',
          'להנפשת פתיח בן ארבע שניות עם לוגו וכותרת על בסיס המאסטר המאושר.',
          'פתיח רוחבי ואנכי וקובץ פרויקט.',
        ],
        [
          'סרטון הטבות למועדון',
          'להנפשת שלוש הטבות בסרטון בן 15 שניות עם קצב קריא ומסך סיום.',
          'סרטון 1080×1920 וגרסה ריבועית.',
        ],
        [
          'לופ למסכי הסניפים',
          'להכנת לופ בן שמונה שניות שבו הפריים הראשון והאחרון מתחברים בצורה חלקה.',
          'MP4 רוחבי וקובץ פרויקט.',
        ],
        [
          'כתוביות ומעברים לסרטון מוצר',
          'לתזמון כותרות ומעברים לפי הקריינות המאושרת ובדיקת קריאות במובייל.',
          'סרטון בן 20 שניות בשני פורמטים.',
        ],
      ],
      'דיגיטל · AI': [
        [
          'סביבת מוצר לקמפיין חדש',
          'ליצירת שלוש חלופות סביבה סביב צילום המוצר תוך שמירה על צורתו וצבעיו.',
          'שלושה ויזואלים ומאסטר ברזולוציה מלאה.',
        ],
        [
          'ויזואל ראשי לעמוד נחיתה',
          'להכנת ויזואל עם אזור נקי לכותרת והתאמתו לתצוגת מחשב ומובייל.',
          'שני חיתוכים וגרסת מקור.',
        ],
        [
          'סדרת רקעים למהלך עונתי',
          'ליצירת ארבעה רקעים באותה שפה ושמירה על אחידות צבע ואור.',
          'ארבע תמונות 4K.',
        ],
        [
          'הרחבת ספריית ויזואלים',
          'לפיתוח שלוש וריאציות של הכיוון המאושר ובדיקת פרטים ודיוק המוצר.',
          'שלוש חלופות בגודל פוסט וסטורי.',
        ],
      ],
    },
    clients =
      e.organization?.clients.filter(
        (t) =>
          t.active &&
          t.accountIds.some((t) =>
            e.organization?.users.some((e) => e.id === t && e.active && e.role === 'account'),
          ),
      ) || [];
  if (!clients.length) return e;
  let briefs = [...e.briefs],
    next = Math.max(e.nextId, ...briefs.map((b) => b.id + 1)),
    sequence = 0,
    o = e.organization.users.filter(
      (e) => e.active && e.memberId && ['art', 'copy', 'studio'].includes(e.role),
    );
  for (let user of o) {
    let member = e.members.find((m) => m.id === user.memberId),
      templates = member && plans[member.role];
    if (!member || !templates) continue;
    let existing = briefs.filter(
      (b) => b.stage === 'active' && !b.splitIds?.length && Object.values(b.assignees).includes(member.id),
    ).length;
    for (let index = 0; index < Math.max(0, 4 - existing); index++) {
      let demoKey = 'workload-20260926-' + member.id + '-' + index;
      if (briefs.some((b) => b.demoKey === demoKey)) continue;
      let [u, instruction, deliverables] = templates[index % templates.length],
        client = clients[sequence % clients.length],
        accounts = client.accountIds.filter((t) =>
          e.organization.users.some((e) => e.id === t && e.active && e.role === 'account'),
        ),
        accountId = accounts[sequence % accounts.length],
        trafficId = client.trafficId,
        _ = next++,
        work = member.active ? (index % 3 == 1 ? 'working' : index % 3 == 2 ? 'done' : 'waiting') : 'waiting',
        approvedAt = new Date(Date.now() - 6 * 36e5).toISOString(),
        startedAt = new Date(Date.now() - 4 * 36e5).toISOString(),
        now = new Date(Date.now() - 36e5).toISOString(),
        task = 'המשימה: ' + instruction.replace(/^ל/, ''),
        messages = [
          {
            id: demoKey + '-briefing',
            author: trafficId,
            recipient: user.id,
            round: 1,
            text:
              member.name.split(' ')[0] +
              ', ' +
              u +
              ' עבור ' +
              client.name +
              '. ' +
              (member.active
                ? 'החומרים וההנחיות מעודכנים בבריף. אפשר לעדכן כשמתחילים.'
                : 'המשימה שובצה להמשך השבוע וממתינה לחזרתך.'),
            time: approvedAt,
            resolved: work === 'done',
          },
        ];
      for (let status of work === 'done' ? ['working', 'done'] : work === 'working' ? ['working'] : [])
        messages.push({
          id: 'demo-status-' + demoKey + '-' + status,
          author: user.id,
          recipient: 'all',
          system: true,
          kind: 'member-status',
          memberId: member.id,
          memberName: member.name,
          memberRole: member.role,
          round: 1,
          workStatus: status,
          text:
            member.name +
            (status === 'done' ? ' סיים/ה את הביצוע ושמר/ה סיכום.' : ' התחיל/ה עבודה על הבריף.'),
          time: status === 'working' ? startedAt : now,
          resolved: true,
        });
      (briefs.push({
        ...newBrief(_),
        demoKey: demoKey,
        briefNumber: String(_),
        client: client.name,
        accountId: accountId,
        trafficId: trafficId,
        title: u,
        department: ['ארט', 'קופירייטרים'].includes(member.role) ? 'creative' : 'studio',
        roles: [member.role],
        assignees: {
          [member.role]: member.id,
        },
        roleTasks: {
          [member.role]: task,
        },
        roleWork: {
          [member.role]: work,
        },
        stage: 'active',
        work: work,
        priority: Math.max(0, ...briefs.map((b) => b.priority)) + 1,
        deadline: dateAt(member.active ? index % 3 : 3 + index, '16:00'),
        background:
          'מהלך חדש עבור ' +
          client.name +
          ' שנועד לחזק את ההיכרות עם המותג ולהציג את יתרונות המוצרים והשירותים. יש להתבסס על השפה המאושרת ולשמור על מסר פשוט וברור.',
        task: task,
        deliverables: deliverables,
        roundApprovals: [
          {
            round: 1,
            approvedAt: approvedAt,
            actor: trafficId,
          },
        ],
        messages: messages,
        memberSummaries:
          work === 'done'
            ? [
                {
                  memberId: member.id,
                  name: member.name,
                  role: member.role,
                  round: 1,
                  performed: 'הושלמה העבודה לפי הנחיות הבריף ונבדקו התוכן והפורמטים.',
                  sent: deliverables + ' מוכנים לבדיקה פנימית.',
                  links: '',
                  savedAt: now,
                },
              ]
            : [],
        history: [
          {
            time: approvedAt,
            text: 'הבריף אושר ושובץ על ידי ' + USERS[trafficId].full,
          },
        ],
      }),
        sequence++);
    }
  }
  return {
    ...e,
    workloadExamplesSeeded: true,
    briefs: briefs,
    nextId: next,
  };
}

export function ensureStudioWorkExamples(e) {
  if (e.studioExamplesSeeded) return e;
  let plans = {
      סטודיו: [
        {
          title: 'התאמות למבצע סוף השבוע',
          task: 'להתאים את המאסטר המאושר לארבעה גדלי באנרים ולבדוק מחיר, תוקף וקריאות.',
          deliverables: 'ארבעה באנרים וקובץ מקור.',
        },
        {
          title: 'דיוור לחברי המועדון',
          task: 'לעמד דיוור למחשב ולמובייל לפי הקופי המאושר ולהכין תמונות ליישום.',
          deliverables: 'שתי תצוגות דיוור וחבילת תמונות.',
        },
        {
          title: 'שילוט לנקודות המכירה',
          task: 'להטמיע את ההגהה האחרונה ולהכין שלוש מידות שילוט לדפוס.',
          deliverables: 'שלושה קובצי PDF לדפוס וקובצי מקור.',
        },
      ],
      'טיפול תמונה': [
        {
          title: 'ריטוש צילומים לקמפיין השקה',
          task: 'לנקות את הרקע, לתקן החזרי אור ולאזן צבעים בשישה צילומי מוצר לפי הרפרנס המאושר.',
          deliverables: 'שש תמונות ברזולוציה מלאה וקובצי PSD בשכבות.',
        },
        {
          title: 'צריבות לקטלוג הדיגיטלי',
          task: 'לצרוב שמונה צילומי מוצרים, לשמור על פרטים עדינים ולייצר צל אחיד לכל הסדרה.',
          deliverables: 'שמונה קובצי PNG שקופים וקובץ עבודה.',
        },
        {
          title: 'שילוב צילום למודעת תדמית',
          task: 'לשלב את צילום המוצר ברקע המאושר ולעדכן תאורה וצל לפי הערות הארט מסבב 1.',
          deliverables: 'שלוש התאמות למודעה וקובץ PSD מסודר.',
        },
      ],
      מושיין: [
        {
          title: 'סרטון השקה לרשתות',
          task: 'להנפיש את המאסטר לסרטון של 15 שניות עם פתיח, שלושה מסרים ומסך סיום.',
          deliverables: 'סרטון אנכי וריבועי וקובץ פרויקט.',
        },
        {
          title: 'סטוריז מונפשים למבצע',
          task: 'להפיק שלושה סטוריז בני שש שניות עם מחיר והנעה לפעולה, לפי השפה המאושרת.',
          deliverables: 'שלושה סרטוני MP4 בגודל 1080×1920.',
        },
        {
          title: 'תיקוני תזמון לסרטון תדמית',
          task: 'להאריך את הצגת הכותרות ולדייק מעברים ותזמון לוגו בהתאם למשוב מסבב 1.',
          deliverables: 'סרטון של 20 שניות בשני פורמטים וקובץ פרויקט.',
        },
      ],
      'דיגיטל · AI': [
        {
          title: 'וריאציות רקע לקמפיין דיגיטלי',
          task: 'להכין ארבע חלופות רקע ולשלב בהן את צילום המוצר המאושר, תוך בדיקת פרטים, צבעים ולוגו.',
          deliverables: 'ארבע סקיצות JPG וקובצי עבודה.',
        },
        {
          title: 'התאמות ויזואל לעמוד נחיתה',
          task: 'להרחיב את הוויזואל המאושר לתצוגת מחשב ומובייל ולשמור אזור קריא לכותרת.',
          deliverables: 'שני ויזואלים ראשיים ושלוש תמונות משנה.',
        },
        {
          title: 'סדרת ויזואלים לסושיאל',
          task: 'לדייק את שלוש החלופות שנבחרו בסבב הראשון ולבדוק אחידות מוצר וצבעוניות.',
          deliverables: 'שלושה ויזואלים בריבוע ובסטורי וקובצי מקור.',
        },
      ],
    },
    staff = [...e.members, ...EXTRA_MEMBERS.filter((m) => !e.members.some((e) => e.id === m.id))].filter(
      (m) =>
        plans[m.role] &&
        e.organization?.users.some((e) => e.memberId === m.id && e.role === 'studio' && e.active) &&
        !e.briefs.some(
          (b) => b.stage === 'active' && !b.splitIds?.length && Object.values(b.assignees).includes(m.id),
        ),
    ),
    clients =
      e.organization?.clients.filter(
        (t) =>
          t.active &&
          t.accountIds.some((t) =>
            e.organization?.users.some((e) => e.id === t && e.role === 'account' && e.active),
          ),
      ) || [];
  if (!clients.length) return e;
  let briefs = [...e.briefs],
    next = Math.max(e.nextId, ...briefs.map((b) => b.id + 1)),
    priority = Math.max(0, ...briefs.map((b) => b.priority)) + 1;
  for (let [personIndex, member] of staff.entries())
    for (let [index, plan] of plans[member.role].entries()) {
      let demoKey = 'studio-portfolio-' + member.id + '-' + index;
      if (briefs.some((b) => b.demoKey === demoKey)) continue;
      let client = clients[(personIndex * 3 + index) % clients.length],
        accountId = client.accountIds.find((t) =>
          e.organization.users.some((e) => e.id === t && e.role === 'account' && e.active),
        ),
        trafficId = client.trafficId,
        p = next++,
        round = index === 2 ? 2 : 1,
        work = index === 2 ? 'done' : index === 0 && member.active ? 'working' : 'waiting',
        g = (hoursAgo) => new Date(Date.now() - hoursAgo * 36e5).toISOString(),
        approvedAt = g(6),
        finishedAt = g(1),
        author = memberUser(member.id),
        previous = {
          round: 1,
          authorId: trafficId,
          recipientName: USERS[accountId].full,
          team: member.role + ': ' + member.name,
          performed: 'הוכנה גרסה ראשונה והוצגה לבדיקה.',
          sent: 'תצוגה מקדימה הועברה לניהול הלקוח לקבלת משוב הלקוח.',
          links: '',
          notes: 'התקבל משוב לעדכון לקראת מסירה.',
          finishedAt: g(24),
        },
        messages = (
          work === 'done'
            ? ['waiting', 'working', 'done']
            : work === 'working'
              ? ['waiting', 'working']
              : ['waiting']
        ).map((status, n) => ({
          id: 'demo-status-' + demoKey + '-' + status,
          author: author,
          recipient: 'all',
          system: true,
          kind: status === 'waiting' ? 'work-notice' : 'member-status',
          memberId: member.id,
          memberName: member.name,
          memberRole: member.role,
          round: round,
          workStatus: status,
          text:
            member.name +
            (status === 'waiting'
              ? ' שובץ/ה לבריף. העבודה בהמתנה.'
              : status === 'working'
                ? ' התחיל/ה עבודה.'
                : ' סיים/ה עבודה. סיכום הביצוע נשמר בבריף.'),
          time: status === 'done' ? finishedAt : g(6 - n),
          resolved: true,
        }));
      if (
        (messages.push({
          id: demoKey + '-question',
          author: trafficId,
          recipient: author,
          system: false,
          round: round,
          text:
            member.name.split(' ')[0] +
            ', החומרים וההנחיות מעודכנים. אפשר לוודא שהפורמטים ברורים לך לפני המסירה?',
          time: g(2),
          resolved: false,
        }),
        work === 'done')
      ) {
        messages.push({
          id: demoKey + '-reply',
          author: author,
          recipient: trafficId,
          system: false,
          round: round,
          text: 'בדקתי את הפורמטים והשלמתי את ההתאמות. אפשר לעבור על התוצרים לקראת מסירה?',
          time: g(0.5),
          resolved: false,
        });
        let question = messages.find((m) => m.id === demoKey + '-question');
        ((question.resolved = true), (question.resolvedBy = author), (question.resolvedAt = g(0.5)));
      }
      briefs.push({
        ...newBrief(p),
        demoKey: demoKey,
        client: client.name,
        accountId: accountId,
        trafficId: trafficId,
        title: plan.title,
        department: 'studio',
        roles: [member.role],
        assignees: {
          [member.role]: member.id,
        },
        roleTasks: {
          [member.role]: plan.task,
        },
        roleWork: {
          [member.role]: work,
        },
        work: work,
        stage: 'active',
        round: round,
        priority: priority++,
        deadline: dateAt(index === 0 ? +!member.active : index === 1 ? 1 : 3 + (personIndex % 3), '18:00'),
        background:
          'המשך המהלך עבור ' +
          client.name +
          ' על בסיס השפה והחומרים המאושרים. בריף לדוגמה להמחשת עבודת הסטודיו.',
        task: plan.task,
        deliverables: plan.deliverables,
        request: round === 2 ? 'סבב תיקונים' : 'בריף חדש',
        completionHistory: round === 2 ? [previous] : [],
        previousSummary: round === 2 ? completionText(previous) : '',
        memberSummaries:
          work === 'done'
            ? [
                {
                  memberId: member.id,
                  name: member.name,
                  role: member.role,
                  round: round,
                  performed: 'הוטמעו הערות הסבב הקודם ונבדקו הפורמטים, הקריאות ואיכות הייצוא.',
                  sent: plan.deliverables + ' הוכנו לבדיקת הטראפיק.',
                  links: '',
                  savedAt: finishedAt,
                },
              ]
            : [],
        roundApprovals: [
          ...(round === 2
            ? [
                {
                  round: 1,
                  approvedAt: g(30),
                  actor: trafficId,
                },
              ]
            : []),
          {
            round: round,
            approvedAt: approvedAt,
            actor: trafficId,
          },
        ],
        messages: messages,
        history: [
          {
            time: approvedAt,
            text: 'הבריף אושר ושובץ על ידי ' + USERS[trafficId].full,
          },
          ...(work === 'done'
            ? [
                {
                  time: finishedAt,
                  text: member.name + ' סיים/ה עבודה ושמר/ה סיכום ביצוע.',
                },
              ]
            : []),
        ],
      });
    }
  return {
    ...e,
    studioExamplesSeeded: true,
    briefs: briefs,
    nextId: next,
  };
}

export function activeFn(e) {
  if (e.managerExamplesSeeded) return e;
  let t = {
      'מנהלת סטודיו AI': [
        {
          title: 'קונספט ויזואלי מבוסס AI לקמפיין',
          task: 'לבנות כיוון ויזואלי ראשי בכלי AI, להגדיר שפת צילום ותאורה ולהכין לוח השראה לצוות.',
          deliverables: 'לוח השראה ושלושה ויזואלים מובילים.',
        },
        {
          title: 'סרטון השקה משולב AI',
          task: 'לתכנן ולהוביל הפקת סרטון קצר המשלב תמונות AI ומושן, כולל חלוקת עבודה בין יוצרי ה-AI והווידאו.',
          deliverables: 'סטוריבורד, תוכנית עבודה וגרסה ראשונה לסרטון.',
        },
        {
          title: 'בדיקת איכות לסדרת ויזואלים',
          task: 'לעבור על סדרת הוויזואלים שהוכנה, לדייק אחידות מוצר וצבע ולאשר לפני מסירה.',
          deliverables: 'סדרה מאושרת וקובץ הערות.',
        },
      ],
      'מנהל סושיאל': [
        {
          title: 'גאנט סושיאל לרבעון',
          task: 'לבנות גאנט פרסומים לרבעון לפי אבני הדרך של הלקוח, כולל חלוקה לפלטפורמות ולפורמטים.',
          deliverables: 'גאנט רבעוני וקובץ אקסל לעבודה.',
        },
        {
          title: 'מצגת מהלך סושיאל לקמפיין',
          task: 'לבנות מצגת מהלך סושיאל לקמפיין, כולל קונספט, פורמטים, לוח זמנים ודוגמאות לפוסטים.',
          deliverables: 'מצגת מהלך להצגה ללקוח.',
        },
        {
          title: 'תוכנית סושיאל להשקה',
          task: 'להכין תוכנית סושיאל להשקה ולהציג אותה ללקוח, כולל יעדים, מסרים ותקציב קידום.',
          deliverables: 'תוכנית סושיאל ומצגת הצגה.',
        },
      ],
    },
    n = {
      'מנהלת סטודיו AI': 'דיגיטל · AI',
      'מנהל סושיאל': 'מנהל סושיאל',
    },
    r = [...e.members, ...EXTRA_MEMBERS.filter((t) => !e.members.some((e) => e.id === t.id))].filter(
      (n) =>
        t[n.role] &&
        n.active &&
        !e.briefs.some(
          (e) => e.stage === 'active' && !e.splitIds?.length && Object.values(e.assignees).includes(n.id),
        ),
    ),
    i =
      e.organization?.clients.filter(
        (t) =>
          t.active &&
          t.accountIds.some((t) =>
            e.organization?.users.some((e) => e.id === t && e.role === 'account' && e.active),
          ),
      ) || [];
  if (!i.length) return e;
  let a = [...e.briefs],
    o = Math.max(e.nextId, ...a.map((e) => e.id + 1)),
    s = Math.max(0, ...a.map((e) => e.priority)) + 1;
  for (let [c, l] of r.entries())
    for (let [r, u] of t[l.role].entries()) {
      let t = 'manager-portfolio-' + l.id + '-' + r,
        d = n[l.role],
        f = l.role === 'מנהל סושיאל';
      if (a.some((e) => e.demoKey === t)) continue;
      let p = i[(c * 3 + r) % i.length],
        m = p.accountIds.find((t) =>
          e.organization.users.some((e) => e.id === t && e.role === 'account' && e.active),
        ),
        h = p.trafficId,
        g = o++,
        _ = r === 2 ? 2 : 1,
        v = r === 2 ? 'done' : r === 0 && l.active ? 'working' : 'waiting',
        y = (e) => new Date(Date.now() - e * 36e5).toISOString(),
        b = y(6),
        x = y(1),
        S = memberUser(l.id),
        C = {
          round: 1,
          authorId: h,
          recipientName: USERS[m].full,
          team: l.role + ': ' + l.name,
          performed: 'הוכנה גרסה ראשונה והוצגה לבדיקה.',
          sent: 'תצוגה מקדימה הועברה לניהול הלקוח לקבלת משוב הלקוח.',
          links: '',
          notes: 'התקבל משוב לעדכון לקראת מסירה.',
          finishedAt: y(24),
        },
        w = (
          v === 'done'
            ? ['waiting', 'working', 'done']
            : v === 'working'
              ? ['waiting', 'working']
              : ['waiting']
        ).map((e, n) => ({
          id: 'demo-status-' + t + '-' + e,
          author: S,
          recipient: 'all',
          system: true,
          kind: e === 'waiting' ? 'work-notice' : 'member-status',
          memberId: l.id,
          memberName: l.name,
          memberRole: d,
          round: _,
          workStatus: e,
          text:
            l.name +
            (e === 'waiting'
              ? ' שובץ/ה לבריף. העבודה בהמתנה.'
              : e === 'working'
                ? ' התחיל/ה עבודה.'
                : ' סיים/ה עבודה. סיכום הביצוע נשמר בבריף.'),
          time: e === 'done' ? x : y(6 - n),
          resolved: true,
        }));
      if (
        (w.push({
          id: t + '-question',
          author: h,
          recipient: S,
          system: false,
          round: _,
          text:
            l.name.split(' ')[0] + ', החומרים וההנחיות מעודכנים. אפשר לוודא שהפורמטים ברורים לך לפני המסירה?',
          time: y(2),
          resolved: false,
        }),
        v === 'done')
      ) {
        w.push({
          id: t + '-reply',
          author: S,
          recipient: h,
          system: false,
          round: _,
          text: 'בדקתי את הפורמטים והשלמתי את ההתאמות. אפשר לעבור על התוצרים לקראת מסירה?',
          time: y(0.5),
          resolved: false,
        });
        let e = w.find((e) => e.id === t + '-question');
        ((e.resolved = true), (e.resolvedBy = S), (e.resolvedAt = y(0.5)));
      }
      a.push({
        ...newBrief(g),
        demoKey: t,
        client: p.name,
        accountId: m,
        trafficId: h,
        title: u.title,
        department: f ? 'creative' : 'studio',
        rowDept: f ? 'סושיאל' : 'סטודיו AI',
        roles: [d],
        assignees: {
          [d]: l.id,
        },
        roleTasks: {
          [d]: u.task,
        },
        roleWork: {
          [d]: v,
        },
        work: v,
        stage: 'active',
        round: _,
        priority: s++,
        deadline: dateAt(r === 0 ? +!l.active : r === 1 ? 1 : 3 + (c % 3), '18:00'),
        background:
          'המשך המהלך עבור ' +
          p.name +
          ' על בסיס השפה והחומרים המאושרים. בריף לדוגמה להמחשת עבודת הניהול בביצוע.',
        task: u.task,
        deliverables: u.deliverables,
        request: _ === 2 ? 'סבב תיקונים' : 'בריף חדש',
        completionHistory: _ === 2 ? [C] : [],
        previousSummary: _ === 2 ? completionText(C) : '',
        memberSummaries:
          v === 'done'
            ? [
                {
                  memberId: l.id,
                  name: l.name,
                  role: d,
                  round: _,
                  performed: 'הוטמעו הערות הסבב הקודם ונבדקו הפורמטים, הקריאות ואיכות הייצוא.',
                  sent: u.deliverables + ' הוכנו לבדיקת הטראפיק.',
                  links: '',
                  savedAt: x,
                },
              ]
            : [],
        roundApprovals: [
          ...(_ === 2
            ? [
                {
                  round: 1,
                  approvedAt: y(30),
                  actor: h,
                },
              ]
            : []),
          {
            round: _,
            approvedAt: b,
            actor: h,
          },
        ],
        messages: w,
        history: [
          {
            time: b,
            text: 'הבריף אושר ושובץ על ידי ' + USERS[h].full,
          },
          ...(v === 'done'
            ? [
                {
                  time: x,
                  text: l.name + ' סיים/ה עבודה ושמר/ה סיכום ביצוע.',
                },
              ]
            : []),
        ],
      });
    }
  return {
    ...e,
    managerExamplesSeeded: true,
    briefs: a,
    nextId: o,
  };
}

export function ensureCreativeWorkExamples(e) {
  if (e.creativeExamplesSeeded) return e;
  let plans = {
      ארט: [
        {
          title: 'שפה חזותית למבצע סוף השבוע',
          task: 'לפתח שני כיוונים למודעת המאסטר ולבדוק את התאמתם לפיד ולסטורי.',
          deliverables: 'שתי סקיצות מאסטר והתאמה אחת לסטורי.',
        },
        {
          title: 'מודעת השקה למוצר החדש',
          task: 'לעצב קומפוזיציה שמשלבת צילום מוצר, כותרת ומחיר לפי השפה המאושרת.',
          deliverables: 'מודעת השקה וסקיצה לבאנר.',
        },
        {
          title: 'התאמות עיצוב לסדרת הסושיאל',
          task: 'להטמיע את הערות הלקוח על הצבעוניות וההיררכיה בשלושה פוסטים.',
          deliverables: 'שלושה פוסטים וקובצי מקור.',
        },
      ],
      קופירייטרים: [
        {
          title: 'מסרים לקמפיין המועדון',
          task: 'לכתוב כותרת מובילה, שלוש חלופות קצרות וטקסט הנעה לפעולה לפי ההצעה שאושרה.',
          deliverables: 'כותרת, שלוש חלופות וטקסט לכפתור.',
        },
        {
          title: 'תוכן לדיוור ההשקה',
          task: 'לנסח נושא למייל, פתיח קצר ושלוש פסקאות מוצר עם יתרון ברור בכל פסקה.',
          deliverables: 'נושא, פריהדר וטקסט דיוור מלא.',
        },
        {
          title: 'עדכון קופי למודעות הדיגיטל',
          task: 'לדייק את המסרים לפי הערות הלקוח ולהכין שתי גרסאות קצרות לכל פורמט.',
          deliverables: 'שש כותרות ושלושה טקסטים מלווים.',
        },
      ],
    },
    staff = [...e.members, ...EXTRA_MEMBERS.filter((m) => !e.members.some((e) => e.id === m.id))].filter(
      (m) =>
        m.active &&
        plans[m.role] &&
        e.organization?.users.some(
          (e) => e.memberId === m.id && e.active && ['art', 'copy'].includes(e.role),
        ),
    ),
    clients =
      e.organization?.clients.filter(
        (t) =>
          t.active &&
          t.accountIds.some((t) =>
            e.organization?.users.some((e) => e.id === t && e.active && e.role === 'account'),
          ),
      ) || [];
  if (!clients.length) return e;
  let briefs = [...e.briefs],
    next = Math.max(e.nextId, ...briefs.map((b) => b.id + 1)),
    priority = Math.max(0, ...briefs.map((b) => b.priority)) + 1;
  for (let [personIndex, member] of staff.entries()) {
    let current = briefs.filter(
        (b) => b.stage === 'active' && !b.splitIds?.length && Object.values(b.assignees).includes(member.id),
      ).length,
      needed = Math.max(0, 3 - current);
    for (let index = 0; index < needed; index++) {
      let demoKey = 'creative-portfolio-' + member.id + '-' + index;
      if (briefs.some((b) => b.demoKey === demoKey)) continue;
      let plan = plans[member.role][index % 3],
        client = clients[(personIndex * 2 + index) % clients.length],
        f = briefs.some((b) => b.client === client.name && b.title === plan.title)
          ? plan.title + (member.role === 'ארט' ? ' · גרסת סטורי' : ' · גרסת דיוור')
          : plan.title,
        accountId = client.accountIds.find((t) =>
          e.organization.users.some((e) => e.id === t && e.role === 'account' && e.active),
        ),
        trafficId = client.trafficId,
        author = memberUser(member.id),
        g = next++,
        work = index === 0 ? 'working' : index === 1 ? 'waiting' : 'done',
        v = (hoursAgo) => new Date(Date.now() - hoursAgo * 36e5).toISOString(),
        approvedAt = v(8 + index),
        startedAt = v(5 + index),
        answeredAt = v(3 + index),
        finishedAt = v(1 + index),
        messages = [
          {
            id: demoKey + '-briefing',
            author: trafficId,
            recipient: author,
            round: 1,
            text: `${member.name.split(' ')[0]}, ההנחיות ל${f} מעודכנות בבריף. אפשר להציץ בחומרים ולסמן מתי התחלת?`,
            time: approvedAt,
            resolved: true,
            resolvedBy: author,
            resolvedAt: startedAt,
          },
          {
            id: demoKey + '-question',
            author: author,
            recipient: trafficId,
            round: 1,
            text:
              member.role === 'ארט'
                ? 'עברתי על החומרים. יש אישור להשתמש בצילום המוצר מהסבב הקודם?'
                : 'כדי לדייק את הטון, ההצעה ללקוח תקפה גם ללקוחות קיימים?',
            time: startedAt,
            resolved: true,
            resolvedBy: trafficId,
            resolvedAt: answeredAt,
          },
          {
            id: demoKey + '-answer',
            author: trafficId,
            recipient: author,
            round: 1,
            text:
              member.role === 'ארט'
                ? 'כן, הצילום אושר. אנא השאר/י מקום ברור למחיר המעודכן.'
                : 'כן, המבצע תקף גם ללקוחות קיימים. כדאי להדגיש זאת בפתיח.',
            time: answeredAt,
            resolved: work === 'done',
            ...(work === 'done'
              ? {
                  resolvedBy: author,
                  resolvedAt: finishedAt,
                }
              : {}),
          },
          ...(work === 'done'
            ? [
                {
                  id: demoKey + '-delivery',
                  author: author,
                  recipient: trafficId,
                  round: 1,
                  text: 'העדכונים בוצעו והתוצרים מוכנים לבדיקה. שמרתי גם את קובצי המקור.',
                  time: finishedAt,
                  resolved: false,
                },
              ]
            : []),
        ];
      briefs.push({
        ...newBrief(g),
        demoKey: demoKey,
        client: client.name,
        accountId: accountId,
        trafficId: trafficId,
        title: f,
        department: 'creative',
        roles: [member.role],
        assignees: {
          [member.role]: member.id,
        },
        roleTasks: {
          [member.role]: plan.task,
        },
        roleWork: {
          [member.role]: work,
        },
        work: work,
        stage: 'active',
        round: 1,
        priority: priority++,
        deadline: dateAt(index === 0 ? 0 : index === 1 ? 1 : 3 + (personIndex % 3), '18:00'),
        background:
          'המשך הפעילות של ' +
          client.name +
          ' לפי החומרים והמסרים שאושרו. דוגמה לתהליך העבודה של צוות הקריאייטיב.',
        task: plan.task,
        deliverables: plan.deliverables,
        request: 'בריף חדש',
        roundApprovals: [
          {
            round: 1,
            approvedAt: approvedAt,
            actor: trafficId,
          },
        ],
        memberSummaries:
          work === 'done'
            ? [
                {
                  memberId: member.id,
                  name: member.name,
                  role: member.role,
                  round: 1,
                  performed: plan.task,
                  sent: plan.deliverables,
                  links: '',
                  savedAt: finishedAt,
                },
              ]
            : [],
        messages: messages,
        history: [
          {
            time: approvedAt,
            text: 'הבריף אושר ושובץ על ידי ' + USERS[trafficId].full,
          },
          ...(work === 'waiting'
            ? []
            : [
                {
                  time: startedAt,
                  text: member.name + ' התחיל/ה עבודה.',
                },
              ]),
          ...(work === 'done'
            ? [
                {
                  time: finishedAt,
                  text: member.name + ' סיים/ה עבודה ושמר/ה סיכום ביצוע.',
                },
              ]
            : []),
        ],
      });
    }
  }
  return {
    ...e,
    creativeExamplesSeeded: true,
    briefs: briefs,
    nextId: next,
  };
}

export function ensureYanivFutureExamples(e) {
  if (
    !e.organization?.users.some((e) => e.active && e.memberId === 'yaniv') ||
    !e.members.some((m) => m.id === 'yaniv' && m.active)
  )
    return e;
  let plans = [
      {
        key: 'weekend-master',
        client: 'נובה מרקט',
        days: 1,
        title: 'מאסטר למבצע ירקות סוף השבוע',
        task: 'לעצב מודעת מאסטר על בסיס צילום המוצרים והמחירים המאושרים, עם היררכיה ברורה להצעה המרכזית.',
        deliverables: 'מודעת פיד 1080×1080 וסטורי 1080×1920.',
      },
      {
        key: 'reading-corner',
        client: 'לומינה',
        days: 1,
        title: 'מודעת תאורה לפינת הקריאה',
        task: 'לפתח קומפוזיציה המשלבת גוף תאורה באווירה ביתית ולהתאים אותה לשני פורמטים.',
        deliverables: 'סקיצת פיד וסקיצת סטורי להצגת הכיוון.',
      },
      {
        key: 'club-autumn',
        client: 'נובה מרקט',
        days: 3,
        title: 'שפה חזותית להטבות מועדון הסתיו',
        task: 'להציע שני כיוונים חזותיים למהלך המועדון, עם דוגמאות לשילוב ההטבה והצילום.',
        deliverables: 'מצגת קצרה עם שני כיוונים ושתי דוגמאות לפוסטים.',
      },
      {
        key: 'home-office',
        client: 'לומינה',
        days: 4,
        title: 'קמפיין תאורה לפינת העבודה בבית',
        task: 'לעצב כיוון למודעת הקמפיין ולבנות היררכיה אחידה לכותרת, למוצר ולהנעה לפעולה.',
        deliverables: 'מודעת מאסטר ושני באנרים על בסיס הכיוון הנבחר.',
      },
    ],
    next = e;
  for (let plan of plans) {
    let demoKey = 'yaniv-future-work-' + plan.key;
    if (next.briefs.some((b) => b.demoKey === demoKey)) continue;
    let client = next.organization.clients.find((t) => t.active && t.name === plan.client),
      accountId = client?.accountIds.find((e) =>
        next.organization.users.some((t) => t.id === e && t.active && t.role === 'account'),
      );
    if (!client || !accountId) continue;
    let a = Math.max(next.nextId, ...next.briefs.map((b) => b.id + 1)),
      time = new Date().toISOString(),
      brief = {
        ...newBrief(a),
        id: a,
        briefNumber: String(a),
        demoKey: demoKey,
        client: client.name,
        accountId: accountId,
        trafficId: client.trafficId,
        title: plan.title,
        department: 'creative',
        roles: ['ארט'],
        assignees: {
          ארט: 'yaniv',
        },
        roleTasks: {
          ארט: plan.task,
        },
        roleWork: {
          ארט: 'waiting',
        },
        stage: 'active',
        work: 'waiting',
        priority: Math.max(0, ...next.briefs.map((b) => b.priority)) + 1,
        priorityDate: dateAt(plan.days).slice(0, 10),
        deadline: dateAt(plan.days, '18:00'),
        background: 'מהלך הדגמה המבוסס על השפה המותגית והחומרים המאושרים של ' + client.name + '.',
        task: plan.task,
        deliverables: plan.deliverables,
        roundApprovals: [
          {
            round: 1,
            approvedAt: time,
            actor: client.trafficId,
          },
        ],
        messages: [],
        history: [
          {
            time: time,
            text: 'הבריף אושר ושובץ ליניב אשואל לעבודה ' + (plan.days === 1 ? 'מחר' : 'בהמשך השבוע') + '.',
          },
        ],
      };
    next = reconcileWorkflowNotifications(
      next,
      {
        ...next,
        nextId: a + 1,
        briefs: [...next.briefs, brief],
      },
      client.trafficId,
    );
  }
  return next;
}

export function ensurePresentationExamples(e) {
  let examples = [
      {
        key: 'nova-weekend',
        client: 'נובה מרקט',
        account: 'account',
        title: 'התאמות למבצע סוף השבוע',
        round: 2,
        stage: 'active',
        days: 0,
        work: 'waiting',
        task: 'לעדכן את הצעת המחיר ולפתח סקיצה לפי הכיוון שהלקוח בחר בסבב הראשון.',
        deliverables: 'מודעה מעודכנת וסטורי למבצע.',
      },
      {
        key: 'lumina-launch',
        client: 'לומינה',
        account: 'account',
        title: 'השקת מנורת שולחן חדשה',
        round: 3,
        stage: 'completed',
        days: 1,
        work: 'done',
        task: 'להטמיע את הערות הלקוח בכותרת ובצילום ולהכין את חומרי המסירה.',
        deliverables: 'מודעת השקה, סטורי וקובצי מקור.',
      },
      {
        key: 'discount-mailer',
        client: 'דיסקונט',
        account: 'account',
        title: 'דיוור הטבות למשפחות',
        round: 2,
        stage: 'completed',
        days: 2,
        work: 'done',
        studio: true,
        task: 'לעדכן את הדיוור לפי ההגהה האחרונה ולבדוק את התאמת התמונות במובייל.',
        deliverables: 'עיצוב דיוור סופי למחשב ולמובייל.',
      },
      {
        key: 'pelephone-summer',
        client: 'פלאפון',
        account: 'account',
        title: 'קמפיין גלישה לחופשת הקיץ',
        round: 3,
        stage: 'active',
        days: 1,
        work: 'done',
        missing: true,
        task: 'להכין את הכיוון הנבחר למסירה, כולל התאמות למסרים ולמחירים המעודכנים.',
        deliverables: 'מודעת מאסטר ושלוש חלופות כותרת מאושרות.',
      },
      {
        key: 'bezeq-business',
        client: 'בזק',
        account: 'account2',
        title: 'קמפיין סיבים לעסקים קטנים',
        round: 2,
        stage: 'completed',
        days: 3,
        work: 'done',
        task: 'להשלים את השפה הגרפית ואת הקופי בהתאם למשוב הלקוח על הסקיצות.',
        deliverables: 'מודעה, פוסט ועמוד פתיחה למצגת.',
      },
      {
        key: 'strauss-season',
        client: 'דנונה',
        account: 'account2',
        title: 'שילוט לסדרת יוגורטים עונתית',
        round: 3,
        stage: 'completed',
        days: 4,
        work: 'done',
        studio: true,
        task: 'להפיק גרסאות דפוס במידות המאושרות ולבצע בדיקת צבעים וטקסטים.',
        deliverables: 'שלושה קובצי דפוס סגורים ומצגת מסירה.',
      },
      {
        key: 'pronto-menu',
        client: 'פרונטו קפה',
        account: 'account2',
        title: 'תפריט כריכים לסניפי הרשת',
        round: 2,
        stage: 'returned',
        days: 5,
        work: 'waiting',
        task: 'לעדכן את תפריט הכריכים ולהציע דרך להבליט את המוצרים החדשים.',
        deliverables: 'תפריט דלפק, שילוט קופה ופוסט.',
      },
      {
        key: 'logitech-digital',
        client: 'לוגיטק פתרונות',
        account: 'account2',
        title: 'באנרים לערכת עבודה מהבית',
        round: 2,
        stage: 'active',
        days: 3,
        work: 'done',
        studio: true,
        review: true,
        task: 'להכין התאמות מהמאסטר המאושר ולבדוק את קריאות המסרים בכל גודל.',
        deliverables: 'שישה גדלי באנרים וקובץ מקור.',
      },
    ],
    briefs = [...e.briefs],
    next = Math.max(e.nextId, ...briefs.map((b) => b.id + 1)),
    priority = Math.max(0, ...briefs.map((b) => b.priority)) + 1;
  for (let e of examples) {
    let demoKey = 'presentation-rounds-' + e.key;
    if (briefs.some((e) => e.demoKey === demoKey)) continue;
    let a = next++,
      owner = clientTraffic(e.client),
      now = new Date().toISOString(),
      roles = e.studio ? ['סטודיו'] : ['ארט', 'קופירייטרים'],
      l =
        e.stage === 'returned'
          ? {}
          : e.studio
            ? {
                סטודיו: 'itai',
              }
            : {
                ארט: 'yaniv',
                קופירייטרים: 'daniel',
              },
      u = Array.from(
        {
          length: e.round - (e.stage === 'completed' ? 0 : 1),
        },
        (_, n) => {
          let round = n + 1,
            final = e.stage === 'completed' && round === e.round;
          return {
            authorId: owner,
            round: round,
            team: e.studio ? 'סטודיו: איתי רוזן' : 'ארט: יניב אשואל · קופי: דניאל גולן',
            performed: final
              ? 'הוטמעו ההערות הסופיות ונבדקו התוצרים לפני מסירה.'
              : round === 1
                ? 'הוכנו שני כיוונים ראשונים והוצגו חלופות ללקוח.'
                : 'פותח הכיוון שנבחר ועודכנו הקופי והעיצוב בהתאם למשוב.',
            sent: final
              ? e.deliverables
              : 'מצגת סקיצות של ' + e.title + ' הועברה ל' + USERS[e.account].full + ' להצגה ללקוח.',
            links: '',
            notes: final
              ? 'החומרים נשלחו לניהול הלקוח לבדיקת הלקוח ולהמשך טיפול.'
              : 'התקבל משוב ונפתח סבב המשך.',
            finishedAt: final ? now : new Date(Date.now() - (e.round - round) * 864e5).toISOString(),
          };
        },
      ),
      b = {
        ...newBrief(a),
        demoKey: demoKey,
        accountId: e.account,
        trafficId: owner,
        client: e.client,
        title: e.title,
        round: e.round,
        stage: e.stage,
        work: e.work,
        department: e.studio ? 'studio' : 'creative',
        roles: roles,
        roleTasks: Object.fromEntries(
          roles.map((role) => [
            role,
            role === 'קופירייטרים' ? 'לעדכן את הכותרת ואת טקסט המשנה לפי הערות הלקוח.' : e.task,
          ]),
        ),
        assignees: l,
        roleWork: Object.fromEntries(Object.keys(l).map((role) => [role, e.work])),
        deadline: dateAt(e.days, '18:00'),
        priority: priority++,
        background: 'המשך המהלך עבור ' + e.client + ', על בסיס הכיוון שהוצג ואושר בסבבים הקודמים.',
        task: e.task,
        deliverables: e.deliverables,
        request: 'סבב תיקונים',
        completionHistory: u,
        previousSummary: u.length ? completionText(u.filter((t) => t.round < e.round).at(-1) || u[0]) : '',
        history: u.map((e) => ({
          time: e.finishedAt,
          text: 'סבב ' + e.round + ' הושלם והסיכום הועבר לניהול הלקוח',
        })),
        messages: [],
      };
    (b.history.push(log(USERS[e.account].full + ' שלחה את סבב ' + e.round + ' לטיפול')),
      e.stage === 'completed' &&
        ((b.completion = u.at(-1)),
        b.history.push(log(USERS[owner].full + ' אישרה את סיום הביצוע והעבירה לניהול הלקוח')),
        b.messages.push({
          id: demoKey + '-handoff',
          author: owner,
          recipient: e.account,
          text: 'סבב ' + e.round + ' הסתיים. ' + e.deliverables + ' הועברו לניהול הלקוח לבדיקת הלקוח.',
          round: e.round,
          time: now,
          resolved: false,
          kind: 'work-notice',
        })),
      e.stage === 'returned' &&
        ((b.feedback =
          'חסרים שמות הכריכים המעודכנים, מחירון מאושר ומידות השילוט לכל סניף. נא להשלים לפני שיבוץ הצוות.'),
        b.messages.push({
          id: demoKey + '-return',
          author: owner,
          recipient: e.account,
          text: 'הבריף הוחזר להשלמות: ' + b.feedback,
          round: e.round,
          time: now,
          resolved: false,
          kind: 'brief-return',
          card: {
            type: 'completion',
            phase: 'before',
            status: 'pending',
          },
          privateKey: helper_68(owner, e.account),
        })),
      e.missing &&
        ((b.memberSummaries = [
          {
            memberId: 'daniel',
            name: 'דניאל גולן',
            role: 'קופירייטרים',
            round: e.round,
            performed: 'הכותרת וטקסט המשנה עודכנו ונעשתה הגהה.',
            sent: 'הקופי הסופי הועבר ליניב ולניהול הלקוח.',
            links: '',
            savedAt: now,
          },
        ]),
        b.messages.push({
          id: demoKey + '-art-done',
          author: 'art',
          recipient: 'all',
          kind: 'member-status',
          memberId: 'yaniv',
          memberName: 'יניב אשואל',
          memberRole: 'ארט',
          round: e.round,
          workStatus: 'done',
          text: 'סיימתי עבודה\nסיכום הביצוע טרם מולא.',
          time: now,
          resolved: true,
        })),
      e.review &&
        ((b.approvers = ['ארט']),
        (b.approverAssignments = {
          ארט: 'yaniv',
        }),
        (b.studioReview = {
          status: 'pending',
          reviewer: 'yaniv',
          performed: 'הוכנו שישה באנרים לפי המאסטר ונבדקו המידות והטקסטים.',
          materials: 'שישה גדלי באנרים ומצגת התאמות מוכנים לבדיקת ארט.',
          attachments: [],
          feedback: '',
          submittedAt: now,
        }),
        b.messages.push({
          id: demoKey + '-review',
          author: owner,
          recipient: 'art',
          text: 'הסטודיו סיים את ההתאמות. יניב, נדרש אישורך לקריאות ולמיקום הלוגו לפני המסירה.',
          round: e.round,
          time: now,
          resolved: false,
        })),
      briefs.push(b));
  }
  return {
    ...e,
    briefs: briefs,
    nextId: next,
  };
}

export const ROUND_VARIANTS = {
  1: [
    'עברתי על ההנחיות ושיבצתי את הצוות. נרכז כאן את השאלות ואת עדכוני ההתקדמות של הסבב.',
    'עברתי על ההנחיות ושיבצתי את הצוות לסבב ההמשך. ההערות מהסבב הקודם מסומנות בבריף.',
    'עברתי על ההנחיות ושיבצתי את הצוות שוב. הפעם מתמקדים רק בהערות הפתוחות.',
  ],
  2: [
    'הצוות התחיל לעבוד על הכיוון החזותי ועל התאמת הצילום למסר.',
    'הצוות התחיל ליישם את הערות הלקוח על הכיוון החזותי.',
    'הצוות עדכן את הסקיצה לפי ההערות ובודק את הקומפוזיציה מחדש.',
  ],
  3: [
    'הלקוח ביקש להבליט את התועלת המרכזית. נוסח הכותרת מאושר; אם נדרש קיצור לפורמט קטן, שלחו לבדיקה כאן.',
    'הלקוח מבקש להקטין את הלוגו ולתת יותר מקום לתמונה. שאר ההערות בבריף.',
    'הלקוח אישר את הכיוון. נשארו רק דיוקי צבע וגודל טקסט בפורמטים הקטנים.',
  ],
  4: [
    'הצוות בדק את הקופי מול ההנחיות ועדכן את טקסט המשנה.',
    'הצוות קיצר את טקסט המשנה לפי בקשת הלקוח.',
    'הצוות עבר שוב על הקופי ותיקן את הניסוח בכותרת המשנה.',
  ],
  6: [
    'תודה, קיבלתי את החומרים. אחרי הצגת הכיוון ללקוח הגיעו הערות נוספות; ארכז אותן בבריף לסבב הבא.',
    'תודה. הלקוח עבר על החומרים ושלח עוד כמה דיוקים; הם מחכים בבריף לסבב הבא.',
    'קיבלתי, תודה. נשארו הערות קטנות מהלקוח, ריכזתי אותן לסבב הבא.',
  ],
};

export const roundVariant = (e, round, text) => {
  let v = ROUND_VARIANTS[e];
  return !v || (text !== v[0] && !v.includes(text)) ? text : v[(round - 1) % v.length];
};

export function ensureRoundConversations(e) {
  return e.demoRoundChatSeeded
    ? {
        ...e,
        briefs: e.briefs.map((b) => ({
          ...b,
          messages: b.messages.map((m) => {
            let any = /^round-chat-(\d+)-(\d+)-(\d)$/.exec(m.id);
            if (any && Number(any[1]) === b.id) {
              let e = roundVariant(Number(any[3]), Number(any[2]), m.text);
              e !== m.text &&
                (m = {
                  ...m,
                  text: e,
                });
            }
            let match = /^round-chat-(\d+)-(\d+)-([24])$/.exec(m.id);
            if (
              !match ||
              Number(match[1]) !== b.id ||
              !(
                (match[3] === '2' && m.text.startsWith('התחלתי לעבוד על הכיוון החזותי.')) ||
                (match[3] === '4' && m.text.startsWith('בדקתי את הקופי מול ההנחיות'))
              )
            )
              return m;
            let role = match[3] === '2' ? 'ארט' : 'קופירייטרים',
              assigned = Number(match[2]) === b.round ? b.assignees[role] : void 0;
            return assigned
              ? {
                  ...m,
                  author: memberUser(assigned),
                }
              : {
                  ...m,
                  author: briefTraffic(b),
                  text: roundVariant(
                    Number(match[3]),
                    Number(match[2]),
                    role === 'ארט'
                      ? 'הצוות התחיל לעבוד על הכיוון החזותי ועל התאמת הצילום למסר.'
                      : 'הצוות בדק את הקופי מול ההנחיות ועדכן את טקסט המשנה.',
                  ),
                };
          }),
        })),
      }
    : {
        ...e,
        demoRoundChatSeeded: true,
        briefs: e.briefs.map((b) => {
          if (b.round < 2 || b.stage === 'draft') return b;
          let owner = briefTraffic(b),
            account = briefAccount(b),
            messages = [],
            timestamps = [
              ...b.messages.map((m) => Date.parse(m.time)),
              ...b.history.map((h) => Date.parse(h.time)),
            ].filter(Number.isFinite),
            anchor = Math.min(Date.now(), ...timestamps);
          for (let round = 1; round <= b.round; round++) {
            let summary = b.completionHistory?.find((e) => e.round === round);
            if (round === b.round && !summary) continue;
            let s = (t) => {
              let time = new Date(anchor - (b.round - round + 1) * 864e5);
              return (time.setHours(9 + t, 10, 0, 0), time.toISOString());
            };
            [
              {
                author: account,
                text:
                  'סבב ' +
                  round +
                  ' · ' +
                  b.client +
                  ' · ' +
                  b.title +
                  '\nמצורפות הנחיות הלקוח. נא לשמור על השפה המאושרת ולהציג את השינויים בצורה ברורה.',
              },
              {
                author: owner,
                text: 'עברתי על ההנחיות ושיבצתי את הצוות. נרכז כאן את השאלות ואת עדכוני ההתקדמות של הסבב.',
              },
              {
                author: b.department === 'studio' ? owner : 'art',
                text:
                  b.department === 'studio'
                    ? 'הסטודיו התחיל בהתאמות על בסיס המאסטר המאושר. לאחר בדיקת הגדלים נעביר את החומרים לאישור.'
                    : 'התחלתי לעבוד על הכיוון החזותי. אבדוק את היררכיית הכותרת ואת התאמת הצילום למסר.',
              },
              {
                author: account,
                text: 'הלקוח ביקש להבליט את התועלת המרכזית. נוסח הכותרת מאושר; אם נדרש קיצור לפורמט קטן, שלחו לבדיקה כאן.',
              },
              {
                author: b.department === 'studio' ? owner : 'copy',
                text:
                  b.department === 'studio'
                    ? 'בוצעו התאמות למידות ונבדקה קריאות הטקסטים. החומרים מוכנים לבדיקה.'
                    : 'בדקתי את הקופי מול ההנחיות ועדכנתי את טקסט המשנה. הנוסח הועבר לארט לשילוב בסקיצה.',
              },
              {
                author: owner,
                text:
                  'סבב ' +
                  round +
                  ' הסתיים. החומרים הועברו ל' +
                  USERS[account].full +
                  ' והסיכום נשמר בהיסטוריית הסבבים בבריף.',
              },
              {
                author: account,
                text:
                  round < b.round
                    ? 'תודה, קיבלתי את החומרים. אחרי הצגת הכיוון ללקוח הגיעו הערות נוספות; ארכז אותן בבריף לסבב הבא.'
                    : 'החומרים התקבלו והועברו לבדיקה מול הלקוח. אעדכן כאן אם נדרש המשך טיפול.',
              },
            ].forEach((line, a) => {
              if (a === 2 || a === 4) {
                let role = a === 2 ? 'ארט' : 'קופירייטרים',
                  assigned = round === b.round ? b.assignees[role] : void 0;
                ((line.author = assigned ? memberUser(assigned) : owner),
                  assigned ||
                    (line.text =
                      a === 2
                        ? 'הצוות התחיל לעבוד על הכיוון החזותי ועל התאמת הצילום למסר.'
                        : 'הצוות בדק את הקופי מול ההנחיות ועדכן את טקסט המשנה.'));
              }
              messages.push({
                id: `round-chat-${b.id}-${round}-${a}`,
                author: line.author,
                recipient: 'all',
                text: roundVariant(a, round, line.text),
                round: round,
                time: s(a),
                resolved: true,
              });
            });
          }
          let ids = new Set(b.messages.map((m) => m.id));
          return {
            ...b,
            messages: [...messages.filter((m) => !ids.has(m.id)), ...b.messages].sort(
              (e, t) => Date.parse(e.time) - Date.parse(t.time),
            ),
          };
        }),
      };
}

export function curateDemoTrafficMessages(e) {
  if (e.demoTrafficMessagesCurated) return rebalanceTrafficDemo(e);
  let keep = new Set([
      'attention-presentation-traffic',
      'oversight-pending-4900-message',
      'studio-portfolio-digital-ai-second-2-reply',
      'seed-1',
      'creative-portfolio-copy-demo-3-2-delivery',
    ]),
    isFixture = (e) =>
      (e.startsWith('studio-portfolio-') && e.endsWith('-reply')) ||
      (e.startsWith('creative-portfolio-') && e.endsWith('-delivery')) ||
      (e.startsWith('oversight-pending-') && e.endsWith('-message'));
  return rebalanceTrafficDemo({
    ...e,
    demoTrafficMessagesCurated: true,
    briefs: e.briefs.map((b) => ({
      ...b,
      messages: b.messages.map((m) =>
        !keep.has(m.id) &&
        (isFixture(m.id) || m.id === 'attention-presentation-traffic' || m.id === 'seed-1') &&
        (m.recipient === 'traffic' || m.recipient === 'traffic2')
          ? {
              ...m,
              resolved: true,
            }
          : m,
      ),
    })),
  });
}

export function rebalanceTrafficDemo(e) {
  if (e.demoTrafficBalanceVersion === 1) return e;
  let dismissed = {
    ...e.dismissedAssistant,
  };
  for (let viewer of ['traffic', 'traffic2']) {
    let statuses = e.briefs
      .flatMap((b) =>
        b.messages.filter((m) => m.id.startsWith('demo-status-') && m.infoRecipients?.includes(viewer)),
      )
      .sort((e, b) => Date.parse(b.time) - Date.parse(e.time));
    dismissed[viewer] = [
      ...new Set([...(dismissed[viewer] || []), ...statuses.slice(4).map((m) => 'info:' + m.id)]),
    ];
  }
  let resolvedFixtures = new Set([
      'oversight-pending-4900-message',
      'creative-portfolio-copy-demo-3-2-delivery',
    ]),
    next = {
      ...e,
      demoTrafficBalanceVersion: 1,
      dismissedAssistant: dismissed,
      briefs: e.briefs.map((b) => ({
        ...b,
        messages: b.messages.map((m) =>
          resolvedFixtures.has(m.id)
            ? {
                ...m,
                resolved: true,
              }
            : m,
        ),
      })),
    };
  for (let [index, [client, n, accountId, trafficId, department]] of [
    ['נובה מרקט', 'הטבות מועדון לחודש אוקטובר', 'account', 'traffic', 'creative'],
    ['לומינה', 'קטלוג מנורות לפינת העבודה', 'account', 'traffic', 'studio'],
    ['דיסקונט', 'דיוור מסלול חיסכון למשפחות', 'account', 'traffic', 'creative'],
    ['בזק', 'סיבים לעסקים קטנים', 'account2', 'traffic2', 'creative'],
    ['דנונה', 'מארזי יוגורט לעונת הסתיו', 'account2', 'traffic2', 'studio'],
    ['פלאפון', 'חבילת גלישה לחופשות החגים', 'account2', 'traffic2', 'creative'],
    ['לוגיטק פתרונות', 'עמדת עבודה היברידית', 'account2', 'traffic2', 'studio'],
  ].entries()) {
    let demoKey = 'traffic-balance-pending-' + index;
    if (next.briefs.some((e) => e.demoKey === demoKey)) continue;
    let c = Math.max(next.nextId, ...next.briefs.map((e) => e.id + 1)),
      roles = department === 'studio' ? ['סטודיו'] : ['ארט', 'קופירייטרים'],
      b = {
        ...newBrief(c),
        demoKey: demoKey,
        briefNumber: String(c),
        client: client,
        title: n,
        accountId: accountId,
        trafficId: trafficId,
        department: department,
        roles: roles,
        stage: 'pending',
        deadline: dateAt(2 + (index % 3), '16:00'),
        priority: next.briefs.length,
        background: `מהלך חדש עבור ${client}, על בסיס השפה המותגית והחומרים המאושרים.`,
        task: `פיתוח ${n}, כולל התאמות לדיגיטל ולמובייל.`,
        deliverables: 'מודעה דיגיטלית, סטורי וקובץ מקור פתוח.',
        roleTasks: Object.fromEntries(
          roles.map((role) => [
            role,
            role === 'קופירייטרים'
              ? 'כתיבת כותרת ושתי חלופות לטקסט המודעה.'
              : 'פיתוח העיצוב והתאמתו לפורמטים הנדרשים.',
          ]),
        ),
        history: [log(USERS[accountId].full + ' שלחה את הבריף לאישור הטראפיק.')],
      };
    next = reconcileWorkflowNotifications(
      next,
      {
        ...next,
        nextId: c + 1,
        briefs: [...next.briefs, b],
      },
      accountId,
    );
  }
  return next;
}

export function ensureAttentionExamples(e) {
  if (e.demoAttentionSeeded) return e;
  let briefs = [...e.briefs];
  for (let target of [
    'traffic',
    'traffic2',
    'trafficManager',
    'account',
    'account2',
    'manager',
    'art',
    'copy',
  ]) {
    if (personalAttention(briefs, target).length) continue;
    let member = target === 'art' ? 'yaniv' : 'daniel',
      b = briefs.find(
        (t) =>
          t.stage === 'active' &&
          !t.frozen &&
          !t.splitIds?.length &&
          (target === 'manager' || target === 'trafficManager'
            ? true
            : isTraffic(target)
              ? briefTraffic(t) === target
              : ACCOUNTS.includes(target)
                ? briefAccount(t) === target
                : Object.values(t.assignees).includes(member)),
      );
    if (!b) continue;
    let author = isTraffic(target) ? briefAccount(b) : briefTraffic(b),
      text =
        target === 'trafficManager'
          ? 'מיכל, יש כמה משימות עם מועדי הגשה קרובים. אפשר לבדוק את חלוקת העומס בין הטראפיקיות?'
          : target === 'manager'
            ? 'יעל, נדרשת החלטתך על סדר ההצגה ללקוח ועל תיאום המשימות בין אנשי ניהול הלקוח. אפשר לעדכן כאן?'
            : isTraffic(target)
              ? 'הלקוח ביקש עדכון על ההתקדמות של ' + b.title + '. אפשר לבדוק עם הצוות מתי נוכל להציג סקיצה?'
              : ACCOUNTS.includes(target)
                ? 'הצוות צריך לוודא שהמסרים והחומרים האחרונים אושרו מול הלקוח לפני ההמשך. אפשר לעדכן כאן?'
                : target === 'copy'
                  ? 'דניאל, אפשר לבדוק שהכותרת וטקסט המשנה תואמים את הערות הלקוח האחרונות ולעדכן כאן?'
                  : 'יניב, לפני המשך העבודה אפשר לאשר שהכיוון החזותי והצילום ברורים לך?';
    briefs[briefs.indexOf(b)] = {
      ...b,
      messages: [
        ...b.messages,
        {
          id: 'attention-presentation-' + target,
          author: author,
          recipient: target,
          text: text,
          round: b.round,
          time: new Date().toISOString(),
          resolved: false,
        },
      ],
    };
  }
  return {
    ...e,
    briefs: briefs,
    demoAttentionSeeded: true,
  };
}

export function recordRoundApproval(b, actor) {
  let previous = b.roundApprovals || [];
  return previous.some((t) => t.round === b.round)
    ? previous
    : [
        ...previous,
        {
          round: b.round,
          approvedAt: new Date().toISOString(),
          actor: actor,
        },
      ];
}

export function inferredMessageRound(b, m) {
  return m.round
    ? m.round
    : [...(b.completionHistory || [])]
        .sort((e, t) => e.round - t.round)
        .find((e) => Date.parse(m.time) <= Date.parse(e.finishedAt))?.round || b.round;
}

export function ensureChatMetadata(e) {
  return {
    ...e,
    briefs: e.briefs.map((b) => {
      let approvals = [...(b.roundApprovals || [])],
        messages = b.messages.map((m) =>
          normalizeSystemMessage({
            ...m,
            round: m.round || inferredMessageRound(b, m),
          }),
        );
      for (let round = 1; round <= b.round; round++) {
        if (approvals.some((e) => e.round === round)) continue;
        let priorFinish = b.completionHistory?.find((e) => e.round === round - 1)?.finishedAt,
          finish = b.completionHistory?.find((e) => e.round === round)?.finishedAt,
          recorded = b.history.find(
            (h) =>
              /אישרה את הבריף ושיבצה|הבריף אושר ושובץ/.test(h.text) &&
              (!priorFinish || Date.parse(h.time) > Date.parse(priorFinish)) &&
              (!finish || Date.parse(h.time) <= Date.parse(finish)),
          ),
          demoApproval = messages.find(
            (m) =>
              m.round === round &&
              m.id.startsWith('round-chat-') &&
              m.text.startsWith('עברתי על ההנחיות ושיבצתי'),
          ),
          approvedAt = recorded?.time || demoApproval?.time,
          demo =
            !!b.demoKey ||
            [4330, 4325, 4323, 4321, 4825, 4328, 4329, 4322, 4331, 4334, 4320, 4741].includes(b.id);
        if (!approvedAt && demo && (round < b.round || ['active', 'completed', 'closed'].includes(b.stage))) {
          let times = messages
              .filter((m) => m.round === round)
              .map((m) => Date.parse(m.time))
              .filter(Number.isFinite),
            anchor = finish
              ? Date.parse(finish)
              : times.length
                ? Math.min(...times)
                : Date.parse(b.history[0]?.time || '');
          Number.isFinite(anchor) && (approvedAt = new Date(anchor - 36e5).toISOString());
        }
        if (approvedAt) {
          let recordedActor = recorded
            ? [...TRAFFICS, 'trafficManager'].find((e) => recorded.text.includes(USERS[e].full))
            : void 0;
          approvals.push({
            round: round,
            approvedAt: approvedAt,
            actor: recordedActor || demoApproval?.author || briefTraffic(b),
          });
        }
      }
      return {
        ...b,
        messages: messages,
        roundApprovals: approvals.sort((e, t) => e.round - t.round),
      };
    }),
  };
}

export function chatRounds(b) {
  let groups = new Map();
  for (let m of b.messages.filter(
    (e) =>
      e.channel !== 'assistant' &&
      e.channel !== 'internal' &&
      !isRoundSummaryMessage(e) &&
      e.kind !== 'brief-assignment' &&
      !(e.summaryRef && !e.system) &&
      !(
        e.kind === 'info-notice' &&
        (e.text.startsWith('קיבלת בריף חדש') ||
          e.noticeContext?.type === 'member-summary' ||
          e.noticeContext?.type === 'summary-approval')
      ),
  )) {
    let round = inferredMessageRound(b, m);
    groups.set(round, [...(groups.get(round) || []), m]);
  }
  for (let approval of b.roundApprovals || []) groups.has(approval.round) || groups.set(approval.round, []);
  return (
    groups.has(b.round) || groups.set(b.round, []),
    [...groups.entries()]
      .sort(([e], [t]) => e - t)
      .map(([round, messages]) => ({
        round: round,
        approval: b.roundApprovals?.find((e) => e.round === round),
        messages: messages.sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
      }))
  );
}

export function messageBody(m) {
  if (m.kind !== 'member-status') return helper_60(m.text, m.memberName || USERS[m.author]?.full, m.author);
  let action = m.memberName || USERS[m.author].full,
    n = (e, n) => helper_65(action, e, n),
    r =
      m.workStatus === 'working'
        ? m.text.startsWith('ממשיך עבודה')
          ? n('חזר לעבודה', 'חזרה לעבודה')
          : n('התחיל עבודה', 'התחילה עבודה')
        : m.workStatus === 'waiting'
          ? n('החזיר את המשימה להמתנה', 'החזירה את המשימה להמתנה')
          : n('סיים עבודה', 'סיימה עבודה'),
    details = m.text
      .split('\n')
      .slice(1)
      .filter((line) => line.trim() && line.trim() !== m.memberRole)
      .join('\n');
  return action + ' ' + r + (details ? '\n' + helper_60(details, action) : '');
}

export function dismissAssistant(e, viewer, key) {
  return {
    ...e,
    dismissedAssistant: {
      ...e.dismissedAssistant,
      [viewer]: [...new Set([...(e.dismissedAssistant?.[viewer] || []), key])],
    },
  };
}

export function workerAlertKey(b, t) {
  let event =
    t.kind === 'update'
      ? b.approvedUpdate?.approvedAt
      : t.kind === 'approval'
        ? b.studioReview?.submittedAt
        : b.messages.findLast(
            (m) => m.kind === 'member-status' && m.round === b.round && (!t.role || m.memberRole === t.role),
          )?.id;
  return [t.id, b.round, t.kind === 'deadline' ? b.deadline : '', event || ''].join(':');
}

export function accountFn(e) {
  return (
    (e.job && (value_16[e.job] || e.job)) ||
    (e.role === 'account' ? genderRole(e.name, 'תקציבאי/ת') : ORG_ROLES[e.role])
  );
}

export const ORG_ROLES = {
  admin: 'אדמין',
  accountManager: 'מנהלת לקוחות',
  account: 'תקציבאית',
  trafficManager: 'מנהלת טראפיק',
  traffic: 'טראפיק',
  studioManager: 'מנהלת הסטודיו',
  creativeDirector: 'מנהל קריאייטיב',
  art: 'ארט',
  copy: 'קופירייטרים',
  studio: 'סטודיו',
};

export const PERMISSIONS = {
  overview: 'מבט כללי בתחום הצוות - צפייה',
  overviewAct: 'ביצוע פעולות עבור אחרים במבט הכללי',
  view: 'צפייה בבריפים בתחום הגישה',
  create: 'יצירת בריף',
  edit: 'עריכת בריף באחריותך',
  submit: 'שליחה לאישור טראפיק',
  close: 'סגירה ופתיחת סבב המשך',
  approve: 'אישור בריף ועדכונים',
  return: 'החזרה להשלמות',
  assign: 'שיבוץ ושינוי צוות',
  priority: 'קביעת סדר עבודה',
  freeze: 'הקפאה והפשרה',
  complete: 'סיכום סבב והעברה לניהול הלקוח',
  transferAccount: 'העברה בתקציבאות בצוות',
  transferTraffic: 'העברה בין טראפיקיות',
  start: 'התחלה וחידוש עבודה',
  finish: 'סיום עבודה',
  summarize: 'שמירת סיכום אישי',
  review: 'אישור ביצוע ששויך אליך',
  comment: 'כתיבת הודעות',
  manage: 'ניהול המערכת',
};

export const WORKER_PERMISSIONS = ['view', 'start', 'finish', 'summarize', 'review', 'comment'];

export const TRAFFIC_PERMISSIONS = [
  'overview',
  'view',
  'approve',
  'return',
  'assign',
  'priority',
  'freeze',
  'complete',
  'comment',
];

export const DEFAULT_PERMISSIONS = {
  admin: Object.keys(PERMISSIONS),
  account: ['view', 'create', 'edit', 'submit', 'close', 'comment'],
  accountManager: [
    'overview',
    'overviewAct',
    'view',
    'create',
    'edit',
    'submit',
    'close',
    'transferAccount',
    'comment',
  ],
  traffic: TRAFFIC_PERMISSIONS,
  trafficManager: [...TRAFFIC_PERMISSIONS, 'overviewAct', 'transferTraffic'],
  creativeDirector: WORKER_PERMISSIONS,
  art: WORKER_PERMISSIONS,
  copy: WORKER_PERMISSIONS,
  studio: WORKER_PERMISSIONS,
  studioManager: ['overview', 'overviewAct', 'view', 'assign', 'priority', 'review', 'comment'],
};

export const value_32 = ['אדלר חומסקי'];

export function accountFn_2(e) {
  let t = e.users.filter((e) => e.active && e.role === 'account').map((e) => e.id);
  return {
    ...e,
    clients: e.clients.map((e) =>
      e.shared || value_32.includes(e.name)
        ? {
            ...e,
            shared: true,
            teamId: '',
            accountIds: t,
          }
        : e,
    ),
  };
}

export const ORIGINAL_USERS = structuredClone(USERS);

export const ORIGINAL_CLIENTS = structuredClone(CLIENTS);

export let currentOrganization;

export function createOrganization(members) {
  let roles = {
      traffic: 'traffic',
      traffic2: 'traffic',
      trafficManager: 'trafficManager',
      account: 'account',
      account2: 'account',
      manager: 'accountManager',
      art: 'art',
      copy: 'copy',
      manager2: 'accountManager',
      account3: 'account',
      account4: 'account',
    },
    users = Object.entries(ORIGINAL_USERS).map(([e, n]) => ({
      id: e,
      name: n.full,
      email: e + '@briefly.demo',
      role: roles[e],
      teamId: ['manager2', 'account3', 'account4'].includes(e)
        ? 'clients-2'
        : ['account', 'accountManager'].includes(roles[e])
          ? 'clients-main'
          : ['traffic', 'trafficManager'].includes(roles[e])
            ? 'traffic-main'
            : 'creative-main',
      memberId: e === 'art' ? 'yaniv' : e === 'copy' ? 'daniel' : void 0,
      job: e === 'art' ? 'ארט' : e === 'copy' ? 'קופירייטרים' : void 0,
      active: true,
      overrides: {},
      demoPasswordSet: true,
    }));
  for (let m of members) {
    if (users.some((e) => e.memberId === m.id)) continue;
    let role =
      m.role === 'מנהלת הסטודיו'
        ? 'studioManager'
        : m.role === 'מנהל קריאייטיב'
          ? 'creativeDirector'
          : m.role === 'ארט'
            ? 'art'
            : m.role === 'קופירייטרים'
              ? 'copy'
              : 'studio';
    users.push({
      id: 'member-' + m.id,
      name: m.name,
      email: m.id + '@briefly.demo',
      role: role,
      job: m.role,
      teamId: ['ארט', 'קופירייטרים', 'מנהל קריאייטיב', 'יוצרי תוכן', 'מנהל סושיאל'].includes(m.role)
        ? 'creative-main'
        : 'studio-main',
      memberId: m.id,
      active: true,
      overrides: {},
      demoPasswordSet: true,
    });
  }
  return (
    users.push({
      id: 'admin',
      name: value_18,
      email: 'admin@briefly.demo',
      role: 'admin',
      teamId: '',
      active: true,
      overrides: {},
      demoPasswordSet: true,
    }),
    {
      dashboardAppearanceVersion: 5,
      users: users.map((e) => ({
        ...seedProfilePhoto(e),
        appearance: defaultUserAppearance(e.id, e.role),
      })),
      teams: [
        {
          id: 'clients-main',
          name: 'צוות לקוחות · יעל',
          kind: 'account',
          managerId: 'manager',
        },
        {
          id: 'clients-2',
          name: 'צוות לקוחות · קרן',
          kind: 'account',
          managerId: 'manager2',
        },
        {
          id: 'traffic-main',
          name: 'טראפיק',
          kind: 'traffic',
          managerId: 'trafficManager',
        },
        {
          id: 'studio-main',
          name: 'סטודיו',
          kind: 'studio',
          managerId: users.find((e) => e.role === 'studioManager')?.id || '',
        },
        {
          id: 'creative-main',
          name: 'קריאייטיב',
          kind: 'creative',
          managerId: '',
        },
      ],
      clients: ORIGINAL_CLIENTS.map((e, t) => ({
        id: 'client-' + t,
        name: e.name,
        teamId: account3Fn(e.accounts),
        accountIds: [...e.accounts],
        trafficId: e.traffic,
        active: true,
      })),
      rolePermissions: structuredClone(DEFAULT_PERMISSIONS),
    }
  );
}

export function account3Fn(e) {
  return e.some((e) => e === 'account3' || e === 'account4') ? 'clients-2' : 'clients-main';
}

export function installOrganization(org) {
  ((currentOrganization = org), installProfilePhotos(org.users));
  for (let e of Object.keys(DEPTS)) ['creative', 'studio', 'combined'].includes(e) || delete DEPTS[e];
  for (let t of org.briefDepartments || []) DEPTS[t.id] = t.name;
  for (let t of org.users)
    USERS[t.id] = {
      name: t.name,
      full: t.name,
      role: accountFn(t),
      letter: userInitials(t.name),
      color: userColor(t.id),
    };
  (ACCOUNTS.splice(
    0,
    ACCOUNTS.length,
    ...org.users.filter((e) => e.active && e.role === 'account').map((e) => e.id),
  ),
    TRAFFICS.splice(
      0,
      TRAFFICS.length,
      ...org.users.filter((e) => e.active && e.role === 'traffic').map((e) => e.id),
    ),
    CLIENTS.splice(
      0,
      CLIENTS.length,
      ...org.clients
        .filter((e) => e.active)
        .map((t) => ({
          name: t.name,
          traffic: t.trafficId,
          accounts: t.accountIds.filter((t) => org.users.some((e) => e.id === t && e.active)),
        })),
    ));
}

export function userRole(e) {
  return (
    currentOrganization?.users.find((t) => t.id === e)?.role ||
    {
      manager: 'accountManager',
      trafficManager: 'trafficManager',
      traffic: 'traffic',
      traffic2: 'traffic',
      account: 'account',
      account2: 'account',
      art: 'art',
      copy: 'copy',
      admin: 'admin',
    }[e] ||
    'studio'
  );
}

export function userActive(e) {
  return currentOrganization?.users.find((t) => t.id === e)?.active ?? !!ORIGINAL_USERS[e];
}

export function userMember(e) {
  return (
    currentOrganization?.users.find((t) => t.id === e)?.memberId ||
    (e === 'art' ? 'yaniv' : e === 'copy' ? 'daniel' : '')
  );
}

export function memberUser(e) {
  return (
    currentOrganization?.users.find((t) => t.memberId === e)?.id ||
    (e === 'yaniv' ? 'art' : e === 'daniel' ? 'copy' : e)
  );
}

export function managedAccounts(e) {
  if (!currentOrganization) return e === 'manager' ? [...ACCOUNTS] : [e];
  let teams = currentOrganization.teams.filter((t) => t.managerId === e).map((e) => e.id);
  return currentOrganization.users
    .filter((e) => e.active && e.role === 'account' && teams.includes(e.teamId))
    .map((e) => e.id);
}

export function effectivePermissions(org, t) {
  return [...new Set([...DEFAULT_PERMISSIONS[t.role], 'overview', 'overviewAct'])].filter(
    (p) => t.overrides[p] ?? org.rolePermissions[t.role].includes(p),
  );
}

export function allowed(e, t, p) {
  let org = e.organization || currentOrganization,
    i = org?.users.find((e) => e.id === t);
  return i
    ? i.active && effectivePermissions(org, i).includes(p)
    : DEFAULT_PERMISSIONS[userRole(t)].includes(p);
}

export function requirePermission(e, t, p) {
  if (!allowed(e, t, p)) throw Error('אין הרשאה לפעולה: ' + PERMISSIONS[p]);
}

export function visibleBrief(e, viewer, b) {
  if (!allowed(e, viewer, 'view')) return false;
  let org = e.organization || currentOrganization,
    i = org?.users.find((e) => e.id === viewer),
    role = i?.role || userRole(viewer);
  if (
    b.stage === 'placement' &&
    !['admin', 'traffic', 'trafficManager', 'account', 'accountManager'].includes(role)
  )
    return false;
  if (role === 'admin' || role === 'trafficManager') return true;
  if (role === 'traffic') return allowed(e, viewer, 'overview') || briefTraffic(b) === viewer;
  if (allowed(e, viewer, 'overview') && matchesBriefFocus(e, viewer, b)) return true;
  if (role === 'account')
    return b.accounts?.some((e) => e.id === viewer) ||
      (briefAccount(b) === viewer &&
        ((b.stage === 'draft' && !b.client) ||
          org?.clients.some((e) => e.name === b.client && e.accountIds.includes(viewer))))
      ? true
      : draftFn(viewer, b);
  if (role === 'accountManager')
    return (
      (b.stage === 'draft' && !b.client && managedAccounts(viewer).includes(briefAccount(b))) ||
      !!org?.clients.some(
        (e) =>
          e.name === b.client &&
          (e.shared
            ? managedAccounts(viewer).includes(briefAccount(b))
            : org.teams.some((n) => n.id === e.teamId && n.managerId === viewer)),
      )
    );
  let member = i?.memberId || userMember(viewer);
  if (role === 'studioManager') {
    let teamMembers = managedStudioMembers(e, viewer, true).map((m) => m.id);
    return (
      Object.values(b.assignees).some((e) => teamMembers.includes(e)) ||
      helper_33(b).includes(member) ||
      helper_32(b).includes(member) ||
      b.studioReview?.reviewer === member
    );
  }
  return (
    Object.values(b.assignees).includes(member) ||
    helper_33(b).includes(member) ||
    helper_32(b).includes(member) ||
    b.studioReview?.reviewer === member
  );
}

export function canActOnBrief(e, actor, b) {
  if (!visibleBrief(e, actor, b)) return false;
  let role = userRole(actor),
    member = userMember(actor);
  return role === 'admin'
    ? true
    : role === 'traffic' || role === 'trafficManager'
      ? canHandleTraffic(b, actor)
      : role === 'account' || role === 'accountManager'
        ? canManageBrief(b, actor)
        : Object.values(b.assignees).includes(member) ||
            helper_33(b).includes(member) ||
            b.studioReview?.reviewer === member
          ? true
          : allowed(e, actor, 'overviewAct') && (role === 'studioManager' || matchesBriefFocus(e, actor, b));
}

export function managedStudioMembers(e, managerId, includeInactive = false) {
  let org = e.organization,
    teams = org?.teams.filter((e) => e.kind === 'studio' && e.managerId === managerId).map((e) => e.id) || [],
    ids =
      org?.users
        .filter((e) => e.role === 'studio' && teams.includes(e.teamId) && (includeInactive || e.active))
        .map((e) => e.memberId) || [];
  return e.members
    .filter((m) => ids.includes(m.id))
    .sort(
      (e, b) =>
        STUDIO_ROLES.indexOf(e.role) - STUDIO_ROLES.indexOf(b.role) || b.name.localeCompare(e.name, 'he'),
    );
}

export function auditEvent(actorId, entity, entityId, r, action, changes) {
  return {
    id: messageId(),
    time: new Date().toISOString(),
    actorId: actorId,
    actorName: USERS[actorId]?.full || 'מנהל המערכת',
    entity: entity,
    entityId: entityId,
    label: r,
    action: action,
    changes: changes,
  };
}

export function commitOrganization(e, org, event) {
  return (
    (org = accountFn_2(org)),
    installOrganization(org),
    collectAnalytics(e, {
      ...e,
      organization: org,
      audit: [...(e.audit || []), event],
    })
  );
}

export function organizationIssues(org) {
  return org.clients
    .filter((e) => e.active)
    .flatMap((t) => {
      let errors = [];
      return (
        !t.shared &&
          !org.teams.some((e) => e.id === t.teamId && e.kind === 'account') &&
          errors.push('חסר צוות לקוחות'),
        t.accountIds.some((n) =>
          org.users.some(
            (e) => e.id === n && e.active && e.role === 'account' && (t.shared || e.teamId === t.teamId),
          ),
        ) || errors.push('חסר שיוך לתקציבאות'),
        org.users.some((e) => e.id === t.trafficId && e.active && e.role === 'traffic') ||
          errors.push('חסרה טראפיקית'),
        errors.map((reason) => ({
          clientId: t.id,
          name: t.name,
          reason: reason,
        }))
      );
    });
}

export function saveOrgClient(e, client) {
  requirePermission(e, 'admin', 'manage');
  let org = structuredClone(e.organization),
    old = org.clients.find((e) => e.id === client.id);
  if (
    ((client = {
      ...client,
      name: client.name.trim(),
      accountIds: [...new Set(client.accountIds)],
    }),
    old && old.teamId !== client.teamId)
  )
    throw Error('להעברת תיק הלקוח והבריפים יש להשתמש בפעולה ״העברה לצוות אחר״.');
  if (!client.name) throw Error('יש להזין שם לקוח.');
  if (
    org.clients.some(
      (e) => e.id !== client.id && e.name.toLocaleLowerCase() === client.name.toLocaleLowerCase(),
    )
  )
    throw Error('כבר קיים לקוח בשם הזה.');
  if (
    !client.shared &&
    client.accountIds.some(
      (e) =>
        !org.users.some((n) => n.id === e && n.role === 'account' && n.active && n.teamId === client.teamId),
    )
  )
    throw Error('יש לבחור תקציבאות פעילה מהצוות שנבחר.');
  if (
    ((org.clients = old
      ? org.clients.map((e) => (e.id === client.id ? client : e))
      : [...org.clients, client]),
    organizationIssues(org).some((e) => e.clientId === client.id))
  )
    throw Error('להפעלת לקוח יש לבחור צוות, תקציבאות וטראפיק.');
  let open = e.briefs.filter((b) => b.client === old?.name && !['closed', 'completed'].includes(b.stage));
  if (old && open.some((b) => !client.accountIds.includes(briefAccount(b))) && client.active)
    throw Error('יש להעביר תחילה בריפים פתוחים של התקציבאות שהוסרה מהרשאות הלקוח.');
  if (old && !client.active && open.length)
    throw Error('יש לסיים או להעביר את הבריפים הפתוחים לפני השבתת הלקוח.');
  let names = (ids) => ids.map((e) => org.users.find((t) => t.id === e)?.name || e).join(' · '),
    changes = [
      {
        field: 'שם',
        before: old?.name || '',
        after: client.name,
      },
      {
        field: 'צוות',
        before: org.teams.find((e) => e.id === old?.teamId)?.name || '',
        after: org.teams.find((e) => e.id === client.teamId)?.name || '',
      },
      {
        field: 'מורשים מהתקציבאות',
        before: names(old?.accountIds || []),
        after: names(client.accountIds),
      },
      {
        field: 'טראפיק לבריפים חדשים',
        before: names(old ? [old.trafficId] : []),
        after: names([client.trafficId]),
      },
      {
        field: 'מצב',
        before: old ? (old.active ? 'פעיל' : 'לא פעיל') : '',
        after: client.active ? 'פעיל' : 'לא פעיל',
      },
    ].filter((e) => e.before !== e.after);
  return commitOrganization(
    {
      ...e,
      briefs: e.briefs.map((b) =>
        old && b.client === old.name
          ? {
              ...b,
              client: client.name,
            }
          : b,
      ),
    },
    org,
    auditEvent('admin', 'client', client.id, client.name, old ? 'עדכון לקוח' : 'יצירת לקוח', changes),
  );
}

export function transferClientTeam(e, clientId, transfer, actor = 'admin') {
  requirePermission(e, actor, 'manage');
  let org = structuredClone(e.organization),
    client = org.clients.find((e) => e.id === clientId),
    team = org.teams.find((e) => e.id === transfer.teamId && e.kind === 'account');
  if (!client) throw Error('הלקוח לא נמצא.');
  if (client.shared) throw Error('הלקוח משותף לכל הצוותים ואי אפשר להעביר אותו.');
  if (!team || !org.users.some((e) => e.id === team.managerId && e.role === 'accountManager' && e.active))
    throw Error('יש לבחור צוות תקציבאות עם מנהלת פעילה.');
  if (team.id === client.teamId) throw Error('הלקוח כבר משויך לצוות הזה.');
  let accountIds = [...new Set(transfer.accountIds)],
    people = org.users.filter((e) => e.active && e.role === 'account' && e.teamId === team.id),
    owner = people.find((e) => e.id === transfer.accountId);
  if (!owner || !accountIds.includes(owner.id) || accountIds.some((e) => !people.some((t) => t.id === e)))
    throw Error('יש לבחור מי באחריות ומי מורשים מהתקציבאות מתוך צוות היעד.');
  let fromTeam = org.teams.find((e) => e.id === client.teamId),
    related = e.briefs.filter((b) => b.client === client.name),
    time = new Date().toISOString(),
    before = preserveDemoScenario(e),
    outgoing = new Set([...client.accountIds, ...related.map(briefAccount)]),
    targetFor = (e) => (outgoing.has(e) ? owner.id : e === fromTeam?.managerId ? team.managerId : e),
    forward = (m) => {
      if (isSystemMessage(m) || m.resolved) return m;
      let replyRecipient = targetFor(m.replyRecipient || m.author);
      if (
        (replyRecipient !== (m.replyRecipient || m.author) &&
          (m = {
            ...m,
            replyRecipient: replyRecipient,
          }),
        m.recipient === 'everyone')
      ) {
        let moved = (m.recipients || []).filter((t) => !messageResolvedFor(m, t) && targetFor(t) !== t);
        if (!moved.length) return m;
        let recipients = [
            ...new Set((m.recipients || []).map((e) => (moved.includes(e) ? targetFor(e) : e))),
          ],
          resolutions = {
            ...m.resolutions,
          };
        for (let e of moved) (delete resolutions[e], delete resolutions[targetFor(e)]);
        return {
          ...m,
          originalRecipients: m.originalRecipients || m.recipients,
          recipients: recipients,
          resolutions: resolutions,
          resolved: recipients.every((e) => !!resolutions[e]),
        };
      }
      let recipient = targetFor(m.recipient);
      return recipient === m.recipient
        ? m
        : {
            ...m,
            originalRecipient: m.originalRecipient || m.recipient,
            recipient: recipient,
          };
    },
    description =
      (USERS[actor]?.full || 'מנהל המערכת') +
      ' העביר/ה את תיק הלקוח ' +
      client.name +
      ' מ' +
      (fromTeam?.name || 'הצוות הקודם') +
      ' ל' +
      team.name +
      '. האחריות על הבריף הועברה ל' +
      owner.name +
      '.',
    briefs = before.briefs.map((b) => {
      if (b.client !== client.name) return b;
      let historical = (t) =>
        t.recipientName
          ? t
          : {
              ...t,
              recipientName: completionRecipient(b, t),
            };
      return {
        ...b,
        accountId: owner.id,
        completion: b.completion ? historical(b.completion) : void 0,
        completionHistory: b.completionHistory?.map(historical),
        approverAssignments: ['closed', 'completed'].includes(b.stage)
          ? b.approverAssignments
          : Object.fromEntries(
              Object.entries(b.approverAssignments || {}).map(([role, t]) => [
                role,
                role === 'תקציבאי/ת' ? targetFor(t) : t,
              ]),
            ),
        messages: [
          ...b.messages.map(forward),
          {
            id: messageId(),
            author: actor,
            recipient: 'all',
            system: true,
            round: b.round,
            text: description,
            time: time,
            resolved: true,
          },
        ],
        history: [
          ...b.history,
          {
            time: time,
            text: description,
          },
        ],
      };
    });
  org.clients = org.clients.map((e) =>
    e.id === client.id
      ? {
          ...e,
          teamId: team.id,
          accountIds: accountIds,
        }
      : e,
  );
  let names = (ids) => ids.map((e) => org.users.find((t) => t.id === e)?.name || e).join(' · '),
    counts = Object.entries(STAGES)
      .map(([stage, t]) => [t, related.filter((b) => b.stage === stage).length])
      .filter(([, count]) => count)
      .map(([e, count]) => e + ': ' + count)
      .join(' · '),
    event = auditEvent(actor, 'client', client.id, client.name, 'העברת תיק לקוח לצוות אחר', [
      {
        field: 'צוות תקציבאות',
        before: fromTeam?.name || '',
        after: team.name,
      },
      {
        field: 'אחריות לבריפים',
        before: names([...new Set(related.map(briefAccount))]),
        after: owner.name,
      },
      {
        field: 'מורשים מהתקציבאות',
        before: names(client.accountIds),
        after: names(accountIds),
      },
      {
        field: 'בריפים שהועברו',
        before: '',
        after: related.length + ' בריפים' + (counts ? ' · ' + counts : ''),
      },
    ]);
  return commitOrganization(
    collectAnalytics(before, {
      ...before,
      briefs: briefs,
    }),
    org,
    event,
  );
}

export function saveOrgTeam(e, team) {
  requirePermission(e, 'admin', 'manage');
  let org = structuredClone(e.organization),
    old = org.teams.find((e) => e.id === team.id);
  if (
    ((team = {
      ...team,
      name: team.name.trim(),
    }),
    !team.name)
  )
    throw Error('יש להזין שם צוות.');
  let expected =
    team.kind === 'account'
      ? 'accountManager'
      : team.kind === 'traffic'
        ? 'trafficManager'
        : team.kind === 'studio'
          ? 'studioManager'
          : void 0;
  if (expected && !org.users.some((e) => e.id === team.managerId && e.active && e.role === expected))
    throw Error('יש לבחור מנהלת פעילה בתפקיד המתאים.');
  return (
    (org.teams = old ? org.teams.map((e) => (e.id === team.id ? team : e)) : [...org.teams, team]),
    team.managerId &&
      (org.users = org.users.map((e) =>
        e.id === team.managerId
          ? {
              ...e,
              teamId: team.id,
            }
          : e,
      )),
    commitOrganization(
      e,
      org,
      auditEvent(
        'admin',
        'team',
        team.id,
        team.name,
        old ? 'עדכון צוות' : 'יצירת צוות',
        [
          {
            field: 'שם הצוות',
            before: old?.name || '',
            after: team.name,
          },
          {
            field: 'מנהלת',
            before: USERS[old?.managerId || '']?.full || '',
            after: USERS[team.managerId]?.full || '',
          },
        ].filter((e) => e.before !== e.after),
      ),
    )
  );
}

export function adminFn_2(e, t, n) {
  requirePermission(e, 'admin', 'manage');
  let r = structuredClone(e.organization),
    i = r.teams.find((e) => e.id === t && e.kind === 'account');
  if (!i) throw Error('הצוות לא נמצא.');
  let a = new Set(n),
    o = r.users.filter((e) => e.role === 'account' && e.teamId === t).map((e) => e.id),
    s = r.users.filter((e) => e.role === 'account' && a.has(e.id) !== (e.teamId === t));
  if (!s.length) return e;
  for (let e of s) {
    let n = e.teamId;
    ((r.users = r.users.map((n) =>
      n.id === e.id
        ? {
            ...n,
            teamId: a.has(e.id) ? t : '',
          }
        : n,
    )),
      (r.clients = r.clients.map((t) => {
        if (t.teamId !== n || !t.accountIds.includes(e.id)) return t;
        let i = t.accountIds.filter((t) => t !== e.id),
          a = i.some((e) =>
            r.users.some((n) => n.id === e && n.active && n.role === 'account' && n.teamId === t.teamId),
          )
            ? ''
            : r.users
                .filter((n) => n.active && n.role === 'account' && n.teamId === t.teamId && n.id !== e.id)
                .sort((e, t) => e.id.localeCompare(t.id))[0]?.id || '';
        return {
          ...t,
          accountIds: a ? [...i, a] : i,
        };
      })));
  }
  let c = new Set(
      r.clients
        .filter((t, n) => t.accountIds.join() !== e.organization.clients[n]?.accountIds.join())
        .map((e) => e.id),
    ),
    l = r.clients.find(
      (e) =>
        e.active &&
        !e.shared &&
        c.has(e.id) &&
        !e.accountIds.some((t) =>
          r.users.some((n) => n.id === t && n.active && n.role === 'account' && n.teamId === e.teamId),
        ),
    );
  if (l) throw Error(`ללקוח ${l.name} לא תישאר תקציבאית. יש לשייך לו תקציבאית אחרת לפני השינוי.`);
  let u = r.users.filter((e) => e.role === 'account' && e.teamId === t).map((e) => e.id);
  return commitOrganization(
    e,
    r,
    auditEvent('admin', 'team', i.id, i.name, 'עדכון התקציבאות בצוות', [
      {
        field: 'תקציבאיות',
        before: o.map((e) => USERS[e]?.full || e).join(', '),
        after: u.map((e) => USERS[e]?.full || e).join(', '),
      },
    ]),
  );
}

export function adminFn_3(e, t) {
  requirePermission(e, 'admin', 'manage');
  let n = structuredClone(e.organization),
    r = n.teams.find((e) => e.id === t && e.kind === 'account');
  if (!r) throw Error('הצוות לא נמצא.');
  if (
    n.users.some((e) => e.active && e.role === 'account' && e.teamId === t) ||
    n.clients.some((e) => e.teamId === t)
  )
    throw Error('אפשר למחוק רק צוות בלי אנשים ולקוחות.');
  return (
    (n.teams = n.teams.filter((e) => e.id !== t)),
    (n.users = n.users.map((e) =>
      e.teamId === t
        ? {
            ...e,
            teamId: '',
          }
        : e,
    )),
    commitOrganization(e, n, auditEvent('admin', 'team', r.id, r.name, 'מחיקת צוות', []))
  );
}

export function saveOrgUser(e, user, clientIds, replacementId = '', setDemoPassword = false) {
  requirePermission(e, 'admin', 'manage');
  let org = structuredClone(e.organization),
    old = org.users.find((e) => e.id === user.id);
  if (
    ((user = {
      ...user,
      name: user.name.trim(),
      email: user.email.trim().toLowerCase(),
      demoPasswordSet: user.demoPasswordSet || setDemoPassword,
    }),
    !user.name || !/^\S+@\S+\.\S+$/.test(user.email))
  )
    throw Error('יש להזין שם וכתובת מייל תקינה.');
  if (org.users.some((e) => e.id !== user.id && e.email === user.email))
    throw Error('כתובת המייל כבר משויכת למשתמש אחר.');
  if (user.id === 'admin' && (!user.active || user.role !== 'admin' || user.overrides.manage === false))
    throw Error('יש להשאיר את אדמין הדמו פעיל.');
  let team = org.teams.find((e) => e.id === user.teamId),
    expected =
      user.role === 'account'
        ? 'account'
        : user.role === 'traffic'
          ? 'traffic'
          : ['studio', 'studioManager'].includes(user.role)
            ? 'studio'
            : ['art', 'copy', 'creativeDirector'].includes(user.role)
              ? 'creative'
              : null;
  if (expected && user.teamId && (!team || team.kind !== expected))
    throw Error('יש לבחור צוות מתאים לתפקיד.');
  if (
    user.role === 'account' &&
    clientIds.some((e) => !org.clients.some((n) => n.id === e && n.teamId === user.teamId))
  )
    throw Error('אפשר לשייך לקוחות מתוך הצוות שנבחר בלבד.');
  if (
    old &&
    old.role !== user.role &&
    (e.briefs.some(
      (b) =>
        !['closed', 'completed'].includes(b.stage) &&
        (briefAccount(b) === old.id ||
          briefTraffic(b) === old.id ||
          Object.values(b.assignees).includes(old.memberId || '')),
    ) ||
      org.teams.some((e) => e.managerId === old.id))
  )
    throw Error('יש להעביר אחריות ועבודה פתוחה לפני שינוי התפקיד.');
  if (
    old?.teamId !== user.teamId &&
    old?.role === 'account' &&
    e.briefs.some((b) => briefAccount(b) === old.id && !['closed', 'completed'].includes(b.stage))
  )
    throw Error('יש להעביר בריפים פתוחים לפני מעבר לצוות אחר.');
  let next = e;
  if (old?.active && !user.active) {
    ((e = preserveDemoScenario(e)),
      (next = e),
      (user = {
        ...user,
        archive: {
          at: new Date().toISOString(),
          replacementId: replacementId || void 0,
          teamName: org.teams.find((e) => e.id === old.teamId)?.name || '',
          briefIds: e.briefs
            .filter(
              (b) =>
                briefAccount(b) === old.id ||
                briefTraffic(b) === old.id ||
                Object.values(b.assignees).includes(old.memberId || '') ||
                helper_33(b).includes(old.memberId || old.id) ||
                (!!old.memberId && b.studioReview?.reviewer === old.memberId),
            )
            .map((b) => b.id),
        },
      }));
    let hasWork = e.briefs.some(
        (b) =>
          b.stage !== 'closed' &&
          (b.stage !== 'completed' || old.role === 'account') &&
          (briefAccount(b) === old.id ||
            briefTraffic(b) === old.id ||
            Object.values(b.assignees).includes(old.memberId || '') ||
            helper_33(b).includes(old.memberId || old.id) ||
            (!!old.memberId && b.studioReview?.reviewer === old.memberId)),
      ),
      hasResponsibility =
        org.clients.some((e) => e.active && (e.trafficId === old.id || e.accountIds.includes(old.id))) ||
        org.teams.some((e) => e.managerId === old.id);
    if (hasWork || hasResponsibility) {
      let replacement = org.users.find(
        (e) =>
          e.id === replacementId &&
          e.id !== old.id &&
          e.active &&
          e.role === old.role &&
          (!old.job || e.job === old.job) &&
          (old.role !== 'account' || e.teamId === old.teamId),
      );
      if (!replacement) throw Error('יש לבחור מחליפה מתאימה להעברת העבודה והאחריות.');
      ((org.clients = org.clients.map((e) => ({
        ...e,
        trafficId: e.trafficId === old.id ? replacement.id : e.trafficId,
        accountIds: [...new Set(e.accountIds.map((e) => (e === old.id ? replacement.id : e)))],
      }))),
        (org.teams = org.teams.map((e) =>
          e.managerId === old.id
            ? {
                ...e,
                managerId: replacement.id,
              }
            : e,
        )));
      let reroute = old.memberId || old.id,
        target = replacement.memberId || replacement.id;
      next = {
        ...e,
        briefs: e.briefs.map((b) => {
          if (b.stage === 'closed' || (b.stage === 'completed' && old.role !== 'account')) return b;
          let changed = b;
          return (
            briefTraffic(b) === old.id &&
              (changed = {
                ...routeTraffic(changed, replacement.id),
                trafficOverride: true,
              }),
            briefAccount(b) === old.id &&
              (changed = {
                ...changed,
                accountId: replacement.id,
                completion: b.completion
                  ? {
                      ...b.completion,
                      recipientName: completionRecipient(b, b.completion),
                    }
                  : void 0,
                completionHistory: b.completionHistory?.map((t) => ({
                  ...t,
                  recipientName: completionRecipient(b, t),
                })),
              }),
            Object.values(b.assignees).includes(reroute) &&
              (changed = {
                ...changed,
                assignees: Object.fromEntries(
                  Object.entries(b.assignees).map(([e, t]) => [e, t === reroute ? target : t]),
                ),
                roleWork: Object.fromEntries(
                  b.roles.map((t) => [t, b.assignees[t] === reroute ? 'waiting' : roleStatus(b, t)]),
                ),
                work: 'waiting',
              }),
            Object.values(b.approverAssignments || {}).includes(reroute) &&
              (changed = {
                ...changed,
                approverAssignments: Object.fromEntries(
                  Object.entries(b.approverAssignments || {}).map(([e, t]) => [
                    e,
                    t === reroute ? target : t,
                  ]),
                ),
              }),
            helper_33(b).includes(reroute) &&
              b.roleApproverAssignments &&
              (changed = {
                ...changed,
                roleApproverAssignments: Object.fromEntries(
                  Object.entries(b.roleApproverAssignments).map(([e, t]) => [
                    e,
                    Object.fromEntries(Object.entries(t).map(([e, t]) => [e, t === reroute ? target : t])),
                  ]),
                ),
              }),
            b.studioReview?.reviewer === reroute &&
              (changed = {
                ...changed,
                studioReview: {
                  ...b.studioReview,
                  reviewer: target,
                },
              }),
            changed === b
              ? b
              : {
                  ...changed,
                  messages: changed.messages.map((m) =>
                    !m.resolved && [old.id, reroute].includes(m.recipient)
                      ? {
                          ...m,
                          recipient: replacement.id,
                        }
                      : m,
                  ),
                  history: [
                    ...b.history,
                    log(
                      'מנהל המערכת העביר את האחריות מ' +
                        old.name +
                        ' ל' +
                        replacement.name +
                        ' בעקבות השבתת משתמש',
                    ),
                  ],
                }
          );
        }),
      };
    }
  }
  if (user.role === 'account' && user.active) {
    if (
      old &&
      next.briefs.some(
        (b) =>
          briefAccount(b) === user.id &&
          !['closed', 'completed'].includes(b.stage) &&
          !org.clients.some((t) => t.name === b.client && clientIds.includes(t.id)),
      )
    )
      throw Error('יש להעביר בריפים פתוחים לפני הסרת הרשאה ללקוח שלהם.');
    org.clients = org.clients.map((e) => ({
      ...e,
      accountIds: [
        ...e.accountIds.filter((e) => e !== user.id),
        ...(clientIds.includes(e.id) ? [user.id] : []),
      ],
    }));
  }
  if (!['art', 'copy', 'studio', 'studioManager', 'creativeDirector'].includes(user.role) && user.memberId) {
    let oldMember = user.memberId;
    ((user = {
      ...user,
      memberId: void 0,
      job: void 0,
    }),
      (next = {
        ...next,
        members: next.members.map((m) =>
          m.id === oldMember
            ? {
                ...m,
                active: false,
                reason: 'התפקיד השתנה',
              }
            : m,
        ),
      }));
  }
  if (['art', 'copy', 'studio', 'studioManager', 'creativeDirector'].includes(user.role)) {
    ((user.memberId = user.memberId || 'person-' + user.id),
      (user.job =
        user.role === 'art'
          ? 'ארט'
          : user.role === 'copy'
            ? 'קופירייטרים'
            : user.role === 'studioManager'
              ? 'מנהלת הסטודיו'
              : user.role === 'creativeDirector'
                ? 'מנהל קריאייטיב'
                : user.job || 'סטודיו'));
    let existing = next.members.find((e) => e.id === user.memberId),
      m = {
        id: user.memberId,
        name: user.name,
        role: user.job,
        active: user.active && (old?.active === false ? true : (existing?.active ?? true)),
        reason: user.active ? (old?.active === false ? '' : existing?.reason || '') : 'המשתמש אינו פעיל',
        notes: existing?.notes || '',
        absences: existing?.absences || [],
      };
    next = {
      ...next,
      members: existing ? next.members.map((e) => (e.id === m.id ? m : e)) : [...next.members, m],
    };
  }
  org.users = old
    ? org.users.map((e) => (e.id === user.id ? user : e))
    : [...org.users, seedProfilePhoto(user)];
  let remaining = organizationIssues(org);
  if (remaining.length) throw Error(remaining[0].name + ': ' + remaining[0].reason);
  let fields = [
    {
      field: 'שם',
      before: old?.name || '',
      after: user.name,
    },
    {
      field: 'מייל',
      before: old?.email || '',
      after: user.email,
    },
    {
      field: 'תפקיד',
      before: old ? ORG_ROLES[old.role] : '',
      after: ORG_ROLES[user.role],
    },
    {
      field: 'צוות',
      before: e.organization.teams.find((e) => e.id === old?.teamId)?.name || '',
      after: org.teams.find((e) => e.id === user.teamId)?.name || '',
    },
    {
      field: 'מצב',
      before: old ? (old.active ? 'פעיל' : 'לא פעיל') : '',
      after: user.active ? 'פעיל' : 'לא פעיל',
    },
    {
      field: 'הרשאות בפועל',
      before: old
        ? effectivePermissions(e.organization, old)
            .map((p) => PERMISSIONS[p])
            .join(' · ')
        : '',
      after: effectivePermissions(org, user)
        .map((p) => PERMISSIONS[p])
        .join(' · '),
    },
    {
      field: 'לקוחות מורשים',
      before: e.organization.clients
        .filter((e) => e.accountIds.includes(user.id))
        .map((e) => e.name)
        .join(' · '),
      after: org.clients
        .filter((e) => e.accountIds.includes(user.id))
        .map((e) => e.name)
        .join(' · '),
    },
  ];
  return (
    setDemoPassword &&
      fields.push({
        field: 'סיסמת דמו',
        before: old?.demoPasswordSet ? 'הוגדרה' : 'לא הוגדרה',
        after: 'עודכנה',
      }),
    replacementId &&
      !user.active &&
      fields.push({
        field: 'העברת אחריות',
        before: old?.name || '',
        after: org.users.find((e) => e.id === replacementId)?.name || '',
      }),
    commitOrganization(
      collectAnalytics(e, next),
      org,
      auditEvent(
        'admin',
        'user',
        user.id,
        user.name,
        old ? 'עדכון משתמש' : 'יצירת משתמש',
        fields.filter((e) => e.before !== e.after),
      ),
    )
  );
}

export function savePersonalStats(e, role, setting) {
  requirePermission(e, 'admin', 'manage');
  let org = structuredClone(e.organization),
    before = org.personalStats?.[role] || {};
  org.personalStats = {
    ...(org.personalStats || {}),
    [role]: {
      off: !!setting.off,
      hidden: [...new Set(setting.hidden || [])],
    },
  };
  let describe = (v) =>
    v.off
      ? 'מוסתרת'
      : 'מוצגת' + (v.hidden?.length ? ' · ' + v.hidden.length + ' פריטים מוסתרים' : ' · כל הנתונים');
  return commitOrganization(
    e,
    org,
    auditEvent(
      'admin',
      'role',
      role,
      ORG_ROLES[role],
      'עדכון סטטיסטיקה אישית',
      [
        {
          field: 'סטטיסטיקה אישית בדשבורד',
          before: describe(before),
          after: describe(setting),
        },
      ].filter((e) => e.before !== e.after),
    ),
  );
}

export function saveRolePermissions(e, role, permissions) {
  if ((requirePermission(e, 'admin', 'manage'), role === 'admin' && !permissions.includes('manage')))
    throw Error('יש להשאיר הרשאת ניהול לאדמין.');
  let permitted = [...DEFAULT_PERMISSIONS[role], 'overview', 'overviewAct'];
  if (permissions.some((p) => !permitted.includes(p))) throw Error('הפעולה אינה זמינה לתפקיד זה.');
  let org = structuredClone(e.organization),
    before = org.rolePermissions[role];
  return (
    (org.rolePermissions[role] = permissions),
    commitOrganization(
      e,
      org,
      auditEvent('admin', 'role', role, ORG_ROLES[role], 'עדכון תבנית הרשאות', [
        {
          field: 'פעולות מותרות',
          before: before.map((p) => PERMISSIONS[p]).join(' · '),
          after: permissions.map((p) => PERMISSIONS[p]).join(' · '),
        },
      ]),
    )
  );
}

export function auditBriefChanges(before, after, actor) {
  if (before === after) return after;
  after = reconcileWorkflowNotifications(before, after, actor);
  let fields = {
      client: 'לקוח',
      title: 'שם הבריף',
      deadline: 'מועד הגשה',
      stage: 'סטטוס',
      priority: 'עדיפות',
      priorityDate: 'יום עבודה',
      frozen: 'הקפאה',
      freezeReason: 'סיבת הקפאה',
      accountId: 'ניהול הלקוח',
      trafficId: 'טראפיקית',
      round: 'סבב',
      department: 'סוג בריף',
      background: 'רקע',
      task: 'משימה',
      deliverables: 'תוצרים נדרשים',
      materials: 'חומרים',
      workflowValues: 'שדות בטפסי התהליך',
      assignees: 'צוות',
      approverAssignments: 'מאשרים',
      roleWork: 'מצב העבודה',
      feedback: 'השלמות',
      revision: 'עדכון בריף',
      completion: 'סיכום סבב',
      memberSummaries: 'סיכומי צוות',
      messages: 'הודעות',
    },
    person = (e) => USERS[e]?.full || after.members.find((m) => m.id === e)?.name || e,
    display = (key, v) => {
      if (v == null) return '';
      if (key === 'customValues') return customFieldText(v);
      if (key === 'workflowValues')
        return Object.entries(v)
          .flatMap(([form, values]) =>
            Object.entries(values).map(
              ([n, r]) =>
                `${form} · ${after.organization?.briefFields?.find((e) => e.id === n)?.label || n}: ${r}`,
            ),
          )
          .join('\n');
      if (key === 'stage') return STAGES[v] || String(v);
      if (key === 'department') return DEPTS[v] || String(v);
      if (['accountId', 'trafficId'].includes(key)) return person(String(v));
      if (typeof v == 'boolean') return v ? 'כן' : 'לא';
      if (key === 'assignees' || key === 'approverAssignments')
        return Object.entries(v)
          .map(([e, t]) => e + ': ' + person(t))
          .join('\n');
      if (key === 'roleWork')
        return Object.entries(v)
          .map(([e, status]) => e + ': ' + WORK[status])
          .join('\n');
      if (key === 'messages')
        return v
          .map(
            (m) =>
              person(m.author) +
              ' → ' +
              (m.recipient === 'all' ? 'צ׳אט הבריף' : person(m.recipient)) +
              ': ' +
              m.text +
              (m.resolved ? ' [טופל]' : ''),
          )
          .join('\n');
      if (key === 'memberSummaries')
        return v
          .map(
            (e) =>
              e.role +
              ' · ' +
              e.name +
              '\n' +
              e.performed +
              '\nנמסר: ' +
              e.sent +
              (e.links ? '\n' + e.links : ''),
          )
          .join('\n\n');
      if (key === 'completion') return completionText(v);
      if (key === 'revision') {
        let e = v;
        return (
          (e.status === 'pending' ? 'ממתין לאישור' : e.status === 'returned' ? 'הוחזר להשלמות' : 'טיוטה') +
          '\n' +
          Object.entries(e.content)
            .map(
              ([e, t]) =>
                (CONTENT_LABELS[e] || e) +
                ': ' +
                (Array.isArray(t)
                  ? t.join(' · ')
                  : typeof t == 'object'
                    ? Object.entries(t || {})
                        .map(([e, t]) => e + ': ' + t)
                        .join(' · ')
                    : String(t || '')),
            )
            .join('\n') +
          (e.feedback ? '\nהערות: ' + e.feedback : '')
        );
      }
      return String(v);
    },
    events = after.briefs.flatMap((b) => {
      let old = before.briefs.find((e) => e.id === b.id);
      if (old === b) return [];
      let changes = Object.entries(fields).flatMap(([key, n]) => {
        let r = display(key, old?.[key]),
          o = display(key, b[key]);
        return r === o
          ? []
          : [
              {
                field: n,
                before: r,
                after: o,
              },
            ];
      });
      return changes.length
        ? [
            auditEvent(
              actor,
              'brief',
              String(b.id),
              b.client + ' · ' + b.title,
              old ? 'עדכון בריף' : 'יצירת בריף',
              changes,
            ),
          ]
        : [];
    });
  return collectAnalytics(
    before,
    events.length
      ? {
          ...after,
          audit: [...(after.audit || []), ...events],
        }
      : after,
  );
}

export function conciseSummaryText(e, b) {
  let context = b ? b.client + ' · ' + b.title + ' · סבב ' : '';
  return [
    ...new Set(
      e
        .split('\n')
        .map((e) => e.trim())
        .filter(
          (e) =>
            e &&
            e !== 'סיכום פיקטיבי לצורך ההדגמה.' &&
            !(context && e.startsWith(context)) &&
            !(
              b &&
              e.startsWith('בהתאם למשימה: ') &&
              (e.slice(14).trim() === (b.roleTasks.ארט || '').trim() ||
                Object.values(b.roleTasks).some((t) => e === 'בהתאם למשימה: ' + t) ||
                e === 'בהתאם למשימה: ' + b.task)
            ),
        ),
    ),
  ].join('\n');
}

export function syncOrgMembers(e) {
  return {
    ...e,
    members: e.members.map((m) => {
      let n = e.organization?.users.find((e) => e.memberId === m.id);
      return n
        ? {
            ...m,
            name: n.name,
            role: n.job || m.role,
            active: n.active && m.active,
          }
        : m;
    }),
  };
}

export function upgradeOrganization(org) {
  if (
    (org.clientSplitVersion ||
      (org = {
        ...org,
        clientSplitVersion: 1,
        clients: org.clients.map((e) =>
          CLIENT_OWNER[e.name]
            ? {
                ...e,
                accountIds: [CLIENT_OWNER[e.name]],
              }
            : e,
        ),
      }),
    org.dashboardAppearanceVersion ||
      (org = {
        ...org,
        dashboardAppearanceVersion: 1,
        users: org.users.map((e) => ({
          ...e,
          appearance: defaultUserAppearance(e.id, e.role),
        })),
      }),
    (org.dashboardAppearanceVersion || 0) < 2 &&
      (org = {
        ...org,
        dashboardAppearanceVersion: 2,
        users: org.users.map((e) => ({
          ...e,
          appearance: reviewedDashboardAppearance(e.appearance || defaultUserAppearance(e.id, e.role)),
        })),
      }),
    (org.dashboardAppearanceVersion || 0) < 3 &&
      (org = {
        ...org,
        dashboardAppearanceVersion: 3,
        users: org.users.map((e) => {
          let appearance = configuredUserAppearance(e.id);
          return appearance
            ? {
                ...e,
                appearance: appearance,
              }
            : e;
        }),
      }),
    (org.dashboardAppearanceVersion || 0) < 4 &&
      (org = {
        ...org,
        dashboardAppearanceVersion: 4,
        users: org.users.map((e) =>
          e.id === 'trafficManager'
            ? {
                ...e,
                appearance: {
                  ...(e.appearance || defaultUserAppearance(e.id, e.role)),
                  whiteControls: true,
                },
              }
            : e,
        ),
      }),
    (org.dashboardAppearanceVersion || 0) < 5 &&
      (org = {
        ...org,
        dashboardAppearanceVersion: 5,
        users: org.users.map((e) => ({
          ...e,
          appearance: PASTEL_APPEARANCE,
        })),
      }),
    !org.overviewPermissionsVersion)
  ) {
    org = {
      ...org,
      overviewPermissionsVersion: 1,
      rolePermissions: {
        ...org.rolePermissions,
      },
    };
    for (let role of ['traffic', 'trafficManager', 'accountManager', 'studioManager'])
      org.rolePermissions[role] = [
        ...new Set([...(org.rolePermissions[role] || DEFAULT_PERMISSIONS[role]), 'overview']),
      ];
  }
  if ((org.overviewPermissionsVersion || 0) < 2) {
    org = {
      ...org,
      overviewPermissionsVersion: 2,
      rolePermissions: {
        ...org.rolePermissions,
      },
    };
    for (let role of ['trafficManager', 'accountManager', 'studioManager'])
      org.rolePermissions[role] = [
        ...new Set([...(org.rolePermissions[role] || DEFAULT_PERMISSIONS[role]), 'overviewAct']),
      ];
  }
  let t = [...STATISTICS_DEMO_MEMBERS, ...socialManagerValue],
    additions = createOrganization(t).users.filter(
      (n) =>
        t.some((m) => m.id === n.memberId) &&
        !org.users.some((e) => e.id === n.id || e.memberId === n.memberId),
    );
  org = {
    ...org,
    users: [...org.users, ...additions],
  };
  {
    let t = createOrganization([]),
      n = t.users.filter(
        (t) => ['manager2', 'account3', 'account4'].includes(t.id) && !org.users.some((e) => e.id === t.id),
      ),
      r = org.teams.some((e) => e.id === 'clients-2')
        ? org.teams
        : [...org.teams, t.teams.find((e) => e.id === 'clients-2')],
      i = org.clients.map((e) =>
        e.name === 'שטראוס'
          ? {
              ...e,
              name: 'דנונה',
            }
          : e,
      ),
      a = [
        ...i,
        ...t.clients
          .filter((e) => !i.some((t) => t.name === e.name))
          .map((e, t) => ({
            ...e,
            id: 'client-k' + t,
          })),
      ];
    org = {
      ...org,
      users: [...org.users, ...n],
      teams: r,
      clients: a,
    };
  }
  return (
    (org = accountFn_2(org)),
    {
      ...org,
      rolePermissions: {
        ...structuredClone(DEFAULT_PERMISSIONS),
        ...org.rolePermissions,
      },
      users: org.users
        .map(seedProfilePhoto)
        .map((e) =>
          e.appearance
            ? e
            : {
                ...e,
                appearance: defaultUserAppearance(e.id, e.role),
              },
        )
        .map((e) =>
          e.role === 'studio' && e.job === 'מנהל קריאייטיב'
            ? {
                ...e,
                role: 'creativeDirector',
              }
            : e,
        ),
    }
  );
}

export function ensurePendingRevisionExample(e) {
  let demoKey = 'active-brief-revision-pending';
  if (e.briefs.some((b) => b.demoKey === demoKey)) return e;
  let n = Math.max(e.nextId, ...e.briefs.map((b) => b.id + 1)),
    approvedAt = new Date(Date.now() - 4 * 36e5).toISOString(),
    startedAt = new Date(Date.now() - 3 * 36e5).toISOString(),
    a = {
      ...newBrief(n),
      demoKey: demoKey,
      briefNumber: String(n),
      client: 'לומינה',
      accountId: 'account',
      trafficId: 'traffic',
      title: 'השקת תאורה לסלון',
      department: 'creative',
      roles: ['ארט', 'קופירייטרים'],
      assignees: {
        ארט: 'yaniv',
        קופירייטרים: 'daniel',
      },
      roleWork: {
        ארט: 'working',
        קופירייטרים: 'working',
      },
      stage: 'active',
      work: 'working',
      deadline: dateAt(1, '16:00'),
      priority: 3.5,
      priorityDate: dateAt(0).slice(0, 10),
      background: 'קמפיין דיגיטל להשקת סדרת גופי תאורה לסלון, לקהל שמחדש את הבית לקראת הסתיו.',
      task: 'לפתח מודעה שמציגה את מגוון גופי התאורה ומובילה לקטלוג המלא.',
      deliverables: 'מודעה דיגיטלית אחת וסטורי בגודל 1080×1920.',
      roleTasks: {
        ארט: 'לעצב מודעת השקה וסטורי על בסיס צילומי המוצרים המאושרים.',
        קופירייטרים: 'להציע כותרת השקה וטקסט קצר שמוביל לקטלוג.',
      },
      roundApprovals: [
        {
          round: 1,
          approvedAt: approvedAt,
          actor: 'traffic',
        },
      ],
      history: [
        {
          time: approvedAt,
          text: 'מאיה רוזן אישרה את הבריף ושיבצה את הצוותים.',
        },
        {
          time: startedAt,
          text: 'יניב ודניאל התחילו עבודה על הכיוון שאושר.',
        },
      ],
      messages: [
        {
          id: demoKey + '-start',
          author: 'traffic',
          recipient: 'all',
          system: true,
          text: 'הבריף אושר והצוות התחיל לעבוד לפי ההנחיות המקוריות.',
          time: approvedAt,
          resolved: true,
        },
      ],
    },
    draft = {
      ...a,
      task: 'הלקוח ביקש למקד את המודעה בגוף התאורה החדש ״אור״, להחליף את המסר ל״האור שמשנה את הסלון״ ולהוביל ישירות לעמוד המוצר במקום לקטלוג.',
      deliverables: 'מודעה דיגיטלית, סטורי 1080×1920 ושתי גרסאות כותרת לבדיקה.',
      roleTasks: {
        ארט: 'להחליף את צילום המאסטר לתמונת גוף התאורה ״אור״ ולהתאים את המודעה והסטורי למסר החדש.',
        קופירייטרים: 'לפתח שתי גרסאות לכותרת ״האור שמשנה את הסלון״ וקריאה לפעולה לעמוד המוצר.',
      },
    };
  return saveBriefRevision(
    {
      ...e,
      nextId: n + 1,
      briefs: [...e.briefs, a],
    },
    draft,
    true,
    'account',
  );
}

export function ensureFourPersonStudioExample(e) {
  let demoKey = 'four-person-studio';
  if (e.briefs.some((e) => e.demoKey === demoKey)) return e;
  let members = [
      ...e.members,
      ...EXTRA_MEMBERS.filter((m) => !e.members.some((existing) => existing.id === m.id)),
    ],
    people = STUDIO_ROLES.map((role) => members.find((m) => m.role === role && m.active));
  if (people.some((person) => !person)) return e;
  let i = Math.max(e.nextId, ...e.briefs.map((e) => e.id + 1)),
    startedAt = new Date(Date.now() - 45 * 6e4).toISOString(),
    roleTasks = {
      סטודיו: 'התאמת שפת הקמפיין לבאנרים ולמודעות בשלושה פורמטים.',
      'טיפול תמונה': 'ריטוש ארבע תמונות מוצר והתאמת תאורה ורקע.',
      מושיין: 'הנפשת סרטון השקה באורך 10 שניות והתאמה לסטורי.',
      'דיגיטל · AI': 'יצירת רקעים משלימים והתאמת החומרים לעמוד הנחיתה.',
    },
    b = {
      ...newBrief(i),
      demoKey: demoKey,
      briefNumber: String(i),
      client: 'לומינה',
      accountId: 'account',
      trafficId: clientTraffic('לומינה'),
      title: 'השקת קולקציית הסתיו בדיגיטל',
      department: 'studio',
      roles: [...STUDIO_ROLES],
      stage: 'active',
      work: 'working',
      deadline: dateAt(0, '18:00'),
      priority: e.briefs.length,
      background: 'השקת קולקציית התאורה החדשה באתר וברשתות החברתיות.',
      task: 'להכין את חבילת ההשקה לדיגיטל: התאמות עיצוב, ריטוש תמונות המוצרים, סרטון מונפש ורקעים לעמוד הנחיתה. יש לשמור על שפה אחידה בין כל התוצרים.',
      deliverables: 'באנרים בשלושה גדלים, ארבע תמונות מוצר, סרטון 10 שניות ורקעים לעמוד נחיתה.',
      roleTasks: roleTasks,
      assignees: Object.fromEntries(STUDIO_ROLES.map((role, t) => [role, people[t].id])),
      roleWork: Object.fromEntries(
        STUDIO_ROLES.map((role) => [role, role === 'דיגיטל · AI' ? 'waiting' : 'working']),
      ),
      roundApprovals: [
        {
          round: 1,
          approvedAt: startedAt,
          actor: clientTraffic('לומינה'),
        },
      ],
      messages: people.flatMap((person, t) =>
        STUDIO_ROLES[t] === 'דיגיטל · AI'
          ? []
          : [
              {
                id: `four-studio-start-${i}-${person.id}`,
                author: memberUser(person.id),
                recipient: 'all',
                text: person.name + ' התחיל/ה עבודה.',
                time: startedAt,
                resolved: true,
                system: true,
                kind: 'member-status',
                memberId: person.id,
                memberName: person.name,
                memberRole: STUDIO_ROLES[t],
                round: 1,
                workStatus: 'working',
              },
            ],
      ),
      history: [
        {
          time: startedAt,
          text: 'הבריף אושר ושובץ על ידי ' + USERS[clientTraffic('לומינה')].full,
        },
      ],
    };
  return {
    ...e,
    nextId: i + 1,
    briefs: [...e.briefs, b],
  };
}

export function ensureInformedExamples(e) {
  if (e.briefs.some((b) => b.demoKey === 'cd-performs' || b.demoKey === 'studio-informed')) return e;
  let t = (t, role) => e.members.some((m) => m.id === t && m.role === role && m.active);
  if (
    !t('yaniv', 'ארט') ||
    !t('daniel', 'קופירייטרים') ||
    !t('creative-director-3', 'מנהל קריאייטיב') ||
    !t('studio-manager-demo', 'מנהלת הסטודיו') ||
    !t('itai', 'סטודיו')
  )
    return e;
  let n = Math.max(e.nextId, ...e.briefs.map((b) => b.id + 1)),
    r = (min) => new Date(Date.now() - min * 6e4).toISOString(),
    active = (b, traffic, startedAt, people) => ({
      ...b,
      briefNumber: String(b.id),
      accountId: 'account',
      trafficId: traffic,
      stage: 'active',
      priority: e.briefs.length + b.id,
      roundApprovals: [
        {
          round: 1,
          approvedAt: startedAt,
          actor: traffic,
        },
      ],
      messages: people.map(([memberId, name, role]) => ({
        id: `informed-demo-start-${b.id}-${memberId}`,
        author: memberUser(memberId),
        recipient: 'all',
        text: name + ' התחיל/ה עבודה.',
        time: startedAt,
        resolved: true,
        system: true,
        kind: 'member-status',
        memberId: memberId,
        memberName: name,
        memberRole: role,
        round: 1,
        workStatus: 'working',
      })),
      history: [
        {
          time: startedAt,
          text: 'הבריף אושר ושובץ על ידי ' + USERS[traffic].full,
        },
      ],
    }),
    t1 = clientTraffic('נובה מרקט'),
    t2 = clientTraffic('לומינה'),
    s = normalizeRoles(
      active(
        {
          ...newBrief(n++),
          demoKey: 'cd-performs',
          client: 'נובה מרקט',
          title: 'קונספט לקמפיין 10 שנים',
          department: 'creative',
          roles: ['ארט', 'מנהל קריאייטיב'],
          background: 'נובה מרקט חוגגת 10 שנים. הלקוח מבקש קונספט חגיגי שיוביל את כל מהלכי השנה.',
          task: 'לפתח שני כיווני קונספט לקמפיין העשור, עם ויזואל מוביל וכותרת לכל כיוון.',
          deliverables: 'שני כיווני קונספט, ויזואל מוביל לכל כיוון ומצגת קצרה להצגה ללקוח.',
          roleTasks: {
            ארט: 'פיתוח הוויזואל המוביל לשני הכיוונים.',
            'מנהל קריאייטיב': 'הובלת הקונספט וכתיבת הכותרות לשני הכיוונים.',
          },
          assignees: {
            ארט: 'yaniv',
            'מנהל קריאייטיב': 'creative-director-3',
          },
          roleWork: {
            ארט: 'working',
            'מנהל קריאייטיב': 'working',
          },
          work: 'working',
          deadline: dateAt(1, '17:00'),
          approvers: ['תקציבאי/ת'],
          approverAssignments: {
            'תקציבאי/ת': 'account',
          },
          informed: ['קופירייטרים'],
          informedAssignments: {
            קופירייטרים: 'daniel',
          },
        },
        t1,
        r(50),
        [
          ['yaniv', 'יניב אשואל', 'ארט'],
          ['creative-director-3', 'עידו ברק', 'מנהל קריאייטיב'],
        ],
      ),
    ),
    c = normalizeRoles(
      active(
        {
          ...newBrief(n++),
          demoKey: 'studio-informed',
          client: 'לומינה',
          title: 'התאמות מודעות לעיתונות',
          department: 'studio',
          roles: ['סטודיו'],
          background: 'הקונספט של קולקציית התאורה אושר, ועכשיו מתאימים אותו לעיתונות המודפסת.',
          task: 'להתאים את המודעה המאושרת לשלושה גדלים של עיתונות ולהכין קבצים לדפוס.',
          deliverables: 'שלוש מודעות מוכנות לדפוס, בגדלים שנקבעו מול המדיה.',
          roleTasks: {
            סטודיו: 'התאמת המודעה לשלושת הגדלים והכנת קבצי דפוס.',
          },
          assignees: {
            סטודיו: 'itai',
          },
          roleWork: {
            סטודיו: 'working',
          },
          work: 'working',
          deadline: dateAt(1, '14:00'),
          approvers: ['ארט'],
          approverAssignments: {
            ארט: 'yaniv',
          },
          informed: ['מנהל קריאייטיב', 'מנהלת הסטודיו'],
          informedAssignments: {
            'מנהל קריאייטיב': 'creative-director-3',
            'מנהלת הסטודיו': 'studio-manager-demo',
          },
        },
        t2,
        r(35),
        [['itai', 'איתי רוזן', 'סטודיו']],
      ),
    ),
    out = {
      ...e,
      nextId: n,
      briefs: [...e.briefs, s, c],
    };
  return ((out = notifyBriefAssignment(out, s.id, t1)), (out = notifyBriefAssignment(out, c.id, t2)), out);
}

export function multiApproverSourceFn(e) {
  if (e.briefs.some((e) => e.demoKey === 'multi-approver-source')) return e;
  let t = (t, n) => e.members.some((e) => e.id === t && e.role === n && e.active);
  if (
    !t('yaniv', 'ארט') ||
    !t('dana', 'ארט') ||
    !t('daniel', 'קופירייטרים') ||
    !t('shani', 'קופירייטרים') ||
    !t('itai', 'סטודיו') ||
    !t('studio-second', 'סטודיו') ||
    !t('creative-director-4', 'מנהל קריאייטיב')
  )
    return e;
  let n = Math.max(e.nextId, ...e.briefs.map((e) => e.id + 1)),
    r = (e) => new Date(Date.now() - e * 6e4).toISOString(),
    i = 'דיסקונט',
    a = clientTraffic(i),
    o = {
      authorId: a,
      round: 1,
      team: 'ארט: יניב אשואל · ארט: דנה אבידר · קופי: דניאל גולן · קופי: שני לביא',
      performed:
        'פותחה שפת הקמפיין למסלול החיסכון לילדים: ויזואל מוביל לדיגיטל וסדרת מודעות לעיתונות, עם כותרות וטקסטים לכל פורמט.',
      sent: 'מאסטר דיגיטל מאושר, שלוש מודעות עיתונות מאושרות וקובצי מקור.',
      links: '',
      notes: 'הלקוח אישר את שני החלקים. אפשר להמשיך לביצוע בסטודיו.',
      finishedAt: r(1560),
    },
    s = {
      ...newBrief(n++),
      demoKey: 'multi-approver-source',
      client: i,
      title: 'מסלול חיסכון לילדים',
      accountId: 'account',
      trafficId: a,
      department: 'creative',
      roles: ['ארט', 'ארט#2', 'קופירייטרים', 'קופירייטרים#2'],
      assignees: {
        ארט: 'yaniv',
        'ארט#2': 'dana',
        קופירייטרים: 'daniel',
        'קופירייטרים#2': 'shani',
      },
      roleTasks: {
        ארט: 'ויזואל מוביל לדיגיטל ולאתר.',
        'ארט#2': 'סדרת מודעות לעיתונות.',
        קופירייטרים: 'כותרות וטקסטים לדיגיטל.',
        'קופירייטרים#2': 'טקסטים למודעות העיתונות.',
      },
      roleWork: {
        ארט: 'done',
        'ארט#2': 'done',
        קופירייטרים: 'done',
        'קופירייטרים#2': 'done',
      },
      stage: 'completed',
      work: 'done',
      round: 1,
      topic: 'קמפיינים ומהלכים',
      background:
        'דיסקונט משיקה מסלול חיסכון לילדים, עם הפקדה חודשית קבועה ומענק פתיחה. הקהל הוא הורים לילדים עד גיל 12.',
      task: 'לפתח שפת קמפיין להשקה: ויזואל מוביל לדיגיטל וסדרת מודעות לעיתונות, עם כותרות וטקסטים.',
      deliverables: o.sent,
      completion: o,
      completionHistory: [o],
      history: [
        {
          time: o.finishedAt,
          text: 'סבב 1 הסתיים: ' + o.performed,
        },
      ],
      messages: [
        {
          id: 'completion-multi-approver-source',
          author: a,
          recipient: 'account',
          text: completionText(o),
          time: o.finishedAt,
          resolved: true,
        },
      ],
    },
    c = String(s.id);
  s.briefNumber = c;
  let l = {
      סטודיו: 'באנרים לאתר ולדיגיטל בכל המידות לפי המאסטר.',
      'סטודיו#2': 'מודעות לעיתונות בשלושה גדלים והכנת קבצים לדפוס.',
    },
    u = (e, t) => ({
      ...newBrief(n++),
      demoKey: e,
      briefNumber: c,
      baseBriefId: s.id,
      client: i,
      title: t,
      accountId: 'account',
      trafficId: a,
      department: 'studio',
      roles: ['סטודיו', 'סטודיו#2'],
      roleTasks: {
        ...l,
      },
      topic: 'קמפיינים ומהלכים',
      figmaLink: value_33,
      background:
        'הקמפיין למסלול החיסכון לילדים אושר בקריאייטיב. עכשיו מבצעים אותו לכל הפורמטים, לפי המאסטר והמודעות המאושרות.',
      task: 'לבצע את הקמפיין בשני חלקים: באנרים לאתר ולדיגיטל, ומודעות לעיתונות עם קבצי דפוס.',
      deliverables: 'באנרים בשש מידות, שלוש מודעות עיתונות וקובצי דפוס.',
      approvers: ['ארט'],
      informed: ['קופירייטרים'],
    }),
    d = r(95),
    f = {
      ...u('multi-approver-exec', 'מסלול חיסכון לילדים'),
      stage: 'active',
      work: 'working',
      deadline: dateAt(1, '15:00'),
      priority: e.briefs.length + 1,
      assignees: {
        סטודיו: 'itai',
        'סטודיו#2': 'studio-second',
      },
      roleWork: {
        סטודיו: 'working',
        'סטודיו#2': 'working',
      },
      approverAssignments: {
        ארט: 'yaniv',
      },
      roleApproverAssignments: {
        'סטודיו#2': {
          ארט: 'dana',
        },
      },
      informedAssignments: {
        קופירייטרים: 'daniel',
      },
      extraInformed: [
        {
          role: 'קופירייטרים',
          id: 'shani',
        },
      ],
      roundApprovals: [
        {
          round: 1,
          approvedAt: d,
          actor: a,
        },
      ],
      messages: [
        ['itai', 'איתי רוזן', 'סטודיו'],
        ['studio-second', 'תמר הדר', 'סטודיו#2'],
      ].map(([e, t, n]) => ({
        id: `multi-approver-start-${e}`,
        author: memberUser(e),
        recipient: 'all',
        text: t + ' התחיל/ה עבודה.',
        time: d,
        resolved: true,
        system: true,
        kind: 'member-status',
        memberId: e,
        memberName: t,
        memberRole: n,
        round: 1,
        workStatus: 'working',
      })),
      history: [
        {
          time: d,
          text: 'הבריף אושר ושובץ על ידי ' + USERS[a].full,
        },
      ],
    },
    p = {
      ...u('multi-approver-pending', 'מסלול חיסכון לילדים · שילוט בסניפים'),
      stage: 'pending',
      deadline: dateAt(2, '12:00'),
      priority: e.briefs.length + 2,
      roleTasks: {
        סטודיו: 'שלטי חלון לסניפים בשני גדלים.',
        'סטודיו#2': 'סטנדים לדלפקי השירות ופליירים.',
      },
      task: 'להתאים את הקמפיין לשילוט בסניפים: שלטי חלון, סטנדים לדלפקי השירות ופליירים.',
      deliverables: 'שני גדלי שלטי חלון, סטנד דלפק ופלייר A5.',
      history: [
        {
          time: r(40),
          text: USERS.account.full + ' שלחה את הבריף לאישור הטראפיק.',
        },
      ],
    },
    m = {
      ...e,
      nextId: n,
      briefs: [...e.briefs, s, f, p],
    };
  ((m = notifyBriefAssignment(m, f.id, a)), (m = reconcileWorkflowNotifications(e, m, 'account')));
  {
    let e = a,
      t = Math.max(m.nextId, ...m.briefs.map((e) => e.id + 1)),
      n = r(240),
      o = {
        ...newBrief(t),
        demoKey: 'multi-approver-signage',
        briefNumber: c,
        baseBriefId: s.id,
        client: i,
        title: 'מסלול חיסכון לילדים · מודעות לרשתות',
        accountId: 'account',
        trafficId: e,
        department: 'studio',
        roles: ['סטודיו'],
        roleTasks: {
          סטודיו: 'התאמת הוויזואל המוביל לפוסטים ולסטוריז בפייסבוק ובאינסטגרם.',
        },
        assignees: {
          סטודיו: 'itai',
        },
        roleWork: {
          סטודיו: 'working',
        },
        stage: 'active',
        work: 'working',
        deadline: dateAt(0, '17:00'),
        priority: m.briefs.length + 1,
        topic: 'קמפיינים ומהלכים',
        background: 'הקמפיין למסלול החיסכון לילדים אושר. המדיה ביקשה סדרת מודעות לרשתות לקראת העלייה לאוויר.',
        task: 'להתאים את הוויזואל המוביל לפוסטים ולסטוריז, בשלוש וריאציות של כותרת.',
        deliverables: 'שלושה פוסטים, שלושה סטוריז וקובצי מקור.',
        approvers: ['ארט'],
        approverAssignments: {
          ארט: 'yaniv',
        },
        extraApprovers: [
          {
            role: 'ארט',
            id: 'creative-director-4',
            of: 'סטודיו',
            added: true,
          },
        ],
        roundApprovals: [
          {
            round: 1,
            approvedAt: n,
            actor: e,
          },
        ],
        messages: [
          {
            id: 'multi-approver-signage-start',
            author: memberUser('itai'),
            recipient: 'all',
            text: 'איתי רוזן התחיל/ה עבודה.',
            time: n,
            resolved: true,
            system: true,
            kind: 'member-status',
            memberId: 'itai',
            memberName: 'איתי רוזן',
            memberRole: 'סטודיו',
            round: 1,
            workStatus: 'working',
          },
        ],
        history: [
          {
            time: n,
            text: 'הבריף אושר ושובץ על ידי ' + USERS[e].full,
          },
        ],
      };
    m = {
      ...m,
      nextId: t + 1,
      briefs: [...m.briefs, o],
    };
    try {
      ((m = sendMemberSummary(m, t, 'itai', 'סטודיו', {
        note: 'היי, סיימתי את המודעות לרשתות. שלוש וריאציות כותרת, כל אחת בפוסט ובסטורי.',
        performed:
          'הותאם הוויזואל המוביל לשלושה פוסטים ולשלושה סטוריז, עם שלוש וריאציות כותרת, ונבדקו אזורי הטקסט בכל פורמט.',
        sent: 'שישה קובצי JPG וקובצי מקור.',
        links: '',
        info: [],
      })),
        (m = decideMemberSummary(m, t, 'סטודיו', 'approved', '', approverUser('ארט', 'yaniv'))));
    } catch {}
  }
  return m;
}

export const OFFICE_START = 525;

export const OFFICE_END = 1080;

export function officeBack(e, minutes) {
  let n = new Date(e),
    clamp = () => {
      for (let e = 0; e < 10; e++) {
        let e = n.getDay(),
          m = n.getHours() * 60 + n.getMinutes();
        if (e === 5 || e === 6 || m < OFFICE_START) {
          (n.setDate(n.getDate() - 1), n.setHours(18, 0, 0, 0));
          continue;
        }
        m > OFFICE_END && n.setHours(18, 0, 0, 0);
        break;
      }
    };
  clamp();
  let left = minutes;
  for (let e = 0; left > 0 && e < 60; e++) {
    let room = n.getHours() * 60 + n.getMinutes() - OFFICE_START;
    left <= room
      ? ((n = new Date(n.getTime() - left * 6e4)), (left = 0))
      : ((left -= room), n.setDate(n.getDate() - 1), n.setHours(18, 0, 0, 0), clamp());
  }
  return n.getTime();
}

export function spreadSeedTimes(e, now = Date.now()) {
  if (e.demoStoryTimes1) return e;
  let minute = 6e4,
    briefs = e.briefs.map((b) => {
      if (b.demoKey?.startsWith('analytics-only') || b.splitIds?.length || b.stage === 'draft') return b;
      let items = [],
        a = structuredClone(b);
      if (
        (a.stage === 'active' &&
          (a.messages = a.messages.filter(
            (m) =>
              !(
                m.id.startsWith('demo-status-') &&
                m.workStatus === 'done' &&
                m.memberId &&
                a.roles.some((t) => a.assignees[t] === m.memberId && a.roleWork?.[t] === 'working')
              ),
          )),
        ['active', 'completed', 'closed'].includes(a.stage))
      ) {
        let ids = new Set(Object.values(a.assignees));
        a.messages = a.messages.filter(
          (m) => !(m.id.startsWith('demo-status-') && m.memberId && !ids.has(m.memberId)),
        );
      }
      {
        let t = (t) => e.members.find((m) => m.id === t)?.name.split(' ')[0],
          art = t(a.assignees.ארט),
          copy = t(a.assignees.קופירייטרים);
        art &&
          copy &&
          (art !== 'יניב' || copy !== 'דניאל') &&
          (a.history = a.history.map((h) =>
            h.text.startsWith('יניב ודניאל ')
              ? {
                  ...h,
                  text: art + ' ו' + copy + ' ' + h.text.slice(12),
                }
              : h,
          ));
      }
      let artId = a.assignees.ארט;
      a.messages = a.messages.map((m) =>
        m.id === 'seed-1' && m.author === 'art' && artId && artId !== 'yaniv'
          ? {
              ...m,
              author: memberUser(artId),
            }
          : m,
      );
      let push = (time, rank, set) => {
        let o = Date.parse(time || '');
        Number.isFinite(o) &&
          o <= now + minute &&
          items.push({
            t: o,
            rank: rank,
            set: set,
          });
      };
      if (
        (a.roundApprovals?.forEach((e) => push(e.approvedAt, 0, (v) => (e.approvedAt = v))),
        a.history.forEach((h) =>
          push(
            h.time,
            /פתחה את הבריף|פתח את הבריף|שלחה|נשלח לאישור|נוצר/.test(h.text)
              ? -1
              : /אושר ושובץ/.test(h.text)
                ? 0.5
                : 1,
            (v) => (h.time = v),
          ),
        ),
        a.messages.forEach((m) =>
          push(
            m.time,
            m.kind === 'member-status' ? (m.workStatus === 'done' ? 4 : 2) : 3,
            (v) => (m.time = v),
          ),
        ),
        a.memberSummaries?.forEach((e) => push(e.savedAt, 5, (v) => (e.savedAt = v))),
        a.completionHistory?.forEach((e) => push(e.finishedAt, 6, (v) => (e.finishedAt = v))),
        a.completion && push(a.completion.finishedAt, 6, (v) => (a.completion.finishedAt = v)),
        items.length < 2)
      )
        return b;
      items.sort((e, t) => e.t - t.t || e.rank - t.rank);
      for (let e = 0; e < items.length;) {
        let t = e + 1;
        for (; t < items.length && items[t].t - items[t - 1].t < 2 * minute;) t++;
        let part = items.slice(e, t).sort((e, t) => e.rank - t.rank);
        (items.splice(e, t - e, ...part), (e = t));
      }
      let gap = (prev, t, i) => {
          let g = (t.t - prev.t) / minute;
          return prev.rank === 0 && t.rank === 0.5 && g < 2
            ? 0
            : g >= 2
              ? Math.min(g, 540)
              : t.rank === 2
                ? prev.rank === 2
                  ? 4 + ((i * 7 + b.id) % 9)
                  : 10 + ((b.id * 3 + i) % 25)
                : t.rank === 4
                  ? prev.rank === 4
                    ? 6 + ((i * 5 + b.id) % 15)
                    : 60 + ((b.id * 11 + i * 13) % 90)
                  : 4 + ((i * 3 + b.id) % 9);
        },
        last = items.at(-1),
        u = officeBack(Math.min(last.t, now - (5 + (b.id % 7)) * minute), 0),
        times = [];
      times[items.length - 1] = u;
      for (let e = items.length - 1; e > 0; e--)
        ((u = officeBack(u, gap(items[e - 1], items[e], e))), (times[e - 1] = u));
      items.forEach((e, t) => e.set(new Date(times[t]).toISOString()));
      {
        let e = a.roundApprovals?.find((e) => e.round === 1) || a.roundApprovals?.[0];
        e &&
          !a.history.some((h) => /פתחה את הבריף|פתח את הבריף|שלחה את|נשלח לאישור/.test(h.text)) &&
          (a.history = [
            {
              time: new Date(officeBack(Date.parse(e.approvedAt), 12 + ((b.id * 7) % 33))).toISOString(),
              text: USERS[briefAccount(a)].full + ' שלחה את הבריף לאישור הטראפיק',
            },
            ...a.history,
          ]);
      }
      for (let e of a.roundApprovals || []) {
        if (e.round < 2) continue;
        let t = Date.parse(e.approvedAt),
          fix = (time, before) =>
            Date.parse(time) > t - before * minute ? new Date(officeBack(t, before)).toISOString() : time;
        ((a.history = a.history.map((h) =>
          RegExp('סבב ' + (e.round - 1) + ' (הסתיים|הושלם)').test(h.text)
            ? {
                ...h,
                time: fix(h.time, 150),
              }
            : RegExp('את סבב ' + e.round + ' ').test(h.text + ' ')
              ? {
                  ...h,
                  time: fix(h.time, 20),
                }
              : h,
        )),
          (a.completionHistory = a.completionHistory?.map((t) =>
            t.round === e.round - 1
              ? {
                  ...t,
                  finishedAt: fix(t.finishedAt, 150),
                }
              : t,
          )));
      }
      return (
        a.messages.sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
        a.history.sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
        a
      );
    });
  return {
    ...e,
    briefs: briefs,
    demoStoryTimes1: true,
  };
}

export function ensureTrafficAttentionExtra(e, now = Date.now()) {
  if (e.demoTrafficAttentionExtra1) return e;
  let lines = {
      account: [
        'הלקוח ביקש להקדים את ההצגה ליום חמישי בבוקר. אפשר לבדוק אם הצוות מספיק?',
        'הלקוח שלח הערות נוספות למסרים. לצרף אותן לסבב הנוכחי או לפתוח סבב חדש?',
      ],
      art: [
        'חסרים לי קבצי הלוגו בפורמט וקטורי. אפשר לבקש אותם מהלקוח?',
        'סיימתי את הכיוון הראשון. להמשיך לגרסת הסטורי או לחכות להערות?',
      ],
      copy: [
        'יש שתי גרסאות לכותרת הראשית. מי מאשר את הנוסח הסופי?',
        'אפשר לקבל את מגבלת התווים של המודעות בדיגיטל?',
      ],
    },
    briefs = e.briefs,
    added = 0;
  for (let traffic of ['traffic', 'traffic2']) {
    let mine = briefs
      .filter(
        (b) =>
          b.stage === 'active' &&
          !b.splitIds?.length &&
          !b.frozen &&
          briefTraffic(b) === traffic &&
          b.assignees.ארט &&
          b.assignees.קופירייטרים &&
          !b.messages.some((m) => m.recipient === traffic && !m.resolved),
      )
      .sort((e, b) => e.id - b.id);
    [
      [mine[0], 'account', 0],
      [mine[1], 'art', 0],
      [mine[2], 'copy', 0],
      [mine[3], 'account', 1],
    ].forEach(([b, o, variant], c) => {
      if (!b) return;
      let author =
          o === 'account'
            ? briefAccount(b)
            : memberUser(o === 'art' ? b.assignees.ארט : b.assignees.קופירייטרים),
        time = new Date(officeBack(now, 12 + c * 23 + (b.id % 9))).toISOString(),
        m = {
          id: 'attention-extra-' + b.id + '-' + o,
          author: author,
          recipient: traffic,
          text: lines[o][(variant + +(traffic === 'traffic2')) % 2],
          time: time,
          resolved: false,
          round: b.round,
        };
      ((briefs = briefs.map((e) =>
        e.id === b.id
          ? {
              ...e,
              messages: [...e.messages, m].sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
            }
          : e,
      )),
        added++);
    });
  }
  return {
    ...e,
    briefs: briefs,
    demoTrafficAttentionExtra1: true,
  };
}

export function ensureTrafficThreadExample(e, now = Date.now()) {
  if (e.demoTrafficThread1) return e;
  let briefs = e.briefs;
  for (let traffic of ['traffic', 'traffic2']) {
    let b = briefs
      .filter(
        (e) =>
          e.stage === 'active' &&
          !e.splitIds?.length &&
          !e.frozen &&
          briefTraffic(e) === traffic &&
          e.assignees.ארט,
      )
      .sort((e, t) => t.id - e.id)[0];
    if (!b) continue;
    let art = memberUser(b.assignees.ארט),
      o = e.members.find((m) => m.id === b.assignees.ארט)?.name.split(' ')[0] || '',
      t0 = new Date(officeBack(now, 190)).toISOString(),
      t1 = new Date(officeBack(now, 52)).toISOString(),
      l = {
        id: 'thread-q-' + b.id,
        author: traffic,
        recipient: art,
        text: `${o}, יש שתי חלופות קצרות לכותרת הסטורי. איזו מהן נוכל להעביר לאישור הלקוח לפני התאמת העיצוב?`,
        time: t0,
        resolved: true,
        round: b.round,
      },
      u = {
        id: 'thread-r-' + b.id,
        author: art,
        recipient: traffic,
        text: 'החלופה השנייה עובדת טוב יותר בגודל הסטורי. אפשר להעביר אותה ללקוח, ואני מתאים את העיצוב כבר היום.',
        time: t1,
        resolved: false,
        round: b.round,
        replyTo: l.id,
      };
    briefs = briefs.map((e) =>
      e.id === b.id
        ? {
            ...e,
            messages: [...e.messages, l, u].sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
          }
        : e,
    );
  }
  return {
    ...e,
    briefs: briefs,
    demoTrafficThread1: true,
  };
}

export const APPROVER_EXAMPLES = {
  ids: [4325, 4323, 4842],
  keys: [
    'studio-art-review',
    'keren-team-paybox-students',
    'multi-approver-exec',
    'multi-approver-signage',
    'multi-approver-pending',
  ],
};

export function trimDemoApprovers(e) {
  if (e.demoApproversTrimmed1) return e;
  let keep = (b) => APPROVER_EXAMPLES.ids.includes(b.id) || APPROVER_EXAMPLES.keys.includes(b.demoKey || ''),
    briefs = e.briefs.map((b) =>
      b.demoKey?.startsWith('analytics-') ||
      keep(b) ||
      !(b.approvers?.length || b.studioReview || b.approvals)
        ? b
        : {
            ...b,
            approvers: [],
            approverAssignments: {},
            partApprovers: void 0,
            approvals: void 0,
            studioReview: void 0,
            messages: b.messages.map((m) =>
              !m.resolved && /נדרש אישורך|ממתין לאישורך/.test(m.text)
                ? {
                    ...m,
                    resolved: true,
                  }
                : m,
            ),
          },
    );
  return {
    ...e,
    briefs: briefs,
    demoApproversTrimmed1: true,
  };
}

export function ensureTrafficStackExample(e, now = Date.now()) {
  if (e.demoTrafficStackExample2) return e;
  let briefs = e.briefs,
    dismissed = {
      ...e.dismissedAssistant,
    };
  for (let traffic of ['traffic', 'traffic2']) {
    let b = briefs
      .filter(
        (t) =>
          t.stage === 'active' &&
          !t.frozen &&
          !t.splitIds?.length &&
          briefTraffic(t) === traffic &&
          Object.keys(t.assignees).length >= 2 &&
          Object.keys(t.assignees).every((e) =>
            t.messages.some(
              (m) => m.kind === 'member-status' && m.memberId === t.assignees[e] && m.round === t.round,
            ),
          ),
      )
      .sort((e, t) => Object.keys(t.assignees).length - Object.keys(e.assignees).length || e.id - t.id)[0];
    if (!b) continue;
    let a = new Set(
      Object.values(b.assignees).map(
        (e) =>
          b.messages
            .filter((m) => m.kind === 'member-status' && m.memberId === e && m.round === b.round)
            .at(-1).id,
      ),
    );
    dismissed[traffic] = (dismissed[traffic] || []).filter((e) => !a.has(e.replace(/^info:/, '')));
    let o = 0,
      order = [...a];
    briefs = briefs.map((n) =>
      n.id === b.id
        ? {
            ...n,
            messages: n.messages
              .map((m) =>
                a.has(m.id)
                  ? {
                      ...m,
                      infoRecipients: [...new Set([...(m.infoRecipients || []), traffic])],
                      time: new Date(
                        officeBack(now, 95 + (order.length - 1 - order.indexOf(m.id)) * 9 + o++ * 0),
                      ).toISOString(),
                    }
                  : m,
              )
              .sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
          }
        : n,
    );
  }
  return {
    ...e,
    briefs: briefs,
    dismissedAssistant: dismissed,
    demoTrafficStackExample1: true,
    demoTrafficStackExample2: true,
  };
}

export function ensureTrafficSystemNotices(e, now = Date.now()) {
  if (e.demoTrafficSystemNotices1) return e;
  let briefs = e.briefs,
    snapshots = {
      ...e.demoScheduleSnapshot,
    },
    dismissed = {
      ...e.dismissedAssistant,
    },
    local = new Date(now),
    soon = Math.min(1080, Math.ceil((local.getHours() * 60 + local.getMinutes() + 180) / 30) * 30),
    s = dateAt(0, String(Math.floor(soon / 60)).padStart(2, '0') + ':' + String(soon % 60).padStart(2, '0'));
  for (let traffic of ['traffic', 'traffic2']) {
    let mine = briefs
        .filter(
          (b) =>
            b.stage === 'active' &&
            !b.frozen &&
            !b.splitIds?.length &&
            briefTraffic(b) === traffic &&
            !b.demoKey?.startsWith('analytics-'),
        )
        .sort((e, t) => e.id - t.id),
      sent = new Set(
        briefs.flatMap((b) =>
          b.messages
            .filter((m) => m.kind === 'member-status' && m.infoRecipients?.includes(traffic))
            .map(() => b.id),
        ),
      );
    mine
      .filter(
        (b) => !sent.has(b.id) && b.messages.some((m) => m.kind === 'member-status' && m.round === b.round),
      )
      .slice(0, 4)
      .forEach((b, a) => {
        let last = b.messages.filter((m) => m.kind === 'member-status' && m.round === b.round).at(-1);
        ((dismissed[traffic] = (dismissed[traffic] || []).filter((e) => e !== 'info:' + last.id)),
          (briefs = briefs.map((n) =>
            n.id === b.id
              ? {
                  ...n,
                  messages: n.messages
                    .map((m) =>
                      m.id === last.id
                        ? {
                            ...m,
                            infoRecipients: [...new Set([...(m.infoRecipients || []), traffic])],
                            time: new Date(officeBack(now, 25 + a * 17)).toISOString(),
                          }
                        : m,
                    )
                    .sort((e, t) => Date.parse(e.time) - Date.parse(t.time)),
                }
              : n,
          )));
      });
    let free = mine.filter((b) => !b.demoKey?.startsWith('noa-expanded-')),
      waiting = free.find(
        (b) =>
          b.work === 'waiting' &&
          Object.keys(b.assignees).length &&
          Object.values(b.roleWork || {}).every((v) => v === 'waiting'),
      ),
      working = free.find(
        (b) =>
          b !== waiting &&
          b.work === 'working' &&
          Object.values(b.roleWork || {}).some((v) => v === 'working') &&
          !Object.values(b.roleWork || {}).includes('done'),
      );
    for (let b of [waiting, working]) {
      if (!b) continue;
      let priorityDate = s.slice(0, 10);
      ((snapshots[String(b.id)] = {
        ...snapshots[String(b.id)],
        deadline: s,
        priorityDate: priorityDate,
        revisionDeadline: b.revision?.content.deadline,
        manualPriority: false,
      }),
        (briefs = briefs.map((n) =>
          n.id === b.id
            ? {
                ...n,
                deadline: s,
                priorityDate: priorityDate,
                memberPlanDates: void 0,
              }
            : n,
        )));
    }
  }
  return {
    ...e,
    briefs: briefs,
    demoScheduleSnapshot: snapshots,
    dismissedAssistant: dismissed,
    demoTrafficSystemNotices1: true,
  };
}

export function saveBriefDepartment(e, t) {
  requirePermission(e, 'admin', 'manage');
  let org = structuredClone(e.organization),
    old = org.briefDepartments?.find((e) => e.id === t.id),
    i = {
      ...t,
      name: t.name.trim(),
      memberIds: [...new Set(t.memberIds)],
      managerId: t.managerId || '',
    };
  if (!i.name) throw Error('יש להזין שם מחלקה.');
  if (Object.entries(DEPTS).some(([e, name]) => e !== i.id && name === i.name))
    throw Error('כבר קיים סוג בריף בשם הזה.');
  if (!i.id.startsWith('dept-')) throw Error('מזהה מחלקה לא תקין.');
  if (i.enabled && !i.memberIds.length) throw Error('יש לבחור לפחות בעל תפקיד אחד למחלקה.');
  if (i.memberIds.some((t) => !e.members.some((m) => m.id === t))) throw Error('בעל התפקיד אינו קיים.');
  if (
    i.managerId &&
    !org.users.some(
      (e) =>
        e.id === i.managerId &&
        e.active &&
        ['accountManager', 'trafficManager', 'studioManager', 'creativeDirector'].includes(e.role),
    )
  )
    throw Error('יש לבחור מנהל מחלקה פעיל.');
  if (
    e.briefs
      .filter((b) => b.department === i.id && !['closed', 'completed'].includes(b.stage))
      .some((b) => Object.values(b.assignees).some((e) => !i.memberIds.includes(e)))
  )
    throw Error('לא ניתן להסיר בעל תפקיד שמשובץ לבריף פתוח במחלקה. יש לשנות את השיבוץ קודם.');
  return (
    (org.briefDepartments = old
      ? (org.briefDepartments || []).map((e) => (e.id === i.id ? i : e))
      : [...(org.briefDepartments || []), i]),
    commitOrganization(
      e,
      org,
      auditEvent('admin', 'form', i.id, i.name, old ? 'עדכון מחלקה וסוג בריף' : 'יצירת מחלקה וסוג בריף', [
        {
          field: 'בעלי תפקיד',
          before: old?.memberIds.map((t) => e.members.find((m) => m.id === t)?.name).join(' · ') || '',
          after: i.memberIds.map((t) => e.members.find((m) => m.id === t)?.name).join(' · '),
        },
        {
          field: 'מנהל מחלקה',
          before: org.users.find((e) => e.id === old?.managerId)?.name || '',
          after: org.users.find((e) => e.id === i.managerId)?.name || '',
        },
      ]),
    )
  );
}

export function seedProfilePhoto(e) {
  if (Object.hasOwn(e, 'photo')) return e;
  let t = value_12[e.id];
  if (t !== void 0)
    return {
      ...e,
      photo: value_11,
      demoPortrait: t,
    };
  let second = DEMO_PORTRAITS[e.id];
  if (second !== void 0)
    return {
      ...e,
      photo: value_9,
      demoPortrait: second,
    };
  let r = EXTRA_DEMO_PORTRAITS[e.id],
    index =
      r === void 0
        ? 16 + ([...e.id].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 0) % 16)
        : r;
  return {
    ...e,
    photo: value_10,
    demoPortrait: index - 16,
  };
}

export function saveProfilePhoto(e, actor, photo, demoPortrait) {
  if (!e.organization?.users.some((e) => e.id === actor && e.active)) throw Error('המשתמש אינו פעיל.');
  if (
    photo &&
    !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) &&
    photo !== './staff/portraits.webp' &&
    photo !== './staff/portraits-2.webp'
  )
    throw Error('תמונה לא תקינה.');
  if (photo && photo.length > 75e4) throw Error('התמונה גדולה מדי לשמירה.');
  return commitOrganization(
    e,
    {
      ...e.organization,
      users: e.organization.users.map((e) =>
        e.id === actor
          ? {
              ...e,
              photo: photo,
              photoRemoved: photo === null,
              demoPortrait:
                photo === './staff/portraits.webp' || photo === './staff/portraits-2.webp'
                  ? demoPortrait
                  : void 0,
            }
          : e,
      ),
    },
    auditEvent(actor, 'user', actor, USERS[actor]?.full || '', 'עדכון תמונת פרופיל', []),
  );
}

export function saveUserProfile(e, actor, details) {
  let previous = e.organization?.users.find((e) => e.id === actor && e.active);
  if (!previous) throw Error('המשתמש אינו פעיל.');
  let i = details.firstName.trim(),
    last = details.lastName.trim(),
    email = details.email.trim().toLowerCase(),
    phone = details.phone.trim(),
    jobTitle = details.jobTitle.trim();
  if (!i || !last) throw Error('יש למלא שם פרטי ושם משפחה.');
  if (!/^\S+@\S+\.\S+$/.test(email) || e.organization.users.some((e) => e.id !== actor && e.email === email))
    throw Error('כתובת המייל אינה תקינה או כבר משויכת לעובד אחר.');
  if (phone && !/^[+\d][\d\s().-]{5,22}$/.test(phone)) throw Error('יש להזין מספר טלפון תקין.');
  if (jobTitle.length > 80) throw Error('תיאור התפקיד ארוך מדי.');
  if (!validAppearance(details.appearance)) throw Error('רקע הדשבורד אינו תקין.');
  let updated = saveProfilePhoto(e, actor, details.photo, details.demoPortrait),
    name = i + ' ' + last,
    org = {
      ...updated.organization,
      users: updated.organization.users.map((e) =>
        e.id === actor
          ? {
              ...e,
              name: name,
              email: email,
              phone: phone,
              jobTitle: jobTitle,
              appearance: details.appearance,
              ...(details.address
                ? {
                    address: details.address,
                  }
                : {}),
            }
          : e,
      ),
    },
    members = previous.memberId
      ? updated.members.map((m) =>
          m.id === previous.memberId
            ? {
                ...m,
                name: name,
              }
            : m,
        )
      : updated.members;
  return commitOrganization(
    {
      ...updated,
      members: members,
    },
    org,
    auditEvent(actor, 'user', actor, name, 'עדכון פרטים אישיים ומראה הדשבורד', []),
  );
}

export function teamAssignmentCandidates(e, team) {
  let roles =
    team.kind === 'account'
      ? ['account']
      : team.kind === 'traffic'
        ? ['traffic']
        : team.kind === 'studio'
          ? ['studio']
          : ['art', 'copy', 'creativeDirector'];
  return e.organization.users.filter((e) => e.active && roles.includes(e.role) && e.teamId !== team.id);
}

export function assignExistingUser(e, teamId, userId) {
  requirePermission(e, 'admin', 'manage');
  let team = e.organization?.teams.find((e) => e.id === teamId),
    user = e.organization?.users.find((e) => e.id === userId);
  if (!team || !user || !teamAssignmentCandidates(e, team).some((e) => e.id === userId))
    throw Error('יש לבחור עובד קיים ופעיל בתפקיד שמתאים לצוות.');
  let clients = e.organization.clients
    .filter((e) => e.teamId === teamId && e.accountIds.includes(userId))
    .map((e) => e.id);
  return saveOrgUser(
    e,
    {
      ...user,
      teamId: teamId,
    },
    clients,
  );
}

export function ensureReviewDemo(state) {
  if (state.reviewDemoSeeded) return state;
  let t = structuredClone(state),
    n = (offset) => dateAt(offset).slice(0, 10);
  t.reviewDemoSeeded = true;
  let art = t.members.filter((m) => m.role === 'ארט'),
    copy = t.members.filter((m) => m.role === 'קופירייטרים'),
    setAbsence = (e, r, i, a, current = false) => {
      let m = t.members.find((t) => t.id === e);
      m &&
        ((m.absences = [
          {
            type: r,
            from: n(i),
            to: a === void 0 ? '' : n(a),
            note: '',
          },
        ]),
        current ? ((m.active = false), (m.reason = r)) : ((m.active = true), (m.reason = '')));
    };
  (setAbsence('roni', 'חופשה', -1, 4, true),
    setAbsence('dana', 'יום צילום', 3, 3),
    setAbsence('shani', 'יום צילום', 2, 3),
    setAbsence(copy.find((m) => !['daniel', 'shani'].includes(m.id))?.id, 'מחלה', -1, void 0, true),
    setAbsence('michal', 'מחלה', -1, void 0, true),
    setAbsence(art.find((m) => !['yaniv', 'dana', 'roni'].includes(m.id))?.id, 'לא זמין', 4, 4));
  let o = 0,
    s = 0;
  for (let b of t.briefs)
    if (!(
      !['active', 'pending', 'returned', 'draft'].includes(b.stage) ||
      b.splitIds?.length ||
      b.demoKey?.startsWith('studio-portfolio-') ||
      b.demoKey?.startsWith('creative-portfolio-') ||
      b.demoKey?.startsWith('workload-')
    )) {
      for (let [role, r] of Object.entries(b.assignees)) {
        let current = t.members.find((m) => m.id === r),
          candidates = t.members.filter(
            (m) =>
              m.role === role &&
              m.active &&
              userActive(memberUser(m.id)) &&
              (!departmentMembers(b.department) || departmentMembers(b.department).includes(m.id)),
          );
        if (!candidates.length) {
          current?.reason === 'מחלה' &&
            (delete b.assignees[role],
            (b.roleWork = {
              ...b.roleWork,
              [role]: 'waiting',
            }));
          continue;
        }
        current?.reason === 'מחלה'
          ? (b.assignees[role] = candidates[0].id)
          : r === 'yaniv'
            ? (b.assignees[role] = candidates[o++ % candidates.length].id)
            : r === 'daniel' && (b.assignees[role] = candidates[s++ % candidates.length].id);
      }
      if (b.stage === 'active' && !b.frozen && !b.studioReview && !b.demoKey?.includes('review')) {
        let work = ['היום', 'מחר', 'באיחור'].includes(dayGroup(b.deadline))
          ? b.id % 4 == 0
            ? 'done'
            : 'working'
          : b.id % 7 == 0
            ? 'working'
            : 'waiting';
        ((b.work = work),
          (b.roleWork = Object.fromEntries(b.roles.map((n) => [n, b.assignees[n] ? work : 'waiting']))),
          (b.memberSummaries = (b.memberSummaries || []).filter(
            (m) => m.round !== b.round || (work === 'done' && b.assignees[m.role] === m.memberId),
          )));
      }
    }
  return ((t.memberOrders = {}), ensureDemoSummaries(t));
}

export const DEMO_PULSE = {
  enabled: false,
  updateEvery: 45e3,
  messageEvery: 9e4,
  duration: 10 * 6e4,
};

export const PULSE_MESSAGES = [
  'היי, אפשר לקבל את הלוגו בגרסה וקטורית?',
  'העליתי טיוטה ראשונה לתיקייה, אשמח להערות.',
  'הלקוח ביקש להקדים את ההגשה ביום, זה אפשרי מבחינתכם?',
  'יש עדכון לגבי התמונות מהצילום?',
  'צריך אישור על פלטת הצבעים לפני שממשיכים.',
  'שלחתי שני כיווני קופי, אשמח למבט שלך.',
  'אפשר לקבל את הנוסח הסופי של הכותרת?',
  'האם יש מגבלה על כמות הטקסט בבאנר?',
];

export const PULSE_UPDATES = [
  ['התחיל לעבוד על הבריף.', 'התחילה לעבוד על הבריף.'],
  ['העלה קבצים חדשים לתיקיית הבריף.', 'העלתה קבצים חדשים לתיקיית הבריף.'],
  ['סיים את הסבב הראשון והעביר להערות.', 'סיימה את הסבב הראשון והעבירה להערות.'],
  ['חזר לעבוד על התיקונים.', 'חזרה לעבוד על התיקונים.'],
  ['עדכן את התוצרים לפי ההערות.', 'עדכנה את התוצרים לפי ההערות.'],
];

export function dropRepeatedPulse(e) {
  let pulse = (e) =>
      PULSE_MESSAGES.includes(e) ||
      PULSE_UPDATES.some(([m, n]) => e.endsWith(' ' + m) || e.endsWith(' ' + n)),
    changed = false,
    briefs = e.briefs.map((b) => {
      let seen = new Set(),
        messages = b.messages.filter((m) => {
          let i = (m.text || '').trim();
          return pulse(i) ? (seen.has(i) ? ((changed = true), false) : (seen.add(i), true)) : true;
        });
      return messages.length === b.messages.length
        ? b
        : {
            ...b,
            messages: messages,
          };
    });
  return changed
    ? {
        ...e,
        briefs: briefs,
      }
    : e;
}

export function demoPulse(e, viewer, kind, r) {
  let me = userMember(viewer),
    mine = e.briefs.filter(
      (b) =>
        b.stage === 'active' &&
        !b.frozen &&
        !b.splitIds?.length &&
        !b.quickFix &&
        (briefAccount(b) === viewer ||
          briefTraffic(b) === viewer ||
          (!!me && Object.values(b.assignees).includes(me))),
    ),
    people = (b) => {
      let team = [
        ...new Set(
          Object.values(b.assignees)
            .filter(Boolean)
            .map((e) => memberUser(e)),
        ),
      ].filter((e) => e !== viewer && USERS[e]);
      return me && Object.values(b.assignees).includes(me)
        ? [...team, ...[briefAccount(b), briefTraffic(b)].filter((e) => e !== viewer && USERS[e])]
        : team;
    },
    s = (e, t) => e.roles.filter((n) => e.assignees[n] && memberUser(e.assignees[n]) === t),
    c = (e, t) => s(e, t).some((t) => roleStatus(e, t) === 'working'),
    l = (e, t) =>
      c(e, t) &&
      s(e, t).some((t) =>
        (e.memberSummaries || []).some((n) => n.round === e.round && n.role === t && n.needsReview),
      ),
    u = (e, t) => helper_19(e).some((e) => e.id === t),
    said = (e, t, n) =>
      n === 2 ? u(e, t) : n === 5 ? c(e, t) && s(e, t).some((e) => first(e) === 'קופירייטרים') : c(e, t),
    f = (e, t, n) => (n === 1 ? c(e, t) : n === 3 || n === 4 ? l(e, t) : false),
    candidates = mine.filter((b) => people(b).length);
  if (!candidates.length) return e;
  let m = (b, text) => b.messages.some((e) => e.text.trim() === text.trim()),
    pool = kind === 'message' ? PULSE_MESSAGES.length : PULSE_UPDATES.length,
    total = candidates.length * pool;
  for (let i = 0; i < total; i++) {
    let a = r + i,
      brief = candidates[a % candidates.length],
      list = people(brief),
      l = (r + Math.floor(i / candidates.length)) % pool;
    for (let r = 0; r < list.length; r++) {
      let author = list[(a + r) % list.length];
      if (kind === 'message') {
        let n = PULSE_MESSAGES[l];
        if (!said(brief, author, l) || m(brief, n)) continue;
        return appendMessage(e, brief.id, author, viewer, n, void 0, false);
      }
      if (!f(brief, author, l)) continue;
      let name = USERS[author].full,
        [u, p] = PULSE_UPDATES[l],
        text = name + ' ' + (addressesAsFemale(name, author) ? p : u);
      if (!m(brief, text)) return sendInfoNotice(e, brief.id, author, [viewer], text);
    }
  }
  return e;
}

export function helper_67(e) {
  let t = 1779033703 ^ e.length;
  for (let n = 0; n < e.length; n++)
    ((t = Math.imul(t ^ e.charCodeAt(n), 3432918353)), (t = (t << 13) | (t >>> 19)));
  let n = t >>> 0;
  return () => {
    n = (n + 1831565813) | 0;
    let e = Math.imul(n ^ (n >>> 15), 1 | n);
    return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
  };
}

export function scatterDemoDeadlines(state, rand) {
  if (state.demoDeadlinesDealt) return state;
  rand ||= helper_67('briefly-demo-' + dateAt().slice(0, 10));
  let days = [],
    r = nextWorkday(dateAt(0, '12:00')).slice(0, 10);
  for (; days.length < 7;) {
    days.push(r);
    let e = new Date(r + 'T12:00:00Z');
    (e.setUTCDate(e.getUTCDate() + 1),
      (r = nextWorkday(e.toISOString().slice(0, 10) + 'T12:00').slice(0, 10)));
  }
  let weights = [30, 24, 13, 11, 9, 7, 6],
    total = weights.reduce((e, b) => e + b, 0),
    pick = () => {
      let e = rand() * total;
      for (let t = 0; t < weights.length; t++) if (((e -= weights[t]), e < 0)) return t;
      return 0;
    },
    s = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    nowH = Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jerusalem',
        hour: '2-digit',
        hour12: false,
      }).format(new Date()),
    ),
    briefs = new Set([
      'dept-nova-reels',
      'dept-pronto-ugc',
      'dept-milky-challenge',
      'dept-yes-countdown',
      'dept-bezeq-community',
      'dept-ai-lumina',
      'dept-ai-yes',
    ]),
    u = state.briefs.map((b) => {
      if (b.stage === 'closed' || b.stage === 'completed' || b.demoKey?.startsWith('analytics-')) return b;
      let day = days[helper_28(b) || briefs.has(b.demoKey || '') ? 0 : pick()],
        pool = day === dateAt().slice(0, 10) ? s.filter((h) => Number(h.slice(0, 2)) > nowH) : s,
        a = (pool.length ? pool : s.slice(-1))[Math.floor(rand() * (pool.length || 1))],
        deadline = day + 'T' + a;
      return {
        ...b,
        deadline: deadline,
        ...(b.priorityDate
          ? {
              priorityDate: deadline,
            }
          : {}),
      };
    });
  return {
    ...state,
    briefs: u,
    demoDeadlinesDealt: dateAt().slice(0, 10),
  };
}

export const value_33 = 'https://www.figma.com/design/AVAojFzIFdIBnEZxLHicMr';

export function draftFn_2(e) {
  if (e.figmaLink) return e.figmaLink;
  if (!(e.figmaRequired === false || ['draft', 'pending', 'returned'].includes(e.stage))) return value_33;
}

export function helper_68(e, t) {
  return 'p:' + [memberUser(e) || e, memberUser(t) || t].sort().join('|');
}

export function helper_69(e) {
  return 'q:' + e.round;
}

export function closedFn_2(e) {
  if (!helper_28(e) || ['closed', 'completed'].includes(e.stage)) return;
  let t = e.assignees.סטודיו || Object.values(e.assignees).find(Boolean);
  return t ? memberUser(t) : void 0;
}

export const infoNoticeValue = new Set([
  'info-notice',
  'brief-assignment',
  'brief-receipt',
  'member-status',
  'work-notice',
  'round-summary',
]);

export function purgedFn(e, t, n = 0) {
  if (t.purgedAt) return 'purged';
  if (t.privateKey) return t.privateKey;
  if (isSystemMessage(t) || infoNoticeValue.has(t.kind || '')) return 'updates';
  if (t.summaryRef?.approval) return helper_68(t.author, t.recipient);
  let r = t.chainOf || t.replyTo;
  if (r && n < 20) {
    let i = e.messages.find((e) => e.id === r);
    if (i && i.id !== t.id) {
      let t = purgedFn(e, i, n + 1);
      if (t !== 'brief' && t !== 'updates') return t;
    }
  }
  let i = closedFn_2(e);
  return i && t.round === e.round && (memberUser(t.author) === i || t.recipient === i)
    ? helper_69(e)
    : 'brief';
}

/**
 * 23.12 · system rule: a "sent message" is only a message a person typed in one of the brief's chats
 * (צ׳אט הבריף, a private chat or the quick chat). Automatic notices (brief-assignment, info notices,
 * receipts, summaries' system lines), system updates, auto replies and assistant/internal lines never count.
 */
export function isChatMessage(brief, m) {
  if (!m || m.system || m.card || m.autoReply || m.deletedAt || !m.text) return false;
  if (m.channel === 'assistant' || m.channel === 'internal') return false;
  const ch = purgedFn(brief, m);
  return ch === 'brief' || ch.startsWith('p:') || ch.startsWith('q:');
}

export function helper_70(e) {
  return !e.system && !!e.summaryRef && !e.deletedAt;
}

export function approvedFn_2(e) {
  return e.summaryStatus || (e.resolved ? 'approved' : 'pending');
}

export function helper_71(e, t) {
  return e.messages.filter(
    (n) =>
      !n.system &&
      n.summaryRef &&
      !n.summaryRef.approval &&
      n.summaryRef.role === t &&
      n.summaryRef.round === e.round,
  ).length;
}

export function helper_72(e, t) {
  let n = t,
    r = 0;
  for (; n && r++ < 30;) {
    if (helper_70(n)) return n;
    let t = n.chainOf || n.replyTo;
    n = t ? e.messages.find((e) => e.id === t) : void 0;
  }
}

export function helper_73(e, t) {
  return e.messages
    .filter((n) => !n.system && !n.deletedAt && helper_72(e, n)?.id === t.id)
    .sort((e, t) => Date.parse(e.time) - Date.parse(t.time));
}

export function helper_74(e) {
  return e.recipient;
}

export function pendingFn(e, t, n) {
  let r = helper_72(e, t);
  if (!r || approvedFn_2(r) !== 'pending' || e.stage !== 'active' || e.frozen) return null;
  let i = helper_73(e, r),
    a = i.at(-1);
  if (!a) return null;
  let o = memberUser(r.author) || r.author,
    s = helper_74(r),
    c = memberUser(n) || n,
    l = memberUser(t.author) || t.author;
  return c === s
    ? l === o && [...i].reverse().find((e) => (memberUser(e.author) || e.author) === o)?.id === t.id
      ? 'review'
      : null
    : a.id === t.id && c === o && l === s && t.id !== r.id
      ? t.resolved
        ? null
        : 'fix'
      : null;
}

export function helper_75(e, t, n, r, i, a = {}) {
  let o = e.briefs.find((e) => e.id === t)?.messages.length || 0,
    s = e.briefs.find((e) => e.id === t);
  if (s && (a.privateKey || a.preAssign) && helper_82(s, n) && !canActOnBrief(e, n, s))
    throw Error('אורח בצ׳אט הבריף כותב בצ׳אט הכללי בלבד.');
  let c = sendMessage(e, t, n, r, i.trim() || (a.files?.length || a.sharedFrom?.text ? '⁣' : ''), a.replyTo),
    l = {
      ...(a.preAssign
        ? {
            preAssign: true,
          }
        : {}),
      ...(a.privateKey
        ? {
            privateKey: a.privateKey,
          }
        : {}),
      ...(a.chainOf
        ? {
            chainOf: a.chainOf,
          }
        : {}),
      ...(a.sharedFrom
        ? {
            sharedFrom: a.sharedFrom,
          }
        : {}),
      ...(a.files?.length
        ? {
            files: a.files,
          }
        : {}),
    };
  return Object.keys(l).length
    ? {
        ...c,
        briefs: c.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                messages: e.messages.map((e, t) =>
                  t >= o && e.author === n
                    ? {
                        ...e,
                        ...l,
                      }
                    : e,
                ),
              }
            : e,
        ),
      }
    : c;
}

export function pendingFn_2(e, t, n, r) {
  let i = e.briefs.find((e) => e.id === t),
    a = i && i.messages.find((e) => e.id === n),
    o = i && a && helper_72(i, a);
  if (!i || !o || !o.summaryRef || approvedFn_2(o) !== 'pending')
    throw Error('הסיכום אינו ממתין לאישורך כרגע.');
  let s = new Date().toISOString(),
    c = o.summaryRef.role;
  if (o.summaryRef.approval) {
    let n = decideMemberSummary(e, t, c, 'approved', '', r);
    return {
      ...n,
      briefs: n.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              messages: e.messages.map((e) =>
                e.id === o.id
                  ? {
                      ...e,
                      summaryStatus: 'approved',
                      resolved: true,
                      resolvedBy: r,
                      resolvedAt: s,
                    }
                  : e,
              ),
            }
          : e,
      ),
    };
  }
  if ((memberUser(r) || r) !== o.recipient) throw Error('רק מי שקיבל את הודעת הסיכום יכול לאשר את התוצרים.');
  let l = USERS[r]?.full || r,
    u = o.summarySeq || 1,
    d = closedFn_2(i) && o.privateKey === helper_69(i) ? helper_69(i) : '',
    f = {
      ...e,
      briefs: e.briefs.map((e) => {
        if (e.id !== t) return e;
        let n = e.messages.map((t) =>
          t.id === o.id
            ? {
                ...t,
                summaryStatus: 'approved',
                resolved: true,
                resolvedBy: r,
                resolvedAt: s,
              }
            : helper_72(e, t)?.id === o.id && !t.resolved
              ? {
                  ...t,
                  resolved: true,
                  resolvedBy: r,
                  resolvedAt: s,
                }
              : t,
        );
        return (
          d &&
            (n = n.map((t) =>
              !t.system && purgedFn(e, t) === d
                ? {
                    ...t,
                    purgedAt: s,
                    resolved: true,
                  }
                : t,
            )),
          (n = [
            ...n,
            {
              id: messageId(),
              author: r,
              recipient: 'all',
              system: true,
              kind: 'member-summary',
              workflow: {
                type: 'deliverables-approved',
              },
              summaryRef: {
                ...o.summaryRef,
                chatId: void 0,
              },
              memberId: o.memberId,
              memberName: o.memberName,
              memberRole: o.memberRole,
              round: e.round,
              text: 'התוצרים אושרו' + (u > 1 && !d ? ' · סבב ' + String(u).padStart(2, '0') : '') + ' · ' + l,
              time: s,
              resolved: true,
            },
          ]),
          {
            ...e,
            messages: n,
            memberSummaries: (e.memberSummaries || []).map((t) =>
              t.role === c && t.round === e.round
                ? {
                    ...t,
                    needsReview: false,
                  }
                : t,
            ),
            history: [
              ...e.history,
              log(
                l +
                  ' ' +
                  helper_65(l, 'אישר', 'אישרה') +
                  ' את התוצרים של ' +
                  (o.memberName || '') +
                  ' · סבב ' +
                  String(e.round).padStart(2, '0') +
                  (d ? ' · קופה מהירה' : ''),
              ),
            ],
          }
        );
      }),
    };
  if (d)
    try {
      return finishBrief(
        f,
        t,
        {
          performed: '',
          sent: '',
          links: '',
          notes: '',
          folderLink: '',
        },
        true,
        briefTraffic(i),
      );
    } catch {}
  return f;
}

export function activeFn_2(e, t = new Date()) {
  let n = dateAt().slice(0, 10);
  if (t.getHours() < 8) return e;
  let r = e;
  for (let i of e.briefs) {
    if (i.stage !== 'active' || !i.quickFix) continue;
    let e = i.messages.find(
      (e) =>
        !e.system &&
        e.summaryStatus === 'pending' &&
        e.privateKey?.startsWith('q:') &&
        e.time.slice(0, 10) < n,
    );
    if (e)
      try {
        ((r = pendingFn_2(r, i.id, e.id, briefAccount(i))),
          (r = {
            ...r,
            briefs: r.briefs.map((e) =>
              e.id === i.id
                ? {
                    ...e,
                    messages: [
                      ...e.messages,
                      {
                        id: messageId(),
                        author: briefAccount(e),
                        recipient: 'all',
                        system: true,
                        kind: 'member-summary',
                        round: e.round,
                        text: 'התיקונים אושרו אוטומטית (לא אושרו עד סוף היום)',
                        time: t.toISOString(),
                        resolved: true,
                      },
                    ],
                  }
                : e,
            ),
          }));
      } catch {}
  }
  return r;
}

export function pendingFn_3(e, t, n, r) {
  let i = e.briefs.find((e) => e.id === t),
    a = i?.messages.find((e) => e.id === n),
    o = i && a && helper_72(i, a);
  if (!i || !a || !o || !o.summaryRef || approvedFn_2(o) !== 'pending')
    throw Error('אין כרגע הערות שממתינות לתיקון.');
  let s = memberUser(o.author) || o.author;
  if ((memberUser(r) || r) !== s) throw Error('רק מי ששלח את הסיכום יכול לקבל את ההערות.');
  let c = o.summaryRef.role,
    l = a.author,
    u = USERS[r]?.full || o.memberName || r,
    d = USERS[l]?.full || e.members.find((e) => e.id === l)?.name || '',
    f = addressesAsFemale(u, r) ? 'מטפלת' : 'מטפל',
    p = purgedFn(i, o),
    m = helper_75(
      e,
      t,
      r,
      l,
      f,
      p === 'brief'
        ? {
            replyTo: a.id,
            chainOf: o.id,
          }
        : {
            privateKey: p,
            chainOf: o.id,
          },
    ),
    h = new Date().toISOString();
  return {
    ...m,
    briefs: m.briefs.map((e) => {
      if (e.id !== t) return e;
      let n = Object.fromEntries(e.roles.map((t) => [t, t === c ? 'working' : roleStatus(e, t)])),
        i = (e.memberSummaries || []).map((t) => {
          if (t.role !== c || t.round !== e.round) return t;
          if (!o.summaryRef.approval)
            return {
              ...t,
              needsReview: true,
            };
          let n = helper_66(t).map((e) =>
            approverUser(e.role, e.reviewer) === l && e.status === 'pending'
              ? {
                  ...e,
                  status: 'changes',
                  decidedAt: h,
                  note: a.text,
                }
              : e,
          );
          return {
            ...t,
            needsReview: true,
            approval: n.length > 1 ? changesFn(n) : n[0],
            ...(n.length > 1
              ? {
                  approvals: n,
                }
              : {}),
          };
        }),
        s = [
          [d + ' ' + helper_65(d, 'ביקש', 'ביקשה') + ' תיקונים', l],
          [u + ' ' + helper_65(u, 'התחיל', 'התחילה') + ' תיקונים', r],
        ].map(([t, n]) => ({
          id: messageId(),
          author: n,
          recipient: 'all',
          system: true,
          kind: 'member-summary',
          summaryRef: {
            ...o.summaryRef,
            chatId: void 0,
          },
          round: e.round,
          text: t,
          time: h,
          resolved: true,
        }));
      return {
        ...e,
        roleWork: n,
        work: 'working',
        memberSummaries: i,
        messages: [
          ...e.messages.map((t) =>
            t.id === o.id
              ? {
                  ...t,
                  summaryStatus: 'fixing',
                }
              : helper_72(e, t)?.id === o.id && !t.resolved && t.recipient === (memberUser(r) || r)
                ? {
                    ...t,
                    resolved: true,
                    resolvedBy: r,
                    resolvedAt: h,
                  }
                : t,
          ),
          ...s,
        ],
        history: [
          ...e.history,
          log(u + ' ' + helper_65(u, 'קיבל', 'קיבלה') + ' את ההערות והתחיל/ה תיקונים · סבב ' + e.round),
        ],
      };
    }),
  };
}

export function helper_76(e, t, n, r) {
  return {
    ...e,
    briefs: e.briefs.map((e) => {
      if (e.id !== t) return e;
      let i = e.chatMutes?.[n] || [];
      return {
        ...e,
        chatMutes: {
          ...e.chatMutes,
          [n]: i.includes(r) ? i.filter((e) => e !== r) : [...i, r],
        },
      };
    }),
  };
}

export function activeFn_3(e) {
  if (e.demoSharedBriefs1) return e;
  let t = (t) =>
      e.briefs
        .filter(
          (e) =>
            e.stage === 'active' && !e.splitIds?.length && !e.frozen && briefAccount(e) === t && !e.accounts,
        )
        .sort((e, t) => e.deadline.localeCompare(t.deadline)),
    n = t('account')[0],
    r = t('account2')[1],
    i = e.briefs.map((e) =>
      e.id === n?.id
        ? {
            ...e,
            accounts: [
              {
                id: 'account',
                lead: true,
              },
              {
                id: 'account2',
                lead: false,
              },
            ],
          }
        : e.id === r?.id
          ? {
              ...e,
              accounts: [
                {
                  id: 'account2',
                  lead: true,
                },
                {
                  id: 'account',
                  lead: false,
                },
              ],
            }
          : e,
    );
  return {
    ...e,
    briefs: i,
    demoSharedBriefs1: true,
  };
}

export function helper_77(e) {
  if (e.demoTrafficLoan1) return e;
  let t = new Date();
  for (t.setDate(t.getDate() + 4); t.getDay() === 5 || t.getDay() === 6;) t.setDate(t.getDate() + 1);
  let n = String(t.getDate()).padStart(2, '0') + '.' + String(t.getMonth() + 1).padStart(2, '0');
  return {
    ...e,
    trafficAway: {
      ...e.trafficAway,
      traffic2: n,
    },
    demoTrafficLoan1: true,
  };
}

export function activeFn_4(e, t = Date.now()) {
  if (e.demoChatV4) return e;
  let n = (e) => new Date(t - e * 6e4).toISOString(),
    r = () => messageId(),
    i = e.briefs.map((i) => {
      if (i.id === 4330 && i.stage === 'active' && i.assignees.ארט && i.assignees.קופירייטרים) {
        let a = Math.max(0, ...i.messages.map((e) => Date.parse(e.time) || 0));
        a && (n = (e) => new Date(Math.min(t, a + (310 - e) * 6e3)).toISOString());
        let o = i.assignees.ארט,
          s = i.assignees.קופירייטרים,
          c = memberUser(o),
          l = memberUser(s),
          u = briefAccount(i),
          d = 'creative-director-1',
          f = approverUser('מנהל קריאייטיב', d),
          p = e.members.find((e) => e.id === o)?.name || USERS[c]?.full || '',
          m = e.members.find((e) => e.id === s)?.name || USERS[l]?.full || '',
          h = e.members.find((e) => e.id === d)?.name || 'אורי לביא',
          g = USERS[u]?.full || '',
          _ = (e) => e.split(' ')[0],
          v = r(),
          y = r(),
          b = r(),
          x = r(),
          S = r(),
          C = r(),
          w = r(),
          T = (e, t, n, r) => ({
            memberId: e,
            role: t,
            round: i.round,
            ...(n
              ? {
                  approval: true,
                }
              : {}),
            ...(r
              ? {
                  chatId: r,
                }
              : {}),
          }),
          E = [
            {
              id: r(),
              author: c,
              recipient: 'all',
              system: false,
              round: i.round,
              text: 'העליתי לפיגמה את הכיוון הראשון',
              time: n(300),
              resolved: false,
            },
            {
              id: v,
              author: u,
              recipient: c,
              system: false,
              round: i.round,
              text: _(p) + ', הלקוח ביקש לבדוק גם גרסה כהה',
              time: n(280),
              resolved: true,
              resolvedBy: c,
              resolvedAt: n(270),
            },
            {
              id: r(),
              author: c,
              recipient: u,
              system: false,
              round: i.round,
              replyTo: v,
              text: 'בטח, אוסיף לכל כיוון',
              time: n(270),
              resolved: true,
              resolvedBy: u,
              resolvedAt: n(260),
            },
            {
              id: y,
              author: c,
              recipient: f,
              system: false,
              privateKey: helper_68(c, f),
              round: i.round,
              text: _(h) + ', יש לי שאלה על הצבע של הכפתור בכיוון הכהה',
              time: n(200),
              resolved: true,
              resolvedBy: f,
              resolvedAt: n(190),
            },
            {
              id: r(),
              author: f,
              recipient: c,
              system: false,
              privateKey: helper_68(c, f),
              round: i.round,
              replyTo: y,
              text: 'לך על הירוק של המותג, הוא עובד טוב יותר על הרקע הכהה',
              time: n(190),
              resolved: true,
              resolvedBy: c,
              resolvedAt: n(185),
            },
            {
              id: C,
              author: c,
              recipient: 'all',
              system: true,
              kind: 'member-summary',
              summaryRef: T(o, 'ארט', true),
              round: i.round,
              text: 'התוצרים בבדיקה אצל ' + h,
              time: n(120),
              resolved: true,
            },
            {
              id: b,
              author: c,
              recipient: f,
              system: false,
              privateKey: helper_68(c, f),
              summaryStatus: 'approved',
              summaryRef: T(o, 'ארט', true, C),
              memberId: o,
              memberName: p,
              memberRole: 'ארט',
              round: i.round,
              text: 'הודעת סיום: היי ' + _(h) + ', נדרש אישורך על התוצרים לפני שליחה ל' + g,
              time: n(120),
              resolved: true,
              resolvedBy: f,
              resolvedAt: n(90),
            },
            {
              id: r(),
              author: f,
              recipient: 'all',
              system: true,
              kind: 'member-summary',
              workflow: {
                type: 'deliverables-approved',
              },
              summaryRef: T(o, 'ארט', true),
              round: i.round,
              text: 'התוצרים אושרו על ידי ' + h,
              time: n(90),
              resolved: true,
            },
            {
              id: w,
              author: c,
              recipient: 'all',
              system: true,
              kind: 'member-summary',
              summaryRef: T(o, 'ארט'),
              round: i.round,
              text: 'הודעת סיכום נשלחה ל' + g,
              time: n(89),
              resolved: true,
            },
            {
              id: S,
              author: c,
              recipient: u,
              system: false,
              summaryStatus: 'pending',
              summarySeq: 1,
              summaryRef: T(o, 'ארט', false, w),
              memberId: o,
              memberName: p,
              memberRole: 'ארט',
              round: i.round,
              text:
                'הודעת סיום: היי ' +
                _(g) +
                ',\nסיימתי עבודה על הבריף. ' +
                (isFemaleName(g) ? 'תעברי' : 'תעבור') +
                ' תראי שהכל בסדר',
              time: n(89),
              resolved: false,
            },
            {
              id: r(),
              author: c,
              recipient: u,
              kind: 'info-notice',
              system: true,
              infoRecipients: [briefTraffic(i)],
              noticeContext: {
                type: 'member-summary',
                role: 'ארט',
                target: o,
              },
              summaryRef: T(o, 'ארט'),
              memberId: o,
              memberName: p,
              memberRole: 'ארט',
              round: i.round,
              text: p + ' ' + helper_65(p, 'שלח', 'שלחה') + ' הודעת סיכום ל' + g + '.',
              time: n(89),
              resolved: true,
            },
            {
              id: r(),
              author: l,
              recipient: 'all',
              system: true,
              kind: 'member-summary',
              summaryRef: T(s, 'קופירייטרים', true),
              round: i.round,
              text: 'התוצרים בבדיקה אצל ' + h,
              time: n(40),
              resolved: true,
            },
            {
              id: x,
              author: l,
              recipient: f,
              system: false,
              privateKey: helper_68(l, f),
              summaryStatus: 'pending',
              summaryRef: T(s, 'קופירייטרים', true),
              memberId: s,
              memberName: m,
              memberRole: 'קופירייטרים',
              round: i.round,
              text: 'הודעת סיום: היי ' + _(h) + ', נדרש אישורך על הכותרות לפני שליחה ל' + g,
              time: n(40),
              resolved: false,
            },
          ],
          D = (e, t, r, a, o) => ({
            memberId: e,
            name: t,
            role: r,
            round: i.round,
            note: r === 'ארט' ? 'סיימתי עבודה על הבריף.' : 'שלוש כותרות לבחירה, בקובץ הפיגמה.',
            performed:
              r === 'ארט'
                ? 'שלושה כיוונים למאסטר, כולל גרסה כהה לכל כיוון.'
                : 'שלוש כותרות ראשיות ושני סלוגנים.',
            sent: 'קובץ הפיגמה המעודכן',
            links: '',
            info: [briefTraffic(i)],
            savedAt: o,
            sentAt: a === 'approved' ? n(89) : void 0,
            approval: {
              role: 'מנהל קריאייטיב',
              reviewer: d,
              status: a,
              sentAt: o,
              ...(a === 'approved'
                ? {
                    decidedAt: n(90),
                  }
                : {}),
            },
          });
        return {
          ...i,
          approvers: ['מנהל קריאייטיב'],
          approverAssignments: {
            ...i.approverAssignments,
            'מנהל קריאייטיב': d,
          },
          roleWork: {
            ...i.roleWork,
            ארט: 'done',
            קופירייטרים: 'done',
          },
          work: 'done',
          memberSummaries: [
            ...(i.memberSummaries || []).filter((e) => e.round !== i.round),
            D(o, p, 'ארט', 'approved', n(120)),
            D(s, m, 'קופירייטרים', 'pending', n(40)),
          ],
          messages: [...i.messages, ...E],
        };
      }
      if (i.id === 4911 && i.stage === 'active' && helper_28(i)) {
        let t = Object.values(i.assignees).find(Boolean);
        if (!t) return i;
        let a = memberUser(t),
          o = briefAccount(i),
          s = e.members.find((e) => e.id === t)?.name || USERS[a]?.full || '',
          c = USERS[o]?.full || '',
          l = (e) => e.split(' ')[0],
          u = helper_69(i),
          d = i.roles.find((e) => i.assignees[e] === t) || 'סטודיו',
          f = r(),
          p = r(),
          m = [
            {
              id: f,
              author: a,
              recipient: o,
              system: false,
              privateKey: u,
              round: i.round,
              text: l(c) + ', הלוגו בקובץ הוא הישן או החדש?',
              time: n(150),
              resolved: true,
              resolvedBy: o,
              resolvedAt: n(140),
            },
            {
              id: r(),
              author: o,
              recipient: a,
              system: false,
              privateKey: u,
              round: i.round,
              replyTo: f,
              text: 'החדש, הוא בתיקייה של הבריף',
              time: n(140),
              resolved: true,
              resolvedBy: a,
              resolvedAt: n(130),
            },
            {
              id: p,
              author: a,
              recipient: 'all',
              system: true,
              kind: 'member-summary',
              summaryRef: {
                memberId: t,
                role: d,
                round: i.round,
              },
              round: i.round,
              text: 'הודעת סיום נשלחה ל' + c,
              time: n(30),
              resolved: true,
            },
            {
              id: r(),
              author: a,
              recipient: o,
              system: false,
              privateKey: u,
              summaryStatus: 'pending',
              summarySeq: 1,
              summaryRef: {
                memberId: t,
                role: d,
                round: i.round,
                chatId: p,
              },
              memberId: t,
              memberName: s,
              memberRole: d,
              round: i.round,
              text: 'הודעת סיום: היי ' + l(c) + ',\nהתיקונים בוצעו, הקבצים מעודכנים',
              time: n(30),
              resolved: false,
            },
          ];
        return {
          ...i,
          roleWork: {
            ...i.roleWork,
            [d]: 'done',
          },
          work: 'done',
          memberSummaries: [
            ...(i.memberSummaries || []).filter((e) => !(e.role === d && e.round === i.round)),
            {
              memberId: t,
              name: s,
              role: d,
              round: i.round,
              note: 'התיקונים בוצעו, הקבצים מעודכנים',
              performed: 'תיקוני לוגו וצבע בכל הגדלים.',
              sent: '',
              links: '',
              savedAt: n(30),
              sentAt: n(30),
            },
          ],
          messages: [...i.messages, ...m],
        };
      }
      return i;
    });
  return {
    ...e,
    briefs: i,
    demoChatV4: true,
  };
}

export const helper_78 = (e) => {
  let t = new Date(e.slice(0, 10) + 'T12:00');
  return (
    ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][t.getDay()] +
    ' · ' +
    t.getDate() +
    '.' +
    (t.getMonth() + 1)
  );
};

export function helper_79(e, t, n, r) {
  let i = e.briefs.find((e) => e.id === t);
  if (!i) return e;
  let a = USERS[r]?.full || 'הטראפיק',
    o = briefAccount(i),
    s = {
      ...e,
      briefs: e.briefs.map((e) =>
        e.id === t
          ? {
              ...e,
              history: [
                ...e.history,
                log(
                  a +
                    ' ' +
                    helper_65(a, 'שיבץ', 'שיבצה') +
                    ' את הבריף ל' +
                    helper_78(n) +
                    ', אחרי מועד ההגשה (' +
                    helper_43(i.deadline) +
                    ')',
                ),
              ],
            }
          : e,
      ),
    };
  return (
    o &&
      o !== r &&
      (s = sendInfoNotice(
        s,
        t,
        r,
        [o],
        'הבריף ייצא אחרי המועד: שובץ ל' + helper_78(n) + ', ומועד ההגשה ' + helper_43(i.deadline) + '.',
      )),
    s
  );
}

export function closedFn_3(e) {
  if (!e.deadline || e.stage === 'closed' || e.stage === 'completed') return false;
  let t = e.deadline.slice(0, 10);
  return (
    Object.values(e.memberPlanDates || {}).some((e) => !!e && e.slice(0, 10) > t) ||
    (!!e.priorityDate && e.priorityDate.slice(0, 10) > t)
  );
}

export const activeValue = ['active', 'placement'];

export function helper_80(e, t) {
  return (
    (e.organization || currentOrganization)?.users.find((e) => e.id === t)?.name ||
    USERS[t]?.full ||
    e.members.find((e) => e.id === t)?.name ||
    t
  );
}

export function helper_81(e) {
  let t = memberUser(e) || e;
  return [...new Set([e, t, userMember(e), userMember(t)].filter(Boolean))];
}

export function helper_82(e, t) {
  let n = helper_81(t);
  return !!e.chatGuests?.some((e) => n.includes(e.id));
}

export function helper_83(e) {
  return [
    ...new Set(
      [
        briefAccount(e),
        ...helper_19(e).map((e) => e.id),
        briefTraffic(e),
        ...Object.values(e.assignees || {}),
        ...helper_33(e),
        ...helper_32(e),
      ]
        .filter(Boolean)
        .flatMap((e) => [e, memberUser(e)]),
    ),
  ];
}

export function trafficFn_4(e, t, n) {
  if (!activeValue.includes(n.stage) || helper_82(n, t)) return false;
  let r = userRole(t),
    i = userMember(t);
  return r === 'traffic' || r === 'trafficManager'
    ? visibleBrief(e, t, n)
    : r === 'account'
      ? helper_19(n).some((e) => e.id === t) || briefAccount(n) === t
      : r === 'accountManager'
        ? canManageBrief(n, t) && visibleBrief(e, t, n)
        : r === 'studioManager' || r === 'creativeDirector'
          ? visibleBrief(e, t, n) ||
            Object.values(n.assignees || {}).includes(i) ||
            helper_33(n).includes(i) ||
            helper_32(n).includes(i)
          : false;
}

export function removeFn(e, t, n, r) {
  let i = e.briefs.find((e) => e.id === t);
  if (!i) return e;
  if (!trafficFn_4(e, n, i)) throw Error('אין הרשאה לצרף אורחים לצ׳אט הבריף.');
  let a = helper_83(i),
    o = new Date().toISOString(),
    s = i.chatGuests || [],
    c = [...new Set(r)].filter((e) => !a.includes(e)),
    l = c.filter((e) => !s.some((t) => t.id === e)),
    u = s.filter((e) => !c.includes(e.id)).map((e) => e.id);
  if (!l.length && !u.length) return e;
  let d = helper_80(e, n),
    f = addressesAsFemale(d, n),
    p = (e, t, r) => ({
      id: 'cg' + Date.now().toString(36) + e[0] + r,
      kind: e,
      guest: t,
      by: n,
      at: o,
      round: i.round,
    }),
    m = [
      ...l.map(
        (t) =>
          `${d} ${f ? 'צירפה' : 'צירף'} את ${helper_80(e, t)} ${addressesAsFemale(helper_80(e, t), t) ? 'כאורחת' : 'כאורח'} בצ׳אט הבריף`,
      ),
      ...u.map((t) => `${d} ${f ? 'הסירה' : 'הסיר'} את ${helper_80(e, t)} מצ׳אט הבריף`),
    ],
    h = {
      ...i,
      chatGuests: [
        ...s.filter((e) => !u.includes(e.id)),
        ...l.map((e) => ({
          id: e,
          by: n,
          at: o,
        })),
      ],
      chatGuestLog: [
        ...(i.chatGuestLog || []),
        ...l.map((e, t) => p('add', e, t)),
        ...u.map((e, t) => p('remove', e, t)),
      ],
      history: [
        ...i.history,
        ...m.map((e) => ({
          time: o,
          text: e,
        })),
      ],
    };
  return (
    h.chatGuests?.length || delete h.chatGuests,
    {
      ...e,
      briefs: e.briefs.map((e) => (e.id === t ? h : e)),
    }
  );
}

export function helper_84(e, t = new Date().toISOString()) {
  return e.chatGuests?.length
    ? {
        ...e,
        chatGuests: void 0,
        chatGuestLog: [
          ...(e.chatGuestLog || []),
          ...e.chatGuests.map((n, r) => ({
            id: 'cg' + Date.now().toString(36) + 'e' + r,
            kind: 'end',
            guest: n.id,
            at: t,
            round: e.round,
          })),
        ],
        history: [
          ...e.history,
          {
            time: t,
            text: 'הסבב נסגר, והאורחים יצאו מצ׳אט הבריף',
          },
        ],
      }
    : e;
}

export const value_34 = 'כיוונים חדשים';

export const helper_85 = (e) => /חשיבה מחדש|כיוונים חדשים/.test(e || '');

export const rethinkFn = (e) => (/תיקונ/.test(e) ? 'fix' : helper_85(e) ? 'rethink' : 'cont');

export const helper_86 = (e) =>
  e === 'תיקוני סבב'
    ? 'תיקונים פנימיים'
    : /תיקונ/.test(e || '')
      ? 'תיקונים'
      : helper_85(e)
        ? value_34
        : 'המשך';

export const helper_87 = (e, t) => (e.approvers || []).includes(first(t)) && !e.roles.includes(t);

export const helper_88 = (e) =>
  e.quickBase || {
    deadline: e.deadline,
    approverAssignments: e.approverAssignments,
    roleApproverAssignments: e.roleApproverAssignments,
    department: e.department,
    rowDept: e.rowDept,
    actions: e.actions,
    roles: e.roles,
    roleLabels: e.roleLabels,
    assignees: e.assignees,
    approvers: e.approvers,
    roleApprovers: e.roleApprovers,
    informed: e.informed,
    informedAssignments: e.informedAssignments,
    directions: e.directions,
    association: e.association,
    rtm: e.rtm,
    topic: e.topic,
    roleTasks: e.roleTasks,
    trafficFocus: e.trafficFocus,
    mergedTasks: e.mergedTasks,
  };

export function rethinkFn_2(e, t, n) {
  let r = e.quickBase
      ? {
          ...e,
          ...e.quickBase,
          quickFix: void 0,
          quickBase: void 0,
          deadlineFloor: void 0,
        }
      : e,
    i =
      t === 'תיקוני סבב'
        ? {
            ...nextRound(r, n),
            round: r.round,
            quickBase: helper_88(r),
            deadline: r.deadline,
            deadlineFloor: r.deadline,
            approverAssignments: r.approverAssignments,
            roleApproverAssignments: r.roleApproverAssignments,
            roleApprovers: r.roleApprovers,
          }
        : nextRound(r, n),
    a = rethinkFn(t),
    o = r.roles.filter((e) => r.assignees[e] && !helper_87(r, e)),
    s = Object.fromEntries(o.map((e) => [e, r.assignees[e]])),
    c = roundCompletions(r).map((e) =>
      e.round === r.round && !e.quick
        ? {
            ...e,
            roleTasks: e.roleTasks || {
              ...r.roleTasks,
            },
            assignees: e.assignees || {
              ...r.assignees,
            },
            trafficFocus: e.trafficFocus || r.trafficFocus,
            mergedTasks: e.mergedTasks || r.mergedTasks,
            request: e.request || r.request,
            snapshot: e.snapshot || helper_42(r),
          }
        : e,
    );
  return {
    ...i,
    prevAction: rowMeta(r).action,
    prevActions: r.actions?.length ? r.actions : [rowMeta(r).action],
    request: a === 'rethink' ? value_34 : t,
    roundKind: a,
    clientFeedback: void 0,
    carryTeam: s,
    carryApprovers: r.approverAssignments,
    carryRoleApprovers: r.roleApproverAssignments,
    roles: o.length ? o : r.roles,
    roleTasks: {},
    roleLabels: r.roleLabels,
    rowDept: r.rowDept,
    topic: r.topic,
    actions: a === 'fix' ? ['תיקונים'] : [],
    approvers: r.approvers,
    informed: r.informed,
    background: '',
    completionHistory: c,
    trafficFocus: void 0,
    mergedTasks: void 0,
    directions: r.directions,
  };
}

export function studioFn(e, t) {
  let n = {
      ...nextRound(e, t),
      round: e.round,
    },
    r = helper_88(e);
  return {
    ...n,
    quickBase: r,
    deadlineFloor: void 0,
    request: 'קופה מהירה',
    topic: e.topic || rowMeta(e).action,
    quickFix: true,
    rowDept: 'סטודיו',
    actions: ['תיקונים'],
    department: 'studio',
    deadline: dateAt(0, '18:00'),
    roles: ['סטודיו'],
    roleTasks: {},
    roleLabels: void 0,
    approvers: [],
    roleApprovers: void 0,
    informed: [],
    background: '',
    clientFeedback: void 0,
    roundKind: void 0,
    carryTeam: void 0,
    carryApprovers: void 0,
    carryRoleApprovers: void 0,
    trafficFocus: void 0,
    mergedTasks: void 0,
    directions: void 0,
    association: void 0,
    rtm: false,
  };
}

export const helper_89 = (e) => helper_39(e) && !!e.completionHistory?.length;

export function helper_90(e, t) {
  return Object.entries(e.carryTeam || {})
    .filter(([t]) => e.roles.includes(t))
    .map(([e, n]) => {
      let r = t.find((e) => e.id === n)?.name || USERS[n]?.full || n;
      return {
        seat: e,
        memberId: n,
        name: r,
        first: r.split(' ')[0],
        role: helper_55(r, e),
      };
    });
}

export function helper_91(e, t) {
  let n = roundCompletions(e).slice().reverse();
  for (let e of n) {
    let n = (e.memberSummaries || []).find((e) => e.memberId === t);
    if (n)
      return {
        round: e.round,
        summary: n,
        task: e.roleTasks?.[n.role] || e.roleTasks?.[first(n.role)],
        focus: e.trafficFocus?.[n.role],
        completion: e,
      };
  }
}

export const helper_92 = (e, t) => !!helper_91(e, t);

export const helper_93 = (e, t) =>
  e.quick
    ? e.request === 'קופה מהירה'
      ? 'קופה מהירה'
      : 'תיקונים פנימיים'
    : t
      ? 'חדש'
      : helper_86(e.request);

export function helper_94(e, t) {
  let n = (e) => String(e).padStart(2, '0'),
    r = (e, t) =>
      roundCompletions(e).map((r, i) => ({
        key: e.id + ':' + helper_37(r),
        label: `${t ? 'בסיס · ' : ''}סבב ${n(r.round)} · ${helper_93(r, i === 0 && r.round === 1)}`,
        brief: e,
        completion: r,
        base: t,
      })),
    i = e.baseBriefId ? t.briefs.find((t) => t.id === e.baseBriefId) : void 0;
  return [...(i ? r(i, true) : []), ...r(e, false)];
}

export const value_35 = {
  AI: '<g> <path d="M12.9077 3.04317L9.9534 0.0870854C9.89779 0.0314471 9.82285 0 9.74549 0H3.83931C3.35096 0 2.95447 0.396724 2.95447 0.885373C2.95447 1.37402 3.08744 1.1805 3.24942 1.1805C3.4114 1.1805 3.54437 1.04745 3.54437 0.885373C3.54437 0.723297 3.67734 0.59025 3.83931 0.59025H9.45054V2.65854C9.45054 3.14719 9.84702 3.54391 10.3354 3.54391H12.4024V12.1146C12.4024 12.2767 12.2695 12.4097 12.1075 12.4097H3.83689C3.67492 12.4097 3.54195 12.2767 3.54195 12.1146V7.38537C3.54195 7.2233 3.40898 7.09025 3.247 7.09025C3.08503 7.09025 2.95206 7.2233 2.95206 7.38537V12.1146C2.95206 12.6033 3.34854 13 3.83689 13H12.1075C12.5958 13 12.9923 12.6033 12.9923 12.1146V3.24879C12.9923 3.17138 12.9609 3.09639 12.9053 3.04075L12.9077 3.04317Z" fill="#666666"/> <path d="M10.9275 7.68289H5.02135C4.85937 7.68289 4.7264 7.81594 4.7264 7.97802C4.7264 8.1401 4.85937 8.27314 5.02135 8.27314H10.9275C11.0895 8.27314 11.2225 8.1401 11.2225 7.97802C11.2225 7.81594 11.0895 7.68289 10.9275 7.68289Z" fill="#666666"/> <path d="M10.9275 9.16099H5.02135C4.85937 9.16099 4.7264 9.29404 4.7264 9.45612C4.7264 9.61819 4.85937 9.75124 5.02135 9.75124H10.9275C11.0895 9.75124 11.2225 9.61819 11.2225 9.45612C11.2225 9.29404 11.0895 9.16099 10.9275 9.16099Z" fill="#666666"/> <path d="M10.9275 10.639H5.02135C4.85937 10.639 4.7264 10.772 4.7264 10.9341C4.7264 11.0962 4.85937 11.2292 5.02135 11.2292H10.9275C11.0895 11.2292 11.2225 11.0962 11.2225 10.9341C11.2225 10.772 11.0895 10.639 10.9275 10.639Z" fill="#666666"/> <g> <path d="M3.88498 4.39524L3.61663 3.52681H3.5852L3.31443 4.39524H3.88498Z" fill="#666666"/> <path d="M7.38332 1.773H0.88484C0.396487 1.773 0 2.16972 0 2.65837V5.61445C0 6.1031 0.396487 6.49983 0.88484 6.49983H7.38332C7.87167 6.49983 8.26816 6.1031 8.26816 5.61445V2.65837C8.26816 2.16972 7.87167 1.773 7.38332 1.773ZM4.1365 5.27337L3.99386 4.79923H3.20331L3.06067 5.27337H2.52155L3.27341 2.99946H3.92133L4.6732 5.27337H4.13166H4.1365ZM5.40089 5.27337H4.89562V2.99946H5.40089V5.27337Z" fill="#666666"/> </g> </g>',
  AVI: '<g> <path d="M12.9076 3.04317L9.95335 0.0870854C9.89775 0.0314471 9.8228 0 9.74544 0H3.83927C3.35091 0 2.95443 0.396724 2.95443 0.885373C2.95443 1.37402 3.0874 1.1805 3.24938 1.1805C3.41135 1.1805 3.54432 1.04745 3.54432 0.885373C3.54432 0.723297 3.67729 0.59025 3.83927 0.59025H9.45049V2.65854C9.45049 3.14719 9.84698 3.54391 10.3353 3.54391H12.4024V12.1146C12.4024 12.2767 12.2694 12.4097 12.1074 12.4097H3.83685C3.67487 12.4097 3.5419 12.2767 3.5419 12.1146V7.38537C3.5419 7.2233 3.40894 7.09025 3.24696 7.09025C3.08498 7.09025 2.95201 7.2233 2.95201 7.38537V12.1146C2.95201 12.6033 3.34849 13 3.83685 13H12.1074C12.5958 13 12.9923 12.6033 12.9923 12.1146V3.24879C12.9923 3.17138 12.9608 3.09639 12.9052 3.04075L12.9076 3.04317Z" fill="#666666"/> <path d="M10.9275 7.68289H5.0213C4.85932 7.68289 4.72635 7.81594 4.72635 7.97802C4.72635 8.1401 4.85932 8.27314 5.0213 8.27314H10.9275C11.0895 8.27314 11.2224 8.1401 11.2224 7.97802C11.2224 7.81594 11.0895 7.68289 10.9275 7.68289Z" fill="#666666"/> <path d="M10.9275 9.16099H5.0213C4.85932 9.16099 4.72635 9.29404 4.72635 9.45612C4.72635 9.61819 4.85932 9.75124 5.0213 9.75124H10.9275C11.0895 9.75124 11.2224 9.61819 11.2224 9.45612C11.2224 9.29404 11.0895 9.16099 10.9275 9.16099Z" fill="#666666"/> <path d="M10.9275 10.639H5.0213C4.85932 10.639 4.72635 10.772 4.72635 10.9341C4.72635 11.0962 4.85932 11.2292 5.0213 11.2292H10.9275C11.0895 11.2292 11.2224 11.0962 11.2224 10.9341C11.2224 10.772 11.0895 10.639 10.9275 10.639Z" fill="#666666"/> <g> <path d="M3.08986 4.39524L2.8215 3.52681H2.78766L2.51689 4.39524H3.08986Z" fill="#666666"/> <path d="M7.38332 1.773H0.884837C0.396484 1.773 0 2.16972 0 2.65837V5.61445C0 6.1031 0.396484 6.49983 0.884837 6.49983H7.38332C7.87167 6.49983 8.26816 6.1031 8.26816 5.61445V2.65837C8.26816 2.16972 7.87167 1.773 7.38332 1.773ZM3.33869 5.27337L3.19605 4.79923H2.4055L2.26286 5.27337H1.72374L2.47561 2.99946H3.12353L3.8754 5.27337H3.33386H3.33869ZM5.09144 5.27337H4.42661L3.73518 2.99946H4.27188L4.74573 4.76053H4.77474L5.24617 2.99946H5.78529L5.09386 5.27337H5.09144ZM6.542 5.27337H6.03672V2.99946H6.542V5.27337Z" fill="#666666"/> </g> </g>',
  CSS: '<g> <path d="M12.9074 3.04317L9.95315 0.0870861C9.89754 0.0314479 9.82259 0 9.74523 0H3.83905C3.3507 0 2.95422 0.396725 2.95422 0.885374C2.95422 1.37402 3.08718 1.1805 3.24916 1.1805C3.41114 1.1805 3.54411 1.04745 3.54411 0.885374C3.54411 0.723297 3.67707 0.590249 3.83905 0.590249H9.45028V2.65854C9.45028 3.14719 9.84677 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83664C3.67466 12.4097 3.54169 12.2767 3.54169 12.1146V7.38537C3.54169 7.2233 3.40872 7.09025 3.24674 7.09025C3.08476 7.09025 2.9518 7.2233 2.9518 7.38537V12.1146C2.9518 12.6033 3.34829 13 3.83664 13H12.1072C12.5956 13 12.992 12.6033 12.992 12.1146V3.24879C12.992 3.17138 12.9606 3.09639 12.905 3.04075L12.9074 3.04317Z" fill="#666666"/> <path d="M10.9273 7.68533H5.02112C4.85914 7.68533 4.72617 7.81838 4.72617 7.98046C4.72617 8.14253 4.85914 8.27558 5.02112 8.27558H10.9273C11.0893 8.27558 11.2222 8.14253 11.2222 7.98046C11.2222 7.81838 11.0893 7.68533 10.9273 7.68533Z" fill="#666666"/> <path d="M10.9273 9.16343H5.02112C4.85914 9.16343 4.72617 9.29647 4.72617 9.45855C4.72617 9.62063 4.85914 9.75367 5.02112 9.75367H10.9273C11.0893 9.75367 11.2222 9.62063 11.2222 9.45855C11.2222 9.29647 11.0893 9.16343 10.9273 9.16343Z" fill="#666666"/> <path d="M10.9273 10.6415H5.02112C4.85914 10.6415 4.72617 10.7746 4.72617 10.9366C4.72617 11.0987 4.85914 11.2318 5.02112 11.2318H10.9273C11.0893 11.2318 11.2222 11.0987 11.2222 10.9366C11.2222 10.7746 11.0893 10.6415 10.9273 10.6415Z" fill="#666666"/> <path d="M7.38332 1.77559H0.88484C0.396487 1.77559 0 2.17231 0 2.66096V5.61704C0 6.10569 0.396487 6.50242 0.88484 6.50242H7.38332C7.87167 6.50242 8.26816 6.10569 8.26816 5.61704V2.66096C8.26816 2.17231 7.87167 1.77559 7.38332 1.77559ZM3.08727 5.03889C3.02441 5.09937 2.9543 5.15017 2.87935 5.18887C2.80441 5.23 2.72221 5.25902 2.63517 5.2808C2.54814 5.30257 2.45869 5.31224 2.36682 5.31224H2.34506C2.1855 5.31224 2.03803 5.28321 1.90265 5.22758C1.76726 5.17194 1.65121 5.09211 1.55451 4.99293C1.4578 4.89133 1.38286 4.77279 1.32967 4.63249C1.27649 4.49218 1.2499 4.33736 1.2499 4.16561V4.10755C1.2499 3.93822 1.27649 3.7834 1.33209 3.6431C1.38528 3.50279 1.46022 3.38184 1.55693 3.28266C1.65363 3.18348 1.76726 3.10365 1.90023 3.04801C2.0332 2.98995 2.18066 2.96092 2.34022 2.96092H2.35957C2.45144 2.96092 2.54331 2.9706 2.62793 2.99237C2.71496 3.01414 2.79715 3.04559 2.87209 3.08913C2.94946 3.13268 3.01957 3.18348 3.08243 3.24395C3.14528 3.30443 3.20089 3.37216 3.25166 3.44957L2.87451 3.72776C2.81891 3.62616 2.7488 3.54633 2.66419 3.49311C2.58199 3.43748 2.48287 3.41087 2.37166 3.41087H2.34506C2.26045 3.41087 2.18308 3.4278 2.11539 3.45925C2.04528 3.49069 1.98726 3.53908 1.93407 3.59955C1.8833 3.66245 1.84463 3.73502 1.81803 3.81969C1.79144 3.90435 1.77693 4.00112 1.77693 4.10755V4.17045C1.77693 4.27689 1.78902 4.37123 1.81561 4.45832C1.84221 4.54298 1.88088 4.61797 1.93165 4.67845C1.98242 4.73893 2.04286 4.78489 2.11539 4.81876C2.18792 4.8502 2.26286 4.86714 2.34506 4.86714H2.38375C2.43935 4.86714 2.49254 4.85988 2.53847 4.84537C2.58682 4.83085 2.63034 4.80908 2.67386 4.78247C2.71496 4.75344 2.75605 4.71957 2.79232 4.68087C2.82858 4.64217 2.86001 4.59862 2.8866 4.55508L3.25408 4.83327C3.20573 4.90826 3.15012 4.97841 3.08968 5.03889H3.08727ZM5.06969 4.901C5.03101 4.98809 4.97541 5.06308 4.90046 5.12356C4.82793 5.18403 4.73606 5.23241 4.6321 5.26386C4.52573 5.29773 4.40727 5.31466 4.27913 5.31466C4.151 5.31466 4.11957 5.30741 4.03738 5.29289C3.95518 5.27838 3.87782 5.25902 3.80046 5.22999C3.72309 5.20339 3.65056 5.16952 3.58045 5.13323C3.51034 5.09453 3.44507 5.05099 3.38705 5.0026L3.66023 4.60104C3.70375 4.64458 3.7521 4.68087 3.80528 4.71232C3.85847 4.74377 3.91407 4.76796 3.9721 4.78973C4.03012 4.8115 4.08572 4.82601 4.14375 4.83569C4.20177 4.84537 4.25737 4.85262 4.31056 4.85262C4.36375 4.85262 4.40484 4.84778 4.44353 4.83811C4.48221 4.82843 4.51605 4.81392 4.54023 4.79698C4.56682 4.77763 4.58616 4.75586 4.60067 4.72925C4.61517 4.70264 4.62244 4.67361 4.62244 4.63733C4.62244 4.58169 4.60792 4.53815 4.57649 4.5067C4.54506 4.47525 4.49914 4.44864 4.44112 4.42445C4.3831 4.40026 4.31056 4.37607 4.22594 4.34946C4.14133 4.32285 4.04705 4.2914 3.94067 4.2527C3.8754 4.22609 3.81253 4.19706 3.75451 4.16561C3.69407 4.13416 3.64331 4.09304 3.59979 4.04466C3.55627 3.99628 3.52001 3.9358 3.49342 3.86807C3.46682 3.79791 3.45231 3.71809 3.45231 3.62374C3.45231 3.5294 3.47166 3.43989 3.51035 3.36007C3.54903 3.28024 3.6022 3.21008 3.6699 3.14961C3.73759 3.08913 3.81738 3.04317 3.90925 3.01172C4.00112 2.98027 4.10265 2.96334 4.21385 2.96334C4.37342 2.96334 4.5209 2.98753 4.65628 3.03591C4.79167 3.08429 4.9198 3.15445 5.0431 3.24637L4.77958 3.64551C4.69496 3.57052 4.60068 3.51489 4.49914 3.4786C4.39518 3.44231 4.30089 3.42538 4.21627 3.42538C4.13166 3.42538 4.13166 3.43022 4.09782 3.4399C4.06397 3.44957 4.03496 3.46409 4.0132 3.48102C3.99144 3.49795 3.9721 3.51972 3.96243 3.54633C3.95034 3.57294 3.94551 3.60197 3.94551 3.63342C3.94551 3.66487 3.96001 3.71567 3.9866 3.7447C4.01561 3.77372 4.05188 3.80033 4.10024 3.82452C4.14859 3.84872 4.20419 3.86807 4.27189 3.88742C4.33958 3.90435 4.41211 3.92612 4.48947 3.95273C4.56683 3.97692 4.6442 4.00353 4.71914 4.0374C4.79409 4.06885 4.8642 4.10997 4.92464 4.16077C4.98508 4.21157 5.03342 4.27205 5.0721 4.34704C5.11078 4.42203 5.12771 4.51154 5.12771 4.61556C5.12771 4.71958 5.10837 4.81876 5.06969 4.90584V4.901ZM6.96508 4.901C6.9264 4.98809 6.87079 5.06308 6.79585 5.12356C6.72332 5.18403 6.63145 5.23241 6.52749 5.26386C6.42112 5.29773 6.30266 5.31466 6.17452 5.31466C6.04639 5.31466 6.01496 5.30741 5.93276 5.29289C5.85057 5.27838 5.77321 5.25902 5.69584 5.22999C5.61848 5.20339 5.54595 5.16952 5.47584 5.13323C5.40573 5.09453 5.34046 5.05099 5.28243 5.0026L5.55562 4.60104C5.59913 4.64458 5.64749 4.68087 5.70067 4.71232C5.75386 4.74377 5.80947 4.76796 5.8675 4.78973C5.92552 4.8115 5.98111 4.82601 6.03914 4.83569C6.09716 4.84537 6.15277 4.85262 6.20596 4.85262C6.25915 4.85262 6.30024 4.84778 6.33893 4.83811C6.37761 4.82843 6.41145 4.81392 6.43563 4.79698C6.46222 4.77763 6.48156 4.75586 6.49607 4.72925C6.51057 4.70264 6.51783 4.67361 6.51783 4.63733C6.51783 4.58169 6.5009 4.53815 6.47189 4.5067C6.44046 4.47525 6.39453 4.44864 6.33651 4.42445C6.27848 4.40026 6.20596 4.37607 6.12134 4.34946C6.03673 4.32285 5.94243 4.2914 5.83606 4.2527C5.77079 4.22609 5.70793 4.19706 5.64991 4.16561C5.58947 4.13416 5.53869 4.09304 5.49518 4.04466C5.45166 3.99628 5.4154 3.9358 5.38881 3.86807C5.36221 3.79791 5.34771 3.71809 5.34771 3.62374C5.34771 3.5294 5.36705 3.43989 5.40573 3.36007C5.44442 3.28024 5.4976 3.21008 5.5653 3.14961C5.63299 3.08913 5.71277 3.04317 5.80464 3.01172C5.8965 2.98027 5.99805 2.96334 6.10925 2.96334C6.26882 2.96334 6.41628 2.98753 6.55167 3.03591C6.68705 3.08429 6.81519 3.15445 6.93848 3.24637L6.67497 3.64551C6.59035 3.57052 6.49606 3.51489 6.39453 3.4786C6.29057 3.44231 6.19628 3.42538 6.11166 3.42538C6.02705 3.42538 6.02705 3.43022 5.9932 3.4399C5.95936 3.44957 5.93035 3.46409 5.90859 3.48102C5.88683 3.49795 5.86749 3.51972 5.85782 3.54633C5.84573 3.57294 5.8409 3.60197 5.8409 3.63342C5.8409 3.66487 5.8554 3.71567 5.88199 3.7447C5.911 3.77372 5.94727 3.80033 5.99562 3.82452C6.04398 3.84872 6.09958 3.86807 6.16727 3.88742C6.23497 3.90435 6.30749 3.92612 6.38486 3.95273C6.46222 3.97692 6.53958 4.00353 6.61453 4.0374C6.68947 4.06885 6.75958 4.10997 6.82002 4.16077C6.88046 4.21157 6.92882 4.27205 6.9675 4.34704C7.00618 4.42203 7.0231 4.51154 7.0231 4.61556C7.0231 4.71958 7.00376 4.81876 6.96508 4.90584V4.901Z" fill="#666666"/> </g>',
  CSV: '<g> <path d="M12.9074 3.04317L9.95315 0.0870854C9.89754 0.0314471 9.82259 0 9.74523 0H3.83905C3.3507 0 2.95422 0.396724 2.95422 0.885373C2.95422 1.37402 3.08718 1.1805 3.24916 1.1805C3.41114 1.1805 3.54411 1.04745 3.54411 0.885373C3.54411 0.723297 3.67707 0.59025 3.83905 0.59025H9.45028V2.65854C9.45028 3.14719 9.84677 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83664C3.67466 12.4097 3.54169 12.2767 3.54169 12.1146V7.38537C3.54169 7.2233 3.40872 7.09025 3.24674 7.09025C3.08476 7.09025 2.9518 7.2233 2.9518 7.38537V12.1146C2.9518 12.6033 3.34829 13 3.83664 13H12.1072C12.5956 13 12.992 12.6033 12.992 12.1146V3.24879C12.992 3.17138 12.9606 3.09639 12.905 3.04075L12.9074 3.04317Z" fill="#666666"/> <path d="M10.9273 7.68289H5.02112C4.85914 7.68289 4.72617 7.81594 4.72617 7.97802C4.72617 8.1401 4.85914 8.27314 5.02112 8.27314H10.9273C11.0893 8.27314 11.2222 8.1401 11.2222 7.97802C11.2222 7.81594 11.0893 7.68289 10.9273 7.68289Z" fill="#666666"/> <path d="M10.9273 9.16099H5.02112C4.85914 9.16099 4.72617 9.29404 4.72617 9.45612C4.72617 9.61819 4.85914 9.75124 5.02112 9.75124H10.9273C11.0893 9.75124 11.2222 9.61819 11.2222 9.45612C11.2222 9.29404 11.0893 9.16099 10.9273 9.16099Z" fill="#666666"/> <path d="M10.9273 10.639H5.02112C4.85914 10.639 4.72617 10.772 4.72617 10.9341C4.72617 11.0962 4.85914 11.2292 5.02112 11.2292H10.9273C11.0893 11.2292 11.2222 11.0962 11.2222 10.9341C11.2222 10.772 11.0893 10.639 10.9273 10.639Z" fill="#666666"/> <path d="M7.38332 1.77305H0.88484C0.396487 1.77305 0 2.16978 0 2.65842V5.61451C0 6.10316 0.396487 6.49988 0.88484 6.49988H7.38332C7.87167 6.49988 8.26816 6.10316 8.26816 5.61451V2.65842C8.26816 2.16978 7.87167 1.77305 7.38332 1.77305ZM2.98814 5.03877C2.92529 5.09925 2.85517 5.15005 2.78023 5.18875C2.70528 5.22988 2.62308 5.25891 2.53605 5.28068C2.44902 5.30245 2.35956 5.31213 2.26769 5.31213H2.24594C2.08638 5.31213 1.93891 5.2831 1.80352 5.22746C1.66814 5.17182 1.5521 5.09199 1.45539 4.99281C1.35869 4.89121 1.28374 4.77268 1.23055 4.63237C1.17736 4.49207 1.15078 4.33725 1.15078 4.16549V4.10744C1.15078 3.9381 1.17737 3.78328 1.23297 3.64298C1.28616 3.50267 1.3611 3.38172 1.4578 3.28254C1.55451 3.18336 1.66814 3.10353 1.8011 3.04789C1.93407 2.98983 2.08155 2.96081 2.24111 2.96081H2.26045C2.35232 2.96081 2.44419 2.97048 2.5288 2.99225C2.61583 3.01402 2.69804 3.04547 2.77298 3.08901C2.85034 3.13256 2.92045 3.18336 2.9833 3.24383C3.04616 3.30431 3.10177 3.37204 3.15254 3.44945L2.77539 3.72765C2.71978 3.62604 2.64968 3.54622 2.56507 3.493C2.48287 3.43736 2.38374 3.41075 2.27253 3.41075H2.24594C2.16132 3.41075 2.08396 3.42768 2.01627 3.45913C1.94616 3.49058 1.88814 3.53896 1.83495 3.59944C1.78418 3.66233 1.7455 3.7349 1.71891 3.81957C1.69232 3.90424 1.67781 4.001 1.67781 4.10744V4.17033C1.67781 4.27677 1.6899 4.37112 1.71649 4.4582C1.74308 4.54287 1.78176 4.61786 1.83253 4.67833C1.8833 4.73881 1.94374 4.78477 2.01627 4.81864C2.0888 4.85009 2.16374 4.86702 2.24594 4.86702H2.28462C2.34023 4.86702 2.39341 4.85976 2.43935 4.84525C2.4877 4.83074 2.53122 4.80896 2.57473 4.78235C2.61583 4.75332 2.65693 4.71946 2.69319 4.68075C2.72946 4.64205 2.76088 4.59851 2.78748 4.55496L3.15496 4.83315C3.1066 4.90815 3.051 4.9783 2.99056 5.03877H2.98814ZM4.97057 4.90089C4.93189 4.98797 4.87628 5.06297 4.80134 5.12344C4.72881 5.18392 4.63694 5.2323 4.53298 5.26374C4.42661 5.29761 4.30814 5.31454 4.18001 5.31454C4.05188 5.31454 4.02045 5.30729 3.93825 5.29278C3.85605 5.27826 3.7787 5.25891 3.70133 5.22988C3.62397 5.20327 3.55144 5.1694 3.48133 5.13312C3.41122 5.09441 3.34594 5.05087 3.28792 5.00249L3.56111 4.60092C3.60462 4.64447 3.65297 4.68075 3.70616 4.7122C3.75935 4.74365 3.81496 4.76784 3.87298 4.78961C3.93101 4.81138 3.9866 4.8259 4.04462 4.83557C4.10265 4.84525 4.15826 4.85251 4.21145 4.85251C4.26463 4.85251 4.30573 4.84767 4.34441 4.83799C4.3831 4.82832 4.41694 4.8138 4.44112 4.79687C4.46771 4.77752 4.48705 4.75574 4.50156 4.72913C4.51606 4.70252 4.52331 4.67349 4.52331 4.63721C4.52331 4.58157 4.50881 4.53803 4.47738 4.50658C4.44595 4.47513 4.40002 4.44852 4.34199 4.42433C4.28397 4.40014 4.21145 4.37595 4.12683 4.34934C4.04222 4.32273 3.94792 4.29129 3.84155 4.25258C3.77627 4.22597 3.71342 4.19694 3.6554 4.16549C3.59496 4.13405 3.54418 4.09292 3.50067 4.04454C3.45715 3.99616 3.42089 3.93568 3.39429 3.86795C3.3677 3.7978 3.3532 3.71797 3.3532 3.62363C3.3532 3.52928 3.37254 3.43978 3.41122 3.35995C3.4499 3.28012 3.50309 3.20997 3.57079 3.14949C3.63848 3.08901 3.71826 3.04305 3.81012 3.01161C3.90199 2.98016 4.00353 2.96322 4.11474 2.96322C4.2743 2.96322 4.42177 2.98741 4.55716 3.0358C4.69254 3.08418 4.82067 3.15433 4.94397 3.24625L4.68046 3.6454C4.59584 3.57041 4.50155 3.51477 4.40001 3.47848C4.29606 3.4422 4.20177 3.42526 4.11715 3.42526C4.03254 3.42526 4.03254 3.4301 3.99869 3.43978C3.96485 3.44945 3.93583 3.46397 3.91408 3.4809C3.89232 3.49784 3.87297 3.51961 3.8633 3.54622C3.85122 3.57283 3.84639 3.60185 3.84639 3.6333C3.84639 3.66475 3.86089 3.71555 3.88748 3.74458C3.91649 3.77361 3.95276 3.80022 4.00111 3.82441C4.04946 3.8486 4.10507 3.86795 4.17276 3.8873C4.24046 3.90424 4.31298 3.92601 4.39035 3.95262C4.46771 3.97681 4.54507 4.00342 4.62002 4.03729C4.69496 4.06873 4.76507 4.10986 4.82551 4.16066C4.88595 4.21146 4.93431 4.27193 4.97299 4.34692C5.01167 4.42191 5.02859 4.51142 5.02859 4.61544C5.02859 4.71946 5.00925 4.81864 4.97057 4.90573V4.90089ZM6.42837 5.27584H5.76353L5.0721 3.00193H5.60881L6.08266 4.763H6.11166L6.58309 3.00193H7.12222L6.43079 5.27584H6.42837Z" fill="#666666"/> </g>',
  DOC: '<g> <path d="M12.9075 3.04317L9.95316 0.0870854C9.89755 0.0314471 9.82261 0 9.74524 0H3.83907C3.35072 0 2.95423 0.396724 2.95423 0.885373C2.95423 1.37402 3.0872 1.1805 3.24918 1.1805C3.41116 1.1805 3.54412 1.04745 3.54412 0.885373C3.54412 0.723297 3.67709 0.59025 3.83907 0.59025H9.4503V2.65854C9.4503 3.14719 9.84678 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83665C3.67467 12.4097 3.54171 12.2767 3.54171 12.1146V7.38537C3.54171 7.2233 3.40874 7.09025 3.24676 7.09025C3.08478 7.09025 2.95182 7.2233 2.95182 7.38537V12.1146C2.95182 12.6033 3.3483 13 3.83665 13H12.1072C12.5956 13 12.9921 12.6033 12.9921 12.1146V3.24879C12.9921 3.17138 12.9606 3.09639 12.905 3.04075L12.9075 3.04317Z" fill="#666666"/> <path d="M10.9273 7.68289H5.02112C4.85914 7.68289 4.72617 7.81594 4.72617 7.97802C4.72617 8.1401 4.85914 8.27314 5.02112 8.27314H10.9273C11.0893 8.27314 11.2222 8.1401 11.2222 7.97802C11.2222 7.81594 11.0893 7.68289 10.9273 7.68289Z" fill="#666666"/> <path d="M10.9273 9.16099H5.02112C4.85914 9.16099 4.72617 9.29404 4.72617 9.45612C4.72617 9.61819 4.85914 9.75124 5.02112 9.75124H10.9273C11.0893 9.75124 11.2222 9.61819 11.2222 9.45612C11.2222 9.29404 11.0893 9.16099 10.9273 9.16099Z" fill="#666666"/> <path d="M10.9273 10.639H5.02112C4.85914 10.639 4.72617 10.772 4.72617 10.9341C4.72617 11.0962 4.85914 11.2292 5.02112 11.2292H10.9273C11.0893 11.2292 11.2222 11.0962 11.2222 10.9341C11.2222 10.772 11.0893 10.639 10.9273 10.639Z" fill="#666666"/> <g> <path d="M2.19791 3.65516C2.14472 3.60194 2.08428 3.56323 2.00934 3.5342C1.93681 3.50517 1.85461 3.49308 1.76033 3.49308H1.52582V4.78002H1.76033C1.85461 4.78002 1.93681 4.7655 2.00934 4.73647C2.08187 4.70745 2.14472 4.66632 2.19549 4.61068C2.24868 4.55746 2.28736 4.48973 2.31395 4.41232C2.34055 4.33491 2.35264 4.24782 2.35264 4.15106V4.093C2.35264 3.99866 2.34055 3.914 2.31395 3.84142C2.28736 3.76885 2.24868 3.70596 2.19549 3.65274L2.19791 3.65516Z" fill="#666666"/> <path d="M4.49729 3.62855C4.45136 3.57291 4.39575 3.52937 4.33048 3.50034C4.2652 3.47131 4.19267 3.45438 4.11531 3.45438H4.08146C4.0041 3.45438 3.93157 3.46889 3.86872 3.50034C3.80344 3.52937 3.75026 3.57291 3.70432 3.62855C3.65839 3.68419 3.62212 3.75434 3.59553 3.83417C3.56894 3.91642 3.55685 4.00593 3.55685 4.10753V4.168C3.55685 4.26718 3.56894 4.35911 3.59553 4.44135C3.61971 4.5236 3.65597 4.59134 3.70432 4.64697C3.75026 4.70261 3.80586 4.74616 3.87113 4.7776C3.93641 4.80905 4.00652 4.82357 4.08388 4.82357H4.11773C4.19509 4.82357 4.26762 4.80905 4.33289 4.7776C4.39817 4.74616 4.45377 4.70261 4.49971 4.64697C4.54564 4.59134 4.58191 4.52118 4.6085 4.44135C4.63509 4.35911 4.6496 4.2696 4.6496 4.168V4.10753C4.6496 4.00835 4.63509 3.91642 4.6085 3.83417C4.58191 3.75192 4.54564 3.68419 4.49971 3.62855H4.49729Z" fill="#666666"/> <path d="M7.38332 1.77305H0.884838C0.396485 1.77305 0 2.16978 0 2.65842V5.61451C0 6.10316 0.396485 6.49988 0.884838 6.49988H7.38332C7.87167 6.49988 8.26816 6.10316 8.26816 5.61451V2.65842C8.26816 2.16978 7.87167 1.77305 7.38332 1.77305ZM2.84067 4.15582C2.84067 4.31306 2.81407 4.45336 2.76331 4.57915C2.71012 4.70494 2.63759 4.8138 2.54572 4.90573C2.45144 4.99765 2.33781 5.0678 2.20484 5.11618C2.06946 5.16456 1.92198 5.18875 1.75759 5.18875H1.0589V3.08176H1.75759C1.92198 3.08176 2.07188 3.10595 2.20484 3.15433C2.34023 3.20271 2.45385 3.27044 2.54572 3.35995C2.64001 3.44945 2.71254 3.55347 2.76331 3.67926C2.81649 3.80264 2.84067 3.94294 2.84067 4.09534V4.15582ZM5.13013 4.16791C5.13013 4.32757 5.10595 4.4703 5.0576 4.60334C5.00925 4.73397 4.93914 4.84767 4.84969 4.93959C4.76024 5.03393 4.65386 5.10409 4.53056 5.15731C4.40727 5.20811 4.26946 5.23472 4.11957 5.23472H4.08331C3.93342 5.23472 3.79562 5.20811 3.67232 5.15731C3.54902 5.10409 3.44023 5.03151 3.3532 4.93959C3.26375 4.84525 3.19364 4.73397 3.14528 4.60334C3.09452 4.47272 3.07034 4.32757 3.07034 4.17033V4.10986C3.07034 3.9502 3.09452 3.80506 3.14287 3.67443C3.19122 3.5438 3.26133 3.43252 3.35078 3.33818C3.44023 3.24383 3.5466 3.17368 3.6699 3.12046C3.7932 3.06966 3.931 3.04305 4.08331 3.04305H4.12199C4.27188 3.04305 4.40968 3.06966 4.53298 3.12046C4.65628 3.17126 4.76265 3.24383 4.8521 3.33818C4.94155 3.43252 5.01166 3.5438 5.06002 3.67443C5.10837 3.80506 5.13254 3.9502 5.13254 4.10986V4.17033L5.13013 4.16791ZM7.05695 4.97104C6.99892 5.02668 6.93365 5.07506 6.86354 5.11135C6.79343 5.14763 6.71848 5.17666 6.6387 5.19601C6.55892 5.21537 6.47431 5.22504 6.38969 5.22504H6.36793C6.22046 5.22504 6.08266 5.19843 5.95694 5.14763C5.83123 5.09441 5.72485 5.02184 5.63298 4.92992C5.54353 4.83557 5.47342 4.7243 5.42507 4.59609C5.37672 4.46788 5.35255 4.32273 5.35255 4.16307V4.10986C5.35255 3.95262 5.37672 3.80989 5.42749 3.67926C5.47826 3.54864 5.54837 3.43736 5.6354 3.34544C5.72485 3.25351 5.83123 3.18094 5.95452 3.12772C6.07782 3.0745 6.21321 3.04789 6.3631 3.04789H6.38002C6.46705 3.04789 6.54925 3.05757 6.62903 3.07692C6.70881 3.09627 6.78376 3.1253 6.85628 3.16643C6.9264 3.20755 6.99167 3.25351 7.04969 3.30915C7.10771 3.36479 7.1609 3.42768 7.20684 3.50025L6.8587 3.75909C6.80552 3.66475 6.74266 3.59218 6.6653 3.54138C6.58793 3.49058 6.49848 3.46397 6.39211 3.46397H6.36793C6.29057 3.46397 6.21804 3.47848 6.15518 3.50993C6.08991 3.53896 6.03431 3.5825 5.98837 3.64056C5.94244 3.69862 5.90617 3.76635 5.87958 3.84618C5.8554 3.92601 5.8409 4.01309 5.8409 4.11228V4.17033C5.8409 4.26951 5.85299 4.3566 5.87716 4.43643C5.90134 4.51626 5.9376 4.58399 5.98354 4.63963C6.02947 4.69527 6.08749 4.73881 6.15277 4.76784C6.21804 4.79687 6.29057 4.8138 6.36551 4.8138H6.40178C6.45497 4.8138 6.5009 4.80654 6.54683 4.79445C6.59035 4.78235 6.63145 4.763 6.67255 4.73639C6.71123 4.70978 6.74749 4.67833 6.78134 4.64205C6.81519 4.60576 6.8442 4.56706 6.86837 4.52351L7.20925 4.78235C7.16574 4.8525 7.11497 4.9154 7.05695 4.97104Z" fill="#666666"/> </g> </g>',
  GENERIC:
    '<path d="M9.74512 0C9.82242 0 9.89753 0.0313627 9.95312 0.0869141L12.9072 3.04297L12.9424 3.08594C12.9746 3.1341 12.9922 3.19102 12.9922 3.24902V12.1143C12.9922 12.6029 12.5957 12.9999 12.1074 13H3.83691C3.34856 13 2.95215 12.6029 2.95215 12.1143V7.38574C2.95215 7.22366 3.08509 7.08984 3.24707 7.08984C3.40892 7.09 3.54199 7.22376 3.54199 7.38574V12.1143C3.54199 12.2763 3.67493 12.4102 3.83691 12.4102H12.1074C12.2694 12.4101 12.4023 12.2763 12.4023 12.1143V3.54395H10.335C9.84672 3.54381 9.4502 3.14677 9.4502 2.6582V0.589844H3.83887C3.67699 0.589967 3.54395 0.723739 3.54395 0.885742C3.54375 1.04766 3.41088 1.18066 3.24902 1.18066C3.08716 1.1808 2.95417 1.37376 2.9541 0.885742C2.9541 0.397165 3.35061 0.000121913 3.83887 0H9.74512ZM10.9277 10.6387C11.0895 10.6389 11.2227 10.7726 11.2227 10.9346C11.2224 11.0963 11.0894 11.2293 10.9277 11.2295H5.02148C4.85964 11.2295 4.72678 11.0965 4.72656 10.9346C4.72656 10.7725 4.8595 10.6387 5.02148 10.6387H10.9277ZM10.9277 9.16113C11.0895 9.16134 11.2226 9.29417 11.2227 9.45605C11.2227 9.61801 11.0895 9.75077 10.9277 9.75098H5.02148C4.8595 9.75098 4.72656 9.61813 4.72656 9.45605C4.72665 9.29405 4.85956 9.16113 5.02148 9.16113H10.9277ZM10.9277 7.68262C11.0895 7.68282 11.2227 7.81656 11.2227 7.97852C11.2224 8.1403 11.0894 8.27324 10.9277 8.27344H5.02148C4.85963 8.27344 4.72677 8.14042 4.72656 7.97852C4.72656 7.81644 4.8595 7.68262 5.02148 7.68262H10.9277ZM7.38379 1.77344C7.87187 1.77366 8.26841 2.16981 8.26855 2.6582V5.61426C8.26855 6.10277 7.87196 6.49977 7.38379 6.5H0.884766C0.396446 6.49996 0 6.10288 0 5.61426V2.6582C0.000143572 2.1697 0.396535 1.77348 0.884766 1.77344H7.38379Z" fill="#666666"/>',
  GIF: '<g> <path d="M12.9074 3.04317L9.95315 0.0870861C9.89755 0.0314479 9.82261 0 9.74524 0H3.83907C3.35072 0 2.95423 0.396725 2.95423 0.885374C2.95423 1.37402 3.0872 1.1805 3.24917 1.1805C3.41115 1.1805 3.54412 1.04745 3.54412 0.885374C3.54412 0.723297 3.67709 0.590249 3.83907 0.590249H9.45029V2.65854C9.45029 3.14719 9.84678 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83665C3.67467 12.4097 3.5417 12.2767 3.5417 12.1146V7.38537C3.5417 7.2233 3.40874 7.09025 3.24676 7.09025C3.08478 7.09025 2.95182 7.2233 2.95182 7.38537V12.1146C2.95182 12.6033 3.3483 13 3.83665 13H12.1072C12.5956 13 12.9921 12.6033 12.9921 12.1146V3.24879C12.9921 3.17138 12.9606 3.09639 12.905 3.04075L12.9074 3.04317Z" fill="#666666"/> <path d="M10.9273 7.68533H5.0211C4.85912 7.68533 4.72616 7.81838 4.72616 7.98046C4.72616 8.14253 4.85912 8.27558 5.0211 8.27558H10.9273C11.0893 8.27558 11.2222 8.14253 11.2222 7.98046C11.2222 7.81838 11.0893 7.68533 10.9273 7.68533Z" fill="#666666"/> <path d="M10.9273 9.16343H5.0211C4.85912 9.16343 4.72616 9.29647 4.72616 9.45855C4.72616 9.62063 4.85912 9.75367 5.0211 9.75367H10.9273C11.0893 9.75367 11.2222 9.62063 11.2222 9.45855C11.2222 9.29647 11.0893 9.16343 10.9273 9.16343Z" fill="#666666"/> <path d="M10.9273 10.6415H5.0211C4.85912 10.6415 4.72616 10.7746 4.72616 10.9366C4.72616 11.0987 4.85912 11.2318 5.0211 11.2318H10.9273C11.0893 11.2318 11.2222 11.0987 11.2222 10.9366C11.2222 10.7746 11.0893 10.6415 10.9273 10.6415Z" fill="#666666"/> <path d="M7.38332 1.77559H0.88484C0.396487 1.77559 0 2.17231 0 2.66096V5.61704C0 6.10569 0.396487 6.50242 0.88484 6.50242H7.38332C7.87167 6.50242 8.26816 6.10569 8.26816 5.61704V2.66096C8.26816 2.17231 7.87167 1.77559 7.38332 1.77559ZM3.8077 5.27596H3.44749C3.43298 5.25177 3.41847 5.21548 3.4088 5.1671C3.39913 5.11872 3.39188 5.07034 3.38946 5.0268C3.36045 5.06792 3.32661 5.10662 3.28309 5.14049C3.24199 5.17436 3.19122 5.2058 3.13803 5.22999C3.08243 5.25419 3.0244 5.27596 2.95913 5.29047C2.89627 5.30499 2.831 5.31224 2.76814 5.31224H2.72704C2.57232 5.31224 2.43452 5.28563 2.31122 5.22999C2.18792 5.17678 2.08155 5.09937 1.99451 4.99777C1.90748 4.89617 1.83979 4.77763 1.79144 4.63733C1.74308 4.49702 1.71891 4.3422 1.71891 4.17045V4.11239C1.71891 3.94064 1.7455 3.78582 1.8011 3.64551C1.85429 3.50521 1.92924 3.38426 2.02594 3.28266C2.12265 3.18106 2.23627 3.10365 2.37166 3.04801C2.50463 2.99237 2.65451 2.96334 2.81649 2.96334H2.85518C2.94704 2.96334 3.03891 2.97544 3.12353 2.99721C3.21056 3.01898 3.29276 3.05285 3.37012 3.09639C3.44748 3.13993 3.52001 3.19315 3.58529 3.25605C3.65056 3.31894 3.70858 3.39151 3.75935 3.47376L3.36045 3.72776C3.30243 3.61649 3.2299 3.53666 3.14529 3.48344C3.06067 3.43022 2.96638 3.40361 2.86001 3.40361H2.82375C2.73671 3.40361 2.65935 3.42054 2.58682 3.45441C2.51429 3.48828 2.45386 3.53666 2.40067 3.59955C2.3499 3.66245 2.3088 3.73744 2.28462 3.82452C2.25803 3.91161 2.24594 4.00837 2.24594 4.11239V4.17771C2.24594 4.28415 2.26045 4.38091 2.28704 4.46557C2.31364 4.55266 2.35231 4.62523 2.40308 4.68571C2.45385 4.74618 2.51671 4.79215 2.58924 4.82601C2.66177 4.85746 2.74397 4.87439 2.83583 4.87439H2.8721C2.93979 4.87439 3.00023 4.86472 3.05825 4.84295C3.11627 4.82359 3.16462 4.79457 3.20814 4.7607C3.24924 4.72683 3.28309 4.68571 3.30726 4.64216C3.33144 4.59862 3.34353 4.55266 3.34353 4.50428V4.45832H2.87693V4.04708H3.80528V5.27838L3.8077 5.27596ZM4.73848 5.27596H4.2332V3.00205H4.73848V5.27596ZM6.54925 3.44473H5.72485V3.98418H6.48398V4.40026H5.72485V5.27596H5.21957V3.00205H6.54925V3.44473Z" fill="#666666"/> </g>',
  JPG: '<g> <path d="M12.9075 3.04317L9.95316 0.0870861C9.89755 0.0314479 9.82261 0 9.74524 0H3.83907C3.35072 0 2.95423 0.396725 2.95423 0.885374C2.95423 1.37402 3.0872 1.1805 3.24918 1.1805C3.41116 1.1805 3.54412 1.04745 3.54412 0.885374C3.54412 0.723297 3.67709 0.590249 3.83907 0.590249H9.4503V2.65854C9.4503 3.14719 9.84678 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83665C3.67467 12.4097 3.54171 12.2767 3.54171 12.1146V7.38537C3.54171 7.2233 3.40874 7.09025 3.24676 7.09025C3.08478 7.09025 2.95182 7.2233 2.95182 7.38537V12.1146C2.95182 12.6033 3.3483 13 3.83665 13H12.1072C12.5956 13 12.9921 12.6033 12.9921 12.1146V3.24879C12.9921 3.17138 12.9606 3.09639 12.905 3.04075L12.9075 3.04317Z" fill="#666666"/> <path d="M10.9273 7.68533H5.02112C4.85914 7.68533 4.72617 7.81838 4.72617 7.98046C4.72617 8.14253 4.85914 8.27558 5.02112 8.27558H10.9273C11.0893 8.27558 11.2222 8.14253 11.2222 7.98046C11.2222 7.81838 11.0893 7.68533 10.9273 7.68533Z" fill="#666666"/> <path d="M10.9273 9.16343H5.02112C4.85914 9.16343 4.72617 9.29647 4.72617 9.45855C4.72617 9.62063 4.85914 9.75367 5.02112 9.75367H10.9273C11.0893 9.75367 11.2222 9.62063 11.2222 9.45855C11.2222 9.29647 11.0893 9.16343 10.9273 9.16343Z" fill="#666666"/> <path d="M10.9273 10.6415H5.02112C4.85914 10.6415 4.72617 10.7746 4.72617 10.9366C4.72617 11.0987 4.85914 11.2318 5.02112 11.2318H10.9273C11.0893 11.2318 11.2222 11.0987 11.2222 10.9366C11.2222 10.7746 11.0893 10.6415 10.9273 10.6415Z" fill="#666666"/> <g> <path d="M3.91174 3.5197C3.88031 3.49067 3.83921 3.47131 3.79327 3.4568C3.74734 3.44229 3.69415 3.43503 3.63855 3.43503H3.36536V4.14865H3.62888C3.6869 4.14865 3.74009 4.14139 3.78844 4.12446C3.83679 4.10753 3.87547 4.08334 3.90932 4.05189C3.94316 4.02044 3.96734 3.98415 3.98668 3.94061C4.0036 3.89707 4.01327 3.84869 4.01327 3.79547V3.76402C4.01327 3.7108 4.0036 3.66242 3.98668 3.62372C3.96976 3.58259 3.94558 3.54872 3.91174 3.52212V3.5197Z" fill="#666666"/> <path d="M7.38332 1.77559H0.884838C0.396485 1.77559 0 2.17231 0 2.66096V5.61704C0 6.10569 0.396485 6.50242 0.884838 6.50242H7.38332C7.87167 6.50242 8.26816 6.10569 8.26816 5.61704V2.66096C8.26816 2.17231 7.87167 1.77559 7.38332 1.77559ZM2.41517 4.647C2.41517 4.75828 2.40067 4.85504 2.37407 4.93729C2.34506 5.01954 2.30396 5.08969 2.24836 5.14775C2.19275 5.20339 2.12264 5.24693 2.04286 5.27354C1.96067 5.30257 1.8688 5.31466 1.76484 5.31466C1.66088 5.31466 1.65363 5.30982 1.60044 5.30257C1.54726 5.29289 1.49407 5.2808 1.44572 5.26386V4.78973C1.47473 4.80908 1.50616 4.82601 1.54242 4.83811C1.57869 4.8502 1.61737 4.85746 1.65847 4.85746C1.7455 4.85746 1.80836 4.83327 1.84946 4.78247C1.89056 4.73167 1.91231 4.66394 1.91231 4.57443V2.99963H2.41759V4.647H2.41517ZM4.51364 3.79066C4.51364 3.90677 4.4943 4.01321 4.45562 4.10755C4.41694 4.2019 4.36133 4.28173 4.28639 4.34704C4.21386 4.41236 4.12441 4.46315 4.02287 4.49702C3.92133 4.53331 3.8077 4.55024 3.68441 4.55024H3.37496V5.27354H2.86968V2.99963H3.68441C3.81012 2.99963 3.92375 3.01656 4.02529 3.05043C4.12683 3.08429 4.21386 3.13509 4.28639 3.20041C4.35891 3.26572 4.41452 3.34555 4.4532 3.4399C4.49188 3.53182 4.51122 3.63584 4.51122 3.75195V3.78824L4.51364 3.79066ZM6.82969 5.27354H6.46947C6.45496 5.24935 6.44046 5.21306 6.43079 5.16468C6.42112 5.1163 6.41387 5.06792 6.41145 5.02438C6.38244 5.0655 6.34859 5.1042 6.30507 5.13807C6.26398 5.17194 6.21321 5.20339 6.16002 5.22758C6.10441 5.25177 6.04639 5.27354 5.98112 5.28805C5.91826 5.30257 5.85299 5.30982 5.79013 5.30982H5.74903C5.5943 5.30982 5.4565 5.28321 5.3332 5.22758C5.20991 5.17436 5.10353 5.09695 5.0165 4.99535C4.92947 4.89375 4.86177 4.77521 4.81342 4.63491C4.76507 4.4946 4.74089 4.33978 4.74089 4.16803V4.10997C4.74089 3.93822 4.76749 3.7834 4.82309 3.6431C4.87628 3.50279 4.95122 3.38184 5.04793 3.28024C5.14463 3.17864 5.25826 3.10123 5.39364 3.04559C5.52661 2.98995 5.6765 2.96092 5.83848 2.96092H5.87716C5.96903 2.96092 6.0609 2.97302 6.14551 2.99479C6.23255 3.01656 6.31475 3.05043 6.39211 3.09397C6.46947 3.13751 6.542 3.19073 6.60727 3.25363C6.67255 3.31652 6.73057 3.38909 6.78134 3.47134L6.38244 3.72534C6.32442 3.61407 6.25189 3.53424 6.16727 3.48102C6.08266 3.4278 5.98837 3.40119 5.882 3.40119H5.84573C5.7587 3.40119 5.68134 3.41812 5.60881 3.45199C5.53628 3.48586 5.47584 3.53424 5.42265 3.59713C5.37188 3.66003 5.33079 3.73502 5.30661 3.82211C5.28002 3.90919 5.26793 4.00595 5.26793 4.10997V4.17529C5.26793 4.28173 5.28243 4.37849 5.30903 4.46315C5.33562 4.55024 5.3743 4.62281 5.42507 4.68329C5.47584 4.74377 5.5387 4.78973 5.61123 4.82359C5.68375 4.85504 5.76595 4.87198 5.85782 4.87198H5.89408C5.96178 4.87198 6.02222 4.8623 6.08024 4.84053C6.13826 4.82118 6.18661 4.79215 6.23013 4.75828C6.27123 4.72441 6.30507 4.68329 6.32925 4.63975C6.35343 4.5962 6.36551 4.55024 6.36551 4.50186V4.4559H5.89892V4.04466H6.82728V5.27596L6.82969 5.27354Z" fill="#666666"/> </g> </g>',
  MOV: '<g> <path d="M12.9069 3.04317L9.95258 0.0870861C9.89697 0.0314479 9.82202 0 9.74466 0H3.83848C3.35013 0 2.95365 0.396725 2.95365 0.885374C2.95365 1.37402 3.08661 1.1805 3.24859 1.1805C3.41057 1.1805 3.54354 1.04745 3.54354 0.885374C3.54354 0.723297 3.6765 0.590249 3.83848 0.590249H9.44971V2.65854C9.44971 3.14719 9.8462 3.54391 10.3345 3.54391H12.4016V12.1146C12.4016 12.2767 12.2686 12.4097 12.1066 12.4097H3.83607C3.67409 12.4097 3.54112 12.2767 3.54112 12.1146V7.38537C3.54112 7.2233 3.40815 7.09025 3.24617 7.09025C3.08419 7.09025 2.95123 7.2233 2.95123 7.38537V12.1146C2.95123 12.6033 3.34772 13 3.83607 13H12.1066C12.595 13 12.9915 12.6033 12.9915 12.1146V3.24879C12.9915 3.17138 12.96 3.09639 12.9044 3.04075L12.9069 3.04317Z" fill="#666666"/> <path d="M10.9277 7.68533H5.02156C4.85958 7.68533 4.72661 7.81838 4.72661 7.98046C4.72661 8.14253 4.85958 8.27558 5.02156 8.27558H10.9277C11.0897 8.27558 11.2227 8.14253 11.2227 7.98046C11.2227 7.81838 11.0897 7.68533 10.9277 7.68533Z" fill="#666666"/> <path d="M10.9277 9.16343H5.02156C4.85958 9.16343 4.72661 9.29647 4.72661 9.45855C4.72661 9.62063 4.85958 9.75367 5.02156 9.75367H10.9277C11.0897 9.75367 11.2227 9.62063 11.2227 9.45855C11.2227 9.29647 11.0897 9.16343 10.9277 9.16343Z" fill="#666666"/> <path d="M10.9277 10.6415H5.02156C4.85958 10.6415 4.72661 10.7746 4.72661 10.9366C4.72661 11.0987 4.85958 11.2318 5.02156 11.2318H10.9277C11.0897 11.2318 11.2227 11.0987 11.2227 10.9366C11.2227 10.7746 11.0897 10.6415 10.9277 10.6415Z" fill="#666666"/> <g> <path d="M4.79257 3.65516C4.74905 3.60195 4.69586 3.56082 4.633 3.53179C4.57014 3.50276 4.50245 3.48825 4.42993 3.48825H4.39849C4.32355 3.48825 4.25586 3.50276 4.19542 3.53179C4.13498 3.56082 4.08179 3.60195 4.03827 3.65516C3.99476 3.70838 3.96091 3.7737 3.93432 3.85111C3.91014 3.92852 3.89806 4.0156 3.89806 4.10995V4.168C3.89806 4.26235 3.91014 4.34943 3.93432 4.42684C3.9585 4.50425 3.99234 4.56957 4.03827 4.62279C4.08179 4.67601 4.13498 4.71713 4.19784 4.74616C4.25828 4.77519 4.32597 4.7897 4.40091 4.7897H4.43233C4.50728 4.7897 4.57498 4.77519 4.63542 4.74616C4.69828 4.71713 4.74904 4.67601 4.79497 4.62279C4.83849 4.56957 4.87234 4.50425 4.89894 4.42684C4.92553 4.34943 4.93762 4.26235 4.93762 4.168V4.10995C4.93762 4.0156 4.92553 3.92852 4.89894 3.85111C4.87234 3.7737 4.83849 3.70838 4.79497 3.65516H4.79257Z" fill="#666666"/> <path d="M7.38332 1.77565H0.88484C0.396487 1.77565 0 2.17238 0 2.66103V5.61711C0 6.10576 0.396487 6.50249 0.88484 6.50249H7.38332C7.87167 6.50249 8.26816 6.10576 8.26816 5.61711V2.66103C8.26816 2.17238 7.87167 1.77565 7.38332 1.77565ZM3.11869 5.13814H2.68353V3.66977H2.65693L2.24836 4.87204H1.91956L1.51099 3.66977H1.48924V5.13814H1.05407V3.13758H1.68023L2.07429 4.30115H2.09364L2.4877 3.13758H3.11627V5.13814H3.11869ZM5.39607 4.1681C5.39607 4.31808 5.37188 4.45597 5.32595 4.58176C5.28001 4.70755 5.21233 4.81399 5.12771 4.90107C5.0431 4.99058 4.94155 5.05831 4.82309 5.10669C4.70705 5.15507 4.5765 5.17926 4.43386 5.17926H4.40001C4.25738 5.17926 4.12682 5.15507 4.00836 5.10427C3.8899 5.05589 3.78837 4.98574 3.70375 4.89623C3.61914 4.80673 3.55386 4.70029 3.50551 4.57692C3.45715 4.45113 3.43298 4.31566 3.43298 4.1681V4.11004C3.43298 3.95764 3.45715 3.81976 3.50309 3.69638C3.54902 3.57301 3.6143 3.46657 3.69891 3.37707C3.78353 3.28756 3.88507 3.21983 4.00111 3.17145C4.11716 3.12307 4.25013 3.09888 4.39277 3.09888H4.42903C4.57167 3.09888 4.70221 3.12307 4.81825 3.17145C4.9343 3.21983 5.03584 3.28756 5.12287 3.37707C5.20749 3.46657 5.27518 3.57301 5.32112 3.69638C5.36705 3.81976 5.39123 3.95764 5.39123 4.11004V4.1681H5.39607ZM6.60244 5.13814H6.01738L5.40815 3.13758H5.87958L6.2954 4.68578H6.322L6.73541 3.13758H7.20926L6.60002 5.13814H6.60244Z" fill="#666666"/> </g> </g>',
  MP3: '<g> <path d="M12.907 3.04317L9.95276 0.0870861C9.89715 0.0314479 9.82221 0 9.74484 0H3.83866C3.35031 0 2.95383 0.396725 2.95383 0.885374C2.95383 1.37402 3.0868 1.1805 3.24877 1.1805C3.41075 1.1805 3.54372 1.04745 3.54372 0.885374C3.54372 0.723297 3.67668 0.590249 3.83866 0.590249H9.44989V2.65854C9.44989 3.14719 9.84638 3.54391 10.3347 3.54391H12.4018V12.1146C12.4018 12.2767 12.2688 12.4097 12.1068 12.4097H3.83626C3.67428 12.4097 3.5413 12.2767 3.5413 12.1146V7.38537C3.5413 7.2233 3.40833 7.09025 3.24635 7.09025C3.08438 7.09025 2.95141 7.2233 2.95141 7.38537V12.1146C2.95141 12.6033 3.3479 13 3.83626 13H12.1068C12.5952 13 12.9917 12.6033 12.9917 12.1146V3.24879C12.9917 3.17138 12.9602 3.09639 12.9046 3.04075L12.907 3.04317Z" fill="#666666"/> <path d="M10.9279 7.68533H5.02176C4.85978 7.68533 4.72681 7.81838 4.72681 7.98046C4.72681 8.14253 4.85978 8.27558 5.02176 8.27558H10.9279C11.0899 8.27558 11.2229 8.14253 11.2229 7.98046C11.2229 7.81838 11.0899 7.68533 10.9279 7.68533Z" fill="#666666"/> <path d="M10.9279 9.16343H5.02176C4.85978 9.16343 4.72681 9.29647 4.72681 9.45855C4.72681 9.62063 4.85978 9.75367 5.02176 9.75367H10.9279C11.0899 9.75367 11.2229 9.62063 11.2229 9.45855C11.2229 9.29647 11.0899 9.16343 10.9279 9.16343Z" fill="#666666"/> <path d="M10.9279 10.6415H5.02176C4.85978 10.6415 4.72681 10.7746 4.72681 10.9366C4.72681 11.0987 4.85978 11.2318 5.02176 11.2318H10.9279C11.0899 11.2318 11.2229 11.0987 11.2229 10.9366C11.2229 10.7746 11.0899 10.6415 10.9279 10.6415Z" fill="#666666"/> <g> <path d="M4.78975 3.52461C4.75832 3.498 4.71963 3.47622 4.67612 3.46413C4.63018 3.44961 4.58184 3.44478 4.52623 3.44478H4.26271V4.13421H4.51655C4.57216 4.13421 4.62536 4.12695 4.67129 4.11002C4.71722 4.0955 4.7559 4.07131 4.78975 4.03986C4.82118 4.00842 4.84777 3.97455 4.86228 3.93101C4.8792 3.88988 4.88645 3.8415 4.88645 3.7907V3.75925C4.88645 3.70603 4.8792 3.66249 4.86228 3.62379C4.84535 3.58508 4.82118 3.55122 4.78975 3.52461Z" fill="#666666"/> <path d="M7.38332 1.77565H0.88484C0.396487 1.77565 0 2.17238 0 2.66103V5.61711C0 6.10576 0.396487 6.50249 0.88484 6.50249H7.38332C7.87167 6.50249 8.26816 6.10576 8.26816 5.61711V2.66103C8.26816 2.17238 7.87167 1.77565 7.38332 1.77565ZM3.32177 5.21797H2.84551V3.60446H2.81649L2.36924 4.92526H2.00902L1.56177 3.60446H1.53759V5.21797H1.06132V3.02147H1.74791L2.18067 4.29873H2.20243L2.63517 3.02147H3.32419V5.21797H3.32177ZM5.3743 3.78347C5.3743 3.89716 5.35496 3.99877 5.3187 4.08827C5.28002 4.18019 5.22683 4.25518 5.15671 4.31808C5.0866 4.38098 5.00199 4.42936 4.90287 4.46322C4.80375 4.49709 4.69496 4.51402 4.57649 4.51402H4.27913V5.21313H3.79078V3.01663H4.57891C4.69979 3.01663 4.811 3.03356 4.90771 3.06743C5.00683 3.1013 5.08902 3.14968 5.15913 3.21257C5.22925 3.27547 5.28244 3.35288 5.32112 3.44238C5.3598 3.53189 5.37672 3.63349 5.37672 3.74476V3.77863L5.3743 3.78347ZM7.14398 4.80673C7.10046 4.90349 7.04002 4.98574 6.96266 5.05105C6.8853 5.11879 6.79584 5.16959 6.6943 5.20345C6.59277 5.23732 6.48398 5.25425 6.37035 5.25425C6.25672 5.25425 6.18661 5.24216 6.09958 5.21797C6.01254 5.19378 5.93276 5.15749 5.86024 5.10911C5.78771 5.06073 5.72485 5.00025 5.66925 4.9301C5.61364 4.85995 5.57254 4.7777 5.54595 4.68578L5.9642 4.57692C6.00046 4.65675 6.05123 4.71964 6.1165 4.76319C6.18178 4.80915 6.26639 4.83092 6.36793 4.83092C6.46947 4.83092 6.47189 4.82366 6.51783 4.80673C6.56376 4.79222 6.60244 4.76802 6.63386 4.73658C6.66529 4.70513 6.69189 4.66642 6.70881 4.62046C6.72574 4.5745 6.73541 4.5237 6.73541 4.46564C6.73541 4.36404 6.70639 4.28179 6.64595 4.2189C6.58551 4.156 6.50332 4.12698 6.39695 4.12698C6.29057 4.12698 6.28332 4.13423 6.23013 4.15117C6.17695 4.16568 6.13101 4.18745 6.09233 4.21164L5.94485 3.95522L6.50574 3.43754H5.65232V3.01905H7.07629V3.36013L6.57343 3.80282C6.57343 3.80282 6.57585 3.80524 6.58793 3.80524C6.68222 3.81008 6.76683 3.82943 6.84178 3.86088C6.91673 3.89475 6.982 3.94071 7.03519 3.99877C7.08837 4.05682 7.13189 4.12697 7.16331 4.2068C7.19474 4.28663 7.20926 4.37614 7.20926 4.47532C7.20926 4.5745 7.1875 4.70513 7.14398 4.80189V4.80673Z" fill="#666666"/> </g> </g>',
  MP4: '<g> <path d="M12.907 3.04317L9.95276 0.0870854C9.89715 0.0314471 9.82221 0 9.74484 0H3.83866C3.35031 0 2.95383 0.396724 2.95383 0.885373C2.95383 1.37402 3.0868 1.1805 3.24877 1.1805C3.41075 1.1805 3.54372 1.04745 3.54372 0.885373C3.54372 0.723297 3.67668 0.59025 3.83866 0.59025H9.44989V2.65854C9.44989 3.14719 9.84638 3.54391 10.3347 3.54391H12.4018V12.1146C12.4018 12.2767 12.2688 12.4097 12.1068 12.4097H3.83626C3.67428 12.4097 3.5413 12.2767 3.5413 12.1146V7.38537C3.5413 7.2233 3.40833 7.09025 3.24635 7.09025C3.08438 7.09025 2.95141 7.2233 2.95141 7.38537V12.1146C2.95141 12.6033 3.3479 13 3.83626 13H12.1068C12.5952 13 12.9917 12.6033 12.9917 12.1146V3.24879C12.9917 3.17138 12.9602 3.09639 12.9046 3.04075L12.907 3.04317Z" fill="#666666"/> <path d="M10.9279 7.68289H5.02176C4.85978 7.68289 4.72681 7.81594 4.72681 7.97802C4.72681 8.1401 4.85978 8.27314 5.02176 8.27314H10.9279C11.0899 8.27314 11.2229 8.1401 11.2229 7.97802C11.2229 7.81594 11.0899 7.68289 10.9279 7.68289Z" fill="#666666"/> <path d="M10.9279 9.16099H5.02176C4.85978 9.16099 4.72681 9.29404 4.72681 9.45612C4.72681 9.61819 4.85978 9.75124 5.02176 9.75124H10.9279C11.0899 9.75124 11.2229 9.61819 11.2229 9.45612C11.2229 9.29404 11.0899 9.16099 10.9279 9.16099Z" fill="#666666"/> <path d="M10.9279 10.639H5.02176C4.85978 10.639 4.72681 10.772 4.72681 10.9341C4.72681 11.0962 4.85978 11.2292 5.02176 11.2292H10.9279C11.0899 11.2292 11.2229 11.0962 11.2229 10.9341C11.2229 10.772 11.0899 10.639 10.9279 10.639Z" fill="#666666"/> <g> <path d="M5.94031 4.43159V4.46788H6.51811V3.49542H6.48184L5.94031 4.43159Z" fill="#666666"/> <path d="M7.38332 1.773H0.88484C0.396487 1.773 0 2.16972 0 2.65837V5.61445C0 6.1031 0.396487 6.49983 0.88484 6.49983H7.38332C7.87167 6.49983 8.26816 6.1031 8.26816 5.61445V2.65837C8.26816 2.16972 7.87167 1.773 7.38332 1.773ZM3.30968 5.22982H2.83583V3.62599H2.80682L2.35957 4.93954H2.00176L1.55451 3.62599H1.53033V5.22982H1.05649V3.04542H1.74066L2.17099 4.31542H2.19276L2.62309 3.04542H3.30968V5.22982ZM5.35254 3.80258C5.35254 3.91386 5.33321 4.01546 5.29694 4.10738C5.26068 4.19689 5.20507 4.2743 5.13496 4.33719C5.06485 4.40009 4.98023 4.44847 4.88111 4.48234C4.78441 4.5162 4.67562 4.53314 4.55716 4.53314H4.2598V5.22982H3.77386V3.04542H4.55716C4.67804 3.04542 4.78683 3.06235 4.88595 3.09622C4.98266 3.13008 5.06727 3.17847 5.13738 3.24136C5.20749 3.30426 5.26068 3.38167 5.29694 3.47117C5.33321 3.56068 5.35254 3.65986 5.35254 3.77113V3.805V3.80258ZM7.21167 4.85245H6.95782V5.22982H6.51783V4.85245H5.4976V4.50895L6.33893 3.04542H6.95782V4.47024H7.21167V4.85487V4.85245Z" fill="#666666"/> <path d="M4.77064 3.54376C4.73921 3.51716 4.70054 3.49538 4.65702 3.48329C4.61109 3.46877 4.56273 3.46393 4.50955 3.46393H4.24845V4.15095H4.5023C4.5579 4.15095 4.60867 4.14369 4.6546 4.12676C4.70054 4.11224 4.73921 4.08805 4.77064 4.05902C4.80207 4.03 4.82625 3.99371 4.84317 3.95017C4.86009 3.90904 4.86735 3.86066 4.86735 3.80986V3.77841C4.86735 3.72761 4.86009 3.68165 4.84317 3.64295C4.82625 3.60424 4.80207 3.57279 4.77064 3.54376Z" fill="#666666"/> </g> </g>',
  PDF: '<g> <path d="M12.9083 3.04317L9.95398 0.0870861C9.89837 0.0314479 9.82342 0 9.74606 0H3.83988C3.35153 0 2.95505 0.396725 2.95505 0.885374C2.95505 1.37402 3.08801 1.1805 3.24999 1.1805C3.41197 1.1805 3.54494 1.04745 3.54494 0.885374C3.54494 0.723297 3.6779 0.590249 3.83988 0.590249H9.45111V2.65854C9.45111 3.14719 9.8476 3.54391 10.336 3.54391H12.403V12.1146C12.403 12.2767 12.27 12.4097 12.108 12.4097H3.83747C3.6755 12.4097 3.54252 12.2767 3.54252 12.1146V7.38537C3.54252 7.2233 3.40955 7.09025 3.24757 7.09025C3.08559 7.09025 2.95263 7.2233 2.95263 7.38537V12.1146C2.95263 12.6033 3.34912 13 3.83747 13H12.108C12.5964 13 12.9929 12.6033 12.9929 12.1146V3.24879C12.9929 3.17138 12.9614 3.09639 12.9058 3.04075L12.9083 3.04317Z" fill="#666666"/> <path d="M10.9281 7.68533H5.02195C4.85997 7.68533 4.727 7.81838 4.727 7.98046C4.727 8.14253 4.85997 8.27558 5.02195 8.27558H10.9281C11.0901 8.27558 11.2231 8.14253 11.2231 7.98046C11.2231 7.81838 11.0901 7.68533 10.9281 7.68533Z" fill="#666666"/> <path d="M10.9281 9.16343H5.02195C4.85997 9.16343 4.727 9.29647 4.727 9.45855C4.727 9.62063 4.85997 9.75367 5.02195 9.75367H10.9281C11.0901 9.75367 11.2231 9.62063 11.2231 9.45855C11.2231 9.29647 11.0901 9.16343 10.9281 9.16343Z" fill="#666666"/> <path d="M10.9281 10.6415H5.02195C4.85997 10.6415 4.727 10.7746 4.727 10.9366C4.727 11.0987 4.85997 11.2318 5.02195 11.2318H10.9281C11.0901 11.2318 11.2231 11.0987 11.2231 10.9366C11.2231 10.7746 11.0901 10.6415 10.9281 10.6415Z" fill="#666666"/> <g> <path d="M4.55306 3.61893C4.49745 3.56329 4.42976 3.51975 4.34998 3.4883C4.2702 3.45685 4.18075 3.44234 4.08163 3.44234H3.82778V4.8333H4.08163C4.18316 4.8333 4.27262 4.81878 4.34998 4.78733C4.42734 4.75589 4.49504 4.70992 4.55065 4.65187C4.60625 4.59381 4.64976 4.52124 4.67636 4.43657C4.70537 4.3519 4.71746 4.25756 4.71746 4.15354V4.09065C4.71746 3.98905 4.70295 3.89954 4.67636 3.81971C4.64734 3.73988 4.60625 3.67215 4.55065 3.61651L4.55306 3.61893Z" fill="#666666"/> <path d="M2.37268 3.52213C2.34125 3.4931 2.30015 3.47375 2.25422 3.45924C2.20828 3.44472 2.15509 3.43747 2.09948 3.43747H1.8263V4.15109H2.08981C2.14784 4.15109 2.20102 4.14383 2.24938 4.1269C2.29773 4.10996 2.33641 4.08577 2.37026 4.05432C2.4041 4.02288 2.42828 3.98659 2.44762 3.94305C2.46455 3.8995 2.47421 3.85112 2.47421 3.7979V3.76646C2.47421 3.71324 2.46455 3.66486 2.44762 3.62615C2.4307 3.58503 2.40652 3.55116 2.37268 3.52455V3.52213Z" fill="#666666"/> <path d="M7.38332 1.77565H0.88484C0.396487 1.77565 0 2.17238 0 2.66103V5.61711C0 6.10576 0.396487 6.50249 0.88484 6.50249H7.38332C7.87167 6.50249 8.26816 6.10576 8.26816 5.61711V2.66103C8.26816 2.17238 7.87167 1.77565 7.38332 1.77565ZM2.97364 3.79073C2.97364 3.90684 2.9543 4.01328 2.91562 4.10762C2.87693 4.20197 2.82133 4.28179 2.74638 4.34711C2.67386 4.41242 2.58441 4.46322 2.48287 4.49709C2.38133 4.53338 2.2677 4.55031 2.14441 4.55031H1.83495V5.27361H1.32967V2.9997H2.14441C2.27012 2.9997 2.38374 3.01663 2.48528 3.0505C2.58682 3.08436 2.67386 3.13516 2.74638 3.20048C2.81891 3.26579 2.87451 3.34562 2.9132 3.43996C2.95188 3.53189 2.97122 3.63591 2.97122 3.75202V3.78831L2.97364 3.79073ZM5.24617 4.15842C5.24617 4.32776 5.21716 4.48016 5.16155 4.61562C5.10595 4.75109 5.02617 4.86962 4.92704 4.96881C4.82551 5.06799 4.70463 5.14298 4.55958 5.1962C4.41452 5.24942 4.25254 5.27603 4.07606 5.27603H3.32419V3.00211H4.07606C4.25254 3.00211 4.41452 3.02872 4.55958 3.07952C4.70463 3.13032 4.82792 3.20531 4.92704 3.29966C5.02858 3.394 5.10595 3.51012 5.16155 3.64316C5.21716 3.77863 5.24617 3.92619 5.24617 4.09069V4.156V4.15842ZM6.93606 3.4448H6.11166V3.98425H6.8708V4.40033H6.11166V5.27603H5.60639V3.00211H6.93606V3.4448Z" fill="#666666"/> </g> </g>',
  PNG: '<g> <path d="M12.9077 3.04317L9.9534 0.0870861C9.89779 0.0314479 9.82285 0 9.74549 0H3.83931C3.35096 0 2.95447 0.396725 2.95447 0.885374C2.95447 1.37402 3.08744 1.1805 3.24942 1.1805C3.4114 1.1805 3.54437 1.04745 3.54437 0.885374C3.54437 0.723297 3.67734 0.590249 3.83931 0.590249H9.45054V2.65854C9.45054 3.14719 9.84702 3.54391 10.3354 3.54391H12.4024V12.1146C12.4024 12.2767 12.2695 12.4097 12.1075 12.4097H3.83689C3.67492 12.4097 3.54195 12.2767 3.54195 12.1146V7.38537C3.54195 7.2233 3.40898 7.09025 3.247 7.09025C3.08503 7.09025 2.95206 7.2233 2.95206 7.38537V12.1146C2.95206 12.6033 3.34854 13 3.83689 13H12.1075C12.5958 13 12.9923 12.6033 12.9923 12.1146V3.24879C12.9923 3.17138 12.9609 3.09639 12.9053 3.04075L12.9077 3.04317Z" fill="#666666"/> <path d="M10.9275 7.68533H5.02135C4.85937 7.68533 4.7264 7.81838 4.7264 7.98046C4.7264 8.14253 4.85937 8.27558 5.02135 8.27558H10.9275C11.0895 8.27558 11.2225 8.14253 11.2225 7.98046C11.2225 7.81838 11.0895 7.68533 10.9275 7.68533Z" fill="#666666"/> <path d="M10.9275 9.16343H5.02135C4.85937 9.16343 4.7264 9.29647 4.7264 9.45855C4.7264 9.62063 4.85937 9.75367 5.02135 9.75367H10.9275C11.0895 9.75367 11.2225 9.62063 11.2225 9.45855C11.2225 9.29647 11.0895 9.16343 10.9275 9.16343Z" fill="#666666"/> <path d="M10.9275 10.6415H5.02135C4.85937 10.6415 4.7264 10.7746 4.7264 10.9366C4.7264 11.0987 4.85937 11.2318 5.02135 11.2318H10.9275C11.0895 11.2318 11.2225 11.0987 11.2225 10.9366C11.2225 10.7746 11.0895 10.6415 10.9275 10.6415Z" fill="#666666"/> <g> <path d="M2.07195 3.53909C2.04052 3.51248 2.00184 3.49071 1.9559 3.4762C1.90997 3.46168 1.8592 3.45443 1.80601 3.45443H1.54008V4.15111H1.79634C1.85437 4.15111 1.90513 4.14386 1.95107 4.12692C1.997 4.10999 2.0381 4.08822 2.06953 4.05677C2.10338 4.02532 2.12755 3.98904 2.14447 3.94791C2.1614 3.90679 2.16865 3.85841 2.16865 3.80519V3.77374C2.16865 3.72052 2.15898 3.67456 2.14447 3.63586C2.12755 3.59715 2.10338 3.56328 2.07195 3.53667V3.53909Z" fill="#666666"/> <path d="M7.38332 1.77565H0.88484C0.396487 1.77565 0 2.17238 0 2.66103V5.61711C0 6.10576 0.396487 6.50249 0.88484 6.50249H7.38332C7.87167 6.50249 8.26816 6.10576 8.26816 5.61711V2.66103C8.26816 2.17238 7.87167 1.77565 7.38332 1.77565ZM2.65935 3.80282C2.65935 3.91652 2.64001 4.02054 2.60133 4.11246C2.56265 4.20438 2.50946 4.28179 2.43693 4.34469C2.3644 4.40759 2.27979 4.45597 2.18067 4.49225C2.08154 4.52612 1.97276 4.54547 1.85188 4.54547H1.55209V5.25184H1.05891V3.03598H1.85429C1.97759 3.03598 2.08638 3.05291 2.1855 3.08678C2.28462 3.12065 2.36924 3.16903 2.43935 3.23434C2.50946 3.29966 2.56507 3.37707 2.60133 3.46657C2.64001 3.5585 2.65935 3.65768 2.65935 3.77137V3.80524V3.80282ZM4.82793 5.24942H4.33957L3.49342 3.67461H3.47166V5.24942H2.99781V3.03356H3.54902L4.33474 4.49951H4.35166V3.03356H4.83035V5.24942H4.82793ZM7.21167 5.24942H6.86112C6.84662 5.22523 6.83453 5.19136 6.82244 5.14298C6.81277 5.0946 6.80551 5.04863 6.8031 5.00509C6.7765 5.04622 6.74024 5.0825 6.69914 5.11637C6.65805 5.15024 6.60969 5.17926 6.5565 5.20345C6.50332 5.22764 6.4453 5.247 6.38244 5.26151C6.31958 5.27603 6.25914 5.28328 6.19628 5.28328H6.15519C6.0053 5.28328 5.86991 5.25667 5.74903 5.20345C5.62815 5.15024 5.52661 5.07524 5.43958 4.97606C5.35496 4.87688 5.28727 4.76077 5.24134 4.6253C5.1954 4.48983 5.17122 4.33743 5.17122 4.17052V4.11246C5.17122 3.94555 5.19782 3.79315 5.251 3.65526C5.30419 3.51737 5.37672 3.40126 5.47101 3.30208C5.56529 3.2029 5.6765 3.12791 5.80705 3.07227C5.9376 3.01663 6.08266 2.99002 6.2398 2.99002H6.27848C6.37035 2.99002 6.45739 3.00211 6.542 3.02389C6.62662 3.04566 6.7064 3.07711 6.78376 3.12065C6.85871 3.16177 6.92881 3.21499 6.99167 3.27547C7.05453 3.33594 7.11255 3.40852 7.16332 3.48834L6.77409 3.73509C6.71606 3.62623 6.64838 3.54882 6.56618 3.4956C6.48398 3.4448 6.39211 3.41819 6.28815 3.41819H6.2543C6.16969 3.41819 6.09233 3.43513 6.02222 3.46657C5.95211 3.50044 5.89167 3.5464 5.8409 3.60688C5.79013 3.66735 5.75144 3.73993 5.72727 3.82459C5.70309 3.90926 5.68859 4.0036 5.68859 4.10762V4.17052C5.68859 4.27454 5.70068 4.36888 5.72727 4.45355C5.75386 4.53821 5.79255 4.61079 5.8409 4.66884C5.88925 4.7269 5.95211 4.77286 6.02222 4.80431C6.09475 4.83576 6.17453 4.85269 6.26156 4.85269H6.2954C6.36068 4.85269 6.42112 4.84301 6.47672 4.82366C6.53233 4.80431 6.58068 4.7777 6.62178 4.74383C6.66288 4.70997 6.6943 4.67126 6.71848 4.62772C6.74266 4.58418 6.75233 4.54063 6.75233 4.49225V4.44871H6.2954V4.04715H7.19958V5.247L7.21167 5.24942Z" fill="#666666"/> </g> </g>',
  PPT: '<g> <path d="M12.9078 3.04317L9.95346 0.0870861C9.89786 0.0314479 9.82291 0 9.74555 0H3.83938C3.35102 0 2.95454 0.396725 2.95454 0.885374C2.95454 1.37402 3.08751 1.1805 3.24948 1.1805C3.41146 1.1805 3.54443 1.04745 3.54443 0.885374C3.54443 0.723297 3.6774 0.590249 3.83938 0.590249H9.4506V2.65854C9.4506 3.14719 9.84709 3.54391 10.3354 3.54391H12.4025V12.1146C12.4025 12.2767 12.2695 12.4097 12.1075 12.4097H3.83696C3.67498 12.4097 3.54201 12.2767 3.54201 12.1146V7.38537C3.54201 7.2233 3.40905 7.09025 3.24707 7.09025C3.08509 7.09025 2.95212 7.2233 2.95212 7.38537V12.1146C2.95212 12.6033 3.3486 13 3.83696 13H12.1075C12.5959 13 12.9924 12.6033 12.9924 12.1146V3.24879C12.9924 3.17138 12.9609 3.09639 12.9053 3.04075L12.9078 3.04317Z" fill="#666666"/> <path d="M10.9286 7.68533H5.02243C4.86045 7.68533 4.72749 7.81838 4.72749 7.98046C4.72749 8.14253 4.86045 8.27558 5.02243 8.27558H10.9286C11.0906 8.27558 11.2235 8.14253 11.2235 7.98046C11.2235 7.81838 11.0906 7.68533 10.9286 7.68533Z" fill="#666666"/> <path d="M10.9286 9.16343H5.02243C4.86045 9.16343 4.72749 9.29647 4.72749 9.45855C4.72749 9.62063 4.86045 9.75367 5.02243 9.75367H10.9286C11.0906 9.75367 11.2235 9.62063 11.2235 9.45855C11.2235 9.29647 11.0906 9.16343 10.9286 9.16343Z" fill="#666666"/> <path d="M10.9286 10.6415H5.02243C4.86045 10.6415 4.72749 10.7746 4.72749 10.9366C4.72749 11.0987 4.86045 11.2318 5.02243 11.2318H10.9286C11.0906 11.2318 11.2235 11.0987 11.2235 10.9366C11.2235 10.7746 11.0906 10.6415 10.9286 10.6415Z" fill="#666666"/> <g> <path d="M4.45556 3.52223C4.42413 3.4932 4.38303 3.47385 4.33709 3.45933C4.29116 3.44482 4.23797 3.43756 4.18237 3.43756H3.90918V4.15118H4.1727C4.23072 4.15118 4.28391 4.14393 4.33226 4.12699C4.38061 4.11006 4.41929 4.08587 4.45314 4.05442C4.48698 4.02297 4.51116 3.98669 4.5305 3.94315C4.54743 3.8996 4.5571 3.85122 4.5571 3.798V3.76655C4.5571 3.71334 4.54743 3.66495 4.5305 3.62625C4.51358 3.58513 4.4894 3.55126 4.45556 3.52465V3.52223Z" fill="#666666"/> <path d="M2.46629 3.52223C2.43487 3.4932 2.39377 3.47385 2.34783 3.45933C2.3019 3.44482 2.24871 3.43756 2.19311 3.43756H1.91992V4.15118H2.18344C2.24146 4.15118 2.29465 4.14393 2.343 4.12699C2.39135 4.11006 2.43003 4.08587 2.46388 4.05442C2.49772 4.02297 2.5219 3.98669 2.54124 3.94315C2.55816 3.8996 2.56783 3.85122 2.56783 3.798V3.76655C2.56783 3.71334 2.55816 3.66495 2.54124 3.62625C2.52432 3.58513 2.50014 3.55126 2.46629 3.52465V3.52223Z" fill="#666666"/> <path d="M7.38333 1.77563H0.884847C0.396494 1.77563 1.0058e-05 2.17236 1.0058e-05 2.66101V5.61709C1.0058e-05 6.10574 0.396494 6.50247 0.884847 6.50247H7.38333C7.87168 6.50247 8.26817 6.10574 8.26817 5.61709V2.66101C8.26817 2.17236 7.87168 1.77563 7.38333 1.77563ZM3.07035 3.79071C3.07035 3.90682 3.05101 4.01326 3.01233 4.1076C2.97365 4.20194 2.91804 4.28177 2.8431 4.34709C2.77057 4.4124 2.68112 4.4632 2.57958 4.49707C2.47804 4.53335 2.36441 4.55029 2.24111 4.55029H1.93167V5.27359H1.42639V2.99967H2.24111C2.36683 2.99967 2.48046 3.01661 2.582 3.05047C2.68354 3.08434 2.77057 3.13514 2.8431 3.20046C2.91562 3.26577 2.97123 3.3456 3.00991 3.43994C3.04859 3.53187 3.06793 3.63589 3.06793 3.752V3.78829L3.07035 3.79071ZM5.06003 3.79071C5.06003 3.90682 5.04069 4.01326 5.002 4.1076C4.96332 4.20194 4.90772 4.28177 4.83277 4.34709C4.76025 4.4124 4.67079 4.4632 4.56926 4.49707C4.46772 4.53335 4.35409 4.55029 4.23079 4.55029H3.92134V5.27359H3.41607V2.99967H4.23079C4.35651 2.99967 4.47013 3.01661 4.57167 3.05047C4.67321 3.08434 4.76025 3.13514 4.83277 3.20046C4.9053 3.26577 4.96091 3.3456 4.99959 3.43994C5.03827 3.53187 5.05761 3.63589 5.05761 3.752V3.78829L5.06003 3.79071ZM6.84179 3.44478H6.27366V5.276H5.76354V3.44478H5.19541V3.00209H6.84179V3.44478Z" fill="#666666"/> </g> </g>',
  PSD: '<g> <path d="M12.9074 3.04317L9.95315 0.0870854C9.89754 0.0314471 9.8226 0 9.74523 0H3.83905C3.3507 0 2.95423 0.396724 2.95423 0.885373C2.95423 1.37402 3.08719 1.1805 3.24916 1.1805C3.41114 1.1805 3.54412 1.04745 3.54412 0.885373C3.54412 0.723297 3.67708 0.59025 3.83905 0.59025H9.45028V2.65854C9.45028 3.14719 9.84677 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83665C3.67467 12.4097 3.5417 12.2767 3.5417 12.1146V7.38537C3.5417 7.2233 3.40872 7.09025 3.24674 7.09025C3.08477 7.09025 2.95181 7.2233 2.95181 7.38537V12.1146C2.95181 12.6033 3.34829 13 3.83665 13H12.1072C12.5956 13 12.9921 12.6033 12.9921 12.1146V3.24879C12.9921 3.17138 12.9606 3.09639 12.905 3.04075L12.9074 3.04317Z" fill="#666666"/> <path d="M10.9283 7.68289H5.02215C4.86017 7.68289 4.7272 7.81594 4.7272 7.97802C4.7272 8.1401 4.86017 8.27314 5.02215 8.27314H10.9283C11.0903 8.27314 11.2233 8.1401 11.2233 7.97802C11.2233 7.81594 11.0903 7.68289 10.9283 7.68289Z" fill="#666666"/> <path d="M10.9283 9.16099H5.02215C4.86017 9.16099 4.7272 9.29404 4.7272 9.45612C4.7272 9.61819 4.86017 9.75124 5.02215 9.75124H10.9283C11.0903 9.75124 11.2233 9.61819 11.2233 9.45612C11.2233 9.29404 11.0903 9.16099 10.9283 9.16099Z" fill="#666666"/> <path d="M10.9283 10.639H5.02215C4.86017 10.639 4.7272 10.772 4.7272 10.9341C4.7272 11.0962 4.86017 11.2292 5.02215 11.2292H10.9283C11.0903 11.2292 11.2233 11.0962 11.2233 10.9341C11.2233 10.772 11.0903 10.639 10.9283 10.639Z" fill="#666666"/> <g> <path d="M2.26776 3.52199C2.23633 3.49296 2.19523 3.47361 2.1493 3.4591C2.10336 3.44458 2.05018 3.43732 1.99458 3.43732H1.72139V4.15095H1.98491C2.04293 4.15095 2.09612 4.14369 2.14447 4.12676C2.19282 4.10982 2.2315 4.08563 2.26535 4.05418C2.2992 4.02274 2.32337 3.98645 2.34271 3.94291C2.35963 3.89936 2.3693 3.85098 2.3693 3.79776V3.76632C2.3693 3.7131 2.35963 3.66472 2.34271 3.62601C2.32578 3.58489 2.3016 3.55102 2.26776 3.52441V3.52199Z" fill="#666666"/> <path d="M6.3437 3.61879C6.2881 3.56315 6.22041 3.51961 6.14063 3.48816C6.06085 3.45671 5.97139 3.4422 5.87227 3.4422H5.61842V4.83315H5.87227C5.97381 4.83315 6.06326 4.81864 6.14063 4.78719C6.21799 4.75574 6.28568 4.70978 6.34128 4.65173C6.39689 4.59367 6.44041 4.5211 6.467 4.43643C6.49601 4.35176 6.5081 4.25742 6.5081 4.1534V4.0905C6.5081 3.9889 6.49359 3.8994 6.467 3.81957C6.43799 3.73974 6.39689 3.67201 6.34128 3.61637L6.3437 3.61879Z" fill="#666666"/> <path d="M7.38332 1.773H0.88484C0.396487 1.773 0 2.16972 0 2.65837V5.61445C0 6.1031 0.396487 6.49983 0.88484 6.49983H7.38332C7.87167 6.49983 8.26816 6.1031 8.26816 5.61445V2.65837C8.26816 2.16972 7.87167 1.773 7.38332 1.773ZM2.87209 3.79049C2.87209 3.9066 2.85275 4.01304 2.81407 4.10738C2.77539 4.20173 2.71979 4.28155 2.64484 4.34687C2.57231 4.41218 2.48287 4.46298 2.38133 4.49685C2.27979 4.53314 2.16616 4.55007 2.04286 4.55007H1.73342V5.27337H1.22813V2.99946H2.04286C2.16858 2.99946 2.28221 3.01639 2.38375 3.05026C2.48528 3.08412 2.57231 3.13492 2.64484 3.20024C2.71737 3.26555 2.77297 3.34538 2.81165 3.43972C2.85033 3.53165 2.86968 3.63567 2.86968 3.75178V3.78807L2.87209 3.79049ZM4.73364 4.90083C4.69496 4.98792 4.63935 5.06291 4.56441 5.12339C4.49188 5.18386 4.40002 5.23224 4.29606 5.26369C4.18969 5.29756 4.07122 5.31449 3.94309 5.31449C3.81496 5.31449 3.78353 5.30724 3.70133 5.29272C3.61913 5.27821 3.54176 5.25885 3.4644 5.22982C3.38704 5.20321 3.31452 5.16935 3.24441 5.13306C3.1743 5.09436 3.10903 5.05082 3.051 5.00243L3.32419 4.60087C3.3677 4.64441 3.41605 4.6807 3.46924 4.71215C3.52243 4.7436 3.57803 4.76778 3.63605 4.78956C3.69408 4.81133 3.74968 4.82584 3.8077 4.83552C3.86573 4.8452 3.92133 4.85245 3.97452 4.85245C4.0277 4.85245 4.0688 4.84761 4.10748 4.83794C4.14616 4.82826 4.18001 4.81375 4.20419 4.79681C4.23078 4.77746 4.25012 4.75569 4.26463 4.72908C4.27913 4.70247 4.28638 4.67344 4.28638 4.63715C4.28638 4.58152 4.27188 4.53798 4.24045 4.50653C4.20902 4.47508 4.16309 4.44847 4.10506 4.42428C4.04704 4.40009 3.97452 4.3759 3.8899 4.34929C3.80528 4.32268 3.711 4.29123 3.60463 4.25253C3.53935 4.22592 3.47649 4.19689 3.41847 4.16544C3.35803 4.13399 3.30726 4.09287 3.26375 4.04449C3.22023 3.99611 3.18397 3.93563 3.15738 3.8679C3.13078 3.79774 3.11627 3.71792 3.11627 3.62357C3.11627 3.52923 3.13561 3.43972 3.17429 3.3599C3.21297 3.28007 3.26616 3.20991 3.33385 3.14944C3.40155 3.08896 3.48133 3.043 3.57319 3.01155C3.66506 2.9801 3.7666 2.96317 3.87781 2.96317C4.03737 2.96317 4.18485 2.98736 4.32024 3.03574C4.45562 3.08412 4.58376 3.15427 4.70705 3.2462L4.44353 3.64534C4.35891 3.57035 4.26463 3.51472 4.16309 3.47843C4.05914 3.44214 3.96485 3.42521 3.88023 3.42521C3.79562 3.42521 3.79562 3.43005 3.76177 3.43972C3.72793 3.4494 3.69892 3.46391 3.67716 3.48085C3.6554 3.49778 3.63606 3.51955 3.62639 3.54616C3.6143 3.57277 3.60946 3.6018 3.60946 3.63325C3.60946 3.66469 3.62397 3.7155 3.65056 3.74453C3.67957 3.77355 3.71584 3.80016 3.76419 3.82435C3.81254 3.84854 3.86814 3.8679 3.93583 3.88725C4.00352 3.90418 4.07605 3.92595 4.15342 3.95256C4.23078 3.97675 4.30814 4.00336 4.38309 4.03723C4.45803 4.06868 4.52814 4.1098 4.58858 4.1606C4.64902 4.2114 4.69738 4.27188 4.73606 4.34687C4.77474 4.42186 4.79167 4.51137 4.79167 4.61539C4.79167 4.7194 4.77232 4.81859 4.73364 4.90567V4.90083ZM7.04003 4.15818C7.04003 4.32752 7.01102 4.47992 6.95541 4.61539C6.89981 4.75085 6.82002 4.86939 6.7209 4.96857C6.61936 5.06775 6.49848 5.14274 6.35342 5.19596C6.20837 5.24918 6.04639 5.27579 5.8699 5.27579H5.11804V3.00187H5.8699C6.04639 3.00187 6.20837 3.02849 6.35342 3.07929C6.49848 3.13009 6.62178 3.20508 6.7209 3.29942C6.82244 3.39376 6.89981 3.50988 6.95541 3.64292C7.01102 3.77839 7.04003 3.92595 7.04003 4.09045V4.15577V4.15818Z" fill="#666666"/> </g> </g>',
  RAR: '<g> <path d="M12.9076 3.04317L9.95331 0.0870861C9.89771 0.0314479 9.82276 0 9.7454 0H3.83923C3.35088 0 2.95439 0.396725 2.95439 0.885374C2.95439 1.37402 3.08736 1.1805 3.24934 1.1805C3.41131 1.1805 3.54428 1.04745 3.54428 0.885374C3.54428 0.723297 3.67725 0.590249 3.83923 0.590249H9.45045V2.65854C9.45045 3.14719 9.84694 3.54391 10.3353 3.54391H12.4023V12.1146C12.4023 12.2767 12.2694 12.4097 12.1074 12.4097H3.83681C3.67483 12.4097 3.54186 12.2767 3.54186 12.1146V7.38537C3.54186 7.2233 3.4089 7.09025 3.24692 7.09025C3.08494 7.09025 2.95197 7.2233 2.95197 7.38537V12.1146C2.95197 12.6033 3.34846 13 3.83681 13H12.1074C12.5957 13 12.9922 12.6033 12.9922 12.1146V3.24879C12.9922 3.17138 12.9608 3.09639 12.9052 3.04075L12.9076 3.04317Z" fill="#666666"/> <path d="M10.9274 7.68533H5.02126C4.85928 7.68533 4.72631 7.81838 4.72631 7.98046C4.72631 8.14253 4.85928 8.27558 5.02126 8.27558H10.9274C11.0894 8.27558 11.2224 8.14253 11.2224 7.98046C11.2224 7.81838 11.0894 7.68533 10.9274 7.68533Z" fill="#666666"/> <path d="M10.9274 9.16343H5.02126C4.85928 9.16343 4.72631 9.29647 4.72631 9.45855C4.72631 9.62063 4.85928 9.75367 5.02126 9.75367H10.9274C11.0894 9.75367 11.2224 9.62063 11.2224 9.45855C11.2224 9.29647 11.0894 9.16343 10.9274 9.16343Z" fill="#666666"/> <path d="M10.9274 10.6415H5.02126C4.85928 10.6415 4.72631 10.7746 4.72631 10.9366C4.72631 11.0987 4.85928 11.2318 5.02126 11.2318H10.9274C11.0894 11.2318 11.2224 11.0987 11.2224 10.9366C11.2224 10.7746 11.0894 10.6415 10.9274 10.6415Z" fill="#666666"/> <g> <path d="M4.31987 4.3955L4.05152 3.52948H4.02009L3.74932 4.3955H4.31987Z" fill="#666666"/> <path d="M7.38332 1.77563H0.884837C0.396484 1.77563 0 2.17236 0 2.66101V5.61709C0 6.10574 0.396484 6.50247 0.884837 6.50247H7.38332C7.87167 6.50247 8.26816 6.10574 8.26816 5.61709V2.66101C8.26816 2.17236 7.87167 1.77563 7.38332 1.77563ZM2.35232 5.276L1.91715 4.47288H1.62462V5.276H1.11935V3.00209H1.98484C2.11056 3.00209 2.22176 3.01903 2.3233 3.05047C2.42242 3.08192 2.50704 3.1303 2.57715 3.19078C2.64726 3.25367 2.70045 3.32625 2.73671 3.41575C2.77297 3.50284 2.79232 3.60202 2.79232 3.7133V3.74474C2.79232 3.89231 2.75847 4.02052 2.68836 4.13179C2.61825 4.24307 2.52638 4.3229 2.41034 4.37612L2.94221 5.276H2.35473H2.35232ZM4.57166 5.276L4.42902 4.80187H3.63847L3.49583 5.276H2.95671L3.70858 3.00209H4.3565L5.10837 5.276H4.56683H4.57166ZM6.56376 5.276L6.12859 4.47288H5.83606V5.276H5.33079V3.00209H6.19628C6.322 3.00209 6.43321 3.01903 6.53475 3.05047C6.63387 3.08192 6.71848 3.1303 6.78859 3.19078C6.8587 3.25367 6.91189 3.32625 6.94815 3.41575C6.98442 3.50284 7.00376 3.60202 7.00376 3.7133V3.74474C7.00376 3.89231 6.96991 4.02052 6.8998 4.13179C6.82969 4.24307 6.73782 4.3229 6.62178 4.37612L7.15365 5.276H6.56617H6.56376Z" fill="#666666"/> <path d="M2.18507 3.50529C2.11738 3.45207 2.02309 3.42304 1.8998 3.42304H1.60727V4.09554H1.89496C2.02068 4.09554 2.11738 4.06409 2.18266 4.00361C2.25035 3.94072 2.2842 3.86331 2.2842 3.76413V3.7351C2.2842 3.63592 2.25035 3.55851 2.18266 3.50529H2.18507Z" fill="#666666"/> <path d="M6.39889 3.50529C6.3312 3.45207 6.23692 3.42304 6.11362 3.42304H5.82109V4.09554H6.10878C6.2345 4.09554 6.3312 4.06409 6.39648 4.00361C6.46417 3.94072 6.49802 3.86331 6.49802 3.76413V3.7351C6.49802 3.63592 6.46417 3.55851 6.39648 3.50529H6.39889Z" fill="#666666"/> </g> </g>',
  SVG: '<g> <path d="M12.9074 3.04317L9.95315 0.0870861C9.89754 0.0314479 9.82259 0 9.74523 0H3.83905C3.3507 0 2.95422 0.396725 2.95422 0.885374C2.95422 1.37402 3.08718 1.1805 3.24916 1.1805C3.41114 1.1805 3.54411 1.04745 3.54411 0.885374C3.54411 0.723297 3.67707 0.590249 3.83905 0.590249H9.45028V2.65854C9.45028 3.14719 9.84677 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83664C3.67466 12.4097 3.54169 12.2767 3.54169 12.1146V7.38537C3.54169 7.2233 3.40872 7.09025 3.24674 7.09025C3.08476 7.09025 2.9518 7.2233 2.9518 7.38537V12.1146C2.9518 12.6033 3.34829 13 3.83664 13H12.1072C12.5956 13 12.992 12.6033 12.992 12.1146V3.24879C12.992 3.17138 12.9606 3.09639 12.905 3.04075L12.9074 3.04317Z" fill="#666666"/> <path d="M10.9283 7.68533H5.02214C4.86017 7.68533 4.72719 7.81838 4.72719 7.98046C4.72719 8.14253 4.86017 8.27558 5.02214 8.27558H10.9283C11.0903 8.27558 11.2233 8.14253 11.2233 7.98046C11.2233 7.81838 11.0903 7.68533 10.9283 7.68533Z" fill="#666666"/> <path d="M10.9283 9.16343H5.02214C4.86017 9.16343 4.72719 9.29647 4.72719 9.45855C4.72719 9.62063 4.86017 9.75367 5.02214 9.75367H10.9283C11.0903 9.75367 11.2233 9.62063 11.2233 9.45855C11.2233 9.29647 11.0903 9.16343 10.9283 9.16343Z" fill="#666666"/> <path d="M10.9283 10.6415H5.02214C4.86017 10.6415 4.72719 10.7746 4.72719 10.9366C4.72719 11.0987 4.86017 11.2318 5.02214 11.2318H10.9283C11.0903 11.2318 11.2233 11.0987 11.2233 10.9366C11.2233 10.7746 11.0903 10.6415 10.9283 10.6415Z" fill="#666666"/> <path d="M7.38332 1.77559H0.88484C0.396487 1.77559 0 2.17231 0 2.66096V5.61704C0 6.10569 0.396487 6.50242 0.88484 6.50242H7.38332C7.87167 6.50242 8.26816 6.10569 8.26816 5.61704V2.66096C8.26816 2.17231 7.87167 1.77559 7.38332 1.77559ZM2.85034 4.901C2.81165 4.98809 2.75605 5.06308 2.68111 5.12356C2.60858 5.18403 2.51671 5.23241 2.41275 5.26386C2.30638 5.29773 2.18792 5.31466 2.05979 5.31466C1.93166 5.31466 1.90023 5.30741 1.81803 5.29289C1.73583 5.27838 1.65846 5.25902 1.5811 5.22999C1.50374 5.20339 1.43121 5.16952 1.3611 5.13323C1.29099 5.09453 1.22571 5.05099 1.16769 5.0026L1.44089 4.60104C1.4844 4.64458 1.53275 4.68087 1.58594 4.71232C1.63913 4.74377 1.69473 4.76796 1.75275 4.78973C1.81077 4.8115 1.86638 4.82601 1.9244 4.83569C1.98243 4.84537 2.03803 4.85262 2.09122 4.85262C2.1444 4.85262 2.1855 4.84778 2.22418 4.83811C2.26286 4.82843 2.29671 4.81392 2.32089 4.79698C2.34748 4.77763 2.36682 4.75586 2.38133 4.72925C2.39583 4.70264 2.40308 4.67361 2.40308 4.63733C2.40308 4.58169 2.38858 4.53815 2.35715 4.5067C2.32572 4.47525 2.27979 4.44864 2.22176 4.42445C2.16374 4.40026 2.09122 4.37607 2.0066 4.34946C1.92198 4.32285 1.8277 4.2914 1.72133 4.2527C1.65605 4.22609 1.59319 4.19706 1.53517 4.16561C1.47473 4.13416 1.42396 4.09304 1.38045 4.04466C1.33693 3.99628 1.30067 3.9358 1.27407 3.86807C1.24748 3.79791 1.23297 3.71809 1.23297 3.62374C1.23297 3.5294 1.25231 3.43989 1.29099 3.36007C1.32967 3.28024 1.38286 3.21008 1.45055 3.14961C1.51825 3.08913 1.59802 3.04317 1.68989 3.01172C1.78176 2.98027 1.8833 2.96334 1.99451 2.96334C2.15407 2.96334 2.30154 2.98753 2.43693 3.03591C2.57231 3.08429 2.70044 3.15445 2.82374 3.24637L2.56023 3.64551C2.47561 3.57052 2.38132 3.51489 2.27978 3.4786C2.17583 3.44231 2.08155 3.42538 1.99693 3.42538C1.91232 3.42538 1.91232 3.43022 1.87847 3.4399C1.84463 3.44957 1.81561 3.46409 1.79386 3.48102C1.7721 3.49795 1.75276 3.51972 1.74308 3.54633C1.731 3.57294 1.72616 3.60197 1.72616 3.63342C1.72616 3.66487 1.74067 3.71567 1.76726 3.7447C1.79627 3.77372 1.83253 3.80033 1.88088 3.82452C1.92923 3.84872 1.98484 3.86807 2.05253 3.88742C2.12022 3.90435 2.19275 3.92612 2.27011 3.95273C2.34748 3.97692 2.42484 4.00353 2.49979 4.0374C2.57473 4.06885 2.64484 4.10997 2.70528 4.16077C2.76572 4.21157 2.81407 4.27205 2.85276 4.34704C2.89144 4.42203 2.90836 4.51154 2.90836 4.61556C2.90836 4.71958 2.88902 4.81876 2.85034 4.90584V4.901ZM4.30815 5.27596H3.64331L2.95188 3.00205H3.48858L3.96243 4.76312H3.99144L4.46287 3.00205H5.00199L4.31056 5.27596H4.30815ZM7.10287 5.27596H6.74266C6.72815 5.25177 6.71364 5.21548 6.70397 5.1671C6.6943 5.11872 6.68705 5.07034 6.68464 5.0268C6.65563 5.06792 6.62178 5.10662 6.57827 5.14049C6.53717 5.17436 6.4864 5.2058 6.43321 5.22999C6.37761 5.25419 6.31959 5.27596 6.25431 5.29047C6.19145 5.30499 6.12617 5.31224 6.06331 5.31224H6.02222C5.86749 5.31224 5.72969 5.28563 5.60639 5.22999C5.48309 5.17678 5.37672 5.09937 5.28968 4.99777C5.20265 4.89617 5.13496 4.77763 5.08661 4.63733C5.03826 4.49702 5.01408 4.3422 5.01408 4.17045V4.11239C5.01408 3.94064 5.04067 3.78582 5.09628 3.64551C5.14946 3.50521 5.22441 3.38426 5.32112 3.28266C5.41782 3.18106 5.53144 3.10365 5.66683 3.04801C5.7998 2.99237 5.94968 2.96334 6.11166 2.96334H6.15035C6.24222 2.96334 6.33409 2.97544 6.4187 2.99721C6.50573 3.01898 6.58794 3.05285 6.6653 3.09639C6.74266 3.13993 6.81519 3.19315 6.88046 3.25605C6.94574 3.31894 7.00375 3.39151 7.05452 3.47376L6.65562 3.72776C6.5976 3.61649 6.52507 3.53666 6.44046 3.48344C6.35584 3.43022 6.26156 3.40361 6.15519 3.40361H6.11892C6.03189 3.40361 5.95452 3.42054 5.88199 3.45441C5.80946 3.48828 5.74903 3.53666 5.69584 3.59955C5.64508 3.66245 5.60397 3.73744 5.57979 3.82452C5.5532 3.91161 5.54112 4.00837 5.54112 4.11239V4.17771C5.54112 4.28415 5.55562 4.38091 5.58221 4.46557C5.60881 4.55266 5.6475 4.62523 5.69826 4.68571C5.74903 4.74618 5.81188 4.79215 5.88441 4.82601C5.95694 4.85746 6.03914 4.87439 6.13101 4.87439H6.16727C6.23497 4.87439 6.2954 4.86472 6.35342 4.84295C6.41144 4.82359 6.4598 4.79457 6.50332 4.7607C6.54442 4.72683 6.57827 4.68571 6.60244 4.64216C6.62662 4.59862 6.6387 4.55266 6.6387 4.50428V4.45832H6.1721V4.04708H7.10047V5.27838L7.10287 5.27596Z" fill="#666666"/> </g>',
  TXT: '<g> <path d="M12.9074 3.04317L9.95316 0.0870854C9.89755 0.0314471 9.82261 0 9.74524 0H3.83906C3.35071 0 2.95424 0.396724 2.95424 0.885373C2.95424 1.37402 3.0872 1.1805 3.24917 1.1805C3.41115 1.1805 3.54412 1.04745 3.54412 0.885373C3.54412 0.723297 3.67709 0.59025 3.83906 0.59025H9.45029V2.65854C9.45029 3.14719 9.84678 3.54391 10.3351 3.54391H12.4022V12.1146C12.4022 12.2767 12.2692 12.4097 12.1072 12.4097H3.83666C3.67468 12.4097 3.5417 12.2767 3.5417 12.1146V7.38537C3.5417 7.2233 3.40873 7.09025 3.24675 7.09025C3.08478 7.09025 2.95182 7.2233 2.95182 7.38537V12.1146C2.95182 12.6033 3.3483 13 3.83666 13H12.1072C12.5956 13 12.9921 12.6033 12.9921 12.1146V3.24879C12.9921 3.17138 12.9606 3.09639 12.905 3.04075L12.9074 3.04317Z" fill="#666666"/> <path d="M10.9283 7.68289H5.02214C4.86017 7.68289 4.72719 7.81594 4.72719 7.97802C4.72719 8.1401 4.86017 8.27314 5.02214 8.27314H10.9283C11.0903 8.27314 11.2233 8.1401 11.2233 7.97802C11.2233 7.81594 11.0903 7.68289 10.9283 7.68289Z" fill="#666666"/> <path d="M10.9283 9.16099H5.02214C4.86017 9.16099 4.72719 9.29404 4.72719 9.45612C4.72719 9.61819 4.86017 9.75124 5.02214 9.75124H10.9283C11.0903 9.75124 11.2233 9.61819 11.2233 9.45612C11.2233 9.29404 11.0903 9.16099 10.9283 9.16099Z" fill="#666666"/> <path d="M10.9283 10.639H5.02214C4.86017 10.639 4.72719 10.772 4.72719 10.9341C4.72719 11.0962 4.86017 11.2292 5.02214 11.2292H10.9283C11.0903 11.2292 11.2233 11.0962 11.2233 10.9341C11.2233 10.772 11.0903 10.639 10.9283 10.639Z" fill="#666666"/> <path d="M7.38332 1.77305H0.88484C0.396487 1.77305 0 2.16978 0 2.65842V5.61451C0 6.10316 0.396487 6.49988 0.88484 6.49988H7.38332C7.87167 6.49988 8.26816 6.10316 8.26816 5.61451V2.65842C8.26816 2.16978 7.87167 1.77305 7.38332 1.77305ZM3.02683 3.4422H2.45869V5.27342H1.94858V3.4422H1.38045V2.99951H3.02683V3.4422ZM4.57409 5.27342L4.15101 4.42192H4.11957L3.70133 5.27342H3.11627L3.78595 4.10502V4.08567L3.15012 3.00193H3.72793L4.11957 3.75425H4.15101L4.54749 3.00193H5.11804L4.48947 4.08567V4.10502L5.15431 5.27342H4.57409ZM6.88771 3.4422H6.31958V5.27342H5.80946V3.4422H5.24133V2.99951H6.88771V3.4422Z" fill="#666666"/> </g>',
  WAV: '<g> <path d="M12.9078 3.04317L9.95355 0.0870854C9.89794 0.0314471 9.823 0 9.74564 0H3.83946C3.35111 0 2.95462 0.396724 2.95462 0.885373C2.95462 1.37402 3.08759 1.1805 3.24957 1.1805C3.41155 1.1805 3.54452 1.04745 3.54452 0.885373C3.54452 0.723297 3.67748 0.59025 3.83946 0.59025H9.45069V2.65854C9.45069 3.14719 9.84717 3.54391 10.3355 3.54391H12.4026V12.1146C12.4026 12.2767 12.2696 12.4097 12.1076 12.4097H3.83704C3.67506 12.4097 3.5421 12.2767 3.5421 12.1146V7.38537C3.5421 7.2233 3.40913 7.09025 3.24715 7.09025C3.08517 7.09025 2.95221 7.2233 2.95221 7.38537V12.1146C2.95221 12.6033 3.34869 13 3.83704 13H12.1076C12.596 13 12.9925 12.6033 12.9925 12.1146V3.24879C12.9925 3.17138 12.961 3.09639 12.9054 3.04075L12.9078 3.04317Z" fill="#666666"/> <path d="M10.9287 7.68289H5.02252C4.86054 7.68289 4.72757 7.81594 4.72757 7.97802C4.72757 8.1401 4.86054 8.27314 5.02252 8.27314H10.9287C11.0907 8.27314 11.2236 8.1401 11.2236 7.97802C11.2236 7.81594 11.0907 7.68289 10.9287 7.68289Z" fill="#666666"/> <path d="M10.9287 9.16099H5.02252C4.86054 9.16099 4.72757 9.29404 4.72757 9.45612C4.72757 9.61819 4.86054 9.75124 5.02252 9.75124H10.9287C11.0907 9.75124 11.2236 9.61819 11.2236 9.45612C11.2236 9.29404 11.0907 9.16099 10.9287 9.16099Z" fill="#666666"/> <path d="M10.9287 10.639H5.02252C4.86054 10.639 4.72757 10.772 4.72757 10.9341C4.72757 11.0962 4.86054 11.2292 5.02252 11.2292H10.9287C11.0907 11.2292 11.2236 11.0962 11.2236 10.9341C11.2236 10.772 11.0907 10.639 10.9287 10.639Z" fill="#666666"/> <g> <path d="M4.7895 4.36861L4.55016 3.58968H4.51873L4.27697 4.36861H4.7895Z" fill="#666666"/> <path d="M7.38332 1.773H0.884837C0.396484 1.773 0 2.16972 0 2.65837V5.61445C0 6.1031 0.396484 6.49983 0.884837 6.49983H7.38332C7.87167 6.49983 8.26816 6.1031 8.26816 5.61445V2.65837C8.26816 2.16972 7.87167 1.773 7.38332 1.773ZM2.66902 5.15967L2.36924 3.88483H2.35232L2.04528 5.15967H1.48923L1.06132 3.11799H1.5255L1.79143 4.63474H1.81561L2.17341 3.11799H2.54572L2.91078 4.63474H2.93012L3.20089 3.11799H3.66507L3.2299 5.15967H2.66902ZM5.0165 5.15967L4.88837 4.73392H4.1776L4.04946 5.15967H3.56595L4.24287 3.11799H4.82551L5.50244 5.15967H5.0165ZM6.59035 5.15967H5.9932L5.37188 3.11799H5.85299L6.27848 4.70005H6.30508L6.72815 3.11799H7.21167L6.59035 5.15967Z" fill="#666666"/> </g> </g>',
  XLS: '<g> <path d="M12.9085 3.04317L9.95417 0.0870854C9.89856 0.0314471 9.82362 0 9.74625 0H3.84007C3.35172 0 2.95525 0.396724 2.95525 0.885373C2.95525 1.37402 3.08821 1.1805 3.25019 1.1805C3.41216 1.1805 3.54514 1.04745 3.54514 0.885373C3.54514 0.723297 3.6781 0.59025 3.84007 0.59025H9.4513V2.65854C9.4513 3.14719 9.84779 3.54391 10.3361 3.54391H12.4032V12.1146C12.4032 12.2767 12.2702 12.4097 12.1082 12.4097H3.83767C3.67569 12.4097 3.54272 12.2767 3.54272 12.1146V7.38537C3.54272 7.2233 3.40974 7.09025 3.24777 7.09025C3.08579 7.09025 2.95283 7.2233 2.95283 7.38537V12.1146C2.95283 12.6033 3.34931 13 3.83767 13H12.1082C12.5966 13 12.9931 12.6033 12.9931 12.1146V3.24879C12.9931 3.17138 12.9616 3.09639 12.906 3.04075L12.9085 3.04317Z" fill="#666666"/> <path d="M10.9283 7.68289H5.02214C4.86017 7.68289 4.72719 7.81594 4.72719 7.97802C4.72719 8.1401 4.86017 8.27314 5.02214 8.27314H10.9283C11.0903 8.27314 11.2233 8.1401 11.2233 7.97802C11.2233 7.81594 11.0903 7.68289 10.9283 7.68289Z" fill="#666666"/> <path d="M10.9283 9.16099H5.02214C4.86017 9.16099 4.72719 9.29404 4.72719 9.45612C4.72719 9.61819 4.86017 9.75124 5.02214 9.75124H10.9283C11.0903 9.75124 11.2233 9.61819 11.2233 9.45612C11.2233 9.29404 11.0903 9.16099 10.9283 9.16099Z" fill="#666666"/> <path d="M10.9283 10.639H5.02214C4.86017 10.639 4.72719 10.772 4.72719 10.9341C4.72719 11.0962 4.86017 11.2292 5.02214 11.2292H10.9283C11.0903 11.2292 11.2233 11.0962 11.2233 10.9341C11.2233 10.772 11.0903 10.639 10.9283 10.639Z" fill="#666666"/> <path d="M7.38332 1.77305H0.88484C0.396487 1.77305 0 2.16978 0 2.65842V5.61451C0 6.10316 0.396487 6.49988 0.88484 6.49988H7.38332C7.87167 6.49988 8.26816 6.10316 8.26816 5.61451V2.65842C8.26816 2.16978 7.87167 1.77305 7.38332 1.77305ZM2.82616 5.27584L2.40308 4.42433H2.37166L1.95341 5.27584H1.36836L2.03802 4.10744V4.08808L1.4022 3.00435H1.98L2.37166 3.75668H2.40308L2.79956 3.00435H3.37012L2.74154 4.08808V4.10744L3.40638 5.27584H2.82616ZM4.98748 5.27584H3.6699V3.00193H4.17518V4.83315H4.98748V5.27584ZM6.84178 4.90089C6.8031 4.98797 6.74749 5.06297 6.67255 5.12344C6.60002 5.18392 6.50815 5.2323 6.40419 5.26374C6.29782 5.29761 6.17936 5.31454 6.05122 5.31454C5.92309 5.31454 5.89166 5.30729 5.80946 5.29278C5.72727 5.27826 5.64991 5.25891 5.57255 5.22988C5.49518 5.20327 5.42265 5.1694 5.35254 5.13312C5.28243 5.09441 5.21716 5.05087 5.15913 5.00249L5.43233 4.60092C5.47585 4.64447 5.5242 4.68075 5.57739 4.7122C5.63057 4.74365 5.68617 4.76784 5.7442 4.78961C5.80222 4.81138 5.85783 4.8259 5.91585 4.83557C5.97387 4.84525 6.02947 4.85251 6.08266 4.85251C6.13585 4.85251 6.17695 4.84767 6.21563 4.83799C6.25431 4.82832 6.28815 4.8138 6.31233 4.79687C6.33892 4.77752 6.35826 4.75574 6.37277 4.72913C6.38728 4.70252 6.39453 4.67349 6.39453 4.63721C6.39453 4.58157 6.38002 4.53803 6.34859 4.50658C6.31717 4.47513 6.27123 4.44852 6.21321 4.42433C6.15518 4.40014 6.08266 4.37595 5.99804 4.34934C5.91343 4.32273 5.81913 4.29129 5.71276 4.25258C5.64749 4.22597 5.58464 4.19694 5.52661 4.16549C5.46617 4.13405 5.41541 4.09292 5.37189 4.04454C5.32837 3.99616 5.2921 3.93568 5.26551 3.86795C5.23891 3.7978 5.22441 3.71797 5.22441 3.62363C5.22441 3.52928 5.24375 3.43978 5.28243 3.35995C5.32112 3.28012 5.37431 3.20997 5.442 3.14949C5.50969 3.08901 5.58947 3.04305 5.68134 3.01161C5.77321 2.98016 5.87475 2.96322 5.98596 2.96322C6.14552 2.96322 6.29298 2.98741 6.42837 3.0358C6.56375 3.08418 6.69189 3.15433 6.81518 3.24625L6.55167 3.6454C6.46705 3.57041 6.37277 3.51477 6.27123 3.47848C6.16727 3.4422 6.07299 3.42526 5.98838 3.42526C5.90376 3.42526 5.90375 3.4301 5.8699 3.43978C5.83606 3.44945 5.80705 3.46397 5.78529 3.4809C5.76353 3.49784 5.7442 3.51961 5.73453 3.54622C5.72244 3.57283 5.7176 3.60185 5.7176 3.6333C5.7176 3.66475 5.73211 3.71555 5.7587 3.74458C5.78772 3.77361 5.82397 3.80022 5.87232 3.82441C5.92068 3.8486 5.97628 3.86795 6.04398 3.8873C6.11167 3.90424 6.1842 3.92601 6.26156 3.95262C6.33892 3.97681 6.41628 4.00342 6.49123 4.03729C6.56617 4.06873 6.63628 4.10986 6.69672 4.16066C6.75716 4.21146 6.80552 4.27193 6.8442 4.34692C6.88288 4.42191 6.8998 4.51142 6.8998 4.61544C6.8998 4.71946 6.88046 4.81864 6.84178 4.90573V4.90089Z" fill="#666666"/> </g>',
  ZIP: '<g> <path d="M12.908 3.04317L9.95374 0.0870854C9.89813 0.0314471 9.82319 0 9.74583 0H3.83966C3.3513 0 2.95481 0.396724 2.95481 0.885373C2.95481 1.37402 3.08778 1.1805 3.24976 1.1805C3.41174 1.1805 3.54471 1.04745 3.54471 0.885373C3.54471 0.723297 3.67768 0.59025 3.83966 0.59025H9.45088V2.65854C9.45088 3.14719 9.84737 3.54391 10.3357 3.54391H12.4028V12.1146C12.4028 12.2767 12.2698 12.4097 12.1078 12.4097H3.83724C3.67526 12.4097 3.54229 12.2767 3.54229 12.1146V7.38537C3.54229 7.2233 3.40932 7.09025 3.24735 7.09025C3.08537 7.09025 2.9524 7.2233 2.9524 7.38537V12.1146C2.9524 12.6033 3.34888 13 3.83724 13H12.1078C12.5962 13 12.9926 12.6033 12.9926 12.1146V3.24879C12.9926 3.17138 12.9612 3.09639 12.9056 3.04075L12.908 3.04317Z" fill="#666666"/> <path d="M10.9279 7.68289H5.02169C4.85971 7.68289 4.72674 7.81594 4.72674 7.97802C4.72674 8.1401 4.85971 8.27314 5.02169 8.27314H10.9279C11.0898 8.27314 11.2228 8.1401 11.2228 7.97802C11.2228 7.81594 11.0898 7.68289 10.9279 7.68289Z" fill="#666666"/> <path d="M10.9279 9.16099H5.02169C4.85971 9.16099 4.72674 9.29404 4.72674 9.45612C4.72674 9.61819 4.85971 9.75124 5.02169 9.75124H10.9279C11.0898 9.75124 11.2228 9.61819 11.2228 9.45612C11.2228 9.29404 11.0898 9.16099 10.9279 9.16099Z" fill="#666666"/> <path d="M10.9279 10.639H5.02169C4.85971 10.639 4.72674 10.772 4.72674 10.9341C4.72674 11.0962 4.85971 11.2292 5.02169 11.2292H10.9279C11.0898 11.2292 11.2228 11.0962 11.2228 10.9341C11.2228 10.772 11.0898 10.639 10.9279 10.639Z" fill="#666666"/> <g> <path d="M5.85313 3.51955C5.8217 3.49053 5.7806 3.47117 5.73466 3.45666C5.68873 3.44215 5.63554 3.43489 5.57994 3.43489H5.30675V4.14851H5.57026C5.62829 4.14851 5.68148 4.14125 5.72983 4.12432C5.77818 4.10739 5.81686 4.08319 5.85071 4.05175C5.88455 4.0203 5.90873 3.98401 5.92807 3.94047C5.94499 3.89693 5.95466 3.84855 5.95466 3.79533V3.76388C5.95466 3.71066 5.94499 3.66228 5.92807 3.62358C5.91115 3.58245 5.88697 3.54858 5.85313 3.52197V3.51955Z" fill="#666666"/> <path d="M7.38332 1.773H0.88484C0.396487 1.773 0 2.16972 0 2.65837V5.61445C0 6.1031 0.396487 6.49983 0.88484 6.49983H7.38332C7.87167 6.49983 8.26816 6.1031 8.26816 5.61445V2.65837C8.26816 2.16972 7.87167 1.773 7.38332 1.773ZM3.48133 5.27337H1.81319V4.896L2.84309 3.46149V3.44214H1.87605V2.99946H3.45957V3.38167L2.43935 4.80165V4.83068H3.48133V5.27337ZM4.33474 5.27337H3.82946V2.99946H4.33474V5.27337ZM6.45739 3.79049C6.45739 3.9066 6.43804 4.01304 6.39936 4.10738C6.36068 4.20173 6.30507 4.28155 6.23013 4.34687C6.1576 4.41218 6.06815 4.46298 5.96661 4.49685C5.86507 4.53314 5.75145 4.55007 5.62815 4.55007H5.3187V5.27337H4.81342V2.99946H5.62815C5.75387 2.99946 5.86749 3.01639 5.96903 3.05026C6.07057 3.08412 6.1576 3.13492 6.23013 3.20024C6.30266 3.26555 6.35826 3.34538 6.39695 3.43972C6.43563 3.53165 6.45497 3.63567 6.45497 3.75178V3.78807L6.45739 3.79049Z" fill="#666666"/> </g> </g>',
};

export const value_36 =
  '<g transform="translate(2.2092 2.2093)"><g> <path d="M3.66218 9.26454L2.16741 10.7593C0.331831 12.5949 0.331831 15.5785 2.16741 17.414C4.003 19.2496 6.98659 19.2496 8.82215 17.414L12.3319 13.9043C14.1674 12.0687 14.1674 9.08517 12.3319 7.24958C11.9492 6.86692 11.5187 6.56797 11.0643 6.34076" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> <path d="M15.8356 10.4006L17.4141 8.82213C19.2497 6.98656 19.2497 4.003 17.4141 2.16741C15.5785 0.331831 12.595 0.331831 10.7594 2.16741L7.24964 5.67713C5.41405 7.51272 5.41405 10.4963 7.24964 12.3319C7.722 12.8042 8.27805 13.157 8.864 13.3902" stroke="#666666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </g></g>';

export const value_37 = {
  JPEG: 'JPG',
  DOCX: 'DOC',
  XLSX: 'XLS',
  PPTX: 'PPT',
  KEY: 'PPT',
  M4A: 'MP3',
  WEBM: 'MP4',
  SKETCH: 'GENERIC',
};

export function helper_95(e) {
  let t = (e.split('.').pop() || '').toUpperCase(),
    n = value_37[t] || t;
  return value_35[n] ? n : 'GENERIC';
}

export function CvFileIconView({ name }) {
  return (
    <svg
      className="cv-file-icon"
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{
        __html: value_35[helper_95(name)],
      }}
    />
  );
}

export function CvFileIconView_2() {
  return (
    <svg
      className="cv-file-icon"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{
        __html: value_36,
      }}
    />
  );
}

export const detailsValue = [
  ['details', 'פרטים וסטטוס עבודה'],
  ['content', 'רקע, תוצרים וקבצים'],
  ['guides', 'הנחיות לצוותים'],
  ['history', 'היסטוריית הסבבים'],
];

export function messagePerson(e, members) {
  return members ? e.members.find((p) => p.id === members)?.name || USERS[members]?.full || members : '';
}

export const roleLabel = (e) =>
  (e = first(e)) === 'קופירייטרים' ? 'קופי' : e === 'תקציבאי/ת' ? 'תקציבאית' : value_16[e] || e;

export const resolveMessageFor_2 = (m) => Object.keys(LABEL_ROLE).find((t) => LABEL_ROLE[t] === m) || m;
