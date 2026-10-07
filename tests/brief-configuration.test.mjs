import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,newBrief,normalizeState,saveBriefDepartment,saveBriefFields,departmentGroups,departmentMembers,briefTypeOptions,customBriefFields,customFieldText,submitBrief,approveBrief,saveBriefRevision,revisionDraft,approveBriefRevision,briefContent,briefTraffic,confirmBriefPlacement} from '../lib/briefly.ts';

test('department and scoped fields survive reload and flow through approval and revisions',()=>{
 let s=seed();const member=s.members.find(m=>m.role==='ארט');
 s=saveBriefDepartment(s,{id:'dept-example',name:'מחלקת הפקה',memberIds:[member.id],enabled:true});
 s=saveBriefFields(s,[{id:'field-format',label:'פורמט הפקה',type:'select',options:['דיגיטל','דפוס'],required:true,enabled:true,departments:['dept-example']}]);
 s=normalizeState(JSON.parse(JSON.stringify(s)));
 assert.ok(briefTypeOptions().some(([id,name])=>id==='dept-example'&&name==='מחלקת הפקה'));
 assert.deepEqual(departmentMembers('dept-example'),[member.id]);
 assert.deepEqual(departmentGroups('dept-example')[0].roles,['ארט']);
 assert.equal(customBriefFields('studio').length,0);
 let draft={...newBrief(s.nextId),accountId:'account',client:'נובה מרקט',title:'בדיקת מחלקה',department:'dept-example',roles:['ארט'],task:'הפקה',deliverables:'קובץ',deadline:'2026-10-10T18:00'};
 assert.throws(()=>submitBrief(s,draft,'account'),/פורמט הפקה/);
 draft={...draft,customValues:{'field-format':'דפוס'}};
 s=submitBrief(s,draft,'account');
 const outsider=s.members.find(m=>m.role==='ארט'&&m.id!==member.id);
 assert.throws(()=>approveBrief(s,draft.id,{'ארט':outsider.id},'traffic'),/מחלקה/);
 s=approveBrief(s,draft.id,{'ארט':member.id},'traffic');
 // Approval selects the team; Traffic then confirms the placement before the brief becomes active.
 s=confirmBriefPlacement(s,draft.id,'traffic');
 let b=s.briefs.find(b=>b.id===draft.id);
 assert.equal(b.customValues['field-format'],'דפוס');
 assert.equal(customFieldText(b.customValues),'פורמט הפקה: דפוס');
 assert.throws(()=>saveBriefDepartment(s,{id:'dept-example',name:'מחלקת הפקה',memberIds:[outsider.id],enabled:true}),/בריף פתוח/);
 s=saveBriefRevision(s,{...revisionDraft(b),customValues:{'field-format':'דיגיטל'}},true,'account');
 assert.equal(s.briefs.find(b=>b.id===draft.id).customValues['field-format'],'דפוס');
 s=approveBriefRevision(s,b.id,{'ארט':member.id},briefTraffic(b));
 assert.equal(briefContent(s.briefs.find(b=>b.id===draft.id)).customValues['field-format'],'דיגיטל');
 s=saveBriefFields(s,s.organization.briefFields.map(f=>({...f,enabled:false})));
 assert.equal(customBriefFields('dept-example').length,0);
 assert.equal(customFieldText(s.briefs.find(b=>b.id===draft.id).customValues),'פורמט הפקה: דיגיטל');
});

test('profile photo is private to its user and removal survives migration',async()=>{
 const {saveProfilePhoto}=await import('../lib/briefly.ts');
 let s=seed();const other=s.organization.users.find(u=>u.id==='account2').photo;
 assert.ok(s.organization.users.find(u=>u.id==='account').photo);
 s=saveProfilePhoto(s,'account',null);
 s=normalizeState(JSON.parse(JSON.stringify(s)));
 assert.equal(s.organization.users.find(u=>u.id==='account').photo,null);
 assert.equal(s.organization.users.find(u=>u.id==='account2').photo,other);
 const photo='data:image/jpeg;base64,YWJj';
 s=saveProfilePhoto(s,'account',photo);
 assert.equal(normalizeState(s).organization.users.find(u=>u.id==='account').photo,photo);
 assert.throws(()=>saveProfilePhoto(s,'account','https://untrusted.invalid/photo.jpg'),/תקינה/);
});

test('team assignment selects an existing person and preserves account configuration',async()=>{
 const {saveOrgUser,assignExistingUser,teamAssignmentCandidates}=await import('../lib/briefly.ts');
 let s=seed();const u={id:'new-traffic-test',name:'עובדת בדיקה',email:'test-traffic@briefly.demo',role:'traffic',teamId:'',active:true,overrides:{comment:false}};
 s=saveOrgUser(s,u,[],'',true);const team=s.organization.teams.find(t=>t.kind==='traffic');
 assert.ok(teamAssignmentCandidates(s,team).some(p=>p.id===u.id));
 const count=s.organization.users.length;s=assignExistingUser(s,team.id,u.id);
 const saved=s.organization.users.find(p=>p.id===u.id);
 assert.equal(s.organization.users.length,count);assert.equal(saved.teamId,team.id);assert.equal(saved.demoPasswordSet,true);assert.deepEqual(saved.overrides,u.overrides);
 assert.throws(()=>assignExistingUser(s,team.id,'account'),/קיים/);
 assert.throws(()=>assignExistingUser(s,team.id,'not-a-user'),/קיים/);
});
