import type {Brief,DemoState,Stage,Organization,Member} from './briefly';
import {messageTargets,messageResolvedFor} from './message-rules.ts';
// Statistics parse the same ISO timestamps millions of times; parse each string once.
const PARSED=new Map<string,number>();
export function parseTime(value:string|undefined|null):number{if(typeof value!=='string')return Date.parse(value as unknown as string);let t=PARSED.get(value);if(t===undefined){t=Date.parse(value);if(PARSED.size>400000)PARSED.clear();PARSED.set(value,t);}return t;}

// Analytics is a demo-local ledger. It never infers historical work from chat text.
export type Phase='draft'|'traffic'|'returned'|'execution'|'approval'|'wrapup'|'account'|'frozen'|'closed';
export const PHASES:Record<Phase,string>={draft:'כתיבת הבריף',traffic:'אישור טראפיק',returned:'השלמות לבריף',execution:'ביצוע בצוות',approval:'אישור תוצרים',wrapup:'סיכום ומסירה בטראפיק',account:'המשך טיפול אצל התקציבאי/ת',frozen:'הקפאה',closed:'סגור'};
export interface FlowPoint {at:string;round:number;stage:Stage;phase:Phase;deadline:string;kind:'baseline'|'created'|'change';returned?:boolean;finished?:boolean;closed?:boolean;deadlineChanged?:boolean;frozenStarted?:boolean;}
export interface WorkSession {memberId:string;name:string;roles:string[];round:number;start:string;end?:string;}
export type ResponseKind='traffic'|'account'|'approval'|'wrapup'|'message';
export const RESPONSE_KINDS:Record<ResponseKind,string>={traffic:'משליחה לטראפיק עד החלטה',account:'ממסירת הטראפיק לסגירה או סבב נוסף',approval:'תגובה של גורם מאשר',wrapup:'מסיום הצוות למסירה בטראפיק',message:'התייחסות להודעה אישית'};
export const ACCOUNT_RESPONSE_NOTE='המשך הטיפול נמדד ממסירת הטראפיק ועד סגירה או פתיחת סבב נוסף. הוא עשוי לכלול המתנה ללקוח, ואינו מודד זמן עבודה פעיל של ניהול הלקוח.';
export interface ResponseItem {key:string;kind:ResponseKind;personId:string;name:string;role:string;round:number;start:string;end?:string;outcome?:'handled'|'cancelled'|'transferred';decision?:'approved'|'returned';baseline?:boolean;text?:string;}
export interface MetricRecord {events:FlowPoint[];sessions:WorkSession[];responses?:ResponseItem[];}
export interface AnalyticsStore {demoBriefs?:Brief[];version:1;since:string;records:Record<string,MetricRecord>;}
// Freeze a compact generator input, not thousands of generated records. Historical
// demonstration work must survive offboarding, reloads and later calendar dates.
export interface DemoScenario {asOf:string;organization:Organization;members:Member[];template:Brief;}
export function preserveDemoScenario(s:DemoState,now=new Date()):DemoState{
 if(s.demoScenario||!s.organization)return s;
 const template=s.briefs.find(b=>!b.splitIds?.length);if(!template)return s;
 const anchor=new Date(now);anchor.setHours(12,0,0,0);
 return {...s,demoScenario:structuredClone({asOf:anchor.toISOString(),organization:s.organization,members:s.members,template})};
}
export type DataMode='recorded'|'demo';
export interface AnalyticsFilters {focus?:string;from:string;to:string;client:string;department:string;team:string;member:string;traffic:string;account:string;workedOnly?:boolean;profession?:string;}
const hour=3600000;
export function dayKey(value:Date|number|string){const d=new Date(value);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function rangeLimits(from:string,to:string,now=Date.now()){const start=from?new Date(from+'T00:00:00').getTime():0;const endDate=to?new Date(to+'T00:00:00'):new Date(now);if(to)endDate.setDate(endDate.getDate()+1);return {start,end:Math.min(now,endDate.getTime()),valid:(!from||!to||from<=to)&&Number.isFinite(start)&&Number.isFinite(endDate.getTime())};}
const teamsDone=(b:Brief)=>b.roles.length>0&&b.roles.every(r=>(b.roleWork?.[r]||b.work)==='done');
export function phaseOf(b:Brief):Phase{if(b.frozen)return 'frozen';if(b.stage==='pending'||b.stage==='placement')return 'traffic';if(b.stage==='active')return b.studioReview?.status==='pending'?'approval':teamsDone(b)?'wrapup':'execution';if(b.stage==='completed')return 'account';return b.stage as 'draft'|'returned'|'closed';}
function identity(s:DemoState,id:string){const u=s.organization?.users.find(u=>u.id===id||u.memberId===id),m=s.members.find(m=>m.id===id||m.id===u?.memberId);return {personId:u?.id||id,name:u?.name||m?.name||id,role:u?.job||m?.role||(u?.role==='account'?'תקציבאי/ת':u?.role==='traffic'?'טראפיק':u?.role==='trafficManager'?'מנהלת טראפיק':u?.role==='accountManager'?'מנהלת לקוחות':u?.role||'')};}
function pendingResponses(s:DemoState,b:Brief,now:string):ResponseItem[]{
 const out:ResponseItem[]=[];const add=(key:string,kind:ResponseKind,id:string,text?:string)=>out.push({key,kind,...identity(s,id),round:b.round,start:now,text});
 if(b.stage==='pending'||b.stage==='placement')add('traffic:'+b.round,'traffic',b.trafficId||'traffic');
 if(b.revision?.status==='pending')add('revision:'+b.revision.submittedAt,'traffic',b.trafficId||'traffic');
 if(b.stage==='completed')add('account:'+b.round+':'+b.completion?.finishedAt,'account',b.accountId||'account');
 if(b.stage==='active'&&b.studioReview?.status==='pending')add('approval:'+b.round+':'+b.studioReview.submittedAt,'approval',b.studioReview.reviewer);
 if(b.stage==='active'&&teamsDone(b))add('wrapup:'+b.round,'wrapup',b.trafficId||'traffic');
 for(const m of b.messages)for(const target of messageTargets(m))if(target!==m.author&&!messageResolvedFor(m,target))add('message:'+m.id+(m.recipient==='everyone'?':'+target:''),'message',target,m.text);
 return out;
}
function collectResponses(s:DemoState,b:Brief,old:Brief|undefined,previous:ResponseItem[],now:string){
 const pending=pendingResponses(s,b,now),out=previous.map(r=>{
  if(r.end)return r;const current=pending.find(p=>p.key===r.key);
  if(current?.personId===r.personId)return r;
  if(current)return {...r,end:now,outcome:'transferred' as const};
  // A broadcast request keeps its message but changes recipient keys on reassignment.
  const previousMessage=old?.messages.find(m=>m.recipient==='everyone'&&(m.recipients||[]).some(id=>'message:'+m.id+':'+id===r.key&&identity(s,id).personId===r.personId));
  const forwarded=previousMessage&&b.messages.find(m=>m.id===previousMessage.id);
  if(forwarded&&!(forwarded.recipients||[]).some(id=>identity(s,id).personId===r.personId)&&pending.some(p=>p.key.startsWith('message:'+forwarded.id+':')))return {...r,end:now,outcome:'transferred' as const};
  let handled=false;
  if(r.kind==='traffic')handled=r.key.startsWith('revision:')?b.revision?.status==='returned'||!b.revision&&!!old?.revision:['active','returned'].includes(b.stage);
  if(r.kind==='account')handled=b.stage==='closed'||b.round>r.round;
  if(r.kind==='approval')handled=b.studioReview?.status==='approved'||b.studioReview?.status==='changes';
  if(r.kind==='wrapup')handled=b.stage==='completed';
  if(r.kind==='message'){const m=b.messages.find(m=>'message:'+m.id===r.key||m.recipient==='everyone'&&(m.recipients||[]).some(id=>'message:'+m.id+':'+id===r.key));handled=!!m&&(m.recipient==='everyone'?Object.keys(m.resolutions||{}).some(id=>identity(s,id).personId===r.personId):!!m.resolvedBy&&identity(s,m.resolvedBy).personId===r.personId);}
  const decision=r.kind==='traffic'||r.kind==='approval'?(b.stage==='returned'||b.revision?.status==='returned'||b.studioReview?.status==='changes'?'returned':'approved') as 'approved'|'returned':undefined;
  return {...r,end:now,outcome:(handled?'handled':'cancelled') as ResponseItem['outcome'],decision};
 });
 for(const p of pending)if(!out.some(r=>r.key===p.key&&!r.end))out.push(p);
 return out;
}
function point(b:Brief,at:string,kind:FlowPoint['kind']):FlowPoint{return {at,kind,round:b.round,stage:b.stage,phase:phaseOf(b),deadline:b.deadline};}
function workers(b:Brief){const entries:Record<string,string[]>={};if(b.stage!=='active'||b.frozen||b.splitIds?.length)return entries;for(const role of b.roles){const id=b.assignees[role];if(id&&(b.roleWork?.[role]||b.work)==='working')(entries[id]||=[]).push(role);}return entries;}
function newSessions(s:DemoState,b:Brief,at:string):WorkSession[]{return Object.entries(workers(b)).map(([memberId,roles])=>({memberId,roles,round:b.round,name:s.members.find(m=>m.id===memberId)?.name||memberId,start:at}));}
export function initializeAnalytics(s:DemoState,now=new Date().toISOString()):DemoState{
 if(s.analytics)return s;
 const records:AnalyticsStore['records']={};
 for(const b of s.briefs.filter(b=>!b.splitIds?.length))records[b.id]={events:[point(b,now,'baseline')],sessions:newSessions(s,b,now),responses:pendingResponses(s,b,now).map(r=>({...r,baseline:true}))};
 return {...s,analytics:{version:1,since:now,records}};
}
// One central commit hook covers work, freeze/resume, round, reassignment and admin offboarding.
export function collectAnalytics(before:DemoState,after:DemoState,now=new Date().toISOString()):DemoState{
 if(before===after)return after;
 const baseline=initializeAnalytics(before,now).analytics!;
 const records={...baseline.records};let changed=!after.analytics;
 for(const b of after.briefs){
  const old=before.briefs.find(x=>x.id===b.id),existing=records[b.id];
  if(b.splitIds?.length){if(existing?.sessions.some(w=>!w.end)){records[b.id]={...existing,sessions:existing.sessions.map(w=>w.end?w:{...w,end:now})};changed=true;}continue;}
  if(!existing){records[b.id]={events:[point(b,now,old?'baseline':'created')],sessions:newSessions(after,b,now),responses:pendingResponses(after,b,now).map(r=>({...r,baseline:!!old}))};changed=true;continue;}
  if(old===b)continue;
  const events=[...existing.events],working=workers(b);
  const returned=!!old&&((old.stage!=='returned'&&b.stage==='returned')||(old.revision?.status!=='returned'&&b.revision?.status==='returned'));
  const finished=!!old&&b.stage==='completed'&&(old.stage!=='completed'||old.round!==b.round);
  const closed=!!old&&old.stage!=='closed'&&b.stage==='closed';
  const deadlineChanged=!!old&&old.round===b.round&&old.deadline!==b.deadline;
  const frozenStarted=!!old&&!old.frozen&&b.frozen;
  if(!old||phaseOf(old)!==phaseOf(b)||old.round!==b.round||old.stage!==b.stage||returned||finished||closed||deadlineChanged){events.push({...point(b,now,'change'),returned,finished,closed,deadlineChanged,frozenStarted});}
  const sessions=existing.sessions.map(w=>!w.end&&(!working[w.memberId]||w.round!==b.round||JSON.stringify(w.roles)!==JSON.stringify(working[w.memberId]))?{...w,end:now}:w);
  for(const [memberId,roles] of Object.entries(working))if(!sessions.some(w=>!w.end&&w.memberId===memberId&&w.round===b.round))sessions.push({memberId,roles,name:after.members.find(m=>m.id===memberId)?.name||memberId,round:b.round,start:now});
  const responses=collectResponses(after,b,old,existing.responses||[],now);
  if(events.length!==existing.events.length||sessions.length!==existing.sessions.length||sessions.some((w,i)=>w!==existing.sessions[i])||JSON.stringify(responses)!==JSON.stringify(existing.responses||[])){records[b.id]={events,sessions,responses};changed=true;}
 }
 return changed?{...after,analytics:{...baseline,records}}:after;
}

// A full year of deterministic, analytics-only activity. Operational briefs are never changed.
// A shared daily schedule bounds every creative person's workload to 4–5 distinct briefs.
// The illustrative year is rebuilt only when its inputs change (people, clients, the template brief, the day):
// opening a statistics page reuses it instead of regenerating a year of history.
let demoCache:{key:string;store:AnalyticsStore}|null=null;
export function demoAnalytics(s:DemoState,now=new Date()):AnalyticsStore{
 const template=s.demoScenario?'scenario':String(s.briefs.find(b=>!b.splitIds?.length)?.id);
 const key=[now.toDateString(),template,JSON.stringify(s.members.map(m=>[m.id,m.role,m.active])),JSON.stringify(s.organization?.users.map(u=>[u.id,u.memberId,u.active,u.role])),JSON.stringify(s.organization?.clients.map(c=>[c.id,c.name,c.active,c.accountIds,c.trafficId])),s.demoScenario?.asOf||''].join('|');
 if(demoCache?.key===key)return demoCache.store;
 const store=buildDemoAnalytics(s,now);demoCache={key,store};return store;
}
function buildDemoAnalytics(s:DemoState,now=new Date()):AnalyticsStore{
 if(s.demoScenario){const snapshot=s.demoScenario;now=new Date(snapshot.asOf);s={...s,organization:snapshot.organization,members:snapshot.members,briefs:[snapshot.template]};}
 const anchor=new Date(now.getFullYear()-1,now.getMonth(),now.getDate(),9),today=new Date(now);today.setHours(0,0,0,0);
 const days:Date[]=[];for(const d=new Date(anchor);d<today;d.setDate(d.getDate()+1))if(![5,6].includes(d.getDay()))days.push(new Date(d));
 const active=(role:string)=>s.members.filter(m=>m.role===role&&s.organization?.users.some(u=>u.memberId===m.id&&u.active));
 const arts=active('ארט'),copies=active('קופירייטרים'),directors=active('מנהל קריאייטיב'),studios=['סטודיו','טיפול תמונה','מושיין','דיגיטל · AI'].flatMap(active);
 const clients=s.organization?.clients.filter(c=>c.active&&c.accountIds.length)||[];
 const template=s.briefs.find(b=>!b.splitIds?.length),records:AnalyticsStore['records']={},briefs:Brief[]=[];
 if(!template||!clients.length)return {version:1,since:anchor.toISOString(),records,demoBriefs:[]};
 const titles=['קמפיין השקה','מודעות רשתות חברתיות','קונספט לסרטון','קמפיין עונתי','עמוד נחיתה','דיוור ללקוחות','מארז מבצע','שילוט חוצות','סדרת באנרים','מהלך תוכן'];
 const iso=(t:number)=>new Date(t).toISOString();let serial=0;
 type Job={brief:Brief;record:MetricRecord;target:number;ready:number;lastDay:number;nextDraft?:number};
 // Each worker belongs to one schedule, so pairing never duplicates their hours.
 const crews=[...arts.map((art,index)=>[art,...(copies[index]?[copies[index]]:[])]),...copies.slice(arts.length).map(copy=>[copy]),...studios.map(member=>[member])];
 const queues:Job[][]=crews.map(()=>[]);
 days.forEach((day,di)=>queues.forEach((queue,team)=>{
  const crew=crews[team],studio=studios.includes(crew[0]),motion=crew[0].role==='מושיין',season=Math.floor(di/22),count=studio?(motion?2:2+Number((di+team+season)%3!==0)):4+Number((di+team*3+season)%(team%2?5:4)<2);
  for(let slot=0;slot<count;slot++){
   const t=new Date(day).setHours(9,slot*(studio?(motion?210:150):95),0,0),code=di*37+team*19+slot*11;
   // Finish scheduled revisions before introducing new work; never repeat a brief in one day.
   let job=queue.find(j=>j.ready<=di&&j.lastDay!==di);
   if(!job){
    const client=clients[(di*3+team*2+slot+(di%7===0?2:0))%clients.length],id=900000+(++serial);
    const roles=crew.map(member=>member.role);
    const assignees:Record<string,string>=Object.fromEntries(crew.map(member=>[member.role,member.id]));
    const workTitles=studio?(motion?['אנימציית לוגו','סרטון לרשתות','גרסאות לסרטון','פתיח מונפש']:crew[0].role==='טיפול תמונה'?['עיבוד תמונות מוצר','רטוש לקמפיין','קומפוזיציה למודעה','התאמות צבע']:crew[0].role==='דיגיטל · AI'?['עיצוב עמוד נחיתה','ויזואלים לקמפיין','התאמות דיגיטל','פיתוח שפה חזותית']:['התאמות קמפיין','ביצוע מודעות','סגירת קבצים לדפוס','גרסאות באנרים']):titles;
    const title=workTitles[(serial+team)%workTitles.length];
    const brief:Brief={...template,id,briefNumber:String(id),demoKey:'analytics-only-'+id,client:client.name,title,accountId:client.accountIds[(serial+team)%client.accountIds.length],trafficId:client.trafficId,department:studio?'studio':'creative',roles,assignees,roleWork:Object.fromEntries(roles.map(r=>[r,'done'])),stage:'completed',round:0,frozen:false,work:'done',splitIds:undefined,parentId:undefined,revision:undefined,studioReview:undefined,completion:undefined,completionHistory:[],memberSummaries:[],messages:[],history:[],roundApprovals:[],deadline:iso(t+5*hour)};
    const complexity=client.name==='שטראוס'||client.name==='לומינה';
    const target=code%11===0?4:code%(complexity?3:5)===0?3:code%(complexity?2:3)===0?2:1;
    job={brief,record:{events:[],sessions:[],responses:[]},target,ready:di,lastDay:-1};queue.push(job);briefs.push(brief);records[id]=job.record;
   }
   const b=job.brief,r=job.record,round=++b.round;b.stage='completed';job.lastDay=di;
   const deadline=t+(code%6===0?.7:code%9===0?1.4:6)*hour;b.deadline=iso(deadline);
   const add=(at:number,stage:Stage,phase:Phase,extra:Partial<FlowPoint>={})=>r.events.push({at:iso(at),round,stage,phase,deadline:iso(deadline),kind:'change',...extra});
   // Opening a follow-up round is separate from the later day assigned to its crew.
   // About two thirds of the first rounds are approved and assigned the previous workday afternoon and worked on the next
   // morning, so briefs stay in handling across days, as in a real office (approved by Yosi).
   const weekday=new Date(t).getDay(),carry=round===1&&code%3!==2&&weekday!==6&&di>(weekday===0?2:0),activeAt=carry?new Date(t-(weekday===0?72:24)*hour).setHours(16,30,0,0):t;
   const trafficMinutes=code%23===0?120+code%91:code%8===0?45+code%61:8+code%33;
   const draft=Math.min(job.nextDraft??t-(26+code%32)*hour,activeAt-trafficMinutes*60000-.5*hour);job.nextDraft=undefined;
   add(draft,'draft','draft',round===1?{kind:'created'}:{});
   const submitted=Math.max(draft+.5*hour,activeAt-trafficMinutes*60000);add(submitted,'pending','traffic');
   if(code%7===0){add(submitted+(activeAt-submitted)*.25,'returned','returned',{returned:true});add(submitted+(activeAt-submitted)*.65,'pending','traffic');}
   if(code%17===0){add(activeAt-Math.min(.35*hour,(activeAt-submitted)*.15),'active','frozen',{frozenStarted:true});}
   add(activeAt,'active','execution');
   let teamEnd=t;
   for(const [role,memberId] of Object.entries(b.assignees)){
    const person=s.members.find(m=>m.id===memberId)!;
    const minutes=studio?(motion?120+(code+round*9)%61:80+(code+memberId.length*7+round*9)%51):42+(code+memberId.length*7+round*9)%42+(season%3)*3+(round===1?5:0);
    const end=t+minutes*60000;teamEnd=Math.max(teamEnd,end);
    r.sessions.push({memberId,name:person.name,roles:[role],round,start:iso(t),end:iso(end)});
   }
   let approved=teamEnd;
   if(code%3===0){add(teamEnd,'active','approval');approved=teamEnd+(20+code%140)*60000;}
   add(approved,'active','wrapup');const delivered=approved+(15+code%100)*60000;
   // Analytics-only summaries give the demo a distinct, measurable handoff
   // after each worker has marked their part done; they are not operational briefs.
   for(const w of r.sessions.filter(w=>w.round===round)){
    const role=w.roles[0],author=identity(s,w.memberId).personId;
    b.messages.push({id:'demo-done:'+round+':'+w.memberId,author,recipient:'all',system:true,kind:'member-status',memberId:w.memberId,memberName:w.name,memberRole:role,round,workStatus:'done',text:w.name+' סיים/ה את המשימה.',time:w.end!,resolved:true});
    b.memberSummaries!.push({memberId:w.memberId,name:w.name,role,round,performed:'סיכום ביצוע פיקטיבי',sent:'תוצרים פיקטיביים',links:'',savedAt:iso(approved+3*60000)});
   }
   if(code%13===0){const changed=deadline+5*hour;add(teamEnd-60000,'active','execution',{deadline:iso(changed),deadlineChanged:true});r.events.filter(e=>e.round===round&&parseTime(e.at)>teamEnd-60000).forEach(e=>e.deadline=iso(changed));b.deadline=iso(changed);}
   add(delivered,'completed','account',{deadline:b.deadline,finished:true});
   // Illustrative elapsed times, not an industry benchmark: mostly 10–45 minutes,
   // with occasional coordination/client waits. Recorded measurements stay untouched.
   const handlingMinutes=code%20===0?150+code%151:code%7===0?50+code%71:10+code%36;
   const handledAt=delivered+handlingMinutes*60000;
   if(round>=job.target){b.stage='closed';add(handledAt,'closed','closed',{deadline:b.deadline,closed:true});queue.splice(queue.indexOf(job),1);}
   else {job.nextDraft=handledAt;job.ready=di+2+code%4;}
   // Explicit human message response samples are distinct from automatic workflow events.
   const messageRecipients=[b.accountId!,b.trafficId!,...Object.values(b.assignees)],recipient=messageRecipients[code%messageRecipients.length];
   r.responses!.push({key:'demo-message:'+round,kind:'message',...identity(s,recipient),round,start:iso(t),end:iso(t+(15+code%210)*60000),outcome:'handled',text:'אפשר לבדוק את הכותרת ואת החומרים המצורפים לפני ההמשך?'});
  }
 }));
 // A new round can already be open even when its crew has not yet been scheduled
 // within the sample. End the account phase at that action, not at future execution.
 for(const job of queues.flat())if(job.nextDraft!==undefined)job.record.events.push({at:iso(job.nextDraft),round:job.brief.round+1,stage:'draft',phase:'draft',deadline:job.brief.deadline,kind:'change'});
 for(const b of briefs){
  const r=records[b.id];r.events.sort((a,c)=>parseTime(a.at)-parseTime(c.at));
  r.events.forEach((e,i)=>{
   if(!['traffic','account','approval','wrapup'].includes(e.phase)||i>0&&r.events[i-1].phase===e.phase&&r.events[i-1].round===e.round)return;
   const exit=r.events.slice(i+1).find(x=>x.phase!==e.phase||x.round!==e.round),kind=e.phase as ResponseKind;
   // Creative work is approved by a creative director (demo, approved by Yosi); studio work by its first crew member.
   const director=b.department==='creative'&&directors.length?directors[b.id%directors.length].id:undefined;
   if(director&&kind==='approval'){b.approvers=['מנהל קריאייטיב'];b.approverAssignments={'מנהל קריאייטיב':director};}
   const who=kind==='account'?b.accountId!:kind==='approval'?director||Object.values(b.assignees)[0]||b.trafficId!:b.trafficId!;
   r.responses!.push({key:'demo-flow:'+i,kind,...identity(s,who),round:e.round,start:e.at,end:exit?.at,outcome:exit?'handled':undefined,decision:exit&&['traffic','approval'].includes(kind)?exit.phase==='returned'?'returned':'approved':undefined});
  });
  const latest=r.events.filter(e=>parseTime(e.at)<=now.getTime()).at(-1);if(latest){b.stage=latest.stage;b.round=latest.round;}
 }
 // A small current backlog complements completed history. These are separate
 // analytics-only briefs: no completed response is rewritten as an open one.
 const recipients=s.organization!.users.filter(user=>user.active&&['art','copy','studio','traffic','account'].includes(user.role));
 recipients.forEach((user,index)=>{
  const original=[...briefs].reverse().find(brief=>user.memberId?Object.values(brief.assignees).includes(user.memberId):user.role==='traffic'?brief.trafficId===user.id:brief.accountId===user.id);
  if(!original)return;
  const kinds:Exclude<ResponseKind,'message'>[]=user.role==='traffic'?['traffic','wrapup']:user.role==='account'?['account']:['approval'];
  kinds.forEach((kind,slot)=>{
   const age=[.5,2,6,18,30,60,90][(index+slot*2)%7],start=now.getTime()-age*hour,id=900000+(++serial);
   const stage:Stage=kind==='traffic'?'pending':kind==='account'?'completed':'active';
   const phase:Phase=kind;
   const deadline=iso(start+(age>24?48:24)*hour);
   const brief:Brief={...original,id,briefNumber:String(id),demoKey:'analytics-pending-'+id,title:(kind==='approval'?'בדיקת תוצרים':kind==='traffic'?'בריף שממתין לבדיקה':kind==='wrapup'?'תוצרים שממתינים למסירה':'המשך טיפול מול הלקוח')+' · '+original.client,stage,round:1,deadline,work:'waiting',roleWork:Object.fromEntries(original.roles.map(role=>[role,'waiting'])),messages:[],history:[],memberSummaries:[],roundApprovals:[]};
   const responses:ResponseItem[]=[{key:'demo-pending:'+id,kind,...identity(s,user.id),round:1,start:iso(start)}];
   if(index%2===0)responses.push({key:'demo-pending-message:'+id,kind:'message',...identity(s,user.id),round:1,start:iso(start+age*.25*hour),text:'אפשר לבדוק את החומרים ולחזור עם התייחסות?'});
   records[id]={sessions:[],responses,events:[{at:iso(start-2*hour),round:1,stage:'draft',phase:'draft',deadline,kind:'created'},{at:iso(start),round:1,stage,phase,deadline,kind:'change',...(kind==='account'?{finished:true}:{})}]};
   briefs.push(brief);
  });
 });
 return {version:1,since:anchor.toISOString(),records,demoBriefs:briefs};
}

export interface SessionSlice extends WorkSession {briefId:number;hours:number;day:string;}
export interface BriefMetric {brief:Brief;record:MetricRecord;state:FlowPoint;hours:number;roundHours:number;returns:number;finishes:FlowPoint[];lateFinishes:FlowPoint[];originalLate:number;overdue:boolean;deadlineChanges:number;freezeCount:number;phaseHours:Record<Phase,number>;slices:SessionSlice[];}
export interface PersonMetric {id:string;name:string;role:string;hours:number;briefs:number;rounds:number;active:number;daily:Record<string,number>;monthly:Record<string,number>;activeDays:number;briefsPerDay:number;averageHours:number;medianHours:number;averageRounds:number;followupHours:number;}
export function splitSession(w:WorkSession,briefId:number,start:number,end:number):SessionSlice[]{
 const out:SessionSlice[]=[];let cursor=Math.max(start,parseTime(w.start));const finish=Math.min(end,w.end?parseTime(w.end):end);
 if(!Number.isFinite(cursor)||!Number.isFinite(finish)||finish<=cursor)return out;
 while(cursor<finish){const tomorrow=new Date(cursor);tomorrow.setHours(0,0,0,0);tomorrow.setDate(tomorrow.getDate()+1);const until=Math.min(finish,tomorrow.getTime());out.push({...w,briefId,day:dayKey(cursor),hours:(until-cursor)/hour});cursor=until;}
 return out;
}
const emptyPhases=():Record<Phase,number>=>({draft:0,traffic:0,returned:0,execution:0,approval:0,wrapup:0,account:0,frozen:0,closed:0});
export function buildAnalytics(s:DemoState,store:AnalyticsStore,f:AnalyticsFilters,now=Date.now()){
 const {start,end,valid}=rangeLimits(f.from,f.to,now),org=s.organization;
 const allowedMember=(id:string)=>(f.member==='all'||id===f.member)&&(!f.profession||s.members.some(m=>m.id===id&&m.role===f.profession))&&(f.team==='all'||org?.users.some(u=>u.memberId===id&&u.teamId===f.team));
 const rows:BriefMetric[]=[];
 if(valid&&end>start)for(const brief of store.demoBriefs||s.briefs){
  if(brief.splitIds?.length||f.client!=='all'&&brief.client!==f.client||f.department!=='all'&&brief.department!==f.department||f.traffic!=='all'&&(brief.trafficId||'traffic')!==f.traffic||f.account!=='all'&&(brief.accountId||'account')!==f.account)continue;
  const record=store.records[brief.id];if(!record)continue;
  const events=record.events.filter(e=>parseTime(e.at)<end).sort((a,b)=>parseTime(a.at)-parseTime(b.at));if(!events.length)continue;
  const participants=new Set([...record.sessions.map(w=>w.memberId),...Object.values(brief.assignees)]);
  if((f.member!=='all'||f.team!=='all')&&![...participants].some(allowedMember))continue;
  const slices=record.sessions.filter(w=>allowedMember(w.memberId)).flatMap(w=>splitSession(w,brief.id,start,end));
  if(f.workedOnly&&!slices.length)continue;
  const phaseHours=emptyPhases();let activeInPeriod=false;
  events.forEach((e,i)=>{const left=Math.max(start,parseTime(e.at)),right=Math.min(end,i+1<events.length?parseTime(events[i+1].at):end);if(right>left){phaseHours[e.phase]+=(right-left)/hour;if(e.phase!=='closed')activeInPeriod=true;}});
  const inRange=(e:FlowPoint)=>parseTime(e.at)>=start&&parseTime(e.at)<end;
  if(!activeInPeriod&&!slices.length&&!events.some(e=>e.kind!=='baseline'&&inRange(e))&&!(record.responses||[]).some(r=>parseTime(r.start)<end&&(!r.end||parseTime(r.end)>=start)))continue;
  const latestFinishes=new Map<number,FlowPoint>();events.filter(e=>e.finished).forEach(e=>latestFinishes.set(e.round,e));
  const finishes=[...latestFinishes.values()].filter(inRange),lateFinishes=finishes.filter(e=>Number.isFinite(parseTime(e.deadline))&&parseTime(e.at)>parseTime(e.deadline));
  const originalLate=finishes.filter(e=>{const first=events.find(x=>x.round===e.round&&x.stage==='active'&&x.deadline)||events.find(x=>x.round===e.round&&x.deadline);return first&&parseTime(e.at)>parseTime(first.deadline);}).length;
  const state=events.at(-1)!,overdue=['active','pending','returned'].includes(state.stage)&&Number.isFinite(parseTime(state.deadline))&&parseTime(state.deadline)<end;
  const metric={brief,record,state,slices,hours:slices.reduce((n,w)=>n+w.hours,0),roundHours:slices.filter(w=>w.round>1).reduce((n,w)=>n+w.hours,0),returns:events.filter(e=>e.returned&&inRange(e)).length,finishes,lateFinishes,originalLate,overdue,deadlineChanges:events.filter(e=>e.deadlineChanged&&inRange(e)).length,freezeCount:events.filter(e=>e.frozenStarted&&inRange(e)).length,phaseHours};
  if(f.focus&&f.focus!=='all'&&!(f.focus==='late'&&(metric.overdue||metric.lateFinishes.length)||f.focus==='returned'&&metric.returns>0||f.focus==='followup'&&metric.state.round>1||f.focus==='frozen'&&metric.freezeCount>0))continue;
  rows.push(metric);
 }
 const slices=rows.flatMap(r=>r.slices),people:PersonMetric[]=[];
 for(const id of new Set(slices.map(w=>w.memberId).concat(rows.flatMap(r=>Object.values(r.brief.assignees)).filter(allowedMember)))){
  const mine=slices.filter(w=>w.memberId===id),member=s.members.find(m=>m.id===id),daily:Record<string,number>={},monthly:Record<string,number>={};
  for(const w of mine){daily[w.day]=(daily[w.day]||0)+w.hours;monthly[w.day.slice(0,7)]=(monthly[w.day.slice(0,7)]||0)+w.hours;}
  const ids=[...new Set(mine.map(w=>w.briefId))],hours=mine.reduce((n,w)=>n+w.hours,0),activeDays=Object.keys(daily).length;
  const durations=ids.map(id=>mine.filter(w=>w.briefId===id).reduce((n,w)=>n+w.hours,0)).sort((a,b)=>a-b),mid=Math.floor(durations.length/2);
  people.push({id,name:member?.name||mine[0]?.name||id,role:member?.role||mine[0]?.roles.join(' · ')||'',hours,briefs:ids.length,rounds:new Set(mine.map(w=>w.briefId+':'+w.round)).size,active:rows.filter(r=>r.state.stage==='active'&&Object.values(r.brief.assignees).includes(id)).length,daily,monthly,activeDays,briefsPerDay:activeDays?new Set(mine.map(w=>w.briefId+':'+w.day)).size/activeDays:0,averageHours:ids.length?hours/ids.length:0,medianHours:durations.length?(durations.length%2?durations[mid]:(durations[mid-1]+durations[mid])/2):0,averageRounds:ids.length?ids.reduce((n,id)=>n+(rows.find(r=>r.brief.id===id)?.state.round||1),0)/ids.length:0,followupHours:mine.filter(w=>w.round>1).reduce((n,w)=>n+w.hours,0)});
 }
 people.sort((a,b)=>a.name.localeCompare(b.name,'he'));
 const clients=[...new Set(rows.map(r=>r.brief.client))].map(name=>{const items=rows.filter(r=>r.brief.client===name);return {name,count:items.length,hours:items.reduce((n,r)=>n+r.hours,0),rounds:items.reduce((n,r)=>n+r.state.round,0)/items.length,one:items.filter(r=>r.state.round===1).length,two:items.filter(r=>r.state.round===2).length,three:items.filter(r=>r.state.round>=3).length,returned:items.filter(r=>r.returns).length,late:items.filter(r=>r.overdue||r.lateFinishes.length).length};}).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'he'));
 const sessions=rows.flatMap(r=>r.record.sessions.filter(w=>allowedMember(w.memberId)&&parseTime(w.start)<end&&(!w.end||parseTime(w.end)>start)).map(w=>({...w,briefId:r.brief.id})));
 const byMember=new Map<string,typeof sessions>();for(const w of sessions){const group=byMember.get(w.memberId)||[];group.push(w);byMember.set(w.memberId,group);}
 let overlaps=0;for(const group of byMember.values()){group.sort((a,b)=>parseTime(a.start)-parseTime(b.start));let ends:number[]=[];for(const w of group){const left=Math.max(start,parseTime(w.start)),right=Math.min(end,w.end?parseTime(w.end):end);ends=ends.filter(until=>until>left);overlaps+=ends.length;ends.push(right);}}

 const hours=slices.reduce((n,w)=>n+w.hours,0),finishes=rows.flatMap(r=>r.finishes),measurable=finishes.filter(e=>Number.isFinite(parseTime(e.deadline))),lateFinishes=rows.reduce((n,r)=>n+r.lateFinishes.length,0);
 const totals={briefs:rows.length,hours,delivered:finishes.length,closed:rows.filter(r=>r.record.events.some(e=>e.closed&&parseTime(e.at)>=start&&parseTime(e.at)<end)).length,late:rows.filter(r=>r.overdue||r.lateFinishes.length).length,overdue:rows.filter(r=>r.overdue).length,returned:rows.filter(r=>r.returns).length,returns:rows.reduce((n,r)=>n+r.returns,0),onTime:measurable.length?(measurable.length-lateFinishes)/measurable.length:null,measurable:measurable.length,lateFinishes,originalLate:rows.reduce((n,r)=>n+r.originalLate,0),roundHours:rows.reduce((n,r)=>n+r.roundHours,0),rounds:rows.length?rows.reduce((n,r)=>n+r.state.round,0)/rows.length:0};
 const phases=(Object.keys(PHASES) as Phase[]).filter(p=>!['closed','draft'].includes(p)).map(phase=>{const items=rows.filter(r=>r.phaseHours[phase]>0),hours=items.reduce((n,r)=>n+r.phaseHours[phase],0);return {phase,label:PHASES[phase],hours,count:items.length,average:items.length?hours/items.length:0};});
 const buckets=new Map<string,{date:string;hours:number;delivered:number;returns:number}>();
 const bucket=(date:string)=>{if(!buckets.has(date))buckets.set(date,{date,hours:0,delivered:0,returns:0});return buckets.get(date)!;};
 const floor=valid?Math.max(start,parseTime(store.since)):end;
 if(Number.isFinite(floor)&&end>floor){const d=new Date(floor);d.setHours(0,0,0,0);for(let n=0;d.getTime()<end&&n<3700;n++,d.setDate(d.getDate()+1))bucket(dayKey(d));}
 slices.forEach(w=>bucket(w.day).hours+=w.hours);rows.forEach(r=>{r.finishes.forEach(e=>bucket(dayKey(e.at)).delivered++);r.record.events.filter(e=>e.returned&&parseTime(e.at)>=start&&parseTime(e.at)<end).forEach(e=>bucket(dayKey(e.at)).returns++);});
 const missingHistory=rows.filter(r=>r.record.events[0]?.kind==='baseline').length,longSessions=sessions.filter(w=>(Math.min(end,w.end?parseTime(w.end):end)-Math.max(start,parseTime(w.start)))/hour>12).length;
 return {rows,people,clients,totals,phases,trend:[...buckets.values()].sort((a,b)=>a.date.localeCompare(b.date)),quality:{missingHistory,overlaps,longSessions,openSessions:sessions.filter(w=>!w.end).length,withoutTime:rows.filter(r=>!r.slices.length).length,missingDeadline:rows.filter(r=>!r.state.deadline).length},start,end,valid};
}
export type AnalyticsResult=ReturnType<typeof buildAnalytics>;
export function profileAnalytics(s:DemoState,store:AnalyticsStore,f:AnalyticsFilters,selection:{kind:'person'|'client';id:string},now=Date.now()){
 if(store.demoBriefs){s={...s,briefs:store.demoBriefs};store={...store,demoBriefs:undefined};}
 const filters:AnalyticsFilters={focus:f.focus,from:f.from,to:f.to,department:f.department,client:'all',team:'all',member:'all',traffic:'all',account:'all'};
 const base=buildAnalytics(s,store,filters,now),user=selection.kind==='person'?s.organization?.users.find(u=>u.id===selection.id):undefined;
 let source=s;
 if(selection.kind==='client')filters.client=selection.id;
 else if(user?.role==='studioManager'){const teams=s.organization!.teams.filter(t=>t.kind==='studio'&&(t.managerId===user.id||t.id===user.teamId)).map(t=>t.id);const members=s.organization!.users.filter(u=>u.role==='studio'&&teams.includes(u.teamId)).map(u=>u.memberId);source={...s,briefs:s.briefs.filter(b=>Object.values(b.assignees).some(id=>members.includes(id)))};}
 else if(user?.memberId)filters.member=user.memberId;
 else if(user?.role==='account'){if(!user.active&&user.archive)source={...s,briefs:s.briefs.filter(b=>b.accountId===user.id||user.archive!.briefIds.includes(b.id))};else filters.account=user.id;}
 else if(user?.role==='traffic'){if(!user.active&&user.archive)source={...s,briefs:s.briefs.filter(b=>b.trafficId===user.id||user.archive!.briefIds.includes(b.id))};else filters.traffic=user.id;}
 else if(user&&['accountManager','trafficManager'].includes(user.role)){
  const members=s.organization!.users.filter(u=>u.teamId===user.teamId&&u.role===(user.role==='accountManager'?'account':'traffic')).map(u=>u.id);
  source={...s,briefs:s.briefs.filter(b=>members.includes(user.role==='accountManager'?b.accountId||'account':b.trafficId||'traffic'))};
 }else if(selection.kind==='person')source={...s,briefs:[]};
 const result=buildAnalytics(source,store,filters,now),responses=analyzeResponses(selection.kind==='person'?(user?base:{...base,rows:[]}):result,'all',user?.id||'all');
 const personal=user?.memberId?result.people.find(p=>p.id===user.memberId):undefined;
 return {base,result,responses,user,personal};
}
export function aggregateTrend(rows:AnalyticsResult['trend'],group:'day'|'month'){if(group==='day')return rows;const map=new Map<string,AnalyticsResult['trend'][number]>();for(const r of rows){const key=r.date.slice(0,7),v=map.get(key)||{date:key,hours:0,delivered:0,returns:0};v.hours+=r.hours;v.delivered+=r.delivered;v.returns+=r.returns;map.set(key,v);}return [...map.values()];}
export function csvText(rows:(string|number)[][]){return '\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');}

