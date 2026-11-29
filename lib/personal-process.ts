// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { distribution, parseTime, rangeLimits } from '@/lib/analytics';
import { roundCompletions } from '@/lib/briefly';
import { trafficDeliveryHours } from '@/lib/traffic-response';

export const hour_2 = 36e5;

export const mean_2 = (values) => (values.length ? distribution(values).mean : null);

export const durations = (items, kind, begin, end) =>
  items
    .filter(
      (e) =>
        e.kind === kind &&
        !e.baseline &&
        e.outcome === 'handled' &&
        e.end &&
        parseTime(e.end) >= begin &&
        parseTime(e.end) < end,
    )
    .map((e) => (parseTime(e.end) - parseTime(e.start)) / hour_2)
    .filter((e) => Number.isFinite(e) && e >= 0);

export function summarizeProcess(rows) {
  let times = (key) => rows.flatMap((e) => e[key]);
  return {
    briefs: rows.length,
    creative: rows.filter((e) => e.department === 'creative').length,
    studio: rows.filter((e) => e.department === 'studio').length,
    combined: rows.filter((e) => e.department === 'combined').length,
    returned: rows.reduce((e, t) => e + t.returned, 0),
    frozen: rows.reduce((e, t) => e + t.frozen, 0),
    late: rows.reduce((e, t) => e + t.late, 0),
    overdueOpen: rows.filter((e) => e.overdueOpen).length,
    pendingReturns: rows.filter((e) => e.pendingReturns).length,
    completed: rows.reduce((e, t) => e + t.completed, 0),
    followups: rows.reduce((e, t) => e + t.followups, 0),
    trafficDecisions: times('trafficDecisions').length,
    trafficDecisionMean: mean_2(times('trafficDecisions')),
    trafficApprovedMean: mean_2(times('trafficApproved')),
    trafficDeliveryMean: mean_2(times('trafficDelivery')),
    trafficDeliveries: times('trafficDelivery').length,
    returnResubmittedMean: mean_2(times('returnResubmitted')),
    wrapupMean: mean_2(times('wrapup')),
    afterSummaryMean: mean_2(times('afterSummary')),
    accountHandlingMean: mean_2(times('accountHandling')),
    chatMean: mean_2(times('chatReplies')),
    pendingTraffic: rows.filter((e) => e.pendingTraffic).length,
    pendingWrapup: rows.filter((e) => e.pendingWrapup).length,
    pendingAccount: rows.filter((e) => e.pendingAccount).length,
  };
}

