import test from 'node:test';
import assert from 'node:assert/strict';
import {newBrief} from '../lib/briefly.ts';
import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';
import {workflowAlerts} from '../lib/workflow-alerts.ts';
import {seed} from '../lib/briefly.ts';

test('assistant removes obsolete event cards but keeps current work and chat history intact',()=>{
 const now=new Date('2026-09-27T09:00:00Z');
 const notice=(text,time='2026-09-27T08:00:00Z')=>({id:'notice',kind:'info-notice',author:'account',recipient:'all',infoRecipients:['traffic'],round:1,system:true,text,time,resolved:true});
 const brief={...newBrief(4330),stage:'pending',round:1};
 assert.equal(relevantAssistantNotice(brief,notice('חזר לאחר השלמות מדנה.'),'traffic',now),true);
 assert.equal(relevantAssistantNotice({...brief,stage:'active'},notice('חזר לאחר השלמות מדנה.'),'traffic',now),false);
 assert.equal(relevantAssistantNotice(brief,notice('אישר את קבלת הבריף.','2026-09-25T08:00:00Z'),'traffic',now),true);
 assert.equal(relevantAssistantNotice({...brief,stage:'closed'},notice('חזר לאחר השלמות מדנה.'),'traffic',now),false);
 assert.equal(relevantAssistantNotice(brief,{...notice('חזר לאחר השלמות מדנה.'),round:2},'traffic',now),false);
 assert.equal(relevantAssistantNotice(brief,notice('חזר לאחר השלמות מדנה.'),'traffic2',now),false);
});

test('traffic handoff preserves informational cards without creating obsolete workflow tasks',()=>{
 const state=seed();
 const brief={...newBrief(43301),stage:'completed',round:1,completion:{finishedAt:'2026-09-27T08:00:00Z'}};
 const notice={id:'handoff',kind:'info-notice',author:'traffic',recipient:'all',infoRecipients:['traffic','account'],round:1,system:true,text:'הבריף הועבר לתקציבאית.',time:'2026-09-27T08:00:00Z',resolved:true};
 const now=new Date('2026-09-27T13:00:00Z');
 assert.equal(relevantAssistantNotice({...brief,messages:[notice]},notice,'traffic',now),true);
 assert.equal(relevantAssistantNotice({...brief,messages:[notice]},notice,'account',now),true);
 const alerts=workflowAlerts({...state,briefs:[{...brief,messages:[notice]}]},'traffic',now);
 assert.equal(alerts.some(alert=>alert.briefId===brief.id),false);
});
