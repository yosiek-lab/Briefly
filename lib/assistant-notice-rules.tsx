// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { workflowNoticeVisible } from '@/lib/notification-policy';
import {
  userMember,
  pendingBriefAssignment,
  userRole,
  visibleBrief,
  briefTraffic,
  personalAttention,
  helper_17,
  workerAlerts,
  workerAlertKey,
  dismissAssistant,
  workdayAt,
  USERS,
  ACCOUNTS,
  accountClients,
  newBrief,
  briefAccount,
  memberUser,
  submitBrief,
  rethinkFn_2,
  joinFn,
  approveBrief,
  confirmBriefPlacement,
  viewFn,
  setMemberWorkStatus,
  helper_75,
  helper_68,
  sendMemberSummary,
  pendingFn_2,
  finishBrief,
  saveBriefRevision,
  revisionDraft,
  approveBriefRevision,
  setBriefFrozen,
  studioFn,
  seed,
  refreshDemoDeadlines,
  dateAt,
} from '@/lib/briefly';
import { workflowAlerts } from '@/lib/workflow-alerts';
import { helper_2 } from '@/lib/actions-catalog';
import { NbwBackdropView } from '@/app/page';

export function relevantAssistantNotice(brief, message, viewer, now = new Date()) {
  if (message.assistantSeenBy?.includes(viewer)) return false;
  if (message.channel) return workflowNoticeVisible(brief, message, viewer, userMember(viewer));
  let directlyForMe = message.recipient === viewer || message.recipient === userMember(viewer);
  if (message.kind === 'brief-return')
    return directlyForMe && !message.resolved && brief.stage === 'returned';
  if (message.kind === 'revision-return')
    return directlyForMe && !message.resolved && brief.revision?.status === 'returned';
  if (message.noticeContext?.type === 'brief-approval')
    return directlyForMe && !message.resolved && brief.stage === 'pending';
  if (message.noticeContext?.type === 'studio-correction')
    return directlyForMe && !message.resolved && brief.studioReview?.status === 'changes';
  if (
    !['info-notice', 'member-status'].includes(message.kind || '') ||
    !message.infoRecipients?.includes(viewer) ||
    (message.round && message.round !== brief.round) ||
    brief.splitIds?.length ||
    brief.stage === 'draft'
  )
    return false;
  if (message.kind === 'member-status')
    return brief.stage === 'active'
      ? brief.messages.findLast(
          (m) => m.kind === 'member-status' && m.memberId === message.memberId && m.round === message.round,
        )?.id === message.id
      : false;
  if (message.noticeContext) {
    let context = message.noticeContext;
    return brief.messages.findLast(
      (m) =>
        m.kind === 'info-notice' &&
        m.noticeContext?.type === context.type &&
        m.noticeContext?.role === context.role,
    )?.id !== message.id ||
      (context.type === 'assignment' && brief.assignees[context.role || ''] !== context.target) ||
      (context.type === 'traffic' && brief.trafficId !== context.target) ||
      (context.type === 'account' && brief.accountId !== context.target) ||
      (context.type === 'freeze' && brief.frozen !== context.frozen)
      ? false
      : context.type === 'revision'
        ? brief.stage === 'active' &&
          brief.revision?.status === 'pending' &&
          brief.revision.submittedAt === context.submittedAt
        : !(context.type === 'assignment' && brief.stage !== 'active');
  }
  let text = message.text;
  if (text.startsWith('קיבלת בריף חדש')) {
    let assignment = pendingBriefAssignment(brief, userMember(viewer));
    return brief.stage === 'active' && !!assignment && assignment.time === message.time;
  }
  return text.includes('חזר לאחר השלמות')
    ? brief.stage === 'pending'
    : text.startsWith('הביצוע הסתיים והבריף הועבר ל')
      ? brief.stage === 'completed'
      : text.includes('החזיר את הביצוע לתיקונים') || text.includes('נשלחו תיקונים')
        ? brief.stage === 'active' && brief.studioReview?.status === 'changes'
        : text.includes('אישר את הבריף')
          ? brief.stage === 'active' && brief.studioReview?.status === 'approved'
          : true;
}

export const value_74 = {
  attention: 2,
  info: 2,
  workflow: 1,
  worker: 1,
  planUpdates: 1,
};

export function adminFn_5(e, t = new Date()) {
  if (e.demoQuietStart) return e;
  let n = e,
    r = t.toISOString(),
    i = (n.organization?.users || []).filter((e) => e.active && userRole(e.id) !== 'admin').map((e) => e.id);
  for (let e of i) {
    let i = n.briefs.filter((t) => visibleBrief(n, e, t)),
      a = userRole(e) === 'traffic' ? i.filter((t) => briefTraffic(t) === e) : i,
      o = personalAttention(a, e).slice(value_74.attention);
    if (o.length) {
      let t = new Set(o.map((e) => e.message.id));
      n = {
        ...n,
        briefs: n.briefs.map((n) =>
          n.messages.some((e) => t.has(e.id))
            ? {
                ...n,
                messages: n.messages.map((n) => (t.has(n.id) ? helper_17(n, e, r) : n)),
              }
            : n,
        ),
      };
    }
    let s = [],
      c = a
        .flatMap((n) => n.messages.filter((r) => relevantAssistantNotice(n, r, e, t)).map((e) => e))
        .sort((e, t) => Date.parse(t.time) - Date.parse(e.time));
    s.push(...c.slice(value_74.info).map((e) => 'info:' + e.id));
    let l = {
        ...n,
        briefs: a,
      },
      u = [
        ...new Set(
          [
            ...workflowAlerts(l, e, t, false),
            ...workflowAlerts(l, e, t, true),
            ...workflowAlerts(n, e, t, true),
          ].map((e) => e.key),
        ),
      ],
      d = Math.max(value_74.workflow, 3 - Math.min(c.length, value_74.info));
    s.push(...u.slice(d));
    for (let t of a)
      (t.stage === 'returned' &&
        t.completionRequest?.requestedBy === e &&
        s.push('return:' + t.id + ':' + t.completionRequest.requestedAt),
        t.studioReview?.status === 'pending' && s.push('studio:' + t.id + ':' + t.studioReview.submittedAt));
    let f = userMember(e);
    if (f) {
      let e = {
        ...n,
        briefs: i,
      };
      s.push(
        ...workerAlerts(e, f, t)
          .slice(value_74.worker)
          .map((e) =>
            workerAlertKey(
              n.briefs.find((t) => t.id === e.briefId),
              e,
            ),
          ),
      );
    }
    s.push(
      ...(n.planUpdates || [])
        .filter((t) => t.to === e)
        .sort((e, t) => Date.parse(t.time) - Date.parse(e.time))
        .slice(value_74.planUpdates)
        .map((e) => e.id),
    );
    for (let t of new Set(s)) n = dismissAssistant(n, e, t);
  }
  return {
    ...n,
    demoQuietStart: r,
  };
}

export const value_75 = Date;

export function helper_170(e, t) {
  let n = globalThis.Date;
  class r extends value_75 {
    constructor(...t) {
      t.length ? super(...t) : super(e);
    }
    static now() {
      return e;
    }
  }
  globalThis.Date = r;
  try {
    return t();
  } finally {
    globalThis.Date = n;
  }
}

export const helper_171 = (e) => e.getDay() === 5 || e.getDay() === 6;

export function helper_172(e, t, n = 0) {
  let r = value_75.now();
  if (e <= 0) {
    let e = new value_75(r);
    e.setHours(t, n, 0, 0);
    let i = r - 6 * 6e4,
      a = i - 30 * 6e4,
      o = new value_75(r);
    o.setHours(7, 30, 0, 0);
    let s = new value_75(r);
    if (
      (s.setHours(9, 0, 0, 0),
      a < s.getTime() && i - 20 * 6e4 > o.getTime() && (a = o.getTime()),
      e.getTime() <= a)
    )
      return e.getTime();
    let c = new value_75(a).getHours() + new value_75(a).getMinutes() / 60,
      l = Math.min(1, Math.max(0, (t + n / 60 - c) / Math.max(0.5, 18.5 - c)));
    return Math.round(a + l * (i - a));
  }
  let i = new value_75(r),
    a = e;
  for (; a > 0;) (i.setDate(i.getDate() - 1), helper_171(i) || a--);
  return (i.setHours(t, n, 0, 0), i.getTime());
}

