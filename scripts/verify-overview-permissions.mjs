import assert from 'node:assert/strict';
import {
 seed,installOrganization,visibleBrief,canActOnBrief,briefTraffic,briefAccount,
 approveBrief,returnBrief,setBriefFrozen,sendMessage,moveBrief,movePriorityBrief,
 markTrafficSeen,unreadTrafficBriefs,resolveMessageFor,saveRolePermissions,
 saveBriefDraft,closeBrief,transferTraffic,normalizeState
} from '../lib/briefly.ts';
import {processEventMetrics} from '../lib/process-events.ts';
import {trafficDeliveryHours} from '../lib/traffic-response.ts';

let checks=0;
const check=(name,run)=>{run();checks++;console.log('PASS '+name);};
const base=seed();
const use=state=>{installOrganization(state.organization);return state;};
const override=(state,id,permissions)=>{
 const next=structuredClone(state);
 Object.assign(next.organization.users.find(user=>user.id===id).overrides,permissions);
 return use(next);
};
const own=base.briefs.find(brief=>briefTraffic(brief)==='traffic'&&brief.stage==='active');
const foreign=base.briefs.find(brief=>briefTraffic(brief)==='traffic2'&&brief.stage==='active');
assert(own&&foreign);

check('Peer overview allows viewing but denies actions on a colleague’s brief',()=>{
 use(base);
 assert(visibleBrief(base,'traffic',foreign));
 assert(!canActOnBrief(base,'traffic',foreign));
 assert(canActOnBrief(base,'traffic',own));
 for(const mutation of [
  ()=>approveBrief(base,foreign.id,{},'traffic'),
  ()=>returnBrief(base,foreign.id,'נדרש פירוט','traffic'),
  ()=>setBriefFrozen(base,foreign.id,true,'בדיקה','traffic'),
  ()=>sendMessage(base,foreign.id,'traffic','all','בדיקה'),
  ()=>moveBrief(base,own.id,foreign.id,'traffic')
 ])assert.throws(mutation,/אחרת|צפייה בלבד/);
});

check('Viewing foreign pending briefs preserves the owner’s unread indicator',()=>{
 const s=use({...base,trafficSeen:{traffic:[],traffic2:[]},briefs:base.briefs.map(brief=>brief.id===foreign.id?{...brief,stage:'pending'}:brief)});
 assert(unreadTrafficBriefs(s,'all','traffic').some(brief=>brief.id===foreign.id));
 const seen=markTrafficSeen(s,'all','traffic');
 assert.deepEqual(seen.trafficSeen.traffic2,[]);
 assert(!seen.trafficSeen.traffic.some(key=>key.startsWith(foreign.id+':')));
 assert(unreadTrafficBriefs(seen,'traffic2','traffic2').some(brief=>brief.id===foreign.id));
 assert(unreadTrafficBriefs(seen,'all','traffic').some(brief=>brief.id===foreign.id));
});

check('Message resolution is recipient-specific',()=>{
 use(base);
 const message={id:'test',author:'account',recipient:'traffic2',text:'test',time:'2026-09-26T12:00:00Z',resolved:false};
 assert.equal(resolveMessageFor(message,'traffic'),message);
 assert.notEqual(resolveMessageFor(message,'traffic2'),message);
});

check('Role permissions and individual overrides control delegated actions',()=>{
 use(base);
 assert(canActOnBrief(base,'trafficManager',foreign));
 const denied=override(base,'trafficManager',{overviewAct:false});
 assert(visibleBrief(denied,'trafficManager',foreign));
 assert(!canActOnBrief(denied,'trafficManager',foreign));
 assert.throws(()=>transferTraffic(denied,foreign.id,'traffic','trafficManager'),/אחרת/);
 use(base);
 const roleGranted=saveRolePermissions(base,'traffic',[...base.organization.rolePermissions.traffic,'overviewAct']);
 assert(canActOnBrief(roleGranted,'traffic',foreign));
 assert.equal(sendMessage(roleGranted,foreign.id,'traffic','all','בדיקה').briefs.find(b=>b.id===foreign.id).messages.at(-1).author,'traffic');
 const personalDenied=override(roleGranted,'traffic',{overviewAct:false});
 assert(!canActOnBrief(personalDenied,'traffic',foreign));
 const personalGranted=override(base,'traffic',{overviewAct:true});
 assert(canActOnBrief(personalGranted,'traffic',foreign));
 const missingAction=override(personalGranted,'traffic',{freeze:false});
 assert.throws(()=>setBriefFrozen(missingAction,foreign.id,true,'בדיקה','traffic'),/אין הרשאה/);
});

