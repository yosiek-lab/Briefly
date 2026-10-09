import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,allowed,visibleBrief,managedStudioMembers,organizationGroups,reassignMember,saveOrgUser,normalizeState,newBrief,STUDIO_ROLES,currentMemberSummaries} from '../lib/briefly.ts';
import {demoAnalytics,profileAnalytics,preserveDemoScenario,initializeAnalytics,collectAnalytics} from '../lib/analytics.ts';
const manager='member-studio-manager-demo';

test('studio manager manages eight executors, sees only studio work or own approvals, and cannot execute',()=>{
 let s=seed();const staff=managedStudioMembers(s,manager);
 assert.equal(staff.length,8);assert.ok(staff.every(m=>m.role!=='מנהלת הסטודיו'));assert.ok(!STUDIO_ROLES.includes('מנהלת הסטודיו'));
 for(const permission of ['start','finish','summarize','complete','approve','return','close'])assert.equal(allowed(s,manager,permission),false,permission);
 for(const permission of ['assign','priority','view','comment'])assert.equal(allowed(s,manager,permission),true,permission);
 const brief=s.briefs.find(b=>b.id===4323),creative=s.briefs.find(b=>b.department==='creative'&&b.stage==='active');
 assert.equal(visibleBrief(s,manager,brief),true);assert.equal(visibleBrief(s,manager,creative),false);
 assert.throws(()=>reassignMember(s,creative.id,'ארט','dana',manager),/סטודיו/);
 s=saveOrgUser(s,{id:'other-studio',name:'סטודיו חיצוני',email:'outside@example.test',role:'studio',job:'סטודיו',teamId:'studio-main',active:true,overrides:{}},[]);
 s.organization.teams.push({id:'other-team',name:'סטודיו אחר',kind:'studio',managerId:''});
 const u=s.organization.users.find(u=>u.id==='other-studio');s=saveOrgUser(s,{...u,teamId:'other-team'},[]);
 assert.throws(()=>reassignMember(s,brief.id,'סטודיו',u.memberId,manager),/סטודיו/);
 const external={...brief,id:999999,assignees:{'סטודיו':u.memberId}};assert.equal(visibleBrief(s,manager,external),false);
});

test('studio reassignment preserves historical summaries, chat and other tasks while resetting only the transferred role',()=>{
 let s=seed();const b=s.briefs.find(b=>b.stage==='active'&&b.assignees['סטודיו']==='itai'&&b.work==='done'),oldSummary=structuredClone(b.memberSummaries||[]),oldMessages=structuredClone(b.messages);
 const moved=reassignMember(s,b.id,'סטודיו','studio-second',manager),next=moved.briefs.find(x=>x.id===b.id);
 assert.equal(next.assignees['סטודיו'],'studio-second');assert.equal(next.roleWork['סטודיו'],'waiting');
 assert.deepEqual(next.memberSummaries,oldSummary);assert.deepEqual(next.messages.slice(0,oldMessages.length),oldMessages);
 assert.equal(currentMemberSummaries(next).length,0);assert.ok(next.history.at(-1).text.includes('תמר הדר'));
 assert.equal(s.briefs.find(x=>x.id===b.id).assignees['סטודיו'],'itai');
});

