// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { messageTargets, messageResolvedFor } from '@/lib/message-rules';

export const PARSED = new Map();

export function parseTime(e) {
  if (typeof e != 'string') return Date.parse(e);
  let t = PARSED.get(e);
  return (t === void 0 && ((t = Date.parse(e)), PARSED.size > 4e5 && PARSED.clear(), PARSED.set(e, t)), t);
}

export const PHASES = {
  draft: 'כתיבת הבריף',
  traffic: 'אישור טראפיק',
  returned: 'השלמות לבריף',
  execution: 'ביצוע בצוות',
  approval: 'אישור תוצרים',
  wrapup: 'סיכום ומסירה בטראפיק',
  account: 'המשך טיפול בניהול הלקוח',
  frozen: 'הקפאה',
  closed: 'סגור',
};

export const RESPONSE_KINDS = {
  traffic: 'משליחה לטראפיק עד החלטה',
  account: 'ממסירת הטראפיק לסגירה או סבב נוסף',
  approval: 'תגובה של גורם מאשר',
  wrapup: 'מסיום הצוות למסירה בטראפיק',
  message: 'התייחסות להודעה אישית',
};

export const ACCOUNT_RESPONSE_NOTE =
  'המשך הטיפול נמדד ממסירת הטראפיק ועד סגירה או פתיחת סבב נוסף. הוא עשוי לכלול המתנה ללקוח, ואינו מודד זמן עבודה פעיל של ניהול הלקוח.';

export function preserveDemoScenario(e, now = new Date()) {
  if (e.demoScenario || !e.organization) return e;
  let template = e.briefs.find((b) => !b.splitIds?.length);
  if (!template) return e;
  let anchor = new Date(now);
  return (
    anchor.setHours(12, 0, 0, 0),
    {
      ...e,
      demoScenario: structuredClone({
        asOf: anchor.toISOString(),
        organization: e.organization,
        members: e.members,
        template: template,
      }),
    }
  );
}

export const hour = 36e5;

