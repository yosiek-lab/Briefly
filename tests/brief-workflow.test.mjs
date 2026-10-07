import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmBriefPlacement,acknowledgeBriefAssignment,pendingBriefAssignment,memberUser} from '../lib/briefly.ts';
// Demo fixtures are chosen by condition: the demo curation reassigns and reschedules seeded briefs.
const openWork=b=>b.stage==='active'&&!b.splitIds?.length&&!b.frozen&&!b.studioReview&&!b.revision;
// An active Maya/Reut brief where Yaniv (Art) is working, has acknowledged receipt and has no summary yet.
const yanivWorkingBrief=s=>s.briefs.find(b=>openWork(b)&&briefTraffic(b)==='traffic'&&b.accountId==='account'&&b.assignees['ארט']==='yaniv'&&b.roleWork?.['ארט']==='working'&&!currentMemberSummaries(b).length&&!pendingBriefAssignment(b,'yaniv'));
// An active brief where Yaniv already finished and has a preloaded (demo) summary.
const yanivSummarizedBrief=s=>s.briefs.find(b=>openWork(b)&&briefTraffic(b)==='traffic'&&b.assignees['ארט']==='yaniv'&&b.roleWork?.['ארט']==='done'&&currentMemberSummaries(b).some(c=>c.memberId==='yaniv'&&!c.needsReview));
// An active Reut brief of Maya whose team summaries are ready, so Traffic can finish the round.
const finishableBrief=s=>s.briefs.find(b=>openWork(b)&&b.accountId==='account'&&briefTraffic(b)==='traffic'&&currentMemberSummaries(b).length&&!(b.approvers||[]).length);
import {briefAccount,roundCompletions,completionRecipient,chatRounds,messageHeading,messageBody,dismissAssistant,workerAlertKey,deadlineText} from '../lib/briefly.ts';
import {memberSummaryAction,cycleMemberWork,saveMemberCompletion,ensureDemoSummaries,currentMemberSummaries,normalizeState,rollOverWorkPlan,compareMemberPriority,moveMemberBrief,seed,dateAt,priorityBucket,scheduleBrief,movePriorityBrief,displayBriefNumber,newBrief,submitBrief,approveBrief,saveBriefRevision,approveBriefRevision,unreadCompletedBriefs,markCompletedSeen,finishBrief,nextRound,teamCompletionFields} from '../lib/briefly.ts';

test('Noa demo briefs are added once, preserve saved changes, and use existing clients',()=>{
 const current=seed(),isExtra=b=>b.demoKey?.startsWith('noa-expanded-');
 const extras=current.briefs.filter(isExtra);
 assert.equal(extras.length,12);
 assert.ok(extras.every(b=>b.accountId==='account2'));
 assert.ok(extras.filter(b=>b.deadline.slice(0,10)>dateAt(1).slice(0,10)).length>=7);
 assert.deepEqual([...new Set(extras.map(b=>b.stage))].sort(),['active','closed','completed','pending','returned']);
 assert.ok(extras.some(b=>b.frozen));// The Noa extras no longer carry a pending studio review (removed by the demo curation).
 assert.ok(extras.every(b=>current.briefs.filter(x=>!isExtra(x)).some(x=>x.client===b.client)));
 const legacy={...current,briefs:current.briefs.filter(b=>!isExtra(b))};
 legacy.briefs=legacy.briefs.map(b=>b.demoKey==='studio-art-review'?{...b,client:'Crown Bingo',task:'התאמות עבור Crown Bingo'}:b);
 const manual={...newBrief(legacy.nextId),client:'לקוח ידני',title:'בריף שמור'};
 legacy.briefs.push(manual);legacy.nextId++;
 const migrated=normalizeState(legacy);
 assert.equal(migrated.briefs.filter(isExtra).length,12);
 assert.deepEqual(migrated.briefs.find(b=>b.id===manual.id).title,manual.title);
 assert.equal(new Set(migrated.briefs.map(b=>b.id)).size,migrated.briefs.length);
 const renamed=migrated.briefs.find(b=>b.demoKey==='studio-art-review');
 assert.equal(renamed.client,'שטראוס');assert.equal(renamed.task,'התאמות עבור שטראוס');assert.equal(renamed.accountId,'account');
 const edited=migrated.briefs.find(isExtra);edited.task='הנחיות שעודכנו ידנית';edited.accountId='account';edited.deadline='2027-05-26T18:00';
 const again=normalizeState(migrated);
 assert.equal(again.briefs.length,migrated.briefs.length);
 const preserved=again.briefs.find(b=>b.id===edited.id);
 assert.equal(preserved.task,edited.task);assert.equal(preserved.accountId,'account');assert.equal(preserved.deadline,edited.deadline);
 const future=dateAt(3,'18:00');
 assert.equal(deadlineText(future),`${Number(future.slice(8,10))}.${Number(future.slice(5,7))}, 18:00`);
 assert.equal(deadlineText(dateAt(0,'14:00')),'היום, 14:00');assert.equal(deadlineText(dateAt(1,'16:00')),'מחר, 16:00');
});

test('unfinished work rolls above new daily work, preserving deadlines and team order',()=>{
 const fixture=(id,day,extra={})=>({...newBrief(id),stage:'active',priority:id,priorityDate:day,deadline:'2026-10-10T16:00',assignees:{'ארט':'yaniv','קופירייטרים':'daniel'},...extra});
 const state={version:1,nextId:8,pendingSeen:'',members:[{id:'yaniv'},{id:'daniel'}],memberOrders:{yaniv:[1,3,2,4]},briefs:[fixture(1,'2026-09-24'),fixture(2,'2026-09-23'),fixture(3,'2026-09-22'),fixture(4,'2026-09-25'),fixture(5,'2026-09-23',{stage:'completed'}),fixture(6,'2026-09-23',{stage:'closed'}),fixture(7,'2026-09-23',{splitIds:[2,3]})]};
 const next=rollOverWorkPlan(state,'2026-09-24');
 assert.deepEqual(next.memberOrders.yaniv,[3,2,1,4]);
 assert.deepEqual(next.memberOrders.daniel,[2,3,1,4]);
 for(const b of next.briefs){assert.equal(b.deadline,'2026-10-10T16:00');assert.equal(b.priorityDate,[1,2,3].includes(b.id)?'2026-09-24':state.briefs.find(x=>x.id===b.id).priorityDate);}
 assert.equal(rollOverWorkPlan(next,'2026-09-24'),next);
 const reordered=moveMemberBrief(next,'yaniv',1,3);
 assert.equal(rollOverWorkPlan(reordered,'2026-09-24'),reordered);
 const later=rollOverWorkPlan(reordered,'2026-09-25');
 assert.deepEqual(later.briefs.filter(b=>b.stage==='active'&&!b.splitIds).sort((a,b)=>compareMemberPriority(later,'yaniv',a,b)).map(b=>b.id),[1,3,2,4]);
 assert.deepEqual(state.memberOrders.yaniv,[1,3,2,4]);
});

