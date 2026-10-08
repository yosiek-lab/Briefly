import {collectPersonalProcess,summarizeProcess} from './personal-process.ts';
import {dailyActivity} from './statistics-metrics.ts';
import {briefAccount,briefTraffic,type DemoState} from './briefly.ts';
import {analyzeResponses,buildAnalytics,dayKey,distribution,type AnalyticsFilters,type AnalyticsStore,type ResponseKind} from './analytics.ts';
import {parseTime} from './analytics.ts';

export function managementTeam(data:DemoState,managerId:string){
 const org=data.organization,manager=org?.users.find(u=>u.id===managerId);
 const kind=manager?.role==='trafficManager'?'traffic':manager?.role==='accountManager'?'account':manager?.role==='studioManager'?'studio':null;
 const teams=org?.teams.filter(t=>t.managerId===managerId&&t.kind===kind).map(t=>t.id)||[];
 return {kind,people:(org?.users||[]).filter(u=>u.active&&u.role===kind&&teams.includes(u.teamId))};
}

// Scope both the brief collection and its response ledger. No execution sessions or
// responses from another department enter manager charts, comparisons or exports.
export function managerStatistics(data:DemoState,store:AnalyticsStore,managerId:string,filters:AnalyticsFilters,now=Date.now(),person='all'){
 const team=managementTeam(data,managerId),ids=new Set(team.people.map(u=>u.id));
 const kinds:ResponseKind[]=team.kind==='traffic'?['traffic','wrapup','message']:['account','message'];
 const briefs=(store.demoBriefs||data.briefs).filter(b=>ids.has(team.kind==='traffic'?briefTraffic(b):briefAccount(b)));
 const records=Object.fromEntries(briefs.flatMap(b=>{const record=store.records[b.id];return record?[[b.id,{...record,sessions:[],responses:(record.responses||[]).filter(r=>ids.has(r.personId)&&kinds.includes(r.kind))}]]:[];}));
 const scopedStore:AnalyticsStore={...store,records,demoBriefs:briefs};
 const base=buildAnalytics({...data,briefs},scopedStore,{...filters,member:'all',team:'all',traffic:'all',account:'all'},now);
 const selected=person==='all'?team.people:team.people.filter(u=>u.id===person);
 const selectedIds=new Set(selected.map(u=>u.id));
 const rows=base.rows.filter(r=>selectedIds.has(team.kind==='traffic'?briefTraffic(r.brief):briefAccount(r.brief))).map(r=>({...r,record:{...r.record,responses:(r.record.responses||[]).filter(item=>selectedIds.has(item.personId))}}));
 const result={...base,rows},responses=analyzeResponses(result);
 const allResponses=analyzeResponses(base);
 const comparison=team.people.map(user=>{
  const ownRows=base.rows.filter(r=>(team.kind==='traffic'?briefTraffic(r.brief):briefAccount(r.brief))===user.id);
  const handled=allResponses.completed.filter(r=>r.personId===user.id),pending=allResponses.pending.filter(r=>r.personId===user.id);
  return {user,briefs:ownRows.length,open:ownRows.filter(r=>r.state.stage!=='closed').length,handled:handled.length,pending:pending.length,
   metrics:kinds.map(kind=>{const values=handled.filter(r=>r.kind===kind);return {kind,stats:distribution(values.map(r=>r.hours)),pending:pending.filter(r=>r.kind===kind).length};})};
 });
 const metrics=kinds.map(kind=>{const done=responses.completed.filter(r=>r.kind===kind);return {kind,stats:distribution(done.map(r=>r.hours)),pending:responses.pending.filter(r=>r.kind===kind).length};});
 const selectedBriefIds=new Set(rows.map(r=>r.brief.id));
 const processRows=selected.flatMap(user=>collectPersonalProcess({...data,briefs},scopedStore,user,filters.from,filters.to,now)).filter(r=>selectedBriefIds.has(r.id));
 const process={rows:processRows,totals:summarizeProcess(processRows)};
 const followupIds=new Set(rows.filter(r=>{
  const entries=(r.record.responses||[]).filter(item=>parseTime(item.start)<base.end);
  const first=Math.min(...entries.map(item=>item.round).filter(round=>round>0));
  return Number.isFinite(first)&&r.record.events.some(e=>e.round>first&&e.kind!=='baseline'&&parseTime(e.at)>=base.start&&parseTime(e.at)<base.end);
 }).map(r=>r.brief.id));
 const clients=[...new Set(rows.map(r=>r.brief.client))].map(name=>({name,briefs:rows.filter(r=>r.brief.client===name).length,followups:rows.filter(r=>r.brief.client===name&&followupIds.has(r.brief.id)).length,handled:responses.completed.filter(r=>r.brief.client===name).length,pending:responses.pending.filter(r=>r.brief.client===name).length}));
 const timeline=new Map<string,{date:string;handled:number;received:number}>();
 const bucket=(at:string)=>{const date=dayKey(at);if(!timeline.has(date))timeline.set(date,{date,handled:0,received:0});return timeline.get(date)!;};
 for(const item of responses.completed)bucket(item.end!).handled++;
 for(const row of rows)for(const item of row.record.responses||[])if(!item.baseline&&parseTime(item.start)>=base.start&&parseTime(item.start)<base.end)bucket(item.start).received++;
 return {process,followups:followupIds.size,daily:dailyActivity(rows,base.start,base.end),kind:team.kind,people:team.people,selected,rows,responses,comparison,metrics,clients,trend:[...timeline.values()].sort((a,b)=>a.date.localeCompare(b.date)),valid:base.valid,
  briefCount:rows.length,open:rows.filter(r=>r.state.stage!=='closed').length,
  approved:responses.completed.filter(r=>r.kind==='traffic'&&r.decision==='approved').length,
  returned:responses.completed.filter(r=>r.kind==='traffic'&&r.decision==='returned').length,
  oldest:responses.pending.length?Math.max(...responses.pending.map(r=>r.hours)):null};
}

