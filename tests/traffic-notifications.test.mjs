import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,normalizeState,moveMemberBrief,movePriorityBrief,compareMemberPriority,priorityBucket,sendTrafficReminder,briefTraffic,auditBriefChanges,ensureDemoSummaries} from '../lib/briefly.ts';
import {reconcileWorkflowNotifications,workflowNoticeVisible} from '../lib/notification-policy.ts';
import {trafficReminderTargets} from '../lib/traffic-reminders.ts';
const fresh=(before,after)=>{const ids=new Set(before.briefs.flatMap(b=>b.messages.map(m=>m.id)));return after.briefs.flatMap(b=>b.messages.filter(m=>!ids.has(m.id)).map(m=>({b,m})));};

test('moving one personal brief notifies only that person about that brief',()=>{
 const initial=seed(),s={...initial,briefs:initial.briefs.filter(b=>briefTraffic(b)==='traffic'||!Object.values(b.assignees).includes('yaniv'))},list=s.briefs.filter(b=>b.stage==='active'&&briefTraffic(b)==='traffic'&&Object.values(b.assignees).includes('yaniv')&&priorityBucket(b)==='היום').sort((a,b)=>compareMemberPriority(s,'yaniv',a,b));
 const from=list.at(-1).id,to=list[0].id;
 const next=reconcileWorkflowNotifications(s,moveMemberBrief(s,'yaniv',from,to,'traffic'),'traffic');
 const messages=fresh(s,next),notices=messages.filter(x=>x.m.channel==='assistant');
 assert.equal(notices.length,1);assert.equal(notices[0].b.id,from);assert.deepEqual(notices[0].m.infoRecipients,['art']);assert.match(notices[0].m.text,/לראש הרשימה/);
 assert.equal(messages.filter(x=>x.m.channel==='chat').length,1);
 assert.equal(fresh(next,reconcileWorkflowNotifications(next,next,'traffic')).length,0);
 assert.equal(fresh(s,reconcileWorkflowNotifications(s,moveMemberBrief(s,'yaniv',from,from,'traffic'),'traffic')).length,0);
});

test('global priority move produces events only for the moved brief',()=>{
 const s=seed(),list=s.briefs.filter(b=>b.stage==='active'&&briefTraffic(b)==='traffic'&&priorityBucket(b)==='היום').sort((a,b)=>a.priority-b.priority),from=list.at(-1).id;
 const next=reconcileWorkflowNotifications(s,movePriorityBrief(s,from,list[0].id,'traffic'),'traffic');
 assert.ok(fresh(s,next).length);assert.ok(fresh(s,next).every(x=>x.b.id===from));
});

test('manual reminders use current recipients, remain personal, expire on completion and enforce ownership',()=>{
 const s=seed();
 for(const kind of ['approval','summary']){
  const b=s.briefs.find(b=>trafficReminderTargets(s,b,kind).length),actor=briefTraffic(b);
  const next=auditBriefChanges(s,ensureDemoSummaries(sendTrafficReminder(s,b.id,kind,actor)),actor);
  const messages=fresh(s,next).filter(x=>x.m.workflow?.type==='traffic-reminder');
  assert.equal(messages.length,trafficReminderTargets(s,b,kind).length);
  assert.ok(messages.every(x=>x.m.channel==='assistant'&&!x.m.system));
  for(const {b:updated,m} of messages){
   const member=s.organization.users.find(u=>u.id===m.recipient).memberId;
   assert.ok(workflowNoticeVisible(updated,m,m.recipient,member));
   assert.equal(workflowNoticeVisible({...updated,round:updated.round+1},m,m.recipient,member),false);
   const done=kind==='approval'?{...updated,studioReview:{...updated.studioReview,status:'approved'}}:{...updated,memberSummaries:[...(updated.memberSummaries||[]),...updated.roles.filter(r=>updated.assignees[r]===member).map(role=>({role,memberId:member,round:updated.round}))]};
   assert.equal(workflowNoticeVisible(done,m,m.recipient,member),false);
   const again=sendTrafficReminder(next,b.id,kind,actor),againBrief=again.briefs.find(x=>x.id===b.id);
   assert.equal(workflowNoticeVisible(againBrief,m,m.recipient,member),false);
  }
  assert.throws(()=>sendTrafficReminder(s,b.id,kind,actor==='traffic'?'traffic2':'traffic'));
  assert.throws(()=>sendTrafficReminder(s,b.id,kind,'art'));
 }
});

test('demo reminders cover approval and summaries and are not recreated on reload',()=>{
 const s=seed(),reminders=s.briefs.flatMap(b=>b.messages.filter(m=>m.workflow?.type==='traffic-reminder'));
 assert.ok(reminders.length>=3);assert.deepEqual(new Set(reminders.map(m=>m.workflow.scope)),new Set(['approval','summary']));
 const next=normalizeState(s);
 assert.deepEqual(next.briefs.flatMap(b=>b.messages.filter(m=>m.workflow?.type==='traffic-reminder').map(m=>m.id)),reminders.map(m=>m.id));
});
