import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,briefAccount,briefTraffic,visibleBrief,managedAccounts,memberUser,moveMemberBrief,compareMemberPriority,scheduleBrief,priorityBucket,normalizeState} from '../lib/briefly.ts';
import {matchesBriefFocus,focusMember,focusCategory} from '../lib/brief-focus.ts';

test('person and client filters narrow the permission-scoped list; account managers include their team',()=>{
 const s=seed(),visible=s.briefs.filter(b=>visibleBrief(s,'traffic',b)&&briefTraffic(b)==='traffic');
 const forFocus=focus=>visible.filter(b=>matchesBriefFocus(s,b,focus));
 assert.deepEqual(forFocus({kind:'all'}),visible);
 for(const focus of [{kind:'person',id:'art'},{kind:'person',id:'account'},{kind:'person',id:'manager'},{kind:'client',name:'לומינה'}]){
  assert.ok(forFocus(focus).length);
  assert.ok(forFocus(focus).every(b=>visible.includes(b)));
 }
 assert.ok(forFocus({kind:'person',id:'account'}).every(b=>briefAccount(b)==='account'));
 assert.ok(forFocus({kind:'person',id:'manager'}).every(b=>managedAccounts('manager').includes(briefAccount(b))));
 assert.ok(forFocus({kind:'client',name:'לומינה'}).every(b=>b.client==='לומינה'));
 assert.equal(focusMember(s,{kind:'person',id:'art'}),'yaniv');
 assert.equal(focusMember(s,{kind:'person',id:'account'}),undefined);
 assert.equal(focusMember(s,{kind:'client',name:'לומינה'}),undefined);
});

test('creative directors are included through their approval assignment',()=>{
 const s=seed(),user=s.organization.users.find(u=>u.role==='creativeDirector');
 const b={...newBrief(99999),approverAssignments:{'מנהל קריאייטיב':user.memberId}};
 assert.equal(focusCategory(user),'creative');
 assert.equal(matchesBriefFocus(s,b,{kind:'person',id:user.id}),true);
 assert.equal(matchesBriefFocus(s,b,{kind:'person',id:'art'}),false);
});

test('worker priority and day changes survive reload without changing the deadline or another worker order',()=>{
 let s=seed();const rows=s.briefs.filter(b=>b.stage==='active'&&briefTraffic(b)==='traffic'&&Object.values(b.assignees).includes('yaniv')).sort((a,b)=>compareMemberPriority(s,'yaniv',a,b));
 const first=rows[0],second=rows[1],deadline=second.deadline,otherOrder=s.memberOrders?.daniel;
 s=moveMemberBrief(s,'yaniv',second.id,first.id,'traffic');
 assert.ok(compareMemberPriority(s,'yaniv',second,first)<0);
 assert.deepEqual(s.memberOrders?.daniel,otherOrder);
 s=scheduleBrief(s,second.id,'מחר','traffic');
 s=normalizeState(JSON.parse(JSON.stringify(s)));
 assert.equal(priorityBucket(s.briefs.find(b=>b.id===second.id)),'מחר');
 assert.equal(s.briefs.find(b=>b.id===second.id).deadline,deadline);
 assert.ok(compareMemberPriority(s,'yaniv',second,first)<0);
 assert.throws(()=>moveMemberBrief(s,'yaniv',second.id,first.id,'account'));
});

test('demo rebalancing adds seven pending briefs once and preserves user-authored messages',()=>{
 const s=seed(),count=s.briefs.length;
 assert.equal(s.briefs.filter(b=>b.demoKey?.startsWith('traffic-balance-pending-')&&b.stage==='pending').length,7);
 s.demoTrafficBalanceVersion=undefined;
 const msg={id:'user-authored-focus-test',author:'art',recipient:'traffic',text:'הודעה חדשה',time:new Date().toISOString(),resolved:false};
 s.briefs[0].messages.push(msg);
 const next=normalizeState(s);
 assert.equal(next.briefs.length,count);
 assert.deepEqual(next.briefs[0].messages.find(m=>m.id===msg.id),{...msg,round:1});
});
