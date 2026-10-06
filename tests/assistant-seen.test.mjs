import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,userMember,normalizeState,workerAlerts} from '../lib/briefly.ts';
import {markAssistantSurfaceSeen} from '../lib/assistant-seen.ts';
import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';
const notice=(id,type,to,extra={})=>({id,author:'traffic',recipient:'all',channel:'assistant',kind:'info-notice',system:true,resolved:true,round:1,time:'2026-09-28T09:00:00Z',text:type,infoRecipients:[to],workflow:{type,...extra}});
const fixture=(messages,extra={})=>({...seed(),briefs:[{...newBrief(99991),round:1,trafficId:'traffic',accountId:'account',stage:'pending',messages,...extra}]});
const shown=(s,who,type)=>s.briefs[0].messages.filter(m=>m.workflow?.type===type&&relevantAssistantNotice(s.briefs[0],m,who));

test('opening the pending list consumes only the viewer receipt, keeps chat and survives reload',()=>{
 const chat={...notice('chat','submitted','traffic'),channel:'chat'},human={id:'human',author:'account',recipient:'traffic',text:'בדיקה',time:'2026-09-28T09:00:00Z',resolved:false};
 let s=fixture([notice('incoming','submitted','traffic'),chat,human]);
 assert.equal(shown(s,'traffic','submitted').length,1);
 const overview=markAssistantSurfaceSeen(s,'trafficManager',[99991],'pending');assert.equal(overview,s);
 s=markAssistantSurfaceSeen(s,'traffic',[99991],'pending');assert.equal(shown(s,'traffic','submitted').length,0);
 assert.equal(s.briefs[0].messages[1],chat);assert.equal(s.briefs[0].messages[2],human);
 s=normalizeState(JSON.parse(JSON.stringify(s)));assert.equal(shown(s,'traffic','submitted').length,0);
 s.briefs[0].messages.push(notice('new-submission','submitted','traffic'));assert.equal(shown(s,'traffic','submitted').length,1);
});
test('returned brief and delivered brief receipts clear on the matching account list only',()=>{
 let s=fixture([notice('returned','returned','account')],{stage:'returned'});
 assert.equal(markAssistantSurfaceSeen(s,'account',[99991],'active'),s);
 assert.equal(markAssistantSurfaceSeen(s,'manager',[99991],'pending'),s);
 s=markAssistantSurfaceSeen(s,'account',[99991],'pending');assert.equal(shown(s,'account','returned').length,0);
 s=fixture([notice('delivered','completed','account')],{stage:'completed'});
 assert.equal(shown(markAssistantSurfaceSeen(s,'account',[99991],'done'),'account','completed').length,0);
});
test('reading a queue consumes priority notices only for displayed briefs and preserves required actions',()=>{
 const member=userMember('art');let s=fixture([notice('plan','member-plan','art',{scope:member,target:member}),notice('assignment','assigned','art'),notice('update','updated','art',{value:'approval'}),{id:'receipt',kind:'brief-assignment',memberId:member,round:1,time:'2026-09-28T08:00:00Z',resolved:false}],{stage:'active',roles:['ארט'],assignees:{'ארט':member},work:'waiting',approvedUpdate:{approvedAt:'approval'},updateSeen:[]});
 assert.equal(markAssistantSurfaceSeen(s,'art',[],'active'),s);
 s=markAssistantSurfaceSeen(s,'art',[99991],'active');assert.equal(shown(s,'art','member-plan').length,0);assert.equal(shown(s,'art','assigned').length,1);assert.equal(shown(s,'art','updated').length,1);
 s=markAssistantSurfaceSeen(s,'art',[99991],'detail');assert.equal(shown(s,'art','assigned').length,1);assert.equal(shown(s,'art','updated').length,1);
});
test('closing and reassigning clear operational notices without deleting the history or closure notice',()=>{
 const member=userMember('art');let s=fixture([notice('frozen','frozen','art'),notice('summary','summary','traffic',{scope:'ארט'}),notice('work','work-finished','traffic',{scope:member}),notice('closed','closed','art')],{stage:'closed',frozen:true,roles:['ארט'],assignees:{'ארט':member},work:'done',memberSummaries:[]});
 assert.equal(shown(s,'art','frozen').length,0);assert.equal(shown(s,'traffic','summary').length,0);assert.equal(shown(s,'traffic','work-finished').length,0);assert.equal(shown(s,'art','closed').length,1);
 assert.equal(workerAlerts(s,member).length,0);assert.equal(s.briefs[0].messages.length,4);
 s=fixture([notice('old','updated','art',{value:'approval'})],{stage:'active',assignees:{'ארט':'someone-else'}});assert.equal(shown(s,'art','updated').length,0);
 s=fixture([notice('start','work-started','traffic',{scope:member})],{stage:'completed',assignees:{'ארט':member}});assert.equal(shown(s,'traffic','work-started').length,0);
});
test('informational notices clear only after opening the brief, per recipient',()=>{
 let s=fixture([{...notice('receipt','receipt','traffic'),infoRecipients:['traffic','account']}]);
 s=markAssistantSurfaceSeen(s,'traffic',[99991],'active');assert.equal(shown(s,'traffic','receipt').length,1);
 s=markAssistantSurfaceSeen(s,'traffic',[99991],'detail');assert.equal(shown(s,'traffic','receipt').length,0);assert.equal(shown(s,'account','receipt').length,1);
});