export const creativeValue = [
  {
    client: 'נובה מרקט',
    title: 'קולקציית החורף',
    kind: 'creative',
    team: 'a:yaniv+c:daniel',
    rounds: 1,
    phase: 'mixed',
    due: 0,
    cd: 'creative-director-1',
    extra: 'share',
  },
  {
    client: 'נובה מרקט',
    title: 'מבצעי סוף השבוע',
    kind: 'creative',
    team: 'a:dana+c:shani',
    rounds: 2,
    phase: 'working',
    due: 0,
    extra: 'revision',
  },
  {
    client: 'לומינה',
    title: 'קמפיין כלי בית',
    kind: 'creative',
    team: 'a:yaniv+c:daniel',
    rounds: 2,
    phase: 'working',
    due: 0,
  },
  {
    client: 'לומינה',
    title: 'השקת קולקציית תאורה לבית',
    kind: 'creative',
    team: 'a:art-demo-5+c:copy-demo-5',
    rounds: 3,
    phase: 'review',
    due: 0,
    cd: 'creative-director-2',
    labels: ['תיקוני לקוח', 'תיקוני לקוח'],
  },
  {
    client: 'דנונה',
    title: 'קמפיין יוגורט חלבון חדש',
    kind: 'creative',
    team: 'a:art-demo-4+c:copy-demo-4|a:dana+c:copy-demo-3',
    rounds: 1,
    phase: 'working',
    due: 2,
  },
  {
    client: 'פלאפון',
    title: 'קמפיין השקה לאייפון',
    kind: 'creative',
    team: 'a:art-demo-5+c:daniel|a:yaniv+c:shani',
    rounds: 1,
    phase: 'working',
    due: 3,
  },
  {
    client: 'דיסקונט',
    title: 'קמפיין חיסכון לצעירים',
    kind: 'creative',
    team: 'a:art-demo-4+c:shani',
    rounds: 2,
    phase: 'working',
    due: 0,
    labels: ['המשך עבודה'],
    extra: 'revision-approved',
  },
  {
    client: "תפוצ'יפס",
    title: 'קמפיין טעמי קיץ',
    kind: 'creative',
    team: 'a:dana+c:copy-demo-3',
    rounds: 1,
    phase: 'received',
    due: 2,
  },
  {
    client: 'מילקי',
    title: 'קמפיין משקה יוגורט לדרך',
    kind: 'creative',
    team: 'a:dana+c:copy-demo-4',
    rounds: 2,
    phase: 'approved',
    due: 0,
  },
  {
    client: 'ORA',
    title: 'השקת קולקציית סתיו',
    kind: 'creative',
    team: 'a:art-demo-4+c:copy-demo-5',
    rounds: 2,
    phase: 'working',
    due: 3,
    labels: ['חשיבה מחדש'],
  },
  {
    client: 'PayBox',
    title: 'קמפיין קבוצות תשלום',
    kind: 'creative',
    team: 'a:dana+c:copy-demo-5',
    rounds: 1,
    phase: 'working',
    due: 0,
  },
  {
    client: 'yes',
    title: 'קמפיין סדרה חדשה',
    kind: 'creative',
    team: 'a:art-demo-5+c:copy-demo-3',
    rounds: 1,
    phase: 'working',
    due: 0,
  },
  {
    client: 'כלל',
    title: 'קמפיין חיסכון פנסיוני',
    kind: 'creative',
    team: 'a:art-demo-5+c:daniel',
    rounds: 3,
    phase: 'working',
    due: 0,
    cd: 'creative-director-4',
    labels: ['תיקוני לקוח', 'תיקוני לקוח'],
  },
  {
    client: 'בזק',
    title: 'מהלך סיבים לבית',
    kind: 'creative',
    team: 'a:art-demo-4+c:copy-demo-4',
    rounds: 2,
    phase: 'completed',
    due: 0,
  },
  {
    client: 'לוגיטק פתרונות',
    title: 'השקת עכבר שקט',
    kind: 'creative',
    team: 'a:dana+c:daniel',
    rounds: 1,
    phase: 'received',
    due: 4,
  },
  {
    client: 'פרונטו קפה',
    title: 'מודעות להזמנת קפה מראש',
    kind: 'creative',
    team: 'a:art-demo-5+c:copy-demo-4',
    rounds: 1,
    phase: 'received',
    due: 2,
  },
  {
    client: 'נובה מרקט',
    title: 'מועדון לקוחות',
    kind: 'creative',
    team: 'a:yaniv+c:shani',
    rounds: 1,
    phase: 'frozen',
    due: 3,
  },
  {
    client: 'אדלר חומסקי',
    title: 'מכרז משרד התיירות',
    kind: 'creative',
    team: 'a:yaniv+c:daniel|a:art-demo-4+c:copy-demo-3',
    rounds: 1,
    phase: 'working',
    due: 5,
  },
  {
    client: 'לומינה',
    title: 'סדרת טיפוח לבית',
    kind: 'creative',
    team: 'a:dana+c:copy-demo-5',
    rounds: 1,
    phase: 'placement',
    due: 3,
  },
  {
    client: 'דנונה',
    title: 'מארזי קינוחים לחג',
    kind: 'creative',
    team: 'a:art-demo-4+c:shani',
    rounds: 2,
    phase: 'received',
    due: 3,
    labels: ['המשך עבודה'],
  },
  {
    client: "תפוצ'יפס",
    title: 'השקת טעם חדש',
    kind: 'creative',
    team: 'a:yaniv+c:copy-demo-5',
    rounds: 1,
    phase: 'working',
    due: 0,
  },
  {
    client: 'ORA',
    title: 'השקת תאורה לסלון',
    kind: 'creative',
    team: 'a:art-demo-5+c:copy-demo-3',
    rounds: 1,
    phase: 'quick',
    due: 0,
  },
  {
    client: 'מילקי',
    title: 'מבצע מארזי אירוח',
    kind: 'creative',
    team: 'a:art-demo-5+c:shani',
    rounds: 1,
    phase: 'received',
    due: 2,
  },
  {
    client: 'ORA',
    title: 'קמפיין סתיו לחנויות',
    kind: 'creative',
    team: 'a:dana+c:copy-demo-4',
    rounds: 3,
    phase: 'received',
    due: 2,
    labels: ['תיקוני לקוח', 'חשיבה מחדש'],
  },
  {
    client: 'דיסקונט',
    title: 'דיוור הטבות למשפחות',
    kind: 'creative',
    team: 'a:art-demo-4+c:copy-demo-4',
    rounds: 1,
    phase: 'received',
    due: 4,
  },
  {
    client: 'כלל',
    title: 'כותרות לדיוור ההצטרפות',
    kind: 'creative',
    team: 'c:copy-demo-3',
    rounds: 1,
    phase: 'received',
    due: 1,
  },
  {
    client: 'פלאפון',
    title: 'באנר לחבילת חו״ל',
    kind: 'creative',
    team: 'a:dana',
    rounds: 1,
    phase: 'working',
    due: 0,
  },
  {
    client: 'אדלר חומסקי',
    title: 'קונספט לקמפיין 10 שנים',
    kind: 'creative',
    team: 'a:yaniv+k:creative-director-3',
    rounds: 1,
    phase: 'working',
    due: 4,
  },
  {
    client: 'פרונטו קפה',
    title: 'עדכון תפריט חורף',
    kind: 'creative',
    team: 'a:-+c:-',
    rounds: 1,
    phase: 'pending',
    due: 3,
  },
  {
    client: 'PayBox',
    title: 'מהלך לסטודנטים',
    kind: 'creative',
    team: 'a:-+c:-',
    rounds: 1,
    phase: 'pending',
    due: 4,
  },
  {
    client: 'נובה מרקט',
    title: 'עמדת תצוגה לסופרמרקטים',
    kind: 'creative',
    team: 'a:yaniv+c:daniel',
    rounds: 2,
    phase: 'pending',
    due: 2,
  },
  {
    client: 'yes',
    title: 'מבצע חבילת צפייה',
    kind: 'studio',
    team: 's:-',
    rounds: 1,
    phase: 'pending',
    due: 2,
  },
  {
    client: 'דנונה',
    title: 'מארזי יוגורט לעונת הסתיו',
    kind: 'studio',
    team: 's:-',
    rounds: 1,
    phase: 'pending',
    due: 3,
  },
  {
    client: 'בזק',
    title: 'סיבים לעסקים קטנים',
    kind: 'creative',
    team: 'a:-+c:-',
    rounds: 1,
    phase: 'pending',
    due: 5,
  },
  {
    client: "תפוצ'יפס",
    title: 'אתגר טיקטוק',
    kind: 'social',
    team: 'u:-',
    rounds: 1,
    phase: 'pending',
    due: 4,
  },
  {
    client: 'בזק',
    title: 'באנרים לחבילת גלישה משפחתית',
    kind: 'studio',
    team: 's:itai',
    rounds: 1,
    phase: 'working',
    due: 0,
    sm: 'approve',
  },
  {
    client: 'לוגיטק פתרונות',
    title: 'פריסת גדלים לבאנרים',
    kind: 'studio',
    team: 's:itai',
    rounds: 4,
    phase: 'working',
    due: 0,
  },
  {
    client: 'דיסקונט',
    title: 'ריטוש תמונה של עדן',
    kind: 'studio',
    team: 's:photoshop-second',
    rounds: 1,
    phase: 'sent',
    due: 0,
    sm: 'approve',
  },
  {
    client: 'מילקי',
    title: 'שילוט לנקודות המכירה',
    kind: 'studio',
    team: 's:studio-second',
    rounds: 2,
    phase: 'working',
    due: 0,
  },
  {
    client: 'לומינה',
    title: 'קטלוג תאורת גינה',
    kind: 'studio',
    team: 's:itai',
    rounds: 1,
    phase: 'received',
    due: 2,
  },
  {
    client: 'נובה מרקט',
    title: 'ערכת שילוט לסניפים',
    kind: 'studio',
    team: 's:photoshop-second',
    rounds: 2,
    phase: 'received',
    due: 1,
  },
  {
    client: 'כלל',
    title: 'דיוור ללקוחות ביטוח רכב',
    kind: 'studio',
    team: 's:studio-second',
    rounds: 1,
    phase: 'working',
    due: 0,
    sm: 'inform',
  },
  {
    client: 'ORA',
    title: 'לוקבוק דיגיטלי',
    kind: 'studio',
    team: 's:photoshop-second',
    rounds: 1,
    phase: 'received',
    due: 0,
  },
  {
    client: 'PayBox',
    title: 'מסכי אפליקציה למבצע',
    kind: 'studio',
    team: 's:itai',
    rounds: 1,
    phase: 'completed',
    due: 0,
  },
  {
    client: 'פלאפון',
    title: 'סטוריז לחבילת גלישה בחו״ל',
    kind: 'studio',
    team: 's:studio-second',
    rounds: 1,
    phase: 'received',
    due: 1,
    sm: 'inform',
  },
  {
    client: "תפוצ'יפס",
    title: 'התאמות אריזה למבצע',
    kind: 'studio',
    team: 's:studio-second',
    rounds: 2,
    phase: 'received',
    due: 2,
    labels: ['המשך עבודה'],
  },
  {
    client: 'אדלר חומסקי',
    title: 'מצגת יכולות למכרז',
    kind: 'studio',
    team: 's:itai',
    rounds: 1,
    phase: 'received',
    due: 3,
  },
  {
    client: 'yes',
    title: 'ספירה לאחור לסדרה',
    kind: 'motion',
    team: 'm:motion-demo',
    rounds: 1,
    phase: 'working',
    due: 2,
  },
  {
    client: 'בזק',
    title: 'סרטון השקה לרשתות',
    kind: 'motion',
    team: 'm:motion-second',
    rounds: 2,
    phase: 'working',
    due: 0,
  },
  {
    client: 'מילקי',
    title: 'סטוריז מונפשים למבצע',
    kind: 'motion',
    team: 'm:motion-demo',
    rounds: 1,
    phase: 'working',
    due: 0,
  },
  {
    client: 'לוגיטק פתרונות',
    title: 'התאמות ויזואל לעמוד נחיתה',
    kind: 'digital-ai',
    team: 'd:digital-ai-demo',
    rounds: 1,
    phase: 'received',
    due: 0,
  },
  {
    client: 'כלל',
    title: 'וריאציות רקע לקמפיין דיגיטלי',
    kind: 'digital-ai',
    team: 'd:digital-ai-second',
    rounds: 2,
    phase: 'received',
    due: 2,
  },
  {
    client: 'לומינה',
    title: 'הדמיות AI לחללי מגורים',
    kind: 'ai',
    team: 'd:digital-ai-demo',
    rounds: 2,
    phase: 'working',
    due: 0,
  },
  {
    client: 'דנונה',
    title: 'דמויות AI לסדרת הטעמים',
    kind: 'ai',
    team: 'd:digital-ai-second',
    rounds: 1,
    phase: 'received',
    due: 3,
  },
  {
    client: 'yes',
    title: 'וידאו AI לטיזר הסדרה',
    kind: 'ai',
    team: 'd:digital-ai-second',
    rounds: 1,
    phase: 'received',
    due: 2,
  },
  {
    client: 'נובה מרקט',
    title: 'רילס למבצע סוף השבוע',
    kind: 'social',
    team: 'u:social-1',
    rounds: 2,
    phase: 'working',
    due: 0,
    labels: ['המשך עבודה'],
  },
  {
    client: 'דנונה',
    title: 'סדרת טיקטוק ליוגורט החלבון',
    kind: 'social',
    team: 'u:social-2',
    rounds: 1,
    phase: 'received',
    due: 2,
  },
  {
    client: 'פרונטו קפה',
    title: 'תוכן גולשים לתפריט הבוקר',
    kind: 'social',
    team: 'u:social-3',
    rounds: 1,
    phase: 'working',
    due: 0,
  },
  {
    client: 'פלאפון',
    title: 'סטוריז לחבילת חו״ל',
    kind: 'social',
    team: 'u:social-4',
    rounds: 1,
    phase: 'received',
    due: 0,
  },
  {
    client: 'yes',
    title: 'גאנט תוכן לחודש הבא',
    kind: 'social-lead',
    team: 'g:social-manager',
    rounds: 1,
    phase: 'received',
    due: 3,
  },
  {
    client: 'כלל',
    title: 'לייב שאלות ותשובות על פנסיה',
    kind: 'social',
    team: 'u:social-5',
    rounds: 1,
    phase: 'received',
    due: 4,
  },
  {
    client: 'PayBox',
    title: 'מענה לקהילה במבצע',
    kind: 'social',
    team: 'u:social-3',
    rounds: 2,
    phase: 'working',
    due: 0,
  },
];

export const value_76 = {
  a: 'ארט',
  c: 'קופירייטרים',
  s: 'סטודיו',
  m: 'מושיין',
  d: 'דיגיטל · AI',
  u: 'יוצרי תוכן',
  g: 'מנהל סושיאל',
  k: 'מנהל קריאייטיב',
};