export function dayKey(e) {
  let t = new Date(e);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

export function rangeLimits(e, t, now = Date.now()) {
  let start = e ? new Date(e + 'T00:00:00').getTime() : 0,
    endDate = t ? new Date(t + 'T00:00:00') : new Date(now);
  return (
    t && endDate.setDate(endDate.getDate() + 1),
    {
      start: start,
      end: Math.min(now, endDate.getTime()),
      valid: (!e || !t || e <= t) && Number.isFinite(start) && Number.isFinite(endDate.getTime()),
    }
  );
}

export const teamsDone = (b) =>
  b.roles.length > 0 && b.roles.every((t) => (b.roleWork?.[t] || b.work) === 'done');

export function phaseOf(b) {
  return b.frozen
    ? 'frozen'
    : b.stage === 'pending' || b.stage === 'placement'
      ? 'traffic'
      : b.stage === 'active'
        ? b.studioReview?.status === 'pending'
          ? 'approval'
          : teamsDone(b)
            ? 'wrapup'
            : 'execution'
        : b.stage === 'completed'
          ? 'account'
          : b.stage;
}

export function identity(e, t) {
  let n = e.organization?.users.find((e) => e.id === t || e.memberId === t),
    m = e.members.find((e) => e.id === t || e.id === n?.memberId);
  return {
    personId: n?.id || t,
    name: n?.name || m?.name || t,
    role:
      n?.job ||
      m?.role ||
      (n?.role === 'account'
        ? 'תקציבאי/ת'
        : n?.role === 'traffic'
          ? 'טראפיק'
          : n?.role === 'trafficManager'
            ? 'מנהלת טראפיק'
            : n?.role === 'accountManager'
              ? 'מנהלת לקוחות'
              : n?.role || ''),
  };
}

export function pendingResponses(e, b, now) {
  let out = [],
    add = (key, kind, o, text) =>
      out.push({
        key: key,
        kind: kind,
        ...identity(e, o),
        round: b.round,
        start: now,
        text: text,
      });
  ((b.stage === 'pending' || b.stage === 'placement') &&
    add('traffic:' + b.round, 'traffic', b.trafficId || 'traffic'),
    b.revision?.status === 'pending' &&
      add('revision:' + b.revision.submittedAt, 'traffic', b.trafficId || 'traffic'),
    b.stage === 'completed' &&
      add('account:' + b.round + ':' + b.completion?.finishedAt, 'account', b.accountId || 'account'),
    b.stage === 'active' &&
      b.studioReview?.status === 'pending' &&
      add('approval:' + b.round + ':' + b.studioReview.submittedAt, 'approval', b.studioReview.reviewer),
    b.stage === 'active' && teamsDone(b) && add('wrapup:' + b.round, 'wrapup', b.trafficId || 'traffic'));
  for (let m of b.messages)
    for (let target of messageTargets(m))
      target !== m.author &&
        !messageResolvedFor(m, target) &&
        add('message:' + m.id + (m.recipient === 'everyone' ? ':' + target : ''), 'message', target, m.text);
  return out;
}

export function collectResponses(e, b, old, previous, now) {
  let pending = pendingResponses(e, b, now),
    out = previous.map((r) => {
      if (r.end) return r;
      let current = pending.find((p) => p.key === r.key);
      if (current?.personId === r.personId) return r;
      if (current)
        return {
          ...r,
          end: now,
          outcome: 'transferred',
        };
      let previousMessage = old?.messages.find(
          (m) =>
            m.recipient === 'everyone' &&
            (m.recipients || []).some(
              (n) => 'message:' + m.id + ':' + n === r.key && identity(e, n).personId === r.personId,
            ),
        ),
        forwarded = previousMessage && b.messages.find((m) => m.id === previousMessage.id);
      if (
        forwarded &&
        !(forwarded.recipients || []).some((t) => identity(e, t).personId === r.personId) &&
        pending.some((p) => p.key.startsWith('message:' + forwarded.id + ':'))
      )
        return {
          ...r,
          end: now,
          outcome: 'transferred',
        };
      let handled = false;
      if (
        (r.kind === 'traffic' &&
          (handled = r.key.startsWith('revision:')
            ? b.revision?.status === 'returned' || (!b.revision && !!old?.revision)
            : ['active', 'returned'].includes(b.stage)),
        r.kind === 'account' && (handled = b.stage === 'closed' || b.round > r.round),
        r.kind === 'approval' &&
          (handled = b.studioReview?.status === 'approved' || b.studioReview?.status === 'changes'),
        r.kind === 'wrapup' && (handled = b.stage === 'completed'),
        r.kind === 'message')
      ) {
        let m = b.messages.find(
          (e) =>
            'message:' + e.id === r.key ||
            (e.recipient === 'everyone' &&
              (e.recipients || []).some((t) => 'message:' + e.id + ':' + t === r.key)),
        );
        handled =
          !!m &&
          (m.recipient === 'everyone'
            ? Object.keys(m.resolutions || {}).some((t) => identity(e, t).personId === r.personId)
            : !!m.resolvedBy && identity(e, m.resolvedBy).personId === r.personId);
      }
      let decision =
        r.kind === 'traffic' || r.kind === 'approval'
          ? b.stage === 'returned' ||
            b.revision?.status === 'returned' ||
            b.studioReview?.status === 'changes'
            ? 'returned'
            : 'approved'
          : void 0;
      return {
        ...r,
        end: now,
        outcome: handled ? 'handled' : 'cancelled',
        decision: decision,
      };
    });
  for (let p of pending) out.some((t) => t.key === p.key && !t.end) || out.push(p);
  return out;
}

export function point(b, t, kind) {
  return {
    at: t,
    kind: kind,
    round: b.round,
    stage: b.stage,
    phase: phaseOf(b),
    deadline: b.deadline,
  };
}

export function workers(b) {
  let entries = {};
  if (b.stage !== 'active' || b.frozen || b.splitIds?.length) return entries;
  for (let role of b.roles) {
    let r = b.assignees[role];
    r && (b.roleWork?.[role] || b.work) === 'working' && (entries[r] ||= []).push(role);
  }
  return entries;
}

export function newSessions(e, b, n) {
  return Object.entries(workers(b)).map(([memberId, roles]) => ({
    memberId: memberId,
    roles: roles,
    round: b.round,
    name: e.members.find((m) => m.id === memberId)?.name || memberId,
    start: n,
  }));
}

export function initializeAnalytics(e, now = new Date().toISOString()) {
  if (e.analytics) return e;
  let records = {};
  for (let b of e.briefs.filter((e) => !e.splitIds?.length))
    records[b.id] = {
      events: [point(b, now, 'baseline')],
      sessions: newSessions(e, b, now),
      responses: pendingResponses(e, b, now).map((e) => ({
        ...e,
        baseline: true,
      })),
    };
  return {
    ...e,
    analytics: {
      version: 1,
      since: now,
      records: records,
    },
  };
}

export function collectAnalytics(before, after, now = new Date().toISOString()) {
  if (before === after) return after;
  let baseline = initializeAnalytics(before, now).analytics,
    records = {
      ...baseline.records,
    },
    changed = !after.analytics;
  for (let b of after.briefs) {
    let old = before.briefs.find((e) => e.id === b.id),
      existing = records[b.id];
    if (b.splitIds?.length) {
      existing?.sessions.some((e) => !e.end) &&
        ((records[b.id] = {
          ...existing,
          sessions: existing.sessions.map((e) =>
            e.end
              ? e
              : {
                  ...e,
                  end: now,
                },
          ),
        }),
        (changed = true));
      continue;
    }
    if (!existing) {
      ((records[b.id] = {
        events: [point(b, now, old ? 'baseline' : 'created')],
        sessions: newSessions(after, b, now),
        responses: pendingResponses(after, b, now).map((e) => ({
          ...e,
          baseline: !!old,
        })),
      }),
        (changed = true));
      continue;
    }
    if (old === b) continue;
    let events = [...existing.events],
      working = workers(b),
      returned =
        !!old &&
        ((old.stage !== 'returned' && b.stage === 'returned') ||
          (old.revision?.status !== 'returned' && b.revision?.status === 'returned')),
      finished = !!old && b.stage === 'completed' && (old.stage !== 'completed' || old.round !== b.round),
      closed = !!old && old.stage !== 'closed' && b.stage === 'closed',
      deadlineChanged = !!old && old.round === b.round && old.deadline !== b.deadline,
      frozenStarted = !!old && !old.frozen && b.frozen;
    (!old ||
      phaseOf(old) !== phaseOf(b) ||
      old.round !== b.round ||
      old.stage !== b.stage ||
      returned ||
      finished ||
      closed ||
      deadlineChanged) &&
      events.push({
        ...point(b, now, 'change'),
        returned: returned,
        finished: finished,
        closed: closed,
        deadlineChanged: deadlineChanged,
        frozenStarted: frozenStarted,
      });
    let sessions = existing.sessions.map((e) =>
      !e.end &&
      (!working[e.memberId] ||
        e.round !== b.round ||
        JSON.stringify(e.roles) !== JSON.stringify(working[e.memberId]))
        ? {
            ...e,
            end: now,
          }
        : e,
    );
    for (let [memberId, roles] of Object.entries(working))
      sessions.some((t) => !t.end && t.memberId === memberId && t.round === b.round) ||
        sessions.push({
          memberId: memberId,
          roles: roles,
          name: after.members.find((m) => m.id === memberId)?.name || memberId,
          round: b.round,
          start: now,
        });
    let responses = collectResponses(after, b, old, existing.responses || [], now);
    (events.length !== existing.events.length ||
      sessions.length !== existing.sessions.length ||
      sessions.some((e, t) => e !== existing.sessions[t]) ||
      JSON.stringify(responses) !== JSON.stringify(existing.responses || [])) &&
      ((records[b.id] = {
        events: events,
        sessions: sessions,
        responses: responses,
      }),
      (changed = true));
  }
  return changed
    ? {
        ...after,
        analytics: {
          ...baseline,
          records: records,
        },
      }
    : after;
}

export let demoCache = null;

export function demoAnalytics(e, now = new Date()) {
  let template = e.demoScenario ? 'scenario' : String(e.briefs.find((b) => !b.splitIds?.length)?.id),
    key = [
      now.toDateString(),
      template,
      JSON.stringify(e.members.map((m) => [m.id, m.role, m.active])),
      JSON.stringify(e.organization?.users.map((e) => [e.id, e.memberId, e.active, e.role])),
      JSON.stringify(e.organization?.clients.map((e) => [e.id, e.name, e.active, e.accountIds, e.trafficId])),
      e.demoScenario?.asOf || '',
    ].join('|');
  if (demoCache?.key === key) return demoCache.store;
  let store = buildDemoAnalytics(e, now);
  return (
    (demoCache = {
      key: key,
      store: store,
    }),
    store
  );
}

export function buildDemoAnalytics(e, now = new Date()) {
  if (e.demoScenario) {
    let n = e.demoScenario;
    ((now = new Date(n.asOf)),
      (e = {
        ...e,
        organization: n.organization,
        members: n.members,
        briefs: [n.template],
      }));
  }
  let anchor = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate(), 9),
    r = new Date(now);
  r.setHours(0, 0, 0, 0);
  let days = [];
  for (let e = new Date(anchor); e < r; e.setDate(e.getDate() + 1))
    [5, 6].includes(e.getDay()) || days.push(new Date(e));
  let active = (role) =>
      e.members.filter(
        (m) => m.role === role && e.organization?.users.some((e) => e.memberId === m.id && e.active),
      ),
    arts = active('ארט'),
    copies = active('קופירייטרים'),
    directors = active('מנהל קריאייטיב'),
    studios = ['סטודיו', 'טיפול תמונה', 'מושיין', 'דיגיטל · AI'].flatMap(active),
    clients = e.organization?.clients.filter((e) => e.active && e.accountIds.length) || [],
    template = e.briefs.find((b) => !b.splitIds?.length),
    records = {},
    briefs = [];
  if (!template || !clients.length)
    return {
      version: 1,
      since: anchor.toISOString(),
      records: records,
      demoBriefs: [],
    };
  let titles = [
      'קמפיין השקה',
      'מודעות רשתות חברתיות',
      'קונספט לסרטון',
      'קמפיין עונתי',
      'עמוד נחיתה',
      'דיוור ללקוחות',
      'מארז מבצע',
      'שילוט חוצות',
      'סדרת באנרים',
      'מהלך תוכן',
    ],
    iso = (e) => new Date(e).toISOString(),
    serial = 0,
    crews = [
      ...arts.map((art, index) => [art, ...(copies[index] ? [copies[index]] : [])]),
      ...copies.slice(arts.length).map((copy) => [copy]),
      ...studios.map((member) => [member]),
    ],
    queues = crews.map(() => []);
  days.forEach((day, n) =>
    queues.forEach((queue, team) => {
      let crew = crews[team],
        studio = studios.includes(crew[0]),
        motion = crew[0].role === 'מושיין',
        season = Math.floor(n / 22),
        count = studio
          ? motion
            ? 2
            : 2 + Number((n + team + season) % 3 != 0)
          : 4 + Number((n + team * 3 + season) % (team % 2 ? 5 : 4) < 2);
      for (let slot = 0; slot < count; slot++) {
        let _ = new Date(day).setHours(9, slot * (studio ? (motion ? 210 : 150) : 95), 0, 0),
          code = n * 37 + team * 19 + slot * 11,
          job = queue.find((e) => e.ready <= n && e.lastDay !== n);
        if (!job) {
          let client = clients[(n * 3 + team * 2 + slot + (n % 7 == 0 ? 2 : 0)) % clients.length],
            t = 9e5 + ++serial,
            roles = crew.map((member) => member.role),
            b = Object.fromEntries(crew.map((member) => [member.role, member.id])),
            workTitles = studio
              ? motion
                ? ['אנימציית לוגו', 'סרטון לרשתות', 'גרסאות לסרטון', 'פתיח מונפש']
                : crew[0].role === 'טיפול תמונה'
                  ? ['עיבוד תמונות מוצר', 'רטוש לקמפיין', 'קומפוזיציה למודעה', 'התאמות צבע']
                  : crew[0].role === 'דיגיטל · AI'
                    ? ['עיצוב עמוד נחיתה', 'ויזואלים לקמפיין', 'התאמות דיגיטל', 'פיתוח שפה חזותית']
                    : ['התאמות קמפיין', 'ביצוע מודעות', 'סגירת קבצים לדפוס', 'גרסאות באנרים']
              : titles,
            S = workTitles[(serial + team) % workTitles.length],
            brief = {
              ...template,
              id: t,
              briefNumber: String(t),
              demoKey: 'analytics-only-' + t,
              client: client.name,
              title: S,
              accountId: client.accountIds[(serial + team) % client.accountIds.length],
              trafficId: client.trafficId,
              department: studio ? 'studio' : 'creative',
              roles: roles,
              assignees: b,
              roleWork: Object.fromEntries(roles.map((e) => [e, 'done'])),
              stage: 'completed',
              round: 0,
              frozen: false,
              work: 'done',
              splitIds: void 0,
              parentId: void 0,
              revision: void 0,
              studioReview: void 0,
              completion: void 0,
              completionHistory: [],
              memberSummaries: [],
              messages: [],
              history: [],
              roundApprovals: [],
              deadline: iso(_ + 5 * hour),
            },
            complexity = client.name === 'דנונה' || client.name === 'לומינה';
          ((job = {
            brief: brief,
            record: {
              events: [],
              sessions: [],
              responses: [],
            },
            target:
              code % 11 == 0
                ? 4
                : code % (complexity ? 3 : 5) == 0
                  ? 3
                  : code % (complexity ? 2 : 3) == 0
                    ? 2
                    : 1,
            ready: n,
            lastDay: -1,
          }),
            queue.push(job),
            briefs.push(brief),
            (records[t] = job.record));
        }
        let b = job.brief,
          x = job.record,
          round = ++b.round;
        ((b.stage = 'completed'), (job.lastDay = n));
        let deadline = _ + (code % 6 == 0 ? 0.7 : code % 9 == 0 ? 1.4 : 6) * hour;
        b.deadline = iso(deadline);
        let add = (e, stage, phase, extra = {}) =>
            x.events.push({
              at: iso(e),
              round: round,
              stage: stage,
              phase: phase,
              deadline: iso(deadline),
              kind: 'change',
              ...extra,
            }),
          weekday = new Date(_).getDay(),
          activeAt =
            round === 1 && code % 3 != 2 && weekday !== 6 && n > (weekday === 0 ? 2 : 0)
              ? new Date(_ - (weekday === 0 ? 72 : 24) * hour).setHours(16, 30, 0, 0)
              : _,
          trafficMinutes =
            code % 23 == 0 ? 120 + (code % 91) : code % 8 == 0 ? 45 + (code % 61) : 8 + (code % 33),
          draft = Math.min(
            job.nextDraft ?? _ - (26 + (code % 32)) * hour,
            activeAt - trafficMinutes * 6e4 - 0.5 * hour,
          );
        ((job.nextDraft = void 0),
          add(
            draft,
            'draft',
            'draft',
            round === 1
              ? {
                  kind: 'created',
                }
              : {},
          ));
        let submitted = Math.max(draft + 0.5 * hour, activeAt - trafficMinutes * 6e4);
        (add(submitted, 'pending', 'traffic'),
          code % 7 == 0 &&
            (add(submitted + (activeAt - submitted) * 0.25, 'returned', 'returned', {
              returned: true,
            }),
            add(submitted + (activeAt - submitted) * 0.65, 'pending', 'traffic')),
          code % 17 == 0 &&
            add(activeAt - Math.min(0.35 * hour, (activeAt - submitted) * 0.15), 'active', 'frozen', {
              frozenStarted: true,
            }),
          add(activeAt, 'active', 'execution'));
        let teamEnd = _;
        for (let [role, memberId] of Object.entries(b.assignees)) {
          let person = e.members.find((m) => m.id === memberId),
            end =
              _ +
              (studio
                ? motion
                  ? 120 + ((code + round * 9) % 61)
                  : 80 + ((code + memberId.length * 7 + round * 9) % 51)
                : 42 +
                  ((code + memberId.length * 7 + round * 9) % 42) +
                  (season % 3) * 3 +
                  (round === 1 ? 5 : 0)) *
                6e4;
          ((teamEnd = Math.max(teamEnd, end)),
            x.sessions.push({
              memberId: memberId,
              name: person.name,
              roles: [role],
              round: round,
              start: iso(_),
              end: iso(end),
            }));
        }
        let approved = teamEnd;
        (code % 3 == 0 &&
          (add(teamEnd, 'active', 'approval'), (approved = teamEnd + (20 + (code % 140)) * 6e4)),
          add(approved, 'active', 'wrapup'));
        let delivered = approved + (15 + (code % 100)) * 6e4;
        for (let t of x.sessions.filter((e) => e.round === round)) {
          let role = t.roles[0],
            author = identity(e, t.memberId).personId;
          (b.messages.push({
            id: 'demo-done:' + round + ':' + t.memberId,
            author: author,
            recipient: 'all',
            system: true,
            kind: 'member-status',
            memberId: t.memberId,
            memberName: t.name,
            memberRole: role,
            round: round,
            workStatus: 'done',
            text: t.name + ' סיים/ה את המשימה.',
            time: t.end,
            resolved: true,
          }),
            b.memberSummaries.push({
              memberId: t.memberId,
              name: t.name,
              role: role,
              round: round,
              performed: 'סיכום ביצוע פיקטיבי',
              sent: 'תוצרים פיקטיביים',
              links: '',
              savedAt: iso(approved + 3 * 6e4),
            }));
        }
        if (code % 13 == 0) {
          let changed = deadline + 5 * hour;
          (add(teamEnd - 6e4, 'active', 'execution', {
            deadline: iso(changed),
            deadlineChanged: true,
          }),
            x.events
              .filter((e) => e.round === round && parseTime(e.at) > teamEnd - 6e4)
              .forEach((t) => (t.deadline = iso(changed))),
            (b.deadline = iso(changed)));
        }
        add(delivered, 'completed', 'account', {
          deadline: b.deadline,
          finished: true,
        });
        let handledAt =
          delivered +
          (code % 20 == 0 ? 150 + (code % 151) : code % 7 == 0 ? 50 + (code % 71) : 10 + (code % 36)) * 6e4;
        round >= job.target
          ? ((b.stage = 'closed'),
            add(handledAt, 'closed', 'closed', {
              deadline: b.deadline,
              closed: true,
            }),
            queue.splice(queue.indexOf(job), 1))
          : ((job.nextDraft = handledAt), (job.ready = n + 2 + (code % 4)));
        let messageRecipients = [b.accountId, b.trafficId, ...Object.values(b.assignees)],
          recipient = messageRecipients[code % messageRecipients.length];
        x.responses.push({
          key: 'demo-message:' + round,
          kind: 'message',
          ...identity(e, recipient),
          round: round,
          start: iso(_),
          end: iso(_ + (15 + (code % 210)) * 6e4),
          outcome: 'handled',
          text: 'אפשר לבדוק את הכותרת ואת החומרים המצורפים לפני ההמשך?',
        });
      }
    }),
  );
  for (let job of queues.flat())
    job.nextDraft !== void 0 &&
      job.record.events.push({
        at: iso(job.nextDraft),
        round: job.brief.round + 1,
        stage: 'draft',
        phase: 'draft',
        deadline: job.brief.deadline,
        kind: 'change',
      });
  for (let b of briefs) {
    let r = records[b.id];
    (r.events.sort((e, t) => parseTime(e.at) - parseTime(t.at)),
      r.events.forEach((t, i) => {
        if (
          !['traffic', 'account', 'approval', 'wrapup'].includes(t.phase) ||
          (i > 0 && r.events[i - 1].phase === t.phase && r.events[i - 1].round === t.round)
        )
          return;
        let exit = r.events.slice(i + 1).find((e) => e.phase !== t.phase || e.round !== t.round),
          kind = t.phase,
          director =
            b.department === 'creative' && directors.length ? directors[b.id % directors.length].id : void 0;
        director &&
          kind === 'approval' &&
          ((b.approvers = ['מנהל קריאייטיב']),
          (b.approverAssignments = {
            'מנהל קריאייטיב': director,
          }));
        let who =
          kind === 'account'
            ? b.accountId
            : (kind === 'approval' && (director || Object.values(b.assignees)[0])) || b.trafficId;
        r.responses.push({
          key: 'demo-flow:' + i,
          kind: kind,
          ...identity(e, who),
          round: t.round,
          start: t.at,
          end: exit?.at,
          outcome: exit ? 'handled' : void 0,
          decision:
            exit && ['traffic', 'approval'].includes(kind)
              ? exit.phase === 'returned'
                ? 'returned'
                : 'approved'
              : void 0,
        });
      }));
    let i = r.events.filter((e) => parseTime(e.at) <= now.getTime()).at(-1);
    i && ((b.stage = i.stage), (b.round = i.round));
  }
  return (
    e.organization.users
      .filter((user) => user.active && ['art', 'copy', 'studio', 'traffic', 'account'].includes(user.role))
      .forEach((user, index) => {
        let original = [...briefs]
          .reverse()
          .find((brief) =>
            user.memberId
              ? Object.values(brief.assignees).includes(user.memberId)
              : user.role === 'traffic'
                ? brief.trafficId === user.id
                : brief.accountId === user.id,
          );
        original &&
          (user.role === 'traffic'
            ? ['traffic', 'wrapup']
            : user.role === 'account'
              ? ['account']
              : ['approval']
          ).forEach((kind, slot) => {
            let s = [0.5, 2, 6, 18, 30, 60, 90][(index + slot * 2) % 7],
              start = now.getTime() - s * hour,
              l = 9e5 + ++serial,
              stage = kind === 'traffic' ? 'pending' : kind === 'account' ? 'completed' : 'active',
              phase = kind,
              deadline = iso(start + (s > 24 ? 48 : 24) * hour),
              brief = {
                ...original,
                id: l,
                briefNumber: String(l),
                demoKey: 'analytics-pending-' + l,
                title:
                  (kind === 'approval'
                    ? 'בדיקת תוצרים'
                    : kind === 'traffic'
                      ? 'בריף שממתין לבדיקה'
                      : kind === 'wrapup'
                        ? 'תוצרים שממתינים למסירה'
                        : 'המשך טיפול מול הלקוח') +
                  ' · ' +
                  original.client,
                stage: stage,
                round: 1,
                deadline: deadline,
                work: 'waiting',
                roleWork: Object.fromEntries(original.roles.map((role) => [role, 'waiting'])),
                messages: [],
                history: [],
                memberSummaries: [],
                roundApprovals: [],
              },
              responses = [
                {
                  key: 'demo-pending:' + l,
                  kind: kind,
                  ...identity(e, user.id),
                  round: 1,
                  start: iso(start),
                },
              ];
            (index % 2 == 0 &&
              responses.push({
                key: 'demo-pending-message:' + l,
                kind: 'message',
                ...identity(e, user.id),
                round: 1,
                start: iso(start + s * 0.25 * hour),
                text: 'אפשר לבדוק את החומרים ולחזור עם התייחסות?',
              }),
              (records[l] = {
                sessions: [],
                responses: responses,
                events: [
                  {
                    at: iso(start - 2 * hour),
                    round: 1,
                    stage: 'draft',
                    phase: 'draft',
                    deadline: deadline,
                    kind: 'created',
                  },
                  {
                    at: iso(start),
                    round: 1,
                    stage: stage,
                    phase: phase,
                    deadline: deadline,
                    kind: 'change',
                    ...(kind === 'account'
                      ? {
                          finished: true,
                        }
                      : {}),
                  },
                ],
              }),
              briefs.push(brief));
          });
      }),
    {
      version: 1,
      since: anchor.toISOString(),
      records: records,
      demoBriefs: briefs,
    }
  );
}