check('Account and worker peers remain read-only in their overview',()=>{
 const s=override(base,'account',{overview:true});
 const other=s.briefs.find(b=>briefAccount(b)==='account2'&&b.stage==='active');
 assert(visibleBrief(s,'account',other));assert(!canActOnBrief(s,'account',other));
 assert.throws(()=>saveBriefDraft(s,other,'account'),/אין הרשאה/);
 assert.throws(()=>closeBrief(s,other.id,'account'),/רק התקציבאית/);
 const worker=override(base,'art',{overview:true});
 const colleague=worker.briefs.find(b=>b.assignees['ארט']==='dana'&&!Object.values(b.approverAssignments||{}).includes('yaniv')&&b.studioReview?.reviewer!=='yaniv'&&b.stage==='active');
 assert(colleague);assert(visibleBrief(worker,'art',colleague));assert(!canActOnBrief(worker,'art',colleague));
 assert.throws(()=>sendMessage(worker,colleague.id,'art','all','בדיקה'),/צפייה בלבד/);
});

check('Moving an owned row changes only that row and preserves colleagues’ rows',()=>{
 use(base);
 const another=base.briefs.find(b=>b.id!==own.id&&briefTraffic(b)==='traffic'&&b.stage==='active');
 for(const move of [moveBrief,movePriorityBrief]){
  const result=move(base,another.id,own.id,'traffic');
  for(const before of base.briefs)if(before.id!==another.id)assert.equal(result.briefs.find(b=>b.id===before.id),before);
  assert(result.briefs.find(b=>b.id===another.id).priority<result.briefs.find(b=>b.id===own.id).priority);
 }
});

check('Permission migration preserves explicit manager overrides',()=>{
 const s=structuredClone(base);s.organization.overviewPermissionsVersion=1;
 s.organization.rolePermissions.trafficManager=s.organization.rolePermissions.trafficManager.filter(p=>p!=='overviewAct');
 s.organization.users.find(u=>u.id==='trafficManager').overrides.overviewAct=false;
 const migrated=normalizeState(s);
 assert(migrated.organization.rolePermissions.trafficManager.includes('overviewAct'));
 assert(!canActOnBrief(migrated,'trafficManager',foreign));
});

check('Process event bars show unique brief counts on a fixed percentage scale',()=>{
 const rows=[{id:1,returned:3,frozen:1,late:0,followups:2},{id:2,returned:0,frozen:1,late:1,followups:0}];
 const [returned,frozen]=processEventMetrics(rows);
 assert.equal(returned.eventCount,3);assert.equal(returned.value,50);assert.equal(returned.percentage,50);assert.equal(returned.valueLabel,'1 בריפים');assert.equal(returned.valueDetail,'50% מ-2 בריפים');
 assert.equal(frozen.eventCount,2);assert.equal(frozen.value,100);assert.equal(frozen.percentage,100);
 assert.equal(processEventMetrics(rows.slice(0,1))[0].percentage,100);
 assert.equal(processEventMetrics([])[0].percentage,null);
 assert.equal(processEventMetrics([])[0].valueLabel,'0 בריפים');
 assert.equal(processEventMetrics([])[0].value,null);
 assert.equal(processEventMetrics([])[0].valueDetail,'אין בריפים בסינון');
 const example=Array.from({length:155},(_,id)=>({id,returned:id<36?(id<4?2:1):0,frozen:0,late:0,followups:0}));
 const metric=processEventMetrics(example)[0];
 assert.equal(metric.eventCount,40);assert.equal(metric.valueLabel,'36 בריפים');assert.equal(metric.valueDetail,'23.2% מ-155 בריפים');
 assert(Math.abs(metric.value-100*36/155)<1e-10);
});
check('Traffic lifecycle counts each brief once from first receipt to latest completed handoff',()=>{
 const point=(hour,round,phase,extra={})=>({at:`2026-09-25T${String(hour).padStart(2,'0')}:00:00Z`,round,phase,kind:'change',...extra});
 const events=[point(8,1,'traffic'),point(9,1,'returned'),point(11,1,'traffic'),point(12,1,'execution'),point(15,1,'account',{finished:true}),point(16,2,'draft'),point(17,2,'traffic'),point(20,2,'account',{finished:true})];
 const from=Date.parse('2026-09-25T14:00:00Z'),to=Date.parse('2026-09-26T00:00:00Z');
 assert.deepEqual(trafficDeliveryHours({events,sessions:[]},from,to),[12]);
 assert.deepEqual(trafficDeliveryHours({events:events.slice(0,5),sessions:[]},from,to),[7]);
 assert.deepEqual(trafficDeliveryHours({events,sessions:[]},from,Date.parse('2026-09-25T16:00:00Z')),[7]);
 assert.deepEqual(trafficDeliveryHours({events,sessions:[]},from,Date.parse('2026-09-25T19:00:00Z')),[]);
 assert.deepEqual(trafficDeliveryHours({events,sessions:[]},Date.parse('2026-09-25T21:00:00Z'),to),[]);
 assert.deepEqual(trafficDeliveryHours({events:[point(8,1,'traffic',{kind:'baseline'}),point(15,1,'account',{finished:true})],sessions:[]},from,to),[]);
 assert.deepEqual(trafficDeliveryHours({events:[point(15,1,'account',{finished:true})],sessions:[]},from,to),[]);
});
console.log(`${checks} regression checks passed.`);
