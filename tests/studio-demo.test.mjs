import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,normalizeState,managedStudioMembers,visibleBrief,personalAttention,dateAt} from '../lib/briefly.ts';

const isExample=b=>b.demoKey?.startsWith('studio-portfolio-');
const manager='member-studio-manager-demo';

test('empty studio dashboards receive routed, role-matched work and personal messages',()=>{
 const s=seed(),examples=s.briefs.filter(isExample);
 assert.equal(examples.length,18);
 for(const m of managedStudioMembers(s,manager)){
  assert.ok(s.briefs.some(b=>b.stage==='active'&&Object.values(b.assignees).includes(m.id)),m.name);
 }
 for(const b of examples){
  const [role,id]=Object.entries(b.assignees)[0],person=s.organization.users.find(u=>u.memberId===id),client=s.organization.clients.find(c=>c.name===b.client);
  assert.equal(role,person.job);assert.equal(b.trafficId,client.trafficId);assert.ok(client.accountIds.includes(b.accountId));
  assert.ok(visibleBrief(s,person.id,b));assert.ok(visibleBrief(s,manager,b));
  assert.ok(!Object.values(b.assignees).includes('studio-manager-demo'));
  assert.ok(b.deadline.slice(0,10)>=dateAt().slice(0,10));
  assert.equal(b.roundApprovals.length,b.round);
  if(b.work==='done')assert.equal(b.memberSummaries[0].round,b.round);
  else assert.ok(personalAttention([b],person.id).some(row=>row.message.system===false));
  assert.ok(personalAttention([b],person.id).every(row=>!row.message.system));
 }
});

test('migration respects saved assignments and archived staff and never recreates transferred examples',()=>{
 const initial=seed();
 const existing=initial.briefs.find(b=>!isExample(b)&&b.stage==='active'&&b.department==='studio');
 const custom={...existing,roles:['טיפול תמונה'],assignees:{'טיפול תמונה':'michal'},roleTasks:{'טיפול תמונה':'משימה שמורה'},roleWork:{'טיפול תמונה':'waiting'},work:'waiting',title:'כותרת שנערכה בהדגמה'};
 const legacy={...initial,studioExamplesSeeded:undefined,briefs:initial.briefs.filter(b=>!isExample(b)).map(b=>b.id===custom.id?custom:b),organization:{...initial.organization,users:initial.organization.users.map(u=>u.memberId==='motion-second'?{...u,active:false}:u)}};
 let s=normalizeState(legacy);
 assert.equal(s.briefs.find(b=>b.id===custom.id).title,custom.title);
 assert.deepEqual(s.briefs.find(b=>b.id===custom.id).assignees,custom.assignees);
 assert.ok(!s.briefs.filter(isExample).some(b=>Object.values(b.assignees).some(id=>['michal','motion-second'].includes(id))));
 assert.deepEqual(normalizeState(s).briefs,s.briefs);
 // No automatic replenishment after the user moves or removes the new work.
 s={...s,briefs:s.briefs.filter(b=>!isExample(b))};
 assert.equal(normalizeState(s).briefs.filter(isExample).length,0);
});