test('priority scheduling and cross-group reordering preserve the deadline and stable id',()=>{
 const state=seed(),own=b=>b.stage==='active'&&!b.splitIds?.length&&briefTraffic(b)==='traffic',tomorrow=state.briefs.find(b=>own(b)&&priorityBucket(b)==='מחר'),today=state.briefs.find(b=>own(b)&&priorityBucket(b)==='היום');
 assert.equal(priorityBucket(tomorrow),'מחר');
 let updated=scheduleBrief(state,tomorrow.id,'היום');
 let moved=updated.briefs.find(b=>b.id===tomorrow.id);
 assert.equal(priorityBucket(moved),'היום');assert.equal(moved.deadline,tomorrow.deadline);
 updated=movePriorityBrief(state,tomorrow.id,today.id);
 moved=updated.briefs.find(b=>b.id===tomorrow.id);
 assert.equal(priorityBucket(moved),'היום');assert.equal(moved.deadline,tomorrow.deadline);
 const ordered=updated.briefs.filter(b=>b.stage==='active'&&priorityBucket(b)==='היום').sort((a,b)=>a.priority-b.priority);
 assert.equal(ordered.indexOf(moved)+1,ordered.findIndex(b=>b.id===today.id));
 updated=scheduleBrief(updated,tomorrow.id,'בהמשך');
 assert.equal(priorityBucket(updated.briefs.find(b=>b.id===tomorrow.id)),'בהמשך');
 assert.throws(()=>scheduleBrief(state,tomorrow.id,'היום','account'));
});

test('completion notifications are scoped per account and survive round changes',()=>{
 let state=seed();state=markCompletedSeen(state,'account');state=markCompletedSeen(state,'account2');
 assert.equal(unreadCompletedBriefs(state,'account').length,0);
 const brief=finishableBrief(state);
 state=finishBrief(state,brief.id,{...teamCompletionFields(brief,state.members),notes:'להמשך טיפול'},true);
 assert.deepEqual(unreadCompletedBriefs(state,'account').map(b=>b.id),[brief.id]);
 assert.equal(unreadCompletedBriefs(state,'account2').length,0);
 state=markCompletedSeen(state,'account','manager:account');
 assert.equal(unreadCompletedBriefs(state,'account').length,1);
 const reloaded=JSON.parse(JSON.stringify(markCompletedSeen(state,'account')));
 assert.equal(unreadCompletedBriefs(reloaded,'account').length,0);
 const previous=reloaded.briefs.find(b=>b.id===brief.id);
 const next={...nextRound(previous),stage:'completed',completion:{...previous.completion,round:previous.round+1,finishedAt:dateAt(1)}};
 const later={...reloaded,briefs:reloaded.briefs.map(b=>b.id===brief.id?next:b)};
 assert.equal(unreadCompletedBriefs(later,'account').length,1);
});

test('manual brief number retains leading zeroes through approval, revision and next round',()=>{
 let state=seed();const id=state.nextId;
 const draft={...newBrief(id),briefNumber:'001234',accountId:'account',client:'נובה מרקט',title:'בדיקת מספר בריף',task:'משימה',deliverables:'תוצר',roles:['ארט']};
 state=submitBrief(state,draft,'account');state=approveBrief(state,id,{'ארט':'yaniv'});state=confirmBriefPlacement(state,id,'traffic');
 let brief=state.briefs.find(b=>b.id===id);
 assert.equal(displayBriefNumber(brief),'001234');assert.equal(brief.id,id);
 state=saveBriefRevision(state,{...brief,briefNumber:'001235'},true,'account');
 assert.equal(displayBriefNumber(state.briefs.find(b=>b.id===id)),'001234');
 state=approveBriefRevision(state,id,{'ארט':'yaniv'});brief=state.briefs.find(b=>b.id===id);
 assert.equal(displayBriefNumber(brief),'001235');assert.equal(displayBriefNumber(nextRound(brief)),'001235');
 assert.equal(displayBriefNumber(newBrief(4321)),'4321');
});

test('combined brief children retain the account number with separate internal links',()=>{
 const state=seed(),id=state.nextId;
 const draft={...newBrief(id),briefNumber:'7788',accountId:'account',client:'נובה מרקט',title:'משולב',task:'משימה',deliverables:'תוצר',department:'combined',roles:['ארט','סטודיו']};
 const submitted=submitBrief(state,draft,'account'),parent=submitted.briefs.find(b=>b.id===id);
 assert.equal(parent.splitIds.length,2);
 for(const childId of parent.splitIds){const child=submitted.briefs.find(b=>b.id===childId);assert.equal(displayBriefNumber(child),'7788');assert.notEqual(child.id,parent.id);assert.equal(child.parentId,parent.id);}
});


test('first completion requires a summary, reopening offers edit without losing saved work',()=>{
 let state=seed();const id=yanivWorkingBrief(state).id;
 const brief=()=>state.briefs.find(b=>b.id===id);
 state=ensureDemoSummaries(cycleMemberWork(state,id,'yaniv'));
 assert.deepEqual(memberSummaryAction(brief(),'ארט'),{mode:'create',label:'סיכום ביצוע'});
 assert.equal(currentMemberSummaries(brief()).some(c=>c.memberId==='yaniv'),false);
 state=normalizeState(JSON.parse(JSON.stringify(state)));
 assert.equal(memberSummaryAction(brief(),'ארט').mode,'create');
 const fields={performed:'הכנתי סקיצה חדשה',sent:'נשלחה למאיה לבדיקה',links:'https://example.com/summary'};
 state=saveMemberCompletion(state,id,'yaniv','ארט',fields);
 assert.deepEqual(memberSummaryAction(brief(),'ארט'),{mode:'view',label:'צפיה בסיכום ביצוע'});
 const saved=structuredClone(brief().memberSummaries.find(c=>c.memberId==='yaniv'));
 assert.throws(()=>saveMemberCompletion(state,id,'daniel','ארט',fields));
 state=ensureDemoSummaries(cycleMemberWork(state,id,'yaniv'));
 state=ensureDemoSummaries(cycleMemberWork(state,id,'yaniv'));
 state=normalizeState(JSON.parse(JSON.stringify(state)));
 assert.deepEqual(memberSummaryAction(brief(),'ארט'),{mode:'edit',label:'אישור או עדכון הסיכום'});
 assert.deepEqual(brief().memberSummaries.find(c=>c.memberId==='yaniv'),{...saved,needsReview:true});
 // A reopened summary is kept but awaits the worker's confirmation before it counts for the team summary.
 assert.doesNotMatch(teamCompletionFields(brief(),state.members).performed,/הכנתי סקיצה חדשה/);
 state=saveMemberCompletion(state,id,'yaniv','ארט',{...fields,performed:'הסקיצה עודכנה'});
 assert.equal(memberSummaryAction(brief(),'ארט').mode,'view');
 assert.equal(currentMemberSummaries(brief()).find(c=>c.memberId==='yaniv').performed,'הסקיצה עודכנה');
 assert.match(teamCompletionFields(brief(),state.members).performed,/הסקיצה עודכנה/);
});

