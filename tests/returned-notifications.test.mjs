import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,submitBrief,saveBriefRevision,revisionDraft,unreadTrafficBriefs,markTrafficSeen,briefAccount,briefTraffic,returnBrief,returnBriefRevision,updateReturnInstructions,personalAttention,unreadReturnedBriefs,markReturnedSeen,normalizeState,resolveMessageFor} from '../lib/briefly.ts';

import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';
const assistant=(briefs,viewer)=>briefs.flatMap(brief=>brief.messages.filter(m=>relevantAssistantNotice(brief,m,viewer)).map(message=>({brief,message})));

test('return instructions notify the responsible account, persist, and renew after edits',()=>{
 let s=seed();const b=s.briefs.find(b=>b.stage==='pending'&&!b.splitIds?.length);const owner=briefAccount(b),traffic=briefTraffic(b);
 s=returnBrief(s,b.id,'יש להשלים מידות',traffic);
 const notice=s.briefs.find(x=>x.id===b.id).messages.at(-1);
 assert.equal(notice.recipient,owner);assert.equal(notice.resolved,false);
 assert.ok(assistant(s.briefs,owner).some(x=>x.message.id===notice.id));
 assert.ok(!assistant(s.briefs,owner==='account'?'account2':'account').some(x=>x.message.id===notice.id));
 s=normalizeState(s);
 assert.ok(assistant(s.briefs,owner).some(x=>x.message.id===notice.id));
 assert.ok(unreadReturnedBriefs(s,owner).some(x=>x.id===b.id));
 s=markReturnedSeen(s,owner);assert.ok(!unreadReturnedBriefs(s,owner).some(x=>x.id===b.id));
 assert.ok(assistant(s.briefs,owner).some(x=>x.message.id===notice.id),'viewing the tab does not resolve the message');
 s=updateReturnInstructions(s,b.id,'יש להשלים מידות ותאריך',traffic);
 assert.ok(unreadReturnedBriefs(s,owner).some(x=>x.id===b.id));
 const latest=s.briefs.find(x=>x.id===b.id).messages.at(-1);
 assert.equal(resolveMessageFor(latest,owner).resolved,true);
});

test('returned revisions notify the owner and keep account manager seen state separate',()=>{
 let s=seed();const b=s.briefs.find(b=>b.stage==='active'&&!b.splitIds?.length);const owner=briefAccount(b),traffic=briefTraffic(b);
 s={...s,briefs:s.briefs.map(x=>x.id===b.id?{...x,revision:{content:{},status:'pending',feedback:'',submittedAt:new Date().toISOString()}}:x)};
 s=returnBriefRevision(s,b.id,'יש להשלים פורמטים',traffic);
 const notice=s.briefs.find(x=>x.id===b.id).messages.at(-1);
 assert.equal(notice.kind,'revision-return');assert.ok(assistant(s.briefs,owner).some(x=>x.message.id===notice.id));
 s=markReturnedSeen(s,owner,'manager:'+owner);
 assert.ok(unreadReturnedBriefs(s,owner).some(x=>x.id===b.id));
 assert.ok(!unreadReturnedBriefs(s,owner,'manager:'+owner).some(x=>x.id===b.id));
});

test('each correction submission is new to traffic again, including active brief revisions',()=>{
 let s=seed();const pending=s.briefs.find(b=>b.stage==='pending'&&!b.splitIds?.length);const owner=briefAccount(pending),traffic=briefTraffic(pending);
 s=markTrafficSeen(s,traffic,traffic);assert.ok(!unreadTrafficBriefs(s,traffic,traffic).some(b=>b.id===pending.id));
 s=returnBrief(s,pending.id,'יש לתקן מידות',traffic);
 assert.ok(unreadReturnedBriefs(s,owner).some(b=>b.id===pending.id));
 s=markReturnedSeen(s,owner);
 s=submitBrief(s,{...s.briefs.find(b=>b.id===pending.id),task:pending.task+' המידות תוקנו.'},owner);
 assert.ok(unreadTrafficBriefs(s,traffic,traffic).some(b=>b.id===pending.id));
 s=markTrafficSeen(s,traffic,traffic);assert.ok(!unreadTrafficBriefs(s,traffic,traffic).some(b=>b.id===pending.id));
 const active=s.briefs.find(b=>b.stage==='active'&&!b.splitIds?.length&&briefAccount(b)===owner);const activeTraffic=briefTraffic(active);
 s=saveBriefRevision(s,{...active,task:active.task+' עדכון תוצרים.'},true,owner);
 s=markTrafficSeen(s,activeTraffic,activeTraffic);
 s=returnBriefRevision(s,active.id,'יש להוסיף פורמט',activeTraffic);
 assert.ok(unreadReturnedBriefs(s,owner).some(b=>b.id===active.id));
 s=saveBriefRevision(s,{...revisionDraft(s.briefs.find(b=>b.id===active.id)),task:active.task+' נוסף הפורמט המבוקש.'},true,owner);
 assert.ok(unreadTrafficBriefs(s,activeTraffic,activeTraffic).some(b=>b.id===active.id));
});
