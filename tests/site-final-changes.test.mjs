import test from 'node:test';
import assert from 'node:assert/strict';
import {newBrief,workerAlerts,organizationGroups,seed,decideStudioReview,resubmitStudioReview,setMemberWorkStatus,saveMemberCompletion,briefTraffic,saveBriefRevision,personalAttention,returnBriefRevision,setBriefFrozen,approveBrief,confirmBriefPlacement,closeBrief,normalizeState} from '../lib/briefly.ts';
import {relevantAssistantNotice} from '../lib/assistant-notice-rules.ts';

test('profile switcher puts creative after accounts and creative directors last',()=>{
 const groups=organizationGroups(seed().organization);
 assert.deepEqual(groups.map(group=>group.kind),['traffic','account','creative','studio']);
 assert.deepEqual(groups.find(group=>group.kind==='creative').groups.map(group=>group.id),['art','copy','creativeDirector']);
});

test('an unread approved update informs its assigned worker until acknowledged',()=>{
 const brief={...newBrief(100001),stage:'active',department:'studio',roles:['סטודיו'],assignees:{'סטודיו':'itai'},updated:true,updateSeen:[],approvedUpdate:{approvedAt:'2026-09-27T01:00:00Z',changes:[{label:'המשימה עכשיו',before:'ישן',after:'חדש'}]}};
 const state={briefs:[brief]};
 const alert=workerAlerts(state,'itai',new Date('2026-09-27T01:10:00Z')).find(item=>item.kind==='update');
 assert.equal(alert?.title,'הבריף עודכן');
 assert.match(alert.detail,/המשימה עכשיו/);
 assert.equal(workerAlerts({...state,briefs:[{...brief,updateSeen:['itai']}]},'itai',new Date('2026-09-27T01:10:00Z')).some(item=>item.kind==='update'),false);
});

test('correction notices remain relevant only while the review awaits corrections',()=>{
 const state=seed(),brief=state.briefs.find(b=>b.demoKey==='studio-art-review');
 assert.ok(brief?.studioReview?.status==='pending');
 const updated=decideStudioReview(state,brief.id,'changes','להחליף את הכותרת','yaniv');
 const result=updated.briefs.find(b=>b.id===brief.id),notice=result.messages.findLast(m=>m.kind==='info-notice'&&m.infoRecipients?.includes(briefTraffic(brief)));
 assert.match(notice.text,/נשלחו תיקונים.*יניב אשואל/);
 assert.equal(relevantAssistantNotice(result,notice,briefTraffic(result),new Date(Date.parse(notice.time)+1000)),true);
 assert.equal(relevantAssistantNotice({...result,studioReview:{...result.studioReview,status:'approved'}},notice,briefTraffic(result),new Date(Date.parse(notice.time)+1000)),false);
 const itaiNotice=result.messages.find(m=>m.noticeContext?.type==='studio-correction'&&m.recipient==='member-itai');
 assert.ok(itaiNotice,'Itai receives an individual request');
 assert.equal(relevantAssistantNotice(result,itaiNotice,'member-itai'),true);
 assert.equal(personalAttention(updated.briefs,'member-itai').some(row=>row.message.id===itaiNotice.id),false);
 assert.equal(personalAttention(updated.briefs,'member-studio-second').some(row=>row.message.id===itaiNotice.id),false);
 const reloaded=normalizeState(JSON.parse(JSON.stringify(updated))).briefs.find(b=>b.id===brief.id);
 assert.equal(relevantAssistantNotice(reloaded,reloaded.messages.find(m=>m.id===itaiNotice.id),'member-itai'),true,'the individual notice persists after reload');
 assert.throws(()=>resubmitStudioReview(updated,brief.id,briefTraffic(brief)),/סיכומי הביצוע/);
 const working=setMemberWorkStatus(updated,brief.id,'itai','working');
 assert.equal(personalAttention(working.briefs,'member-itai').some(row=>row.message.id===itaiNotice.id),false,'starting corrections acknowledges the request');
 const done=setMemberWorkStatus(working,brief.id,'itai','done');
 const summarized=saveMemberCompletion(done,brief.id,'itai','סטודיו',{performed:'עודכנה הכותרת',sent:'קובץ מתוקן',links:''});
 const resubmitted=resubmitStudioReview(summarized,brief.id,briefTraffic(brief));
 assert.ok(personalAttention(resubmitted.briefs,'art').some(row=>row.brief.id===brief.id&&row.message.text.includes('בדיקה חוזרת')),'Yaniv receives the resubmission');
});

test('submitting an active-brief revision appears in the traffic assistant but not the attention inbox',()=>{
 const state=seed(),brief=state.briefs.find(b=>b.id===4330);
 const submitted=saveBriefRevision(state,{...brief,task:brief.task+' נוספה התאמה לפורמט חדש.'},true,'account');
 const revised=submitted.briefs.find(b=>b.id===brief.id);
 const notice=revised.messages.findLast(m=>m.kind==='info-notice'&&m.noticeContext?.type==='revision');
 assert.equal(notice?.infoRecipients.includes(briefTraffic(brief)),true);
 assert.match(notice.text,/ממתין לאישורך/);
 assert.equal(relevantAssistantNotice(revised,notice,briefTraffic(brief)),true);
 assert.equal(personalAttention(submitted.briefs,briefTraffic(brief)).some(item=>item.brief.id===brief.id&&item.message.text.includes('עדכנה את הבריף')),false);
 const returned=returnBriefRevision(submitted,brief.id,'יש לתקן',briefTraffic(brief));
 assert.equal(relevantAssistantNotice(returned.briefs.find(b=>b.id===brief.id),notice,briefTraffic(brief)),false);
 const draft=saveBriefRevision(state,{...brief,task:brief.task+' טיוטה'},false,'account');
 assert.equal(draft.briefs.find(b=>b.id===brief.id).messages.some(m=>m.noticeContext?.type==='revision'),false);
});

test('traffic can freeze and resume a brief in every stage without losing its place',()=>{
 const base=seed(),template=base.briefs.find(b=>b.id===4330),stages=['draft','pending','returned','placement','active','completed','closed'];
 for(const stage of stages){
  const id=990000+stages.indexOf(stage),brief={...template,id,stage,work:'waiting',frozen:false,freezeReason:'',splitIds:undefined,parentId:undefined};
  const state={...base,briefs:[...base.briefs,brief]};
  const frozen=setBriefFrozen(state,id,true,'בדיקת לקוח',briefTraffic(brief));
  const current=frozen.briefs.find(b=>b.id===id);
  assert.equal(current.stage,stage);
  assert.equal(current.frozen,true);
  assert.match(current.freezeReason,/בדיקת לקוח/);
  const info=current.messages.findLast(m=>m.kind==='info-notice'&&m.noticeContext?.type==='freeze');
  if(stage!=='draft'&&stage!=='closed')assert.equal(relevantAssistantNotice(current,info,current.accountId,new Date(Date.parse(info.time)+1000)),true);
  if(stage==='pending')assert.throws(()=>approveBrief(frozen,id,current.assignees,briefTraffic(brief)),/הקפאה/);
  if(stage==='placement')assert.throws(()=>confirmBriefPlacement(frozen,id,briefTraffic(brief)),/הקפאה/);
  if(stage==='completed')assert.throws(()=>closeBrief(frozen,id,current.accountId),/הקפאה/);
  const resumed=setBriefFrozen(frozen,id,false,'',briefTraffic(brief)).briefs.find(b=>b.id===id);
  assert.equal(resumed.frozen,false);
  assert.equal(resumed.stage,stage);
 }
});