export function helper_173(e) {
  let t = [];
  return (
    e.split('|').forEach((e, n) =>
      e.split('+').forEach((e) => {
        let [r, i] = e.split(':'),
          a = value_76[r] + (n ? '#' + (n + 1) : '');
        t.push([a, i === '-' ? '' : i]);
      }),
    ),
    t
  );
}

export const value_77 = {
  creative: 'שני כיוונים למודעה דיגיטלית 1080×1080, כותרת וטקסט משנה לכל כיוון, וקובץ פיגמה פתוח.',
  studio: 'פריסה לכל הגדלים לפי רשימת המדיה, קבצים סגורים לדפוס ולדיגיטל.',
  motion: 'סרטון 15 שניות אנכי 9:16 וגרסה מרובעת, עם כתוביות.',
  'digital-ai': 'שש וריאציות ויזואל ברזולוציה מלאה, לפי המאסטר המאושר.',
  ai: 'ארבע הדמיות ברזולוציה מלאה וגרסה לרשתות.',
  social: 'שלושה פוסטים וסטורי לכל פוסט, כולל טקסטים.',
  'social-lead': 'גאנט חודשי עם נושאים, פורמטים ותאריכי עלייה.',
};

export const value_78 = {
  ארט: 'פיתוח הכיוון החזותי וסקיצה לכל כיוון.',
  קופירייטרים: 'כותרות וטקסט משנה לכל כיוון.',
  סטודיו: 'פריסה והתאמה לכל הגדלים לפי המאסטר המאושר.',
  מושיין: 'אנימציה ועריכה לפי הסטוריבורד.',
  'דיגיטל · AI': 'יצירה ועיבוד ויזואלים לפי ההנחיות.',
  'יוצרי תוכן': 'רעיונות, צילום ועריכה של התכנים.',
  'מנהל סושיאל': 'בניית הגאנט ותיאום מול הלקוח.',
  'מנהל קריאייטיב': 'ליווי הקונספט וכתיבת הקו המנחה.',
};

export const value_79 = [
  'להגדיל את המוצר, להחליף לרקע בהיר ולקצר את הכותרת.',
  'הלקוח אהב את הכיוון השני. להוסיף את המחיר ולהוריד את המשפט השני.',
  'נשארו דיוקי צבע ותיקון בטקסט המשפטי.',
  'להחליף את התמונה בבאנר הרחב ולעדכן את המחיר בכל הגדלים.',
  'לקצר את הסרטון ל-10 שניות ולהקדים את הלוגו.',
];