test('legacy accidental placeholders are removed but preloaded and authored summaries are preserved',()=>{
 let state=seed();const demo=yanivSummarizedBrief(state),working=yanivWorkingBrief(state).id;
 const demoSummary=structuredClone(demo.memberSummaries.find(c=>c.memberId==='yaniv'));
 state=ensureDemoSummaries(cycleMemberWork(cycleMemberWork(state,demo.id,'yaniv'),demo.id,'yaniv'));
 assert.deepEqual(state.briefs.find(b=>b.id===demo.id).memberSummaries.find(c=>c.memberId==='yaniv'),{...demoSummary,needsReview:true});
 state=cycleMemberWork(state,working,'yaniv');
 state={...state,briefs:state.briefs.map(b=>b.id===working?{...b,memberSummaries:[{...demoSummary,round:b.round,sent:'נוצר אוטומטית\nסיכום פיקטיבי לצורך ההדגמה.'}]}:b)};
 state=ensureDemoSummaries(state);
 assert.equal(memberSummaryAction(state.briefs.find(b=>b.id===working),'ארט').mode,'create');
});

import {accountClients,clientTraffic,briefTraffic,trafficBriefs,transferTraffic,canHandleTraffic,saveBriefDraft,sendMessage,markTrafficSeen,unreadTrafficBriefs,returnBrief,returnBriefRevision,setBriefFrozen,reassignMember,updateCompletionNotes} from '../lib/briefly.ts';

test('account client permissions route new briefs and drafts without manual Traffic selection',()=>{
 let state=seed();
 assert.ok(!accountClients('account').includes('בזק'));
 assert.ok(accountClients('account2').includes('בזק'));
 assert.notDeepEqual(accountClients('account'),accountClients('account2'));
 const draft={...newBrief(state.nextId),accountId:'account2',client:'בזק',title:'קמפיין נוסף',task:'עיצוב מודעה',deliverables:'מודעה',roles:['ארט'],trafficId:'traffic',trafficOverride:true};
 assert.throws(()=>submitBrief(state,{...draft,accountId:'account'},'account'),/רשימת הלקוחות/);
 assert.throws(()=>submitBrief(state,{...draft,client:'טקסט חופשי'},'account2'),/רשימת הלקוחות/);
 state=saveBriefDraft(state,draft,'account2');
 assert.equal(briefTraffic(state.briefs.find(b=>b.id===draft.id)),'traffic2');
 state=submitBrief(state,{...state.briefs.find(b=>b.id===draft.id),trafficId:'traffic',trafficOverride:true},'account2');
 const b=state.briefs.find(b=>b.id===draft.id);
 assert.equal(b.trafficOverride,false);assert.equal(briefTraffic(b),clientTraffic(b.client));
 assert.ok(!trafficBriefs(state,'traffic').some(x=>x.id===b.id));
 assert.ok(trafficBriefs(state,'traffic2').some(x=>x.id===b.id));
 state=sendMessage(state,b.id,'account2','traffic','נא לבדוק');
 assert.equal(state.briefs.find(x=>x.id===b.id).messages.at(-1).recipient,'traffic2');
 const all=trafficBriefs(state,'all'),one=trafficBriefs(state,'traffic'),two=trafficBriefs(state,'traffic2');
 assert.equal(one.length+two.length,all.length);
 assert.ok(one.length&&two.length);assert.ok(one.every(b=>!two.some(x=>x.id===b.id)));
 // A new combined brief routes both work briefs to the same client owner.
 const combined={...draft,id:state.nextId,department:'combined',roles:['ארט','סטודיו']};
 state=submitBrief(state,combined,'account2');
 for(const b of state.briefs.filter(b=>b.id===combined.id||b.parentId===combined.id))assert.equal(briefTraffic(b),'traffic2');
});

test('manager transfer is per brief, retains work and history, reroutes inbox and survives future rounds',()=>{
 let state=seed();const original=yanivWorkingBrief(state),id=original.id;
 const untouched=state.briefs.find(b=>b.stage==='active'&&b.id!==id&&briefTraffic(b)==='traffic').id;
 state=sendMessage(state,id,'art','traffic','בדיקה לפני המשך העבודה');
 state.briefs.find(b=>b.id===id).approvers=['טראפיק'];
 state.briefs.find(b=>b.id===id).approverAssignments={'טראפיק':'traffic'};
 const before=structuredClone(state.briefs.find(b=>b.id===id));
 for(const actor of ['account','account2','manager','traffic','traffic2','art'])assert.throws(()=>transferTraffic(state,id,'traffic2',actor),/רק מנהלת הטראפיק|אין הרשאה/);
 state=transferTraffic(state,id,'traffic2','trafficManager');
 let moved=state.briefs.find(b=>b.id===id);
 for(const key of ['accountId','client','title','stage','work','roleWork','roles','assignees','deadline','priorityDate','priority','round','memberSummaries','frozen'])assert.deepEqual(moved[key],before[key]);
 assert.deepEqual(moved.history.slice(0,-1),before.history);
 assert.equal(moved.messages.find(m=>m.id===before.messages.at(-1).id).recipient,'traffic2');
 assert.equal(moved.messages.at(-1).author,'trafficManager');assert.equal(moved.messages.at(-1).recipient,'all');assert.equal(moved.messages.at(-1).system,true);
 assert.equal(moved.approverAssignments['טראפיק'],'traffic2');
 assert.equal(briefTraffic(state.briefs.find(b=>b.id===untouched)),'traffic');
 // After a manager transfer, the previous Traffic owner can no longer act on the brief.
 assert.equal(canHandleTraffic(moved,'traffic'),false);assert.equal(canHandleTraffic(moved,'traffic2'),true);assert.equal(canHandleTraffic(moved,'trafficManager'),true);
 state=normalizeState(JSON.parse(JSON.stringify(state)));moved=state.briefs.find(b=>b.id===id);
 assert.equal(briefTraffic(moved),'traffic2');
 const next={...nextRound(moved,'account'),task:'תיקון נוסף',deliverables:'מודעה מעודכנת'};
 state=submitBrief(state,next,'account');assert.equal(briefTraffic(state.briefs.find(b=>b.id===id)),'traffic2');
 // Future briefs still use the client default, rather than copying the override.
 const fresh={...newBrief(state.nextId),accountId:'account',client:moved.client,title:'בריף חדש',task:'משימה',deliverables:'תוצר'};
 state=submitBrief(state,fresh,'account');assert.equal(briefTraffic(state.briefs.find(b=>b.id===fresh.id)),'traffic');
});

