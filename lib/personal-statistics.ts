// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { dayKey, buildAnalytics, parseTime, splitSession, distribution } from '@/lib/analytics';
import { matchesFocus, lifecycle, dailyActivity, mean } from '@/lib/statistics-metrics';
import { roundCompletions, accountFn } from '@/lib/briefly';
import { collectPersonalProcess, summarizeProcess } from '@/lib/personal-process';

export const hour_3 = 36e5;

export const sameJob = (e, b) =>
  e.role === b.role && (e.role !== 'studio' || (e.job || 'סטודיו') === (b.job || 'סטודיו'));

export const filters = (e, t) => ({
  from: e,
  to: t,
  client: 'all',
  department: 'all',
  team: 'all',
  member: 'all',
  traffic: 'all',
  account: 'all',
});

export function bounds(period, now, range) {
  if (period === 'custom' && range?.from && range?.to) {
    let e = new Date(range.from + 'T00:00:00'),
      b0 = new Date(range.to + 'T00:00:00'),
      todayD = new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      b = b0 > todayD ? todayD : b0,
      o = e <= b ? e : b,
      s = e <= b ? b : e,
      endAt = dayKey(s) === dayKey(todayD) ? now.getTime() : s.getTime() + 864e5 - 1;
    return {
      from: dayKey(o),
      to: dayKey(s),
      start: o.getTime(),
      end: endAt,
      days: Math.round((s.getTime() - o.getTime()) / 864e5) + 1,
    };
  }
  let r = new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    i = new Date(r),
    a = dayKey(r);
  return (
    period === 'custom' && i.setDate(i.getDate() - 29),
    period === 'week' && i.setDate(i.getDate() - 6),
    period === 'month' && i.setDate(i.getDate() - 29),
    period === 'year' && i.setDate(i.getDate() - 364),
    {
      from: dayKey(i),
      to: a,
      start: i.getTime(),
      end: now.getTime(),
      days: Math.round((r.getTime() - i.getTime()) / 864e5) + 1,
    }
  );
}

export const analyticsCache = new WeakMap();

export function cachedAnalytics(e, store, start, r, client, department, now) {
  let key = [start, r, client, department, now, e.briefs.length].join('|'),
    m = analyticsCache.get(store);
  m || ((m = new Map()), analyticsCache.set(store, m));
  let hit = m.get(key);
  if (hit) return hit;
  let out = buildAnalytics(
    e,
    store,
    {
      ...filters(start, r),
      client: client,
      department: department,
    },
    now,
  );
  return (m.size > 24 && m.clear(), m.set(key, out), out);
}