export const value_80 = {
  'קולקציית החורף': {
    bg: 'נובה מרקט משיקה קו בגדי חורף במחלקת הטקסטיל - מעילים, סריגים ופליזים במחירי סופר. הקהל: הורים 30-45 שקונים לכל המשפחה. המסר: חם, נעים ובמחיר שלא מרגישים בעגלה.',
    deliv:
      'שני כיוונים למודעה דיגיטלית 1080×1080 ולסטורי 1080×1920, כותרת וטקסט משנה לכל כיוון, קובץ פיגמה פתוח.',
    mats: 'צילומי הקולקציה מהסטודיו (10.11) · ספר המותג של נובה מרקט 2026 · מחירון ההשקה מהלקוח',
  },
  'מבצעי סוף השבוע': {
    bg: 'מבצעי סוף השבוע של נובה מרקט עוברים לפורמט קבוע: שלושה מוצרים מובילים בכל שבוע, עם מחיר בולט ותג "רק בסופ"ש". צריך תבנית שהסטודיו יוכל למלא כל שבוע מחדש.',
    deliv: 'תבנית למודעה מרובעת, סטורי ובאנר רחב, עם מקום לשלושה מוצרים ומחירים, וקובץ פיגמה עם רכיבים.',
    mats: 'רשימת המבצעים לשבוע הקרוב · צילומי מוצר מהמאגר · דוגמאות מבצעים קודמים מהתיקייה',
    fixes: [
      {
        fb: 'הלקוח רוצה שהמחיר יהיה הדבר הראשון שרואים, ולהוריד את הרקע המעוצב - לבן נקי.',
        gen: 'המחיר בגודל כפול מהכותרת בכל הפורמטים. רקע לבן, בלי טקסטורה.',
        art: 'להגדיל את תגית המחיר, לנקות את הרקע וליישר את שלושת המוצרים לגריד אחיד.',
        copy: 'לקצר את הכותרת לשלוש מילים ולהעביר את "רק בסופ"ש" לתגית.',
      },
    ],
  },
  'קמפיין כלי בית': {
    bg: 'לומינה מרחיבה את מחלקת כלי הבית: סירים, סכינים וכלי הגשה בעיצוב סקנדינבי. רוצים קמפיין שמציג את המוצרים בתוך בית אמיתי, לא על רקע סטודיו.',
    mats: 'קטלוג המוצרים החדש (PDF) · תמונות השראה מהלקוח · לוגו לומינה וספר מותג',
    fixes: [
      {
        fb: 'הלקוח אהב את הכיוון השני. מבקש להוסיף את המחיר ולהוריד את המשפט השני.',
        gen: 'ממשיכים רק עם הכיוון השני. המחיר נכנס בכל הגדלים.',
        art: 'להוסיף תגית מחיר בפינה השמאלית ולהגדיל את המוצר בכ-20%.',
        copy: 'להוריד את המשפט השני ולקצר את הכותרת לשורה אחת.',
      },
    ],
  },
  'השקת קולקציית תאורה לבית': {
    bg: 'לומינה משיקה קולקציית מנורות תלייה ושולחן בשלושה גוונים. ההשקה בחנויות ובאתר בתחילת דצמבר. המסר: אור חם שמשנה את הבית בלי שיפוץ.',
    deliv: 'קמפיין דיגיטלי: מודעה מרובעת, סטורי ובאנר לאתר, שני כיוונים, כותרת וטקסט משנה לכל כיוון.',
    mats: 'צילומי מוצר על רקע לבן ובחלל · לוח מצב רוח מהלקוח · ספר המותג של לומינה',
    fixes: [
      {
        fb: 'להגדיל את המוצר, להחליף לרקע בהיר ולקצר את הכותרת.',
        gen: 'כל הגדלים על רקע קרם בהיר. המנורה תמיד דולקת בתמונה.',
        art: 'להגדיל את המנורה כך שתתפוס חצי מהפריים, להחליף רקע לקרם ולהוסיף הילה חמה סביב האור.',
        copy: 'כותרת עד חמש מילים. להחליף את "אור חדש" ב"הבית נדלק אחרת".',
      },
      {
        fb: 'נשארו דיוקי צבע בגוון הנחושת ותיקון בטקסט המשפטי בתחתית.',
        gen: 'רק דיוקים - לא משנים קומפוזיציה.',
        art: 'לכייל את גוון הנחושת לפי דוגמת הצבע שבתיקייה, בכל הגדלים.',
        copy: 'לעדכן את הטקסט המשפטי לנוסח מהלקוח: "התמונות להמחשה בלבד, המלאי מוגבל".',
      },
    ],
  },
  'קמפיין יוגורט חלבון חדש': {
    bg: 'דנונה משיקה יוגורט חלבון 20 גרם בשלושה טעמים, לקהל ספורטאים חובבים. שני צוותים עובדים במקביל על שני קונספטים, והלקוח יבחר אחד.',
    deliv: 'לכל צוות: קונספט, שלוש מודעות מרובעות, סטורי ותסריט קצר לסרטון 15 שניות.',
    mats: 'מחקר צרכנים מהלקוח · תמונות אריזה · תדריך המותג של דנונה PRO',
  },
  'קמפיין השקה לאייפון': {
    bg: 'פלאפון פותחת הזמנות מוקדמות לאייפון החדש עם מסלול טרייד-אין. שני צוותים מציעים קונספט, ההחלטה אצל הלקוח בפגישה ביום חמישי.',
    mats: 'מפרט המכשיר והמבצע · הנחיות Apple לשימוש בתמונות · ספר המותג של פלאפון',
  },
  'קמפיין חיסכון לצעירים': {
    bg: 'דיסקונט משיקה מסלול חיסכון לבני 18-25 עם הפקדה חודשית מ-50 ₪. הטון צעיר ולא מתנשא, בלי ז׳רגון בנקאי.',
    mats: 'פרטי המסלול והתנאים · מחקר קהל מהלקוח · ספר המותג של דיסקונט',
    next: 'ממשיכים מהכיוון שאושר בסבב הקודם ומרחיבים אותו לסדרה של שלוש מודעות.',
  },
  'קמפיין טעמי קיץ': {
    bg: 'תפוצ׳יפס מחזירה לקיץ שלושה טעמים במהדורה מוגבלת: אבטיח-מלח, צ׳ילי-לימון ומנגו. הקמפיין רץ בעיקר ברשתות ובשלטי חוצות ליד חופים.',
    mats: 'הדמיות האריזות החדשות · קמפיין הקיץ של השנה שעברה · לוגו ופונטים של תפוצ׳יפס',
  },
  'קמפיין משקה יוגורט לדרך': {
    bg: 'מילקי משיקה משקה יוגורט בבקבוק סגיר לילדים, לתיק בית הספר. הקהל: הורים לילדים 6-12. המסר: חטיף שהילדים אוהבים וההורים סומכים עליו.',
    mats: 'צילומי הבקבוק בשלושה טעמים · ערכים תזונתיים · ספר המותג של מילקי',
    fixes: [
      {
        fb: 'להחליף את התמונה בבאנר הרחב ולעדכן את המחיר בכל הגדלים.',
        gen: 'המחיר המעודכן: 5.90 ₪. תמונה חדשה לבאנר הרחב בלבד.',
        art: 'להחליף את תמונת הילד בבאנר הרחב לתמונה מהצילום החדש ולעדכן מחיר בכל הגדלים.',
        copy: 'לעדכן את המחיר בטקסט המשנה ולבדוק שהכוכבית מופיעה.',
      },
    ],
  },
  'השקת קולקציית סתיו': {
    bg: 'ORA משיקה קולקציית סתיו של פריטי עיצוב לבית - שמיכות, כריות ונרות ריחניים. הלקוח לא התחבר לכיוון הראשון ומבקש לחשוב מחדש.',
    mats: 'צילומי הקולקציה · מצגת הכיוון הראשון (לא אושר) · ספר המותג של ORA',
    next: 'הלקוח מבקש לבחון כיוונים חדשים: פחות מוצר על רקע, יותר רגע ביתי ואנשים. נשארים בפלטה החמה.',
  },
  'קמפיין קבוצות תשלום': {
    bg: 'PayBox משיקה "קבוצות" - ארנק משותף לחברים, שותפים לדירה ומשפחה. רוצים להראות כמה זה פשוט לחלק הוצאה בלי חישובים.',
    mats: 'מסכי האפליקציה החדשים · דוגמאות שימוש מהלקוח · ספר המותג של PayBox',
  },
  'קמפיין סדרה חדשה': {
    bg: 'yes משיקה סדרת דרמה ישראלית חדשה בתחילת החודש הבא. צריך קמפיין טיזר שלא חושף את העלילה, רק את האווירה והשחקנים.',
    mats: 'סטילס מהצילומים · טריילר ראשון (קישור) · הנחיות yes לשימוש בשמות השחקנים',
  },
  'קמפיין חיסכון פנסיוני': {
    bg: 'כלל מעודדת שכירים בני 30-45 לבדוק את דמי הניהול בפנסיה, עם כלי השוואה באתר. המסר: חמש דקות היום שוות הרבה כסף בפרישה.',
    deliv: 'מודעה מרובעת, סטורי, באנר לאתר וטקסט לדיוור, בכיוון שאושר.',
    mats: 'נתוני ההשוואה מהלקוח · הנחיות הרגולציה לפרסום פנסיוני · ספר המותג של כלל',
    fixes: [
      {
        fb: 'הלקוח אהב את הכיוון השני. להוסיף את המחיר ולהוריד את המשפט השני.',
        gen: 'נשארים עם הכיוון השני בלבד. במקום "מחיר" - דמי הניהול המוצעים.',
        art: 'להוסיף את נתון דמי הניהול כאלמנט בולט ולהקטין את הדמות.',
        copy: 'להוריד את המשפט השני ולנסח את ההנעה לפעולה: "בדקו בחמש דקות".',
      },
      {
        fb: 'הלשכה המשפטית של כלל ביקשה להוסיף גילוי נאות ולשנות את המילה "חוסכים" ל"עשויים לחסוך".',
        gen: 'שינויי נוסח בלבד, הגילוי הנאות בכל הפורמטים.',
        art: 'לפנות מקום לשורת גילוי נאות בתחתית בכל הגדלים, בלי להקטין את הכותרת.',
        copy: 'להחליף ל"עשויים לחסוך" ולהוסיף את נוסח הגילוי הנאות מהמסמך שבתיקייה.',
      },
    ],
  },
  'מהלך סיבים לבית': {
    bg: 'בזק מציעה התקנת סיבים חינם לבתים בשכונות חדשות. הקמפיין ממוקד גיאוגרפית לפי רשימת השכונות.',
    mats: 'רשימת השכונות · מפת הפריסה · ספר המותג של בזק',
    fixes: [
      {
        fb: 'נשארו דיוקי צבע ותיקון בטקסט המשפטי.',
        gen: 'רק דיוקים, בלי שינוי בקומפוזיציה.',
        art: 'לכייל את הכחול לפי ה-Pantone של בזק בכל הגדלים.',
        copy: 'לעדכן את הטקסט המשפטי: "בכפוף לזמינות טכנית בכתובת".',
      },
    ],
  },
  'השקת עכבר שקט': {
    bg: 'לוגיטק משיקה עכבר אלחוטי עם לחיצה שקטה, לעובדים בחללים פתוחים. רוצים קמפיין עם הומור עדין על רעש במשרד.',
    mats: 'מפרט המוצר · צילומי מוצר · תמונות מהמשרדים של הלקוח',
  },
  'מודעות להזמנת קפה מראש': {
    bg: 'פרונטו קפה מוסיפה באפליקציה הזמנה מראש ואיסוף בלי תור. הקהל: עובדי משרדים בבוקר.',
    mats: 'מסכי האפליקציה · תפריט הבוקר · לוגו פרונטו',
  },
  'מועדון לקוחות': {
    bg: 'נובה מרקט משיקה מועדון לקוחות דיגיטלי עם הנחות אישיות. הבריף הוקפא עד שהלקוח יסגור את תנאי ההטבות.',
    mats: 'מסמך תנאי המועדון (טיוטה) · מסכי האפליקציה · ספר המותג',
  },
  'מכרז משרד התיירות': {
    bg: 'מכרז לקמפיין תיירות פנים לחורף. שני צוותים מציעים קונספט, ההגשה למשרד ביום ראשון. נדרש רעיון גדול שעובד גם בטלוויזיה וגם ברשתות.',
    deliv: 'לכל צוות: קונספט, שלושה קי-ויז׳ואלים, תסריט 30 שניות ושלושה פוסטים.',
    mats: 'מסמך המכרז ונספחים · מחקר התיירות הפנימית 2025 · דוגמאות קמפיינים קודמים של המשרד',
  },
  'סדרת טיפוח לבית': {
    bg: 'לומינה מוסיפה סדרת מוצרי טיפוח לבית - דיפיוזרים, סבונים ונרות - באריזות זכוכית.',
    mats: 'הדמיות האריזות · ספר המותג של לומינה',
  },
  'מארזי קינוחים לחג': {
    bg: 'דנונה משיקה מארזי קינוחים לחג בשלוש גרסאות. ממשיכים מהכיוון שאושר ומתאימים אותו לנקודות מכירה.',
    mats: 'הדמיות המארזים · הכיוון המאושר מהסבב הקודם',
    next: 'ממשיכים מהכיוון שאושר ומתאימים אותו לשילוט בנקודות המכירה ולמדפים.',
  },
  'השקת טעם חדש': {
    bg: 'תפוצ׳יפס משיקה טעם שמנת ובצל ירוק. ההשקה ברשתות ובחנויות הנוחות.',
    mats: 'הדמיית האריזה · צילומי מוצר · ספר המותג',
  },
  'מבצע מארזי אירוח': {
    bg: 'מילקי במבצע מארזי אירוח לחגים - שלושה מארזים במחיר מיוחד ברשתות.',
    mats: 'פרטי המבצע · צילומי המארזים',
  },
  'קמפיין סתיו לחנויות': {
    bg: 'ORA מעצבת את חלונות הראווה בחנויות לעונת הסתיו, כולל שילוט ומדבקות.',
    mats: 'מידות החלונות בכל סניף · צילומי החנויות · ספר המותג של ORA',
    fixes: [
      {
        fb: 'הלקוח ביקש להחליף את הצבע הכתום לחום עמוק ולהגדיל את הלוגו בחלון הראשי.',
        gen: 'הכתום מתחלף לחום עמוק בכל החומרים.',
        art: 'להחליף את הכתום לחום לפי הדוגמה בתיקייה ולהגדיל את הלוגו בחלון הראשי ב-30%.',
        copy: 'לקצר את המשפט בחלון הצדדי לשורה אחת.',
      },
    ],
    next: 'הלקוח מבקש לחשוב מחדש על הקונספט: חלונות שמספרים סיפור של בית בסתיו, לא קיר מוצרים.',
  },
  'דיוור הטבות למשפחות': {
    bg: 'דיסקונט שולחת דיוור עם הטבות חזרה ללימודים למשפחות עם ילדים.',
    mats: 'רשימת ההטבות · תבנית הדיוור של דיסקונט',
  },
  'כותרות לדיוור ההצטרפות': {
    bg: 'כלל מעדכנת את דיוור ההצטרפות ללקוחות חדשים. צריך חמש כותרות נושא שמגדילות פתיחה.',
    mats: 'נתוני הפתיחה של הדיוור הקודם · נוסח הדיוור',
  },
  'באנר לחבילת חו״ל': {
    bg: 'פלאפון מוכרת חבילת גלישה לחו״ל ב-10 דולר ליום. באנר אחד לאתר ולאפליקציה.',
    mats: 'פרטי החבילה · מידות הבאנר באתר',
  },
  'קונספט לקמפיין 10 שנים': {
    bg: 'אדלר חומסקי מציינת 10 שנים לפעילות הדיגיטל. קמפיין פנימי ובלינקדאין.',
    mats: 'עבודות נבחרות מעשר השנים · לוגו המשרד',
  },
  'עדכון תפריט חורף': {
    bg: 'פרונטו קפה מוסיפה לתפריט שלושה משקאות חורף ומאפה חדש. צריך לעדכן את לוחות התפריט בסניפים ואת האפליקציה.',
    deliv: 'לוח תפריט לסניפים (70×100), מסכי תפריט לאפליקציה ושלושה פוסטים להשקה.',
    mats: 'רשימת המשקאות והמחירים · צילומי המשקאות מהסטודיו · התפריט הנוכחי (PDF)',
  },
  'מהלך לסטודנטים': {
    bg: 'PayBox רוצה להגיע לסטודנטים בתחילת שנת הלימודים: חלוקת שכר דירה, טיולים וקניות משותפות. המהלך רץ בקמפוסים וברשתות.',
    deliv: 'קונספט, שלוש מודעות לרשתות, פוסטר לקמפוסים וסטורי.',
    mats: 'נתוני שימוש של סטודנטים באפליקציה · רשימת הקמפוסים · ספר המותג של PayBox',
  },
  'עמדת תצוגה לסופרמרקטים': {
    bg: 'נובה מרקט מציבה עמדות תצוגה למוצרי פרימיום ב-40 סניפים. העמדה כוללת גב מואר, מדפים ושילוט מחירים מתחלף.',
    deliv: 'עיצוב גב העמדה, שלושה שלטי מדף ותבנית לשילוט מחירים, קובץ פתוח להפקה.',
    mats: 'שרטוט העמדה מהיצרן (מידות) · צילומי הסניפים · ספר המותג של נובה מרקט',
    fixes: [
      {
        fb: 'נשארו דיוקי צבע ותיקון בטקסט המשפטי.',
        gen: 'רק דיוקים לפני הפקה - לא משנים מידות או קומפוזיציה.',
        art: 'לכייל את הירוק של הגב המואר לפי הדוגמה מהיצרן, ולהגדיל את המחיר בשלט המדף ל-60 נק׳.',
        copy: 'לעדכן את הטקסט המשפטי בשלט: "המחירים בתוקף עד גמר המלאי" ולתקן את שם המוצר בשלט השלישי.',
      },
    ],
  },
  'מבצע חבילת צפייה': {
    bg: 'yes מציעה חבילת צפייה לחודשיים ב-99 ₪ ללקוחות חדשים. הסטודיו פורס את המאסטר המאושר לכל הגדלים.',
    deliv: 'פריסה ל-14 גדלים לפי רשימת המדיה, כולל באנרים לאתר ומודעות לעיתון.',
    mats: 'המאסטר המאושר (פיגמה) · רשימת המדיה עם המידות · לוגו yes מעודכן',
  },
  'מארזי יוגורט לעונת הסתיו': {
    bg: 'דנונה מעדכנת את מארזי היוגורט לעונת הסתיו - צבעים חמים ואיור עלים. הסטודיו מכין את קבצי הדפוס לשלושה מארזים.',
    deliv: 'קבצי דפוס לשלושה מארזים לפי הדייקט, הדמיה לכל מארז.',
    mats: 'דייקט מהמפעל · האיורים המאושרים · ערכים תזונתיים לכל טעם',
  },
  'סיבים לעסקים קטנים': {
    bg: 'בזק בונה הצעה לעסקים קטנים: סיבים, טלפוניה וגיבוי בענן במחיר אחד. הקהל: בעלי עסקים עד 10 עובדים.',
    deliv: 'קונספט, מודעה ללינקדאין, דיוור ועמוד נחיתה (מבנה וטקסטים).',
    mats: 'פרטי החבילה והמחירים · ראיונות עם לקוחות עסקיים · ספר המותג של בזק Business',
  },
  'אתגר טיקטוק': {
    bg: 'תפוצ׳יפס יוצאת עם אתגר טיקטוק סביב "הקראנץ׳ הכי רועש". צריך רעיון לאתגר, סאונד ושלושה סרטוני פתיחה עם יוצרים.',
    deliv: 'רעיון לאתגר, שלושה תסריטים לסרטוני פתיחה, הצעה לסאונד והאשטג.',
    mats: 'רשימת היוצרים שאושרו · נתוני האתגר הקודם · הנחיות המותג לרשתות',
  },
  'באנרים לחבילת גלישה משפחתית': {
    bg: 'בזק מוכרת חבילת גלישה משפחתית לחמישה קווים. פריסת המאסטר המאושר לכל באנרי המדיה.',
    mats: 'המאסטר המאושר · רשימת המדיה · לוגו בזק',
  },
  'פריסת גדלים לבאנרים': {
    bg: 'פריסת קמפיין העכבר השקט של לוגיטק לכל גדלי הבאנרים באתרים ובגוגל.',
    mats: 'המאסטר המאושר · רשימת המדיה ומפרטי גוגל',
    fixes: [
      {
        fb: 'הלוגו קטן מדי בגדלים הצרים, והכפתור לא בולט.',
        gen: 'הלוגו בגודל מינימלי של 24 פיקסלים בכל הגדלים.',
        studio: 'להגדיל את הלוגו בבאנרים 160×600 ו-300×50 ולהחליף את הכפתור לאדום של המותג.',
      },
      {
        fb: 'הלקוח רוצה גרסה נוספת עם המחיר.',
        gen: 'מוסיפים גרסת מחיר לכל הגדלים.',
        studio: 'להוסיף גרסה עם תגית מחיר 249 ₪ בכל הגדלים, לפי המיקום שבמאסטר.',
      },
      {
        fb: 'נשאר תיקון בגודל 728×90 - הכותרת נחתכת.',
        gen: 'תיקון נקודתי.',
        studio: 'לקצר את הכותרת בגודל 728×90 לפי הנוסח הקצר ולבדוק שלא נחתכת.',
      },
    ],
  },
  'ריטוש תמונה של עדן': {
    bg: 'ריטוש תמונת הקמפיין של עדן לדיסקונט - עור, תאורה והחלפת רקע.',
    mats: 'קובץ RAW מהצילום · הנחיות הריטוש מהלקוח',
  },
  'שילוט לנקודות המכירה': {
    bg: 'מילקי מציבה שילוט מדף ומקררים ב-120 נקודות מכירה לקראת המבצע.',
    mats: 'מידות השילוט · המאסטר המאושר',
    fixes: [
      {
        fb: 'להחליף את התמונה בבאנר הרחב ולעדכן את המחיר בכל הגדלים.',
        gen: 'המחיר המעודכן 5.90 ₪ בכל השלטים.',
        studio: 'לעדכן את המחיר בכל השלטים ולהחליף את התמונה בשלט המקרר הרחב.',
      },
    ],
  },
  'קטלוג תאורת גינה': {
    bg: 'קטלוג מודפס של לומינה לתאורת גינה - 24 עמודים, 60 מוצרים.',
    mats: 'צילומי המוצרים · טבלת המוצרים והמחירים · תבנית הקטלוג הקודם',
  },
  'ערכת שילוט לסניפים': {
    bg: 'ערכת שילוט אחידה לכל סניפי נובה מרקט - כניסה, קופות ומחלקות.',
    mats: 'רשימת השלטים והמידות · צילומי הסניפים',
    fixes: [
      {
        fb: 'הלקוח ביקש להגדיל את שמות המחלקות ולהוסיף אייקונים.',
        gen: 'שמות המחלקות בגודל כפול, אייקון לכל מחלקה.',
        studio: 'להגדיל את שמות המחלקות ולהוסיף אייקון מהספרייה של נובה לכל שלט מחלקה.',
      },
    ],
  },
  'דיוור ללקוחות ביטוח רכב': {
    bg: 'כלל שולחת דיוור חידוש ביטוח רכב עם הטבה ללקוחות ותיקים.',
    mats: 'תבנית הדיוור · נוסח ההטבה',
  },
  'לוקבוק דיגיטלי': {
    bg: 'לוקבוק דיגיטלי של ORA לקולקציית הסתיו, לאתר ולשליחה ללקוחות עסקיים.',
    mats: 'צילומי הקולקציה · טקסטים לכל פריט',
  },
  'מסכי אפליקציה למבצע': {
    bg: 'עיצוב מסכי המבצע באפליקציית PayBox - פופאפ, באנר בית ועמוד המבצע.',
    mats: 'מסכי האפליקציה הקיימים · פרטי המבצע',
  },
  'סטוריז לחבילת גלישה בחו״ל': {
    bg: 'סדרת סטוריז לפלאפון על חבילת הגלישה בחו״ל, לפי המאסטר.',
    mats: 'המאסטר המאושר · פרטי החבילה',
  },
  'התאמות אריזה למבצע': {
    bg: 'התאמת אריזות תפוצ׳יפס למבצע "שקית ענק" - מדבקת מבצע ושינוי משקל.',
    mats: 'הדייקט · המדבקה המאושרת',
    next: 'ממשיכים מהגרסה שאושרה ומתאימים לשני גדלי שקית נוספים.',
  },
  'מצגת יכולות למכרז': {
    bg: 'מצגת יכולות של אדלר חומסקי למכרז משרד התיירות - 20 שקפים.',
    mats: 'מצגת היכולות הקודמת · תיקי עבודות נבחרים',
  },
  'ספירה לאחור לסדרה': {
    bg: 'סרטוני ספירה לאחור לסדרה החדשה של yes - 5 ימים, סרטון לכל יום.',
    mats: 'סטילס מהסדרה · הסאונד המאושר',
  },
  'סרטון השקה לרשתות': {
    bg: 'סרטון השקה לרשתות למהלך הסיבים של בזק.',
    mats: 'הסטוריבורד המאושר · קבצי הקול',
    fixes: [
      {
        fb: 'לקצר את הסרטון ל-10 שניות ולהקדים את הלוגו.',
        gen: 'סרטון של 10 שניות, הלוגו כבר בשנייה השנייה.',
        motion: 'לקצר ל-10 שניות, להוריד את הסצנה השלישית ולהקדים את הלוגו לשנייה 2.',
      },
    ],
  },
  'סטוריז מונפשים למבצע': {
    bg: 'סטוריז מונפשים למבצע מארזי האירוח של מילקי.',
    mats: 'הקבצים הפתוחים של המאסטר · פרטי המבצע',
  },
  'התאמות ויזואל לעמוד נחיתה': {
    bg: 'התאמת ויזואל העכבר השקט לעמוד הנחיתה של לוגיטק, כולל רקעים לכל סקשן.',
    mats: 'מבנה העמוד · המאסטר המאושר',
  },
  'וריאציות רקע לקמפיין דיגיטלי': {
    bg: 'וריאציות רקע לקמפיין הפנסיה של כלל - שש סביבות שונות לאותה דמות.',
    mats: 'המאסטר המאושר · תמונות השראה',
    fixes: [
      {
        fb: 'הלקוח רוצה רקעים פחות כהים ויותר אור יום.',
        gen: 'כל הרקעים באור יום טבעי.',
        ai: 'להבהיר את כל הרקעים לאור יום ולהחליף את רקע הלילה לבוקר במרפסת.',
      },
    ],
  },
  'הדמיות AI לחללי מגורים': {
    bg: 'הדמיות AI של מנורות לומינה בחללי מגורים - סלון, מטבח וחדר שינה.',
    mats: 'צילומי המוצרים · תמונות השראה מהלקוח',
    fixes: [
      {
        fb: 'להוסיף צמחייה ולהפחית את הברק על השיש.',
        gen: 'אווירה טבעית יותר בכל ההדמיות.',
        ai: 'להוסיף צמחייה בכל חלל, להפחית ברק על משטחי השיש ולחמם את האור.',
      },
    ],
  },
  'דמויות AI לסדרת הטעמים': {
    bg: 'דמויות AI לכל טעם בסדרת הקינוחים של דנונה - דמות מאוירת לכל טעם.',
    mats: 'האריזות · סגנון האיור המאושר',
  },
  'וידאו AI לטיזר הסדרה': {
    bg: 'טיזר וידאו ב-AI לסדרה החדשה של yes - 15 שניות של אווירה בלי שחקנים.',
    mats: 'סטילס מהסדרה · הסאונד המאושר',
  },
  'רילס למבצע סוף השבוע': {
    bg: 'רילס שבועיים למבצעי סוף השבוע של נובה מרקט, עם יוצרת התוכן הקבועה.',
    mats: 'רשימת המבצעים · הסגנון המאושר',
    next: 'ממשיכים בפורמט שאושר: שלושה רילס לשבוע, עם אותה פתיחה.',
  },
  'סדרת טיקטוק ליוגורט החלבון': {
    bg: 'סדרת טיקטוק ליוגורט החלבון של דנונה עם יוצרי כושר.',
    mats: 'רשימת היוצרים · מסרי המוצר',
  },
  'תוכן גולשים לתפריט הבוקר': {
    bg: 'תוכן גולשים לתפריט הבוקר של פרונטו - שיתופים של לקוחות עם הקפה של הבוקר.',
    mats: 'התכנים שאושרו לשימוש · הנחיות המותג',
  },
  'סטוריז לחבילת חו״ל': {
    bg: 'סטוריז עם יוצרת תוכן שטסה לחו״ל ומשתמשת בחבילת הגלישה של פלאפון.',
    mats: 'פרטי החבילה · תדריך ליוצרת',
  },
  'גאנט תוכן לחודש הבא': {
    bg: 'גאנט התוכן של yes לחודש הבא - השקת הסדרה, מבצעים ותוכן שוטף.',
    mats: 'לוח ההשקות של yes · הגאנט של החודש הנוכחי',
  },
  'לייב שאלות ותשובות על פנסיה': {
    bg: 'לייב באינסטגרם של כלל עם יועצת פנסיה - שאלות הגולשים בזמן אמת.',
    mats: 'רשימת השאלות שנאספו · הנחיות הרגולציה',
  },
  'מענה לקהילה במבצע': {
    bg: 'מענה לקהילה ברשתות במהלך מבצע קבוצות התשלום של PayBox.',
    mats: 'שאלות ותשובות מאושרות · נוהל העברה לשירות',
    fixes: [
      {
        fb: 'הלקוח ביקש תשובות קצרות יותר ובלי אימוג׳ים בתגובות לתלונות.',
        gen: 'תגובות עד שני משפטים, בלי אימוג׳ים בתלונות.',
        social: 'לעדכן את בנק התשובות לפי ההנחיה ולעבור על התגובות מהיומיים האחרונים.',
      },
    ],
  },
};

