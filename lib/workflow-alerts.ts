// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { isSystemMessage, messageTargets, messageResolvedFor } from '@/lib/message-rules';
import {
  memberReviewNeedsApproval,
  briefAccount,
  briefTraffic,
  userMember,
  roleStatus,
  helper_62,
  pendingBriefAssignment,
  helper_33,
  helper_60,
  currentMemberSummaries,
  memberUser,
} from '@/lib/briefly';
import { memberPlanDate, planDay } from '@/lib/work-planning';
import { helper_5 } from '@/lib/actions-catalog';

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
};

export const MINUTE = 6e4;

export const HOUR = 60 * MINUTE;

export function officeClock(now) {
  let values = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jerusalem',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return {
    day: `${values.year}-${values.month}-${values.day}`,
    minutes: Number(values.hour) * 60 + Number(values.minute),
  };
}

export function eventAge(e, now) {
  if (!e) return -1;
  let n = Date.parse(e);
  return Number.isFinite(n) ? now.getTime() - n : -1;
}

export function assignees(state, brief, roles) {
  return [
    ...new Set(roles.map((role) => state.members.find((m) => m.id === brief.assignees[role])?.name || role)),
  ];
}

export function activeWork(brief) {
  return brief.stage === 'active' && !brief.frozen && !brief.splitIds?.length;
}

export function sickToday(member, day) {
  return (
    (!member.active && member.reason === 'מחלה') ||
    member.absences.some(
      (item) => item.type === 'מחלה' && item.from && item.from <= day && (!item.to || day <= item.to),
    )
  );
}

export function waitingOnMember(state, brief, memberId) {
  let aliases = [memberId, state.organization?.users.find((user) => user.memberId === memberId)?.id].filter(
    Boolean,
  );
  return (
    brief.messages.filter(
      (message) =>
        !isSystemMessage(message) &&
        message.kind !== 'brief-assignment' &&
        !aliases.includes(message.author) &&
        aliases.some(
          (target) => messageTargets(message).includes(target) && !messageResolvedFor(message, target),
        ),
    ).length + Number(memberReviewNeedsApproval(brief, memberId))
  );
}

export function officeWorkMinutes(e, now) {
  let sent = Date.parse(e);
  if (!Number.isFinite(sent) || sent >= now.getTime()) return 0;
  let r = officeClock(new Date(sent)).day,
    last = officeClock(now).day,
    day = Date.parse(r + 'T00:00:00Z'),
    endDay = Date.parse(last + 'T00:00:00Z'),
    s = 0;
  for (let e = 0; day <= endDay && e < 14; e++, day += 864e5) {
    let e = new Date(day);
    if (e.getUTCDay() === 5 || e.getUTCDay() === 6) continue;
    let localMidday = officeClock(new Date(day + 12 * HOUR)),
      offset = localMidday.minutes - 720 + (Date.parse(localMidday.day + 'T00:00:00Z') - day) / MINUTE,
      start = day + (540 - offset) * MINUTE,
      end = day + (1080 - offset) * MINUTE;
    s += Math.max(0, Math.min(now.getTime(), end) - Math.max(sent, start)) / MINUTE;
  }
  return s;
}

