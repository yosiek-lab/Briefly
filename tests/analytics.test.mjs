import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,auditBriefChanges,saveOrgUser} from '../lib/briefly.ts';
import {initializeAnalytics,collectAnalytics,buildAnalytics,demoAnalytics,analyzeResponses,splitSession,csvText,dayKey} from '../lib/analytics.ts';
const baseFilters={from:'2026-09-01',to:'2026-09-30',client:'all',department:'all',team:'all',member:'all',traffic:'all',account:'all'};
const end=Date.parse('2026-10-01T00:00:00Z');
function setup(){const s=seed();const b={...newBrief(9001),client:'נובה מרקט',title:'בדיקת מדידה',accountId:'account',trafficId:'traffic',stage:'active',roles:['ארט'],assignees:{'ארט':'yaniv'},roleWork:{'ארט':'waiting'},deadline:'2026-09-10T16:00:00Z'};return initializeAnalytics({...s,briefs:[b],analytics:undefined},'2026-09-01T08:00:00Z');}
const change=(s,patch,time)=>collectAnalytics(s,{...s,briefs:s.briefs.map(b=>({...b,...patch}))},time);

test('work windows stop on freeze, resume and reassignment; snapshots and duplicate actions do not double count',()=>{
 let s=setup();s=change(s,{roleWork:{'ארט':'working'}},'2026-09-02T09:00:00Z');s=change(s,{title:'שם חדש'},'2026-09-02T09:15:00Z');s=change(s,{frozen:true},'2026-09-02T10:00:00Z');s=change(s,{frozen:false},'2026-09-02T11:00:00Z');s=change(s,{assignees:{'ארט':'dana'},roleWork:{'ארט':'waiting'}},'2026-09-02T12:00:00Z');
 const r=buildAnalytics(s,s.analytics,baseFilters,end);assert.equal(r.totals.hours,2);assert.equal(r.people.find(p=>p.id==='yaniv').hours,2);assert.equal(s.analytics.records[9001].sessions.length,2);assert.equal(r.rows[0].phaseHours.frozen,1);assert.equal(r.quality.overlaps,0);
 const old=s.analytics;const noChange=collectAnalytics(s,{...s},'2026-09-03T01:00:00Z');assert.deepEqual(noChange.analytics,old);
});
test('one person in two roles is timed once, daily splits respect midnight and filter boundaries',()=>{
 // Local times (no Z): the daily split follows the office's local midnight in any timezone.
 const w={memberId:'a',name:'א',roles:['ארט'],round:1,start:'2026-09-02T23:00:00',end:'2026-09-03T02:00:00'};
 const slices=splitSession(w,1,Date.parse('2026-09-02T23:30:00'),Date.parse('2026-09-03T01:30:00'));assert.deepEqual(slices.map(s=>s.hours),[.5,1.5]);
 let s=setup();s=change(s,{roles:['ארט','קופירייטרים'],assignees:{'ארט':'yaniv','קופירייטרים':'yaniv'},roleWork:{'ארט':'working','קופירייטרים':'working'}},'2026-09-02T09:00:00Z');s=change(s,{roleWork:{'ארט':'done','קופירייטרים':'done'}},'2026-09-02T11:00:00Z');assert.equal(s.analytics.records[9001].sessions.length,1);assert.equal(buildAnalytics(s,s.analytics,baseFilters,end).totals.hours,2);
});
test('deadline changes preserve the initial known target, finishes are unique per round, returned-note edits are not returns',()=>{
 let s=setup();s=change(s,{stage:'returned',feedback:'חסרים חומרים'},'2026-09-02T09:00:00Z');s=change(s,{feedback:'חסרה תמונה'},'2026-09-02T10:00:00Z');s=change(s,{stage:'active'},'2026-09-03T09:00:00Z');s=change(s,{deadline:'2026-09-11T18:00:00Z'},'2026-09-09T09:00:00Z');s=change(s,{stage:'completed'},'2026-09-11T17:00:00Z');s=change(s,{stage:'closed'},'2026-09-12T17:00:00Z');const r=buildAnalytics(s,s.analytics,baseFilters,end);
 assert.equal(r.totals.returns,1);assert.equal(r.totals.delivered,1);assert.equal(r.totals.onTime,1);assert.equal(r.totals.originalLate,1);assert.equal(r.rows[0].deadlineChanges,1);assert.equal(r.totals.closed,1);assert.equal(analyzeResponses(r).lifecycleStats.count,0);
});
test('completed and still-waiting response times are separate, transfers are not successful responses',()=>{
 let s=setup();s=change(s,{stage:'pending'},'2026-09-02T09:00:00Z');s=change(s,{stage:'returned'},'2026-09-02T11:00:00Z');s=change(s,{stage:'pending'},'2026-09-03T09:00:00Z');s=change(s,{trafficId:'traffic2'},'2026-09-03T10:00:00Z');
 const r=buildAnalytics(s,s.analytics,baseFilters,Date.parse('2026-09-04T10:00:00Z')),a=analyzeResponses(r,'traffic');assert.equal(a.completed.length,1);assert.equal(a.stats.mean,2);assert.equal(a.pending.length,1);assert.equal(a.pending[0].name,'דנה לוין');assert.equal(a.pending[0].hours,24);assert.equal(a.groups.find(g=>g.name==='מאיה רוזן').returned,1);
});
test('direct-message responses require recipient action; broadcasts/system summaries never become response samples',()=>{
 let s=setup();const msg={id:'m1',author:'account',recipient:'traffic',round:1,text:'בדיקה',time:'2026-09-02T09:00:00Z',resolved:false};s=change(s,{messages:[msg,{...msg,id:'broadcast',recipient:'all'},{...msg,id:'summary',kind:'round-summary'},{...msg,id:'system',system:true}]},'2026-09-02T09:00:00Z');s=change(s,{messages:s.briefs[0].messages.map(m=>m.id==='m1'?{...m,resolved:true,resolvedBy:'traffic',resolvedAt:'2026-09-02T12:00:00Z'}:m)},'2026-09-02T12:00:00Z');const r=buildAnalytics(s,s.analytics,baseFilters,end),a=analyzeResponses(r,'message');assert.equal(a.completed.length,1);assert.equal(a.stats.mean,3);assert.equal(a.pending.length,0);
});
test('new brief lifecycle is measured from creation and post-delivery handling stops on a new round',()=>{
 let s=setup();s={...s,briefs:[],analytics:{...s.analytics,records:{}}};const b={...newBrief(9002),accountId:'account',trafficId:'traffic',client:'נובה מרקט',title:'חדש'};s=collectAnalytics(s,{...s,briefs:[b]},'2026-09-01T09:00:00Z');s=change(s,{stage:'completed'},'2026-09-03T09:00:00Z');s=change(s,{round:2,stage:'draft'},'2026-09-03T13:00:00Z');s=change(s,{stage:'completed'},'2026-09-04T09:00:00Z');s=change(s,{stage:'closed'},'2026-09-04T12:00:00Z');const a=analyzeResponses(buildAnalytics(s,s.analytics,baseFilters,end));assert.equal(a.lifecycleStats.mean,75);assert.equal(a.completed.filter(r=>r.kind==='account').length,2);assert.equal(a.completed.find(r=>r.round===1&&r.kind==='account').hours,4);
});
test('filters, per-active-day throughput and uncertainty remain explicit; demo generation is isolated and deterministic',()=>{
 const s=seed(),before=JSON.stringify(s),now=new Date('2026-09-23T12:00:00Z'),d=demoAnalytics(s,now);assert.deepEqual(d,demoAnalytics(s,now));assert.equal(JSON.stringify(s),before);
 const r=buildAnalytics(s,d,baseFilters,now.getTime());assert.ok(r.people.filter(p=>p.role==='ארט'&&p.briefs>0).length>=2);assert.ok(r.totals.delivered>10);assert.ok(analyzeResponses(r).lifecycleStats.count>5);assert.equal(r.quality.overlaps,0);assert.equal(r.quality.longSessions,0);
 const f=buildAnalytics(s,d,{...baseFilters,client:'שטראוס',member:'yaniv'},now.getTime());assert.ok(f.rows.every(r=>r.brief.client==='שטראוס'));assert.ok(f.rows.flatMap(r=>r.slices).every(w=>w.memberId==='yaniv'));
 for(const p of r.people){const slices=r.rows.flatMap(r=>r.slices).filter(w=>w.memberId===p.id);assert.equal(p.briefsPerDay,p.activeDays?new Set(slices.map(w=>w.day+':'+w.briefId)).size/p.activeDays:0);}
 assert.equal(buildAnalytics(s,d,{...baseFilters,from:'2026-10-01',to:'2026-09-01'},now.getTime()).valid,false);
 assert.ok(csvText([['=SUM(A1)', 'מילה, ציטוט "א"']]).includes("'=SUM(A1)"));
});

