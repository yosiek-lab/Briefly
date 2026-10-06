import assert from 'node:assert/strict';
import {seed,installOrganization,approveBrief,confirmBriefPlacement,acknowledgeBriefAssignment,pendingBriefAssignment,memberReviewNeedsApproval,decideStudioReview,resubmitStudioReview,personalAttention,briefTraffic,memberUser,resolveMessageFor,sendMessage,setMemberWorkStatus,normalizeState,roleStatus,reassignMember,nextRound,briefAccount} from '../lib/briefly.ts';

const base=seed();installOrganization(base.organization);
const pending=base.briefs.find(b=>b.stage==='pending'&&b.department==='creative'&&b.roles.length>1&&!b.splitIds?.length);
assert(pending);
const traffic=briefTraffic(pending),assignment=Object.fromEntries(pending.roles.map(role=>[role,base.members.find(m=>m.role===role&&m.active).id]));
for(const role of pending.approvers||[])assignment['approval:'+role]=role==='טראפיק'?traffic:role==='תקציבאי/ת'?briefAccount(pending):base.members.find(m=>m.role===role).id;
let state=approveBrief(base,pending.id,assignment,traffic);
const row=()=>state.briefs.find(b=>b.id===pending.id);
assert(!row().messages.some(m=>m.kind==='brief-assignment'));
state=confirmBriefPlacement(state,pending.id,traffic);
const members=[...new Set(Object.values(row().assignees))];assert(members.length>1);
for(const member of members){
 const notice=pendingBriefAssignment(row(),member);assert(notice);assert.equal(notice.author,traffic);assert.equal(notice.recipient,memberUser(member));
 assert(personalAttention(state.briefs,memberUser(member)).some(({message})=>message.id===notice.id));
 assert.equal(resolveMessageFor(notice,memberUser(member)),notice);
 assert.throws(()=>setMemberWorkStatus(state,pending.id,member,'working'),/לאשר את קבלת/);
}
const first=members[0],second=members[1],firstUser=memberUser(first),notice=pendingBriefAssignment(row(),first);
state=sendMessage(state,pending.id,firstUser,traffic,'תודה',notice.id);
assert(pendingBriefAssignment(row(),first));
state=normalizeState(JSON.parse(JSON.stringify(state)));assert(pendingBriefAssignment(row(),first));
assert.equal(acknowledgeBriefAssignment(state,pending.id,traffic),state);
state=acknowledgeBriefAssignment(state,pending.id,firstUser);
assert(!pendingBriefAssignment(row(),first));assert(pendingBriefAssignment(row(),second));
assert(!personalAttention(state.briefs,firstUser).some(({message})=>message.id===notice.id));
const receipt=row().messages.find(m=>m.kind==='brief-receipt');assert(receipt);assert.equal(receipt.author,firstUser);assert.equal(receipt.recipient,traffic);
assert(personalAttention(state.briefs,traffic).some(({message})=>message.id===receipt.id));
assert.equal(acknowledgeBriefAssignment(state,pending.id,firstUser),state);
assert(row().roles.filter(r=>row().assignees[r]===first).every(r=>roleStatus(row(),r)==='waiting'));
state=setMemberWorkStatus(state,pending.id,first,'working');assert(pendingBriefAssignment(row(),second));
state=acknowledgeBriefAssignment(state,pending.id,memberUser(second));assert(!pendingBriefAssignment(row(),second));
state=normalizeState(JSON.parse(JSON.stringify(state)));assert(!pendingBriefAssignment(row(),first));assert(!pendingBriefAssignment(row(),second));
assert.equal(row().messages.filter(m=>m.kind==='brief-receipt').length,2);
console.log('PASS assignment sends one personal notice per worker; viewing, replying and reload preserve it; each explicit receipt affects only its own worker');

const role=row().roles.find(r=>row().assignees[r]===second),replacement=state.members.find(m=>m.role===role&&m.id!==second&&m.active);
assert(replacement);state=reassignMember(state,pending.id,role,replacement.id,traffic);
assert(pendingBriefAssignment(row(),replacement.id));assert(!pendingBriefAssignment(row(),second));assert(!pendingBriefAssignment(row(),first));
const followup=nextRound(row(),briefAccount(row()));assert.equal(pendingBriefAssignment(followup,replacement.id),undefined);
console.log('PASS reassignment requests receipt only from the new worker; old rounds do not carry a pending receipt');

const review=base.briefs.find(b=>b.studioReview?.status==='pending'&&b.stage==='active'&&!b.frozen);
const reviewer=review.studioReview.reviewer;
assert(memberReviewNeedsApproval(review,reviewer));
assert(!memberReviewNeedsApproval(review,'someone-else'));
state=normalizeState(JSON.parse(JSON.stringify(base)));
assert(memberReviewNeedsApproval(state.briefs.find(b=>b.id===review.id),reviewer));
state=decideStudioReview(state,review.id,'changes','נדרשת הגדלת הכותרת',reviewer);
assert(memberReviewNeedsApproval(state.briefs.find(b=>b.id===review.id),reviewer));
state=resubmitStudioReview(state,review.id,briefTraffic(review));
state=decideStudioReview(state,review.id,'approved','',reviewer);
assert(!memberReviewNeedsApproval(state.briefs.find(b=>b.id===review.id),reviewer));
for(const other of state.briefs.filter(b=>b.id!==review.id&&b.studioReview?.status==='pending'&&b.studioReview.reviewer===reviewer))assert(memberReviewNeedsApproval(other,reviewer));
console.log('PASS review indicators are personal, survive reload and requested corrections, and clear only on approval of the relevant brief');
