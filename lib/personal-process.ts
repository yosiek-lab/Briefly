import {roundCompletions,type DemoState,type OrgUser} from './briefly.ts';
import {distribution,rangeLimits,type AnalyticsResult,type AnalyticsStore,type ResponseItem} from './analytics.ts';
import {trafficDeliveryHours} from './traffic-response.ts';

export interface ProcessBrief {
 id:number;title:string;client:string;department:string;returned:number;frozen:number;late:number;overdueOpen:boolean;pendingReturns:boolean;completed:number;followups:number;
 trafficDecisions:number[];trafficApproved:number[];trafficDelivery:number[];returnResubmitted:number[];wrapup:number[];afterSummary:number[];accountHandling:number[];chatReplies:number[];
 pendingTraffic:boolean;pendingWrapup:boolean;pendingAccount:boolean;
}
export interface ProcessTotals {
 briefs:number;creative:number;studio:number;combined:number;returned:number;frozen:number;late:number;overdueOpen:number;pendingReturns:number;completed:number;followups:number;
 trafficDecisions:number;trafficDecisionMean:number|null;trafficApprovedMean:number|null;trafficDeliveryMean:number|null;trafficDeliveries:number;returnResubmittedMean:number|null;
 wrapupMean:number|null;afterSummaryMean:number|null;accountHandlingMean:number|null;chatMean:number|null;
 pendingTraffic:number;pendingWrapup:number;pendingAccount:number;
}
const hour=3600000;
const mean=(values:number[])=>values.length?distribution(values).mean:null;
const durations=(items:ResponseItem[],kind:ResponseItem['kind'],begin:number,end:number)=>items.filter(r=>r.kind===kind&&!r.baseline&&r.outcome==='handled'&&r.end&&Date.parse(r.end)>=begin&&Date.parse(r.end)<end).map(r=>(Date.parse(r.end!)-Date.parse(r.start))/hour).filter(n=>Number.isFinite(n)&&n>=0);
export function summarizeProcess(rows:ProcessBrief[]):ProcessTotals{
 const times=(key:'trafficDecisions'|'trafficApproved'|'trafficDelivery'|'returnResubmitted'|'wrapup'|'afterSummary'|'accountHandling'|'chatReplies')=>rows.flatMap(r=>r[key]);
 return {briefs:rows.length,creative:rows.filter(r=>r.department==='creative').length,studio:rows.filter(r=>r.department==='studio').length,combined:rows.filter(r=>r.department==='combined').length,
  returned:rows.reduce((n,r)=>n+r.returned,0),frozen:rows.reduce((n,r)=>n+r.frozen,0),late:rows.reduce((n,r)=>n+r.late,0),overdueOpen:rows.filter(r=>r.overdueOpen).length,pendingReturns:rows.filter(r=>r.pendingReturns).length,completed:rows.reduce((n,r)=>n+r.completed,0),followups:rows.reduce((n,r)=>n+r.followups,0),
  trafficDecisions:times('trafficDecisions').length,trafficDecisionMean:mean(times('trafficDecisions')),trafficApprovedMean:mean(times('trafficApproved')),trafficDeliveryMean:mean(times('trafficDelivery')),trafficDeliveries:times('trafficDelivery').length,returnResubmittedMean:mean(times('returnResubmitted')),
  wrapupMean:mean(times('wrapup')),afterSummaryMean:mean(times('afterSummary')),accountHandlingMean:mean(times('accountHandling')),chatMean:mean(times('chatReplies')),
  pendingTraffic:rows.filter(r=>r.pendingTraffic).length,pendingWrapup:rows.filter(r=>r.pendingWrapup).length,pendingAccount:rows.filter(r=>r.pendingAccount).length};
}
function collectProcess(s:DemoState,store:AnalyticsStore,user:OrgUser|undefined,from:string,to:string,now:number,allowedIds?:Set<number>):ProcessBrief[]{
 const {start,end}=rangeLimits(from,to,now),all=store.demoBriefs||s.briefs,rows:ProcessBrief[]=[];
 const traffic=user?.role==='traffic'||user?.role==='trafficManager',account=user?.role==='account'||user?.role==='accountManager';
 if(user&&!traffic&&!account)return rows;
 for(const brief of all){
  if(brief.splitIds?.length||allowedIds&&!allowedIds.has(brief.id)||user&&(traffic?brief.trafficId||'traffic':brief.accountId||'account')!==user.id)continue;
  const record=store.records[brief.id];if(!record)continue;
  const events=record.events.filter(e=>Date.parse(e.at)<end).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  const inRange=(at:string)=>Date.parse(at)>=start&&Date.parse(at)<end;
  const responses=(record.responses||[]).filter(r=>!user||r.personId===user.id);
  const allHandled=responses.filter(r=>r.kind==='traffic'&&r.outcome==='handled'&&!r.baseline&&r.end&&inRange(r.end));
  const trafficDecisions=allHandled.map(r=>(Date.parse(r.end!)-Date.parse(r.start))/hour).filter(n=>n>=0&&Number.isFinite(n));
  const trafficApproved=allHandled.filter(r=>r.decision==='approved').map(r=>(Date.parse(r.end!)-Date.parse(r.start))/hour).filter(n=>n>=0&&Number.isFinite(n));
  const returnResubmitted:number[]=[];
  for(const event of events.filter(e=>e.returned)){const next=events.find(e=>e.round===event.round&&e.phase==='traffic'&&Date.parse(e.at)>Date.parse(event.at));if(next&&inRange(next.at))returnResubmitted.push((Date.parse(next.at)-Date.parse(event.at))/hour);}
  const completions=events.filter(e=>e.finished&&inRange(e.at));
  const latest=events.at(-1),lastReturn=[...events].reverse().find(e=>e.returned);
  const overdueOpen=!!latest&&['active','pending','returned'].includes(latest.stage)&&Number.isFinite(Date.parse(latest.deadline))&&Date.parse(latest.deadline)<end;
  const pendingReturns=!!lastReturn&&latest?.stage==='returned'&&!events.some(e=>e.phase==='traffic'&&e.round===lastReturn.round&&Date.parse(e.at)>Date.parse(lastReturn.at));
  const afterSummary:number[]=[];
  if(traffic||!user)for(const finished of completions){
   const summaries=[...(brief.memberSummaries||[]),...roundCompletions(brief).flatMap(c=>c.memberSummaries||[])].filter(m=>m.round===finished.round&&Date.parse(m.savedAt)<=Date.parse(finished.at));
   const saved=brief.roles.every(role=>summaries.some(m=>m.role===role))?summaries.sort((a,b)=>Date.parse(b.savedAt)-Date.parse(a.savedAt))[0]:undefined;
   if(saved)afterSummary.push((Date.parse(finished.at)-Date.parse(saved.savedAt))/hour);
  }
  const row:ProcessBrief={id:brief.id,title:brief.title,client:brief.client,department:brief.department,
   returned:events.filter(e=>e.returned&&inRange(e.at)).length,frozen:events.filter(e=>e.frozenStarted&&inRange(e.at)).length,
   late:completions.filter(e=>Number.isFinite(Date.parse(e.deadline))&&Date.parse(e.at)>Date.parse(e.deadline)).length,overdueOpen,pendingReturns,completed:completions.length,
   followups:events.filter(e=>e.kind!=='baseline'&&e.phase==='draft'&&e.round>1&&inRange(e.at)).length,
   trafficDecisions,trafficApproved,trafficDelivery:trafficDeliveryHours(record,start,end),returnResubmitted,wrapup:durations(responses,'wrapup',start,end),afterSummary,
   accountHandling:durations(responses,'account',start,end),chatReplies:durations(responses,'message',start,end),
   pendingTraffic:responses.some(r=>r.kind==='traffic'&&(!r.end||Date.parse(r.end)>=end)&&Date.parse(r.start)<end),
   pendingWrapup:responses.some(r=>r.kind==='wrapup'&&(!r.end||Date.parse(r.end)>=end)&&Date.parse(r.start)<end),
   pendingAccount:responses.some(r=>r.kind==='account'&&(!r.end||Date.parse(r.end)>=end)&&Date.parse(r.start)<end)};
  const activity=events.some(e=>e.kind!=='baseline'&&inRange(e.at))||responses.some(r=>r.end?inRange(r.end):inRange(r.start))||afterSummary.length||overdueOpen||pendingReturns||row.pendingTraffic||row.pendingWrapup||row.pendingAccount;
  if(activity)rows.push(row);
 }
 return rows.sort((a,b)=>(b.returned+b.frozen+b.late+b.followups)-(a.returned+a.frozen+a.late+a.followups)||a.client.localeCompare(b.client,'he'));
}
export function collectPersonalProcess(s:DemoState,store:AnalyticsStore,user:OrgUser,from:string,to:string,now:number){return collectProcess(s,store,user,from,to,now);}
export function collectOfficeProcess(s:DemoState,store:AnalyticsStore,result:AnalyticsResult,from:string,to:string,now:number){return collectProcess(s,store,undefined,from,to,now,new Set(result.rows.map(r=>r.brief.id)));}