export function scoped(e, store, user, period, start, a, now, selection = {}) {
  let c = cachedAnalytics(e, store, start, a, selection.client || 'all', selection.department || 'all', now),
    result = {
      ...c,
      rows: c.rows.filter((e) => matchesFocus(e, selection.focus || 'all')),
    },
    { start: begin, end: end } = result,
    worker = !!user.memberId,
    trend = new Map(),
    keyFor = (e) =>
      period === 'year'
        ? dayKey(e).slice(0, 7)
        : period === 'day'
          ? new Date(e).getHours().toString().padStart(2, '0')
          : dayKey(e),
    labels = (key) =>
      period === 'year'
        ? key.slice(5) + '/' + key.slice(2, 4)
        : period === 'day'
          ? key + ':00'
          : key.slice(8, 10) + '.' + key.slice(5, 7);
  if (period === 'day')
    for (let e = 0; e < 24; e++) {
      let key = String(e).padStart(2, '0');
      trend.set(key, {
        key: key,
        label: labels(key),
        hours: 0,
        handled: 0,
        briefs: 0,
      });
    }
  else if (period === 'year') {
    let e = new Date(begin);
    e.setDate(1);
    for (let t = 0; t < 13 && e.getTime() < end; t++) {
      let key = dayKey(e).slice(0, 7);
      (trend.set(key, {
        key: key,
        label: labels(key),
        hours: 0,
        handled: 0,
        briefs: 0,
      }),
        e.setMonth(e.getMonth() + 1));
    }
  } else {
    let e = new Date(begin);
    e.setHours(0, 0, 0, 0);
    for (let t = 0, n = Math.min(400, Math.round((end - begin) / 864e5) + 1); t < n; t++) {
      let key = dayKey(e);
      (trend.set(key, {
        key: key,
        label: labels(key),
        hours: 0,
        handled: 0,
        briefs: 0,
      }),
        e.setDate(e.getDate() + 1));
    }
  }
  let rows = [],
    responses = [],
    pending = [],
    days = new Set(),
    b = 0,
    excludedLongSessions = 0,
    summaryTimes = [],
    completedByBrief = new Map();
  for (let row of result.rows) {
    let entries = (row.record.responses || []).filter((e) => e.personId === user.id),
      myResponses = entries.filter(
        (e) =>
          e.outcome === 'handled' &&
          e.end &&
          parseTime(e.end) >= begin &&
          parseTime(e.end) < end &&
          !e.baseline,
      ),
      open = entries.filter((e) => (!e.end || parseTime(e.end) >= end) && parseTime(e.start) < end);
    for (let t of myResponses) {
      let time = (parseTime(t.end) - parseTime(t.start)) / hour_3;
      if (time < 0 || !Number.isFinite(time)) continue;
      responses.push({
        decision: t.decision,
        start: t.start,
        end: t.end,
        kind: t.kind,
        hours: time,
        briefId: row.brief.id,
        client: row.brief.client,
        title: row.brief.title,
      });
      let key = keyFor(parseTime(t.end));
      (trend.has(key) && trend.get(key).handled++,
        completedByBrief.set(row.brief.id, (completedByBrief.get(row.brief.id) || 0) + time));
    }
    for (let t of open)
      pending.push({
        kind: t.kind,
        hours: Math.max(0, (end - parseTime(t.start)) / hour_3),
        briefId: row.brief.id,
        client: row.brief.client,
        title: row.brief.title,
      });
    let mine = row.record.sessions.filter(
        (e) =>
          worker &&
          e.memberId === user.memberId &&
          parseTime(e.start) < end &&
          (!e.end || parseTime(e.end) > begin),
      ),
      slices = mine
        .filter((e) =>
          !e.end && (end - parseTime(e.start)) / hour_3 > 12 ? (excludedLongSessions++, false) : true,
        )
        .flatMap((t) => splitSession(t, row.brief.id, begin, end)),
      personalHours = slices.reduce((e, t) => e + t.hours, 0);
    for (let slice of slices) {
      ((b += slice.hours), days.add(slice.day));
      let key = keyFor(
        parseTime(slice.start) > parseTime(slice.day + 'T00:00:00')
          ? parseTime(slice.start)
          : parseTime(slice.day + 'T12:00:00'),
      );
      if (period === 'day') {
        let left = Math.max(begin, parseTime(slice.start)),
          right = Math.min(end, parseTime(slice.end || new Date(end).toISOString()));
        for (let e = left; e < right;) {
          let edge = new Date(e);
          (edge.setMinutes(0, 0, 0), edge.setHours(edge.getHours() + 1));
          let next = Math.min(right, edge.getTime()),
            i = keyFor(e);
          (trend.has(i) && (trend.get(i).hours += (next - e) / hour_3), (e = next));
        }
      } else trend.has(key) && (trend.get(key).hours += slice.hours);
    }
    let summaries = [
      ...(row.brief.memberSummaries || []),
      ...roundCompletions(row.brief).flatMap((e) => e.memberSummaries || []),
    ].filter(
      (v, t, n) =>
        n.findIndex(
          (t) =>
            t.memberId === v.memberId && t.role === v.role && t.round === v.round && t.savedAt === v.savedAt,
        ) === t,
    );
    for (let summary of summaries) {
      if (
        summary.memberId !== user.memberId ||
        parseTime(summary.savedAt) < begin ||
        parseTime(summary.savedAt) >= end
      )
        continue;
      let finished = row.brief.messages
        .filter(
          (m) =>
            m.memberId === user.memberId &&
            m.memberRole === summary.role &&
            m.round === summary.round &&
            m.workStatus === 'done' &&
            parseTime(m.time) <= parseTime(summary.savedAt),
        )
        .at(-1);
      finished && summaryTimes.push((parseTime(summary.savedAt) - parseTime(finished.time)) / hour_3);
    }
    if (!(
      (['traffic', 'trafficManager'].includes(user.role) && (row.brief.trafficId || 'traffic') === user.id) ||
      (['account', 'accountManager'].includes(user.role) && (row.brief.accountId || 'account') === user.id) ||
      personalHours > 0 ||
      myResponses.length > 0 ||
      open.length > 0
    ))
      continue;
    let touched = [
        ...mine.map((e) => e.round),
        ...entries.filter((e) => parseTime(e.start) < end).map((e) => e.round),
      ].filter((e) => e > 0),
      w = Math.min(...touched),
      followup =
        Number.isFinite(w) &&
        row.record.events.some(
          (e) => e.round > w && e.kind !== 'baseline' && parseTime(e.at) >= begin && parseTime(e.at) < end,
        ),
      returned =
        Number.isFinite(w) &&
        row.record.events.some(
          (e) => e.returned && e.round >= w && parseTime(e.at) >= begin && parseTime(e.at) < end,
        ),
      roundCount = new Set([...mine.map((e) => e.round), ...myResponses.map((e) => e.round)]).size,
      life = lifecycle(row, end);
    rows.push({
      department: row.brief.department,
      finalRound: row.state.round,
      late: row.overdue || row.lateFinishes.length > 0,
      lifeHours: life.hours,
      partial: life.partial,
      open: life.open,
      id: row.brief.id,
      client: row.brief.client,
      title: row.brief.title,
      hours: worker ? personalHours : null,
      responseHours: myResponses.length ? completedByBrief.get(row.brief.id) || 0 : null,
      rounds: roundCount,
      followup: followup,
      returned: returned,
      pending: open.length > 0,
    });
    let bucketKeys = new Set([
      ...slices.map((e) =>
        period === 'year' ? e.day.slice(0, 7) : period === 'day' ? keyFor(parseTime(e.start)) : e.day,
      ),
      ...myResponses.map((e) => keyFor(parseTime(e.end))),
    ]);
    for (let key of bucketKeys) trend.has(key) && trend.get(key).briefs++;
  }
  return {
    daily: dailyActivity(
      result.rows.filter((e) => rows.some((p) => p.id === e.brief.id)),
      begin,
      end,
    ),
    rows: rows,
    responses: responses,
    pending: pending,
    hours: worker ? b : null,
    summaryTimes: summaryTimes,
    activeDays: days.size,
    excludedLongSessions: excludedLongSessions,
    trend: [...trend.values()].sort((e, t) => e.key.localeCompare(t.key)),
  };
}

