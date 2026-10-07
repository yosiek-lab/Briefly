import test from 'node:test';
import assert from 'node:assert/strict';
import {
 seed,newBrief,submitBrief,approveBrief,confirmBriefPlacement,returnBrief,
 acknowledgeBriefAssignment,pendingBriefAssignment,setMemberWorkStatus,saveMemberCompletion,
 finishBrief,closeBrief,saveBriefRevision,approveBriefRevision,revisionDraft,
 personalAttention,briefTraffic,briefAccount,normalizeState,sendMessage,
 setBriefFrozen,transferTraffic,transferAccount,memberUser,chatRounds
} from '../lib/briefly.ts';
import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';

const get=(state,id)=>state.briefs.find(brief=>brief.id===id);
const personal=(state,viewer,id)=>personalAttention(state.briefs,viewer).filter(row=>row.brief.id===id);
const info=(state,id,viewer)=>get(state,id).messages.filter(message=>relevantAssistantNotice(get(state,id),message,viewer,new Date(Date.parse(message.time)+1000)));

test('demo traffic inbox holds a handful of open messages for the demo',()=>{
 const state=seed();
 // The demo balance keeps one fixture per Traffic owner, then adds a few open messages to handle (approved by Yosi).
 assert.equal(personalAttention(state.briefs,'traffic').length,6);
 assert.equal(personalAttention(state.briefs,'traffic2').length,5);
});

test('new brief: account → own traffic → placement → worker → receipt → summary → account → closure',()=>{
 let state=seed();const id=state.nextId;
 const draft={...newBrief(id),client:'בזק',accountId:'account2',department:'studio',roles:['סטודיו'],roleTasks:{'סטודיו':'הכנת קבצים'},title:'בדיקת מסלול הודעות',task:'הכנת גרסה לדוגמה',deliverables:'קובץ PDF'};
 state=submitBrief(state,draft,'account2');let brief=get(state,id);
 const approval=brief.messages.findLast(message=>message.noticeContext?.type==='brief-approval');
 assert.equal(brief.stage,'pending');assert.equal(briefTraffic(brief),'traffic2');
 assert.equal(approval?.recipient,'traffic2');assert.ok(info(state,id,'traffic2').some(message=>message.id===approval.id));
 assert.equal(personal(state,'traffic',id).some(row=>row.message.id===approval.id),false);
 state=submitBrief(state,{...get(state,id),task:'הכנת גרסה מעודכנת לדוגמה'},'account2');
 assert.equal(info(state,id,'traffic2').filter(message=>message.noticeContext?.type==='brief-approval').length,1,'a repeated submission replaces its prior request');
 state=normalizeState(JSON.parse(JSON.stringify(state)));
 assert.ok(info(state,id,'traffic2').some(message=>message.noticeContext?.type==='brief-approval'),'the request survives reload');
 state=approveBrief(state,id,{'סטודיו':'itai'},'traffic2');assert.equal(get(state,id).stage,'placement');
 assert.equal(personal(state,'traffic2',id).some(row=>row.message.id===approval.id),false);
 state=confirmBriefPlacement(state,id,'traffic2');brief=get(state,id);assert.equal(brief.stage,'active');
 assert.ok(pendingBriefAssignment(brief,'itai'));
 assert.equal(personal(state,'member-itai',id).some(row=>row.message.kind==='brief-assignment'),false,'assignment is not duplicated in the attention inbox');
 assert.equal(personal(state,'member-studio-second',id).some(row=>row.message.kind==='brief-assignment'),false);
 assert.equal(chatRounds(brief).flatMap(group=>group.messages).filter(message=>message.text.includes('אישרה את הבריף והעבירה אותו לטיפול הצוותים')).length,1,'the group chat records one handoff');
 assert.equal(chatRounds(brief).flatMap(group=>group.messages).some(message=>message.kind==='brief-assignment'||message.text.startsWith('קיבלת בריף חדש')),false,'personal assignment notices stay out of group chat');
 assert.ok(info(state,id,'member-itai').some(message=>message.text==='קיבלת בריף חדש מדנה הטרפיק, יש לאשר את קבלת הבריף לפני תחילת העבודה.'));
 assert.throws(()=>setMemberWorkStatus(state,id,'itai','working'),/קבלת הבריף/);
 state=acknowledgeBriefAssignment(state,id,'member-itai');assert.equal(pendingBriefAssignment(get(state,id),'itai'),undefined);
 assert.equal(info(state,id,'member-itai').some(message=>message.text.startsWith('קיבלת בריף חדש')),false,'assistant action clears after acknowledgement');
 assert.ok(info(state,id,'traffic2').some(message=>message.text.includes('אישר את קבלת הבריף')));
 state=setMemberWorkStatus(state,id,'itai','working');state=setMemberWorkStatus(state,id,'itai','done');
 state=saveMemberCompletion(state,id,'itai','סטודיו',{performed:'הוכנה גרסה',sent:'קובץ PDF',links:''});
 assert.ok(info(state,id,'traffic2').some(message=>message.text.includes('סיכומי הביצוע')));
 state=finishBrief(state,id,{performed:'',sent:'',links:'',notes:'הושלם'},true,'traffic2');
 assert.equal(get(state,id).stage,'completed');assert.ok(info(state,id,'account2').some(message=>message.text.includes('הועבר לניהול הלקוח')));
 state=closeBrief(state,id,'account2');assert.equal(get(state,id).stage,'closed');
 assert.ok(info(state,id,'traffic2').length>0,'informational history remains available after closure');
 assert.ok(get(state,id).messages.some(message=>message.text.includes('ניהול הלקוח סגר')),'closure remains in the brief history');
});