export function splitSession(e, briefId, start, end) {
  let out = [],
    cursor = Math.max(start, parseTime(e.start)),
    finish = Math.min(end, e.end ? parseTime(e.end) : end);
  if (!Number.isFinite(cursor) || !Number.isFinite(finish) || finish <= cursor) return out;
  for (; cursor < finish;) {
    let tomorrow = new Date(cursor);
    (tomorrow.setHours(0, 0, 0, 0), tomorrow.setDate(tomorrow.getDate() + 1));
    let until = Math.min(finish, tomorrow.getTime());
    (out.push({
      ...e,
      briefId: briefId,
      day: dayKey(cursor),
      hours: (until - cursor) / hour,
    }),
      (cursor = until));
  }
  return out;
}

export const emptyPhases = () => ({
  draft: 0,
  traffic: 0,
  returned: 0,
  execution: 0,
  approval: 0,
  wrapup: 0,
  account: 0,
  frozen: 0,
  closed: 0,
});

export function buildAnalytics(e, store, n, now = Date.now()) {
  let { start: start, end: end, valid: valid } = rangeLimits(n.from, n.to, now),
    org = e.organization,
    allowedMember = (t) =>
      (n.member === 'all' || t === n.member) &&
      (!n.profession || e.members.some((m) => m.id === t && n.profession.split('|').includes(m.role))) &&
      (n.team === 'all' || org?.users.some((e) => e.memberId === t && e.teamId === n.team)),
    rows = [];
  if (valid && end > start)
    for (let brief of store.demoBriefs || e.briefs) {
      if (
        brief.splitIds?.length ||
        (n.client !== 'all' && brief.client !== n.client) ||
        (n.department !== 'all' && brief.department !== n.department) ||
        (n.traffic !== 'all' && (brief.trafficId || 'traffic') !== n.traffic) ||
        (n.account !== 'all' && (brief.accountId || 'account') !== n.account)
      )
        continue;
      let record = store.records[brief.id];
      if (!record) continue;
      let events = record.events
        .filter((e) => parseTime(e.at) < end)
        .sort((e, b) => parseTime(e.at) - parseTime(b.at));
      if (!events.length) continue;
      let participants = new Set([
        ...record.sessions.map((e) => e.memberId),
        ...Object.values(brief.assignees),
      ]);
      if ((n.member !== 'all' || n.team !== 'all') && ![...participants].some(allowedMember)) continue;
      let u = record.sessions
        .filter((e) => allowedMember(e.memberId))
        .flatMap((e) => splitSession(e, brief.id, start, end));
      if (n.workedOnly && !u.length) continue;
      let phaseHours = emptyPhases(),
        activeInPeriod = false;
      events.forEach((e, t) => {
        let left = Math.max(start, parseTime(e.at)),
          right = Math.min(end, t + 1 < events.length ? parseTime(events[t + 1].at) : end);
        right > left &&
          ((phaseHours[e.phase] += (right - left) / hour), e.phase !== 'closed' && (activeInPeriod = true));
      });
      let inRange = (e) => parseTime(e.at) >= start && parseTime(e.at) < end;
      if (
        !activeInPeriod &&
        !u.length &&
        !events.some((e) => e.kind !== 'baseline' && inRange(e)) &&
        !(record.responses || []).some(
          (e) => parseTime(e.start) < end && (!e.end || parseTime(e.end) >= start),
        )
      )
        continue;
      let latestFinishes = new Map();
      events.filter((e) => e.finished).forEach((e) => latestFinishes.set(e.round, e));
      let h = [...latestFinishes.values()].filter(inRange),
        g = h.filter(
          (e) => Number.isFinite(parseTime(e.deadline)) && parseTime(e.at) > parseTime(e.deadline),
        ),
        originalLate = h.filter((e) => {
          let t =
            events.find((t) => t.round === e.round && t.stage === 'active' && t.deadline) ||
            events.find((t) => t.round === e.round && t.deadline);
          return t && parseTime(e.at) > parseTime(t.deadline);
        }).length,
        state = events.at(-1),
        overdue =
          ['active', 'pending', 'returned'].includes(state.stage) &&
          Number.isFinite(parseTime(state.deadline)) &&
          parseTime(state.deadline) < end,
        metric = {
          brief: brief,
          record: record,
          state: state,
          slices: u,
          hours: u.reduce((e, t) => e + t.hours, 0),
          roundHours: u.filter((e) => e.round > 1).reduce((e, t) => e + t.hours, 0),
          returns: events.filter((e) => e.returned && inRange(e)).length,
          finishes: h,
          lateFinishes: g,
          originalLate: originalLate,
          overdue: overdue,
          deadlineChanges: events.filter((e) => e.deadlineChanged && inRange(e)).length,
          freezeCount: events.filter((e) => e.frozenStarted && inRange(e)).length,
          phaseHours: phaseHours,
        };
      (n.focus &&
        n.focus !== 'all' &&
        !(
          (n.focus === 'late' && (metric.overdue || metric.lateFinishes.length)) ||
          (n.focus === 'returned' && metric.returns > 0) ||
          (n.focus === 'followup' && metric.state.round > 1) ||
          (n.focus === 'frozen' && metric.freezeCount > 0)
        )) ||
        rows.push(metric);
    }
  let slices = rows.flatMap((e) => e.slices),
    people = [];
  for (let t of new Set(
    slices
      .map((e) => e.memberId)
      .concat(rows.flatMap((e) => Object.values(e.brief.assignees)).filter(allowedMember)),
  )) {
    let mine = slices.filter((e) => e.memberId === t),
      member = e.members.find((m) => m.id === t),
      daily = {},
      monthly = {};
    for (let e of mine)
      ((daily[e.day] = (daily[e.day] || 0) + e.hours),
        (monthly[e.day.slice(0, 7)] = (monthly[e.day.slice(0, 7)] || 0) + e.hours));
    let ids = [...new Set(mine.map((e) => e.briefId))],
      s = mine.reduce((e, t) => e + t.hours, 0),
      activeDays = Object.keys(daily).length,
      f = ids
        .map((e) => mine.filter((t) => t.briefId === e).reduce((e, t) => e + t.hours, 0))
        .sort((e, b) => e - b),
      mid = Math.floor(f.length / 2);
    people.push({
      id: t,
      name: member?.name || mine[0]?.name || t,
      role: member?.role || mine[0]?.roles.join(' · ') || '',
      hours: s,
      briefs: ids.length,
      rounds: new Set(mine.map((e) => e.briefId + ':' + e.round)).size,
      active: rows.filter((e) => e.state.stage === 'active' && Object.values(e.brief.assignees).includes(t))
        .length,
      daily: daily,
      monthly: monthly,
      activeDays: activeDays,
      briefsPerDay: activeDays ? new Set(mine.map((e) => e.briefId + ':' + e.day)).size / activeDays : 0,
      averageHours: ids.length ? s / ids.length : 0,
      medianHours: f.length ? (f.length % 2 ? f[mid] : (f[mid - 1] + f[mid]) / 2) : 0,
      averageRounds: ids.length
        ? ids.reduce((e, t) => e + (rows.find((e) => e.brief.id === t)?.state.round || 1), 0) / ids.length
        : 0,
      followupHours: mine.filter((e) => e.round > 1).reduce((e, t) => e + t.hours, 0),
    });
  }
  people.sort((e, b) => e.name.localeCompare(b.name, 'he'));
  let clients = [...new Set(rows.map((e) => e.brief.client))]
      .map((name) => {
        let items = rows.filter((t) => t.brief.client === name);
        return {
          name: name,
          count: items.length,
          hours: items.reduce((e, t) => e + t.hours, 0),
          rounds: items.reduce((e, t) => e + t.state.round, 0) / items.length,
          one: items.filter((e) => e.state.round === 1).length,
          two: items.filter((e) => e.state.round === 2).length,
          three: items.filter((e) => e.state.round >= 3).length,
          returned: items.filter((e) => e.returns).length,
          late: items.filter((e) => e.overdue || e.lateFinishes.length).length,
        };
      })
      .sort((e, b) => b.count - e.count || e.name.localeCompare(b.name, 'he')),
    sessions = rows.flatMap((e) =>
      e.record.sessions
        .filter(
          (e) =>
            allowedMember(e.memberId) && parseTime(e.start) < end && (!e.end || parseTime(e.end) > start),
        )
        .map((t) => ({
          ...t,
          briefId: e.brief.id,
        })),
    ),
    byMember = new Map();
  for (let e of sessions) {
    let group = byMember.get(e.memberId) || [];
    (group.push(e), byMember.set(e.memberId, group));
  }
  let overlaps = 0;
  for (let group of byMember.values()) {
    group.sort((e, b) => parseTime(e.start) - parseTime(b.start));
    let ends = [];
    for (let n of group) {
      let left = Math.max(start, parseTime(n.start)),
        right = Math.min(end, n.end ? parseTime(n.end) : end);
      ((ends = ends.filter((until) => until > left)), (overlaps += ends.length), ends.push(right));
    }
  }
  let g = slices.reduce((e, t) => e + t.hours, 0),
    finishes = rows.flatMap((e) => e.finishes),
    measurable = finishes.filter((e) => Number.isFinite(parseTime(e.deadline))),
    lateFinishes = rows.reduce((e, t) => e + t.lateFinishes.length, 0),
    totals = {
      briefs: rows.length,
      hours: g,
      delivered: finishes.length,
      closed: rows.filter((e) =>
        e.record.events.some((e) => e.closed && parseTime(e.at) >= start && parseTime(e.at) < end),
      ).length,
      late: rows.filter((e) => e.overdue || e.lateFinishes.length).length,
      overdue: rows.filter((e) => e.overdue).length,
      returned: rows.filter((e) => e.returns).length,
      returns: rows.reduce((e, t) => e + t.returns, 0),
      onTime: measurable.length ? (measurable.length - lateFinishes) / measurable.length : null,
      measurable: measurable.length,
      lateFinishes: lateFinishes,
      originalLate: rows.reduce((e, t) => e + t.originalLate, 0),
      roundHours: rows.reduce((e, t) => e + t.roundHours, 0),
      rounds: rows.length ? rows.reduce((e, t) => e + t.state.round, 0) / rows.length : 0,
    },
    phases = Object.keys(PHASES)
      .filter((p) => !['closed', 'draft'].includes(p))
      .map((phase) => {
        let items = rows.filter((t) => t.phaseHours[phase] > 0),
          n = items.reduce((t, n) => t + n.phaseHours[phase], 0);
        return {
          phase: phase,
          label: PHASES[phase],
          hours: n,
          count: items.length,
          average: items.length ? n / items.length : 0,
        };
      }),
    buckets = new Map(),
    bucket = (e) => (
      buckets.has(e) ||
        buckets.set(e, {
          date: e,
          hours: 0,
          delivered: 0,
          returns: 0,
        }),
      buckets.get(e)
    ),
    floor = valid ? Math.max(start, parseTime(store.since)) : end;
  if (Number.isFinite(floor) && end > floor) {
    let e = new Date(floor);
    e.setHours(0, 0, 0, 0);
    for (let t = 0; e.getTime() < end && t < 3700; t++, e.setDate(e.getDate() + 1)) bucket(dayKey(e));
  }
  (slices.forEach((e) => (bucket(e.day).hours += e.hours)),
    rows.forEach((e) => {
      (e.finishes.forEach((e) => bucket(dayKey(e.at)).delivered++),
        e.record.events
          .filter((e) => e.returned && parseTime(e.at) >= start && parseTime(e.at) < end)
          .forEach((e) => bucket(dayKey(e.at)).returns++));
    }));
  let missingHistory = rows.filter((e) => e.record.events[0]?.kind === 'baseline').length,
    longSessions = sessions.filter(
      (e) =>
        (Math.min(end, e.end ? parseTime(e.end) : end) - Math.max(start, parseTime(e.start))) / hour > 12,
    ).length;
  return {
    rows: rows,
    people: people,
    clients: clients,
    totals: totals,
    phases: phases,
    trend: [...buckets.values()].sort((e, b) => e.date.localeCompare(b.date)),
    quality: {
      missingHistory: missingHistory,
      overlaps: overlaps,
      longSessions: longSessions,
      openSessions: sessions.filter((e) => !e.end).length,
      withoutTime: rows.filter((e) => !e.slices.length).length,
      missingDeadline: rows.filter((e) => !e.state.deadline).length,
    },
    start: start,
    end: end,
    valid: valid,
  };
}

