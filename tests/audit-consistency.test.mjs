import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,normalizeState,memberBriefs} from '../lib/briefly.ts';

test('demo brief identities, assignments and workload counts agree',()=>{
 const state=seed(),names=new Set();
 for(const brief of state.briefs){const key=brief.client+' / '+brief.title;assert.ok(!names.has(key),`duplicate demo brief: ${key}`);names.add(key);}
 const brief=state.briefs.find(b=>b.id===4825);
 assert.ok(brief);
 for(const message of brief.messages.filter(m=>m.id.startsWith('round-chat-')&&/[24]$/.test(m.id))){
  assert.notEqual(message.author,'art');assert.notEqual(message.author,'copy');
 }
 assert.equal(memberBriefs(state,'yaniv').length,state.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&Object.values(b.assignees).includes('yaniv')).length);
 for(const brief of state.briefs.filter(b=>b.demoKey?.startsWith('studio-portfolio-')||b.demoKey?.startsWith('creative-portfolio-'))){
  const reply=brief.messages.find(m=>m.id===brief.demoKey+'-reply'||m.id===brief.demoKey+'-delivery');
  if(reply)assert.ok(reply.text.includes(brief.title),`generic demo reply on ${brief.id}`);
 }
});

test('old generated chat attribution is repaired without changing authored messages',()=>{
 const state=seed(),brief=state.briefs.find(b=>b.id===4825);
 const old={...state,demoRoundChatSeeded:true,briefs:state.briefs.map(b=>b.id!==brief.id?b:{...b,messages:[...b.messages.map(m=>m.id==='round-chat-4825-2-2'?{...m,author:'art',text:'התחלתי לעבוד על הכיוון החזותי. אבדוק את היררכיית הכותרת ואת התאמת הצילום למסר.'}:m),{id:'user-written-4825',author:'art',recipient:'all',text:'הערה מקורית של העובד',time:new Date().toISOString(),round:3,resolved:false}]})};
 const repaired=normalizeState(old).briefs.find(b=>b.id===4825);
 assert.equal(repaired.messages.find(m=>m.id==='round-chat-4825-2-2').author,'traffic');
 assert.equal(repaired.messages.find(m=>m.id==='user-written-4825').text,'הערה מקורית של העובד');
});
