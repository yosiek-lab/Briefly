import test from 'node:test';
import assert from 'node:assert/strict';
import {approvalWaitTime,freezeEvent} from '../lib/brief-event-meta.ts';
const old='2026-09-27T08:00:00Z',current='2026-09-28T08:00:00Z',later='2026-09-28T10:00:00Z';
const brief={round:2,stage:'pending',frozen:true,messages:[],history:[]};
test('wait time follows the current submission, revision or studio resubmission',()=>{
 const b={...brief,messages:[{round:1,workflow:{type:'submitted'},time:old},{round:2,workflow:{type:'submitted'},time:current}],history:[{time:old,text:'רעות שלחה את הבריף לאישור טראפיק'}]};
 assert.equal(approvalWaitTime(b,'traffic'),current);
 assert.equal(approvalWaitTime({...b,revision:{status:'pending',submittedAt:later}},'traffic'),later);
 assert.equal(approvalWaitTime({...b,studioReview:{status:'pending',submittedAt:later}},'studio'),later);
 assert.equal(approvalWaitTime({...b,stage:'active'},'traffic'),undefined);
});
test('editing freeze instructions preserves original actor and date',()=>{
 const b={...brief,messages:[{author:'traffic',time:current,workflow:{type:'frozen'}},{author:'traffic2',time:later,workflow:{type:'freeze-updated'}}]};
 assert.deepEqual(freezeEvent(b),{time:current,actor:'traffic'});
});
test('refreeze uses the new cycle and does not show an obsolete freeze',()=>{
 const b={...brief,messages:[{author:'traffic',time:old,workflow:{type:'frozen'}},{time:current,workflow:{type:'resumed'}}]};
 assert.equal(freezeEvent(b),undefined);
 assert.deepEqual(freezeEvent({...b,messages:[...b.messages,{author:'traffic2',time:later,workflow:{type:'frozen'}}]}),{time:later,actor:'traffic2'});
 assert.equal(freezeEvent({...b,frozen:false}),undefined);
});
test('legacy records use the original freeze history, never the instructions update',()=>{
 const b={...brief,history:[{time:current,text:'מאיה רוזן הקפיאה את הבריף עד להשלמת אישור הלקוח'},{time:later,text:'דנה לוין עדכנה את הנחיות ההקפאה: פרטים'}]};
 assert.deepEqual(freezeEvent(b),{time:current,actorName:'מאיה רוזן'});
 assert.equal(freezeEvent(brief),undefined);
});