export function workflowAlerts(state, viewer, now = new Date(), managerOverview = false) {
  let alerts = [],
    { day, minutes: nowMinutes } = officeClock(now),
    tomorrow = new Date(Date.parse(day + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10),
    viewerRole = state.organization?.users.find((user) => user.id === viewer)?.role,
    sickGroups = new Map(),
    add = (brief, kind, text, urgent = false, detail = '') => {
      alerts.push({
        key: `workflow:${kind}:${brief.id}:${brief.round}:${brief.deadline}:${brief.priorityDate || ''}:${detail}`,
        briefId: brief.id,
        kind: kind,
        title: `${brief.client} · ${brief.title}`,
        text: text,
        urgent: urgent,
      });
    };
  for (let brief of state.briefs) {
    if (brief.splitIds?.length || ['closed', 'draft'].includes(brief.stage)) continue;
    if (briefAccount(brief) === viewer && brief.stage === 'active' && brief.quickFix) {
      let e = brief.messages.find(
        (e) =>
          !e.system &&
          e.summaryStatus === 'pending' &&
          e.privateKey?.startsWith('q:') &&
          e.recipient === viewer,
      );
      e &&
        officeClock(now).minutes >= 1020 &&
        add(
          brief,
          'quick-fix-approval',
          'התיקונים בקופה המהירה מחכים לאישורך. בלי אישור עד מחר בבוקר הם יאושרו אוטומטית.',
          false,
          e.id,
        );
    }
    if ((viewerRole === 'traffic' || viewerRole === 'trafficManager') && brief.stage === 'completed')
      continue;
    let traffic = briefTraffic(brief) === viewer || (viewerRole === 'trafficManager' && managerOverview),
      account = briefAccount(brief) === viewer || (viewerRole === 'accountManager' && managerOverview),
      dueDay = brief.deadline.slice(0, 10),
      dueMinute = Number(brief.deadline.slice(11, 13)) * 60 + Number(brief.deadline.slice(14, 16)),
      dueToday = dueDay === day,
      minutesUntilDue =
        (Date.parse(dueDay + 'T00:00:00Z') - Date.parse(day + 'T00:00:00Z')) / MINUTE +
        dueMinute -
        nowMinutes;
    Number.isFinite(minutesUntilDue) && WORKFLOW_ALERT_SETTINGS.hoursBeforeDeadlineToCheckFreeze * 60;
    let planned = Object.values(brief.assignees).includes(userMember(viewer))
        ? memberPlanDate(brief, userMember(viewer))
        : Object.values(brief.assignees)
            .map((e) => memberPlanDate(brief, e))
            .sort()
            .at(-1) || brief.priorityDate?.slice(0, 10),
      waiting = brief.roles.filter((role) => brief.assignees[role] && roleStatus(brief, role) === 'waiting'),
      working = brief.roles.filter((role) => brief.assignees[role] && roleStatus(brief, role) === 'working'),
      approvalTime =
        brief.revision?.status === 'pending'
          ? brief.revision.submittedAt
          : brief.stage === 'pending'
            ? [...brief.history].reverse().find((item) => /שלח|נשלח|השלמות/.test(item.text))?.time ||
              brief.history.at(-1)?.time
            : void 0;
    if (traffic && approvalTime && (brief.stage === 'pending' || brief.revision?.status === 'pending')) {
      let urgentApproval = Number.isFinite(minutesUntilDue) && minutesUntilDue <= 240,
        waited = officeWorkMinutes(approvalTime, now);
      waited >=
        (urgentApproval
          ? WORKFLOW_ALERT_SETTINGS.minutesForUrgentBriefApproval
          : WORKFLOW_ALERT_SETTINGS.minutesForBriefApproval) &&
        add(
          brief,
          'brief-approval-delay',
          `הבריף ממתין לאישור של ${state.organization?.users.find((user) => user.id === briefTraffic(brief))?.name || 'הטראפיק'} כבר ${waited >= 120 ? 'יותר משעתיים עבודה' : waited >= 60 ? 'יותר משעת עבודה' : 'יותר מחצי שעת עבודה'}. כדאי לבדוק ולשבץ את הצוות.`,
          urgentApproval,
          approvalTime,
        );
    }
    if (
      (account &&
        approvalTime &&
        (brief.stage === 'pending' || brief.revision?.status === 'pending') &&
        officeWorkMinutes(approvalTime, now) >= WORKFLOW_ALERT_SETTINGS.minutesForAccountTrafficFollowup &&
        add(
          brief,
          'account-awaiting-traffic',
          `הבריף ששלחת ל${state.organization?.users.find((user) => user.id === briefTraffic(brief))?.name || 'הטראפיק'} עדיין ממתין לבדיקה ולאישור. כדאי לברר אם חסר משהו.`,
          false,
          approvalTime,
        ),
      traffic && activeWork(brief))
    ) {
      let e = brief.roles.filter((e) => !brief.assignees[e]);
      if (e.length) {
        let t = [...new Set(e.map((e) => brief.roleLabels?.[e.split('#')[0]] || e.split('#')[0]))].join(' ו'),
          n = e.length === brief.roles.length,
          r = (() => {
            let e = new Date(Date.parse(day + 'T12:00:00Z'));
            do e = new Date(e.getTime() + 864e5);
            while ([5, 6].includes(e.getUTCDay()));
            return e.toISOString().slice(0, 10);
          })();
        (n && add(brief, 'unassigned-daily', 'הבריף אושר ועדיין לא שובץ לו צוות.', false, day),
          dueDay === day || dueDay === r
            ? add(
                brief,
                'unassigned-deadline',
                `מועד ההגשה ${dueToday ? 'היום' : 'מחר'}, ועדיין לא ${n ? 'שובץ צוות' : 'שובץ ' + t}.`,
                true,
                day,
              )
            : !n &&
              brief.roles.filter((e) => brief.assignees[e]).every((e) => roleStatus(brief, e) === 'done') &&
              add(
                brief,
                'unassigned-finished',
                `הצוות סיים, ועדיין לא שובץ ${t}. אפשר לשבץ, או לסגור בלי ${t}.`,
                true,
              ));
      }
    }
    if (traffic && activeWork(brief)) {
      planned &&
        planned > dueDay &&
        brief.work !== 'done' &&
        add(
          brief,
          'late-plan',
          `מועד ההגשה לפני יום העבודה המתוכנן (${planDay(planned)}). כדאי להעביר את המשימה למועד מוקדם יותר או לתאם מועד הגשה חדש.`,
          true,
          planned,
        );
      let startCheck = Math.max(
        WORKFLOW_ALERT_SETTINGS.earliestStartCheckHour * 60,
        Math.min(
          WORKFLOW_ALERT_SETTINGS.latestStartCheckHour * 60,
          dueMinute - WORKFLOW_ALERT_SETTINGS.hoursBeforeDeadlineToCheckStart * 60,
        ),
      );
      (dueToday &&
        Number.isFinite(dueMinute) &&
        nowMinutes >= startCheck &&
        waiting.length &&
        add(
          brief,
          'unstarted-today',
          `מועד ההגשה היום ב-${brief.deadline.slice(11, 16)}, אבל ${assignees(state, brief, waiting).join(' ו')} עדיין לא ${helper_62(assignees(state, brief, waiting), 'התחיל/ה', 'התחילו')} עבודה.`,
          true,
          waiting.join('|'),
        ),
        dueToday &&
          working.length &&
          nowMinutes >= dueMinute - WORKFLOW_ALERT_SETTINGS.minutesBeforeDeadlineToCheckProgress &&
          add(
            brief,
            'unfinished-soon',
            `מועד ההגשה היום ב-${brief.deadline.slice(11, 16)} והעבודה של ${assignees(state, brief, working).join(' ו')} עדיין בעיצומה. כדאי לבדוק מה נדרש למסירה.`,
            true,
            working.join('|'),
          ));
      let unread = [...new Set(Object.values(brief.assignees))].flatMap((e) => {
        let notice = pendingBriefAssignment(brief, e);
        return notice &&
          eventAge(notice.time, now) >= WORKFLOW_ALERT_SETTINGS.minutesForAssignmentReceipt * MINUTE
          ? [
              {
                id: e,
                notice: notice,
              },
            ]
          : [];
      });
      unread.length &&
        add(
          brief,
          'unread-assignment',
          `${unread
            .map(({ id: t }) => state.members.find((m) => m.id === t)?.name || t)
            .join(' ו')} טרם ${helper_62(
            unread.map(({ id: t }) => state.members.find((e) => e.id === t)?.name || t),
            'אישר/ה',
            'אישרו',
          )} קבלת הבריף. כדאי לוודא שהמשימה הגיעה.`,
          false,
          unread.map(({ notice: notice }) => notice.id).join('|'),
        );
      let sick = [
        ...new Set(
          [...Object.values(brief.assignees), brief.studioReview?.reviewer, ...helper_33(brief)].filter(
            Boolean,
          ),
        ),
      ].flatMap((t) => {
        if (!t) return [];
        let member = state.members.find((person) => person.id === t);
        if (!member || !sickToday(member, day)) return [];
        let pending = waitingOnMember(state, brief, t),
          hasWork = brief.roles.some(
            (role) => brief.assignees[role] === t && roleStatus(brief, role) !== 'done',
          );
        return pending || (hasWork && (dueDay <= tomorrow || (planned && planned <= tomorrow)))
          ? [
              {
                id: t,
                name: member.name,
                pending: pending,
              },
            ]
          : [];
      });
      for (let person of sick) {
        let group = sickGroups.get(person.id) || {
          name: person.name,
          briefIds: [],
          pending: false,
        };
        (group.briefIds.push(brief.id),
          (group.pending ||= person.pending > 0),
          sickGroups.set(person.id, group));
      }
      let unavailable = [...new Set(Object.values(brief.assignees))].flatMap((t) => {
        let member = state.members.find((m) => m.id === t),
          workDay = planned || day;
        if (
          !member ||
          !brief.roles.some((role) => brief.assignees[role] === t && roleStatus(brief, role) !== 'done') ||
          sick.some((person) => person.name === member.name)
        )
          return [];
        let o = member.absences.find(
          (item) => item.from && item.from <= workDay && (!item.to || workDay <= item.to),
        );
        return o || (!member.active && workDay === day)
          ? [
              {
                name: member.name,
                reason: o?.type || member.reason,
              },
            ]
          : [];
      });
      (unavailable.length &&
        add(
          brief,
          'unavailable-worker',
          `המשימה מתוכננת ל${planned === tomorrow ? 'מחר' : planned === day ? 'היום' : 'יום שבו אין זמינות'}, אבל ${unavailable.map((person) => person.name + (person.reason === 'חופשה' ? ' בחופשה' : person.reason === 'מחלה' ? ' במחלה' : ' לא ' + helper_60('זמין/ה', person.name))).join(' ו')}. כדאי להעביר את המשימה או לשנות את השיבוץ.`,
          true,
          unavailable.map((person) => person.name + person.reason).join('|'),
        ),
        brief.studioReview?.status === 'pending' &&
          eventAge(brief.studioReview.submittedAt, now) >=
            WORKFLOW_ALERT_SETTINGS.minutesForStudioApproval * MINUTE &&
          add(
            brief,
            'studio-approval-delay',
            `ביצוע הסטודיו ממתין לאישור של ${state.members.find((m) => m.id === brief.studioReview?.reviewer)?.name || 'הגורם המאשר'} כבר יותר משעתיים.`,
            false,
            brief.studioReview.submittedAt,
          ));
      let summaries = currentMemberSummaries(brief);
      brief.roles.length > 0 &&
        brief.roles.every(
          (role) =>
            brief.assignees[role] &&
            roleStatus(brief, role) === 'done' &&
            summaries.some((summary) => summary.role === role),
        ) &&
        brief.studioReview?.status !== 'pending' &&
        eventAge(
          summaries
            .map((summary) => summary.savedAt)
            .sort()
            .at(-1),
          now,
        ) >=
          WORKFLOW_ALERT_SETTINGS.minutesForTrafficClose * MINUTE &&
        add(
          brief,
          'ready-to-close',
          'כל סיכומי הביצוע הוגשו. הבריף עדיין ממתין לסגירת הטראפיק ולהעברה לניהול הלקוח.',
          false,
        );
    }
    if (brief.stage === 'active' && brief.frozen) {
      let dueSoon = userMember(viewer) || viewer,
        n = [
          briefTraffic(brief),
          briefAccount(brief),
          ...Object.values(brief.assignees),
          ...helper_33(brief),
          ...Object.values(brief.informedAssignments || {}),
          ...(brief.extraInformed || []).map((e) => e.id),
        ].map((e) => memberUser(e) || e),
        r = [...brief.history]
          .reverse()
          .find((e) => /הקפא|הוקפא|הקפיא/.test(e.text))
          ?.time?.slice(0, 10),
        o = Math.round((Date.parse(dueDay + 'T00:00:00Z') - Date.parse(day + 'T00:00:00Z')) / 864e5);
      (n.includes(viewer) || n.includes(dueSoon) || traffic) &&
        r !== dueDay &&
        o >= 0 &&
        o <= helper_5(brief.actions) &&
        add(
          brief,
          'frozen-near-deadline',
          `הבריף מוקפא, והמועד שלו ${o === 0 ? 'היום' : o === 1 ? 'מחר' : `בעוד ${o} ימים`}.`,
          o <= 1,
        );
    }
    if (
      (account &&
        brief.stage === 'returned' &&
        brief.completionRequest &&
        eventAge(brief.completionRequest.requestedAt, now) >=
          WORKFLOW_ALERT_SETTINGS.minutesForAccountFollowup * MINUTE &&
        add(
          brief,
          'account-followup',
          'ההשלמות שביקשה הטראפיק עדיין לא נשלחו בחזרה. כדאי לברר מה חסר כדי לקדם את הבריף.',
          false,
          brief.completionRequest.requestedAt,
        ),
      account &&
        brief.stage === 'completed' &&
        brief.completion &&
        eventAge(brief.completion.finishedAt, now) >=
          WORKFLOW_ALERT_SETTINGS.minutesForAccountFollowup * MINUTE &&
        add(
          brief,
          'account-completion',
          'הבריף הועבר מהטראפיק ועדיין ממתין להמשך טיפול מול הלקוח.',
          false,
          brief.completion.finishedAt,
        ),
      brief.stage === 'completed')
    )
      continue;
    let managerTargets =
        (managerOverview &&
          state.organization?.users
            .filter(
              (user) =>
                user.active &&
                ((viewerRole === 'trafficManager' && user.role === 'traffic') ||
                  (viewerRole === 'accountManager' && user.role === 'account') ||
                  (viewerRole === 'studioManager' &&
                    state.organization?.teams.some(
                      (team) => team.managerId === viewer && team.id === user.teamId,
                    ))),
            )
            .map((user) => user.id)) ||
        [],
      messageOrder = [...brief.messages].sort((e, b) => Date.parse(e.time) - Date.parse(b.time)),
      alertedRecipients = new Set();
    for (let message of messageOrder)
      if (!(
        isSystemMessage(message) ||
        message.kind === 'brief-assignment' ||
        message.kind === 'brief-receipt' ||
        message.author === viewer
      ))
        for (let target of messageTargets(message)) {
          if (messageResolvedFor(message, target)) continue;
          let recipient = state.organization?.users.find(
              (user) => user.id === target || user.memberId === target,
            ),
            recipientId = recipient?.id || target;
          if (alertedRecipients.has(recipientId)) continue;
          let forMe = target === viewer || target === userMember(viewer) || recipientId === viewer,
            forManager = managerTargets.includes(recipientId);
          if (!forMe && !forManager) continue;
          let urgent = dueToday && Number.isFinite(minutesUntilDue) && minutesUntilDue <= 240,
            f = officeWorkMinutes(message.time, now);
          if (
            f <
              (urgent
                ? WORKFLOW_ALERT_SETTINGS.minutesForUrgentMessageReply
                : WORKFLOW_ALERT_SETTINGS.minutesForMessageReply) ||
            (forManager && !forMe && f < WORKFLOW_ALERT_SETTINGS.minutesForManagerEscalation)
          )
            continue;
          let p = Math.floor(f / 60),
            duration = p ? `כבר יותר מ-${p} שעות עבודה` : 'כבר יותר מחצי שעת עבודה',
            name = recipient?.name || 'הנמען';
          (add(
            brief,
            forManager && !forMe ? 'message-slow-reply' : 'message-no-reply',
            forManager && !forMe
              ? `הודעה של ${name} מחכה למענה ${duration}. כדאי לבדוק אם יש עיכוב.`
              : `הודעה בצ׳אט של הבריף מחכה למענה שלך ${duration}${urgent ? ' ומועד ההגשה מתקרב' : ''}.`,
            urgent,
            `${message.id}:${target}`,
          ),
            alertedRecipients.add(recipientId));
        }
    if (account)
      for (let message of messageOrder) {
        if (
          message.author !== briefAccount(brief) ||
          isSystemMessage(message) ||
          message.kind === 'brief-assignment' ||
          !messageTargets(message).includes(briefTraffic(brief)) ||
          messageResolvedFor(message, briefTraffic(brief)) ||
          officeWorkMinutes(message.time, now) < WORKFLOW_ALERT_SETTINGS.minutesForAccountTrafficFollowup
        )
          continue;
        let accountName =
            state.organization?.users.find((user) => user.id === briefAccount(brief))?.name || 'ניהול הלקוח',
          trafficName =
            state.organization?.users.find((user) => user.id === briefTraffic(brief))?.name || 'הטראפיק';
        add(
          brief,
          'account-awaiting-reply',
          `ההודעה ש${viewer === briefAccount(brief) ? 'שלחת' : accountName + ' שלחה'} ל${trafficName} עדיין ממתינה למענה. כדאי לבדוק אם אפשר לקדם את הטיפול.`,
          false,
          message.id,
        );
        break;
      }
  }
  for (let [e, group] of sickGroups)
    alerts.push({
      key: `workflow:sick-worker-urgent:${viewer}:${e}:${day}:${group.briefIds.join(',')}`,
      briefId: group.briefIds[0],
      kind: 'sick-worker-urgent',
      title: `${group.name} · העברת טיפול`,
      urgent: true,
      text: `${group.name} בחופשת מחלה ויש ${group.briefIds.length === 1 ? 'בריף אחד שדורש טיפול' : group.briefIds.length + ' בריפים שדורשים טיפול'}${group.pending ? ', כולל הודעה או אישור שממתינים לתגובה' : ''}. כדאי להעביר את המשימות הדחופות למחליף או למחליפה.`,
    });
  if (viewerRole === 'traffic' || (viewerRole === 'trafficManager' && managerOverview))
    for (let member of state.members) {
      if (sickToday(member, day)) continue;
      let r = member.absences.find(
        (item) => item.from && item.from <= tomorrow && (!item.to || tomorrow <= item.to),
      );
      if (!r) continue;
      let assigned = state.briefs.filter(
        (brief) =>
          brief.stage === 'active' &&
          !brief.splitIds?.length &&
          (briefTraffic(brief) === viewer || viewerRole === 'trafficManager') &&
          brief.roles.some(
            (role) => brief.assignees[role] === member.id && roleStatus(brief, role) !== 'done',
          ),
      );
      if (!assigned.length) continue;
      let plannedTomorrow = assigned.filter((brief) => memberPlanDate(brief, member.id) === tomorrow).length;
      alerts.push({
        key: `workflow:upcoming-absence:${viewer}:${member.id}:${r.from}:${r.to}:${assigned.map((brief) => brief.id).join(',')}`,
        briefId: assigned[0].id,
        kind: 'upcoming-absence',
        title: `${member.name} · ${r.type === 'יום צילום' ? 'יום צילום' : r.type || 'היעדרות'} מחר`,
        urgent: false,
        text: `ל${member.name} ${assigned.length === 1 ? 'יש בריף פתוח אחד' : 'יש ' + assigned.length + ' בריפים פתוחים'}${plannedTomorrow ? `, ${plannedTomorrow === 1 ? 'אחד מהם מתוכנן' : plannedTomorrow + ' מהם מתוכננים'} למחר` : ''}. כדאי לתכנן מחליף או להקדים את העבודה.`,
      });
    }
  for (let team of state.organization?.teams.filter((e) => e.managerId === viewer) || [])
    for (let employee of state.organization?.users.filter(
      (user) => user.active && user.teamId === team.id && user.id !== viewer && user.memberId,
    ) || []) {
      let member = state.members.find((person) => person.id === employee.memberId);
      if (!member) continue;
      if (sickToday(member, day)) {
        let urgent = state.briefs.filter(
          (brief) =>
            brief.stage === 'active' &&
            !brief.splitIds?.length &&
            (waitingOnMember(state, brief, member.id) > 0 ||
              ((brief.deadline.slice(0, 10) <= tomorrow || memberPlanDate(brief, member.id) <= tomorrow) &&
                brief.roles.some(
                  (role) => brief.assignees[role] === member.id && roleStatus(brief, role) !== 'done',
                ))),
        );
        urgent.length &&
          alerts.push({
            key: `workflow:manager-sick-worker:${viewer}:${member.id}:${day}:${urgent.map((brief) => brief.id).join(',')}`,
            briefId: urgent[0].id,
            kind: 'manager-sick-worker',
            title: `${member.name} · העברת עבודה דחופה`,
            urgent: true,
            text: `${member.name} בחופשת מחלה ויש ${urgent.length} בריפים שדורשים טיפול${urgent.some((brief) => waitingOnMember(state, brief, member.id)) ? ', כולל הודעות או אישורים שמחכים לתגובה' : ''}. כדאי להעביר את המשימות למחליף או למחליפה ולעדכן את הטראפיק.`,
          });
      }
      let o = member?.absences.find(
        (item) => item.from && item.from <= tomorrow && (!item.to || tomorrow <= item.to),
      );
      if (!o || sickToday(member, day)) continue;
      let assigned = state.briefs.filter(
        (brief) =>
          brief.stage === 'active' &&
          !brief.splitIds?.length &&
          brief.roles.some(
            (role) => brief.assignees[role] === member.id && roleStatus(brief, role) !== 'done',
          ),
      );
      if (!assigned.length) continue;
      let plannedTomorrow = assigned.filter((brief) => memberPlanDate(brief, member.id) === tomorrow).length;
      alerts.push({
        key: `workflow:manager-upcoming-absence:${viewer}:${member.id}:${o.from}:${o.to}:${assigned.map((brief) => brief.id).join(',')}`,
        briefId: assigned[0].id,
        kind: 'manager-upcoming-absence',
        title: `${member.name} · היעדרות מחר`,
        urgent: plannedTomorrow > 0,
        text: helper_60(
          `מחר ${member.name} ${o.type === 'יום צילום' ? 'ביום צילום' : o.type === 'חופשה' ? 'בחופשה' : o.type === 'מחלה' ? 'במחלה' : 'לא זמין/ה'}. בטיפולו/ה ${assigned.length} בריפים פעילים${plannedTomorrow ? `, מתוכם ${plannedTomorrow} מתוכננים למחר` : ''}. כדאי להסדיר את המשימות והשיבוץ מראש.`,
          member.name,
        ),
      });
    }
  return alerts.sort((e, b) => Number(b.urgent) - Number(e.urgent) || e.briefId - b.briefId);
}