test('returned brief: personal correction request goes to its account and a resubmission creates a fresh traffic request',()=>{
 let state=seed();const original=state.briefs.find(brief=>brief.stage==='pending'&&!brief.splitIds?.length);
 const traffic=briefTraffic(original),account=briefAccount(original);
 state=returnBrief(state,original.id,'חסר קובץ מקור',traffic);
 assert.equal(get(state,original.id).stage,'returned');
 assert.ok(info(state,original.id,account).some(message=>message.kind==='brief-return'));
 const previous=get(state,original.id).messages.filter(message=>message.noticeContext?.type==='brief-approval'&&!message.resolved);
 assert.equal(previous.length,0);
 state=submitBrief(state,{...get(state,original.id),task:original.task+' צורף קובץ מקור'},account);
 assert.equal(get(state,original.id).stage,'pending');
 assert.ok(info(state,original.id,traffic).some(message=>message.noticeContext?.type==='brief-approval'));
 assert.equal(info(state,original.id,account).some(message=>message.kind==='brief-return'),false);
});

test('active revision: chat entry and assistant reminder remain, while the attention inbox stays clear',()=>{
 let state=seed(),brief=get(state,4330),traffic=briefTraffic(brief),account=briefAccount(brief);
 state=saveBriefRevision(state,{...brief,task:brief.task+' שינוי לדוגמה'},true,account);
 brief=get(state,brief.id);
 assert.ok(brief.messages.some(message=>message.system&&message.text.includes('נשלח עדכון')));
 assert.equal(personal(state,traffic,brief.id).some(row=>row.message.text.includes('עדכנה את הבריף')),false);
 assert.ok(info(state,brief.id,traffic).some(message=>message.noticeContext?.type==='revision'));
 state=setBriefFrozen(state,brief.id,true,'החלטת לקוח',traffic);
 assert.throws(()=>approveBriefRevision(state,brief.id,brief.assignees,traffic),/הקפאה/);
 state=setBriefFrozen(state,brief.id,false,'',traffic);
 state=approveBriefRevision(state,brief.id,brief.assignees,traffic);brief=get(state,brief.id);
 assert.equal(brief.revision,undefined);
 assert.equal(info(state,brief.id,traffic).some(message=>message.noticeContext?.type==='revision'),false);
});

test('freeze in waiting and completed stages pauses transitions and keeps individual notices until the state changes',()=>{
 let state=seed();const pending=state.briefs.find(brief=>brief.stage==='pending'&&!brief.splitIds?.length),traffic=briefTraffic(pending),account=briefAccount(pending);
 state=setBriefFrozen(state,pending.id,true,'ממתינים ללקוח',traffic);
 assert.equal(get(state,pending.id).stage,'pending');assert.ok(info(state,pending.id,account).some(message=>message.noticeContext?.type==='freeze'));
 assert.throws(()=>approveBrief(state,pending.id,pending.assignees,traffic),/הקפאה|יש לבחור/);
 state=setBriefFrozen(state,pending.id,false,'',traffic);assert.equal(get(state,pending.id).stage,'pending');
 const completed=state.briefs.find(brief=>brief.stage==='completed'&&!brief.splitIds?.length);
 state=setBriefFrozen(state,completed.id,true,'להמתין להחלטה',briefTraffic(completed));
 assert.throws(()=>closeBrief(state,completed.id,briefAccount(completed)),/הקפאה/);
 state=normalizeState(JSON.parse(JSON.stringify(state)));
 assert.equal(get(state,completed.id).frozen,true);
});

test('individual chat and ownership transfers keep outstanding messages with the responsible person',()=>{
 let state=seed(),brief=get(state,4330),oldTraffic=briefTraffic(brief),account=briefAccount(brief);
 state=sendMessage(state,brief.id,account,oldTraffic,'צריך החלטה על צבע הכותרת');
 const request=get(state,brief.id).messages.at(-1);
 assert.ok(personal(state,oldTraffic,brief.id).some(row=>row.message.id===request.id));
 state=transferTraffic(state,brief.id,oldTraffic==='traffic'?'traffic2':'traffic','trafficManager');
 const newTraffic=briefTraffic(get(state,brief.id));
 assert.equal(personal(state,oldTraffic,brief.id).some(row=>row.message.id===request.id),false);
 assert.ok(personal(state,newTraffic,brief.id).some(row=>row.message.id===request.id));
 assert.ok(info(state,brief.id,newTraffic).some(message=>message.noticeContext?.type==='traffic'));
});