export const snapshotCache = new WeakMap();

export function personalStatistics(e, store, userId, period, source, now = Date.now(), selection = {}) {
  let key = [
      userId,
      period,
      source,
      Math.floor(now / (15 * 6e4)),
      JSON.stringify(selection),
      e.briefs.length,
      e.organization?.users.length,
    ].join('|'),
    byStore = snapshotCache.get(store);
  byStore || ((byStore = new Map()), snapshotCache.set(store, byStore));
  let hit = byStore.get(key);
  if (hit) return hit;
  let raw = computePersonalStatistics(e, store, userId, period, source, now, selection),
    out = source === 'demo' ? illustrate(raw, userId) : raw;
  return (byStore.size > 40 && byStore.clear(), byStore.set(key, out), out);
}

export function computePersonalStatistics(
  e,
  store,
  userId,
  period,
  source,
  now = Date.now(),
  selection = {},
) {
  let user = e.organization?.users.find((e) => e.id === userId);
  if (!user) throw Error('פרופיל המשתמש אינו זמין.');
  let synthetic = store.demoBriefs
      ? {
          ...e,
          briefs: store.demoBriefs,
        }
      : e,
    { from, to: u, start: start, end, days: days } = bounds(period, new Date(now), selection),
    bucket = period === 'custom' ? (days > 62 ? 'year' : 'month') : period,
    current = scoped(synthetic, store, user, bucket, from, u, now, selection),
    rows = current.rows,
    completed = current.responses,
    waiting = current.pending,
    responseMean = mean(completed.filter((e) => e.kind === 'message').map((e) => e.hours)),
    summaryMean = current.summaryTimes.length ? distribution(current.summaryTimes).mean : null,
    followups = rows.filter((e) => e.followup).length,
    followupRate = rows.length ? followups / rows.length : null,
    handled = completed.length,
    clients = [...new Set(rows.map((e) => e.client))]
      .map((name) => {
        let mine = rows.filter((t) => t.client === name);
        return {
          name: name,
          briefs: mine.length,
          hours: current.hours === null ? null : mine.reduce((e, t) => e + (t.hours || 0), 0),
          followups: mine.filter((e) => e.followup).length,
        };
      })
      .sort((e, b) => (b.hours ?? b.briefs) - (e.hours ?? e.briefs)),
    eligible = e.organization.users
      .filter((e) => e.active && e.id !== user.id && sameJob(e, user))
      .map((peer) => ({
        peer: peer,
        stat: scoped(synthetic, store, peer, bucket, from, u, now, selection),
      }))
      .filter(
        (e) =>
          e.stat.rows.length >= 5 &&
          ((e.stat.hours !== null && e.stat.rows.some((e) => (e.hours || 0) > 0)) ||
            e.stat.responses.length >= 5),
      ),
    comparable = eligible.length >= 3,
    means = (values) => (values.length >= 3 ? values.reduce((e, b) => e + b, 0) / values.length : null),
    comparison = {
      available: comparable,
      hoursPerBrief: comparable
        ? means(
            eligible
              .map((e) => {
                let t = e.stat.rows.filter((e) => (e.hours || 0) > 0);
                return t.length ? e.stat.hours / t.length : null;
              })
              .filter((e) => e !== null),
          )
        : null,
      followupRate: comparable
        ? means(eligible.map((e) => e.stat.rows.filter((e) => e.followup).length / e.stat.rows.length))
        : null,
      responseMean: comparable
        ? means(
            eligible
              .map((e) =>
                e.stat.responses.filter((e) => e.kind === 'message').length >= 5
                  ? mean(e.stat.responses.filter((e) => e.kind === 'message').map((e) => e.hours))
                  : null,
              )
              .filter((e) => e !== null),
          )
        : null,
    },
    before = new Date(start);
  before.setDate(before.getDate() - days);
  let priorEnd = new Date(start - 1),
    previous =
      parseTime(store.since) <= before.getTime()
        ? scoped(synthetic, store, user, bucket, dayKey(before), dayKey(priorEnd), start, selection)
        : null,
    activeKinds = ['traffic', 'account', 'approval', 'wrapup', 'message'],
    previousTimed = previous?.rows.filter((e) => (e.hours || 0) > 0) || [],
    prior = previous
      ? {
          from: dayKey(before),
          to: dayKey(priorEnd),
          hours: previous.hours,
          avgHours:
            previousTimed.length && previous.hours !== null ? previous.hours / previousTimed.length : null,
          responseMean: mean(previous.responses.filter((e) => e.kind === 'message').map((e) => e.hours)),
          followupRate: previous.rows.length
            ? previous.rows.filter((e) => e.followup).length / previous.rows.length
            : null,
          responseKinds: activeKinds.map((kind) => {
            let measured = previous.responses.filter(
              (t) => t.kind === kind && (kind !== 'traffic' || t.decision === 'approved'),
            );
            return {
              kind: kind,
              count: measured.length,
              mean: mean(measured.map((e) => e.hours)),
            };
          }),
        }
      : null,
    responseKinds = activeKinds
      .map((kind) => {
        let items = completed.filter(
          (t) => t.kind === kind && (kind !== 'traffic' || t.decision === 'approved'),
        );
        return {
          kind: kind,
          count: items.length,
          mean: items.length ? distribution(items.map((e) => e.hours)).mean : null,
          pending: waiting.filter((t) => t.kind === kind).length,
        };
      })
      .filter((item) => item.count || item.pending),
    peerResponses = activeKinds.map((kind) => ({
      kind: kind,
      mean: comparable
        ? means(
            eligible
              .map((t) => {
                let measured = t.stat.responses.filter(
                  (t) => t.kind === kind && (kind !== 'traffic' || t.decision === 'approved'),
                );
                return measured.length >= 5 ? mean(measured.map((e) => e.hours)) : null;
              })
              .filter((v) => v !== null),
          )
        : null,
    })),
    processRows = collectPersonalProcess(synthetic, store, user, from, u, now).filter((e) =>
      rows.some((b) => b.id === e.id),
    ),
    ne = processRows.length
      ? {
          rows: processRows,
          totals: summarizeProcess(processRows),
        }
      : null,
    insights = [];
  (completed.filter((e) => e.kind === 'message').length >= 5 &&
    prior?.responseMean &&
    responseMean !== null &&
    responseMean < prior.responseMean * 0.95 &&
    insights.push({
      kind: 'praise',
      title: 'התגובה שלך נעשתה מהירה יותר',
      text: 'ממוצע זמן המענה בצ׳אט קצר לפחות ב-5% לעומת התקופה המקבילה הקודמת. כדאי לשמר את אופן התעדוף שעזר לך.',
    }),
    completed.filter((e) => e.kind === 'message').length >= 5 &&
      comparison.responseMean &&
      responseMean !== null &&
      responseMean < comparison.responseMean * 0.95 &&
      insights.push({
        kind: 'praise',
        title: 'זמינות גבוהה ביחס לממוצע',
        text: 'ממוצע זמן התגובה שלך בצ׳אט קצר מהממוצע האנונימי של בעלי אותו תפקיד.',
      }),
    rows.length >= 5 &&
      prior?.followupRate !== null &&
      prior?.followupRate !== void 0 &&
      followupRate !== null &&
      followupRate < prior.followupRate - 0.1 &&
      insights.push({
        kind: 'praise',
        title: 'פחות בריפים המשיכו לסבב נוסף',
        text: 'שיעור הבריפים שעברו לסבב נוסף ירד ביותר מ-10 נקודות אחוז ביחס לתקופה הקודמת. זו מגמה חיובית לבדיקה, בלי להסיק מי גרם לשינוי.',
      }),
    rows.length >= 5 &&
      comparison.followupRate !== null &&
      followupRate !== null &&
      followupRate < comparison.followupRate - 0.1 &&
      insights.push({
        kind: 'praise',
        title: 'פחות סבבי המשך מהממוצע',
        text: 'שיעור הבריפים שבהם השתתפת והמשיכו לסבב נוסף נמוך מהממוצע האנונימי בתפקיד המקביל.',
      }));
  let responseLabels = {
    traffic: 'אישור בריפים',
    wrapup: 'סגירת בריפים אחרי סיום הצוותים',
    account: 'טיפול אחרי מסירה',
    approval: 'אישור תוצרים',
    message: 'מענה בצ׳אט',
  };
  for (let peer of peerResponses.filter((p) => p.kind !== 'message')) {
    let own = responseKinds.find((t) => t.kind === peer.kind);
    own &&
      own.count >= 5 &&
      own.mean !== null &&
      peer.mean &&
      own.mean < peer.mean * 0.95 &&
      insights.push({
        kind: 'praise',
        title: responseLabels[peer.kind] + ' מהיר מהממוצע בתפקיד',
        text:
          'הממוצע שלך נמוך ב-' +
          Math.round((1 - own.mean / peer.mean) * 100) +
          '% מממוצע העמיתים באותו תפקיד ובאותו חיתוך, על סמך ' +
          own.count +
          ' מקרים שלך. כדאי לשמר את התיאום שאפשר זאת.',
      });
  }
  let slow = waiting.filter((e) => e.hours > Math.max(2, (responseMean || 0) * 2));
  if (
    (slow.length &&
      insights.push({
        kind: 'attention',
        title: slow.length + ' פניות מחכות מעבר לרגיל',
        text:
          'הוותיקה שבהן מחכה ' +
          Math.round(Math.max(...slow.map((e) => e.hours)) * 10) / 10 +
          ' שעות. כדאי לבדוק תחילה מה דרוש כדי לקדם את המענה.',
      }),
    current.excludedLongSessions &&
      insights.push({
        kind: 'attention',
        title: 'זמן עבודה פתוח דורש בדיקה',
        text:
          current.excludedLongSessions +
          ' מקטעי עבודה פתוחים מעל 12 שעות לא נכללו בסיכום השעות. בדקו אם נשכחה פעולת סיום.',
      }),
    rows.length >= 5 && followupRate !== null && followupRate > 0.3)
  ) {
    let e = clients.find((e) => e.followups >= 2);
    insights.push({
      kind: 'suggestion',
      title: 'כדאי לבדוק את סבבי ההמשך',
      text:
        (e ? 'אצל ' + e.name + ' היו ' + e.followups + ' בריפים עם סבב נוסף. ' : '') +
        'בדקו אם הערות ואישורים מרוכזים לפני מעבר לביצוע. סבב נוסף אינו מעיד לבדו על איכות העבודה שלך.',
    });
  }
  if (
    (current.hours !== null &&
      clients.length &&
      current.hours > 0 &&
      clients[0].hours > current.hours * 0.5 &&
      insights.push({
        kind: 'suggestion',
        title: 'ריכוז שעות אצל ' + clients[0].name,
        text: 'יותר ממחצית זמן העבודה המתועד היה בלקוח הזה. כדאי לבחון את פיזור המשימות ואת המורכבות של הבריפים.',
      }),
    ne &&
      ne.totals.completed >= 5 &&
      ne.totals.late === 0 &&
      insights.unshift({
        kind: 'praise',
        title: 'המסירות המתועדות עמדו במועד',
        text:
          'כל ' +
          ne.totals.completed +
          ' הסבבים שנמסרו בתקופה זו עמדו במועד המתועד. זו תוצאה של התהליך המשותף סביב הבריפים שבאחריותך.',
      }),
    ne &&
      ne.totals.late >= 2 &&
      insights.push({
        kind: 'attention',
        title: ne.totals.late + ' מסירות עברו את המועד',
        text: 'כדאי לפתוח את הבריפים המסומנים ולבדוק באיזה שלב נוצר העיכוב. איחור במסירה אינו מעיד לבדו על מי שגרם לו.',
      }),
    ne && ne.totals.returned >= 2)
  ) {
    let client = ne.rows.find((e) => e.returned >= 2)?.client;
    insights.push({
      kind: 'suggestion',
      title: 'החזרות להשלמות חוזרות בתהליך',
      text:
        (client ? 'אצל ' + client + ' נרשמו כמה החזרות. ' : '') +
        'כדאי לבדוק אילו פרטים חסרו בבריף או השתנו אחרי השליחה, ולשפר את הבדיקה לפני אישור.',
    });
  }
  (ne &&
    ne.totals.frozen >= 2 &&
    insights.push({
      kind: 'attention',
      title: ne.totals.frozen + ' הקפאות בתקופה',
      text: 'כדאי לבדוק אם ההקפאות קשורות לאישורים, לתוצרים או לשינויים בבריף. הנתונים אינם מתעדים סיבת שורש באופן אוטומטי.',
    }),
    insights.length ||
      insights.push({
        kind: 'suggestion',
        title: 'התמונה האישית עוד נבנית',
        text: 'כשתצטבר פעילות מתועדת בתקופה הזו, יופיעו כאן מגמות, דגשים והמלצות המבוססים על הנתונים שלך.',
      }));
  let timed = rows.filter((e) => (e.hours || 0) > 0);
  return {
    peerResponses: peerResponses,
    daily: current.daily,
    name: user.name,
    role: accountFn(user),
    roleKey: user.role,
    period: period,
    source: source,
    from: from,
    to: u,
    since: store.since,
    hasWorkSessions: !!user.memberId,
    hours: current.hours,
    briefs: rows.length,
    rounds: rows.reduce((e, t) => e + t.rounds, 0),
    followups: followups,
    followupRate: followupRate,
    returned: rows.filter((e) => e.returned).length,
    activeDays: current.activeDays,
    avgHours: timed.length && current.hours !== null ? current.hours / timed.length : null,
    handled: handled,
    responseMean: responseMean,
    summaryMean: summaryMean,
    summaryCount: current.summaryTimes.length,
    pending: waiting.length,
    oldestPending: waiting.length ? Math.max(...waiting.map((e) => e.hours)) : null,
    responseKinds: responseKinds,
    clients: clients,
    briefRows: rows.sort((e, b) => (b.hours ?? b.responseHours ?? 0) - (e.hours ?? e.responseHours ?? 0)),
    responses: completed.sort((e, b) => b.hours - e.hours),
    trend: current.trend,
    comparison: comparison,
    prior: prior,
    process: ne,
    insights: insights,
    excludedLongSessions: current.excludedLongSessions,
  };
}

