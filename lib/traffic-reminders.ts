// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export function missingSummaryRoles(e) {
  return e.stage === 'active'
    ? e.roles.filter(
        (t) =>
          e.assignees[t] &&
          (e.roleWork?.[t] || e.work) === 'done' &&
          !e.memberSummaries?.some(
            (n) =>
              n.round === e.round &&
              n.role === t &&
              n.memberId === e.assignees[t] &&
              !n.needsReview &&
              n.approval?.status !== 'changes',
          ),
      )
    : [];
}

export function trafficReminderTargets(e, t, n) {
  if (t.stage !== 'active' || t.frozen || t.splitIds?.length) return [];
  let r =
    n === 'approval'
      ? [
          ...(t.studioReview?.status === 'pending' ? [t.studioReview.reviewer] : []),
          ...Object.values(t.approvals || {})
            .filter((e) => e.status === 'pending')
            .map((e) => e.reviewer),
        ]
      : n === 'work'
        ? lateMembers(t)
        : n === 'start' || n === 'soon'
          ? dueSoonMembers(t, n === 'start' ? 'waiting' : 'working')
          : n === 'receipt'
            ? unacknowledgedMembers(t)
            : missingSummaryRoles(t).map((e) => t.assignees[e]);
  return [
    ...new Set(
      r.flatMap((t) => {
        let n = e.organization?.users.find((e) => e.active && (e.memberId === t || e.id === t));
        return n ? [n.id] : [];
      }),
    ),
  ];
}

export const localDay = (e = 0) => {
  let t = new Date(Date.now() + e * 864e5);
  return new Date(t.getTime() - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};

export function deadlineSoon(e) {
  if (!e.deadline) return false;
  let t = e.deadline.slice(0, 10),
    n = 1;
  for (; [5, 6].includes(new Date(localDay(n) + 'T12:00:00').getDay());) n++;
  return t >= localDay(0) && t <= localDay(n);
}

export function dueSoonMembers(e, t) {
  return e.stage !== 'active' || e.frozen || !deadlineSoon(e)
    ? []
    : [
        ...new Set(
          e.roles
            .filter(
              (n) =>
                e.assignees[n] &&
                (e.roleWork?.[n] || e.work) === t &&
                !unacknowledgedMembers(e).includes(e.assignees[n]),
            )
            .map((t) => e.assignees[t]),
        ),
      ];
}

export function unacknowledgedMembers(e) {
  return e.stage !== 'active' || e.splitIds?.length
    ? []
    : [
        ...new Set(
          Object.values(e.assignees).filter((t) => {
            let n = e.messages.findLast(
              (n) => n.kind === 'brief-assignment' && n.memberId === t && n.round === e.round,
            );
            return !!n && !n.resolved;
          }),
        ),
      ];
}

export function lateMembers(e) {
  let t = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  return e.stage !== 'active' || !e.deadline || e.deadline.slice(0, 10) >= t
    ? []
    : [
        ...new Set(
          e.roles
            .filter((t) => e.assignees[t] && (e.roleWork?.[t] || e.work) !== 'done')
            .map((t) => e.assignees[t]),
        ),
      ];
}

export function trafficReminderVisible(e, t, n) {
  return e.stage !== 'active' || e.frozen || e.round !== t.round
    ? false
    : t.workflow?.scope === 'approval'
      ? (e.studioReview?.status === 'pending' &&
          e.studioReview.reviewer === n &&
          e.studioReview.submittedAt === t.workflow.value) ||
        Object.values(e.approvals || {}).some((e) => e.status === 'pending' && e.reviewer === n)
      : t.workflow?.scope === 'work'
        ? lateMembers(e).includes(n)
        : t.workflow?.scope === 'start'
          ? dueSoonMembers(e, 'waiting').includes(n)
          : t.workflow?.scope === 'soon'
            ? dueSoonMembers(e, 'working').includes(n)
            : t.workflow?.scope === 'receipt'
              ? unacknowledgedMembers(e).includes(n)
              : missingSummaryRoles(e).some((t) => e.assignees[t] === n);
}
