// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { briefTraffic, briefAccount } from '@/lib/briefly';
import { buildAnalytics, analyzeResponses, distribution, parseTime, dayKey } from '@/lib/analytics';
import { collectPersonalProcess, summarizeProcess } from '@/lib/personal-process';
import { dailyActivity } from '@/lib/statistics-metrics';

export function managementTeam(data, managerId) {
  let org = data.organization,
    manager = org?.users.find((e) => e.id === managerId),
    kind =
      manager?.role === 'trafficManager'
        ? 'traffic'
        : manager?.role === 'accountManager'
          ? 'account'
          : manager?.role === 'studioManager'
            ? 'studio'
            : null,
    teams = org?.teams.filter((e) => e.managerId === managerId && e.kind === kind).map((e) => e.id) || [];
  return {
    kind: kind,
    people: (org?.users || []).filter((e) => e.active && e.role === kind && teams.includes(e.teamId)),
  };
}

export function managerStatistics(data, store, managerId, r, now = Date.now(), person = 'all') {
  let team = managementTeam(data, managerId),
    ids = new Set(team.people.map((e) => e.id)),
    kinds = team.kind === 'traffic' ? ['traffic', 'wrapup', 'message'] : ['account', 'message'],
    briefs = (store.demoBriefs || data.briefs).filter((b) =>
      ids.has(team.kind === 'traffic' ? briefTraffic(b) : briefAccount(b)),
    ),
    records = Object.fromEntries(
      briefs.flatMap((b) => {
        let record = store.records[b.id];
        return record
          ? [
              [
                b.id,
                {
                  ...record,
                  sessions: [],
                  responses: (record.responses || []).filter(
                    (e) => ids.has(e.personId) && kinds.includes(e.kind),
                  ),
                },
              ],
            ]
          : [];
      }),
    ),
    scopedStore = {
      ...store,
      records: records,
      demoBriefs: briefs,
    },
    f = buildAnalytics(
      {
        ...data,
        briefs: briefs,
      },
      scopedStore,
      {
        ...r,
        member: 'all',
        team: 'all',
        traffic: 'all',
        account: 'all',
      },
      now,
    ),
    selected = person === 'all' ? team.people : team.people.filter((e) => e.id === person),
    selectedIds = new Set(selected.map((e) => e.id)),
    rows = f.rows
      .filter((e) => selectedIds.has(team.kind === 'traffic' ? briefTraffic(e.brief) : briefAccount(e.brief)))
      .map((e) => ({
        ...e,
        record: {
          ...e.record,
          responses: (e.record.responses || []).filter((item) => selectedIds.has(item.personId)),
        },
      })),
    responses = analyzeResponses({
      ...f,
      rows: rows,
    }),
    allResponses = analyzeResponses(f),
    comparison = team.people.map((user) => {
      let ownRows = f.rows.filter(
          (t) => (team.kind === 'traffic' ? briefTraffic(t.brief) : briefAccount(t.brief)) === user.id,
        ),
        handled = allResponses.completed.filter((t) => t.personId === user.id),
        pending = allResponses.pending.filter((t) => t.personId === user.id);
      return {
        user: user,
        briefs: ownRows.length,
        open: ownRows.filter((e) => e.state.stage !== 'closed').length,
        handled: handled.length,
        pending: pending.length,
        metrics: kinds.map((kind) => ({
          kind: kind,
          stats: distribution(handled.filter((t) => t.kind === kind).map((e) => e.hours)),
          pending: pending.filter((t) => t.kind === kind).length,
        })),
      };
    }),
    metrics = kinds.map((kind) => ({
      kind: kind,
      stats: distribution(responses.completed.filter((t) => t.kind === kind).map((e) => e.hours)),
      pending: responses.pending.filter((t) => t.kind === kind).length,
    })),
    selectedBriefIds = new Set(rows.map((e) => e.brief.id)),
    processRows = selected
      .flatMap((user) =>
        collectPersonalProcess(
          {
            ...data,
            briefs: briefs,
          },
          scopedStore,
          user,
          r.from,
          r.to,
          now,
        ),
      )
      .filter((e) => selectedBriefIds.has(e.id)),
    S = {
      rows: processRows,
      totals: summarizeProcess(processRows),
    },
    followupIds = new Set(
      rows
        .filter((e) => {
          let entries = (e.record.responses || []).filter((item) => parseTime(item.start) < f.end),
            n = Math.min(...entries.map((item) => item.round).filter((round) => round > 0));
          return (
            Number.isFinite(n) &&
            e.record.events.some(
              (e) =>
                e.round > n && e.kind !== 'baseline' && parseTime(e.at) >= f.start && parseTime(e.at) < f.end,
            )
          );
        })
        .map((e) => e.brief.id),
    ),
    clients = [...new Set(rows.map((e) => e.brief.client))].map((name) => ({
      name: name,
      briefs: rows.filter((t) => t.brief.client === name).length,
      followups: rows.filter((t) => t.brief.client === name && followupIds.has(t.brief.id)).length,
      handled: responses.completed.filter((t) => t.brief.client === name).length,
      pending: responses.pending.filter((t) => t.brief.client === name).length,
    })),
    timeline = new Map(),
    bucket = (e) => {
      let t = dayKey(e);
      return (
        timeline.has(t) ||
          timeline.set(t, {
            date: t,
            handled: 0,
            received: 0,
          }),
        timeline.get(t)
      );
    };
  for (let item of responses.completed) bucket(item.end).handled++;
  for (let row of rows)
    for (let item of row.record.responses || [])
      !item.baseline &&
        parseTime(item.start) >= f.start &&
        parseTime(item.start) < f.end &&
        bucket(item.start).received++;
  return {
    process: S,
    followups: followupIds.size,
    daily: dailyActivity(rows, f.start, f.end),
    kind: team.kind,
    people: team.people,
    selected: selected,
    rows: rows,
    responses: responses,
    comparison: comparison,
    metrics: metrics,
    clients: clients,
    trend: [...timeline.values()].sort((e, b) => e.date.localeCompare(b.date)),
    valid: f.valid,
    briefCount: rows.length,
    open: rows.filter((e) => e.state.stage !== 'closed').length,
    approved: responses.completed.filter((e) => e.kind === 'traffic' && e.decision === 'approved').length,
    returned: responses.completed.filter((e) => e.kind === 'traffic' && e.decision === 'returned').length,
    oldest: responses.pending.length ? Math.max(...responses.pending.map((e) => e.hours)) : null,
  };
}

