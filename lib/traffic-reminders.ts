import type {Brief, DemoState, Message} from './briefly';

export type TrafficReminderKind = 'approval'|'summary'|'work'|'start'|'soon'|'receipt';
export function missingSummaryRoles(b:Brief):string[]{
 if(b.stage!=='active'||b.work!=='done'||!b.roles.every(role=>b.assignees[role]&&(b.roleWork?.[role]||b.work)==='done'))return [];
 return b.roles.filter(role=>!b.memberSummaries?.some(s=>s.round===b.round&&s.role===role&&s.memberId===b.assignees[role]));
}
export function trafficReminderTargets(s:DemoState,b:Brief,kind:TrafficReminderKind):string[]{
 if(b.stage!=='active'||b.frozen||b.splitIds?.length)return [];
 const members=kind==='approval'?[...(b.studioReview?.status==='pending'?[b.studioReview.reviewer]:[]),...Object.values(b.approvals||{}).filter(a=>a.status==='pending').map(a=>a.reviewer)]:kind==='work'?lateMembers(b):kind==='start'||kind==='soon'?dueSoonMembers(b,kind==='start'?'waiting':'working'):kind==='receipt'?unacknowledgedMembers(b):missingSummaryRoles(b).map(role=>b.assignees[role]);
 return [...new Set(members.flatMap(id=>{const user=s.organization?.users.find(u=>u.active&&(u.memberId===id||u.id===id));return user?[user.id]:[];}))];
}
// Members still working after the deadline passed (or done without a summary handled by 'summary').
const localDay=(offset=0)=>{const d=new Date(Date.now()+offset*86400000);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);};
// Deadline is approaching: today or the next working day (Friday/Saturday are skipped).
export function deadlineSoon(b:Brief):boolean{if(!b.deadline)return false;const day=b.deadline.slice(0,10);let next=1;while([5,6].includes(new Date(localDay(next)+'T12:00:00').getDay()))next++;return day>=localDay(0)&&day<=localDay(next);}
export function dueSoonMembers(b:Brief,status:'waiting'|'working'):string[]{if(b.stage!=='active'||b.frozen||!deadlineSoon(b))return [];return [...new Set(b.roles.filter(r=>b.assignees[r]&&(b.roleWork?.[r]||b.work)===status&&!unacknowledgedMembers(b).includes(b.assignees[r])).map(r=>b.assignees[r]))];}
export function unacknowledgedMembers(b:Brief):string[]{if(b.stage!=='active'||b.splitIds?.length)return [];return [...new Set(Object.values(b.assignees).filter(id=>{const n=b.messages.findLast(m=>m.kind==='brief-assignment'&&m.memberId===id&&m.round===b.round);return !!n&&!n.resolved;}))];}
export function lateMembers(b:Brief):string[]{const today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);if(b.stage!=='active'||!b.deadline||b.deadline.slice(0,10)>=today)return [];return [...new Set(b.roles.filter(r=>b.assignees[r]&&(b.roleWork?.[r]||b.work)!=='done').map(r=>b.assignees[r]))];}
export function trafficReminderVisible(b:Brief,m:Message,memberId:string):boolean{
 if(b.stage!=='active'||b.frozen||b.round!==m.round)return false;
 if(m.workflow?.scope==='approval')return b.studioReview?.status==='pending'&&b.studioReview.reviewer===memberId&&b.studioReview.submittedAt===m.workflow.value||Object.values(b.approvals||{}).some(a=>a.status==='pending'&&a.reviewer===memberId);
 if(m.workflow?.scope==='work')return lateMembers(b).includes(memberId);
 if(m.workflow?.scope==='start')return dueSoonMembers(b,'waiting').includes(memberId);
 if(m.workflow?.scope==='soon')return dueSoonMembers(b,'working').includes(memberId);
 if(m.workflow?.scope==='receipt')return unacknowledgedMembers(b).includes(memberId);
 return missingSummaryRoles(b).some(role=>b.assignees[role]===memberId);
}