export const copyValue_2 = {
  ארט: 'art',
  קופירייטרים: 'copy',
  סטודיו: 'studio',
  מושיין: 'motion',
  'דיגיטל · AI': 'ai',
  'יוצרי תוכן': 'social',
};

export const value_81 = {
  creative: [
    [
      'm',
      'acc',
      '{acc}, יש לנו את הצילומים החדשים של המוצר או לעבוד עם מהקמפיין הקודם?',
      'החדשים, העליתי לתיקייה של הבריף',
    ],
    ['m2', 'acc', '{acc}, יש מילים שהלקוח לא רוצה לראות בכותרת?', 'בלי "הכי" ובלי מחירים בכותרת'],
    ['m', 'trf', '{trf}, אפשר להציג מחר בבוקר במקום היום? מחכים לתמונות', 'בסדר, עדכנתי את המועד'],
    ['m2', 'trf', '{trf}, יש לי עוד בריף לאותה שעה. מה קודם?', 'קודם זה, השני יחכה לצהריים'],
  ],
  studio: [
    ['m', 'acc', '{acc}, הלוגו בתיקייה הוא הגרסה העדכנית?', 'כן, הגרסה מאוקטובר'],
    ['m', 'acc', '{acc}, המחיר החדש כולל מע״מ?', 'כן, כולל'],
    ['m', 'trf', '{trf}, חסרים לי שני גדלים ברשימת המדיה', 'שלחתי לך, הם בתיקייה'],
  ],
  motion: [['m', 'acc', '{acc}, יש מוזיקה מאושרת או לבחור מהספרייה?', 'מהספרייה, משהו קצבי']],
  'digital-ai': [['m', 'acc', '{acc}, אפשר לשנות את זווית הצילום או לשמור על המאסטר?', 'לשמור על המאסטר']],
  ai: [['m', 'acc', '{acc}, ההדמיות בסגנון ריאליסטי או מאויר?', 'ריאליסטי, כמו בקטלוג']],
  social: [['m', 'acc', '{acc}, יש אישור למוזיקה מהספרייה או רק מקורית?', 'מהספרייה זה בסדר']],
  'social-lead': [['m', 'acc', '{acc}, החודש יש ימים שהלקוח לא מעלה תוכן?', 'לא מעלים בחגים']],
};