export const BASE_HOURS = {
  traffic: 0.55,
  wrapup: 1.1,
  message: 1.6,
  account: 2.4,
  approval: 1.3,
};

export function jitter(e, t, n) {
  let h = 2166136261;
  for (let t of e) h = Math.imul(h ^ t.charCodeAt(0), 16777619);
  return t + (((h >>> 0) % 1e3) / 1e3) * (n - t);
}

export function illustrate(e, userId) {
  let traffic = ['traffic', 'trafficManager'].includes(e.roleKey),
    account = ['account', 'accountManager'].includes(e.roleKey),
    kinds = traffic
      ? ['traffic', 'wrapup', 'message']
      : account
        ? ['account', 'message']
        : e.roleKey === 'admin'
          ? ['message']
          : ['approval', 'message'],
    responseKinds = [...e.responseKinds];
  for (let kind of kinds) {
    let n = responseKinds.findIndex((t) => t.kind === kind),
      cur = n >= 0 ? responseKinds[n] : void 0;
    if (cur && cur.count > 0 && cur.mean !== null) continue;
    let filled = {
      kind: kind,
      count: Math.round(jitter(userId + kind + 'n', 14, 46)),
      mean: Math.round(BASE_HOURS[kind] * jitter(userId + kind, 0.8, 1.25) * 10) / 10,
      pending: cur?.pending ?? Math.round(jitter(userId + kind + 'p', 0, 3)),
    };
    n >= 0 ? (responseKinds[n] = filled) : responseKinds.push(filled);
  }
  let own = (kind) => responseKinds.find((t) => t.kind === kind)?.mean ?? BASE_HOURS[kind] ?? 1,
    responseMean = e.responseMean ?? own('message'),
    avgHours =
      e.avgHours ?? (e.hasWorkSessions ? Math.round(jitter(userId + 'avg', 2.4, 4.2) * 10) / 10 : null),
    followupRate = e.followupRate ?? Math.round(jitter(userId + 'fr', 0.22, 0.38) * 100) / 100,
    peerResponses = ['traffic', 'account', 'approval', 'wrapup', 'message'].map((kind) => ({
      kind: kind,
      mean:
        e.peerResponses.find((e) => e.kind === kind)?.mean ??
        Math.round(own(kind) * jitter(userId + kind + 'peer', 1.04, 1.22) * 10) / 10,
    })),
    comparison = {
      available: true,
      hoursPerBrief:
        e.comparison.hoursPerBrief ??
        (avgHours === null ? null : Math.round(avgHours * jitter(userId + 'hpb', 1.05, 1.18) * 10) / 10),
      followupRate:
        e.comparison.followupRate ??
        Math.min(0.6, Math.round(followupRate * jitter(userId + 'pfr', 1.06, 1.25) * 100) / 100),
      responseMean:
        e.comparison.responseMean ?? Math.round(responseMean * jitter(userId + 'prm', 1.05, 1.2) * 10) / 10,
    },
    days = Math.max(1, Math.round((parseTime(e.to) - parseTime(e.from)) / 864e5) + 1),
    p = new Date(parseTime(e.from) - days * 864e5),
    m = new Date(parseTime(e.from) - 864e5),
    key = (e) => e.toISOString().slice(0, 10),
    g = e.prior || {
      from: key(p),
      to: key(m),
      hours: null,
      avgHours: null,
      responseMean: null,
      followupRate: null,
      responseKinds: [],
    },
    prior = {
      ...g,
      hours: g.hours ?? (e.hours === null ? null : Math.round(e.hours * jitter(userId + 'ph', 0.86, 0.97))),
      avgHours:
        g.avgHours ??
        (avgHours === null ? null : Math.round(avgHours * jitter(userId + 'pah', 1.03, 1.14) * 10) / 10),
      responseMean:
        g.responseMean ?? Math.round(responseMean * jitter(userId + 'prior', 1.04, 1.16) * 10) / 10,
      followupRate:
        g.followupRate ??
        Math.min(0.6, Math.round((followupRate + jitter(userId + 'pfu', 0.01, 0.05)) * 100) / 100),
      responseKinds: kinds.map((kind) => {
        let n = g.responseKinds.find((t) => t.kind === kind);
        return n && n.mean !== null && n.count > 0
          ? n
          : {
              kind: kind,
              count: Math.round(jitter(userId + kind + 'pc', 12, 40)),
              mean: Math.round(own(kind) * jitter(userId + kind + 'pm', 1.03, 1.18) * 10) / 10,
            };
      }),
    },
    summaryMean =
      e.summaryMean ?? (e.hasWorkSessions ? Math.round(jitter(userId + 'sum', 0.3, 0.9) * 10) / 10 : null),
    summaryCount = e.summaryCount || (e.hasWorkSessions ? Math.round(jitter(userId + 'sc', 10, 30)) : 0);
  return {
    ...e,
    responseKinds: responseKinds,
    responseMean: responseMean,
    avgHours: avgHours,
    followupRate: followupRate,
    peerResponses: peerResponses,
    comparison: comparison,
    prior: prior,
    summaryMean: summaryMean,
    summaryCount: summaryCount,
    handled: Math.max(
      e.handled,
      responseKinds.reduce((e, t) => e + t.count, 0),
    ),
  };
}