test('both Traffic owners and manager can operate their queues with attributed actions and separate unread state',()=>{
 let state=seed();const draft={...newBrief(state.nextId),accountId:'account2',client:'בזק',title:'בדיקת מסלול',task:'משימה',deliverables:'תוצר',roles:['ארט']},id=draft.id;
 state=submitBrief(state,draft,'account2');
 assert.ok(unreadTrafficBriefs(state,'traffic2','traffic2').some(b=>b.id===id));
 state=markTrafficSeen(state,'all','trafficManager');
 assert.ok(unreadTrafficBriefs(state,'traffic2','traffic2').some(b=>b.id===id));
 state=markTrafficSeen(state,'traffic','traffic');
 assert.ok(unreadTrafficBriefs(state,'traffic2','traffic2').some(b=>b.id===id));
 state=markTrafficSeen(state,'traffic2','traffic2');assert.equal(unreadTrafficBriefs(state,'traffic2','traffic2').length,0);
 // A Traffic user acts only on her own clients' briefs; the manager may act on both queues.
 assert.throws(()=>approveBrief(state,id,{'ארט':'yaniv'},'traffic'),/טראפיקית אחרת/);
 state=returnBrief(state,id,'נדרש פירוט','traffic2');assert.equal(state.briefs.find(b=>b.id===id).messages.at(-1).author,'traffic2');
 state=submitBrief(state,state.briefs.find(b=>b.id===id),'account2');
 state=approveBrief(state,id,{'ארט':'yaniv'},'trafficManager');
 assert.match(state.briefs.find(b=>b.id===id).history.at(-1).text,/מיכל רז/);
 state=confirmBriefPlacement(state,id,'trafficManager');
 state=scheduleBrief(state,id,'היום','traffic2');
 state=reassignMember(state,id,'ארט','dana','traffic2');
 assert.equal(state.briefs.find(b=>b.id===id).messages.at(-1).author,'traffic2');
 state=reassignMember(state,id,'ארט','yaniv','trafficManager');
 state=setBriefFrozen(state,id,true,'ממתינים לחומרים','traffic2');
 assert.equal(state.briefs.find(b=>b.id===id).messages.at(-1).author,'traffic2');
 state=setBriefFrozen(state,id,false,'','trafficManager');
 state=saveBriefRevision(state,{...state.briefs.find(b=>b.id===id),task:'משימה מעודכנת'},true,'account2');
 state=returnBriefRevision(state,id,'עוד פרט','traffic2');assert.equal(state.briefs.find(b=>b.id===id).messages.at(-1).author,'traffic2');
 state=saveBriefRevision(state,{...state.briefs.find(b=>b.id===id),task:'משימה מעודכנת שנית'},true,'account2');
 state=approveBriefRevision(state,id,{'ארט':'yaniv'},'trafficManager');
 if(pendingBriefAssignment(state.briefs.find(b=>b.id===id),'yaniv'))state=acknowledgeBriefAssignment(state,id,memberUser('yaniv'));
 state=cycleMemberWork(state,id,'yaniv');state=cycleMemberWork(state,id,'yaniv');
 state=saveMemberCompletion(state,id,'yaniv','ארט',{performed:'עוצב',sent:'לבדיקה',links:''});
 state=finishBrief(state,id,{notes:'בוצע'},true,'traffic2');
 assert.equal(state.briefs.find(b=>b.id===id).completion.authorId,'traffic2');
 state=updateCompletionNotes(state,id,'הערת מנהלת','trafficManager');
 state=transferTraffic(state,id,'traffic','trafficManager');
 assert.equal(state.briefs.find(b=>b.id===id).completion.authorId,'traffic2');
 assert.equal(state.briefs.find(b=>b.id===id).stage,'completed');
});

test('legacy ownership migration preserves authors, content and work while rerouting outstanding messages',()=>{
 const state=seed(),b=state.briefs.find(b=>b.id===4321);
 delete b.trafficId;delete state.trafficSeen;
 b.messages=[{id:'legacy',author:'traffic',recipient:'traffic',text:'תוכן שנשמר',resolved:false,time:dateAt()}];
 const previous=structuredClone(b),next=normalizeState(state),migrated=next.briefs.find(x=>x.id===b.id);
 assert.equal(briefTraffic(migrated),'traffic2');assert.equal(migrated.messages[0].recipient,'traffic2');assert.equal(migrated.messages[0].author,'traffic');
 for(const key of ['task','title','work','assignees','round','history','deadline','accountId'])assert.deepEqual(migrated[key],previous[key]);
 assert.deepEqual(normalizeState(next),next);
});

import {personalAttention,isRoundSummaryMessage,workerAlerts,returnInstructions,updateReturnInstructions,decideStudioReview} from '../lib/briefly.ts';