export function profileAnalytics(e, store, n, selection, now = Date.now()) {
  store.demoBriefs &&
    ((e = {
      ...e,
      briefs: store.demoBriefs,
    }),
    (store = {
      ...store,
      demoBriefs: void 0,
    }));
  let a = {
      focus: n.focus,
      from: n.from,
      to: n.to,
      department: n.department,
      client: 'all',
      team: 'all',
      member: 'all',
      traffic: 'all',
      account: 'all',
    },
    o = buildAnalytics(e, store, a, now),
    user = selection.kind === 'person' ? e.organization?.users.find((e) => e.id === selection.id) : void 0,
    source = e;
  if (selection.kind === 'client') a.client = selection.id;
  else if (user?.role === 'studioManager') {
    let teams = e.organization.teams
        .filter((e) => e.kind === 'studio' && (e.managerId === user.id || e.id === user.teamId))
        .map((e) => e.id),
      members = e.organization.users
        .filter((e) => e.role === 'studio' && teams.includes(e.teamId))
        .map((e) => e.memberId);
    source = {
      ...e,
      briefs: e.briefs.filter((b) => Object.values(b.assignees).some((e) => members.includes(e))),
    };
  } else if (user?.memberId) a.member = user.memberId;
  else if (user?.role === 'account')
    !user.active && user.archive
      ? (source = {
          ...e,
          briefs: e.briefs.filter((b) => b.accountId === user.id || user.archive.briefIds.includes(b.id)),
        })
      : (a.account = user.id);
  else if (user?.role === 'traffic')
    !user.active && user.archive
      ? (source = {
          ...e,
          briefs: e.briefs.filter((b) => b.trafficId === user.id || user.archive.briefIds.includes(b.id)),
        })
      : (a.traffic = user.id);
  else if (user && ['accountManager', 'trafficManager'].includes(user.role)) {
    let members = e.organization.users
      .filter(
        (e) =>
          e.teamId === user.teamId && e.role === (user.role === 'accountManager' ? 'account' : 'traffic'),
      )
      .map((e) => e.id);
    source = {
      ...e,
      briefs: e.briefs.filter((b) =>
        members.includes(
          user.role === 'accountManager' ? b.accountId || 'account' : b.trafficId || 'traffic',
        ),
      ),
    };
  } else
    selection.kind === 'person' &&
      (source = {
        ...e,
        briefs: [],
      });
  let result = buildAnalytics(source, store, a, now);
  return {
    base: o,
    result: result,
    responses: analyzeResponses(
      selection.kind === 'person'
        ? user
          ? o
          : {
              ...o,
              rows: [],
            }
        : result,
      'all',
      user?.id || 'all',
    ),
    user: user,
    personal: user?.memberId ? result.people.find((p) => p.id === user.memberId) : void 0,
  };
}

