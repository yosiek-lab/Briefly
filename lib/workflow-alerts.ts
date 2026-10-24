import {memberPlanDate,planDay} from './work-planning.ts';
import {
  briefAccount, briefTraffic, currentMemberSummaries, isSystemMessage,
  memberReviewNeedsApproval, messageResolvedFor, messageTargets,
  pendingBriefAssignment, priorityBucket,
  roleStatus, userMember,
  type Brief, type DemoState, type UserId,
} from './briefly.ts';

// These are in-app reminders. All times are evaluated against the office clock in Israel.
export const WORKFLOW_ALERT_SETTINGS = {
  hoursBeforeDeadlineToCheckStart: 4,
  latestStartCheckHour: 14,
  earliestStartCheckHour: 9,
  minutesBeforeDeadlineToCheckProgress: 60,
  minutesForAssignmentReceipt: 60,
  minutesForStudioApproval: 120,
  minutesForTrafficClose: 60,
  minutesForAccountFollowup: 240,
  hoursBeforeDeadlineToCheckFreeze: 24,
  minutesForMessageReply: 120,
  minutesForUrgentMessageReply: 30,
  minutesForManagerEscalation: 240,
  minutesForBriefApproval: 120,
  minutesForUrgentBriefApproval: 30,
  minutesForAccountTrafficFollowup: 240,
} as const;

export type WorkflowAlertKind =
  | 'late-plan' | 'unstarted-today' | 'unfinished-soon' | 'unread-assignment'
  | 'unavailable-worker' | 'frozen-near-deadline' | 'studio-approval-delay'
  | 'ready-to-close' | 'account-followup' | 'account-completion'
  | 'message-no-reply' | 'message-slow-reply' | 'brief-approval-delay'
  | 'account-awaiting-traffic' | 'account-awaiting-reply'
  | 'manager-upcoming-absence' | 'sick-worker-urgent' | 'manager-sick-worker' | 'upcoming-absence';
export interface WorkflowAlert {
  key: string;
  briefId: number;
  kind: WorkflowAlertKind;
  title: string;
  text: string;
  urgent: boolean;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
function officeClock(now: Date) {
  const values = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map(part => [part.type, part.value]));
  return {
    day: `${values.year}-${values.month}-${values.day}`,
    minutes: Number(values.hour) * 60 + Number(values.minute),
  };
}
function eventAge(value: string | undefined, now: Date) {
  if (!value) return -1;
  const at = Date.parse(value);
  return Number.isFinite(at) ? now.getTime() - at : -1;
}
function assignees(state: DemoState, brief: Brief, roles: string[]) {
  return [...new Set(roles.map(role => state.members.find(m => m.id === brief.assignees[role])?.name || role))];
}
function activeWork(brief: Brief) {
  return brief.stage === 'active' && !brief.frozen && !brief.splitIds?.length;
}
function sickToday(member: DemoState['members'][number], day: string) {
  return !member.active && member.reason === 'מחלה' || member.absences.some(item =>
    item.type === 'מחלה' && item.from && item.from <= day && (!item.to || day <= item.to));
}
function waitingOnMember(state: DemoState, brief: Brief, memberId: string) {
  const userId = state.organization?.users.find(user => user.memberId === memberId)?.id;
  const aliases = [memberId, userId].filter(Boolean) as string[];
  const unanswered = brief.messages.filter(message => !isSystemMessage(message) && message.kind !== 'brief-assignment' &&
    !aliases.includes(message.author) && aliases.some(target => messageTargets(message).includes(target) && !messageResolvedFor(message, target))).length;
  return unanswered + Number(memberReviewNeedsApproval(brief, memberId));
}
// Response clocks run Sunday–Thursday, 09:00–18:00 in Israel. Overnight and weekends do not count.
export function officeWorkMinutes(from: string, now: Date) {
  const sent = Date.parse(from);
  if (!Number.isFinite(sent) || sent >= now.getTime()) return 0;
  const first = officeClock(new Date(sent)).day;
  const last = officeClock(now).day;
  let day = Date.parse(first + 'T00:00:00Z');
  const endDay = Date.parse(last + 'T00:00:00Z');
  let elapsed = 0;
  // Older messages already exceed every escalation threshold; this bounds the work per render.
  for (let i = 0; day <= endDay && i < 14; i++, day += 86_400_000) {
    const d = new Date(day);
    if (d.getUTCDay() === 5 || d.getUTCDay() === 6) continue;
    const midday = new Date(day + 12 * HOUR);
    const localMidday = officeClock(midday);
    const offset = localMidday.minutes - 12 * 60 +
      (Date.parse(localMidday.day + 'T00:00:00Z') - day) / MINUTE;
    const start = day + (9 * 60 - offset) * MINUTE;
    const end = day + (18 * 60 - offset) * MINUTE;
    elapsed += Math.max(0, Math.min(now.getTime(), end) - Math.max(sent, start)) / MINUTE;
  }
  return elapsed;
}

