import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief} from '../lib/briefly.ts';
import {managementTeam,managerStatistics,studioManagerStatistics} from '../lib/manager-statistics.ts';
const filters={from:'2026-09-01',to:'2026-09-27',client:'all',department:'all',member:'all',team:'all',traffic:'all',account:'all'};
const now=Date.parse('2026-09-27T12:00:00Z');
function fixture(role){
 const data=seed(),manager=data.organization.users.find(u=>u.role===role);
 const team=managementTeam(data,manager.id);assert.ok(team.people.length>=2);
 const a=team.people[0],b=team.people[1];
 data.organization.users.push({...a,id:'outsider',name:'עובדת צוות אחר',teamId:'other-team'});
 const owner=team.kind==='traffic'?'trafficId':'accountId',kind=team.kind==='traffic'?'traffic':'account';
 const briefs=[a,b,{id:'outsider'}].map((u,i)=>({...newBrief(90000+i),client:'לקוח '+i,title:'בריף '+i,[owner]:u.id,department:'creative',stage:'active'}));
 const records=Object.fromEntries(briefs.map((brief,i)=>[brief.id,{
  events:[{at:'2026-09-01T08:00:00Z',round:1,stage:'active',phase:'execution',deadline:'2026-10-01',kind:'created'}],
  sessions:[{memberId:'yaniv',name:'יניב',roles:['ארט'],round:1,start:'2026-09-02T08:00:00Z',end:'2026-09-02T12:00:00Z'}],
  responses:[{key:'handled',kind,personId:[a.id,b.id,'outsider'][i],name:[a.name,b.name,'זרה'][i],role:team.kind,round:1,start:'2026-09-02T08:00:00Z',end:'2026-09-02T10:00:00Z',outcome:'handled',decision:'approved'},
   {key:'pending',kind:'message',personId:[a.id,b.id,'outsider'][i],name:[a.name,b.name,'זרה'][i],role:team.kind,round:1,start:'2026-09-26T08:00:00Z'},
   {key:'foreign',kind:'approval',personId:'art',name:'יניב',role:'art',round:1,start:'2026-09-02T08:00:00Z',end:'2026-09-02T09:00:00Z',outcome:'handled'}]
 }]));
 data.briefs=briefs;
 return {data,manager,team,store:{version:1,since:'2026-09-01T08:00:00Z',records}};
}
for(const role of ['trafficManager','accountManager'])for(const mode of ['recorded','demo'])test(role+' '+mode+' only reports direct staff and department response metrics',()=>{
 const {data,manager,team,store}=fixture(role);
 if(mode==='demo')store.demoBriefs=data.briefs;
 const report=managerStatistics(data,store,manager.id,filters,now);
 assert.equal(report.rows.length,2);
 assert.equal(report.responses.completed.length,2);
 assert.equal(report.responses.pending.length,2);
 assert.deepEqual(report.people.map(u=>u.id),team.people.map(u=>u.id));
 assert.ok(report.comparison.every(p=>team.people.some(u=>u.id===p.user.id)));
 assert.ok(report.rows.every(r=>r.hours===0&&r.record.sessions.length===0&&r.record.responses.every(x=>team.people.some(u=>u.id===x.personId))));
 assert.ok(!report.metrics.some(m=>m.kind==='approval'));
 assert.equal(report.process.rows.length,2);
 assert.equal(role==='trafficManager'?report.process.totals.trafficDecisions:report.process.rows.flatMap(r=>r.accountHandling).length,2);
 const own=managerStatistics(data,store,manager.id,filters,now,team.people[1].id);
 assert.equal(own.rows.length,1);assert.equal(own.responses.completed.length,1);
 assert.ok(own.responses.pending.every(r=>r.personId===team.people[1].id));
 assert.equal(managerStatistics(data,store,manager.id,filters,now,'outsider').rows.length,0);
 const filtered=managerStatistics(data,store,manager.id,{...filters,client:'לקוח 0'},now);
 assert.equal(filtered.rows.length,1);assert.equal(filtered.responses.completed.length,1);
 data.organization.teams=data.organization.teams.filter(t=>t.managerId!==manager.id);
 const empty=managerStatistics(data,store,manager.id,filters,now);
 assert.equal(empty.rows.length,0);assert.equal(empty.people.length,0);assert.equal(empty.responses.completed.length,0);
});

for(const mode of ['recorded','demo'])test('studio '+mode+' excludes other departments and foreign studio teams even on shared briefs',()=>{
 const data=seed(),manager=data.organization.users.find(u=>u.role==='studioManager');
 const [a,b]=managementTeam(data,manager.id).people;assert.ok(a?.memberId&&b?.memberId);
 data.organization.users.push({...a,id:'foreign-studio',memberId:'foreign-worker',teamId:'foreign-team'});
 const shared={...newBrief(99001),client:'shared',department:'studio',stage:'active',assignees:{'סטודיו':a.memberId,'טיפול תמונה':b.memberId,'ארט':'yaniv'}};
 const foreign={...newBrief(99002),client:'outside',department:'studio',stage:'active',assignees:{'סטודיו':'foreign-worker'}};
 const session=(id,hours)=>({memberId:id,name:id,roles:['סטודיו'],round:1,start:'2026-09-02T08:00:00Z',end:'2026-09-02T'+String(8+hours).padStart(2,'0')+':00:00Z'});
 const response=id=>({key:id,personId:id,name:id,role:'studio',kind:'message',round:1,start:'2026-09-02T08:00:00Z',end:'2026-09-02T09:00:00Z',outcome:'handled'});
 const event={at:'2026-09-01T08:00:00Z',stage:'active',phase:'execution',round:1,kind:'created',deadline:'2026-10-01'};
 data.briefs=[shared,foreign];
 const store={version:1,since:'2026-09-01',records:{99001:{events:[event],sessions:[session(a.memberId,2),session(b.memberId,3),session('yaniv',10)],responses:[response(a.id),response(b.id),response('art')]},99002:{events:[event],sessions:[session('foreign-worker',12)],responses:[response('foreign-studio')]}}};
 if(mode==='demo')store.demoBriefs=data.briefs;
 const report=studioManagerStatistics(data,store,manager.id,filters,now);
 assert.equal(report.result.totals.hours,5);assert.equal(report.timed,1);
 assert.equal(report.result.rows.length,1);assert.equal(report.responses.completed.length,2);
 assert.ok(report.people.every(u=>u.id!=='foreign-studio'&&u.role==='studio'));
 assert.ok(report.result.people.every(p=>[a.memberId,b.memberId].includes(p.id)));
 const own=studioManagerStatistics(data,store,manager.id,filters,now,a.id);
 assert.equal(own.result.totals.hours,2);assert.equal(own.responses.completed.length,1);
 assert.equal(studioManagerStatistics(data,store,manager.id,filters,now,'foreign-studio').result.rows.length,0);
 data.organization.teams=data.organization.teams.filter(t=>t.managerId!==manager.id);
 assert.equal(studioManagerStatistics(data,store,manager.id,filters,now).result.rows.length,0);
});
