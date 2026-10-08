import {dayKey,type BriefMetric} from './analytics.ts';
import {parseTime} from './analytics.ts';
export const mean=(values:number[])=>{const safe=values.filter(v=>Number.isFinite(v)&&v>=0);return safe.length?safe.reduce((a,b)=>a+b,0)/safe.length:null;};
// open: briefs being handled that day (pending, active, returned or frozen). Each daily count is a subset of it, so a share never exceeds 100%.
export type DailyActivity={date:string;entered:number;closed:number;late:number;frozen:number;open:number};
export function dailyActivity(rows:BriefMetric[],start:number,end:number):DailyActivity[]{
 const buckets=new Map<string,{entered:Set<number>;closed:Set<number>;late:Set<number>;frozen:Set<number>;open:Set<number>}>();
 const bucket=(at:number)=>{const key=dayKey(at);if(!buckets.has(key))buckets.set(key,{entered:new Set(),closed:new Set(),late:new Set(),frozen:new Set(),open:new Set()});return buckets.get(key)!;};
 if(Number.isFinite(start)&&Number.isFinite(end)){const firstKnown=Math.min(...rows.flatMap(r=>r.record.events.map(e=>parseTime(e.at))));const d=new Date(start>0?start:Number.isFinite(firstKnown)?firstKnown:end);d.setHours(0,0,0,0);for(let i=0;d.getTime()<end&&i<3700;i++,d.setDate(d.getDate()+1))bucket(d.getTime());}
 const add=(at:number,key:keyof Omit<DailyActivity,'date'>,id:number)=>{if(at>=start&&at<end){const b=bucket(at);b[key].add(id);b.open.add(id);}};
 const handledBetween=(from:number,to:number,id:number)=>{const d=new Date(Math.max(from,start));d.setHours(0,0,0,0);for(let i=0;d.getTime()<Math.min(to,end)&&i<400;i++,d.setDate(d.getDate()+1)){const at=Math.max(d.getTime(),from,start);if(at<Math.min(to,end))bucket(at).open.add(id);}};
 for(const r of rows){
  const events=r.record.events.filter(e=>parseTime(e.at)<end).sort((a,b)=>parseTime(a.at)-parseTime(b.at));
  const missed=new Set<number>();
  events.forEach((e,i)=>{
   const at=parseTime(e.at),next=i+1<events.length?parseTime(events[i+1].at):end,prev=events[i-1];
   if(['pending','active','returned'].includes(e.stage)||e.phase==='frozen')handledBetween(at,next,r.brief.id);
   if(e.kind!=='baseline'){
    if(e.phase==='execution'&&(!prev||prev.phase!=='execution'||prev.round!==e.round))add(at,'entered',r.brief.id);
    if(e.closed||e.phase==='closed'&&prev?.phase!=='closed')add(at,'closed',r.brief.id);
    if(e.frozenStarted||e.phase==='frozen'&&prev?.phase!=='frozen')add(at,'frozen',r.brief.id);
   }
   const deadline=parseTime(e.deadline);
   if(!missed.has(e.round)&&['active','pending','returned'].includes(e.stage)&&Number.isFinite(deadline)&&deadline<next){
    // A baseline already overdue cannot reveal the historical day it first became late.
    if(!(e.kind==='baseline'&&deadline<at))add(Math.max(at,deadline),'late',r.brief.id);
    missed.add(e.round);
   }
  });
 }
 return [...buckets].sort(([a],[b])=>a.localeCompare(b)).map(([date,v])=>({date,entered:v.entered.size,closed:v.closed.size,late:v.late.size,frozen:v.frozen.size,open:v.open.size}));
}
export function lifecycle(row:BriefMetric,end:number){
 const events=row.record.events.filter(e=>parseTime(e.at)<end).sort((a,b)=>parseTime(a.at)-parseTime(b.at)),first=events[0],last=events.at(-1);
 const stop=last?.phase==='closed'?parseTime(last.at):end;
 return {hours:first?Math.max(0,(stop-parseTime(first.at))/3600000):null,partial:!first||first.kind==='baseline',open:last?.phase!=='closed'};
}
export const matchesFocus=(r:BriefMetric,focus:string)=>focus==='all'||focus==='late'&&(r.overdue||r.lateFinishes.length>0)||focus==='returned'&&r.returns>0||focus==='followup'&&r.state.round>1||focus==='frozen'&&r.freezeCount>0;