/** A derived alert disappears when its condition is fixed. No chat message or reply is created. */
export function workflowAlerts(state: DemoState, viewer: UserId, now = new Date(), managerOverview = false): WorkflowAlert[] {
  const alerts: WorkflowAlert[] = [];
  const {day: today, minutes: nowMinutes} = officeClock(now);
  const tomorrow = new Date(Date.parse(today + 'T00:00:00Z') + 86_400_000).toISOString().slice(0, 10);
  const viewerRole = state.organization?.users.find(user => user.id === viewer)?.role;
  const sickGroups = new Map<string, {name:string;briefIds:number[];pending:boolean}>();
  const add = (brief: Brief, kind: WorkflowAlertKind, text: string, urgent = false, detail = '') => {
    alerts.push({key: `workflow:${kind}:${brief.id}:${brief.round}:${brief.deadline}:${brief.priorityDate || ''}:${detail}`,
      briefId: brief.id, kind, title: `${brief.client} · ${brief.title}`, text, urgent});
  };

  for (const brief of state.briefs) {
    if (brief.splitIds?.length || ['closed', 'draft'].includes(brief.stage)) continue;
    if ((viewerRole === 'traffic' || viewerRole === 'trafficManager') && brief.stage === 'completed') continue;
    const traffic = briefTraffic(brief) === viewer || viewerRole === 'trafficManager' && managerOverview;
    const account = briefAccount(brief) === viewer || viewerRole === 'accountManager' && managerOverview;
    const dueDay = brief.deadline.slice(0, 10);
    const dueMinute = Number(brief.deadline.slice(11, 13)) * 60 + Number(brief.deadline.slice(14, 16));
    const dueToday = dueDay === today;
    const minutesUntilDue = (Date.parse(dueDay + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / MINUTE + dueMinute - nowMinutes;
    const dueSoon = Number.isFinite(minutesUntilDue) && minutesUntilDue <= WORKFLOW_ALERT_SETTINGS.hoursBeforeDeadlineToCheckFreeze * 60;
    const planned = Object.values(brief.assignees).includes(userMember(viewer))?memberPlanDate(brief,userMember(viewer)):Object.values(brief.assignees).map(id=>memberPlanDate(brief,id)).sort().at(-1)||brief.priorityDate?.slice(0,10);
    const waiting = brief.roles.filter(role => brief.assignees[role] && roleStatus(brief, role) === 'waiting');
    const working = brief.roles.filter(role => brief.assignees[role] && roleStatus(brief, role) === 'working');
    const approvalTime = brief.revision?.status === 'pending' ? brief.revision.submittedAt :
      brief.stage === 'pending' ? [...brief.history].reverse().find(item => /שלח|נשלח|השלמות/.test(item.text))?.time || brief.history.at(-1)?.time : undefined;
    if (traffic && approvalTime && (brief.stage === 'pending' || brief.revision?.status === 'pending')) {
      const urgentApproval = Number.isFinite(minutesUntilDue) && minutesUntilDue <= 4 * 60;
      const waited = officeWorkMinutes(approvalTime, now);
      if (waited >= (urgentApproval ? WORKFLOW_ALERT_SETTINGS.minutesForUrgentBriefApproval : WORKFLOW_ALERT_SETTINGS.minutesForBriefApproval))
        add(brief, 'brief-approval-delay', `הבריף ממתין לאישור של ${state.organization?.users.find(user => user.id === briefTraffic(brief))?.name || 'הטראפיק'} כבר ${waited >= 120 ? 'יותר משעתיים עבודה' : waited >= 60 ? 'יותר משעת עבודה' : 'יותר מחצי שעת עבודה'}. כדאי לבדוק ולשבץ את הצוות.`, urgentApproval, approvalTime);
    }
    if (account && approvalTime && (brief.stage === 'pending' || brief.revision?.status === 'pending') &&
      officeWorkMinutes(approvalTime, now) >= WORKFLOW_ALERT_SETTINGS.minutesForAccountTrafficFollowup)
      add(brief, 'account-awaiting-traffic', `הבריף ששלחת ל${state.organization?.users.find(user => user.id === briefTraffic(brief))?.name || 'הטראפיק'} עדיין ממתין לבדיקה ולאישור. כדאי לברר אם חסר משהו.`, false, approvalTime);

    if (traffic && activeWork(brief)) {
      if (planned && planned > dueDay && brief.work !== 'done')
        add(brief, 'late-plan', `הדדליין לפני יום העבודה המתוכנן (${planDay(planned)}). כדאי להעביר את המשימה למועד מוקדם יותר או לתאם דדליין חדש.`, true, planned);

      const startCheck = Math.max(WORKFLOW_ALERT_SETTINGS.earliestStartCheckHour * 60,
        Math.min(WORKFLOW_ALERT_SETTINGS.latestStartCheckHour * 60,
          dueMinute - WORKFLOW_ALERT_SETTINGS.hoursBeforeDeadlineToCheckStart * 60));
      if (dueToday && Number.isFinite(dueMinute) && nowMinutes >= startCheck && waiting.length)
        add(brief, 'unstarted-today', `הדדליין היום ב-${brief.deadline.slice(11, 16)}, אבל ${assignees(state, brief, waiting).join(' ו-')} עדיין לא התחיל/ה עבודה.`, true, waiting.join('|'));
      if (dueToday && working.length && nowMinutes >= dueMinute - WORKFLOW_ALERT_SETTINGS.minutesBeforeDeadlineToCheckProgress)
        add(brief, 'unfinished-soon', `הדדליין היום ב-${brief.deadline.slice(11, 16)} והעבודה של ${assignees(state, brief, working).join(' ו-')} עדיין בעיצומה. כדאי לבדוק מה נדרש למסירה.`, true, working.join('|'));

      const unread = [...new Set(Object.values(brief.assignees))].flatMap(id => {
        const notice = pendingBriefAssignment(brief, id);
        return notice && eventAge(notice.time, now) >= WORKFLOW_ALERT_SETTINGS.minutesForAssignmentReceipt * MINUTE
          ? [{id, notice}] : [];
      });
      if (unread.length) add(brief, 'unread-assignment', `${unread.map(({id}) => state.members.find(m => m.id === id)?.name || id).join(' ו-')} טרם אישר/ה קבלת הבריף. כדאי לוודא שהמשימה הגיעה.`, false, unread.map(({notice}) => notice.id).join('|'));

      const sick = [...new Set([...Object.values(brief.assignees), brief.studioReview?.reviewer, ...Object.values(brief.approverAssignments || {})].filter(Boolean))].flatMap(id => {
        if (!id) return [];
        const member = state.members.find(person => person.id === id);
        if (!member || !sickToday(member, today)) return [];
        const pending = waitingOnMember(state, brief, id);
        const hasWork = brief.roles.some(role => brief.assignees[role] === id && roleStatus(brief, role) !== 'done');
        return pending || hasWork && (dueDay <= tomorrow || planned && planned <= tomorrow) ? [{id,name:member.name,pending}] : [];
      });
      for (const person of sick) {
        const group=sickGroups.get(person.id)||{name:person.name,briefIds:[],pending:false};
        group.briefIds.push(brief.id);group.pending ||= person.pending>0;
        sickGroups.set(person.id,group);
      }

      const unavailable = [...new Set(Object.values(brief.assignees))].flatMap(id => {
        const member = state.members.find(m => m.id === id);
        const workDay = planned || today;
        if (!member || !brief.roles.some(role => brief.assignees[role] === id && roleStatus(brief, role) !== 'done')) return [];
        if (sick.some(person => person.name === member.name)) return [];
        const absence = member.absences.find(item => item.from && item.from <= workDay && (!item.to || workDay <= item.to));
        return absence || !member.active && workDay === today ? [{name:member.name,reason:absence?.type || member.reason}] : [];
      });
      if (unavailable.length) add(brief, 'unavailable-worker',
        `המשימה מתוכננת ל${planned === tomorrow ? 'מחר' : planned === today ? 'היום' : 'יום שבו אין זמינות'}, אבל ${unavailable.map(person => person.name + (person.reason === 'חופשה' ? ' בחופשה' : person.reason === 'מחלה' ? ' במחלה' : ' לא זמין/ה')).join(' ו-')}. כדאי להעביר את המשימה או לשנות את השיבוץ.`,
        true, unavailable.map(person => person.name + person.reason).join('|'));

      if (brief.studioReview?.status === 'pending' &&
        eventAge(brief.studioReview.submittedAt, now) >= WORKFLOW_ALERT_SETTINGS.minutesForStudioApproval * MINUTE)
        add(brief, 'studio-approval-delay', `ביצוע הסטודיו ממתין לאישור של ${state.members.find(m => m.id === brief.studioReview?.reviewer)?.name || 'הגורם המאשר'} כבר יותר משעתיים.`, false, brief.studioReview.submittedAt);

      const summaries = currentMemberSummaries(brief);
      const complete = brief.roles.length > 0 && brief.roles.every(role => brief.assignees[role] && roleStatus(brief, role) === 'done' && summaries.some(summary => summary.role === role));
      if (complete && brief.studioReview?.status !== 'pending' &&
        eventAge(summaries.map(summary => summary.savedAt).sort().at(-1), now) >= WORKFLOW_ALERT_SETTINGS.minutesForTrafficClose * MINUTE)
        add(brief, 'ready-to-close', 'כל סיכומי הביצוע הוגשו. הבריף עדיין ממתין לסגירת הטראפיק ולהעברה לניהול הלקוח.', false);
    }

    if (traffic && brief.stage === 'active' && brief.frozen && dueSoon)
      add(brief, 'frozen-near-deadline', `הבריף מוקפא והדדליין שלו ${dueToday ? 'היום' : 'בתוך 24 שעות או כבר חלף'}. כדאי לתאם מועד חדש או להסיר את העיכוב.`, true);

    if (account && brief.stage === 'returned' && brief.completionRequest &&
      eventAge(brief.completionRequest.requestedAt, now) >= WORKFLOW_ALERT_SETTINGS.minutesForAccountFollowup * MINUTE)
      add(brief, 'account-followup', 'ההשלמות שביקשה הטראפיק עדיין לא נשלחו בחזרה. כדאי לברר מה חסר כדי לקדם את הבריף.', false, brief.completionRequest.requestedAt);
    if (account && brief.stage === 'completed' && brief.completion &&
      eventAge(brief.completion.finishedAt, now) >= WORKFLOW_ALERT_SETTINGS.minutesForAccountFollowup * MINUTE)
      add(brief, 'account-completion', 'הבריף הועבר מהטראפיק ועדיין ממתין להמשך טיפול מול הלקוח.', false, brief.completion.finishedAt);

    if (brief.stage === 'completed') continue;
    const managerTargets = managerOverview && state.organization?.users.filter(user => user.active && (
      viewerRole === 'trafficManager' && user.role === 'traffic' ||
      viewerRole === 'accountManager' && user.role === 'account' ||
      viewerRole === 'studioManager' && state.organization?.teams.some(team => team.managerId === viewer && team.id === user.teamId)
    )).map(user => user.id) || [];
    const messageOrder = [...brief.messages].sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
    const alertedRecipients = new Set<string>();
    for (const message of messageOrder) {
      if (isSystemMessage(message) || message.kind === 'brief-assignment' || message.kind === 'brief-receipt' || message.author === viewer) continue;
      for (const target of messageTargets(message)) {
        if (messageResolvedFor(message, target)) continue;
        const recipient = state.organization?.users.find(user => user.id === target || user.memberId === target);
        const recipientId = recipient?.id || target;
        if (alertedRecipients.has(recipientId)) continue;
        const forMe = target === viewer || target === userMember(viewer) || recipientId === viewer;
        const forManager = managerTargets.includes(recipientId);
        if (!forMe && !forManager) continue;
        const urgent = dueToday && Number.isFinite(minutesUntilDue) && minutesUntilDue <= 4 * 60;
        const elapsed = officeWorkMinutes(message.time, now);
        const threshold = urgent ? WORKFLOW_ALERT_SETTINGS.minutesForUrgentMessageReply : WORKFLOW_ALERT_SETTINGS.minutesForMessageReply;
        if (elapsed < threshold) continue;
        if (forManager && !forMe && elapsed < WORKFLOW_ALERT_SETTINGS.minutesForManagerEscalation) continue;
        const hours = Math.floor(elapsed / 60);
        const duration = hours ? `כבר יותר מ-${hours} שעות עבודה` : `כבר יותר מחצי שעת עבודה`;
        const name = recipient?.name || 'הנמען';
        add(brief, forManager && !forMe ? 'message-slow-reply' : 'message-no-reply',
          forManager && !forMe ? `הודעה של ${name} מחכה למענה ${duration}. כדאי לבדוק אם יש עיכוב.` :
          `הודעה בצ׳אט של הבריף מחכה למענה שלך ${duration}${urgent ? ' והדדליין מתקרב' : ''}.`,
          urgent, `${message.id}:${target}`);
        alertedRecipients.add(recipientId);
      }
    }
    if (account) for (const message of messageOrder) {
      if (message.author !== briefAccount(brief) || isSystemMessage(message) || message.kind === 'brief-assignment') continue;
      if (!messageTargets(message).includes(briefTraffic(brief)) || messageResolvedFor(message, briefTraffic(brief))) continue;
      if (officeWorkMinutes(message.time, now) < WORKFLOW_ALERT_SETTINGS.minutesForAccountTrafficFollowup) continue;
      const accountName = state.organization?.users.find(user => user.id === briefAccount(brief))?.name || 'ניהול הלקוח';
      const trafficName = state.organization?.users.find(user => user.id === briefTraffic(brief))?.name || 'הטראפיק';
      add(brief, 'account-awaiting-reply', `ההודעה ש${viewer === briefAccount(brief) ? 'שלחת' : accountName + ' שלחה'} ל${trafficName} עדיין ממתינה למענה. כדאי לבדוק אם אפשר לקדם את הטיפול.`, false, message.id);
      break;
    }
  }
  for (const [id,group] of sickGroups) alerts.push({
    key:`workflow:sick-worker-urgent:${viewer}:${id}:${today}:${group.briefIds.join(',')}`,
    briefId:group.briefIds[0],kind:'sick-worker-urgent',title:`${group.name} · העברת טיפול`,urgent:true,
    text:`${group.name} בחופשת מחלה ויש ${group.briefIds.length===1?'בריף אחד שדורש טיפול':group.briefIds.length+' בריפים שדורשים טיפול'}${group.pending?', כולל הודעה או אישור שממתינים לתגובה':''}. כדאי להעביר את המשימות הדחופות למחליף או למחליפה.`,
  });
  // Traffic: a general heads-up about people who are away tomorrow and still hold her open tasks.
  if (viewerRole === 'traffic' || viewerRole === 'trafficManager' && managerOverview) for (const member of state.members) {
    if (sickToday(member, today)) continue;
    const absence = member.absences.find(item => item.from && item.from <= tomorrow && (!item.to || tomorrow <= item.to));
    if (!absence) continue;
    const assigned = state.briefs.filter(brief => brief.stage === 'active' && !brief.splitIds?.length &&
      (briefTraffic(brief) === viewer || viewerRole === 'trafficManager') &&
      brief.roles.some(role => brief.assignees[role] === member.id && roleStatus(brief, role) !== 'done'));
    if (!assigned.length) continue;
    const plannedTomorrow = assigned.filter(brief => memberPlanDate(brief, member.id) === tomorrow).length;
    alerts.push({key:`workflow:upcoming-absence:${viewer}:${member.id}:${absence.from}:${absence.to}:${assigned.map(brief => brief.id).join(',')}`,
      briefId:assigned[0].id,kind:'upcoming-absence',title:`${member.name} · ${absence.type === 'יום צילום' ? 'יום צילום' : absence.type || 'היעדרות'} מחר`,urgent:false,
      text:`ל${member.name} ${assigned.length === 1 ? 'יש בריף פתוח אחד' : 'יש ' + assigned.length + ' בריפים פתוחים'}${plannedTomorrow ? `, ${plannedTomorrow === 1 ? 'אחד מהם מתוכנן' : plannedTomorrow + ' מהם מתוכננים'} למחר` : ''}. כדאי לתכנן מחליף או להקדים את העבודה.`});
  }
  for (const team of state.organization?.teams.filter(team => team.managerId === viewer) || []) {
    for (const employee of state.organization?.users.filter(user => user.active && user.teamId === team.id && user.id !== viewer && user.memberId) || []) {
      const member = state.members.find(person => person.id === employee.memberId);
      if (!member) continue;
      if (sickToday(member, today)) {
        const urgent = state.briefs.filter(brief => brief.stage === 'active' && !brief.splitIds?.length && (
          waitingOnMember(state, brief, member.id) > 0 ||
          (brief.deadline.slice(0, 10) <= tomorrow || memberPlanDate(brief,member.id) <= tomorrow) &&
          brief.roles.some(role => brief.assignees[role] === member.id && roleStatus(brief, role) !== 'done')));
        if (urgent.length) alerts.push({key:`workflow:manager-sick-worker:${viewer}:${member.id}:${today}:${urgent.map(brief => brief.id).join(',')}`,
          briefId:urgent[0].id,kind:'manager-sick-worker',title:`${member.name} · העברת עבודה דחופה`,urgent:true,
          text:`${member.name} בחופשת מחלה ויש ${urgent.length} בריפים שדורשים טיפול${urgent.some(brief => waitingOnMember(state, brief, member.id)) ? ', כולל הודעות או אישורים שמחכים לתגובה' : ''}. כדאי להעביר את המשימות למחליף או למחליפה ולעדכן את הטראפיק.`});
      }
      const absence = member?.absences.find(item => item.from && item.from <= tomorrow && (!item.to || tomorrow <= item.to));
      if (!absence || sickToday(member, today)) continue;
      const assigned = state.briefs.filter(brief => brief.stage === 'active' && !brief.splitIds?.length &&
        brief.roles.some(role => brief.assignees[role] === member.id && roleStatus(brief, role) !== 'done'));
      if (!assigned.length) continue;
      const plannedTomorrow = assigned.filter(brief => memberPlanDate(brief,member.id) === tomorrow).length;
      alerts.push({key:`workflow:manager-upcoming-absence:${viewer}:${member.id}:${absence.from}:${absence.to}:${assigned.map(brief => brief.id).join(',')}`,
        briefId:assigned[0].id,kind:'manager-upcoming-absence',title:`${member.name} · היעדרות מחר`,urgent:plannedTomorrow > 0,
        text:`מחר ${member.name} ${absence.type === 'יום צילום' ? 'ביום צילום' : absence.type === 'חופשה' ? 'בחופשה' : absence.type === 'מחלה' ? 'במחלה' : 'לא זמין/ה'}. בטיפולו/ה ${assigned.length} בריפים פעילים${plannedTomorrow ? `, מתוכם ${plannedTomorrow} מתוכננים למחר` : ''}. כדאי להסדיר את המשימות והשיבוץ מראש.`});
    }
  }
  return alerts.sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.briefId - b.briefId);
}