import {interpretStatsQuery} from '../lib/statistics-query.ts';
test('natural-language demo resolves an actual worker and period, rejects unknown scope, and creative staffing migrates safely',()=>{
 const s=seed(),now=new Date('2026-09-23T12:00:00Z');
 for(const role of ['ארט','קופירייטרים'])assert.equal(s.members.filter(m=>m.role===role).length,5);
 const q=interpretStatsQuery('תן לי בבקשה פילוח של כל הבריפים שיניב אשואל עבד עליהם בחודש האחרון לפי לקוחות',s,now);
 assert.equal(q.ok,true);assert.equal(q.filters.member,'yaniv');assert.equal(q.group,'client');assert.equal(q.filters.from,'2026-08-25');assert.equal(q.filters.workedOnly,true);
 assert.equal(interpretStatsQuery('הבריפים של זאב לוי בחודש האחרון לפי לקוחות',s,now).ok,false);
 assert.equal(interpretStatsQuery('כמה זמן בממוצע לוקח לטראפיק להגיב לבריפים',s,now).ok,false);
 const result=buildAnalytics(s,demoAnalytics(s,now),{...baseFilters,from:'2026-08-01'},now.getTime());
 for(const role of ['ארט','קופירייטרים'])assert.equal(result.people.filter(p=>p.role===role&&p.briefs>0).length,5);
 assert.ok(new Set(result.people.filter(p=>p.role==='ארט').map(p=>p.briefsPerDay)).size>1);
});

