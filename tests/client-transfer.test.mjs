import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,normalizeState,saveOrgUser,saveOrgTeam,saveOrgClient,transferClientTeam,newBrief,visibleBrief,personalAttention,resolveMessageFor,messageHeading,completionRecipient,briefAccount,STAGES,sendMessage} from '../lib/briefly.ts';
import {initializeAnalytics,demoAnalytics,preserveDemoScenario} from '../lib/analytics.ts';

function setup(){
 let s=seed();
 const user=(id,name,role,teamId='')=>({id,name,email:id+'@example.test',role,teamId,active:true,overrides:{}});
 s=saveOrgUser(s,user('manager-new','טל וייסבורן','accountManager'),[]);
 s=saveOrgTeam(s,{id:'team-new',name:'הצוות של טל',kind:'account',managerId:'manager-new'});
 s=saveOrgUser(s,user('account-new','דנה מודן','account','team-new'),[]);
 s=saveOrgUser(s,user('account-extra','אמירה בוזגלו','account','team-new'),[]);
 return s;
}
const transfer={teamId:'team-new',accountId:'account-new',accountIds:['account-new','account-extra']};

test('whole-client transfer preserves all stages, split relationships, content and historical identity across reload',()=>{
 let s=setup();const client=s.organization.clients.find(c=>c.name==='שטראוס');
 const samples=Object.keys(STAGES).map((stage,i)=>({...newBrief(9900+i),client:client.name,title:'דוגמת העברה '+stage,accountId:'account2',trafficId:'traffic',trafficOverride:true,department:'studio',roles:['סטודיו'],assignees:{'סטודיו':'itai'},roleWork:{'סטודיו':'working'},stage,work:'working',round:2,frozen:stage==='active',freezeReason:'הקפאה לבדיקה',materials:'https://example.test/file.pdf',revision:{status:'draft',content:{title:'עדכון שמור'}},history:[{time:'2026-09-20T10:00:00Z',text:'נועה כתבה את הבריף'}],completionHistory:[{round:1,team:'סטודיו: איתי רוזן',performed:'התאמות',sent:'חומרים לבדיקה',notes:'הערות מסבב קודם',links:'https://example.test/round-1',finishedAt:'2026-09-21T10:00:00Z'}]}));
 samples[0].splitIds=[9901,9902];samples[1].parentId=9900;samples[2].parentId=9900;
 s={...s,briefs:[...s.briefs,...samples]};const before=structuredClone(s),moved=transferClientTeam(s,client.id,transfer);
 assert.deepEqual(s,before);assert.deepEqual(moved.briefs.map(b=>b.id),before.briefs.map(b=>b.id));
 const saved=moved.organization.clients.find(c=>c.id===client.id);
 assert.equal(saved.teamId,'team-new');assert.deepEqual(saved.accountIds,transfer.accountIds);assert.equal(saved.trafficId,client.trafficId);
 for(const b of before.briefs){
  const next=moved.briefs.find(x=>x.id===b.id);
  if(b.client!==client.name){assert.deepEqual(next,b);continue;}
  assert.equal(next.accountId,'account-new');
  for(const key of ['id','briefNumber','stage','round','work','frozen','freezeReason','title','task','materials','revision','deadline','priority','priorityDate','assignees','roleWork','trafficId','trafficOverride','parentId','splitIds','memberSummaries','roundApprovals','studioReview'])assert.deepEqual(next[key],b[key],key);
  for(const c of next.completionHistory||[]){assert.equal(c.recipientName,completionRecipient(b,b.completionHistory.find(x=>x.round===c.round)));assert.deepEqual({...c,recipientName:undefined},{...b.completionHistory.find(x=>x.round===c.round),recipientName:undefined});}
  assert.deepEqual(next.history.slice(0,b.history.length),b.history);
  assert.ok(next.messages.at(-1).system);assert.equal(personalAttention([next],'account-new').some(x=>x.message.id===next.messages.at(-1).id),false);
  assert.ok(visibleBrief(moved,'manager-new',next));assert.ok(visibleBrief(moved,'account-new',next));assert.equal(visibleBrief(moved,'manager',next),false);assert.equal(visibleBrief(moved,briefAccount(b),next),false);
 }
 const reloaded=normalizeState(JSON.parse(JSON.stringify(moved)));
 assert.ok(reloaded.briefs.filter(b=>b.client===client.name).every(b=>b.accountId==='account-new'));
 assert.equal(reloaded.audit.at(-1).action,'העברת תיק לקוח לצוות אחר');
 assert.equal(reloaded.audit.at(-1).entityId,client.id);
});

