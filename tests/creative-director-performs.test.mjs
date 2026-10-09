import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,submitBrief,approveBrief,normalizeRoles,visibleBrief,confirmBriefPlacement,saveBriefRevision,approveBriefRevision} from '../lib/briefly.ts';
import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';

test('a creative director can perform a creative brief: no director approval, art and copy can be informed',()=>{
 let s=seed();
 const cd=s.members.find(m=>m.role==='מנהל קריאייטיב'),copy=s.members.find(m=>m.id==='daniel'),art=s.members.find(m=>m.id==='yaniv');
 const draft={...newBrief(s.nextId),client:'לומינה',title:'קונספט לקמפיין',task:'פיתוח קונספט',deliverables:'מצגת',briefNumber:'9001',department:'creative',roles:['ארט','מנהל קריאייטיב'],roleTasks:{'ארט':'עיצוב','מנהל קריאייטיב':'קונספט'},approvers:['מנהל קריאייטיב'],informed:['קופירייטרים']};
 const n=normalizeRoles(draft);
 assert.deepEqual(n.approvers,[]);
 assert.deepEqual(n.informed,['קופירייטרים']);
 // Per the brief-writing wizard design, art/copy/creative director can be informed on any creative brief.
 assert.deepEqual(normalizeRoles({...draft,roles:['ארט']}).informed,['קופירייטרים']);
 assert.equal(normalizeRoles({...draft,roles:['ארט'],informed:['מנהל קריאייטיב']}).informed,undefined,'the approver is not also informed');
 assert.equal(normalizeRoles({...draft,informed:['ארט']}).informed,undefined,'a performing role is not offered for information');
 s=submitBrief(s,draft,'account');
 const id=s.briefs.find(b=>b.title==='קונספט לקמפיין').id;
 s=approveBrief(s,id,{'ארט':art.id,'מנהל קריאייטיב':cd.id,'informed:קופירייטרים':copy.id},'traffic');
 const b=s.briefs.find(x=>x.id===id);
 assert.equal(b.assignees['מנהל קריאייטיב'],cd.id);
 assert.deepEqual(b.informedAssignments,{'קופירייטרים':copy.id});
 assert.equal(visibleBrief(s,'copy',b),false,'not before the placement is confirmed');
 s=confirmBriefPlacement(s,id,'traffic');
 let live=s.briefs.find(x=>x.id===id);
 assert.ok(visibleBrief(s,'copy',live));
 const notice=live.messages.find(m=>m.kind==='info-notice'&&m.infoRecipients?.includes('copy')&&m.text.startsWith('קיבלת בריף לידיעה'));
 assert.ok(notice,'the informed copywriter gets an update');
 assert.ok(relevantAssistantNotice(live,notice,'copy'));
 // An update to the active brief can change who receives it for information.
 s=saveBriefRevision(s,{...live,roles:['מנהל קריאייטיב'],informed:['קופירייטרים','ארט']},true,'account');
 s=approveBriefRevision(s,id,{...live.assignees,'informed:קופירייטרים':copy.id,'informed:ארט':'dana'},'traffic');
 live=s.briefs.find(x=>x.id===id);
 assert.deepEqual(live.informed,['קופירייטרים','ארט']);
 assert.equal(live.informedAssignments['ארט'],'dana');
 assert.ok(live.approvedUpdate.changes.some(c=>c.label==='בעלי תפקידים לידיעה'));
});

test('a combined brief keeps approvers and informed roles per part, and each part goes to its own brief',()=>{
 let s=seed();
 const draft={...newBrief(s.nextId),client:'לומינה',title:'השקה משולבת',task:'קמפיין',deliverables:'מאסטר והתאמות',briefNumber:'9002',department:'combined',roles:['ארט','מנהל קריאייטיב','סטודיו'],roleTasks:{},partApprovers:{creative:['מנהל קריאייטיב'],studio:['מנהלת הסטודיו']},partInformed:{creative:['קופירייטרים'],studio:['מנהל קריאייטיב']}};
 const n=normalizeRoles(draft);
 assert.deepEqual(n.partApprovers,{creative:[],studio:['מנהלת הסטודיו']},'the director performs the creative part, so no director approval there');
 assert.deepEqual(n.partInformed,{creative:['קופירייטרים'],studio:['מנהל קריאייטיב']});
 s=submitBrief(s,draft,'account');
 const parent=s.briefs.find(b=>b.title==='השקה משולבת');
 const kids=s.briefs.filter(b=>b.parentId===parent.id);
 const creative=kids.find(k=>k.department==='creative'),studio=kids.find(k=>k.department==='studio');
 assert.deepEqual(creative.approvers,[]);assert.deepEqual(creative.informed,['קופירייטרים']);
 assert.deepEqual(studio.approvers,['מנהלת הסטודיו']);assert.deepEqual(studio.informed,['מנהל קריאייטיב']);
});