test('return instructions can be edited without changing the brief or its ongoing revision',()=>{
 let s=seed();const id=4822;
 s=returnBrief(s,id,'נדרש מחירון מאושר','traffic');
 const before=s.briefs.find(b=>b.id===id);
 const edited=updateReturnInstructions(s,id,'נדרש מחירון ומידות סופיות','trafficManager');
 const after=edited.briefs.find(b=>b.id===id);
 assert.equal(returnInstructions(after),'נדרש מחירון ומידות סופיות');
 for(const key of ['stage','work','task','frozen','assignees','roleWork','deadline'])assert.deepEqual(after[key],before[key]);
 assert.equal(after.messages.at(-1).author,'trafficManager');assert.equal(after.messages.at(-1).recipient,briefAccount(after));assert.equal(after.messages.at(-1).system,false);
 assert.ok(after.messages.find(m=>m.id===before.messages.at(-1).id).resolved);
 assert.equal(updateReturnInstructions(edited,id,after.feedback,'traffic'),edited);
 assert.throws(()=>updateReturnInstructions(s,id,' ','traffic'));
 assert.throws(()=>updateReturnInstructions(s,id,'שינוי','traffic2'),/טראפיקית אחרת/);
 const active=s.briefs.find(b=>b.id===4325);
 s=saveBriefRevision(s,{...active,task:'משימה מעודכנת'},true,'account');
 s=returnBriefRevision(s,active.id,'נדרשים תוצרים מעודכנים','traffic');
 const old=s.briefs.find(b=>b.id===active.id);
 const updated=updateReturnInstructions(s,active.id,'יש לצרף קובץ מקור','traffic').briefs.find(b=>b.id===active.id);
 assert.equal(updated.revision.feedback,'יש לצרף קובץ מקור');assert.equal(updated.stage,'active');
 assert.deepEqual(updated.revision.content,old.revision.content);
 assert.deepEqual(updated.assignees,old.assignees);assert.equal(updated.task,old.task);
});

test('worker assistant tracks only personal actionable work and clears completed actions',()=>{
 let s=seed();
 // Yaniv finishes his Art part without a summary; the copywriter on the same brief is not alerted.
 const missingId=yanivWorkingBrief(s).id;s=cycleMemberWork(s,missingId,'yaniv');
 const missing=s.briefs.find(b=>b.id===missingId);
 assert.ok(workerAlerts(s,'yaniv').some(a=>a.briefId===missing.id&&a.kind==='summary'));
 assert.ok(!workerAlerts(s,'daniel').some(a=>a.briefId===missing.id&&a.kind==='summary'));
 s=saveMemberCompletion(s,missing.id,'yaniv','ארט',{performed:'הכנתי את הכיוון למסירה',sent:'נשלח לבדיקה',links:''});
 assert.ok(!workerAlerts(normalizeState(s),'yaniv').some(a=>a.briefId===missing.id&&a.kind==='summary'));
 const review=s.briefs.find(b=>b.stage==='active'&&b.studioReview?.status==='pending'&&b.studioReview.reviewer==='yaniv');
 assert.ok(workerAlerts(s,'yaniv').some(a=>a.briefId===review.id&&a.kind==='approval'));
 s=decideStudioReview(s,review.id,'approved','מאושר','yaniv');
 assert.ok(!workerAlerts(s,'yaniv').some(a=>a.briefId===review.id&&a.kind==='approval'));
 const b={...newBrief(99999),stage:'active',assignees:{'ארט':'yaniv','קופירייטרים':'daniel'},roleWork:{'ארט':'waiting','קופירייטרים':'working'},deadline:'2026-09-24T12:00:00Z'};
 const narrow={...s,briefs:[b]},now=new Date('2026-09-23T13:00:00Z');
 assert.equal(workerAlerts(narrow,'yaniv',now)[0].kind,'deadline');
 assert.equal(workerAlerts(narrow,'daniel',now).length,0);
 assert.equal(workerAlerts({...narrow,briefs:[{...b,frozen:true}]},'yaniv',now).length,0);
 assert.equal(workerAlerts({...narrow,briefs:[{...b,deadline:'2026-09-27T12:00:00Z'}]},'yaniv',now).length,0);
});

test('eight presentation briefs preserve edits and seed round conversations only once',()=>{
 const s=seed(),extras=s.briefs.filter(b=>b.demoKey?.startsWith('presentation-rounds-'));
 assert.equal(extras.length,8);assert.equal(extras.filter(b=>b.stage==='completed').length,4);
 for(const account of ['account','account2'])assert.equal(extras.filter(b=>b.stage==='completed'&&b.accountId===account).length,2);
 assert.ok(extras.every(b=>[2,3].includes(b.round)&&b.completionHistory.length));
 assert.ok(extras.every(b=>b.messages.filter(m=>m.id.startsWith('round-chat-')).length>=7));
 assert.ok(extras.every(b=>b.messages.filter(m=>m.id.startsWith('round-chat-')).every(m=>m.resolved&&m.recipient==='all'&&m.round)));
 const changed=extras[0];changed.task='הנחיות שנשמרו';changed.messages.push({id:'authored-chat',author:'art',recipient:'traffic',text:'שאלה אמיתית',time:dateAt(),resolved:false});
 changed.messages.find(m=>m.id.startsWith('round-chat-')).text='תכתובת שנשמרה';
 const next=normalizeState(JSON.parse(JSON.stringify(s))),again=normalizeState(next);
 assert.equal(next.briefs.length,s.briefs.length);
 const json=value=>JSON.parse(JSON.stringify(value));// Compare saved (serialized) content.
 assert.deepEqual(json(again.briefs.find(b=>b.id===changed.id).messages),json(changed.messages.map(m=>m.id==='authored-chat'?{...m,round:changed.round}:m)));
 assert.equal(again.briefs.find(b=>b.id===changed.id).task,changed.task);
 for(const viewer of ['traffic','traffic2','trafficManager','account','account2','manager','art','copy'])assert.ok(personalAttention(s.briefs,viewer).length,viewer);
});

test('personal inboxes exclude summaries, broadcasts, self messages and other recipients for all personas',()=>{
 const viewers=['traffic','traffic2','trafficManager','account','account2','manager','art','copy'];
 const base={author:'account',time:dateAt(),resolved:false};
 const messages=viewers.map((recipient,i)=>({...base,id:'personal-'+i,author:recipient==='account'?'traffic':'account',recipient,text:'בקשה להתייחסות אישית'}));
 messages.push({...base,id:'summary',recipient:'traffic',text:'סיכום סבב 3\nהצוותים שעבדו: ארט\nמה בוצע: התאמות'});
 messages.push({...base,id:'all',recipient:'all',text:'הודעה לצאט הבריף'});
 messages.push({...base,id:'self',author:'traffic',recipient:'traffic',text:'הודעה של מאיה'});
 messages.push({...base,id:'resolved',recipient:'traffic',text:'כבר טופל',resolved:true});
 const briefs=[{...newBrief(1),messages}];
 for(const viewer of viewers)assert.deepEqual(personalAttention(briefs,viewer).map(x=>x.message.id),['personal-'+viewers.indexOf(viewer)]);
 assert.ok(isRoundSummaryMessage(messages.find(m=>m.id==='summary')));
 assert.ok(!isRoundSummaryMessage({...base,text:'נא לבדוק את סיכום סבב 3 שנמצא בבריף.'}));
 let s=seed(),b=finishableBrief(s);
 s=finishBrief(s,b.id,{...teamCompletionFields(b,s.members),notes:''},true);
 const final=s.briefs.find(x=>x.id===b.id);
 assert.equal(final.messages.at(-1).recipient,'all');assert.equal(final.messages.at(-1).system,true);assert.ok(!personalAttention([final],b.accountId).some(x=>x.message.id===final.messages.at(-1).id));
 assert.ok(!isRoundSummaryMessage(final.messages.at(-1)));assert.ok(final.completionHistory.length);
});


