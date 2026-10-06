import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,submitBrief,approveBrief,confirmBriefPlacement,acknowledgeBriefAssignment,setMemberWorkStatus,saveMemberCompletion,finishBrief,closeBrief,setBriefFrozen,auditBriefChanges,normalizeState,chatRounds,personalAttention,sendMessage,returnBrief,briefTraffic,briefAccount,reassignMember,memberUser} from '../lib/briefly.ts';
import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';
const get=(s,id)=>s.briefs.find(b=>b.id===id);
const commit=(s,actor,fn)=>auditBriefChanges(s,fn(s),actor);
const notices=(s,id,viewer,type)=>get(s,id).messages.filter(m=>m.workflow?.type===type&&relevantAssistantNotice(get(s,id),m,viewer));
function active(){let s=seed(),id=s.nextId;const draft={...newBrief(id),client:'בזק',accountId:'account2',department:'studio',roles:['סטודיו'],roleTasks:{'סטודיו':'קבצים'},title:'בדיקת מדיניות',task:'ביצוע',deliverables:'PDF'};s=commit(s,'account2',s=>submitBrief(s,draft,'account2'));s=commit(s,'traffic2',s=>approveBrief(s,id,{'סטודיו':'itai'},'traffic2'));s=commit(s,'traffic2',s=>confirmBriefPlacement(s,id,'traffic2'));return {s,id};}

test('a freeze reaches Itai, has one untargeted chat event, coexists with messages and survives reload and time',()=>{
 let {s,id}=active();s=commit(s,'account2',s=>sendMessage(s,id,'account2','member-itai','שאלה אישית'));
 const human=get(s,id).messages.at(-1);
 s=commit(s,'traffic2',s=>setBriefFrozen(s,id,true,'המתנה ללקוח','traffic2'));
 const notice=notices(s,id,'member-itai','frozen');assert.equal(notice.length,1);
 assert.match(notice[0].text,/הבריף הוקפא/);assert.equal(notices(s,id,'member-studio-second','frozen').length,0);
 assert.equal(personalAttention(s.briefs,'member-itai').filter(x=>x.brief.id===id).length,1);
 const events=chatRounds(get(s,id)).flatMap(r=>r.messages).filter(m=>m.workflow?.type==='frozen');
 assert.equal(events.length,1);assert.equal(events[0].recipient,'all');assert.equal(events[0].system,true);
 assert.equal(relevantAssistantNotice(get(s,id),notice[0],'member-itai',new Date(Date.now()+10*86400000)),true);
 s=normalizeState(JSON.parse(JSON.stringify(s)));assert.equal(notices(s,id,'member-itai','frozen').length,1);assert.ok(get(s,id).messages.some(m=>m.id===human.id));
 s=commit(s,'traffic2',s=>setBriefFrozen(s,id,false,'','traffic2'));assert.equal(notices(s,id,'member-itai','frozen').length,0);assert.equal(notices(s,id,'member-itai','resumed').length,1);
});

test('submission and return are assistant notifications while human conversations remain in attention',()=>{
 let s=seed();const b=s.briefs.find(b=>b.stage==='pending'&&!b.splitIds?.length),actor=briefTraffic(b),account=briefAccount(b);
 s=commit(s,actor,s=>returnBrief(s,b.id,'חסר קובץ מקור',actor));assert.equal(notices(s,b.id,account,'returned').length,1);assert.equal(personalAttention(s.briefs,account).some(x=>x.message.workflow?.type==='returned'),false);
 s=commit(s,account,s=>submitBrief(s,{...get(s,b.id),task:b.task+' צורף קובץ'},account));assert.equal(notices(s,b.id,account,'returned').length,0);assert.equal(notices(s,b.id,actor,'submitted').length,1);
});

test('full lifecycle acknowledges in the brief and routes starts, finish, summary, handoff and archival',()=>{
 let {s,id}=active();assert.equal(notices(s,id,'member-itai','assigned').length,1);assert.equal(notices(s,id,'traffic2','assigned').length,0);
 s=commit(s,'member-itai',s=>acknowledgeBriefAssignment(s,id,'member-itai'));assert.equal(notices(s,id,'member-itai','assigned').length,0);assert.equal(notices(s,id,'traffic2','receipt').length,1);
 s=commit(s,'member-itai',s=>setMemberWorkStatus(s,id,'itai','working'));assert.equal(notices(s,id,'traffic2','work-started').length,1);
 s=commit(s,'member-itai',s=>setMemberWorkStatus(s,id,'itai','done'));assert.equal(notices(s,id,'traffic2','work-started').length,0);assert.equal(notices(s,id,'account2','work-finished').length,1);
 s=commit(s,'member-itai',s=>saveMemberCompletion(s,id,'itai','סטודיו',{performed:'הוכן',sent:'PDF',links:''}));assert.equal(notices(s,id,'traffic2','summary').length,1);assert.equal(notices(s,id,'traffic2','ready').length,1);
 s=commit(s,'traffic2',s=>finishBrief(s,id,{performed:'',sent:'',links:'',notes:'הושלם'},true,'traffic2'));assert.equal(notices(s,id,'account2','completed').length,1);assert.equal(notices(s,id,'member-itai','completed').length,1);
 s=commit(s,'account2',s=>closeBrief(s,id,'account2'));assert.equal(notices(s,id,'account2','completed').length,0);assert.equal(notices(s,id,'member-itai','closed').length,1);assert.equal(notices(s,id,'traffic2','closed').length,1);
});