export const value_82 = [
  ['הכותרת השנייה ארוכה לפורמט הקטן. יש גרסה קצרה?', 'כן, הוספתי מתחת בפיגמה'],
  ['בוא נתאם שהכותרת והוויזואל לא אומרים אותו דבר', 'מסכים, שלחתי לך שתי אפשרויות'],
  ['אפשר להוריד את המשפט השני מהבאנר?', 'כן, הורדתי'],
];

export const value_83 = {
  ארט: [
    'שני כיוונים חזותיים למודעה, כולל התאמה לסטורי.',
    'התיקונים בוצעו בכל הגדלים: מוצר גדול יותר, רקע בהיר.',
    'כיוון חדש בשתי וריאציות צבע.',
  ],
  קופירייטרים: [
    'שלוש כותרות ושני טקסטי משנה לכל כיוון.',
    'הכותרת קוצרה והטקסט המשפטי עודכן.',
    'שתי כותרות חדשות לכיוון החדש.',
  ],
  סטודיו: [
    'פריסה ל-12 גדלים, קבצים סגורים בתיקייה.',
    'התיקונים בוצעו בכל הגדלים.',
    'פריסה להמשך הקמפיין, כולל גדלי שילוט.',
  ],
  מושיין: ['סרטון 15 שניות בשתי גרסאות.', 'הסרטון קוצר ל-10 שניות והלוגו הוקדם.'],
  'דיגיטל · AI': ['שש וריאציות ויזואל ברזולוציה מלאה.', 'התיקונים בוצעו, נוספה צמחייה והברק הופחת.'],
  'יוצרי תוכן': ['שלושה פוסטים ושלושה סטוריז, כולל טקסטים.', 'התכנים עודכנו לפי ההערות.'],
  'מנהל סושיאל': ['גאנט חודשי מלא, 18 עליות.'],
  'מנהל קריאייטיב': ['הקו המנחה לקונספט ושני כיווני כותרת.'],
};

export const helper_174 = (e) => helper_170(value_75.now(), () => workdayAt(e >= 2 ? e - 1 : e));

export const helper_175 = (e, t) =>
  (e.members.find((e) => e.id === t)?.name || USERS[t]?.full || t).split(' ')[0];

export function studioFn_2(e, t, n, r, i) {
  let a = helper_173(n.team),
    o = a.map(([e]) => e),
    s = ['studio', 'motion', 'digital-ai', 'ai'].includes(n.kind),
    c = ACCOUNTS.find((e) => accountClients(e).includes(n.client)) || 'account';
  return {
    ...newBrief(t),
    client: n.client,
    title: n.title,
    accountId: c,
    department: s ? 'studio' : 'creative',
    rowDept:
      n.kind === 'ai' ? 'סטודיו AI' : n.kind.startsWith('social') ? 'סושיאל' : s ? 'סטודיו' : 'קריאייטיב',
    topic: ((e, t) => (helper_2(t).some((t) => t.name === e) ? e : 'אלמנטים בודדים'))(
      /גאנט|תוכן לחודש/.test(n.title)
        ? 'גאנט ותוכן שוטף'
        : /AI|וידאו|סרטון|טיזר|אנימציה/.test(n.title) || n.kind === 'motion'
          ? 'וידאו ואודיו'
          : /קמפיין|השקה|השקת/.test(n.title)
            ? 'קמפיין'
            : /מצגת|מכרז/.test(n.title)
              ? 'מכרזים ופיתוח עסקי'
              : /מהלך|מבצע/.test(n.title)
                ? 'מהלך'
                : /שילוט|אריזה|קטלוג|עמדת/.test(n.title)
                  ? 'BTL'
                  : /דיוור|עמוד|באנר|דיגיטל/.test(n.title)
                    ? 'דיגיטל ואינטראקטיב'
                    : 'אלמנטים בודדים',
      n.kind === 'ai' ? 'סטודיו AI' : n.kind.startsWith('social') ? 'סושיאל' : s ? 'סטודיו' : 'קריאייטיב',
    ),
    roles: o,
    roleTasks: Object.fromEntries(o.map((e) => [e, value_78[e.split('#')[0]] || ''])),
    deadline: i,
    background:
      value_80[n.title]?.bg ||
      `${n.title} עבור ${n.client}. שומרים על השפה המותגית ועל המסרים המאושרים, החומרים בתיקייה של הבריף.`,
    deliverables: value_80[n.title]?.deliv || value_77[n.kind],
    materials: value_80[n.title]?.mats || 'לוגו, ספר מותג וצילומי מוצר בתיקייה של הבריף.',
    round: r,
    ...(n.cd
      ? {
          approvers: ['מנהל קריאייטיב'],
        }
      : {}),
    ...(n.sm === 'approve'
      ? {
          approvers: ['מנהלת הסטודיו'],
        }
      : n.sm === 'inform'
        ? {
            informed: ['מנהלת הסטודיו'],
          }
        : {}),
    ...(a.some(([e]) => e.endsWith('#2'))
      ? {
          directions: 2,
        }
      : {}),
  };
}

export function approveFn(e, t, n, r) {
  let i = e,
    a = helper_173(n.team).filter(([, e]) => e),
    o = () => briefAccount(i.briefs.find((e) => e.id === t)),
    s = () => briefTraffic(i.briefs.find((e) => e.id === t)),
    c = () => ({
      ...Object.fromEntries(a),
      ...(n.cd
        ? {
            'approval:מנהל קריאייטיב': n.cd,
          }
        : {}),
      ...(n.sm === 'approve'
        ? {
            'approval:מנהלת הסטודיו': 'studio-manager-demo',
          }
        : n.sm === 'inform'
          ? {
              'informed:מנהלת הסטודיו': 'studio-manager-demo',
            }
          : {}),
    }),
    l = n.rounds,
    u = ['pending', 'placement', 'received'].includes(n.phase)
      ? 0
      : ['completed', 'approved', 'quick'].includes(n.phase)
        ? 2
        : 1,
    d = (e) => u + (l - e) * 3,
    f = (e, t) => helper_170(helper_172(e, 9), () => workdayAt(t) + 'T' + (r % 2 ? '13:00' : '16:00')),
    p = value_81[n.kind] || value_81.creative,
    m = (e) =>
      e
        .replace('{acc}', USERS[o()]?.full.split(' ')[0] || '')
        .replace('{trf}', USERS[s()]?.full.split(' ')[0] || ''),
    h = (e) => (e === 'acc' ? o() : e === 'trf' ? s() : memberUser((e === 'm2' && a[1]?.[1]) || a[0][1]));
  for (let e = 1; e <= l; e++) {
    let u = d(e),
      g = Math.max(0, u - 1),
      _ = e === l;
    if (
      ((i = helper_170(helper_172(u, 9, 15 + (r % 30)), () => {
        if (e === 1)
          return submitBrief(
            i,
            studioFn_2(
              i,
              t,
              n,
              1,
              _
                ? helper_170(value_75.now(), () => workdayAt(n.due) + 'T' + (r % 2 ? '13:00' : '16:00'))
                : f(u, 2),
            ),
          );
        let a = i.briefs.find((e) => e.id === t),
          s = n.labels?.[e - 2] || 'תיקוני לקוח',
          c = rethinkFn_2(a, s, o()),
          l = _
            ? helper_170(value_75.now(), () => workdayAt(n.due) + 'T' + (r % 2 ? '13:00' : '16:00'))
            : f(u, 2),
          d = value_80[n.title],
          p = /תיקונ/.test(s),
          m = p ? d?.fixes?.[Math.min(e - 2, (d.fixes.length || 1) - 1)] : void 0,
          h = m?.fb || value_79[(r + e) % value_79.length];
        return submitBrief(
          i,
          {
            ...c,
            deadline: l,
            deliverables: c.deliverables || d?.deliv || value_77[n.kind],
            materials: c.materials || d?.mats || '',
            clientFeedback: p && s === 'תיקוני לקוח' ? h : void 0,
            roleTasks: Object.fromEntries(
              c.roles.map((e) => {
                let t = e.split('#')[0],
                  n = copyValue_2[t];
                return [e, p ? (n && m?.[n]) || (m ? m.gen : `לתקן לפי המשוב: ${h}`) : value_78[t] || ''];
              }),
            ),
            background: p
              ? m?.gen || 'רק התיקונים מהמשוב - לא משנים את הכיוון שאושר.'
              : d?.next ||
                (/חשיבה|כיוונים/.test(s)
                  ? 'הלקוח מבקש לבחון כיוונים חדשים: פחות מוצר, יותר רגע ואנשים.'
                  : 'ממשיכים מהכיוון שאושר ומרחיבים אותו לפורמטים נוספים.'),
          },
          o(),
        );
      })),
      _ &&
        n.extra === 'share' &&
        (i = helper_170(helper_172(u, 9, 50), () =>
          joinFn(i, t, o(), {
            kind: 'add',
            id: 'account2',
          }),
        )),
      _ && n.phase === 'pending')
    )
      break;
    if (
      ((i = helper_170(helper_172(u, 10, 5), () => approveBrief(i, t, c(), s()))),
      _ && n.phase === 'placement')
    ) {
      i = {
        ...i,
        briefs: i.briefs.map((e) =>
          e.id === t
            ? {
                ...e,
                priorityDate: helper_174(n.due),
              }
            : e,
        ),
      };
      break;
    }
    if (
      ((i = helper_170(helper_172(u, 10, 9), () => confirmBriefPlacement(i, t, s()))),
      _ &&
        (i = {
          ...i,
          briefs: i.briefs.map((e) =>
            e.id === t
              ? {
                  ...e,
                  priorityDate: helper_174(n.due),
                }
              : e,
          ),
        }),
      a.forEach(([, e], r) => {
        (_ && n.phase === 'received' && r === a.length - 1) ||
          ((i = helper_170(helper_172(u, 10, 30 + r * 11), () => viewFn(i, t, memberUser(e)))),
          !(_ && n.phase === 'received') &&
            (i = helper_170(helper_172(u, 10, 36 + r * 11), () => setMemberWorkStatus(i, t, e, 'working'))));
      }),
      _ && n.phase === 'received')
    )
      break;
    let [v, y, b, x] = p[(r + e) % p.length];
    if (a.length) {
      let e = h(v),
        n = y === 'acc' ? o() : s();
      i = helper_170(helper_172(u, 12, 10 + (r % 20)), () => helper_75(i, t, e, n, m(b)));
      let a = i.briefs.find((e) => e.id === t).messages.at(-1).id;
      if (!(_ && (r % 9 == 4 || (y === 'trf' && r % 3 == 0)))) {
        i = helper_170(helper_172(u, 12, 40 + (r % 15)), () =>
          helper_75(i, t, n, e, x, {
            replyTo: a,
          }),
        );
        let o = i.briefs.find((e) => e.id === t).messages.at(-1).id;
        i = helper_170(helper_172(u, 13, 0), () => ({
          ...i,
          briefs: i.briefs.map((n) =>
            n.id === t
              ? {
                  ...n,
                  messages: n.messages.map((t) => (t.id === o ? helper_17(t, e) : t)),
                }
              : n,
          ),
        }));
      }
    }
    let S = a.find(([e]) => e.startsWith('ארט'))?.[1],
      C = a.find(([e]) => e.startsWith('קופירייטרים'))?.[1];
    if (S && C && (r + e) % 2 == 0) {
      let [n, a] = value_82[(r + e) % value_82.length],
        o = helper_68(S, C);
      i = helper_170(helper_172(u, 14, 5), () =>
        helper_75(i, t, memberUser(S), memberUser(C), helper_175(i, C) + ', ' + n, {
          privateKey: o,
        }),
      );
      let s = i.briefs.find((e) => e.id === t).messages.at(-1).id;
      i = helper_170(helper_172(u, 14, 25), () =>
        helper_75(i, t, memberUser(C), memberUser(S), a, {
          privateKey: o,
          replyTo: s,
        }),
      );
    }
    if (
      (_ && ['working', 'frozen'].includes(n.phase)) ||
      ((_ && n.phase === 'mixed' ? a.slice(-1) : a).forEach(([n, r], a) => {
        let o = value_83[n.split('#')[0]] || ['בוצע.'];
        i = helper_170(helper_172(g, 11, 5 + a * 25), () =>
          sendMemberSummary(i, t, r, n, {
            note: '',
            performed: o[(e - 1) % o.length],
            sent: 'הקבצים בפיגמה ובתיקייה של הבריף.',
            links: '',
            info: [],
          }),
        );
      }),
      _ && ['mixed', 'review'].includes(n.phase))
    )
      break;
    let w = (e) =>
      i.briefs
        .find((e) => e.id === t)
        .messages.filter((t) => !t.system && t.summaryStatus === 'pending' && t.recipient === e);
    if (n.cd)
      for (let e of w(memberUser(n.cd)))
        i = helper_170(helper_172(g, 12, 30), () => pendingFn_2(i, t, e.id, memberUser(n.cd)));
    if (_ && n.phase === 'sent') break;
    for (let e of w(o())) i = helper_170(helper_172(g, 14, 10), () => pendingFn_2(i, t, e.id, o()));
    if (_ && n.phase === 'approved') break;
    i = helper_170(helper_172(g, 15, 40), () =>
      finishBrief(
        i,
        t,
        {
          performed: '',
          sent: '',
          links: '',
          notes:
            e === l
              ? 'החומרים נשלחו לבדיקת הלקוח. אם הלקוח מבקש שינויים - סבב תיקונים באותו צוות.'
              : 'נשלח ללקוח, ממתינים למשוב.',
          folderLink: '',
        },
        true,
        s(),
      ),
    );
  }
  return (
    n.extra === 'revision-approved' &&
      ((i = helper_170(helper_172(0, 11, 0), () => {
        let e = i.briefs.find((e) => e.id === t);
        return saveBriefRevision(
          i,
          {
            ...revisionDraft(e),
            deadline: e.deadline,
            deliverables: e.deliverables + ' בנוסף: באנר 300×250 לאתר.',
          },
          true,
          o(),
        );
      })),
      (i = helper_170(helper_172(0, 11, 25), () =>
        approveBriefRevision(
          i,
          t,
          {
            ...i.briefs.find((e) => e.id === t).assignees,
          },
          s(),
        ),
      ))),
    n.extra === 'revision' &&
      (i = helper_170(helper_172(0, 13, 20), () => {
        let e = i.briefs.find((e) => e.id === t);
        return saveBriefRevision(
          i,
          {
            ...revisionDraft(e),
            deliverables: e.deliverables + ' בנוסף: גרסת סטורי 9:16 לכל כיוון.',
          },
          true,
          o(),
        );
      })),
    n.phase === 'frozen' &&
      (i = helper_170(helper_172(0, 11), () =>
        setBriefFrozen(i, t, true, 'הלקוח עצר את המהלך עד אישור התקציב.', s()),
      )),
    n.phase === 'quick' &&
      ((i = helper_170(helper_172(0, 9, 40), () =>
        submitBrief(
          i,
          {
            ...studioFn(
              i.briefs.find((e) => e.id === t),
              o(),
            ),
            roleTasks: {
              סטודיו: 'להחליף את הלוגו לגרסה החדשה בכל הגדלים.',
            },
          },
          o(),
        ),
      )),
      (i = helper_170(helper_172(0, 10, 0), () =>
        approveBrief(
          i,
          t,
          {
            סטודיו: 'photoshop-second',
          },
          s(),
        ),
      )),
      (i = helper_170(helper_172(0, 10, 3), () => confirmBriefPlacement(i, t, s()))),
      (i = helper_170(helper_172(0, 10, 30), () => viewFn(i, t, memberUser('photoshop-second')))),
      (i = helper_170(helper_172(0, 10, 35), () =>
        setMemberWorkStatus(i, t, 'photoshop-second', 'working'),
      ))),
    i
  );
}