test('round approval time survives completion, new rounds and reload; messages remain in their own round',()=>{
 let state=seed();const id=state.nextId;
 const draft={...newBrief(id),client:'נובה מרקט',title:'בדיקת סבבים',task:'משימה',deliverables:'תוצר',roles:['ארט']};
 state=confirmBriefPlacement(approveBrief(submitBrief(state,draft,'account'),id,{'ארט':'yaniv'},'traffic'),id,'traffic');
 let b=state.briefs.find(b=>b.id===id),first=b.roundApprovals[0];
 assert.equal(first.round,1);assert.equal(first.actor,'traffic');assert.ok(Number.isFinite(Date.parse(first.approvedAt)));
 state=sendMessage(state,id,'art','traffic','שאלה בסבב הראשון');
 assert.equal(state.briefs.find(b=>b.id===id).messages.at(-1).round,1);
 b=state.briefs.find(b=>b.id===id);
 state=acknowledgeBriefAssignment(state,id,memberUser('yaniv'));
 state=cycleMemberWork(cycleMemberWork(state,id,'yaniv'),id,'yaniv');
 state=saveMemberCompletion(state,id,'yaniv','ארט',{performed:'בוצעה סקיצה',sent:'נשלחה לטראפיק',links:''});
 b=state.briefs.find(b=>b.id===id);
 state=finishBrief(state,id,{...teamCompletionFields(b,state.members),notes:'סיום סבב'},true,'traffic');
 b=state.briefs.find(b=>b.id===id);
 state=confirmBriefPlacement(approveBrief(submitBrief(state,nextRound(b,'account'),'account'),id,{'ארט':'yaniv'},'traffic'),id,'traffic');
 state=sendMessage(state,id,'art','traffic','שאלה בסבב השני');
 b=normalizeState(JSON.parse(JSON.stringify(state))).briefs.find(b=>b.id===id);
 assert.deepEqual(b.roundApprovals.map(a=>a.round),[1,2]);assert.deepEqual(b.roundApprovals[0],first);
 const rounds=chatRounds(b);assert.deepEqual(rounds.map(g=>g.round),[1,2]);
 assert.ok(rounds[0].messages.some(m=>m.text==='שאלה בסבב הראשון'));
 assert.ok(!rounds[1].messages.some(m=>m.text==='שאלה בסבב הראשון'));
 assert.ok(rounds[1].messages.some(m=>m.text==='שאלה בסבב השני'));
});

test('chat metadata distinguishes personal messages from automatic status updates and retains worker identity',()=>{
 const time='2026-05-10T12:35:00',base={id:'m',author:'art',recipient:'traffic',text:'מוכן לבדיקה',time,resolved:false,round:1};
 assert.deepEqual(messageHeading(base,[]),['מאת יניב אשואל','אל מאיה רוזן (טראפיק)','10.5','12:35']);
 const status={...base,kind:'member-status',memberName:'יניב אשואל',memberRole:'ארט',workStatus:'done',text:'סיימתי עבודה\nסיכום הביצוע טרם מולא.'};
 assert.deepEqual(messageHeading(status,[]),['הודעת מערכת','10.5','12:35']);
 assert.equal(messageBody(status),'יניב אשואל · ארט · סיום עבודה\nסיכום הביצוע טרם מולא.');
 assert.equal(messageBody(base),base.text);
});

test('reminder dismissal is private, survives reload and does not change work or messages',()=>{
 const state=seed(),b=state.briefs.find(b=>b.id===4325),alert={id:'summary:'+b.id+':ארט',kind:'summary',briefId:b.id,role:'ארט'};
 const key=workerAlertKey(b,alert),next=dismissAssistant(state,'art',key);
 assert.deepEqual(next.briefs,state.briefs);assert.equal(next.dismissedAssistant.copy,undefined);
 assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(next))).dismissedAssistant.art,[key]);
 assert.notEqual(workerAlertKey({...b,round:b.round+1},alert),key);
 assert.deepEqual(dismissAssistant(next,'art',key).dismissedAssistant.art,[key]);
});


test('round history includes full snapshots and preserves recipients and materials across later work',()=>{
 const c={round:1,team:'ארט · יניב אשואל',performed:'עוצבה מודעה',sent:'מצגת כיוון',links:'https://example.com/round-1.pdf',notes:'לבחון כותרת חלופית',finishedAt:'2026-09-20T10:00:00Z',recipientName:'רעות ברק'};
 const b={...newBrief(9800),accountId:'account2',round:2,completionHistory:[c],completion:{...c,round:2,recipientName:'נועה לוי',links:'https://example.com/round-2.pdf',notes:'אושר למסירה'},memberSummaries:[]};
 const rounds=roundCompletions(b);assert.equal(rounds.length,2);assert.deepEqual(rounds[0],c);assert.equal(rounds[1].links,'https://example.com/round-2.pdf');
 assert.equal(completionRecipient(b,rounds[0]),'רעות ברק');assert.equal(completionRecipient(b,rounds[1]),'נועה לוי');
 const next=nextRound(b,'account2');assert.deepEqual(roundCompletions(next),rounds);
 const older={...c};delete older.recipientName;
 assert.equal(completionRecipient({...b,history:[{time:'2026-09-21T10:00:00Z',text:'יעל כהן העבירה את הבריף מניהולה של רעות ברק לניהולה של נועה לוי. התיקייה וסטטוס העבודה נשמרו.'}]},older),'רעות ברק');
 assert.equal(roundCompletions({...b,completionHistory:[c,b.completion]}).length,2);
 assert.equal(roundCompletions({...b,completionHistory:undefined}).length,1);
});