export function studioManagerStatistics(data, store, managerId, r, now = Date.now(), person = 'all') {
  let team = managementTeam(data, managerId),
    people = team.kind === 'studio' ? team.people.filter((e) => e.memberId) : [],
    users = new Set(people.map((e) => e.id)),
    members = new Set(people.map((e) => e.memberId)),
    selected = person === 'all' ? people : people.filter((e) => e.id === person),
    selectedUsers = new Set(selected.map((e) => e.id)),
    selectedMembers = new Set(selected.map((e) => e.memberId)),
    briefs = (store.demoBriefs || data.briefs).filter(
      (b) =>
        Object.values(b.assignees).some((e) => members.has(e)) ||
        (store.records[b.id]?.sessions || []).some((e) => members.has(e.memberId)),
    ),
    records = Object.fromEntries(
      briefs.flatMap((b) => {
        let n = store.records[b.id];
        return n
          ? [
              [
                b.id,
                {
                  ...n,
                  sessions: n.sessions.filter((e) => members.has(e.memberId)),
                  responses: (n.responses || []).filter(
                    (item) => users.has(item.personId) && ['approval', 'message'].includes(item.kind),
                  ),
                },
              ],
            ]
          : [];
      }),
    ),
    scopedData = {
      ...data,
      briefs: briefs,
      members: data.members.filter((m) => members.has(m.id)),
    },
    safeFilters = {
      ...r,
      member: 'all',
      team: 'all',
      traffic: 'all',
      account: 'all',
    },
    _ = buildAnalytics(
      scopedData,
      {
        ...store,
        records: records,
        demoBriefs: briefs,
      },
      safeFilters,
      now,
    ),
    ownBriefs = briefs.filter(
      (b) =>
        Object.values(b.assignees).some((e) => selectedMembers.has(e)) ||
        records[b.id]?.sessions.some((e) => selectedMembers.has(e.memberId)),
    ),
    ownRecords = Object.fromEntries(
      ownBriefs.flatMap((b) => {
        let t = records[b.id];
        return t
          ? [
              [
                b.id,
                {
                  ...t,
                  sessions: t.sessions.filter((e) => selectedMembers.has(e.memberId)),
                  responses: (t.responses || []).filter((item) => selectedUsers.has(item.personId)),
                },
              ],
            ]
          : [];
      }),
    ),
    measured = buildAnalytics(
      {
        ...scopedData,
        briefs: ownBriefs,
      },
      {
        ...store,
        records: ownRecords,
        demoBriefs: ownBriefs,
      },
      safeFilters,
      now,
    ),
    result = {
      ...measured,
      people: measured.people.filter((p) => selectedMembers.has(p.id)),
    },
    responses = analyzeResponses(result),
    timed = result.rows.filter((e) => e.slices.length);
  return {
    people: people,
    selected: selected,
    result: result,
    responses: responses,
    kinds: ['approval', 'message'].map((kind) => ({
      kind: kind,
      stats: distribution(responses.completed.filter((t) => t.kind === kind).map((e) => e.hours)),
      pending: responses.pending.filter((t) => t.kind === kind).length,
    })),
    timed: timed.length,
    durations: distribution(timed.map((e) => e.hours)),
    daily: dailyActivity(result.rows, result.start, result.end),
    comparison: people.map((user) => ({
      user: user,
      metric: _.people.find((p) => p.id === user.memberId),
    })),
  };
}