export function distribution(values:number[]){const a=values.filter(n=>Number.isFinite(n)&&n>=0).sort((a,b)=>a-b),mid=Math.floor(a.length/2);return {count:a.length,mean:a.length?a.reduce((n,x)=>n+x,0)/a.length:0,median:a.length?(a.length%2?a[mid]:(a[mid-1]+a[mid])/2):0,p90:a.length?a[Math.max(0,Math.ceil(a.length*.9)-1)]:0};}
export function analyzeResponses(result:AnalyticsResult,kind:ResponseKind|'all'='all',person='all',threshold=24){
 const {start,end}=result;
 const all=result.rows.flatMap(row=>(row.record.responses||[]).map(item=>({...item,briefId:row.brief.id,brief:row.brief})));
 const relevant=all.filter(r=>(kind==='all'||r.kind===kind)&&(person==='all'||r.personId===person)&&parseTime(r.start)<end&&(!r.end||parseTime(r.end)>=start));
 const completed=relevant.filter(r=>r.end&&parseTime(r.end)<end&&r.outcome==='handled'&&!r.baseline).map(r=>({...r,hours:(parseTime(r.end!)-parseTime(r.start))/hour}));
 const pending=relevant.filter(r=>!r.end||parseTime(r.end)>=end).map(r=>({...r,hours:(end-parseTime(r.start))/hour}));
 const groups=[...new Set(relevant.map(r=>r.kind+'|'+r.personId))].map(key=>{const example=relevant.find(r=>r.kind+'|'+r.personId===key)!,done=completed.filter(r=>r.kind===example.kind&&r.personId===example.personId),open=pending.filter(r=>r.kind===example.kind&&r.personId===example.personId);return {key,kind:example.kind,personId:example.personId,name:example.name,role:example.role,stats:distribution(done.map(r=>r.hours)),pending:open.length,oldest:Math.max(0,...open.map(r=>r.hours)),returned:done.filter(r=>r.decision==='returned').length};}).sort((a,b)=>a.kind.localeCompare(b.kind)||a.name.localeCompare(b.name,'he'));
 const lifecycle=result.rows.flatMap(r=>{const first=r.record.events.find(e=>e.kind==='created'),closed=r.record.events.filter(e=>e.closed&&parseTime(e.at)>=start&&parseTime(e.at)<end).at(-1);return first&&closed?[{briefId:r.brief.id,title:r.brief.client+' · '+r.brief.title,hours:(parseTime(closed.at)-parseTime(first.at))/hour}]:[];});
 return {completed,pending,groups,stats:distribution(completed.map(r=>r.hours)),late:pending.filter(r=>r.hours>threshold),lifecycle,lifecycleStats:distribution(lifecycle.map(r=>r.hours)),unknown:relevant.filter(r=>r.baseline&&r.end&&parseTime(r.end)<end).length};
}