import {saveOrgClient,saveOrgUser,saveOrgTeam,saveRolePermissions,visibleBrief,allowed,userRole,userMember,auditBriefChanges,conciseSummaryText} from '../lib/briefly.ts';
test('admin creates a team, overlapping account scopes and a routed client that survive reload',()=>{
 let s=seed();const person=(id,role,teamId)=>({id,name:id,email:id+'@example.test',role,teamId,active:true,overrides:{}});
 s=saveOrgUser(s,person('manager-new','accountManager',''),[]);
 s=saveOrgTeam(s,{id:'team-new',name:'צוות חדש',kind:'account',managerId:'manager-new'});
 s=saveOrgUser(s,person('account-new','account','team-new'),[]);
 s=saveOrgClient(s,{id:'client-new',name:'לקוח חדש',teamId:'team-new',accountIds:['account-new'],trafficId:'traffic2',active:true});
 s=saveOrgUser(s,person('account-overlap','account','team-new'),['client-new']);
 assert.deepEqual(s.organization.clients.find(c=>c.id==='client-new').accountIds,['account-new','account-overlap']);
 const draft={...newBrief(s.nextId),accountId:'account-new',client:'לקוח חדש',title:'בדיקת אדמין',roles:['ארט'],task:'משימה',deliverables:'תוצרים'};
 s=submitBrief(s,draft,'account-new');let b=s.briefs.find(b=>b.id===draft.id);
 assert.equal(briefTraffic(b),'traffic2');assert.ok(visibleBrief(s,'account-new',b));assert.ok(visibleBrief(s,'manager-new',b));assert.equal(visibleBrief(s,'manager',b),false);assert.equal(visibleBrief(s,'account-overlap',b),false);assert.ok(visibleBrief(s,'traffic',b));
 assert.throws(()=>submitBrief(s,{...draft,id:s.nextId,accountId:'account',client:'לקוח חדש'},'account'),/רשימת הלקוחות/);
 s=normalizeState(JSON.parse(JSON.stringify(s)));assert.ok(accountClients('account-new').includes('לקוח חדש'));assert.equal(userRole('manager-new'),'accountManager');assert.ok(s.audit.some(e=>e.entity==='client'&&e.entityId==='client-new'));
 const c=s.organization.clients.find(c=>c.id==='client-new');s=saveOrgClient(s,{...c,trafficId:'traffic'});
 s=submitBrief(s,{...b,task:'עודכן'},'account-new');assert.equal(briefTraffic(s.briefs.find(x=>x.id===b.id)),'traffic2');
 const fresh={...draft,id:s.nextId};s=submitBrief(s,fresh,'account-new');assert.equal(briefTraffic(s.briefs.find(x=>x.id===fresh.id)),'traffic');
});
test('role templates and individual exceptions govern transitions independently from Traffic routing',()=>{
 let s=seed();s=saveRolePermissions(s,'traffic',s.organization.rolePermissions.traffic.filter(p=>p!=='approve'));
 const pending=s.briefs.find(b=>b.stage==='pending'&&!b.splitIds?.length);assert.throws(()=>approveBrief(s,pending.id,{'ארט':'yaniv','קופירייטרים':'daniel'},'traffic'),/אין הרשאה/);
 assert.doesNotThrow(()=>returnBrief(s,pending.id,'נדרשים פרטים','traffic'));
 const maya=s.organization.users.find(u=>u.id==='traffic');s=saveOrgUser(s,{...maya,overrides:{approve:true}},[]);
 assert.ok(allowed(s,'traffic','approve'));assert.equal(allowed(s,'traffic2','approve'),false);
 const approved=approveBrief(s,pending.id,{'ארט':'yaniv','קופירייטרים':'daniel'},'traffic');assert.equal(approved.briefs.find(b=>b.id===pending.id).stage,'placement');
 const reut=s.organization.users.find(u=>u.id==='account'),clients=s.organization.clients.filter(c=>c.accountIds.includes(reut.id)).map(c=>c.id);
 s=saveOrgUser(s,{...reut,overrides:{submit:false}},clients);assert.throws(()=>submitBrief(s,{...newBrief(s.nextId),client:'נובה מרקט',accountId:'account'},'account'),/אין הרשאה/);
});
test('admin deactivation preserves completed history and migrates open work and default responsibility',()=>{
 let s=seed(),maya=s.organization.users.find(u=>u.id==='traffic');const closed=structuredClone(s.briefs.filter(b=>['closed','completed'].includes(b.stage)));
 assert.throws(()=>saveOrgUser(s,{...maya,active:false},[]),/מחליפה/);
 s=saveOrgUser(s,{...maya,active:false},[],'traffic2',true);
 assert.equal(s.organization.users.find(u=>u.id==='traffic').active,false);assert.ok(s.organization.clients.every(c=>c.trafficId!=='traffic'));
 assert.ok(s.briefs.filter(b=>!['closed','completed'].includes(b.stage)).every(b=>briefTraffic(b)!=='traffic'));
 assert.deepEqual(s.briefs.filter(b=>['closed','completed'].includes(b.stage)),closed);assert.equal(allowed(s,'traffic','approve'),false);
 assert.ok(s.audit.at(-1).changes.some(c=>c.field==='העברת אחריות'));
 assert.ok(!JSON.stringify(s.audit).includes('password'));
});
test('new studio staff and manager scope work with real assignments, audit captures before and after',()=>{
 let s=seed();s=saveOrgUser(s,{id:'new-studio',name:'מעצבת חדשה',email:'studio-new@example.test',role:'studio',teamId:'studio-main',job:'סטודיו',active:true,overrides:{}},[]);
 const member=userMember('new-studio'),b=s.briefs.find(b=>b.stage==='active'&&b.roles.includes('סטודיו')&&!b.frozen&&!b.splitIds?.length);
 const owner=briefTraffic(b);const before=s;s=reassignMember(s,b.id,'סטודיו',member,owner);s=auditBriefChanges(before,s,owner);assert.ok(visibleBrief(s,'new-studio',s.briefs.find(x=>x.id===b.id)));
 s=acknowledgeBriefAssignment(s,b.id,'new-studio');
 s=cycleMemberWork(s,b.id,member);assert.equal(s.briefs.find(x=>x.id===b.id).roleWork['סטודיו'],'working');
 const manager=s.organization.users.find(u=>u.role==='studioManager');assert.ok(visibleBrief(s,manager.id,s.briefs.find(x=>x.id===b.id)));
 assert.doesNotThrow(()=>reassignMember(s,b.id,'סטודיו','itai',manager.id));assert.ok(s.audit.some(e=>e.entity==='brief'&&e.changes.some(c=>c.field==='צוות'&&c.before!==c.after)));
 const memberRecord=s.members.find(x=>x.id===member);s=saveOrgUser(s,{...s.organization.users.find(u=>u.id==='new-studio'),name:'שם מעודכן'},[]);s=normalizeState(JSON.parse(JSON.stringify(s)));assert.equal(s.members.find(x=>x.id===member).name,'שם מעודכן');
});
test('compact round summaries remove only duplicate demo scaffolding and preserve actual work and links',()=>{
 const b={...newBrief(1),client:'לקוח',title:'בריף',roleTasks:{'ארט':'משימה מקורית'}};
 const value='לקוח · בריף · סבב 3\nבוצעו שתי סקיצות.\nבהתאם למשימה: משימה מקורית\nסיכום פיקטיבי לצורך ההדגמה.\nhttps://example.test/work.pdf';
 assert.equal(conciseSummaryText(value,b),'בוצעו שתי סקיצות.\nhttps://example.test/work.pdf');
 assert.equal(conciseSummaryText('בהתאם למשימה: הערה חדשה שאינה כפולה',b),'בהתאם למשימה: הערה חדשה שאינה כפולה');
});