test('switcher orders departments and creative subgroups with every active user appearing once',()=>{
 const s=seed(),groups=organizationGroups(s.organization);
 assert.deepEqual(groups.map(g=>g.kind),['traffic','account','studio','creative']);
 const creative=groups.at(-1);assert.deepEqual(creative.groups.map(g=>g.id),['creativeDirector','art','copy']);
 const all=groups.flatMap(d=>d.groups.flatMap(g=>[...(g.manager?[g.manager]:[]),...g.users]));
 assert.equal(all.length,new Set(all.map(u=>u.id)).size);
 assert.deepEqual(all.map(u=>u.id).sort(),s.organization.users.filter(u=>u.active&&u.role!=='admin').map(u=>u.id).sort());
 assert.equal(groups[2].groups[0].manager.id,manager);assert.equal(groups[2].groups[0].users.length,8);
 assert.deepEqual(groups[2].groups[0].users.map(u=>u.job),['סטודיו','סטודיו','טיפול תמונה','טיפול תמונה','מושיין','מושיין','דיגיטל · AI','דיגיטל · AI']);
 assert.deepEqual(managedStudioMembers(s,manager).map(m=>m.role),groups[2].groups[0].users.map(u=>u.job));
 const hidden=s.organization.users.find(u=>u.id==='art');hidden.active=false;
 assert.ok(!organizationGroups(s.organization).flatMap(d=>d.groups.flatMap(g=>g.users)).some(u=>u.id==='art'));
});

test('archiving retains real and fictional work through reload, time changes and restoration, without deleting briefs',()=>{
 let s=seed();const itai=s.organization.users.find(u=>u.memberId==='itai'),replacement=s.organization.users.find(u=>u.memberId==='studio-second');
 const ids=s.briefs.map(b=>b.id),closed=structuredClone(s.briefs.filter(b=>['closed','completed'].includes(b.stage)));
 const sample={...newBrief(99888),client:'בזק',accountId:'account2',trafficId:'traffic2',stage:'active',department:'studio',roles:['סטודיו'],assignees:{'סטודיו':'itai'},roleWork:{'סטודיו':'working'},work:'working'};
 s=initializeAnalytics({...s,briefs:[...s.briefs,sample],analytics:undefined},'2026-09-21T08:00:00Z');
 s=collectAnalytics(s,{...s,briefs:s.briefs.map(b=>b.id===sample.id?{...b,roleWork:{'סטודיו':'done'},work:'done'}:b)},'2026-09-21T09:00:00Z');
 const sessions=structuredClone(s.analytics.records[sample.id].sessions),asOf=new Date('2026-09-24T12:00:00Z');
 s=preserveDemoScenario(s,asOf);const before=demoAnalytics(s,asOf);
 const original=structuredClone(s);assert.throws(()=>saveOrgUser(s,{...itai,active:false},[]),/מחליפה/);assert.deepEqual(s,original);
 s=saveOrgUser(s,{...itai,active:false},[],replacement.id);
 assert.equal(s.briefs.length,ids.length+1);assert.deepEqual(s.briefs.filter(b=>['closed','completed'].includes(b.stage)),closed);
 assert.equal(s.organization.users.find(u=>u.id===itai.id).archive.replacementId,replacement.id);
 assert.ok(s.organization.users.find(u=>u.id===itai.id).archive.briefIds.includes(sample.id));
 assert.deepEqual(s.analytics.records[sample.id].sessions,sessions);
 assert.ok(!s.briefs.filter(b=>!['closed','completed'].includes(b.stage)).some(b=>Object.values(b.assignees).includes('itai')));
 const snapshot=JSON.parse(JSON.stringify(s));s=normalizeState(snapshot);
 assert.deepEqual(demoAnalytics(s,new Date('2026-11-15T12:00:00Z')),before);
 const f={from:'',to:'2026-09-24',client:'all',department:'all',team:'all',member:'all',traffic:'all',account:'all'};
 const archived=profileAnalytics(s,before,f,{kind:'person',id:itai.id},asOf.getTime());assert.ok(archived.personal.hours>0);
 const inactive=s.organization.users.find(u=>u.id===itai.id);s=saveOrgUser(s,{...inactive,active:true},[]);
 assert.equal(s.members.find(m=>m.id==='itai').active,true);assert.equal(s.briefs.find(b=>b.id===sample.id).assignees['סטודיו'],replacement.memberId);
 assert.deepEqual(demoAnalytics(s,new Date('2026-11-16T12:00:00Z')),before);
 assert.deepEqual(s.analytics.records[sample.id].sessions,sessions);
});
