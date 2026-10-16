import {managedStudioMembers,userRole,allowed,approveBrief,markParallelCompletion,briefTraffic,canHandleTraffic,compareMemberPriority,confirmBriefPlacement,dateAt,isTraffic,memberUser,requirePermission,userActive,visibleBrief,type Brief,type DemoState,type UserId} from './briefly.ts';

// Day bar: today + the next four working days (Sunday–Thursday) by weekday name, then 'בהמשך'.
const WEEKDAYS=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
function workDates():string[]{const out=[dateAt(0).slice(0,10)];for(let i=1;out.length<5&&i<14;i++){const d=dateAt(i);const wd=new Date(d.slice(0,10)+'T12:00:00').getDay();if(wd!==5&&wd!==6)out.push(d.slice(0,10));}return out;}
const WORK_DATES=workDates();
export const PLAN_DAYS:string[]=[...WORK_DATES.map((d,i)=>i===0?'היום':WEEKDAYS[new Date(d+'T12:00:00').getDay()]),'בהמשך'];
export type PlanDay=string;
export type MemberPlacement={date:string;beforeId?:number};
export type TeamPlacement=Record<string,MemberPlacement>;
export function planDay(date:string):PlanDay{
 const d=date.slice(0,10);const i=WORK_DATES.findIndex(w=>d<=w);
 return i<0?'בהמשך':PLAN_DAYS[i];
}
export function dateForPlanDay(day:PlanDay){const i=PLAN_DAYS.indexOf(day);if(i>=0&&i<WORK_DATES.length)return WORK_DATES[i];const last=new Date(WORK_DATES[WORK_DATES.length-1]+'T12:00:00');last.setDate(last.getDate()+1);return last.toISOString().slice(0,10);}
export function memberPlanDate(b:Brief,memberId:string){return b.memberPlanDates?.[memberId]||b.priorityDate||dateAt().slice(0,10);}
export function memberPlanDay(b:Brief,memberId:string){return planDay(memberPlanDate(b,memberId));}
export function plannedMembers(b:Brief){return [...new Set([...Object.values(b.assignees),...Object.entries(b.approverAssignments||{}).filter(([role])=>!['טראפיק','תקציבאי/ת'].includes(role)).map(([,id])=>id)])];}
export function memberQueue(s:DemoState,memberId:string,day?:PlanDay){return s.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&plannedMembers(b).includes(memberId)&&(!day||memberPlanDay(b,memberId)===day)).sort((a,b)=>compareMemberPriority(s,memberId,a,b)||a.id-b.id);}
export function sharedPlanDay(b:Brief):PlanDay{
 const days=plannedMembers(b).map(id=>memberPlanDay(b,id));
 // A brief approved without any assignment is planned by its deadline until someone is placed on it.
 const unassigned=!Object.values(b.assignees||{}).some(Boolean);
 return PLAN_DAYS.find(day=>days.includes(day))||planDay(unassigned&&b.deadline?b.deadline.slice(0,10):b.priorityDate||dateForPlanDay('היום'));
}
export function sharedPlanRanks(s:DemoState):Map<number,number>{
 const ranks=new Map<number,number>();
 for(const member of s.members)for(const day of PLAN_DAYS)memberQueue(s,member.id,day).forEach((b,index)=>{
  if(sharedPlanDay(b)===day)ranks.set(b.id,Math.min(ranks.get(b.id)??Infinity,index+1));
 });
 return ranks;
}
export function compareSharedPlan(ranks:Map<number,number>,a:Brief,b:Brief){return (ranks.get(a.id)??Infinity)-(ranks.get(b.id)??Infinity)||a.deadline.localeCompare(b.deadline)||a.id-b.id;}
export function canPlanMember(s:DemoState,actor:UserId,b:Brief,memberId:string,shared=false){
 if(!allowed(s,actor,'priority')||!visibleBrief(s,actor,b)||!['active','placement'].includes(b.stage)||b.splitIds?.length||!plannedMembers(b).includes(memberId))return false;
 if(userRole(actor)==='studioManager')return managedStudioMembers(s,actor).some(m=>m.id===memberId);
 return shared&&isTraffic(actor)&&allowed(s,actor,'overview')||canHandleTraffic(b,actor);
}
export function placeMemberBrief(s:DemoState,memberId:string,id:number,placement:MemberPlacement,actor:UserId,shared=false):DemoState{
 const b=s.briefs.find(b=>b.id===id);
 if(!b||!canPlanMember(s,actor,b,memberId,shared))throw new Error('אין הרשאה לשינוי השיבוץ ברשימת העובד.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(placement.date)||!Number.isFinite(Date.parse(placement.date)))throw new Error('יש לבחור יום עבודה תקין.');
 const day=planDay(placement.date),others=memberQueue(s,memberId,day).filter(x=>x.id!==id);
 if(placement.beforeId!==undefined&&!others.some(x=>x.id===placement.beforeId))throw new Error('מיקום השיבוץ השתנה. יש לבחור מיקום ברשימה העדכנית.');
 const current=memberQueue(s,memberId,day),before=current.findIndex(x=>x.id===id),target=placement.beforeId===undefined?others.length:others.findIndex(x=>x.id===placement.beforeId);
 if(before===target&&memberPlanDate(b,memberId)===placement.date)return s;
 const ids=memberQueue(s,memberId).filter(x=>x.id!==id).map(x=>x.id);
 const anchor=placement.beforeId??others.at(-1)?.id;
 const index=anchor===undefined?ids.length:ids.indexOf(anchor)+(placement.beforeId===undefined?1:0);
 ids.splice(Math.max(0,index),0,id);
 return {...s,memberOrders:{...s.memberOrders,[memberId]:ids},briefs:s.briefs.map(x=>x.id===id?{...x,memberPlanDates:{...x.memberPlanDates,[memberId]:placement.date},priorityMove:{id:crypto.randomUUID(),memberId},history:[...x.history,{time:new Date().toISOString(),text:'שיבוץ ברשימת '+(s.members.find(m=>m.id===memberId)?.name||memberId)+' ל'+day+', מקום '+(target+1)+' על ידי '+(s.organization?.users.find(u=>u.id===actor)?.name||actor)}]}:x)};
}
export function approveWithMemberPlans(s:DemoState,id:number,assign:Record<string,string>,plans:TeamPlacement,actor:UserId):DemoState{
 const original=s.briefs.find(b=>b.id===id);if(!original)throw new Error('הבריף לא נמצא.');
 requirePermission(s,actor,'approve');
 if(!canHandleTraffic(original,actor))throw new Error('אין הרשאה לאישור הבריף.');
 for(const role of original.roles)if(assign[role]&&!plans[assign[role]])throw new Error('יש לקבוע מיקום ברשימת המשימות של כל איש צוות ששובץ.');
 // Older drafts already in placement still pass through the same assignment validation.
 let next=approveBrief(original.stage==='placement'?{...s,briefs:s.briefs.map(b=>b.id===id?{...b,stage:'pending'}:b)}:s,id,assign,actor);
 const approved=next.briefs.find(b=>b.id===id)!;
 for(const childId of approved.splitIds||[id]){
  const child=next.briefs.find(b=>b.id===childId)!;
  for(const memberId of new Set(Object.values(child.assignees)))next=placeMemberBrief(next,memberId,childId,plans[memberId],actor);
  next=confirmBriefPlacement(next,childId,actor);
 }
 return next;
}

export function approveWithCompletion(s:DemoState,id:number,assign:Record<string,string>,plans:TeamPlacement,note:string,actor:UserId):DemoState{
 return markParallelCompletion(approveWithMemberPlans(s,id,assign,plans,actor),id,note,actor);
}