export function aggregateTrend(rows, group) {
  if (group === 'day') return rows;
  let map = new Map();
  for (let t of rows) {
    let key = t.date.slice(0, 7),
      v = map.get(key) || {
        date: key,
        hours: 0,
        delivered: 0,
        returns: 0,
      };
    ((v.hours += t.hours), (v.delivered += t.delivered), (v.returns += t.returns), map.set(key, v));
  }
  return [...map.values()];
}

export function distribution(values) {
  let t = values.filter((e) => Number.isFinite(e) && e >= 0).sort((e, b) => e - b),
    mid = Math.floor(t.length / 2);
  return {
    count: t.length,
    mean: t.length ? t.reduce((e, t) => e + t, 0) / t.length : 0,
    median: t.length ? (t.length % 2 ? t[mid] : (t[mid - 1] + t[mid]) / 2) : 0,
    p90: t.length ? t[Math.max(0, Math.ceil(t.length * 0.9) - 1)] : 0,
  };
}

export function analyzeResponses(result, kind = 'all', person = 'all', threshold = 24) {
  let { start: start, end: end } = result,
    relevant = result.rows
      .flatMap((row) =>
        (row.record.responses || []).map((item) => ({
          ...item,
          briefId: row.brief.id,
          brief: row.brief,
        })),
      )
      .filter(
        (e) =>
          (kind === 'all' || e.kind === kind) &&
          (person === 'all' || e.personId === person) &&
          parseTime(e.start) < end &&
          (!e.end || parseTime(e.end) >= start),
      ),
    completed = relevant
      .filter((e) => e.end && parseTime(e.end) < end && e.outcome === 'handled' && !e.baseline)
      .map((e) => ({
        ...e,
        hours: (parseTime(e.end) - parseTime(e.start)) / hour,
      })),
    pending = relevant
      .filter((e) => !e.end || parseTime(e.end) >= end)
      .map((e) => ({
        ...e,
        hours: (end - parseTime(e.start)) / hour,
      })),
    groups = [...new Set(relevant.map((e) => e.kind + '|' + e.personId))]
      .map((key) => {
        let example = relevant.find((t) => t.kind + '|' + t.personId === key),
          done = completed.filter((e) => e.kind === example.kind && e.personId === example.personId),
          open = pending.filter((e) => e.kind === example.kind && e.personId === example.personId);
        return {
          key: key,
          kind: example.kind,
          personId: example.personId,
          name: example.name,
          role: example.role,
          stats: distribution(done.map((e) => e.hours)),
          pending: open.length,
          oldest: Math.max(0, ...open.map((e) => e.hours)),
          returned: done.filter((e) => e.decision === 'returned').length,
        };
      })
      .sort((e, b) => e.kind.localeCompare(b.kind) || e.name.localeCompare(b.name, 'he')),
    u = result.rows.flatMap((e) => {
      let t = e.record.events.find((e) => e.kind === 'created'),
        closed = e.record.events
          .filter((e) => e.closed && parseTime(e.at) >= start && parseTime(e.at) < end)
          .at(-1);
      return t && closed
        ? [
            {
              briefId: e.brief.id,
              title: e.brief.client + ' · ' + e.brief.title,
              hours: (parseTime(closed.at) - parseTime(t.at)) / hour,
            },
          ]
        : [];
    });
  return {
    completed: completed,
    pending: pending,
    groups: groups,
    stats: distribution(completed.map((e) => e.hours)),
    late: pending.filter((e) => e.hours > threshold),
    lifecycle: u,
    lifecycleStats: distribution(u.map((e) => e.hours)),
    unknown: relevant.filter((e) => e.baseline && e.end && parseTime(e.end) < end).length,
  };
}