export function storyFn() {
  let e = seed(),
    t = {
      version: 1,
      briefs: [],
      members: e.members,
      organization: e.organization,
      nextId: 4320,
      pendingSeen: '',
      storySeed: true,
      demoDeadlinesDealt: 'story',
      demoQuietStart: void 0,
    },
    n = [];
  return (
    creativeValue.forEach((e, r) => {
      let i = 4320 + r;
      try {
        t = approveFn(t, i, e, r);
      } catch (r) {
        (n.push(i + ' ' + e.title + ': ' + r.message),
          (t = {
            ...t,
            briefs: t.briefs.filter((e) => e.id !== i),
          }));
      }
    }),
    n.length && console.warn('[demo-story] stories that stopped:\n' + n.join('\n')),
    (globalThis.__storyFailures = n),
    refreshDemoDeadlines({
      ...t,
      deadlineRefresh: 'demo-day:' + dateAt().slice(0, 10),
    })
  );
}

export const value_84 = '#666';

export const value_85 = '#e85356';

export function Glyph_52({ color = value_84, width = 24.26 }) {
  return (
    <svg
      width={width}
      height={+((width * 22) / 24.26).toFixed(2)}
      viewBox="0 0 24.26 22"
      fill="none"
      stroke={color}
      strokeWidth="1.50051"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.1301 21.1548C17.1149 21.1548 21.1558 17.1139 21.1558 12.1292C21.1558 7.14443 17.1149 3.10352 12.1301 3.10352C7.14541 3.10352 3.10449 7.14443 3.10449 12.1292C3.10449 17.1139 7.14541 21.1548 12.1301 21.1548Z" />
      <path d="M12.1299 7.61523V12.1281L14.3863 14.3845" />
      <path d="M4.23227 0.845703L0.847656 4.23032" />
      <path d="M23.412 4.23032L20.0273 0.845703" />
      <path d="M5.78962 18.5586L3.10449 21.1535" />
      <path d="M18.4932 18.5254L21.1557 21.1541" />
    </svg>
  );
}

export function Glyph_53({ color = value_84, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.99993 10C5.99993 8.40874 6.63208 6.8826 7.7573 5.75737C8.88253 4.63215 10.4087 4 12 4C13.5913 4 15.1174 4.63215 16.2427 5.75737C17.3679 6.8826 18 8.40874 18 10C18 13.5001 19.2 15.3001 20 16.2001C20.3 16.5001 20.1 17.0001 19.7 17.0001H4.29992C3.89991 17.0001 3.69991 16.5001 3.99991 16.2001C4.79992 15.3001 5.99993 13.5001 5.99993 10Z" />
      <path d="M10 20C10 20.5304 10.2107 21.0391 10.5858 21.4142C10.9609 21.7893 11.4696 22 12 22C12.5305 22 13.0392 21.7893 13.4142 21.4142C13.7893 21.0391 14 20.5304 14 20" />
    </svg>
  );
}