export function studioManagerStatistics(data:DemoState,store:AnalyticsStore,managerId:string,filters:AnalyticsFilters,now=Date.now(),person='all'){
 const team=managementTeam(data,managerId);
 const people=team.kind==='studio'?team.people.filter(u=>u.memberId):[];
 const users=new Set(people.map(u=>u.id)),members=new Set(people.map(u=>u.memberId!));
 const selected=person==='all'?people:people.filter(u=>u.id===person);
 const selectedUsers=new Set(selected.map(u=>u.id)),selectedMembers=new Set(selected.map(u=>u.memberId!));
 const candidates=store.demoBriefs||data.briefs;
 const briefs=candidates.filter(b=>Object.values(b.assignees).some(id=>members.has(id))||(store.records[b.id]?.sessions||[]).some(w=>members.has(w.memberId)));
 const records=Object.fromEntries(briefs.flatMap(b=>{const r=store.records[b.id];return r?[[b.id,{...r,sessions:r.sessions.filter(w=>members.has(w.memberId)),responses:(r.responses||[]).filter(item=>users.has(item.personId)&&['approval','message'].includes(item.kind))}]]:[];}));
 const scopedData={...data,briefs,members:data.members.filter(m=>members.has(m.id))};
 const safeFilters={...filters,member:'all',team:'all',traffic:'all',account:'all'};
 const base=buildAnalytics(scopedData,{...store,records,demoBriefs:briefs},safeFilters,now);
 const ownBriefs=briefs.filter(b=>Object.values(b.assignees).some(id=>selectedMembers.has(id))||records[b.id]?.sessions.some(w=>selectedMembers.has(w.memberId)));
 const ownRecords=Object.fromEntries(ownBriefs.flatMap(b=>{const r=records[b.id];return r?[[b.id,{...r,sessions:r.sessions.filter(w=>selectedMembers.has(w.memberId)),responses:(r.responses||[]).filter(item=>selectedUsers.has(item.personId))}]]:[];}));
 const measured=buildAnalytics({...scopedData,briefs:ownBriefs},{...store,records:ownRecords,demoBriefs:ownBriefs},safeFilters,now);
 const result={...measured,people:measured.people.filter(p=>selectedMembers.has(p.id))};
 const responses=analyzeResponses(result),timed=result.rows.filter(r=>r.slices.length);
 const kinds=(['approval','message'] as const).map(kind=>{const done=responses.completed.filter(r=>r.kind===kind);return {kind,stats:distribution(done.map(r=>r.hours)),pending:responses.pending.filter(r=>r.kind===kind).length};});
 return {people,selected,result,responses,kinds,timed:timed.length,durations:distribution(timed.map(r=>r.hours)),daily:dailyActivity(result.rows,result.start,result.end),
  comparison:people.map(user=>({user,metric:base.people.find(p=>p.id===user.memberId)}))};
}
