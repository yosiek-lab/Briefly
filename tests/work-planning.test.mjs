import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,dateAt,briefTraffic,canActOnBrief,rollOverWorkPlan,normalizeState} from '../lib/briefly.ts';
import {planDay,memberQueue,memberPlanDay,sharedPlanRanks,compareSharedPlan,sharedPlanDay,placeMemberBrief,approveWithMemberPlans} from '../lib/work-planning.ts';
import {reconcileWorkflowNotifications} from '../lib/notification-policy.ts';
const today=()=>dateAt().slice(0,10),tomorrow=()=>dateAt(1).slice(0,10);
function fixture(){
 const s=seed();
 const b=(id,owner,crew,deadline)=>({...newBrief(id),client:owner==='traffic'?'נובה מרקט':'בזק',trafficId:owner,accountId:'account',title:'Test '+id,stage:'active',assignees:crew,roles:Object.keys(crew),deadline,priorityDate:today(),priority:id,memberPlanDates:Object.fromEntries(Object.values(crew).map(m=>[m,today()]))});
 return {...s,briefs:[b(1,'traffic',{'ארט':'yaniv','קופירייטרים':'daniel'},dateAt(0,'16:00')),b(2,'traffic2',{'ארט':'yaniv'},dateAt(0,'10:00')),b(3,'traffic2',{'קופירייטרים':'daniel'},dateAt(0,'12:00')),b(4,'traffic',{'קופירייטרים':'daniel'},dateAt(0,'09:00'))],memberOrders:{yaniv:[1,2],daniel:[3,4,1]}};
}
test('shared display takes the highest member rank, then deadline, before applying owner filters',()=>{
 const s=fixture(),ranks=sharedPlanRanks(s),all=[...s.briefs].sort((a,b)=>compareSharedPlan(ranks,a,b));
 assert.equal(ranks.get(1),1);assert.deepEqual(all.map(b=>b.id),[3,1,4,2]);
 assert.deepEqual(all.filter(b=>briefTraffic(b)==='traffic').map(b=>b.id),[1,4]);
 assert.equal(new Set(all.map(b=>b.id)).size,all.length);
});
test('shared planning permits a colleague brief without granting editing or changing another worker plan',()=>{
 const s=fixture();assert.equal(canActOnBrief(s,'traffic',s.briefs[1]),false);
 assert.throws(()=>placeMemberBrief(s,'yaniv',2,{date:today(),beforeId:1},'traffic'));
 const next=placeMemberBrief(s,'yaniv',2,{date:today(),beforeId:1},'traffic',true);
 assert.deepEqual(memberQueue(next,'yaniv').map(b=>b.id),[2,1]);assert.deepEqual(next.memberOrders.daniel,s.memberOrders.daniel);
 const notified=reconcileWorkflowNotifications(s,next,'traffic'),fresh=notified.briefs.flatMap(b=>b.messages.map(m=>({b,m})));
 const notices=fresh.filter(x=>x.m.channel==='assistant');
 assert.equal(notices.length,2);assert.ok(notices.every(x=>x.b.id===2));assert.deepEqual(new Set(notices.flatMap(x=>x.m.infoRecipients)),new Set(['art','traffic2']));
 const own=reconcileWorkflowNotifications(s,placeMemberBrief(s,'yaniv',1,{date:tomorrow()},'traffic',true),'traffic');
 assert.ok(!own.briefs.flatMap(b=>b.messages).some(m=>m.channel==='assistant'&&m.infoRecipients?.includes('traffic2')));
 const b=own.briefs.find(b=>b.id===1);assert.equal(memberPlanDay(b,'yaniv'),planDay(dateAt(1).slice(0,10)));assert.equal(memberPlanDay(b,'daniel'),'היום');assert.equal(sharedPlanDay(b),'היום');
});
test('rollover advances only overdue individual plans and preserves future assignments',()=>{
 const s=fixture(),yesterday=dateAt(-1).slice(0,10);s.briefs[0].memberPlanDates={yaniv:yesterday,daniel:tomorrow()};
 const next=rollOverWorkPlan(s);assert.equal(next.briefs[0].memberPlanDates.yaniv,today());assert.equal(next.briefs[0].memberPlanDates.daniel,tomorrow());
 assert.equal(rollOverWorkPlan(next),next);
});
test('assignment requires explicit placements for each worker and preserves them through reload',()=>{
 const s=seed(),b=s.briefs.find(b=>b.stage==='pending'&&briefTraffic(b)==='traffic'&&b.department==='creative'&&!b.frozen&&!b.splitIds?.length);
 assert.ok(b);
 const assign=Object.fromEntries(b.roles.map(role=>[role,s.members.find(m=>m.role===role&&m.active).id]));
 for(const role of b.approvers||[])assign['approval:'+role]=role==='טראפיק'?'traffic':role==='תקציבאי/ת'?'account':s.members.find(m=>m.role===role&&m.active).id;
 assert.throws(()=>approveWithMemberPlans(s,b.id,assign,{},'traffic'));
 const plans=Object.fromEntries(b.roles.map((role,i)=>[assign[role],{date:i?tomorrow():today()}]));
 const next=approveWithMemberPlans(s,b.id,assign,plans,'traffic'),placed=next.briefs.find(x=>x.id===b.id);
 assert.equal(placed.stage,'active');for(const role of b.roles)assert.equal(placed.memberPlanDates[assign[role]],plans[assign[role]].date);
 const normalized=normalizeState(next);assert.deepEqual(normalized.briefs.find(x=>x.id===b.id).memberPlanDates,placed.memberPlanDates);
 const notified=reconcileWorkflowNotifications(s,next,'traffic');assert.ok(notified.briefs.find(x=>x.id===b.id).messages.some(m=>m.workflow?.type==='assigned'&&m.channel==='assistant'));
});

test('shared queues can schedule approver-only briefs without changing execution assignments',()=>{
 const s=fixture();
 s.briefs[2]={...s.briefs[2],approverAssignments:{'ארט':'yaniv'}};
 assert.ok(memberQueue(s,'yaniv').some(b=>b.id===3));
 const next=placeMemberBrief(s,'yaniv',3,{date:tomorrow()},'traffic',true);
 const moved=next.briefs.find(b=>b.id===3);
 assert.deepEqual(moved.assignees,s.briefs[2].assignees);
 assert.equal(memberPlanDay(moved,'yaniv'),planDay(dateAt(1).slice(0,10)));
 assert.equal(memberPlanDay(moved,'daniel'),'היום');
 assert.throws(()=>placeMemberBrief(s,'itai',3,{date:tomorrow()},'traffic',true));
 const notified=reconcileWorkflowNotifications(s,next,'traffic');
 const notices=notified.briefs.flatMap(b=>b.messages.filter(m=>m.channel==='assistant').map(m=>({id:b.id,m})));
 assert.ok(notices.length>0);assert.ok(notices.every(n=>n.id===3));
 assert.deepEqual(new Set(notices.flatMap(n=>n.m.infoRecipients)),new Set(['art','traffic2']));
});
