import test from 'node:test';
import assert from 'node:assert/strict';
import {seed, briefAccount, briefTraffic, resolveMessageFor} from '../lib/briefly.ts';
import {officeWorkMinutes, workflowAlerts} from '../lib/workflow-alerts.ts';

const now = new Date('2026-09-27T11:00:00Z'); // Sunday 14:00 in Israel
function oneBrief(change) {
  const state = seed();
  const original = state.briefs.find(b => b.stage === 'active' && !b.splitIds?.length && b.roles.some(r => b.assignees[r]));
  const brief = {...original, stage:'active', work:'waiting', frozen:false,
    roleWork:Object.fromEntries(original.roles.map(role => [role,'waiting'])),
    deadline:'2026-09-27T17:00', priorityDate:'2026-09-28', messages:[], ...change};
  return {...state, briefs:[brief]};
}
function kinds(state, viewer) { return workflowAlerts(state, viewer, now).map(alert => alert.kind); }

test('a due-today brief planned for tomorrow warns only its traffic owner, and clears after replanning and starting', () => {
  const state = oneBrief({});
  const brief = state.briefs[0];
  const traffic = briefTraffic(brief);
  assert.ok(kinds(state, traffic).includes('late-plan'));
  assert.ok(kinds(state, traffic).includes('unstarted-today'));
  assert.ok(!kinds(state, briefAccount(brief)).includes('late-plan'));
  const fixed = {...state, briefs:[{...brief, priorityDate:'2026-09-27',
    roleWork:Object.fromEntries(brief.roles.map(role => [role,'working']))}]};
  assert.ok(!kinds(fixed, traffic).includes('late-plan'));
  assert.ok(!kinds(fixed, traffic).includes('unstarted-today'));
});

test('response clock skips the night and Saturday, then detects an unanswered human message', () => {
  assert.equal(officeWorkMinutes('2026-09-26T17:00:00Z', new Date('2026-09-27T06:15:00Z')),15);
  const state = oneBrief({priorityDate:'2026-09-27'});
  const brief = state.briefs[0];
  const traffic = briefTraffic(brief), account = briefAccount(brief);
  const message = {id:'question', author:account, recipient:traffic, text:'אפשר לאשר את החומרים?',
    time:'2026-09-27T06:00:00Z', resolved:false};
  const pending = {...state,briefs:[{...brief,messages:[message,
    {id:'system',author:account,recipient:traffic,text:'עדכון מערכת',time:message.time,resolved:false,system:true}]}]};
  assert.equal(workflowAlerts(pending, traffic, now).filter(a=>a.kind==='message-no-reply').length,1);
  assert.ok(kinds(pending, account).includes('account-awaiting-reply'));
  const answered = {...pending,briefs:[{...pending.briefs[0],messages:[resolveMessageFor(message,traffic),pending.briefs[0].messages[1]]}]};
  assert.ok(!kinds(answered,traffic).includes('message-no-reply'));
  assert.ok(!kinds(answered,account).includes('account-awaiting-reply'));
});

test('a submitted brief awaiting traffic approval also prompts the account owner after four office hours', () => {
  const state = oneBrief({stage:'pending',history:[{time:'2026-09-27T06:00:00Z',text:'נשלח לאישור טראפיק'}]});
  const brief = state.briefs[0];
  assert.ok(kinds(state,briefTraffic(brief)).includes('brief-approval-delay'));
  assert.ok(kinds(state,briefAccount(brief)).includes('account-awaiting-traffic'));
  const approved = {...state,briefs:[{...brief,stage:'active'}]};
  assert.ok(!kinds(approved,briefTraffic(brief)).includes('brief-approval-delay'));
  assert.ok(!kinds(approved,briefAccount(brief)).includes('account-awaiting-traffic'));
});

test('planned leave tomorrow reaches the manager and traffic on briefs scheduled for that day', () => {
  const state = oneBrief({priorityDate:'2026-09-28',deadline:'2026-09-30T17:00'});
  const original = state.briefs[0];
  const brief = {...original,assignees:{...original.assignees,[original.roles[0]]:'itai'}};
  const members = state.members.map(member => member.id === 'itai' ? {...member,active:true,
    absences:[{type:'חופשה',from:'2026-09-28',to:'2026-09-29',note:''}]} : member);
  const leave = {...state,members,briefs:[brief]};
  assert.ok(kinds(leave,briefTraffic(brief)).includes('unavailable-worker'));
  assert.ok(kinds(leave,'member-studio-manager-demo').includes('manager-upcoming-absence'));
  const rescheduled = {...leave,briefs:[{...brief,priorityDate:'2026-09-30'}]};
  assert.ok(!kinds(rescheduled,briefTraffic(brief)).includes('unavailable-worker'));
});

test('sickness highlights an unanswered question even when the deadline is not imminent', () => {
  const state = oneBrief({priorityDate:'2026-09-30',deadline:'2026-09-30T17:00'});
  const original = state.briefs[0];
  const brief = {...original,assignees:{...original.assignees,[original.roles[0]]:'itai'},
    messages:[{id:'blocked',author:briefTraffic(original),recipient:'member-itai',text:'אפשר לאשר את הכיוון?',time:'2026-09-27T06:00:00Z',resolved:false}]};
  const members = state.members.map(member => member.id === 'itai' ? {...member,active:false,reason:'מחלה'} : member);
  const sick = {...state,members,briefs:[brief]};
  assert.ok(kinds(sick,briefTraffic(brief)).includes('sick-worker-urgent'));
  assert.ok(kinds(sick,'member-studio-manager-demo').includes('manager-sick-worker'));
  const answered = {...sick,briefs:[{...brief,messages:[resolveMessageFor(brief.messages[0],'member-itai')]}]};
  assert.ok(!kinds(answered,briefTraffic(brief)).includes('sick-worker-urgent'));
  assert.ok(!kinds(answered,'member-studio-manager-demo').includes('manager-sick-worker'));
});

test('several urgent briefs for one sick worker produce one traffic reminder',()=>{
  const state=oneBrief({priorityDate:'2026-09-27',deadline:'2026-09-27T17:00'});
  const original=state.briefs[0],role=original.roles[0];
  const brief={...original,assignees:{...original.assignees,[role]:'itai'}};
  const members=state.members.map(member=>member.id==='itai'?{...member,active:false,reason:'מחלה'}:member);
  const alerts=workflowAlerts({...state,members,briefs:[brief,{...brief,id:brief.id+1000,title:'משימה נוספת'}]},briefTraffic(brief),now)
    .filter(alert=>alert.kind==='sick-worker-urgent');
  assert.equal(alerts.length,1);
  assert.match(alerts[0].text,/2 בריפים/);
});