export function Glyph_54({ color = value_84, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={(1.5 * 24) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.1254 4.19922H3.87539C2.43945 4.19922 1.27539 5.36328 1.27539 6.79922V17.1992C1.27539 18.6352 2.43945 19.7992 3.87539 19.7992H20.1254C21.5613 19.7992 22.7254 18.6352 22.7254 17.1992V6.79922C22.7254 5.36328 21.5613 4.19922 20.1254 4.19922Z" />
      <path d="M2.25 5.5L12 12.65L21.75 5.5" />
    </svg>
  );
}

export function Glyph_55({ color = value_84, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke={color}
      strokeWidth={(1.5 * 20) / size}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 13a2 2 0 0 1-2 2H5l-4 4V3a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z" />
    </svg>
  );
}

export function RbUdotGlyph({ className = 'rb-udot' }) {
  return (
    <svg className={className} width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
      <circle cx="4" cy="4" r="3.75" fill={value_85} stroke="#F4F4F4" strokeWidth="0.5" />
    </svg>
  );
}

export function RbTiconView({ view }) {
  return (
    <span className={'rb-ticon is-' + view} aria-hidden="true">
      {view === 'inbox' ? (
        <Glyph_54 color={value_85} size={22} />
      ) : view === 'chats' ? (
        <Glyph_55 color={value_85} />
      ) : view === 'updates' ? (
        <Glyph_53 color={value_85} />
      ) : (
        <Glyph_52 color={value_85} width={22.1} />
      )}
    </span>
  );
}

export const value_86 = {
  stroke: '#666666',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const value_87 = {
  ...value_86,
  strokeWidth: 1,
  strokeMiterlimit: 10,
};

export function RbHglyphView() {
  return (
    <svg className="rb-hglyph" width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
      <path
        {...value_87}
        d="M15.9837 13.912H3.01625C2.337 13.912 1.78125 13.4753 1.78125 12.9415V2.75171C1.78125 2.21796 2.337 1.78125 3.01625 1.78125H15.9837C16.663 1.78125 17.2188 2.21796 17.2188 2.75171V12.9415C17.2188 13.4753 16.663 13.912 15.9837 13.912Z"
      />
      <path
        {...value_87}
        fill="#666666"
        d="M3.01625 17.22H15.9838C16.663 17.22 17.2188 17.1803 17.2188 17.1318V16.2054C17.2188 16.1569 16.663 16.1172 15.9838 16.1172H3.01625C2.337 16.1172 1.78125 16.1569 1.78125 16.2054V17.1318C1.78125 17.1803 2.337 17.22 3.01625 17.22Z"
      />
    </svg>
  );
}

export function RbHglyphView_2() {
  return (
    <svg className="rb-hglyph" width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
      <path
        {...value_87}
        fill="#666666"
        d="M15.9838 2.88404H3.01625C2.337 2.88404 1.78125 2.84434 1.78125 2.79582V1.86947C1.78125 1.82095 2.337 1.78125 3.01625 1.78125H15.9838C16.663 1.78125 17.2187 1.82095 17.2187 1.86947V2.79582C17.2187 2.84434 16.663 2.88404 15.9838 2.88404Z"
      />
      <path
        {...value_87}
        d="M15.9837 17.2206H3.01625C2.337 17.2206 1.78125 16.7839 1.78125 16.2501V6.0603C1.78125 5.52655 2.337 5.08984 3.01625 5.08984H15.9837C16.663 5.08984 17.2188 5.52655 17.2188 6.0603V16.2501C17.2188 16.7839 16.663 17.2206 15.9837 17.2206Z"
      />
    </svg>
  );
}

export function RbHglyphView_3() {
  return (
    <svg className="rb-hglyph" width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
      <path
        {...value_87}
        d="M15.9837 8.39783H3.01625C2.337 8.39783 1.78125 8.15963 1.78125 7.8685V2.31058C1.78125 2.01945 2.337 1.78125 3.01625 1.78125H15.9837C16.663 1.78125 17.2188 2.01945 17.2188 2.31058V7.8685C17.2188 8.15963 16.663 8.39783 15.9837 8.39783Z"
      />
      <path
        {...value_87}
        d="M15.9837 17.2201H3.01625C2.337 17.2201 1.78125 16.9819 1.78125 16.6908V11.1328C1.78125 10.8417 2.337 10.6035 3.01625 10.6035H15.9837C16.663 10.6035 17.2188 10.8417 17.2188 11.1328V16.6908C17.2188 16.9819 16.663 17.2201 15.9837 17.2201Z"
      />
    </svg>
  );
}

export function RbHglyphView_4({ to: e }) {
  return (
    <svg className="rb-hglyph" width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
      {e === 'chats' ? (
        <path
          {...value_86}
          d="M17.2227 12.0741C17.2227 12.5292 17.0419 12.9657 16.7201 13.2876C16.3982 13.6094 15.9617 13.7902 15.5066 13.7902H5.20983L1.77759 17.2225V3.49347C1.77759 3.03832 1.95839 2.60182 2.28023 2.27998C2.60206 1.95815 3.03857 1.77734 3.49371 1.77734H15.5066C15.9617 1.77734 16.3982 1.95815 16.7201 2.27998C17.0419 2.60182 17.2227 3.03832 17.2227 3.49347V12.0741Z"
        />
      ) : e === 'inbox' ? (
        <>
          <path
            {...value_86}
            d="M3.70481 3.93555H15.2953C16.3195 3.93555 17.1497 4.76582 17.1497 5.79002V13.2079C17.1497 14.2321 16.3195 15.0624 15.2953 15.0624H3.70481C2.68062 15.0624 1.85034 14.2321 1.85034 13.2079V5.79002C1.85034 4.76582 2.68062 3.93555 3.70481 3.93555Z"
          />
          <path {...value_86} d="M2.54541 4.86328L9.49968 9.96308L16.454 4.86328" />
        </>
      ) : e === 'reminders' ? (
        <>
          <path
            {...value_86}
            d="M16.1566 10.3318C16.1566 14.0079 13.1766 16.9879 9.50052 16.9879C5.82449 16.9879 2.84448 14.0079 2.84448 10.3318C2.84448 6.65579 5.82449 3.67578 9.50052 3.67578C13.1766 3.67578 16.1566 6.65579 16.1566 10.3318Z"
          />
          <path {...value_86} d="M9.5 7.00391V10.3323L11.1642 11.9965" />
          <path {...value_86} d="M3.67646 2.01172L1.18018 4.508" />
          <path {...value_86} d="M17.82 4.508L15.3237 2.01172" />
          <path {...value_86} d="M4.82462 15.0742L2.84424 16.988" />
          <path {...value_86} d="M14.1926 15.0488L16.1564 16.9876" />
        </>
      ) : (
        <>
          <path
            {...value_86}
            d="M4.35384 6.92718C4.35384 5.5624 4.896 4.25351 5.86105 3.28846C6.8261 2.32341 8.13499 1.78125 9.49977 1.78125C10.8646 1.78125 12.1734 2.32341 13.1385 3.28846C14.1035 4.25351 14.6457 5.5624 14.6457 6.92718C14.6457 9.92898 15.6749 11.4728 16.361 12.2446C16.6183 12.5019 16.4468 12.9308 16.1037 12.9308H2.89583C2.55277 12.9308 2.38124 12.5019 2.63853 12.2446C3.32466 11.4728 4.35384 9.92898 4.35384 6.92718Z"
          />
          <path
            {...value_86}
            d="M7.78516 15.5039C7.78516 15.9588 7.96588 16.3951 8.28756 16.7168C8.60924 17.0385 9.04554 17.2192 9.50047 17.2192C9.9554 17.2192 10.3917 17.0385 10.7134 16.7168C11.0351 16.3951 11.2158 15.9588 11.2158 15.5039"
          />
        </>
      )}
    </svg>
  );
}

export function RbHdotView({ to: e, dot }) {
  return (
    <>
      <RbHglyphView_4 to={e} />
      {dot && (
        <svg className="rb-hdot" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <circle cx="4" cy="4" r="4" fill={value_85} />
        </svg>
      )}
    </>
  );
}

export function RbHglyphView_5() {
  return (
    <svg className="rb-hglyph" width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
      <path {...value_86} d="M2.55176 4.86719H16.4482" />
      <path
        {...value_86}
        d="M6.41187 4.86739V3.32334C6.41187 2.91384 6.57454 2.5211 6.86411 2.23154C7.15367 1.94197 7.54641 1.7793 7.95591 1.7793H11.044C11.4535 1.7793 11.8462 1.94197 12.1358 2.23154C12.4254 2.5211 12.5881 2.91384 12.5881 3.32334V4.86739"
      />
      <path
        {...value_86}
        d="M14.9043 4.86719V15.6755C14.9043 16.085 14.7416 16.4778 14.452 16.7673C14.1625 17.0569 13.7697 17.2196 13.3602 17.2196H5.63999C5.23049 17.2196 4.83775 17.0569 4.54819 16.7673C4.25862 16.4778 4.09595 16.085 4.09595 15.6755V4.86719"
      />
      <path {...value_86} d="M7.9563 8.72852V13.3607" />
      <path {...value_86} d="M11.0447 8.72852V13.3607" />
    </svg>
  );
}

export function Glyph_56({ size = 21 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 21 21"
      fill="none"
      stroke="#666"
      strokeWidth="1.28"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.57 5.14H18" />
      <path d="M6.86 5.14V3.43c0-.45.18-.89.5-1.21.32-.32.76-.5 1.21-.5H12c.45 0 .89.18 1.21.5.32.32.5.76.5 1.21v1.71" />
      <path d="M16.29 5.14v12c0 .45-.18.89-.5 1.21-.32.32-.76.5-1.21.5H6c-.45 0-.89-.18-1.21-.5-.32-.32-.5-.76-.5-1.21v-12" />
      <path d="M8.57 9.43v5.14M12 9.43v5.14" />
    </svg>
  );
}

export let value_88 = 0;

export let value_89 = null;

export function fdIcontipFn() {
  let e = document.createElement('div');
  ((e.className = 'fd-icontip'), e.setAttribute('role', 'tooltip'), (e.dir = 'rtl'));
  let t = null,
    n = () => {
      ((t = null), e.remove());
    },
    r = (r, i) => {
      let a = r.dataset.icontip;
      if (!a || r.getAttribute('aria-expanded') === 'true') {
        n();
        return;
      }
      if ('icontipLabel' in r.dataset) {
        let e = r.querySelector('.tip-label');
        if (e && e.getClientRects().length) {
          n();
          return;
        }
      }
      ((t = r),
        (e.textContent = a),
        e.classList.toggle('is-long', 'icontipLong' in r.dataset),
        (e.style.maxWidth = r.dataset.icontipW ? r.dataset.icontipW + 'px' : ''),
        document.body.appendChild(e));
      let o =
          r.dataset.icontipAt === 'pointer' && i !== void 0
            ? {
                left: i,
                width: 0,
                top: r.getBoundingClientRect().top,
              }
            : (r.querySelector('svg') || r).getBoundingClientRect(),
        s = e.offsetWidth;
      if (r.dataset.icontipAt === 'left') {
        let t = r.getBoundingClientRect();
        e.style.left = Math.round(t.left - 8 - s) + 'px';
        let n = (r.querySelector('svg') || r).getBoundingClientRect();
        e.style.top = Math.round(n.top + n.height / 2 - e.offsetHeight / 2) + 'px';
        return;
      }
      // data-icontip-align-left: the tooltip's left edge sits on the left edge of a sibling
      // (selector value) or of the element itself, so it stays inside the window (Figma H2e).
      let al = 'icontipAlignLeft' in r.dataset;
      let ae = al && r.dataset.icontipAlignLeft ? r.parentElement?.querySelector(r.dataset.icontipAlignLeft) : null;
      ((e.style.left =
        (al ? Math.round((ae || r).getBoundingClientRect().left) : Math.round(o.left + o.width / 2 - s / 2)) + 'px'),
        (e.style.top = Math.round(o.top - 6 - e.offsetHeight) + 'px'));
    },
    i = (e) => {
      if (e.pointerType === 'touch') return;
      let i = e.target?.closest?.('[data-icontip]');
      i !== t && (i ? r(i, e.clientX) : n());
    },
    a = (e) => {
      if (!t) return;
      let r = e.relatedTarget;
      (!r || !t.contains(r)) && n();
    };
  return (
    document.addEventListener('pointerover', i),
    document.addEventListener('pointerout', a),
    document.addEventListener('pointerdown', n, true),
    window.addEventListener('scroll', n, true),
    () => {
      (document.removeEventListener('pointerover', i),
        document.removeEventListener('pointerout', a),
        document.removeEventListener('pointerdown', n, true),
        window.removeEventListener('scroll', n, true),
        n());
    }
  );
}

export function helper_176() {
  useEffect(
    () => (
      value_88++ === 0 && (value_89 = fdIcontipFn()),
      () => {
        --value_88 === 0 && value_89 && (value_89(), (value_89 = null));
      }
    ),
    [],
  );
}

export function RailExpandView({ onConfirm, small = false, heading = false }) {
  let [r, i] = useState(false),
    a = useRef(null),
    o = () => {
      (i(false), a.current?.focus());
    };
  return (
    useEffect(() => {
      if (!r) return;
      let e = (e) => {
        e.key === 'Escape' && o();
      };
      return (document.addEventListener('keydown', e), () => document.removeEventListener('keydown', e));
    }, [r]),
    (
      <>
        <button
          ref={a}
          type="button"
          className={'rail-expand fd-rail-clear' + (small ? ' is-small' : '')}
          aria-label="למחוק את כל העדכונים"
          aria-haspopup="dialog"
          aria-expanded={r}
          data-icontip="למחוק הכל"
          onClick={(e) => {
            (e.stopPropagation(), i(true));
          }}
        >
          {heading ? <RbHglyphView_5 /> : <Glyph_56 size={small ? 18 : 21} />}
        </button>
        {r &&
          createPortal(
            <NbwBackdropView
              title="למחוק את כל העדכונים?"
              width={440}
              text="העדכונים יימחקו מהתיבה, ולא יהיה אפשר לשחזר אותם."
              onClose={o}
              actions={[
                {
                  label: 'כן, למחוק הכל',
                  primary: true,
                  onClick: () => {
                    (i(false), onConfirm());
                  },
                },
                {
                  label: 'לא, לא למחוק',
                  onClick: o,
                },
              ]}
            />,
            document.body,
          )}
      </>
    )
  );
}

export function RecoveredView_4({
  className,
  ariaLabel,
  tip,
  title: r,
  text,
  no: a,
  yes,
  onConfirm,
  children,
}) {
  let [l, u] = useState(false),
    d = useRef(null),
    p = () => {
      (u(false),
        d.current?.focus({
          preventScroll: true,
        }));
    };
  return (
    useEffect(() => {
      if (!l) return;
      let e = (e) => {
        e.key === 'Escape' && p();
      };
      return (document.addEventListener('keydown', e), () => document.removeEventListener('keydown', e));
    }, [l]),
    (
      <>
        <button
          ref={d}
          type="button"
          className={className}
          aria-label={ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={l}
          data-icontip={tip}
          onClick={(e) => {
            (e.stopPropagation(), u(true));
          }}
        >
          {children}
        </button>
        {l &&
          createPortal(
            <NbwBackdropView
              title={r}
              text={text}
              onClose={p}
              actions={[
                {
                  label: yes,
                  primary: true,
                  onClick: () => {
                    (u(false), onConfirm());
                  },
                },
                {
                  label: a,
                  onClick: p,
                },
              ]}
            />,
            document.body,
          )}
      </>
    )
  );
}