test('reassignment informs both people and requires receipt only from the new worker',()=>{
 let {s,id}=active();s=commit(s,'traffic2',s=>reassignMember(s,id,'סטודיו','studio-second','traffic2'));
 const incoming=memberUser('studio-second');assert.equal(notices(s,id,incoming,'reassigned').length,1);assert.match(notices(s,id,'member-itai','reassigned')[0].text,/אין להמשיך/);
 s=commit(s,incoming,s=>acknowledgeBriefAssignment(s,id,incoming));assert.equal(notices(s,id,incoming,'reassigned').length,0);assert.equal(notices(s,id,'member-itai','reassigned').length,1);
});

test('stale form snapshots cannot erase existing human messages',()=>{
 let {s,id}=active();const snapshot=get(s,id);s=commit(s,'account2',s=>sendMessage(s,id,'account2','member-itai','לא למחוק'));
 const message=get(s,id).messages.at(-1);s=commit(s,'traffic2',s=>({...s,briefs:s.briefs.map(b=>b.id===id?{...snapshot,frozen:true,freezeReason:'בדיקה'}:b)}));assert.ok(get(s,id).messages.some(m=>m.id===message.id));
});

test('legacy copywriter role keys migrate together without dropping assignments',()=>{
 const s=seed(),b=s.briefs.find(b=>b.assignees['קופירייטרים']);assert.ok(b);const legacy=JSON.parse(JSON.stringify(s).replaceAll('קופירייטרים','קופי'));const restored=normalizeState(legacy),current=get(restored,b.id);assert.equal(current.assignees['קופירייטרים'],b.assignees['קופירייטרים']);assert.equal(current.roles.includes('קופי'),false);
});

test('review correction and revision cycles follow the canonical channels and clear on the next decision',async()=>{
 const {decideStudioReview,resubmitStudioReview,saveBriefRevision,approveBriefRevision,acknowledgeUpdate}=await import('../lib/briefly.ts');
 let s=seed(),b=s.briefs.find(b=>b.demoKey==='studio-art-review'),id=b.id,traffic=briefTraffic(b);
 s=commit(s,'art',s=>decideStudioReview(s,id,'changes','תיקון כותרת','yaniv'));assert.equal(notices(s,id,'member-itai','corrections').length,1);assert.equal(personalAttention(s.briefs,'member-itai').some(x=>x.message.workflow?.type==='corrections'),false);
 s=commit(s,'member-itai',s=>setMemberWorkStatus(s,id,'itai','working'));
 s=commit(s,'member-itai',s=>setMemberWorkStatus(s,id,'itai','done'));
 s=commit(s,'member-itai',s=>saveMemberCompletion(s,id,'itai','סטודיו',{performed:'תוקן',sent:'PDF',links:''}));
 s=commit(s,traffic,s=>resubmitStudioReview(s,id,traffic));assert.equal(notices(s,id,'art','review-requested').length,1);assert.equal(notices(s,id,'member-itai','corrections').length,0);
 s=commit(s,'art',s=>decideStudioReview(s,id,'approved','מאושר','yaniv'));assert.equal(notices(s,id,'art','review-requested').length,0);assert.equal(notices(s,id,'member-itai','review-approved').length,1);
 b=get(s,4330);id=b.id;traffic=briefTraffic(b);const account=briefAccount(b);
 s=commit(s,account,s=>saveBriefRevision(s,{...get(s,id),task:b.task+' תוספת מאושרת'},true,account));assert.equal(notices(s,id,traffic,'revision-submitted').length,1);
 s=commit(s,traffic,s=>approveBriefRevision(s,id,get(s,id).assignees,traffic));const worker=memberUser(Object.values(get(s,id).assignees)[0]);assert.equal(notices(s,id,worker,'updated').length,1);
 s=commit(s,worker,s=>acknowledgeUpdate(s,id,Object.values(get(s,id).assignees)[0]));assert.equal(notices(s,id,worker,'updated').length,0);assert.equal(notices(s,id,traffic,'update-read').length,1);
});