export function collectProcess(e, store, user, r, i, now, allowedIds) {
  let { start: start, end: end } = rangeLimits(r, i, now),
    all = store.demoBriefs || e.briefs,
    rows = [],
    traffic = user?.role === 'traffic' || user?.role === 'trafficManager',
    account = user?.role === 'account' || user?.role === 'accountManager';
  if (user && !traffic && !account) return rows;
  for (let brief of all) {
    if (
      brief.splitIds?.length ||
      (allowedIds && !allowedIds.has(brief.id)) ||
      (user && (traffic ? brief.trafficId || 'traffic' : brief.accountId || 'account') !== user.id)
    )
      continue;
    let record = store.records[brief.id];
    if (!record) continue;
    let events = record.events
        .filter((e) => parseTime(e.at) < end)
        .sort((e, b) => parseTime(e.at) - parseTime(b.at)),
      inRange = (e) => parseTime(e) >= start && parseTime(e) < end,
      responses = (record.responses || []).filter((e) => !user || e.personId === user.id),
      allHandled = responses.filter(
        (e) => e.kind === 'traffic' && e.outcome === 'handled' && !e.baseline && e.end && inRange(e.end),
      ),
      trafficDecisions = allHandled
        .map((e) => (parseTime(e.end) - parseTime(e.start)) / hour_2)
        .filter((e) => e >= 0 && Number.isFinite(e)),
      trafficApproved = allHandled
        .filter((e) => e.decision === 'approved')
        .map((e) => (parseTime(e.end) - parseTime(e.start)) / hour_2)
        .filter((e) => e >= 0 && Number.isFinite(e)),
      returnResubmitted = [];
    for (let event of events.filter((e) => e.returned)) {
      let next = events.find(
        (t) => t.round === event.round && t.phase === 'traffic' && parseTime(t.at) > parseTime(event.at),
      );
      next && inRange(next.at) && returnResubmitted.push((parseTime(next.at) - parseTime(event.at)) / hour_2);
    }
    let completions = events.filter((e) => e.finished && inRange(e.at)),
      _ = events.at(-1),
      lastReturn = [...events].reverse().find((e) => e.returned),
      overdueOpen =
        !!_ &&
        ['active', 'pending', 'returned'].includes(_.stage) &&
        Number.isFinite(parseTime(_.deadline)) &&
        parseTime(_.deadline) < end,
      pendingReturns =
        !!lastReturn &&
        _?.stage === 'returned' &&
        !events.some(
          (e) =>
            e.phase === 'traffic' &&
            e.round === lastReturn.round &&
            parseTime(e.at) > parseTime(lastReturn.at),
        ),
      afterSummary = [];
    if (traffic || !user)
      for (let finished of completions) {
        let summaries = [
            ...(brief.memberSummaries || []),
            ...roundCompletions(brief).flatMap((e) => e.memberSummaries || []),
          ].filter((m) => m.round === finished.round && parseTime(m.savedAt) <= parseTime(finished.at)),
          saved = brief.roles.every((role) => summaries.some((m) => m.role === role))
            ? summaries.sort((e, b) => parseTime(b.savedAt) - parseTime(e.savedAt))[0]
            : void 0;
        saved && afterSummary.push((parseTime(finished.at) - parseTime(saved.savedAt)) / hour_2);
      }
    let row = {
      id: brief.id,
      title: brief.title,
      client: brief.client,
      department: brief.department,
      returned: events.filter((e) => e.returned && inRange(e.at)).length,
      frozen: events.filter((e) => e.frozenStarted && inRange(e.at)).length,
      late: completions.filter(
        (e) => Number.isFinite(parseTime(e.deadline)) && parseTime(e.at) > parseTime(e.deadline),
      ).length,
      overdueOpen: overdueOpen,
      pendingReturns: pendingReturns,
      completed: completions.length,
      followups: events.filter(
        (e) => e.kind !== 'baseline' && e.phase === 'draft' && e.round > 1 && inRange(e.at),
      ).length,
      trafficDecisions: trafficDecisions,
      trafficApproved: trafficApproved,
      trafficDelivery: trafficDeliveryHours(record, start, end),
      returnResubmitted: returnResubmitted,
      wrapup: durations(responses, 'wrapup', start, end),
      afterSummary: afterSummary,
      accountHandling: durations(responses, 'account', start, end),
      chatReplies: durations(responses, 'message', start, end),
      pendingTraffic: responses.some(
        (e) => e.kind === 'traffic' && (!e.end || parseTime(e.end) >= end) && parseTime(e.start) < end,
      ),
      pendingWrapup: responses.some(
        (e) => e.kind === 'wrapup' && (!e.end || parseTime(e.end) >= end) && parseTime(e.start) < end,
      ),
      pendingAccount: responses.some(
        (e) => e.kind === 'account' && (!e.end || parseTime(e.end) >= end) && parseTime(e.start) < end,
      ),
    };
    (events.some((e) => e.kind !== 'baseline' && inRange(e.at)) ||
      responses.some((e) => (e.end ? inRange(e.end) : inRange(e.start))) ||
      afterSummary.length ||
      overdueOpen ||
      pendingReturns ||
      row.pendingTraffic ||
      row.pendingWrapup ||
      row.pendingAccount) &&
      rows.push(row);
  }
  return rows.sort(
    (e, b) =>
      b.returned + b.frozen + b.late + b.followups - (e.returned + e.frozen + e.late + e.followups) ||
      e.client.localeCompare(b.client, 'he'),
  );
}

export function collectPersonalProcess(e, store, user, r, i, now) {
  return collectProcess(e, store, user, r, i, now);
}

export function collectOfficeProcess(e, store, result, r, i, now) {
  return collectProcess(e, store, void 0, r, i, now, new Set(result.rows.map((e) => e.brief.id)));
}
