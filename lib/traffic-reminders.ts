import type {Brief, DemoState, Message} from './briefly';

export type TrafficReminderKind = 'approval'|'summary';
export function missingSummaryRoles(b:Brief):string[]{
 if(b.stage!=='active'||b.work!=='done'||!b.roles.every(role=>b.assignees[role]&&(b.roleWork?.[role]||b.work)==='done'))return [];
 return b.roles.filter(role=>!b.memberSummaries?.some(s=>s.round===b.round&&s.role===role&&s.memberId===b.assignees[role]));
}
export function trafficReminderTargets(s:DemoState,b:Brief,kind:TrafficReminderKind):string[]{
 if(b.stage!=='active'||b.frozen||b.splitIds?.length)return [];
 const members=kind==='approval'?(b.studioReview?.status==='pending'?[b.studioReview.reviewer]:[]):missingSummaryRoles(b).map(role=>b.assignees[role]);
 return [...new Set(members.flatMap(id=>{const user=s.organization?.users.find(u=>u.active&&(u.memberId===id||u.id===id));return user?[user.id]:[];}))];
}
export function trafficReminderVisible(b:Brief,m:Message,memberId:string):boolean{
 if(b.stage!=='active'||b.frozen||b.round!==m.round)return false;
 if(m.workflow?.scope==='approval')return b.studioReview?.status==='pending'&&b.studioReview.reviewer===memberId&&b.studioReview.submittedAt===m.workflow.value;
 return missingSummaryRoles(b).some(role=>b.assignees[role]===memberId);
}
