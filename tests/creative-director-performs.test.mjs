import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,submitBrief,approveBrief,normalizeRoles,visibleBrief,confirmBriefPlacement} from '../lib/briefly.ts';

test('a creative director can perform a creative brief: no director approval, art and copy can be informed',()=>{
 let s=seed();
 const cd=s.members.find(m=>m.role==='מנהל קריאייטיב'),copy=s.members.find(m=>m.id==='daniel'),art=s.members.find(m=>m.id==='yaniv');
 const draft={...newBrief(s.nextId),client:'לומינה',title:'קונספט לקמפיין',task:'פיתוח קונספט',deliverables:'מצגת',briefNumber:'9001',department:'creative',roles:['ארט','מנהל קריאייטיב'],roleTasks:{'ארט':'עיצוב','מנהל קריאייטיב':'קונספט'},approvers:['מנהל קריאייטיב'],informed:['קופירייטרים']};
 const n=normalizeRoles(draft);
 assert.deepEqual(n.approvers,[]);
 assert.deepEqual(n.informed,['קופירייטרים']);
 assert.equal(normalizeRoles({...draft,roles:['ארט']}).informed,undefined);
 s=submitBrief(s,draft,'account');
 const id=s.briefs.find(b=>b.title==='קונספט לקמפיין').id;
 s=approveBrief(s,id,{'ארט':art.id,'מנהל קריאייטיב':cd.id,'informed:קופירייטרים':copy.id},'traffic');
 const b=s.briefs.find(x=>x.id===id);
 assert.equal(b.assignees['מנהל קריאייטיב'],cd.id);
 assert.deepEqual(b.informedAssignments,{'קופירייטרים':copy.id});
 assert.equal(visibleBrief(s,'copy',b),false,'not before the placement is confirmed');
 s=confirmBriefPlacement(s,id,'traffic');
 assert.ok(visibleBrief(s,'copy',s.briefs.find(x=>x.id===id)));
});