test('pending messages and post-delivery handling move without rewriting senders, resolved messages or past work',()=>{
 let s=setup();const client=s.organization.clients.find(c=>c.name==='שטראוס'),id=s.briefs.find(b=>b.client===client.name&&b.stage==='completed').id;
 const m={id:'direct-request',author:'art',recipient:'account2',system:false,round:1,time:'2026-09-21T10:00:00Z',text:'אפשר לבדוק את התוצרים?',resolved:false};
 const messages=[m,{...m,id:'done-message',resolved:true,resolvedBy:'account2'},{...m,id:'broadcast',recipient:'everyone',recipients:['account2','traffic2','art','manager'],resolutions:{art:'2026-09-21T11:00:00Z'}},{...m,id:'system-message',system:true},{...m,id:'outgoing-request',author:'account2',recipient:'art'}];
 s=initializeAnalytics({...s,briefs:s.briefs.map(b=>b.id===id?{...b,messages,accountId:'account2'}:b),analytics:undefined},'2026-09-21T10:00:00Z');
 const previous=s.analytics.records[id],moved=transferClientTeam(s,client.id,transfer),b=moved.briefs.find(b=>b.id===id),direct=b.messages.find(x=>x.id===m.id),broadcast=b.messages.find(x=>x.id==='broadcast');
 assert.equal(direct.recipient,'account-new');assert.equal(direct.originalRecipient,'account2');assert.equal(direct.author,m.author);assert.equal(direct.time,m.time);assert.equal(direct.text,m.text);
 assert.ok(messageHeading(direct,moved.members).join(' ').includes('נועה לוי'));assert.ok(messageHeading(direct,moved.members).join(' ').includes('דנה מודן'));
 assert.deepEqual(b.messages.find(x=>x.id==='done-message'),messages[1]);assert.deepEqual(b.messages.find(x=>x.id==='system-message'),messages[3]);
 assert.deepEqual(broadcast.originalRecipients,messages[2].recipients);assert.deepEqual(broadcast.recipients,['account-new','traffic2','art','manager-new']);assert.equal(broadcast.resolutions.art,messages[2].resolutions.art);
 assert.equal(personalAttention([b],'account2').length,0);assert.equal(personalAttention([b],'account-new').length,2);assert.equal(personalAttention([b],'manager-new').length,1);
 const resolved=resolveMessageFor(broadcast,'account-new');assert.ok(resolved.resolutions['account-new']);assert.ok(!resolved.resolutions['traffic2']);
 const record=moved.analytics.records[id];assert.deepEqual(record.sessions,previous.sessions);assert.deepEqual(record.events,previous.events);
 for(const key of ['message:direct-request','message:broadcast:account2','message:broadcast:manager'])assert.equal(record.responses.find(r=>r.key===key&&r.end).outcome,'transferred');
 assert.ok(record.responses.some(r=>r.kind==='account'&&r.personId==='account2'&&r.outcome==='transferred'));
 assert.ok(record.responses.some(r=>r.kind==='account'&&r.personId==='account-new'&&!r.end));
 const outgoing=b.messages.find(m=>m.id==='outgoing-request');assert.equal(outgoing.author,'account2');assert.equal(outgoing.replyRecipient,'account-new');
 const replied=sendMessage(moved,id,'art',outgoing.author,'התוצרים נבדקו',outgoing.id).briefs.find(b=>b.id===id);
 assert.equal(replied.messages.at(-1).recipient,'account-new');assert.ok(replied.messages.find(m=>m.id===outgoing.id).resolved);
 const historical=preserveDemoScenario(s,new Date(moved.demoScenario.asOf));assert.deepEqual(demoAnalytics(moved),demoAnalytics(historical));
});

test('invalid transfers are atomic, empty clients can move, and direct client editing cannot bypass the transfer review',()=>{
 let s=setup();const client=s.organization.clients.find(c=>c.name==='שטראוס'),before=structuredClone(s);
 for(const options of [{...transfer,teamId:client.teamId},{...transfer,accountId:'account2'},{...transfer,accountIds:['account2']},{...transfer,teamId:'studio-main'},{...transfer,accountIds:[]}])assert.throws(()=>transferClientTeam(s,client.id,options));
 assert.throws(()=>transferClientTeam(s,client.id,transfer,'account'),/הרשאה/);
 assert.throws(()=>saveOrgClient(s,{...client,teamId:'team-new',accountIds:transfer.accountIds}),/העברה לצוות אחר/);
 assert.deepEqual(s,before);
 s=saveOrgClient(s,{id:'empty-client',name:'לקוח ללא בריפים',teamId:'clients-main',accountIds:['account'],trafficId:'traffic',active:true});
 const moved=transferClientTeam(s,'empty-client',transfer);assert.deepEqual(moved.briefs,s.briefs);assert.equal(moved.organization.clients.find(c=>c.id==='empty-client').teamId,'team-new');
});