test('deactivating an account transfers completed briefs awaiting follow-up and preserves delivery snapshots',()=>{
 let s=seed();const old=s.organization.users.find(u=>u.id==='account'),completed=s.briefs.find(b=>b.accountId==='account'&&b.stage==='completed');
 const recipient=completionRecipient(completed,completed.completion);
 s=saveOrgUser(s,{...old,active:false},[],'account2');
 const moved=s.briefs.find(b=>b.id===completed.id);assert.equal(moved.accountId,'account2');assert.equal(moved.stage,'completed');assert.equal(completionRecipient(moved,moved.completion),recipient);assert.ok(visibleBrief(s,'account2',moved));
 assert.equal(visibleBrief(s,'account',moved),false);
});

import {resolveMessageFor,refreshDemoDeadlines,isSystemMessage,briefMessageRecipients} from '../lib/briefly.ts';
test('everyone creates independent inbox requests, replies handle only their recipient, chat-only and systems never alert',()=>{
 let s=seed();const author='art',b=s.briefs.find(b=>b.stage==='active'&&!b.splitIds?.length&&!b.frozen&&Object.values(b.assignees).includes('yaniv')&&briefMessageRecipients(s,b,author).length>=3);
 s=sendMessage(s,b.id,author,'everyone','אפשר לבדוק את הכיוון?');let sent=s.briefs.find(x=>x.id===b.id).messages.at(-1);
 assert.deepEqual(sent.recipients,briefMessageRecipients(s,b,author));assert.ok(sent.recipients.length>=3);assert.ok(!sent.recipients.includes(author));
 for(const target of sent.recipients)assert.ok(personalAttention(s.briefs,target).some(x=>x.message.id===sent.id));
 assert.ok(!personalAttention(s.briefs,author).some(x=>x.message.id===sent.id));
 const [first,second]=sent.recipients;
 s=sendMessage(s,b.id,first,author,'בדקתי, אפשר להתקדם.',sent.id);
 assert.ok(!personalAttention(s.briefs,first).some(x=>x.message.id===sent.id));assert.ok(personalAttention(s.briefs,second).some(x=>x.message.id===sent.id));
 const before=sent;sent=s.briefs.find(x=>x.id===b.id).messages.find(x=>x.id===sent.id);assert.equal(sent.resolved,false);assert.equal(resolveMessageFor(sent,'unrelated'),sent);
 for(const target of sent.recipients)sent=resolveMessageFor(sent,target);assert.equal(sent.resolved,true);
 s=sendMessage(s,b.id,author,'all','הערה לצ׳אט בלבד');const chat=s.briefs.find(x=>x.id===b.id).messages.at(-1);
 for(const target of before.recipients)assert.ok(!personalAttention(s.briefs,target).some(x=>x.message.id===chat.id));
 const legacy={...chat,id:'legacy-system',recipient:first,kind:'work-notice',text:'סבב 2 הסתיים. אנא עדכני אם אפשר לסגור או שנדרש סבב נוסף.'};
 s={...s,briefs:s.briefs.map(x=>x.id===b.id?{...x,messages:[...x.messages,legacy]}:x)};s=normalizeState(s);
 const migrated=s.briefs.find(x=>x.id===b.id).messages.find(x=>x.id===legacy.id);assert.ok(isSystemMessage(migrated));assert.ok(!migrated.text.includes('אנא'));assert.equal(migrated.recipient,'all');
 for(const target of before.recipients)assert.ok(!personalAttention(s.briefs,target).some(x=>x.message.id===migrated.id));
 assert.deepEqual(normalizeState(s).briefs.find(x=>x.id===b.id).messages,s.briefs.find(x=>x.id===b.id).messages);
});
test('presentation deadline refresh removes overdue dates once, preserves schedule offsets and later manual edits',()=>{
 const s=seed();s.deadlineRefresh='old';s.demoScheduleSnapshot=undefined;s.briefs=[
  {...newBrief(4330),stage:'active',deadline:'2026-09-20T14:00',priorityDate:'2026-09-20'},
  {...newBrief(4325),stage:'active',deadline:'2026-09-21T16:00',priorityDate:'2026-09-22'},
  {...newBrief(99999),stage:'active',deadline:'2026-09-21T18:00',priorityDate:'2026-09-22'}
 ];
 const next=refreshDemoDeadlines(s,'2026-09-24');assert.deepEqual(next.briefs.map(b=>b.deadline),['2026-09-24T14:00','2026-09-25T16:00','2026-09-21T18:00']);assert.equal(next.briefs[0].priorityDate,'2026-09-24');
 assert.equal(refreshDemoDeadlines(next,'2026-09-24'),next);
 const tomorrow=refreshDemoDeadlines(next,'2026-09-25');assert.equal(tomorrow.briefs[0].deadline,'2026-09-25T14:00');assert.equal(tomorrow.briefs[1].deadline,'2026-09-26T16:00');assert.equal(tomorrow.briefs[1].priorityDate,'2026-09-27');
 const manuallyEdited={...tomorrow,briefs:tomorrow.briefs.map(b=>b.id===4330?{...b,deadline:'2026-10-03T10:00',priorityDate:'2026-10-04'}:b)};
 const following=refreshDemoDeadlines(manuallyEdited,'2026-09-26');assert.equal(following.briefs[0].deadline,'2026-10-03T10:00');assert.equal(following.briefs[0].priorityDate,'2026-10-04');assert.equal(following.briefs[1].deadline,'2026-09-27T16:00');
 const later=refreshDemoDeadlines(following,'2026-09-27');assert.equal(later.briefs[0].deadline,'2026-10-03T10:00');
 const fresh=seed();assert.ok(fresh.briefs.filter(b=>!['closed','completed'].includes(b.stage)).every(b=>b.deadline.slice(0,10)>=dateAt().slice(0,10)));
});