import {profileAnalytics} from '../lib/analytics.ts';
test('individual profiles isolate personal hours, client and owner scope; response identity and peer pool remain correct',()=>{
 const s=seed(),now=new Date('2026-09-24T12:00:00Z'),d=demoAnalytics(s,now),filters={...baseFilters,from:'2026-08-01',client:'שטראוס',member:'daniel',account:'account2',traffic:'traffic2'};
 const p=profileAnalytics(s,d,filters,{kind:'person',id:'art'},now.getTime());
 assert.ok(p.result.rows.length>0);assert.ok(p.result.rows.flatMap(r=>r.slices).every(w=>w.memberId==='yaniv'));assert.ok(p.result.clients.length>1);assert.ok(p.base.people.some(x=>x.id==='daniel'&&x.hours>0));
 assert.ok([...p.responses.completed,...p.responses.pending].every(r=>r.personId==='art'));
 assert.equal(p.result.totals.hours,p.personal.hours);
 const client=profileAnalytics(s,d,filters,{kind:'client',id:'נובה מרקט'},now.getTime());assert.ok(client.result.rows.length>0);assert.ok(client.result.rows.every(r=>r.brief.client==='נובה מרקט'));assert.ok(client.result.people.filter(p=>p.briefs>0).length>1);
 const a=profileAnalytics(s,d,filters,{kind:'person',id:'account2'},now.getTime());assert.ok(a.result.rows.every(r=>r.brief.accountId==='account2'));assert.ok(a.responses.completed.every(r=>r.personId==='account2'));
 const t=profileAnalytics(s,d,filters,{kind:'person',id:'traffic2'},now.getTime());assert.ok(t.result.rows.every(r=>r.brief.trafficId==='traffic2'));
 const unknown=profileAnalytics(s,d,filters,{kind:'person',id:'unknown'},now.getTime());assert.equal(unknown.result.rows.length,0);assert.equal(unknown.responses.completed.length,0);
});

test('rich demo covers six months with 4–5 daily Art briefs, diverse rounds, bounded hours and no operational mutations',()=>{
 const s=seed(),before=JSON.stringify(s),now=new Date('2026-09-24T12:00:00Z'),d=demoAnalytics(s,now),r=buildAnalytics(s,d,{...baseFilters,from:'2026-04-01'},now.getTime());
 assert.equal(JSON.stringify(s),before);assert.ok(d.demoBriefs.length>1000);assert.equal(new Set(d.demoBriefs.map(b=>b.id)).size,d.demoBriefs.length);
 assert.equal(r.quality.overlaps,0);assert.equal(r.quality.longSessions,0);
 const yaniv=r.people.find(p=>p.id==='yaniv');assert.ok(yaniv.briefs>200);assert.ok(yaniv.briefsPerDay>=4&&yaniv.briefsPerDay<=5);assert.ok(Object.keys(yaniv.monthly).length>=6);
 for(const person of r.people.filter(p=>p.role==='ארט')){
  const daily=new Map();for(const w of r.rows.flatMap(r=>r.slices).filter(w=>w.memberId===person.id)){const ids=daily.get(w.day)||new Set();ids.add(w.briefId);daily.set(w.day,ids);assert.ok(![5,6].includes(new Date(w.day+'T12:00:00Z').getDay()));}
  for(const ids of daily.values())assert.ok(ids.size>=4&&ids.size<=5);
  assert.ok(Object.values(person.daily).every(h=>h<=8));
 }
 const query=interpretStatsQuery('הבריפים שיניב אשואל עבד עליהם בחודש האחרון לפי לקוחות',s,now),q=buildAnalytics(s,d,query.filters,now.getTime());assert.ok(q.rows.length>40);assert.ok(q.clients.length>=5);
 assert.ok(r.rows.some(b=>b.state.round>=3));assert.ok(r.totals.returns>50);assert.ok(r.totals.lateFinishes>50);
 for(const record of Object.values(d.records)){for(const response of record.responses||[])if(response.end)assert.ok(Date.parse(response.end)>=Date.parse(response.start));}
});
import {sendMessage,resolveMessageFor} from '../lib/briefly.ts';
test('everyone response timing is tracked independently per recipient',()=>{
 let s=setup();s=collectAnalytics(s,sendMessage(s,9001,'account','everyone','אפשר לבדוק?'),'2026-09-02T09:00:00Z');const m=s.briefs[0].messages.at(-1);assert.ok(m.recipients.includes('traffic'));assert.ok(m.recipients.includes('art'));
 s=change(s,{messages:[resolveMessageFor(m,'traffic','2026-09-02T11:00:00Z')]},'2026-09-02T11:00:00Z');
 const a=analyzeResponses(buildAnalytics(s,s.analytics,baseFilters,Date.parse('2026-09-02T12:00:00Z')),'message');assert.equal(a.completed.length,1);assert.equal(a.completed[0].personId,'traffic');assert.equal(a.stats.mean,2);assert.ok(a.pending.some(r=>r.personId==='art'));
});
