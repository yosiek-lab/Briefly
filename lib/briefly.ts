import {trafficReminderTargets, type TrafficReminderKind} from './traffic-reminders.ts';
import {reconcileWorkflowNotifications} from './notification-policy.ts';
import {isSystemMessage,isRoundSummaryMessage,messageTargets,messageResolvedFor,resolveMessageFor as resolveMessageRecipient,normalizeSystemMessage} from './message-rules.ts';
export {isSystemMessage,isRoundSummaryMessage,messageTargets,messageResolvedFor} from './message-rules.ts';
import {initializeAnalytics,collectAnalytics,preserveDemoScenario,type DemoScenario,type AnalyticsStore} from './analytics.ts';
import {installProfilePhotos,DEMO_PORTRAITS,EXTRA_DEMO_PORTRAITS,DEMO_PORTRAIT_SRC,DEMO_PORTRAIT_SRC_2,userInitials,userColor} from './user-appearance.ts';
import {validAppearance,defaultUserAppearance,PASTEL_APPEARANCE,reviewedDashboardAppearance,configuredUserAppearance,type DashboardAppearance} from './dashboard-appearance.ts';
export type UserId = string;
export type WorkStatus = 'waiting' | 'working' | 'done';
export type Stage = 'draft' | 'pending' | 'returned' | 'placement' | 'active' | 'completed' | 'closed';
export type Department = string;
export interface Message { recipientGroup?:boolean; assistantSeenBy?:UserId[]; channel?:'chat'|'assistant'|'internal'; workflow?:{type:string;scope?:string;target?:string;value?:string};  summaryRef?:{memberId:string;role:string;round:number;chatId?:string;approval?:boolean}; noticeContext?:{type:'assignment'|'traffic'|'account'|'freeze'|'revision'|'studio-correction'|'brief-approval'|'member-summary'|'summary-approval';role?:string;target?:string;frozen?:boolean;submittedAt?:string}; infoRecipients?:UserId[]; replyRecipient?:string; originalRecipient?:string; originalRecipients?:string[]; recipients?:string[]; resolutions?:Record<string,string>; replyTo?:string; resolvedBy?:UserId; resolvedAt?:string; system?:boolean; kind?:'round-summary'|'brief-return'|'work-notice'|'revision-return'|'member-status'|'brief-assignment'|'brief-receipt'|'info-notice'|'member-summary'; memberId?:string; memberName?:string; memberRole?:string; round?:number; workStatus?:WorkStatus; id:string; author:UserId; recipient:string; text:string; time:string; resolved:boolean; }
// Round summaries live in the brief. Recognize old generated summary messages too.
export function personalAttention(briefs:Brief[],viewer:UserId){
 const aliases=[viewer,userMember(viewer)].filter(Boolean);
 return briefs.flatMap(brief=>brief.messages.filter(m=>!m.channel&&m.kind!=='brief-return'&&m.kind!=='revision-return'&&m.noticeContext?.type!=='brief-approval'&&m.noticeContext?.type!=='studio-correction'&&m.kind!=='brief-receipt'&&m.kind!=='brief-assignment'&&m.id!==brief.revision?.notificationId&&!isSystemMessage(m)&&!isRoundSummaryMessage(m)&&!aliases.includes(m.author)&&messageTargets(m).some(id=>aliases.includes(id)&&!messageResolvedFor(m,id))).map(message=>({brief,message}))).sort((a,b)=>Date.parse(b.message.time)-Date.parse(a.message.time));
}
export function resolveMessageFor(m:Message,viewer:UserId,time=new Date().toISOString()){
 const target=messageTargets(m).find(id=>id===viewer||id===userMember(viewer));
 return target?resolveMessageRecipient(m,target,time):m;
}
export interface History { time:string; text:string; }
export interface SummaryApproval {role:string;reviewer:string;status:'pending'|'approved'|'changes';sentAt:string;decidedAt?:string;note?:string;}
export interface MemberCompletion {note?:string;info?:UserId[];approval?:SummaryApproval;sentAt?:string;needsReview?:boolean;memberId:string;name:string;role:string;round:number;performed:string;sent:string;links:string;savedAt:string;}
export interface Completion {recipientName?:string;authorId?:UserId;memberSummaries?:MemberCompletion[];round:number;team:string;performed:string;sent:string;links:string;notes:string;finishedAt:string;}
export interface ApprovalState {status:'pending'|'changes'|'approved';reviewer:string;sentAt:string;changesAt?:string;approvedAt?:string;note?:string;targets?:string[];}
export interface StudioReview {status:'pending'|'changes'|'approved';reviewer:string;performed:string;materials:string;attachments:{name:string;url:string}[];feedback:string;submittedAt:string;decisionAt?:string;}
export type AccountId = string;
export type TrafficId = string;
export type TrafficScope = TrafficId | 'all';
export interface CompletionRequest {text:string;requestedBy:UserId;requestedAt:string;resubmittedAt?:string;}
export interface TrafficDraft {assign:Record<string,string>;plans:Record<string,{date:string;beforeId?:number}>;note?:string;savedAt:string;savedBy:UserId;}
export interface Brief { rowDept?:'קריאייטיב'|'סושיאל'|'סטודיו'|'סטודיו AI'; actions?:string[]; rtm?:boolean; quickFix?:boolean; topic?:string; directions?:number; association?:'קריאייטיב'|'סושיאל'; roleLabels?:Record<string,string>; trafficDraft?:TrafficDraft; parallelCompletion?:boolean; approvalOf?:string[]; partTasks?:Record<string,string>; partMaterials?:Record<string,string>; partApprovers?:Record<string,string[]>; partInformed?:Record<string,string[]>; informed?:string[]; informedAssignments?:Record<string,string>; approvals?:Record<string,ApprovalState>; memberPlanDates?:Record<string,string>; priorityMove?:{id:string;memberId:string}; workflowValues?:Record<string,Record<string,string>>;completionRequest?:CompletionRequest; placementNoticeDismissed?:boolean; customValues?:Record<string,string>; roundApprovals?:RoundApproval[]; trafficId?:TrafficId; trafficOverride?:boolean; briefNumber?:string; priorityDate?:string; accountId?:AccountId; memberSummaries?:MemberCompletion[]; approvers?:string[];approverAssignments?:Record<string,string>; demoKey?:string;studioReview?:StudioReview; approvedUpdate?:{approvedAt:string;changes:{label:string;before:string;after:string}[]}; completion?:Completion; completionHistory?:Completion[]; revision?:BriefRevision; freezeReason?:string; updateSeen?:string[]; id:number; parentId?:number; splitIds?:number[]; client:string; title:string; background:string; task:string; deliverables:string; materials:string; deadline:string; department:Department; roles:string[]; roleTasks:Record<string,string>; assignees:Record<string,string>; roleWork?:Record<string,WorkStatus>; stage:Stage; work:WorkStatus; frozen:boolean; updated:boolean; round:number; request:string; previousSummary:string; feedback:string; priority:number; messages:Message[]; history:History[]; }
export type BriefContent=Pick<Brief,'briefNumber'|'client'|'title'|'background'|'task'|'deliverables'|'materials'|'deadline'|'department'|'roles'|'roleTasks'|'approvers'|'informed'|'customValues'>;
export interface BriefRevision {approvalRequired?:boolean;completionRequest?:CompletionRequest;content:BriefContent; status:'draft'|'pending'|'returned'; feedback:string; submittedAt:string; notificationId?:string;}
export interface Member { workflowValues?:Record<string,Record<string,string>>;id:string; name:string; role:string; active:boolean; reason:string; notes:string; absences:{type:string; from:string; to:string; note:string}[]; }
export interface DemoState {demoTrafficThread1?:boolean;demoTrafficSystemNotices1?:boolean;demoTrafficStackExample1?:boolean;demoTrafficStackExample2?:boolean;demoApproversTrimmed1?:boolean;demoTrafficAttentionExtra1?:boolean;demoStoryTimes1?:boolean;demoManagerApproversSeeded2?:boolean;demoDailyDistributionVersion?:number;demoTrafficRemindersSeeded?:boolean;demoTrafficBalanceVersion?:number;demoTrafficMessagesCurated?:boolean;workPlanSeparated?:boolean;oversightChatsSeeded?:boolean;oversightExamplesSeeded?:boolean;demoPriorityMixSeeded?:boolean;demoWorkTimesRepaired?:boolean; workloadExamplesSeeded?:boolean; reviewDemoSeeded?:boolean; returnedSeen?:Record<string,string[]>; studioExamplesSeeded?:boolean; creativeExamplesSeeded?:boolean; demoScenario?:DemoScenario; analytics?:AnalyticsStore; organization?:Organization; audit?:AuditEvent[]; dismissedAssistant?:Record<string,string[]>; demoRoundChatSeeded?:boolean; demoAttentionSeeded?:boolean; trafficSeen?:Record<string,string[]>; completedSeen?:Record<string,string[]>; memberOrders?:Record<string,number[]>; statusChatBackfilled?:boolean; deadlineRefresh?:string; demoScheduleSnapshot?:Record<string,{deadline:string;priorityDate?:string;revisionDeadline?:string;manualDeadline?:boolean;manualPriority?:boolean;manualRevision?:boolean}>; demoAbsenceSnapshot?:Record<string,{from:string;to:string;manual?:boolean}>; version:1; briefs:Brief[]; members:Member[]; nextId:number; pendingSeen:string; }
export const USERS:Record<UserId,{name:string;full:string;role:string;letter:string;color:string}> = {traffic2:{name:'דנה לוין',full:'דנה לוין',role:'טראפיק',letter:'ד',color:'#b5d4ff'},trafficManager:{name:'מיכל רז',full:'מיכל רז',role:'מנהלת טראפיק',letter:'מ',color:'#e1c9ee'},account2:{name:'נועה לוי',full:'נועה לוי',role:'תקציבאית',letter:'נ',color:'#f5d3b5'},manager:{name:'יעל כהן',full:'יעל כהן',role:'מנהלת לקוחות',letter:'י',color:'#e1c9ee'},traffic:{name:'מאיה רוזן',full:'מאיה רוזן',role:'טראפיק',letter:'מ',color:'#d2f477'},account:{name:'רעות ברק',full:'רעות ברק',role:'תקציבאית',letter:'ר',color:'#b5d4ff'},art:{name:'יניב אשואל',full:'יניב אשואל',role:'ארט',letter:'י',color:'#d4bff7'},copy:{name:'דניאל גולן',full:'דניאל גולן',role:'קופירייטרים',letter:'ד',color:'#ffd5a5'}};
export const ACCOUNTS:AccountId[]=['account','account2'];
// Demo-only client permissions and default routing. Account portfolios may overlap.
export const CLIENTS:{name:string;traffic:TrafficId;accounts:AccountId[]}[]=[
 {name:'נובה מרקט',traffic:'traffic',accounts:['account']},
 {name:'לומינה',traffic:'traffic',accounts:['account']},
 {name:'דיסקונט',traffic:'traffic',accounts:['account']},
 {name:'פרונטו קפה',traffic:'traffic',accounts:['account2']},
 {name:'בזק',traffic:'traffic2',accounts:['account2']},
 {name:'שטראוס',traffic:'traffic2',accounts:['account2']},
 {name:'פלאפון',traffic:'traffic2',accounts:['account']},
 {name:'לוגיטק פתרונות',traffic:'traffic2',accounts:['account2']},
] satisfies {name:string;traffic:TrafficId;accounts:AccountId[]}[];
export const TRAFFICS:TrafficId[]=['traffic','traffic2'];
// Each client belongs to one account manager (no overlap); the org keeps the same split.
const CLIENT_OWNER:Record<string,AccountId>={'נובה מרקט':'account','לומינה':'account','דיסקונט':'account','פלאפון':'account','בזק':'account2','שטראוס':'account2','פרונטו קפה':'account2','לוגיטק פתרונות':'account2'};
export function accountClients(account:AccountId){return CLIENTS.filter(c=>(c.accounts as AccountId[]).includes(account)).map(c=>c.name);}
export function clientTraffic(client:string):TrafficId{return CLIENTS.find(c=>c.name===client)?.traffic||'traffic';}
export function briefTraffic(b:Brief):TrafficId{return b.trafficId||clientTraffic(b.client);}
export function isTraffic(actor:UserId){return ['traffic','trafficManager'].includes(userRole(actor));}
export function canHandleTraffic(b:Brief,actor:UserId){
 if(!userActive(actor))return false;
 const org=currentOrganization,user=org?.users.find(u=>u.id===actor),permissions=org&&user?effectivePermissions(org,user):[];
 if(isTraffic(actor))return briefTraffic(b)===actor||permissions.includes('overviewAct')&&(userRole(actor)==='trafficManager'||permissions.includes('overview'));
 if(userRole(actor)!=='studioManager'||!permissions.includes('overviewAct'))return false;
 const teamIds=org?.teams.filter(t=>t.kind==='studio'&&t.managerId===actor).map(t=>t.id)||[];
 return Object.values(b.assignees).some(id=>org?.users.some(u=>u.memberId===id&&u.role==='studio'&&teamIds.includes(u.teamId)))||Object.values(b.approverAssignments||{}).includes(userMember(actor))||b.studioReview?.reviewer===userMember(actor);
}
function requireTraffic(s:DemoState,id:number,actor?:UserId):UserId{const b=s.briefs.find(b=>b.id===id);if(!b)throw new Error('הבריף לא נמצא.');const who=actor||briefTraffic(b);requirePermission(s,who,'view');if(!canHandleTraffic(b,who))throw new Error('הבריף מטופל אצל טראפיקית אחרת.');return who;}
export function trafficBriefs(s:DemoState,scope:TrafficScope){return s.briefs.filter(b=>scope==='all'||briefTraffic(b)===scope);}
export function trafficPendingKey(b:Brief){return `${b.id}:${b.history.length}`;}
function trafficPending(b:Brief){return (!b.splitIds?.length&&b.stage==='pending')||b.revision?.status==='pending';}
export function unreadTrafficBriefs(s:DemoState,scope:TrafficScope,viewer:UserId){return trafficBriefs(s,scope).filter(b=>trafficPending(b)&&!(s.trafficSeen?.[canActOnBrief(s,viewer,b)?viewer:briefTraffic(b)]||[]).includes(trafficPendingKey(b)));}
export function markTrafficSeen(s:DemoState,scope:TrafficScope,viewer:UserId,view:'all'|'pending'='all'):DemoState{return {...s,trafficSeen:{...s.trafficSeen,[viewer]:[...new Set([...(s.trafficSeen?.[viewer]||[]),...trafficBriefs(s,scope).filter(b=>trafficPending(b)&&(view==='all'||b.stage==='pending')&&canActOnBrief(s,viewer,b)).map(trafficPendingKey)])]}};}
// Keep historical authors; route outstanding requests and future actions to the current owner.
function routeTraffic(b:Brief,trafficId:TrafficId):Brief{const old=briefTraffic(b);return {...b,trafficId,completion:b.completion?{authorId:'traffic',...b.completion}:undefined,completionHistory:b.completionHistory?.map(c=>({authorId:'traffic',...c})),approverAssignments:Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([role,id])=>[role,role==='טראפיק'?trafficId:id])),messages:b.messages.map(m=>!m.resolved&&(m.recipient===old||m.recipient==='traffic')?{...m,recipient:trafficId}:m)};}
function ensureTrafficOwners(s:DemoState):DemoState{return {...s,trafficSeen:s.trafficSeen||{traffic:(s.pendingSeen||'').split('|').filter(Boolean)},briefs:s.briefs.map(b=>b.trafficId?b:routeTraffic(b,clientTraffic(b.client)))};}
function routeDraft(draft:Brief,existing?:Brief):Brief{return routeTraffic({...draft,trafficId:existing?briefTraffic(existing):undefined,trafficOverride:existing?.trafficOverride||false},existing&&(existing.trafficOverride||existing.client===draft.client)?briefTraffic(existing):clientTraffic(draft.client));}
function validateClient(draft:Brief,existing?:Brief){if(!accountClients(briefAccount(draft)).includes(draft.client))throw new Error('יש לבחור לקוח מתוך רשימת הלקוחות של ניהול הלקוח.');}
// A draft that was never sent can be thrown away by whoever may edit it.
export function discardBriefDraft(s:DemoState,id:number,actor:UserId):DemoState{const b=s.briefs.find(x=>x.id===id);if(!b)return s;if(b.stage!=='draft'||!canManageBrief(b,actor))throw new Error('אין הרשאה למחוק את הבריף');return {...s,briefs:s.briefs.filter(x=>x.id!==id)};}
export function saveBriefDraft(s:DemoState,draft:Brief,actor:UserId):DemoState{requirePermission(s,actor,s.briefs.some(b=>b.id===draft.id)?'edit':'create');const existing=s.briefs.find(b=>b.id===draft.id);if(!canManageBrief(existing||draft,actor))throw new Error('אין הרשאה לעריכת הבריף');if(draft.client)validateClient(draft,existing);const saved=routeDraft({...draft,stage:'draft'},existing);return {...s,nextId:Math.max(s.nextId,draft.id+1),briefs:existing?s.briefs.map(b=>b.id===saved.id?saved:b):[...s.briefs,saved]};}
export function transferTraffic(s:DemoState,id:number,target:TrafficId,actor:UserId):DemoState{
 requirePermission(s,actor,'transferTraffic');if(userRole(actor)!=='trafficManager')throw new Error('רק מנהלת הטראפיק יכולה להעביר בריף בין טראפיקיות.');
 requireTraffic(s,id,actor);
 if(!TRAFFICS.includes(target))throw new Error('יש לבחור טראפיקית.');
 const b=s.briefs.find(b=>b.id===id);if(!b)throw new Error('הבריף לא נמצא.');if(briefTraffic(b)===target)return s;
 const text=USERS[actor].full+' העבירה את הטיפול בבריף מ'+USERS[briefTraffic(b)].full+' ל'+USERS[target].full+'.';
 const moved={...routeTraffic(b,target),trafficOverride:true,history:[...b.history,log(text)]};
 const next=sendSystemMessage({...s,briefs:s.briefs.map(x=>x.id===id?moved:x)},id,actor,target,text);
 return sendInfoNotice(next,id,actor,[target,briefAccount(b),...Object.values(b.assignees).map(memberUser)],'הטראפיק בבריף השתנתה ל'+USERS[target].full+'.',{type:'traffic',target});
}
export function briefAccount(b:Brief):AccountId{return b?.accountId||'account';}
export function displayBriefNumber(b:Brief):string{return b.briefNumber?.trim()||String(b.id);}
export function completedKey(b:Brief):string{return `${b.id}:${b.round}:${b.completion?.finishedAt||'completed'}`;}
export function unreadCompletedBriefs(s:DemoState,account:AccountId,viewer:string=account):Brief[]{const seen=new Set(s.completedSeen?.[viewer]||[]);return s.briefs.filter(b=>briefAccount(b)===account&&b.stage==='completed'&&!b.splitIds?.length&&!seen.has(completedKey(b)));}
export function markCompletedSeen(s:DemoState,account:AccountId,viewer:string=account):DemoState{return {...s,completedSeen:{...s.completedSeen,[viewer]:[...new Set([...(s.completedSeen?.[viewer]||[]),...unreadCompletedBriefs(s,account,viewer).map(completedKey)])]}};}
export function returnedKey(b:Brief):string{const notice=b.messages.findLast(m=>m.kind==='brief-return'||m.kind==='revision-return'||/^(הבריף|העדכון) הוחזר להשלמות:/.test(m.text));return `${b.id}:${b.round}:${notice?.id||b.history.at(-1)?.time||''}:${returnInstructions(b)}`;}
export function unreadReturnedBriefs(s:DemoState,account:AccountId,viewer:string=account):Brief[]{const seen=new Set(s.returnedSeen?.[viewer]||[]);return s.briefs.filter(b=>briefAccount(b)===account&&!b.splitIds?.length&&(b.stage==='returned'||b.revision?.status==='returned')&&!seen.has(returnedKey(b)));}
export function markReturnedSeen(s:DemoState,account:AccountId,viewer:string=account):DemoState{return {...s,returnedSeen:{...s.returnedSeen,[viewer]:[...new Set([...(s.returnedSeen?.[viewer]||[]),...unreadReturnedBriefs(s,account,viewer).map(returnedKey)])]}};}
export function canManageBrief(b:Brief,actor:UserId){
 if(!userActive(actor))return false;if(actor===briefAccount(b))return true;
 const org=currentOrganization,u=org?.users.find(u=>u.id===actor);if(!org||!u||!effectivePermissions(org,u).includes('overviewAct'))return false;
 return u.role==='accountManager'?managedAccounts(actor).includes(briefAccount(b)):u.role==='account'&&effectivePermissions(org,u).includes('overview')&&org.users.some(p=>p.id===briefAccount(b)&&p.role==='account'&&p.teamId===u.teamId);
}
function ensureAccounts(s:DemoState):DemoState{return {...s,briefs:s.briefs.map(b=>{
 if(b.accountId)return b;
 const accountId:AccountId=['בזק','שטראוס','פרונטו קפה'].includes(b.client)?'account2':'account';
 return {...b,accountId,approverAssignments:Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([role,id])=>[role,id==='account'?accountId:id])),messages:b.messages.map(m=>({...m,recipient:!m.resolved&&m.recipient==='account'?accountId:m.recipient}))};
})};}
export function transferAccount(s:DemoState,id:number,target:AccountId,actor:UserId):DemoState{
 requirePermission(s,actor,'transferAccount');if(userRole(actor)!=='accountManager')throw new Error('רק מנהלת הלקוחות יכולה להעביר בריף בין תקציבאים.');
 if(!managedAccounts(actor).includes(target))throw new Error('יש לבחור תקציבאי/ת מתוך הצוות שלך.');
 const b=s.briefs.find(x=>x.id===id);if(!b)throw new Error('הבריף לא נמצא.');
 if(!canManageBrief(b,actor)||!accountClients(target).includes(b.client))throw new Error('ניהול הלקוח צריך להיות מורשה ללקוח ובצוות שלך.');
 if(briefAccount(b)===target)return s;
 const root=b.parentId||b.id,ids=s.briefs.filter(x=>x.id===root||x.parentId===root).map(x=>x.id);
 const next={...s,briefs:s.briefs.map(x=>{
  if(!ids.includes(x.id))return x;
  const old=briefAccount(x),text=USERS[actor].full+' העבירה את הבריף מניהולה של '+USERS[old].full+' לניהולה של '+USERS[target].full+'. התיקייה וסטטוס העבודה נשמרו.';
  return {...x,accountId:target,approverAssignments:Object.fromEntries(Object.entries(x.approverAssignments||{}).map(([role,person])=>[role,person===old?target:person])),messages:[...x.messages.map(m=>!m.resolved&&m.recipient===old?{...m,recipient:target}:m),{id:messageId(),author:actor,recipient:'all',system:true,text,time:new Date().toISOString(),resolved:true}],history:[...x.history,log(text)]};
 })};
 return ids.reduce((state,bid)=>{const current=state.briefs.find(x=>x.id===bid)!;return sendInfoNotice(state,bid,actor,[target,briefTraffic(current),...Object.values(current.assignees).map(memberUser)],'ניהול הלקוח בבריף השתנה ל'+USERS[target].full+'.',{type:'account',target});},next);
}
export const WORK:Record<WorkStatus,string>={waiting:'בהמתנה',working:'בעבודה',done:'הסתיים'};
export const DEPTS:Record<Department,string>={creative:'קריאייטיב',studio:'סטודיו',combined:'משולב'};
export const STAGES:Record<Stage,string>={draft:'טיוטה',pending:'ממתין לאישור טראפיק',returned:'ממתין להשלמות מניהול הלקוח',placement:'ממתין לאישור שיבוץ',active:'מאושר לעבודה',completed:'בוצע וממתין לסגירת תקציבאי/ת',closed:'נסגר סופית'};
export const STUDIO_ROLES=['סטודיו','טיפול תמונה','מושיין','דיגיטל · AI'];
export const ROLES=['ארט','קופירייטרים',...STUDIO_ROLES];
export const APPROVER_ROLES=[...ROLES,'מנהלת הסטודיו','מנהל קריאייטיב','תקציבאי/ת','טראפיק'];
export function allowedApproverRoles(department:Department):string[]{return department==='studio'?['ארט','קופירייטרים','מנהל קריאייטיב','מנהלת הסטודיו']:department==='creative'?['מנהל קריאייטיב']:APPROVER_ROLES;}
// A creative director may also be tasked in creative work; then the brief needs no creative director approval.
export const ROLE_GROUPS=[{id:'creative',label:'קריאייטיב',roles:['ארט','קופירייטרים','מנהל קריאייטיב']},{id:'studio',label:'סטודיו',roles:STUDIO_ROLES}];
export function departmentGroups(department:Department){const custom=currentOrganization?.briefDepartments?.find(d=>d.id===department);return custom?[{id:custom.id,label:custom.name,roles:[...new Set(currentOrganization!.users.filter(u=>u.memberId&&custom.memberIds.includes(u.memberId)).map(u=>u.job||ORG_ROLES[u.role]))]}]:ROLE_GROUPS.filter(g=>department==='combined'||g.id===department);}
// Roles that can receive a brief for information when a creative director performs it.
export const INFORMED_ROLES=['ארט','קופירייטרים'];
export function directorPerforms(b:Pick<Brief,'roles'>){return b.roles.includes('מנהל קריאייטיב');}
// Who may receive a brief for information: in a creative brief, art and copy when a creative director performs it;
// in a studio brief, anyone who could approve it. Roles chosen to perform or approve already receive the brief.
const STUDIO_INFORMED_ROLES=['ארט','קופירייטרים','מנהל קריאייטיב','מנהלת הסטודיו'];
export function informedOptions(b:Pick<Brief,'roles'|'department'|'approvers'>):string[]{
 const creative=['ארט','קופירייטרים','מנהל קריאייטיב'],options=b.department==='creative'?creative:b.department==='studio'?STUDIO_INFORMED_ROLES:b.department==='combined'?[...new Set([...creative,...STUDIO_INFORMED_ROLES])]:[];
 return options.filter(r=>!(b.approvers||[]).includes(r)&&!b.roles.includes(r));
}
export function allowedRoles(department:Department):string[]{return departmentGroups(department).flatMap(g=>g.roles);}
export function departmentMembers(department:Department):string[]|undefined{return currentOrganization?.briefDepartments?.find(d=>d.id===department)?.memberIds;}
export function briefTypeOptions(){return Object.entries(DEPTS).filter(([id])=>currentOrganization?.briefDepartments?.find(d=>d.id===id)?.enabled!==false);}
export function workflowFields(formId:string,department:Department){return (currentOrganization?.briefFields||[]).filter(f=>f.enabled&&(f.formId||'brief')===formId&&(!f.departments.length||f.departments.includes(department)));}
export function customBriefFields(department:Department){return workflowFields('brief',department);}
export function customFieldText(values:Record<string,string>|undefined){return Object.entries(values||{}).filter(([,v])=>v!=='').map(([id,v])=>(currentOrganization?.briefFields?.find(f=>f.id===id)?.label||id)+': '+v).join('\n');}
function validateCustomFields(b:Brief){for(const f of customBriefFields(b.department)){const value=b.customValues?.[f.id]?.trim()||'';if(f.required&&!value)throw new Error('יש להשלים את השדה '+f.label);if(value&&f.type==='number'&&!Number.isFinite(Number(value)))throw new Error('יש להזין מספר בשדה '+f.label);if(value&&f.type==='select'&&!f.options.includes(value))throw new Error('יש לבחור ערך תקין בשדה '+f.label);}}
function validateDepartmentAssignment(b:Brief,assign:Record<string,string>){const ids=departmentMembers(b.department);if(ids&&b.roles.some(r=>!!assign[r]&&!ids.includes(assign[r])))throw new Error('יש לשבץ אנשי צוות מתוך המחלקה של הבריף.');}

export function normalizeRoles(b:Brief):Brief{b={...b,approvers:b.approvers?.map(r=>r.replace('ניהול לקוח','תקציבאי/ת')),approverAssignments:Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([r,id])=>[r==='ניהול לקוח'?'תקציבאי/ת':r,id]))};const rename=(v:Record<string,any>)=>Object.fromEntries(Object.entries(v).map(([r,x])=>[r==='ביצועיסט'?'סטודיו':r,x]));b={...b,roles:b.roles.map(r=>r==='ביצועיסט'?'סטודיו':r),roleTasks:rename(b.roleTasks),assignees:rename(b.assignees),...(b.roleWork?{roleWork:rename(b.roleWork)}:{})};const allowed=allowedRoles(b.department),roles=[...new Set(b.roles)].filter(r=>allowed.includes(r));const selected=(values:Record<string,any>)=>Object.fromEntries(Object.entries(values).filter(([r])=>roles.includes(r)));const performs=roles.includes('מנהל קריאייטיב');const cleanApprovers=(list:string[]|undefined,dept:Department,partRoles:string[])=>[...new Set((list||[]).map(r=>r.split(' · ').at(-1)!).filter(r=>allowedApproverRoles(dept).includes(r)&&!(partRoles.includes('מנהל קריאייטיב')&&r==='מנהל קריאייטיב')))];
 // A combined brief keeps approvers and informed roles per part; each part goes to its own brief when it is split.
 let partApprovers:Record<string,string[]>|undefined,partInformed:Record<string,string[]>|undefined;
 if(b.department==='combined'){partApprovers={};partInformed={};for(const g of ROLE_GROUPS){const partRoles=roles.filter(r=>g.roles.includes(r)),dept=g.id as Department;const pa=cleanApprovers(b.partApprovers?b.partApprovers[g.id]:b.approvers,dept,partRoles);const options=informedOptions({roles:partRoles,department:dept,approvers:pa});partApprovers[g.id]=pa;partInformed[g.id]=[...new Set(b.partInformed?b.partInformed[g.id]||[]:b.informed||[])].filter(r=>options.includes(r));}}
 const approvers=partApprovers?[...new Set(Object.values(partApprovers).flat())]:cleanApprovers(b.approvers,b.department,performs?['מנהל קריאייטיב']:[]);const options=informedOptions({roles,department:b.department,approvers});const informed=partInformed?[...new Set(Object.values(partInformed).flat())]:[...new Set(b.informed||[])].filter(r=>options.includes(r));const informedAssignments=Object.fromEntries(Object.entries(b.informedAssignments||{}).filter(([r])=>informed.includes(r)));return {...b,partApprovers,partInformed,approvers,approverAssignments:Object.fromEntries(Object.entries(b.approverAssignments||{}).filter(([r])=>approvers.includes(r))),informed:informed.length?informed:undefined,informedAssignments:Object.keys(informedAssignments).length?informedAssignments:undefined,roles,roleTasks:selected(b.roleTasks),assignees:selected(b.assignees),...(b.roleWork?{roleWork:selected(b.roleWork)}:{})};}
export function changeDepartment(b:Brief,department:Department):Brief{return normalizeRoles({...b,department});}
const STATISTICS_DEMO_MEMBERS:Member[]=[{id:'art-demo-4',name:'איתי שפירא',role:'ארט'},{id:'art-demo-5',name:'ליה רז',role:'ארט'},{id:'copy-demo-3',name:'עומר בן דוד',role:'קופירייטרים'},{id:'copy-demo-4',name:'מאיה הדר',role:'קופירייטרים'},{id:'copy-demo-5',name:'אלון שחר',role:'קופירייטרים'}].map(m=>({...m,active:true,reason:'',notes:'איש צוות פיקטיבי להמחשת פעילות המשרד',absences:[]}));
const EXTRA_MEMBERS:Member[]=[...STATISTICS_DEMO_MEMBERS,...[1,2,3,4].map(i=>({id:'creative-director-'+i,name:['אורי לביא','תמר רונן','עידו ברק','נועה שחר'][i-1],role:'מנהל קריאייטיב',active:true,reason:'',notes:'',absences:[]})),{id:'studio-manager-demo',name:'מיכל שפירא',role:'מנהלת הסטודיו',active:true,reason:'',notes:'',absences:[]},{id:'motion-demo',name:'עומר דגן',role:'מושיין',active:true,reason:'',notes:'',absences:[]},{id:'digital-ai-demo',name:'אייל שחר',role:'דיגיטל · AI',active:true,reason:'',notes:'',absences:[]},...([{id:'studio-second',name:'תמר הדר',role:'סטודיו'},{id:'photoshop-second',name:'אלון כרמי',role:'טיפול תמונה'},{id:'motion-second',name:'שירה פלג',role:'מושיין'},{id:'digital-ai-second',name:'רועי ארבל',role:'דיגיטל · AI'}].map(m=>({...m,active:true,reason:'',notes:'',absences:[]})))];
// Role identifiers stay 'קופירייטרים' (shown as 'קופי'). Free text uses the short wording, per Yosi.
const copyWording=(text:string)=>text.replace(/(?<![א-ת])קופירייטרים(?=:)/g,'קופי').replace(/(חלופות|כיווני|מסמך|עדכון) קופירייטרים(?![א-ת])/g,'$1 קופי');
function migrateCopywriterLabel(value:unknown):unknown{const rename=(text:string)=>(text==='קופי'?'קופירייטרים':/ · קופי$/.test(text)?text.replace(/קופי$/,'קופירייטרים'):text.includes('קופירייטרים')?copyWording(text):text).replace(/דיגיטל ו[--]?AI|AI ו[--]?דיגיטל/g,'דיגיטל · AI').replace(/פוטושופ/g,'טיפול תמונה');if(typeof value==='string')return rename(value);if(Array.isArray(value))return value.map(migrateCopywriterLabel);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[rename(key),migrateCopywriterLabel(item)]));return value;}
// Demo only (approved by Yosi): give the studio manager and the creative directors briefs to approve, once.
const MANAGER_APPROVER_DEMO:[string,string,string,string][]=[['בזק','מהלך סיבוב לבית','מנהלת הסטודיו','studio-manager-demo'],['פלאפון','ערכת שילוט לסניפים','מנהלת הסטודיו','studio-manager-demo'],['לוגיטק פתרונות','וריאציות רקע לקמפיין דיגיטלי','מנהלת הסטודיו','studio-manager-demo'],['לומינה','צריבות לקטלוג הדיגיטלי','מנהלת הסטודיו','studio-manager-demo'],['בזק','סטוריז מונפשים למבצע','מנהלת הסטודיו','studio-manager-demo'],['נובה מרקט','מבצעי סוף השבוע','מנהל קריאייטיב','creative-director-3'],['לומינה','קמפיין כלי בית','מנהל קריאייטיב','creative-director-3'],['לומינה','השקת קולקציית תאורה לבית','מנהל קריאייטיב','creative-director-3'],['בזק','מהלך סיבים לבית · מודעות שכונתיות','מנהל קריאייטיב','creative-director-3'],['שטראוס','קמפיין חטיפים חדשים','מנהל קריאייטיב','creative-director-1'],['נובה מרקט','קולקציית החורף','מנהל קריאייטיב','creative-director-1']];
function seedManagerApprovers(s:DemoState):DemoState{if(s.demoManagerApproversSeeded2)return s;
 const open=(b:Brief)=>b.stage==='active'&&!b.splitIds?.length&&Object.keys(b.assignees).length>0;
 const pick=new Map<number,[string,string]>();
 s.briefs.filter(b=>open(b)&&b.department==='studio'&&!b.approverAssignments?.['מנהלת הסטודיו']).sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,5).forEach(b=>pick.set(b.id,['מנהלת הסטודיו','studio-manager-demo']));
 for(const [c,t,role,id] of MANAGER_APPROVER_DEMO.filter(x=>x[2]==='מנהל קריאייטיב')){const b=s.briefs.find(b=>open(b)&&b.client===c&&b.title===t&&b.department==='creative'&&!b.approverAssignments?.[role]);if(b&&!pick.has(b.id))pick.set(b.id,[role,id]);}
 return {...s,demoManagerApproversSeeded2:true,briefs:s.briefs.map(b=>{const hit=pick.get(b.id);if(!hit)return b;return {...b,approvers:[...new Set([...(b.approvers||[]),hit[0]])],approverAssignments:{...(b.approverAssignments||{}),[hit[0]]:hit[1]}};})};}

// The office works Sunday to Thursday: no open brief is due on Friday or Saturday. Such dates move to the following Sunday, same hour.
export function isWeekendDate(value:string){if(!value)return false;const wd=new Date(value.slice(0,10)+'T12:00:00Z').getUTCDay();return wd===5||wd===6;}
export function nextWorkday(value:string){if(!isWeekendDate(value))return value;const d=new Date(value.slice(0,10)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+(d.getUTCDay()===5?2:1));return d.toISOString().slice(0,10)+value.slice(10);}
export const WEEKEND_DEADLINE_ERROR='מועד ההגשה נופל ביום שישי או שבת. יש לבחור יום בין ראשון לחמישי.';
function skipWeekendDeadlines(state:DemoState):DemoState{let changed=false;const today=dateAt().slice(0,10);const briefs=state.briefs.map(b=>{if((b.stage==='closed'||b.stage==='completed')&&b.deadline.slice(0,10)<today)return b;const deadline=nextWorkday(b.deadline),priorityDate=b.priorityDate&&nextWorkday(b.priorityDate);if(deadline===b.deadline&&priorityDate===b.priorityDate)return b;changed=true;return {...b,deadline,...(b.priorityDate?{priorityDate}:{})};});return changed?{...state,briefs}:state;}
export function normalizeState(s:DemoState):DemoState{return unsplitPendingCombined(mergeTaskIntoBackground(dropRepeatedPulse(assignClientOwners(skipWeekendDeadlines(enrichDemoSummaries(ensureTrafficSystemNotices(ensureTrafficStackExample(trimDemoApprovers(ensureTrafficThreadExample(ensureTrafficAttentionExtra(spreadSeedTimes(ensureInformedExamples(seedManagerApprovers(normalizeStateBase(s)))))))))))))));}
// The general task now lives inside the background: one box for the background and the overall task.
// A combined brief splits only when the traffic approves it: parts made at submission (older saves) are folded back into the parent.
function unsplitPendingCombined(s:DemoState):DemoState{
 const parents=s.briefs.filter(b=>b.department==='combined'&&b.stage==='pending'&&b.splitIds?.length&&b.splitIds.every(id=>{const c=s.briefs.find(x=>x.id===id);return !c||c.stage==='pending';}));
 if(!parents.length)return s;const drop=new Set(parents.flatMap(b=>b.splitIds||[]));const ids=new Set(parents.map(b=>b.id));
 return {...s,briefs:s.briefs.filter(b=>!drop.has(b.id)).map(b=>ids.has(b.id)?{...b,splitIds:undefined}:b)};
}
function mergeTaskIntoBackground(s:DemoState):DemoState{
 return {...s,briefs:s.briefs.map(b=>{
  const task=(b.task||'').trim();const parts=Object.entries(b.partTasks||{}).filter(([,v])=>(v||'').trim());
  if(!task&&!parts.length)return b;
  const derived=!!task&&task.split('\n').every(l=>/^[^:\n]{1,24}:\s/.test(l));
  let bg=(b.background||'').trim();
  const add=(t:string)=>{if(t&&!bg.includes(t))bg=bg?bg+'\n\n'+t:t;};
  if(task&&!derived)add(task);
  for(const [id,v] of parts)add((ROLE_GROUPS.find(g=>g.id===id)?.label||id)+': '+v.trim());
  return {...b,background:bg,task:'',partTasks:parts.length?{}:b.partTasks};
 })};
}

// A brief belongs to the account manager who holds its client.
function assignClientOwners(s:DemoState):DemoState{return {...s,briefs:s.briefs.map(b=>{const owner=CLIENT_OWNER[b.client];return owner&&b.accountId&&b.accountId!==owner&&!accountClients(b.accountId as AccountId).includes(b.client)?{...b,accountId:owner}:b;})};}
function normalizeStateBase(s:DemoState):DemoState{s=migrateCopywriterLabel(s) as DemoState;s={...s,organization:s.organization||createOrganization([...s.members,...EXTRA_MEMBERS.filter(m=>!s.members.some(x=>x.id===m.id))])};s.organization=upgradeOrganization(s.organization!);installOrganization(s.organization);s={...s,briefs:s.briefs.map(b=>b.demoKey==='studio-art-review'&&b.title==='התאמות קמפיין דיגיטל לאישור ארט'?{...b,title:'התאמות קמפיין דיגיטל'}:b)};s=ensureDemoFreezeRequests(s);s=ensureCompletedExamples(ensureRoundExamples(splitPendingCombined(ensureStudioReviewDemo(s))));s=ensureNoaExamples(s);s=ensurePresentationExamples(s);s=renameDemoClient(s);s=ensureTrafficOwners(s);s=ensureAttentionExamples(ensureRoundConversations(s));s=refreshDemoDeadlines(s);s=ensureStudioWorkExamples(s);s=ensureCreativeWorkExamples(s);s=ensureFourPersonStudioExample(s);s=ensurePendingRevisionExample(s);s=ensureChatMetadata(s);s=rollOverWorkPlan(s);return ensureDemoDailyDistribution(curateDemoTrafficMessages(refreshDemoDeadlines(finishDemoNormalization(ensureReviewDemo(syncOrgMembers(ensureDemoSummaries(backfillStatusChat(ensureAccounts({...s,briefs:s.briefs.map(b=>{const mapped={...b.approverAssignments};for(const entry of b.approvers||[]){if(!entry.includes(' · '))continue;const role=entry.split(' · ').at(-1)!;const name=entry.split(' · ')[0];const person=s.members.find(m=>m.name===name&&m.role===role);if(person)mapped[role]=person.id;else if(role==='תקציבאי/ת')mapped[role]='account';else if(role==='טראפיק')mapped[role]='traffic';}return normalizeRoles({...b,approverAssignments:mapped});}),members:[...s.members.map(m=>m.id==='shani'?{...m,name:'שני לביא'}:['studio-manager-demo','motion-demo','digital-ai-demo'].includes(m.id)?{...m,name:EXTRA_MEMBERS.find(x=>x.id===m.id)?.name||m.name}:m.role==='ביצועיסט'?{...m,role:'סטודיו'}:m.id.startsWith('creative-director-')&&/^מנהל קריאייטיב [1-4]$/.test(m.name)?{...m,name:EXTRA_MEMBERS.find(x=>x.id===m.id)?.name||m.name}:m),...EXTRA_MEMBERS.filter(m=>!s.members.some(x=>x.id===m.id))]})))))))));}

export function dateAt(days=0,hour='16:00'){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(part=>[part.type,part.value]));
 return new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)+days)).toISOString().slice(0,10)+'T'+hour;
}
// The whole demo moves with the office day: every open brief, seeded or created in the demo and also after manual
// edits, shifts by the days that passed, so the picture stays as it was and nothing piles up as overdue.
export function refreshDemoDeadlines(state:DemoState,today=dateAt().slice(0,10)):DemoState{
 const refresh='demo-day:'+today;
 const originalIds=new Set([4330,4325,4323,4321,4825,4328,4329,4322,4331,4334,4320,4741,4822]);
 const open=(b:Brief)=>b.stage!=='closed'&&b.stage!=='completed';void originalIds;
 const dayNumber=(value:string)=>Date.parse(value.slice(0,10)+'T00:00:00Z')/86400000;
 const days=state.briefs.filter(open).map(b=>dayNumber(b.deadline)).filter(Number.isFinite);
 const previous=state.deadlineRefresh?.match(/^demo-day:(\d{4}-\d\d-\d\d)$/)?.[1];
 // Older saved demos have no day anchor. Bring their earliest example to today as a group.
 const shift=previous?Math.max(0,dayNumber(today)-dayNumber(previous)):days.length?Math.max(0,dayNumber(today)-Math.min(...days)):0;
 const move=(value:string)=>{const day=dayNumber(value);return Number.isFinite(day)?new Date((day+shift)*86400000).toISOString().slice(0,10)+value.slice(10):value;};
 let changed=state.deadlineRefresh!==refresh;
 const snapshots={...state.demoScheduleSnapshot};
 const briefs=state.briefs.map(b=>{
  if(!open(b))return b;
  const key=String(b.id),old=snapshots[key];
  const manualDeadline=false,manualPriority=false;void old;
  const currentRevision=b.revision?.content.deadline;
  const manualRevision=false;
  // Anything still before today (from an older save) comes to today at the same hour.
  const shifted=shift&&!manualDeadline?move(b.deadline):b.deadline;
  const deadline=shifted&&shifted.slice(0,10)<today&&/^\d{4}-\d\d-\d\d/.test(shifted)?today+shifted.slice(10):shifted;
  const priorityDate=b.priorityDate&&shift&&!manualPriority?move(b.priorityDate):b.priorityDate;
  const revisionDeadline=currentRevision&&shift&&!manualRevision?move(currentRevision):currentRevision;
  const snapshot={deadline,priorityDate,revisionDeadline,manualDeadline,manualPriority,manualRevision};
  if(!old||Object.keys(snapshot).some(field=>snapshot[field as keyof typeof snapshot]!==old[field as keyof typeof old])){snapshots[key]=snapshot;changed=true;}
  if(deadline===b.deadline&&priorityDate===b.priorityDate&&revisionDeadline===currentRevision)return b;
  changed=true;
  return {...b,deadline,priorityDate,...(b.revision&&revisionDeadline?{revision:{...b.revision,content:{...b.revision.content,deadline:revisionDeadline}}}:{})};
 });
 // These absences are part of the seeded scenario. Once edited, their dates stay fixed.
 const absenceIds=new Set(['roni','dana','shani','michal',state.members.find(m=>m.role==='קופירייטרים'&&!['daniel','shani'].includes(m.id))?.id,state.members.find(m=>m.role==='ארט'&&!['yaniv','dana','roni'].includes(m.id))?.id]);
 const absenceSnapshots={...state.demoAbsenceSnapshot};
 const members=state.members.map(m=>{
  const absence=m.absences?.[0];if(!state.reviewDemoSeeded||!absenceIds.has(m.id)||m.absences.length!==1||!absence||absence.note)return m;
  const old=absenceSnapshots[m.id],manual=!!old?.manual||!!old&&(old.from!==absence.from||old.to!==absence.to);
  const from=shift&&!manual?move(absence.from):absence.from,to=absence.to&&shift&&!manual?move(absence.to):absence.to;
  if(!old||old.from!==from||old.to!==to||old.manual!==manual){absenceSnapshots[m.id]={from,to,manual};changed=true;}
  if(from===absence.from&&to===absence.to)return m;
  changed=true;return {...m,absences:[{...absence,from,to}]};
 });
 return changed?{...state,deadlineRefresh:refresh,demoScheduleSnapshot:snapshots,demoAbsenceSnapshot:absenceSnapshots,briefs,members}:state;
}
export function dayGroup(deadline:string){const today=dateAt().slice(0,10),tomorrow=dateAt(1).slice(0,10),day=deadline.slice(0,10);return day<today?'באיחור':day===today?'היום':day===tomorrow?'מחר':'בהמשך';}
export const PRIORITY_BUCKETS=['היום','מחר','בהמשך'] as const;
export type PriorityBucket=typeof PRIORITY_BUCKETS[number];
// Planning buckets count office days: on Thursday the next bucket ('מחר') is Sunday.
export function workdayAt(n:number){let d=nextWorkday(dateAt().slice(0,10));for(let i=0;i<n;i++){d=nextWorkday(new Date(Date.parse(d+'T12:00:00Z')+86400000).toISOString().slice(0,10));}return d;}
// On a weekend the coming Sunday is the planning 'today'.
export function priorityBucket(b:Brief):PriorityBucket{const day=nextWorkday((b.priorityDate||dateAt()).slice(0,10)),today=workdayAt(0);return day<=today?'היום':day===workdayAt(1)?'מחר':'בהמשך';}
// Carry open work to the front once per day, then let Traffic reorder it normally.
export function rollOverWorkPlan(s:DemoState,today=dateAt().slice(0,10)):DemoState{
 const carried=new Set(s.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&!!b.priorityDate&&b.priorityDate.slice(0,10)<today).map(b=>b.id));
 const overdue=(b:Brief,id:string)=>(b.memberPlanDates?.[id]||b.priorityDate||today).slice(0,10)<today;
 const planned=s.briefs.some(b=>b.stage==='active'&&!b.splitIds?.length&&[...Object.values(b.assignees),...Object.values(b.approverAssignments||{})].some(id=>overdue(b,id)));
 if(!carried.size&&!planned)return s;
 const memberOrders={...s.memberOrders};
 for(const member of s.members){
  const assigned=s.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&[...Object.values(b.assignees),...Object.values(b.approverAssignments||{})].includes(member.id));
  if(assigned.some(b=>overdue(b,member.id)))memberOrders[member.id]=assigned.sort((a,b)=>Number(overdue(b,member.id))-Number(overdue(a,member.id))||compareMemberPriority(s,member.id,a,b)).map(b=>b.id);
 }
 return {...s,memberOrders,briefs:s.briefs.map(b=>({...b,...(carried.has(b.id)?{priorityDate:today}:{}),...(b.stage==='active'&&b.memberPlanDates?{memberPlanDates:Object.fromEntries(Object.entries(b.memberPlanDates).map(([id,date])=>[id,date<today?today:date]))}:{})}))};
}

export function scheduleBrief(s:DemoState,id:number,bucket:PriorityBucket,actor:UserId='traffic'):DemoState{
 requireTraffic(s,id,actor);requirePermission(s,actor,'priority');
 const b=s.briefs.find(b=>b.id===id);if(!b||!['active','placement'].includes(b.stage)||b.splitIds?.length||!PRIORITY_BUCKETS.includes(bucket))return s;
 const priorityDate=workdayAt(bucket==='היום'?0:bucket==='מחר'?1:2);
 const priority=Math.max(0,...s.briefs.filter(x=>x.id!==id&&priorityBucket(x)===bucket).map(x=>x.priority))+0.5;
 return {...s,briefs:s.briefs.map(x=>x.id===id?{...x,priorityDate,priority,placementNoticeDismissed:x.stage==='placement'?true:x.placementNoticeDismissed}:x)};
}
export function movePriorityBrief(s:DemoState,from:number,to:number,actor?:UserId):DemoState{
 if(actor){requireTraffic(s,from,actor);requireTraffic(s,to,actor);requirePermission(s,actor,'priority');}
 const source=s.briefs.find(b=>b.id===from),target=s.briefs.find(b=>b.id===to);
 if(!source||!target||from===to)return s;
 if(priorityBucket(source)===priorityBucket(target))return moveBrief(s,from,to,actor);
 const ordered=[...s.briefs].filter(b=>b.id!==from).sort((a,b)=>a.priority-b.priority);
 ordered.splice(ordered.findIndex(b=>b.id===to),0,{...source,priorityDate:(target.priorityDate||dateAt().slice(0,10)).slice(0,10),placementNoticeDismissed:source.stage==='placement'?true:source.placementNoticeDismissed});
 const moved=ordered.find(b=>b.id===from)!,priority=reorderedPriority(ordered,ordered.indexOf(moved));return {...s,briefs:s.briefs.map(b=>b.id===from?{...moved,priority}:b)};
}
export function deadlineText(value:string){if(!value)return 'לא נקבע';const group=dayGroup(value);return `${group==='בהמשך'?`${Number(value.slice(8,10))}.${Number(value.slice(5,7))}`:group}, ${value.slice(11,16)}`;}
export function log(text:string):History{return {time:new Date().toISOString(),text};}
export function newBrief(id:number):Brief{return {id,client:'',title:'',background:'',task:'',deliverables:'',materials:'',deadline:nextWorkday(dateAt(1)),department:'creative',roles:['ארט','קופירייטרים'],roleTasks:{},assignees:{},stage:'draft',work:'waiting',frozen:false,updated:false,round:1,request:'בריף חדש',previousSummary:'',feedback:'',priority:id,messages:[],history:[]};}
export function seed():DemoState{installOrganization(createOrganization([]));
 const titles=[['נובה מרקט','קולקציית החורף'],['נובה מרקט','מבצעי סוף השבוע'],['בזק','מהלך סיבים לבית'],['שטראוס','קמפיין חטיפים חדשים'],['לומינה','השקת קולקציית תאורה לבית'],['לומינה','קמפיין כלי בית'],['נובה מרקט','מועדון לקוחות'],['דיסקונט','ריטוש תמונה של עדן'],['לומינה','סדרת טיפוח לבית'],['נובה מרקט','ארוחות למשרד'],['פלאפון','קמפיין השקה לאייפון'],['לוגיטק פתרונות','פריסת גדלים לבאנרים']];
 const ids=[4330,4325,4323,4321,4825,4328,4329,4322,4331,4334,4320,4741];
 const briefs:Brief[]=titles.map<Brief>(([client,title],i)=>({...newBrief(ids[i]),client,title,priority:i,stage:'active' as Stage,work:([0,1,3,5].includes(i)?'working':i>=10?'done':'waiting') as WorkStatus,department:([2,7,11].includes(i)?'studio':'creative') as Department,roles:[2,7,11].includes(i)?['סטודיו']:['ארט','קופירייטרים'],assignees:([2,7,11].includes(i)?{'סטודיו':'itai'}:{'ארט':i===8?'dana':'yaniv','קופירייטרים':'daniel'}) as Record<string,string>,deadline:dateAt(i>6?1:i===0?1:0,i%2?'14:00':'16:00'),background:`פיתוח מהלך תקשורתי עבור ${client}, תוך שמירה על השפה המותגית והמסרים המאושרים.`,task:`${i===0?'להציע שפה חזותית לקולקציה ולפתח סקיצת כיוון בשיתוף דניאל גולן, בהתאם לקופי.':'להכין כיוון עיצובי ולהתאים את התוצרים בהתאם לבריף ולחומרי הלקוח.'}`,deliverables:'שתי סקיצות למודעה דיגיטלית בגודל 1080×1080 וקובץ מקור פתוח.',roleTasks:{'ארט':'פיתוח שפה חזותית וסקיצה לכיוון הנבחר.','קופירייטרים':'שתי חלופות כותרת וטקסט משנה.'},history:[log('הבריף אושר ושובץ על ידי '+USERS[clientTraffic(client)].full)]}));
 briefs[3].updated=true;briefs[9].frozen=true;briefs[9].work='working';briefs[4].previousSummary='הצוותים שעבדו: קופי דניאל גולן · ארט יניב אשואל\nמה בוצע: פותחו שתי חלופות קופי ועוצבה מודעת השקה.\nמה נשלח לניהול הלקוח: מצגת Lumina_Launch_R1.pdf ושתי סקיצות JPG.';briefs[4].work='done';
 const pending={...newBrief(4822),client:'פרונטו קפה',title:'עדכון תפריט חורף',stage:'pending' as Stage,task:'עדכון המסרים והעיצוב לפי תפריט החורף החדש.',background:'עדכון התפריט בקמפיין הקיים לקראת החורף, תוך שמירה על השפה העיצובית.',deliverables:'שני באנרים מעודכנים ועדכון עמוד נחיתה.',priority:20,history:[log('רעות שלחה את הבריף לאישור טראפיק')]};briefs.push(pending);
 briefs[3].messages=[{id:'seed-1',author:'art',recipient:clientTraffic(briefs[3].client),text:USERS[clientTraffic(briefs[3].client)].full+', אפשר לוודא שהכותרת מאושרת לפני שאני ממשיך לעיצוב?',time:new Date().toISOString(),resolved:false}];
 briefs[0].messages=[{id:'seed-2',author:'account',recipient:'all',text:'החומרים מעודכנים. אם חסר משהו, כתבו כאן ונשלים.',time:new Date().toISOString(),resolved:false},{id:'seed-3',author:'traffic',recipient:'art',text:'יניב, נתחיל בכיוון הראשון. הסקיצה להצגה מחר בבוקר.',time:new Date().toISOString(),resolved:false}];
 return normalizeState({version:1,briefs,nextId:4826,pendingSeen:'',members:[{id:'yaniv',name:'יניב אשואל',role:'ארט',active:true,reason:'',notes:'ביום חמישי עובד מהבית',absences:[]},{id:'dana',name:'דנה אבידר',role:'ארט',active:true,reason:'',notes:'',absences:[]},{id:'roni',name:'רוני משולם',role:'ארט',active:false,reason:'חופשה',notes:'חזרה משוערת בשבוע הבא',absences:[]},{id:'daniel',name:'דניאל גולן',role:'קופירייטרים',active:true,reason:'',notes:'',absences:[]},{id:'shani',name:'שני לביא',role:'קופירייטרים',active:true,reason:'',notes:'יום צילום מחר',absences:[]},{id:'itai',name:'איתי רוזן',role:'סטודיו',active:true,reason:'',notes:'',absences:[]},{id:'michal',name:'מיכל הדר',role:'טיפול תמונה',active:false,reason:'מחלה',notes:'חזרה משוערת מחר',absences:[]}]});
}
export function compareMemberPriority(s:DemoState,memberId:string,a:Brief,b:Brief):number{
 const ids=s.memberOrders?.[memberId]||[],ai=ids.indexOf(a.id),bi=ids.indexOf(b.id);
 return (ai<0?Number.MAX_SAFE_INTEGER:ai)-(bi<0?Number.MAX_SAFE_INTEGER:bi)||a.priority-b.priority;
}
export function moveMemberBrief(s:DemoState,memberId:string,from:number,to:number,actor:UserId='traffic'):DemoState{
 requireTraffic(s,from,actor);requireTraffic(s,to,actor);requirePermission(s,actor,'priority');
 const list=memberBriefs(s,memberId,true),a=list.findIndex(b=>b.id===from),b=list.findIndex(b=>b.id===to);
 if(a<0||b<0||a===b)return s;
 const [item]=list.splice(a,1);list.splice(b,0,item);
 return {...s,memberOrders:{...s.memberOrders,[memberId]:list.map(b=>b.id)},briefs:s.briefs.map(b=>b.id===from?{...b,priorityMove:{id:messageId(),memberId}}:b)};
}
function reorderedPriority(ordered:Brief[],index:number){const before=ordered[index-1]?.priority,after=ordered[index+1]?.priority;return before===undefined?(after??1)-1:after===undefined?before+1:before+(after-before)/2;}
export function moveBrief(state:DemoState,from:number,to:number,actor?:UserId):DemoState{
 if(actor){requireTraffic(state,from,actor);requireTraffic(state,to,actor);requirePermission(state,actor,'priority');}
 const ordered=[...state.briefs].sort((a,b)=>a.priority-b.priority),at=ordered.findIndex(b=>b.id===from),target=ordered.findIndex(b=>b.id===to);if(at<0||target<0||at===target)return state;
 const [item]=ordered.splice(at,1);ordered.splice(target,0,item);const priority=reorderedPriority(ordered,target);
 return {...state,briefs:state.briefs.map(b=>b.id===from?{...b,priority,placementNoticeDismissed:b.stage==='placement'?true:b.placementNoticeDismissed}:b)};
}

function messageId(){return typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');}
export function trafficReminderText(kind:TrafficReminderKind,actor:UserId):string{const sender=(USERS[actor]?.name||'הטראפיק').split(' ')[0]+(userRole(actor)==='trafficManager'?' מנהלת הטראפיק':' הטראפיק');return sender+' מבקשת להזכיר לך שהיא ממתינה לטיפולך '+(kind==='approval'?'באישור הבריף.':kind==='work'?'בסיום העבודה. מועד ההגשה עבר.':kind==='start'?'בהתחלת העבודה. מועד ההגשה מתקרב.':kind==='soon'?'בסיום העבודה. מועד ההגשה מתקרב.':kind==='receipt'?'באישור קבלת הבריף.':'בכתיבת סיכום הביצוע.');}
export function sendTrafficReminder(s:DemoState,id:number,kind:TrafficReminderKind,actor:UserId,only?:string,customText?:string):DemoState{
 requireTraffic(s,id,actor);requirePermission(s,actor,'comment');
 if(!isTraffic(actor))throw new Error('רק הטראפיק יכולה לשלוח תזכורת טיפול.');
 const b=s.briefs.find(b=>b.id===id)!;
 const recipients=trafficReminderTargets(s,b,kind).filter(id=>id!==actor&&(!only||id===only||id===memberUser(only)));
 if(!recipients.length)return s;
 const time=new Date().toISOString(),sender=(USERS[actor]?.name||'הטראפיק').split(' ')[0]+(userRole(actor)==='trafficManager'?' מנהלת הטראפיק':' הטראפיק');
 const text=customText?.trim()||trafficReminderText(kind,actor);
 const messages:Message[]=recipients.map(recipient=>({id:messageId(),author:actor,recipient,infoRecipients:[recipient],channel:'assistant',workflow:{type:'traffic-reminder',scope:kind,value:kind==='approval'?b.studioReview?.submittedAt:undefined},round:b.round,text,time,resolved:false}));
 return {...s,briefs:s.briefs.map(x=>x.id===id?{...x,messages:[...x.messages,...messages],history:[...x.history,{time,text:sender+' שלחה תזכורת אישית '+(kind==='approval'?'לאישור הבריף':kind==='work'||kind==='soon'?'לסיום העבודה':kind==='start'?'להתחלת העבודה':kind==='receipt'?'לאישור קבלת הבריף':'להשלמת סיכום הביצוע')+' אל '+recipients.map(id=>USERS[id]?.full||id).join(', ')}]}:x)};
}
function ensureTrafficReminderExamples(s:DemoState):DemoState{
 if(s.demoTrafficRemindersSeeded)return s;
 let next=s;
 for(const kind of ['approval','summary'] as const){
  const candidates=s.briefs.filter(b=>trafficReminderTargets(s,b,kind).length>0).slice(0,kind==='approval'?1:2);
  for(const b of candidates)next=sendTrafficReminder(next,b.id,kind,briefTraffic(b));
 }
 return {...next,demoTrafficRemindersSeeded:true};
}

export function briefMessageRecipients(state:DemoState,b:Brief,author:UserId){
 const ids=[briefTraffic(b),briefAccount(b),...chatMembers(state,b).map(m=>memberUser(m.id)),...Object.values(b.approverAssignments||{}).map(memberUser)];
 return [...new Set(ids)].filter(id=>id!==author&&userActive(id));
}
export function sendMessage(state:DemoState,briefId:number,author:UserId,recipient:string,text:string,replyTo?:string):DemoState{
 const brief=state.briefs.find(b=>b.id===briefId);requirePermission(state,author,'comment');
 if(!brief||!canActOnBrief(state,author,brief))throw new Error('הבריף זמין לצפייה בלבד.');
 return appendMessage(state,briefId,author,recipient,text,replyTo);
}
function appendMessage(state:DemoState,briefId:number,author:UserId,recipient:string,text:string,replyTo?:string):DemoState{
 if(!text.trim())return state;const owner=state.briefs.find(b=>b.id===briefId);if(!owner)return state;
 const repliedTo=replyTo?owner.messages.find(m=>m.id===replyTo):undefined;
 if(repliedTo&&recipient===repliedTo.author&&repliedTo.replyRecipient)recipient=repliedTo.replyRecipient;
 if(recipient==='account')recipient=briefAccount(owner);if(recipient==='traffic')recipient=briefTraffic(owner);
 // Several chosen people: one message for attention of each of them ('group:id,id').
 let group:string[]|undefined;if(recipient.startsWith('group:')){group=[...new Set(recipient.slice(6).split(',').filter(id=>id&&id!==author))];if(group.length===1){recipient=group[0];group=undefined;}else recipient='everyone';}
 const time=new Date().toISOString(),recipients=group||(recipient==='everyone'?briefMessageRecipients(state,owner,author):undefined);
 return {...state,briefs:state.briefs.map(b=>b.id!==briefId?b:{...b,messages:[...b.messages.map(m=>m.id===replyTo?resolveMessageFor(m,author,time):m),{id:messageId(),author,recipient,recipients,recipientGroup:group?true:undefined,replyTo,system:false,round:b.round,text:text.trim(),time,resolved:false}]})};
}
function sendSystemMessage(state:DemoState,id:number,author:UserId,_recipient:string,text:string):DemoState{
 const next=appendMessage(state,id,author,'all',text);
 return {...next,briefs:next.briefs.map(b=>b.id===id?{...b,messages:b.messages.map((m,i)=>i===b.messages.length-1?{...m,system:true,resolved:true}:m)}:b)};
}
function sendInfoNotice(state:DemoState,id:number,author:UserId,recipients:UserId[],text:string,noticeContext?:Message['noticeContext']):DemoState{
 const b=state.briefs.find(x=>x.id===id);if(!b)return state;
 const notice:Message={id:messageId(),author,recipient:'all',noticeContext,infoRecipients:[...new Set(recipients)],kind:'info-notice',system:true,round:b.round,text,time:new Date().toISOString(),resolved:true};
 return {...state,briefs:state.briefs.map(x=>x.id===id?{...x,messages:[...x.messages,notice]}:x)};
}
export function splitPendingCombined(s:DemoState):DemoState{
 let next=Math.max(s.nextId,...s.briefs.map(b=>b.id+1)),briefs=[...s.briefs];
 for(const b of s.briefs.filter(b=>b.department==='combined'&&b.stage==='pending'&&!b.splitIds?.length)){
 const children=ROLE_GROUPS.map((g,i)=>{const child=normalizeRoles({...b,approvers:b.partApprovers?.[g.id]??b.approvers,informed:b.partInformed?.[g.id]??b.informed,materials:b.partMaterials?.[g.id]??b.materials,partApprovers:undefined,partInformed:undefined,partMaterials:undefined,partTasks:undefined,approvalOf:g.id==='creative'?b.approvalOf:undefined,id:next++,parentId:b.id,splitIds:undefined,department:g.id as Department,title:b.title+' · '+g.label,priority:b.priority+i/10,assignees:{},roleWork:{},messages:[],history:[log('נשלח לאישור טראפיק מתוך בריף משולב '+displayBriefNumber(b))]});return {...child,task:b.partTasks?.[g.id]?.trim()||copyWording(child.roles.map(r=>r+': '+(b.roleTasks[r]||b.task)).join('\n'))};});
 briefs=briefs.map(x=>x.id===b.id?{...x,splitIds:children.map(c=>c.id)}:x).concat(children);
 }
 return {...s,nextId:next,briefs};
}
export function submitBrief(state:DemoState,draft:Brief,actor:UserId=briefAccount(draft)):DemoState{requirePermission(state,actor,'submit');requirePermission(state,actor,state.briefs.some(b=>b.id===draft.id)?'edit':'create');if(!canManageBrief(draft,actor))throw new Error('אין הרשאה לעריכת הבריף');draft=normalizeRoles(draft);validateCustomFields(draft);if(!draft.roles.length)throw new Error('יש לבחור לפחות תפקיד אחד.');if(draft.department==='combined'&&ROLE_GROUPS.some(g=>!g.roles.some(r=>draft.roles.includes(r))))throw new Error('בבריף משולב יש לבחור תפקיד אחד לפחות בכל מחלקה.');const existing=state.briefs.find(b=>b.id===draft.id);validateClient(draft,existing);draft=routeDraft(draft,existing);const request=briefCompletionRequest(existing||draft);const sent={...draft,stage:'pending' as Stage,completionRequest:request?{...request,resubmittedAt:new Date().toISOString()}:undefined,feedback:'',messages:draft.messages.map(m=>existing&&(m.kind==='brief-return'&&existing.stage==='returned'||m.noticeContext?.type==='brief-approval')&&!m.resolved?{...m,resolved:true,resolvedBy:actor,resolvedAt:new Date().toISOString()}:m),history:[...draft.history,log(USERS[actor].full+' שלחה את הבריף לאישור טראפיק')]};let next:DemoState={...state,nextId:Math.max(state.nextId,draft.id+1),briefs:existing?state.briefs.map(b=>b.id===sent.id?sent:b):[...state.briefs,{...sent,priority:Math.max(...state.briefs.map(b=>b.priority),0)+1}]};next=appendMessage(next,sent.id,actor,briefTraffic(sent),USERS[actor].full+' שלחה את הבריף לאישור ולשיבוץ צוות.');next={...next,briefs:next.briefs.map(b=>b.id===sent.id?{...b,messages:b.messages.map((m,i)=>i===b.messages.length-1?{...m,noticeContext:{type:'brief-approval'}}:m)}:b)};return existing?.stage==='returned'&&request?sendInfoNotice(next,sent.id,actor,[request.requestedBy],'חזר לאחר השלמות מ'+USERS[actor].full+'.'):next;}
// Traffic may leave approvers unassigned for now; only assigned approvers are validated.
export function approvalAssignments(s:DemoState,b:Brief,assign:Record<string,string>):Record<string,string>{return Object.fromEntries((b.approvers||[]).filter(role=>role==='טראפיק'||!!(assign['approval:'+role]||b.approverAssignments?.[role])).map(role=>{const id=(role==='טראפיק'?briefTraffic(b):assign['approval:'+role]||b.approverAssignments?.[role]);const valid=role==='תקציבאי/ת'?ACCOUNTS.includes(id as AccountId):role==='טראפיק'?TRAFFICS.includes(id as TrafficId):s.members.some(m=>m.id===id&&m.role===role&&userActive(memberUser(m.id)));if(!valid)throw new Error('יש לשבץ גורם מאשר לתפקיד '+role);return [role,id!];}));}
// People the traffic chose to receive the brief for information only: no task and no approval.
export function informedAssignmentsFrom(s:DemoState,b:Brief,assign:Record<string,string>):Record<string,string>|undefined{const out=Object.fromEntries((b.informed||[]).map(role=>[role,assign['informed:'+role]||b.informedAssignments?.[role]]).filter(([role,id])=>!!id&&s.members.some(m=>m.id===id&&m.role===role&&userActive(memberUser(m.id)))));return Object.keys(out).length?out as Record<string,string>:undefined;}
export function assignInformed(s:DemoState,id:number,role:string,personId:string,actor:UserId='traffic'):DemoState{requirePermission(s,actor,'assign');
 const b=s.briefs.find(x=>x.id===id);
 if(!b||!canHandleTraffic(b,actor)||b.stage!=='active'||b.splitIds?.length||!(b.informed||[]).includes(role)||!s.members.some(m=>m.id===personId&&m.role===role))throw new Error('לא ניתן לשבץ איש צוות לידיעה.');
 const name=s.members.find(m=>m.id===personId)!.name;
 return notifyInformed({...s,briefs:s.briefs.map(x=>x.id===id?{...x,informedAssignments:{...(x.informedAssignments||{}),[role]:personId},history:[...x.history,log(USERS[actor].full+' שיבצה את '+name+' לידיעה')]}:x)},id,actor,[personId]);
}
export function approveBrief(state:DemoState,id:number,assignees:Record<string,string>,actor?:UserId):DemoState{
 actor=requireTraffic(state,id,actor);requirePermission(state,actor,'approve');
 state=normalizeState(state);const b=state.briefs.find(b=>b.id===id);// Assignment is at the traffic's discretion: roles may stay unassigned ("טרם שובץ"); assigned ones must be valid.
 if(!b||b.stage!=='pending'||!b.roles.length||b.roles.some(r=>!!assignees[r]&&!state.members.some(m=>m.id===assignees[r]&&m.role===r&&userActive(memberUser(m.id)))))throw new Error('יש לבחור איש צוות מתאים לתפקיד.');
 if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני אישור הבריף.');
 if(b.department==='combined'&&ROLE_GROUPS.some(g=>!g.roles.some(r=>b.roles.includes(r))))throw new Error('בבריף משולב יש לבחור תפקיד אחד לפחות בכל מחלקה.');
 validateDepartmentAssignment(b,assignees);
 const approved:Brief={...b,messages:b.messages.map(m=>m.noticeContext?.type==='brief-approval'&&!m.resolved?{...m,resolved:true,resolvedBy:actor,resolvedAt:new Date().toISOString()}:m),approverAssignments:approvalAssignments(state,b,assignees),informedAssignments:informedAssignmentsFrom(state,b,assignees),assignees:Object.fromEntries(b.roles.filter(r=>!!assignees[r]).map(r=>[r,assignees[r]])),roleWork:Object.fromEntries(b.roles.map(r=>[r,'waiting' as WorkStatus])),stage:'placement',completionRequest:undefined,trafficDraft:undefined,parallelCompletion:undefined,work:'waiting',frozen:false,updated:b.round>1,feedback:'',priorityDate:dateAt().slice(0,10),priority:Math.min(0,...state.briefs.map(x=>x.priority))-1,placementNoticeDismissed:false,history:[...b.history,log(USERS[actor].full+' בחרה צוות וממתינה לאישור השיבוץ')]};
 if(b.splitIds?.length){let next={...state,briefs:state.briefs.map(x=>x.id===id?approved:x)};for(const childId of b.splitIds){const child=next.briefs.find(x=>x.id===childId);if(child?.stage==='pending')next=approveBrief(next,childId,assignees,actor);}return next;}
 if(b.department!=='combined')return {...state,briefs:state.briefs.map(x=>x.id===id?approved:x)};
 const next=Math.max(state.nextId,...state.briefs.map(x=>x.id+1));
 const children=ROLE_GROUPS.map((g,i)=>{const child=normalizeRoles({...approved,approvers:approved.partApprovers?.[g.id]??approved.approvers,informed:approved.partInformed?.[g.id]??approved.informed,materials:approved.partMaterials?.[g.id]??approved.materials,approvalOf:g.id==='creative'?approved.approvalOf:undefined,partApprovers:undefined,partInformed:undefined,partMaterials:undefined,partTasks:undefined,id:next+i,parentId:b.id,splitIds:undefined,department:g.id as Department,title:`${b.title} · ${g.label}`,priority:approved.priority-2+i,messages:[],history:[log(`נוצר מבריף משולב ${displayBriefNumber(b)} · ${g.label}`)]});return {...child,task:b.partTasks?.[g.id]?.trim()||copyWording(child.roles.map(r=>r+': '+(b.roleTasks[r]||b.task)).join('\n'))};});
 return {...state,nextId:next+2,briefs:[...state.briefs.map(x=>x.id===id?{...approved,splitIds:children.map(c=>c.id),history:[...approved.history,log('הבריף פוצל לבריף קריאייטיב ולבריף סטודיו')]}:x),...children]};
}

export function confirmBriefPlacement(state:DemoState,id:number,actor:UserId):DemoState{
 actor=requireTraffic(state,id,actor);requirePermission(state,actor,'approve');
 const brief=state.briefs.find(b=>b.id===id);
 if(!brief||brief.stage!=='placement'||brief.splitIds?.length)throw new Error('הבריף אינו ממתין לאישור שיבוץ.');
 if(brief.frozen)throw new Error('יש להסיר את ההקפאה לפני אישור השיבוץ.');
 const confirmed:Brief={...brief,stage:'active',placementNoticeDismissed:undefined,roundApprovals:recordRoundApproval(brief,actor),history:[...brief.history,log(USERS[actor].full+' אישרה את מיקום הבריף והעבירה אותו לצוותים')]};
 let next:DemoState={...state,briefs:state.briefs.map(b=>b.id===id?confirmed:b)};
 if(brief.parentId){const parent=next.briefs.find(b=>b.id===brief.parentId);
  if(parent?.stage==='placement'&&parent.splitIds?.every(childId=>next.briefs.find(b=>b.id===childId)?.stage==='active')){
   next={...next,briefs:next.briefs.map(b=>b.id===parent.id?{...b,stage:'active' as Stage,roundApprovals:recordRoundApproval(b,actor),assignees:Object.assign({},...next.briefs.filter(child=>child.parentId===parent.id).map(child=>child.assignees)),history:[...b.history,log('כל חלקי הבריף אושרו והועברו לצוותים')]}:b)};
  }
 }
 next=sendSystemMessage(next,id,actor,'all',USERS[actor].name.split(' ')[0]+' אישרה את הבריף והעבירה אותו לטיפול הצוותים.');
 return notifyInformed(notifyBriefAssignment(next,id,actor),id,actor);
}

export function pendingBriefAssignment(b:Brief,memberId:string):Message|undefined{
 if(b.stage!=='active'||b.splitIds?.length||!Object.values(b.assignees).includes(memberId))return undefined;
 const notice=b.messages.findLast(m=>m.kind==='brief-assignment'&&m.memberId===memberId&&m.round===b.round);
 return notice&&!notice.resolved?notice:undefined;
}
export function memberReviewNeedsApproval(b:Brief,memberId:string):boolean{
 return b.stage==='active'&&!b.splitIds?.length&&!!b.studioReview&&b.studioReview.reviewer===memberId&&b.studioReview.status==='pending';
}
// People who receive the brief for information get one update: there is nothing to confirm or perform.
function notifyInformed(s:DemoState,id:number,actor:UserId,memberIds?:string[]):DemoState{
 const b=s.briefs.find(b=>b.id===id);if(!b||b.stage!=='active'||b.splitIds?.length)return s;
 const informed=Object.values(b.informedAssignments||{}),targets=[...new Set(memberIds||informed)].filter(id=>informed.includes(id)&&userActive(memberUser(id)));
 if(!targets.length)return s;const time=new Date().toISOString();
 const notices:Message[]=targets.map(memberId=>({id:messageId(),kind:'info-notice',author:actor,recipient:'all',infoRecipients:[memberUser(memberId)],round:b.round,system:true,text:'קיבלת בריף לידיעה מ'+USERS[actor].name.split(' ')[0]+' הטראפיק. אין משימה ואין צורך באישור.',time,resolved:true}));
 return {...s,briefs:s.briefs.map(x=>x.id===id?{...x,messages:[...x.messages,...notices]}:x)};
}
function notifyBriefAssignment(s:DemoState,id:number,actor:UserId,memberIds?:string[]):DemoState{
 const b=s.briefs.find(b=>b.id===id);if(!b||b.stage!=='active'||b.splitIds?.length)return s;
 const assigned=new Set(Object.values(b.assignees)),targets=[...new Set(memberIds||assigned)].filter(id=>assigned.has(id)&&userActive(memberUser(id)));
 const time=new Date().toISOString();
 const messages=b.messages.map(m=>m.kind==='brief-assignment'&&!m.resolved&&(!assigned.has(m.memberId||'')||targets.includes(m.memberId||''))?{...m,resolved:true,resolvedAt:time}:m);
 for(const memberId of targets){const person=s.members.find(m=>m.id===memberId);if(!person)continue;
  messages.push({id:messageId(),kind:'brief-assignment',author:actor,recipient:memberUser(memberId),memberId,round:b.round,system:false,text:person.name+', קיבלת בריף חדש: '+b.title+' · '+b.client+'. יש לאשר את קבלת הבריף לפני תחילת העבודה.',time,resolved:false});
  messages.push({id:messageId(),kind:'info-notice',author:actor,recipient:'all',infoRecipients:[memberUser(memberId)],round:b.round,system:true,text:'קיבלת בריף חדש מ'+USERS[actor].name.split(' ')[0]+' הטרפיק, יש לאשר את קבלת הבריף לפני תחילת העבודה.',time,resolved:true});
 }
 return {...s,briefs:s.briefs.map(x=>x.id===id?{...x,messages}:x)};
}
export function acknowledgeBriefAssignment(s:DemoState,id:number,actor:UserId):DemoState{
 requirePermission(s,actor,'view');
 const b=s.briefs.find(b=>b.id===id),memberId=userMember(actor);if(!b||!memberId)return s;
 const notice=pendingBriefAssignment(b,memberId);if(!notice||notice.recipient!==actor)return s;
 const name=s.members.find(m=>m.id===memberId)?.name||USERS[actor]?.full||actor,time=new Date().toISOString();
 const text=name+' - הבריף '+displayBriefNumber(b)+' · '+b.title+' נקרא וקבלתו אושרה.';
 const receipt:Message={id:messageId(),kind:'brief-receipt',author:actor,recipient:briefTraffic(b),memberId,round:b.round,system:false,text,time,resolved:false,replyTo:notice.id};
 const next={...s,briefs:s.briefs.map(x=>x.id===id?{...x,messages:[...x.messages.map(m=>m.id===notice.id?{...m,resolved:true,resolvedBy:actor,resolvedAt:time}:m),{...receipt,kind:'info-notice' as const,recipient:'all',infoRecipients:[briefTraffic(b)],system:true,resolved:true,text:name+' אישר את קבלת הבריף.'}],history:[...x.history,{time,text}]}:x)};
 return next;
}

function sendReturnNotice(s:DemoState,id:number,actor:UserId,text:string,kind:'brief-return'|'revision-return'):DemoState{const b=s.briefs.find(x=>x.id===id)!;const next=appendMessage(s,id,actor,briefAccount(b),text);return {...next,briefs:next.briefs.map(x=>x.id===id?{...x,messages:x.messages.map((m,i)=>i===x.messages.length-1?{...m,kind,system:false,resolved:false}:m)}:x)};}
/** Traffic wizard: keep the team chosen so far on the brief (it waits for her there, also while the brief is back with the account). */
export function saveTrafficDraft(state:DemoState,id:number,assign:Record<string,string>,plans:TrafficDraft['plans'],actor:UserId,note?:string):DemoState{
 return {...state,briefs:state.briefs.map(b=>b.id===id?{...b,trafficDraft:{assign:{...assign},plans:{...plans},note:note?.trim()||undefined,savedAt:new Date().toISOString(),savedBy:actor},history:[...b.history,log(USERS[actor].full+' שמרה שיבוץ צוות לבריף')]}:b)};
}
/** The brief went to work while the account still completes details: the request stays on the brief (and on its split parts). */
export function markParallelCompletion(state:DemoState,id:number,note:string,actor:UserId):DemoState{
 const b=state.briefs.find(x=>x.id===id);if(!b)return state;const ids=[id,...(b.splitIds||[])];
 const request:CompletionRequest={text:note.trim(),requestedBy:actor,requestedAt:new Date().toISOString()};
 const next:DemoState={...state,briefs:state.briefs.map(x=>ids.includes(x.id)?{...x,completionRequest:request,parallelCompletion:true,feedback:note.trim(),history:[...x.history,log(USERS[actor].full+' הכניסה לעבודה במקביל להשלמת פרטים: '+note.trim())]}:x)};
 return sendReturnNotice(next,id,actor,'הבריף נכנס לעבודה במקביל להשלמת פרטים: '+note.trim(),'brief-return');
}
export function returnBrief(state:DemoState,id:number,note:string,actor?:UserId):DemoState{actor=requireTraffic(state,id,actor);requirePermission(state,actor,'return');if(state.briefs.find(b=>b.id===id)?.frozen)throw new Error('יש להסיר את ההקפאה לפני החזרת הבריף להשלמות.');if(!note.trim())throw new Error('יש להסביר אילו השלמות נדרשות.');const next:DemoState={...state,briefs:state.briefs.map(b=>b.id===id?{...b,stage:'returned',messages:b.messages.map(m=>m.noticeContext?.type==='brief-approval'&&!m.resolved?{...m,resolved:true,resolvedBy:actor,resolvedAt:new Date().toISOString()}:m),completionRequest:{text:note.trim(),requestedBy:actor!,requestedAt:new Date().toISOString()},feedback:note.trim(),history:[...b.history,log(USERS[actor!].full+' החזירה להשלמות: '+note.trim())]}:b)};return sendReturnNotice(next,id,actor,'הבריף הוחזר להשלמות: '+note.trim(),'brief-return');}
export function revisionNeedsApproval(b:Brief){return !!b.revision&&(b.revision.status!=='draft'||!!b.revision.approvalRequired);}
export function briefCompletionRequest(b:Brief):CompletionRequest|undefined{
 const revision=!!b.revision;
 const stored=revision?b.revision?.completionRequest:b.completionRequest;
 if(stored)return stored;
 if(!revision&&!['returned','pending','draft'].includes(b.stage))return undefined;
 const after=revision?b.approvedUpdate?.approvedAt:b.roundApprovals?.findLast(a=>a.round===b.round)?.approvedAt;
 const message=b.messages.findLast(m=>(!after||m.time>after)&&(revision?m.kind==='revision-return'||m.text.startsWith('העדכון הוחזר להשלמות:'):m.kind==='brief-return'||m.text.startsWith('הבריף הוחזר להשלמות:'))&&(!m.round||m.round===b.round));
 const history=b.history.findLast(h=>(!after||h.time>after)&&(revision?h.text.includes('החזירה את העדכון להשלמות:'):h.text.includes('החזירה להשלמות:')));
 const text=(revision?b.revision?.feedback:b.feedback)||message?.text.replace(/^.*?(?:הוחזר להשלמות:|הדרישות להשלמות:)\s*/,'')||history?.text.split('להשלמות:').slice(1).join('להשלמות:').trim();
 if(!text)return undefined;
 return {text,requestedBy:message?.author||Object.entries(USERS).find(([,u])=>history?.text.startsWith(u.full+' '))?.[0]||briefTraffic(b),requestedAt:message?.time||history?.time||'',...((revision?b.revision?.status==='pending':b.stage==='pending')?{resubmittedAt:b.revision?.submittedAt||b.history.at(-1)?.time}: {})};
}
export function returnedFromCompletion(b:Brief){return (b.stage==='pending'||b.revision?.status==='pending')&&!!briefCompletionRequest(b);}
export function returnInstructions(b:Brief){return b.revision?.status==='returned'?b.revision.feedback:b.feedback;}
export function updateReturnInstructions(s:DemoState,id:number,note:string,actor:UserId):DemoState{
 requireTraffic(s,id,actor);requirePermission(s,actor,'return');const b=s.briefs.find(b=>b.id===id)!;
 const revision=b.revision?.status==='returned';
 if(!revision&&b.stage!=='returned')throw new Error('הבריף אינו ממתין להשלמות.');
 const value=note.trim();if(!value)throw new Error('יש לפרט אילו השלמות נדרשות.');if(value===returnInstructions(b).trim())return s;
 const text=USERS[actor].full+' עדכנה את הדרישות להשלמות: '+value;
 const next={...s,briefs:s.briefs.map(x=>x.id===id?{...x,...(revision?{revision:{...x.revision!,feedback:value,completionRequest:{text:value,requestedBy:actor,requestedAt:new Date().toISOString()}}}:{feedback:value,completionRequest:{text:value,requestedBy:actor,requestedAt:new Date().toISOString()}}),history:[...x.history,log(text)],messages:x.messages.map(m=>!m.resolved&&(revision?(m.kind==='revision-return'||m.text.startsWith('העדכון הוחזר להשלמות:')):(m.kind==='brief-return'||m.text.startsWith('הבריף הוחזר להשלמות:')))?{...m,resolved:true}:m)}:x)};
 return sendReturnNotice(next,id,actor,text,revision?'revision-return':'brief-return');
}

export interface WorkerAlert {id:string;briefId:number;kind:'summary'|'deadline'|'approval'|'update';title:string;detail:string;role?:string;}
export function workerAlerts(s:DemoState,memberId:string,now=new Date()):WorkerAlert[]{
 const alerts:WorkerAlert[]=[];
 for(const b of s.briefs){
  if(b.splitIds?.length||b.frozen||!['active','completed'].includes(b.stage))continue;
  const mine=b.roles.filter(role=>b.assignees[role]===memberId);
  for(const role of mine){
   if(roleStatus(b,role)==='done'&&!currentMemberSummaries(b).some(c=>c.role===role))alerts.push({id:`summary:${b.id}:${role}`,briefId:b.id,kind:'summary',role,title:'חסר סיכום ביצוע',detail:b.stage==='active'?'המשימה סומנה כסיימתי, אך סיכום הביצוע עדיין לא מולא.':'הבריף הועבר להמשך טיפול, אך סיכום הביצוע שלך חסר בתיעוד.'});
  }
  if(b.stage!=='active')continue;
  if(mine.length&&b.updated&&!b.updateSeen?.includes(memberId)){
   const fields=b.approvedUpdate?.changes.map(c=>c.label).filter(Boolean).slice(0,3).join(' · ');
   alerts.push({id:`update:${b.id}`,briefId:b.id,kind:'update',title:'הבריף עודכן',detail:fields?`הטראפיק אישרה שינוי ב${fields}. כדאי לעבור על העדכון לפני המשך העבודה.`:'הטראפיק אישרה עדכון לבריף. כדאי לעבור על הפרטים לפני המשך העבודה.'});
  }
  const due=new Date(b.deadline).getTime();
  if(mine.some(role=>roleStatus(b,role)==='waiting')&&Number.isFinite(due)&&due<=now.getTime()+24*60*60*1000)alerts.push({id:`deadline:${b.id}`,briefId:b.id,kind:'deadline',title:due<now.getTime()?'מועד ההגשה עבר':'מועד ההגשה מתקרב',detail:'העבודה שלך עדיין לא התחילה · '+deadlineText(b.deadline)});
  if(memberReviewNeedsApproval(b,memberId))alerts.push({id:`approval:${b.id}`,briefId:b.id,kind:'approval',title:'ביצוע ממתין לאישורך',detail:'הצוות סיים את הביצוע והחומרים מוכנים לבדיקה שלך.'});
 }
 return alerts.sort((a,b)=>['update','summary','approval','deadline'].indexOf(a.kind)-['update','summary','approval','deadline'].indexOf(b.kind));
}

export function nextRound(b:Brief,actor:UserId=briefAccount(b)):Brief{if(currentOrganization){const u=currentOrganization.users.find(u=>u.id===actor);if(!u||!effectivePermissions(currentOrganization,u).includes('close'))throw new Error('אין הרשאה לפתיחת סבב המשך.');}if(!canManageBrief(b,actor))throw new Error('רק ניהול הלקוח האחראי או מנהלת הלקוחות יכולה לפתוח סבב המשך.');if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני פתיחת סבב המשך.');return {...b,completionRequest:undefined,priorityDate:undefined,memberSummaries:[],completionHistory:roundCompletions(b),completion:undefined,approvals:undefined,studioReview:undefined,approvedUpdate:undefined,updateSeen:[],revision:undefined,splitIds:undefined,round:b.round+1,request:'סבב תיקונים',stage:'draft',work:'waiting',task:'',deliverables:'',materials:'',feedback:'',assignees:{},approverAssignments:{},roleWork:{},roleTasks:{},previousSummary:b.completion?completionText(b.completion):b.previousSummary||`סיכום סבב ${b.round}\nמה בוצע: ${b.task}\nתוצרים: ${b.deliverables}`};}

// Existing browser records retain their prior work state until individually updated.
export function roleStatus(b:Brief,role:string):WorkStatus{return b.assignees[role]?(b.roleWork?.[role]??b.work):'waiting';}
export function memberStatus(b:Brief,memberId:string):WorkStatus{const roles=b.roles.filter(r=>b.assignees[r]===memberId);const states=roles.map(r=>roleStatus(b,r));return states.length&&states.every(s=>s==='done')?'done':states.some(s=>s!=='waiting')?'working':'waiting';}
export function cycleMemberWork(state:DemoState,id:number,memberId:string):DemoState{
 const b=state.briefs.find(b=>b.id===id);if(!b)return state;
 return setMemberWorkStatus(state,id,memberId,memberStatus(b,memberId)==='working'?'done':'working');
}
export function setMemberWorkStatus(state:DemoState,id:number,memberId:string,next:WorkStatus):DemoState{
 const b=state.briefs.find(b=>b.id===id);if(!b||b.frozen||b.stage!=='active'||!b.roles.some(r=>b.assignees[r]===memberId))return state;
 const current=memberStatus(b,memberId);if(current===next)return state;
 if(pendingBriefAssignment(b,memberId))throw new Error('יש לאשר את קבלת הבריף לפני תחילת העבודה.');
 if(!['waiting','working','done'].includes(next)||current==='waiting'&&next==='done')throw new Error('יש להתחיל עבודה לפני שמסיימים אותה.');
 requirePermission(state,memberUser(memberId),next==='working'?'start':'finish');
 const roleWork=Object.fromEntries(b.roles.map(r=>[r,b.assignees[r]===memberId?next:roleStatus(b,r)]));
 const work:WorkStatus=b.roles.every(r=>b.assignees[r]&&roleWork[r]==='done')?'done':Object.values(roleWork).some(s=>s!=='waiting')?'working':'waiting';
 const updated={...state,briefs:state.briefs.map(x=>x.id===id?{...x,roleWork,work,memberSummaries:(x.memberSummaries||[]).map(c=>next==='working'&&c.memberId===memberId&&c.round===b.round&&x.assignees[c.role]===memberId?{...c,needsReview:true}:c),messages:next==='working'?x.messages.map(m=>m.noticeContext?.type==='studio-correction'&&m.recipient===memberUser(memberId)&&m.round===b.round?{...m,resolved:true}:m):x.messages,history:[...x.history,log(`${state.members.find(m=>m.id===memberId)?.name??memberId} עדכן סטטוס ל${next==='done'?'סיימתי':WORK[next]}`)]}:x)};
 return recordMemberStatus(updated,id,memberId,next);
}

export const CONTENT_LABELS:Record<keyof BriefContent,string>={briefNumber:'מספר הבריף',client:'לקוח',title:'שם הבריף',background:'רקע',task:'המשימה עכשיו',deliverables:'תוצרים נדרשים',materials:'חומרים וקישורים',deadline:'מועד הגשה',department:'סוג הבריף',roles:'תפקידים נדרשים',roleTasks:'הנחיות לצוות',approvers:'גורמים מאשרים',informed:'בעלי תפקידים לידיעה',customValues:'שדות נוספים'};
export function briefContent(b:Brief):BriefContent{const {client,title,background,task,deliverables,materials,deadline,department,roles,roleTasks,approvers=[],informed=[],customValues={}}=normalizeRoles(b);return {briefNumber:displayBriefNumber(b),client,title,background,task,deliverables,materials,deadline,department,roles,roleTasks,approvers,informed,customValues};}
export function revisionDraft(b:Brief):Brief{return normalizeRoles({...b,...b.revision?.content,feedback:b.revision?.feedback||''});}
function resolveRevisionNotice(b:Brief):Brief{return {...b,messages:b.messages.map(m=>m.id===b.revision?.notificationId?{...m,resolved:true}:m)};}
export function saveBriefRevision(s:DemoState,draft:Brief,submit:boolean,actor:UserId=briefAccount(draft)):DemoState{requirePermission(s,actor,'edit');if(submit)requirePermission(s,actor,'submit');
 if(!canManageBrief(draft,actor))throw new Error('אין הרשאה לעריכת הבריף');
 const b=s.briefs.find(x=>x.id===draft.id);if(!b||b.stage!=='active')throw new Error('ניתן לעדכן רק בריף פעיל.');
 validateClient(draft,b);
 if(submit)validateCustomFields(draft);
 const content=briefContent(draft);
 if(content.department!==b.department)throw new Error('עדכון בריף פעיל נשאר במחלקה שאליה שובץ.');
 if(submit&&(!content.client.trim()||!content.title.trim()||!content.deliverables.trim()||!content.deadline||!content.roles.length))throw new Error('יש להשלים את שדות החובה והתפקידים.');
 if(submit&&content.department==='combined'&&ROLE_GROUPS.some(g=>!g.roles.some(r=>content.roles.includes(r))))throw new Error('יש לבחור תפקיד בכל מחלקה.');
 if(submit&&JSON.stringify(content)===JSON.stringify(briefContent(b)))throw new Error('לא בוצעו שינויים בבריף.');
 if(submit)s={...s,briefs:s.briefs.map(x=>x.id===b.id?{...x,messages:x.messages.map(m=>m.kind==='revision-return'||m.text.startsWith('העדכון הוחזר להשלמות:')?{...m,resolved:true}:m)}:x)};
 const request=briefCompletionRequest(b);const revision:BriefRevision={approvalRequired:submit||revisionNeedsApproval(b),completionRequest:request?{...request,...(submit?{resubmittedAt:new Date().toISOString()}: {})}:undefined,content,status:submit?'pending':'draft',feedback:submit?'':b.revision?.feedback||'',submittedAt:new Date().toISOString()};
 let next={...s,briefs:s.briefs.map(x=>x.id===b.id?{...resolveRevisionNotice(x),revision,history:[...x.history,log(USERS[actor].full+(submit?' שלחה עדכון לבריף הפעיל לאישור טראפיק':' שמרה טיוטת עדכון'))]}:x)};
 if(submit){
  next=sendSystemMessage(next,b.id,actor,'traffic',b.frozen?'נשלחו תיקונים לבריף המוקפא לבדיקת הטראפיק.':'נשלח עדכון לבריף הפעיל לאישור הטראפיק לפני העברתו לצוותים.');
  next=sendInfoNotice(next,b.id,actor,[briefTraffic(b)],USERS[actor].full+' עדכנה את הבריף. העדכון ממתין לאישורך.',{type:'revision',submittedAt:revision.submittedAt});
 }
 return next;
}
export function approveBriefRevision(s:DemoState,id:number,assign:Record<string,string>,actor?:UserId):DemoState{
 actor=requireTraffic(s,id,actor);requirePermission(s,actor,'approve');
 const b=s.briefs.find(x=>x.id===id);if(!b||b.stage!=='active'||b.revision?.status!=='pending')throw new Error('אין עדכון שממתין לאישור.');
 if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני אישור העדכון.');
 const c=b.revision.content;validateDepartmentAssignment({...b,...c},assign);// Assignment stays at the traffic's discretion here too: unassigned roles show as missing; assigned ones must be valid.
 if(c.roles.some(r=>!!assign[r]&&!s.members.some(m=>m.id===assign[r]&&m.role===r&&userActive(memberUser(m.id)))))throw new Error('יש לשבץ איש צוות מתאים לתפקיד.');
 const apply=(old:Brief,content:BriefContent):Brief=>{
   const assignees=Object.fromEntries(content.roles.filter(r=>!!assign[r]).map(r=>[r,assign[r]]));
   const roleWork=Object.fromEntries(content.roles.map(r=>[r,old.assignees[r]===assign[r]&&roleStatus(old,r)!=='done'?roleStatus(old,r):'waiting'])) as Record<string,WorkStatus>;
   return routeDraft(normalizeRoles({...resolveRevisionNotice(old),...content,memberSummaries:[],approverAssignments:approvalAssignments(s,{...old,...content},assign),informedAssignments:informedAssignmentsFrom(s,normalizeRoles({...old,...content}),assign),assignees,roleWork,work:Object.values(roleWork).some(v=>v==='working')?'working':'waiting',revision:undefined,approvals:undefined,updated:true,updateSeen:[],approvedUpdate:{approvedAt:new Date().toISOString(),changes:contentChanges(old,content)},frozen:false,freezeReason:'',history:[...old.history,log(USERS[actor!].full+' אישרה את העדכון והעבירה את הבריף המעודכן לצוות')]}),old);
 };
 const ids=[id,...(b.splitIds||[])];
 let next={...s,briefs:s.briefs.map(x=>{
   if(x.id===id)return apply(x,c);
   if(!b.splitIds?.includes(x.id))return x;
   const child=normalizeRoles({...x,...c,department:x.department,title:c.title+' · '+DEPTS[x.department]});
   return apply(x,{...briefContent(child),task:''});
 })};
 for(const bid of ids){const target=next.briefs.find(x=>x.id===bid)!,old=s.briefs.find(x=>x.id===bid)!;next=sendWorkNotice(next,bid,target.assignees['ארט']==='yaniv'&&!target.splitIds?.length?'art':'all','הבריף עודכן באישור הטראפיק. יש לעיין בפרטים המעודכנים לפני המשך העבודה.',actor);next=notifyBriefAssignment(next,bid,actor,[...new Set(Object.values(target.assignees))].filter(memberId=>!Object.values(old.assignees).includes(memberId)));next=notifyInformed(next,bid,actor,Object.values(target.informedAssignments||{}).filter(memberId=>!Object.values(old.informedAssignments||{}).includes(memberId)));}
 return next;
}
export function returnBriefRevision(s:DemoState,id:number,note:string,actor?:UserId):DemoState{
 actor=requireTraffic(s,id,actor);requirePermission(s,actor,'return');
 if(!note.trim())throw new Error('יש לפרט אילו השלמות נדרשות.');
 const b=s.briefs.find(x=>x.id===id);if(!b||b.stage!=='active'||b.revision?.status!=='pending')throw new Error('אין עדכון שממתין לאישור.');
 if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני החזרת העדכון.');
 const next={...s,briefs:s.briefs.map(x=>x.id===id?{...resolveRevisionNotice(x),revision:{...b.revision!,status:'returned' as const,approvalRequired:true,completionRequest:{text:note.trim(),requestedBy:actor!,requestedAt:new Date().toISOString()},feedback:note.trim()},history:[...x.history,log(USERS[actor!].full+' החזירה את העדכון להשלמות: '+note.trim())]}:x)};
 return sendReturnNotice(next,id,actor,'העדכון הוחזר להשלמות: '+note.trim(),'revision-return');
}
export function freezeFormValues(note=''):{reason:string;required:string}{
 const marker='\nמה נדרש: ',index=note.indexOf(marker);
 return {reason:(index<0?note:note.slice(0,index)).replace(/^סיבת ההקפאה: /,''),required:index<0?'':note.slice(index+marker.length)};
}
export function setBriefFrozen(s:DemoState,id:number,frozen:boolean,note='',actor?:UserId):DemoState{
 actor=requireTraffic(s,id,actor);requirePermission(s,actor,'freeze');
 const b=s.briefs.find(x=>x.id===id);if(!b)return s;
 if(b.frozen===frozen&&(!frozen||b.freezeReason===note.trim()))return s;
 if(frozen&&!note.trim())throw new Error('יש לציין סיבה להקפאת הבריף.');
 const ids=[id,...(b.splitIds||[])];
 let next={...s,briefs:s.briefs.map(x=>ids.includes(x.id)?{...x,frozen,freezeReason:frozen?note.trim():'',history:[...x.history,log(frozen?USERS[actor!].full+(b.frozen?' עדכנה את הנחיות ההקפאה: ':' הקפיאה את הבריף: ')+note.trim():USERS[actor!].full+' הסירה את ההקפאה')]}:x)};
 for(const bid of ids){const target=next.briefs.find(x=>x.id===bid)!;next=sendWorkNotice(next,bid,target.assignees['ארט']==='yaniv'&&!target.splitIds?.length?'art':'all',frozen?'הבריף מוקפא. יש לעצור פעולות בבריף עד להודעה חדשה. '+note.trim():'ההקפאה הוסרה. הבריף חזר לסטטוס הקודם.',actor);next=sendInfoNotice(next,bid,actor,[briefAccount(target),...Object.values(target.assignees).map(memberUser)],frozen?'הבריף הוקפא על ידי '+USERS[actor!].full+'.':'ההקפאה הוסרה על ידי '+USERS[actor!].full+'.',{type:'freeze',frozen});}
 next=sendSystemMessage(next,id,actor,'account',frozen?'בריף מוקפא - '+note.trim():'ההקפאה הוסרה באישור הטראפיק. הבריף חזר לסטטוס הקודם.');
 return next;
}

function sendWorkNotice(s:DemoState,id:number,recipient:string,text:string,actor:UserId=briefTraffic(s.briefs.find(b=>b.id===id)!)):DemoState{
 const cleared={...s,briefs:s.briefs.map(b=>b.id===id?{...b,messages:b.messages.map(m=>m.kind==='work-notice'||isTraffic(m.author)&&['הבריף מוקפא.','הבריף עודכן באישור','ההקפאה הוסרה.'].some(t=>m.text.startsWith(t))?{...m,resolved:true}:m)}:b)};
 const next=sendSystemMessage(cleared,id,actor,recipient,text);
 return {...next,briefs:next.briefs.map(b=>b.id===id?{...b,messages:b.messages.map((m,i)=>i===b.messages.length-1?{...m,kind:'work-notice'}:m)}:b)};
}

function backfillStatusChat(s:DemoState):DemoState{
 if(s.statusChatBackfilled)return s;
 let result=s;
 for(const b of s.briefs){
  if(!['active','completed','closed'].includes(b.stage)||b.splitIds?.length)continue;
  for(const memberId of new Set(b.roles.map(r=>b.assignees[r]).filter(Boolean))){
   const status=memberStatus(b,memberId);
   if(status==='waiting'||b.messages.some(m=>m.kind==='member-status'&&m.memberId===memberId&&m.round===b.round))continue;
   const person=s.members.find(m=>m.id===memberId);if(!person)continue;
   const stamp=(work:WorkStatus)=>{
    const summary=currentMemberSummaries(b).find(c=>c.memberId===memberId);
    const history=b.history.filter(h=>h.text.includes(person.name)&&h.text.includes(work==='working'?'בעבודה':'סיימתי')).at(-1);
    const time=history?.time||(work==='done'?summary?.savedAt||b.completion?.finishedAt:undefined)||b.history.at(-1)?.time||b.messages.at(-1)?.time||new Date().toISOString();
    result=recordMemberStatus(result,b.id,memberId,work);
    result={...result,briefs:result.briefs.map(x=>x.id===b.id?{...x,messages:x.messages.map((m,i)=>i===x.messages.length-1?{...m,id:'demo-status-'+b.id+'-'+b.round+'-'+memberId+'-'+work,time}:m)}:x)};
   };
   stamp('working');if(status==='done')stamp('done');
  }
 }
 return {...result,statusChatBackfilled:true};
}
function recordMemberStatus(s:DemoState,id:number,memberId:string,status:WorkStatus,updateSummary=false):DemoState{
 const person=s.members.find(m=>m.id===memberId);if(!person)return s;
 return {...s,briefs:s.briefs.map(b=>{
  if(b.id!==id)return b;
  const summaries=currentMemberSummaries(b).filter(c=>c.memberId===memberId);
  const details=summaries.map(c=>'מה בוצע: '+c.performed+'\nמה נשלח ולמי: '+c.sent+(c.links?'\nקישורים לחומרים: '+c.links:'')).join('\n\n');
  const resumed=b.messages.some(m=>m.kind==='member-status'&&m.memberId===memberId&&m.round===b.round&&m.workStatus==='done');
  const text=status==='working'?(resumed?'ממשיך עבודה':'התחלתי עבודה'):status==='waiting'?'החזרתי את המשימה להמתנה':('סיימתי עבודה'+(details?'\n'+details:'\nסיכום הביצוע טרם מולא.'));
  const latest=b.messages.findLast(m=>m.kind==='member-status'&&m.memberId===memberId&&m.round===b.round);
  if(updateSummary&&latest?.workStatus==='done')return {...b,messages:b.messages.map(m=>m.id===latest.id?{...m,text}:m)};
  const event:Message={id:messageId(),author:memberUser(memberId),memberId,memberName:person.name,memberRole:person.role,kind:'member-status',system:true,infoRecipients:[...new Set([briefTraffic(b),briefAccount(b)])],round:b.round,workStatus:status,recipient:'all',text,time:new Date().toISOString(),resolved:true};
  return {...b,messages:[...b.messages,event]};
 })};
}
// A summary kept after returning to work (needsReview) counts again only once the member confirms or updates it.
export function currentMemberSummaries(b:Brief):MemberCompletion[]{return (b.memberSummaries||[]).filter(c=>c.round===b.round&&b.roles.includes(c.role)&&b.assignees[c.role]===c.memberId&&roleStatus(b,c.role)==='done'&&!c.needsReview&&(!c.approval||c.approval.status==='approved'));}
export function summaryNeedsConfirmation(b:Brief,role:string):boolean{return (b.memberSummaries||[]).some(c=>c.round===b.round&&c.role===role&&b.assignees[role]===c.memberId&&!!c.needsReview);}
export function memberSummaryAction(b:Brief,role:string):{mode:'create'|'view'|'edit';label:string}{
 const summary=(b.memberSummaries||[]).find(c=>c.round===b.round&&c.role===role&&c.memberId===b.assignees[role]);
 // After returning to work the saved summary is kept but marked for review; offer to update it.
 return !summary?{mode:'create',label:'סיכום ביצוע'}:summary.needsReview?{mode:'edit',label:'אישור או עדכון הסיכום'}:{mode:'view',label:'צפיה בסיכום ביצוע'};
}
export function saveMemberCompletion(s:DemoState,id:number,memberId:string,role:string,fields:Pick<MemberCompletion,'performed'|'sent'|'links'>):DemoState{
 requirePermission(s,memberUser(memberId),'summarize');
 {const w=s.briefs.find(b=>b.id===id);if(w&&w.roles.includes(role)&&w.assignees[role]===memberId&&roleStatus(w,role)==='working')s=setMemberWorkStatus(s,id,memberId,'done');}
 const b=s.briefs.find(b=>b.id===id),person=s.members.find(m=>m.id===memberId);
 if(!b||!person||b.stage!=='active'||b.frozen||b.splitIds?.length||!b.roles.includes(role)||b.assignees[role]!==memberId||roleStatus(b,role)!=='done')throw new Error('ניתן לסכם רק משימה שלך שסומנה כסיימתי בבריף פעיל.');
 if(!fields.performed.trim()||!fields.sent.trim())throw new Error('יש למלא מה בוצע ומה נשלח.');
 const summary:MemberCompletion={memberId,name:person.name,role,round:b.round,performed:fields.performed.trim(),sent:fields.sent.trim(),links:fields.links.trim(),savedAt:new Date().toISOString()};
 const updated={...s,briefs:s.briefs.map(x=>x.id===id?{...x,memberSummaries:[...(x.memberSummaries||[]).filter(c=>!(c.role===role&&c.round===b.round)),summary],history:[...x.history,log(person.name+' שמר/ה סיכום ביצוע לסבב '+b.round)]}:x)};
 const next=recordMemberStatus(updated,id,memberId,'done',true),current=next.briefs.find(x=>x.id===id)!;
 const notified=current.roles.every(r=>currentMemberSummaries(current).some(item=>item.role===r))&&!b.roles.every(r=>currentMemberSummaries(b).some(item=>item.role===r))?sendInfoNotice(next,id,memberUser(memberId),[briefTraffic(b)],approvalRoles(current).length?'כל סיכומי הביצוע של הצוות הושלמו. הבריף נשלח לאישור.':'כל סיכומי הביצוע של הצוות הושלמו. הבריף מוכן לסיכום הטראפיק.'):next;
 return startApprovals(notified,id,memberUser(memberId));
}
export function teamCompletionFields(b:Brief,members:Member[]){
 const summaries=currentMemberSummaries(b);
 const section=(key:'performed'|'sent')=>b.roles.map(role=>{const c=summaries.find(c=>c.role===role),name=members.find(m=>m.id===b.assignees[role])?.name||'טרם שובץ';return role+' · '+name+':\n'+(c?.[key]||'טרם הוגש סיכום ביצוע');}).join('\n\n');
 return {performed:section('performed'),sent:section('sent'),links:summaries.filter(c=>c.links).map(c=>c.role+' · '+c.name+'\n'+c.links).join('\n\n')};
}
// Read snapshots from completed rounds, including older saves with only a current completion.
export function roundCompletions(b:Brief):Completion[]{
 const rounds=new Map<number,Completion>();
 for(const c of b.completionHistory||[])rounds.set(c.round,c);
 if(b.completion)rounds.set(b.completion.round,b.completion);
 return [...rounds.values()].sort((a,c)=>a.round-c.round);
}
export function completionRecipient(b:Brief,c:Completion):string{
 if(c.recipientName)return c.recipientName;
 const mentioned=ACCOUNTS.filter(id=>(c.sent+' '+c.notes).includes(USERS[id].full));
 if(mentioned.length)return mentioned.map(id=>USERS[id].full).join(' · ');
 // Reconstruct older snapshots from the recorded account transfers, not today's owner.
 let account=briefAccount(b);
 for(const event of [...b.history].sort((a,c)=>Date.parse(c.time)-Date.parse(a.time))){
  if(Date.parse(event.time)<=Date.parse(c.finishedAt))continue;
  const former=ACCOUNTS.find(id=>event.text.includes('מניהולה של '+USERS[id].full+' לניהולה של '));
  if(former)account=former;
 }
 return USERS[account].full;
}
export function completionText(c:Completion){return 'סיכום סבב '+c.round+'\nהצוותים שעבדו: '+c.team+'\nמה בוצע: '+c.performed+'\nמה נשלח ולמי: '+(c.recipientName?c.recipientName+' · ':'')+c.sent+(c.links?'\nחומרים וקישורים: '+c.links:'')+(c.notes?'\nהערות: '+c.notes:'');}
export function finishBrief(s:DemoState,id:number,fields:Pick<Completion,'performed'|'sent'|'links'|'notes'>,confirmed:boolean,actor?:UserId):DemoState{
 actor=requireTraffic(s,id,actor);requirePermission(s,actor,'complete');
 const b=s.briefs.find(x=>x.id===id);
 if(!b||b.stage!=='active'||b.splitIds?.length)throw new Error('יש לסיים את הביצוע בבריף העבודה הפעיל.');
 if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני סיום הביצוע.');
 if(b.studioReview&&b.studioReview.status!=='approved')throw new Error('יש לקבל את אישור הארט לביצוע לפני העברה לניהול הלקוח.');
 if(!b.studioReview&&approvalsPending(b).length&&approvalRoles(b).some(r=>b.approvals?.[r]))throw new Error('יש לקבל את אישור כל הגורמים המאשרים לפני המסירה לניהול הלקוח.');
 if(b.revision)throw new Error('יש להשלים את הטיפול בעדכון הבריף לפני סיום הביצוע.');
 const summaries=currentMemberSummaries(b);
 if(!confirmed||!summaries.length)throw new Error('נדרש סיכום ביצוע של איש צוות ואישור הטראפיק לסיום.');
 const aggregate=teamCompletionFields(b,s.members);
 const completion:Completion={authorId:actor,recipientName:USERS[briefAccount(b)].full,...aggregate,notes:fields.notes.trim(),memberSummaries:structuredClone(summaries),round:b.round,team:b.roles.map(r=>r+' '+(s.members.find(m=>m.id===b.assignees[r])?.name||'לא שובץ')).join(' · '),finishedAt:new Date().toISOString()};
 const next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,stage:'completed',work:'done',roleWork:Object.fromEntries(x.roles.map(r=>[r,'done' as WorkStatus])),completion,completionHistory:[...(x.completionHistory||[]),completion],updated:false,history:[...x.history,log(USERS[actor!].full+' סיימה את הביצוע והעבירה סיכום לניהול הלקוח')]}:x)};
 return sendInfoNotice(next,id,actor,[briefAccount(b)],'הביצוע הסתיים והבריף הועבר לניהול הלקוח '+USERS[briefAccount(b)].full+'.');
}
export function updateCompletionNotes(s:DemoState,id:number,notes:string,actor:UserId):DemoState{
 requirePermission(s,actor,'complete');const b=s.briefs.find(x=>x.id===id);
 if(!b||!canHandleTraffic(b,actor)||!b.completion||!['completed','closed'].includes(b.stage))throw new Error('רק הטראפיק יכולה לעדכן את ההערות בסיכום ביצוע שהושלם.');
 const value=notes.trim();if(value===b.completion.notes)return s;
 const completion={...b.completion,notes:value};
 const next={...s,briefs:s.briefs.map(x=>x.id===id?{...x,completion,completionHistory:x.completionHistory?.map(c=>c.round===completion.round&&c.finishedAt===completion.finishedAt?{...c,notes:value}:c),history:[...x.history,log(USERS[actor].full+' עדכנה הערות להמשך טיפול בסיכום סבב '+completion.round)]}:x)};
 return sendInfoNotice(sendSystemMessage(next,id,actor,briefAccount(b),'עודכנו הערות הטראפיק בסיכום הביצוע, סבב '+completion.round+':\n'+(value||'ההערות הוסרו.')),id,actor,[briefAccount(b)],'הערות הטראפיק בסיכום הביצוע עודכנו.');
}
export function closeBrief(s:DemoState,id:number,actor:UserId=briefAccount(s.briefs.find(b=>b.id===id)!)):DemoState{requirePermission(s,actor,'close');
 if(!s.briefs.some(b=>b.id===id&&canManageBrief(b,actor)))throw new Error('רק ניהול הלקוח האחראי או מנהלת הלקוחות יכולה לסגור בריף.');
 const b=s.briefs.find(x=>x.id===id);if(!b||b.stage!=='completed')throw new Error('אפשר לסגור בריף רק לאחר סיכום הביצוע על ידי הטראפיק.');
 if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני סגירת הבריף.');
 const next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,stage:'closed',messages:x.messages.map(m=>m.kind==='work-notice'?{...m,resolved:true}:m),history:[...x.history,log(USERS[actor].name+' סגרה את הבריף לאחר אישור הלקוח')]}:x)};
 return sendInfoNotice(sendSystemMessage(next,id,actor,'traffic','הבריף נסגר סופית לאחר אישור הלקוח ונשמר בארכיון.'),id,actor,[briefTraffic(b)],'ניהול הלקוח סגר את הבריף לאחר אישור הלקוח.');
}

export function contentChanges(b:Brief,c:BriefContent){
 const old=briefContent(b);
 const display=(key:keyof BriefContent,v:BriefContent[keyof BriefContent])=>key==='customValues'?customFieldText(v as Record<string,string>):key==='deadline'?deadlineText(String(v)):key==='department'?DEPTS[v as Department]:Array.isArray(v)?v.join(' · '):typeof v==='object'?Object.entries(v).map(([r,t])=>r+': '+t).join('\n'):String(v||'לא הוזן');
 return (Object.keys(CONTENT_LABELS) as (keyof BriefContent)[]).filter(k=>JSON.stringify(k==='informed'?old[k]||[]:old[k])!==JSON.stringify(k==='informed'?c[k]||[]:c[k])).map(k=>({label:CONTENT_LABELS[k],before:display(k,old[k]),after:display(k,c[k])}));
}
export function acknowledgeUpdate(s:DemoState,id:number,memberId:string):DemoState{
 const b=s.briefs.find(x=>x.id===id);if(!b||!b.updated||b.updateSeen?.includes(memberId)||!Object.values(b.assignees).includes(memberId))return s;
 const name=s.members.find(m=>m.id===memberId)?.name||memberId;
 const next={...s,briefs:s.briefs.map(x=>x.id===id?{...x,updateSeen:[...(x.updateSeen||[]),memberId],messages:x.messages.map(m=>m.kind==='work-notice'&&m.recipient==='art'&&memberId==='yaniv'&&!x.frozen?{...m,resolved:true}:m),history:[...x.history,log(name+' אישר שקרא את עדכון הבריף')]}:x)};
 return sendInfoNotice(sendSystemMessage(next,id,memberUser(memberId),'all',name+' קרא את עדכון הבריף ואישר שהבין את השינויים.'),id,memberUser(memberId),[briefTraffic(b)],name+' אישר שקרא את עדכון הבריף.');
}

function renameDemoClient(s:DemoState):DemoState{
 // Keep the brief's ownership, workflow and saved edits while replacing the old demo client.
 return {...s,briefs:s.briefs.map(b=>{
  const text=JSON.stringify(b);
  return /Crown Bingo|קראון בינגו/.test(text)?JSON.parse(text.replace(/Crown Bingo|קראון בינגו/g,'שטראוס')) as Brief:b;
 })};
}

function ensureNoaExamples(s:DemoState):DemoState{
 const examples:{key:string;client:string;title:string;days:number;hour:string;studio?:boolean;stage:Stage;work:WorkStatus;task:string;deliverables:string;frozen?:boolean;review?:boolean;updated?:boolean}[]=[
  {key:'iced-coffee',client:'שטראוס',title:'קמפיין קפה קר לדרך',days:0,hour:'18:00',stage:'active',work:'working',task:'לפתח שני כיווני קריאייטיב שמדגישים הפסקת קפה קרה בדרך לעבודה.',deliverables:'שתי סקיצות לפוסט וסטורי ושלוש חלופות כותרת.'},
  {key:'family-internet',client:'בזק',title:'באנרים לחבילת גלישה משפחתית',days:1,hour:'12:00',studio:true,stage:'active',work:'waiting',task:'להתאים את המאסטר המאושר לחמישה גדלי באנרים, תוך שמירה על קריאות המחיר.',deliverables:'חמישה באנרים וקובצי מקור מסודרים.'},
  {key:'breakfast',client:'פרונטו קפה',title:'השקת תפריט ארוחות בוקר',days:3,hour:'18:00',stage:'active',work:'waiting',task:'להציע שפה חזותית וכותרות לתפריט הבוקר החדש, עם דגש על חומרי גלם טריים.',deliverables:'מודעת השקה, פוסט וסטורי.'},
  {key:'chocolate-gifts',client:'שטראוס',title:'מודעות למארזי שוקולד לחג',days:4,hour:'16:00',stage:'active',work:'working',updated:true,task:'לעדכן את כיוון המארזים לפי צילום המוצר החדש ולהבליט את אפשרות המשלוח.',deliverables:'שתי מודעות דיגיטליות ומאסטר לשילוט בחנות.'},
  {key:'travel-stories',client:'פלאפון',title:'סטוריז לחבילת גלישה בחו״ל',days:5,hour:'11:00',studio:true,stage:'active',work:'working',task:'להפיק שלושה סטוריז לפי המאסטר, עם מחיר, נפח גלישה והנעה לרכישה.',deliverables:'שלושה קובצי סטורי בגודל 1080×1920.'},
  {key:'garden-lighting',client:'לומינה',title:'קטלוג תאורת גינה',days:2,hour:'15:30',studio:true,stage:'active',work:'done',review:true,task:'לעמד ארבעה עמודי קטלוג ולבדוק התאמה בין התמונות, שמות הדגמים והמחירים.',deliverables:'קטלוג PDF בן ארבעה עמודים וקובץ מקור.'},
  {key:'young-savers',client:'דיסקונט',title:'קמפיין חיסכון לצעירים',days:6,hour:'18:00',stage:'active',work:'working',frozen:true,task:'לפתח כיוון קריאייטיבי שממחיש חיסכון למטרה אישית בשפה צעירה ופשוטה.',deliverables:'שני כיווני קופי וסקיצה למודעה.'},
  {key:'hosting-bundles',client:'נובה מרקט',title:'מבצע מארזי אירוח',days:7,hour:'14:00',stage:'pending',work:'waiting',task:'להכין מהלך למארזי אירוח, עם הצעת ערך ברורה והמחשה של תכולת המארז.',deliverables:'מודעת מבצע, פוסט ורצועת אתר.'},
  {key:'workstations',client:'לוגיטק פתרונות',title:'עמוד נחיתה לעמדות עבודה',days:4,hour:'12:00',studio:true,stage:'returned',work:'waiting',task:'לעצב עמוד נחיתה שמציג שלושה פתרונות לעמדות עבודה וכולל טופס יצירת קשר.',deliverables:'עיצוב למחשב ולמובייל וקובץ מסירה לפיתוח.'},
  {key:'coffee-preorder',client:'פרונטו קפה',title:'מודעות להזמנת קפה מראש',days:1,hour:'18:00',stage:'active',work:'done',task:'להכין כותרת וסקיצה המדגישות הזמנה מראש ואיסוף מהיר מהסניף.',deliverables:'מודעת אפליקציה ושתי התאמות לרשתות החברתיות.'},
  {key:'upgrade-mailing',client:'בזק',title:'דיוור שדרוג ללקוחות קיימים',days:0,hour:'13:00',studio:true,stage:'completed',work:'done',task:'לעצב דיוור עם הצעת השדרוג, פרטי החבילה וכפתור מעבר להזמנה.',deliverables:'עיצוב דיוור למחשב ולמובייל וקובצי תמונה ליישום.'},
  {key:'drinks-signage',client:'שטראוס',title:'שילוט למקררי משקאות',days:-1,hour:'16:00',studio:true,stage:'closed',work:'done',task:'להכין שילוט מדף ומדבקות מקרר בהתאם למידות ולרשימת המוצרים שאושרו.',deliverables:'שלושה קובצי PDF סגורים לדפוס וקובצי מקור.'}
 ];
 const briefs=[...s.briefs];let next=Math.max(s.nextId,...briefs.map(b=>b.id+1));
 let priority=Math.max(0,...briefs.map(b=>b.priority))+1;
 for(const [index,e] of examples.entries()){
  const demoKey='noa-expanded-'+e.key;if(briefs.some(b=>b.demoKey===demoKey))continue;
  const traffic=clientTraffic(e.client),trafficName=USERS[traffic].full;
  const id=next++,now=new Date().toISOString(),roles=e.studio?['סטודיו']:['ארט','קופירייטרים'];
  const assigned=['active','completed','closed'].includes(e.stage);
  const assignees:Record<string,string>=!assigned?{}:e.studio?{'סטודיו':index%2?'itai':'studio-second'}:{'ארט':index===2?'dana':'yaniv','קופירייטרים':index===2||e.frozen?'shani':'daniel'};
  const feedback=e.stage==='returned'?'יש להשלים את מידות אזורי התוכן ואת נוסח הטופס המאושר לפני השיבוץ.':'';
  const b:Brief={...newBrief(id),demoKey,accountId:'account2',client:e.client,title:e.title,deadline:dateAt(e.days,e.hour),priority:priority++,department:e.studio?'studio':'creative',roles,roleTasks:Object.fromEntries(roles.map(role=>[role,role==='קופירייטרים'?'לנסח שתי חלופות כותרת וטקסטים תומכים בהתאם למשימה.':e.task])),assignees,roleWork:Object.fromEntries(Object.keys(assignees).map(role=>[role,e.work])),stage:e.stage,work:e.work,frozen:!!e.frozen,feedback,background:`מהלך עבור ${e.client}: ${e.title}. התוצרים יתבססו על השפה המותגית המאושרת ויותאמו לערוצי הפרסום.`,task:e.task,deliverables:e.deliverables,history:[log('נועה לוי פתחה את הבריף')],messages:[]};
  if(assigned)b.history.push(log(trafficName+' אישרה את הבריף ושיבצה את הצוות'));
  if(e.frozen){b.freezeReason='ממתינים לאישור הלקוח על תנאי החיסכון והנוסח המשפטי. נועה תעדכן את הבריף לאחר קבלת האישור; אין להמשיך בביצוע לפני אישור מאיה.';b.history.push(log(trafficName+' הקפיאה את הבריף עד להשלמת אישור הלקוח'));}
  if(feedback){b.history.push(log(trafficName+' החזירה להשלמות: '+feedback));b.messages.push({id:'noa-return-'+id,author:traffic,recipient:'account2',text:feedback,time:now,resolved:false});}
  if(e.updated){b.updated=true;b.approvedUpdate={approvedAt:now,changes:[{label:'הרקע',before:'להציע כיוון למארזי שוקולד לחג.',after:e.task}]};b.messages.push({id:'noa-update-'+id,author:traffic,recipient:'all',text:'צילום המוצר החדש אושר. יש לעדכן את הסקיצות בהתאם להנחיות בבריף.',time:now,resolved:false});}
  if(e.review){b.approvers=['ארט'];b.approverAssignments={'ארט':'yaniv'};b.studioReview={status:'pending',reviewer:'yaniv',performed:'עומדו ארבעה עמודי קטלוג ונבדקו התמונות, שמות הדגמים והמחירים.',materials:'ארבעה עמודי קטלוג PDF מוכנים לבדיקת ארט.',attachments:[],feedback:'',submittedAt:now};b.messages.push({id:'noa-review-'+id,author:traffic,recipient:'art',text:'הקטלוג מוכן. יניב, נדרש אישורך לפני ההעברה לנועה.',time:now,resolved:false});}
  if(e.stage==='completed'||e.stage==='closed'){
   b.completion={authorId:traffic,round:1,team:'סטודיו: '+(assignees['סטודיו']==='itai'?'איתי רוזן':'תמר הדר'),performed:'הושלמו העיצוב וההתאמות ונבדקו התוצרים מול הבריף המאושר.',sent:e.deliverables,links:'',notes:'התוצרים הועברו לנועה לבדיקה מול הלקוח.',finishedAt:now};b.completionHistory=[b.completion];b.history.push(log('הביצוע הסתיים והסיכום נשלח לנועה'));
   b.messages.push({id:'noa-completed-'+id,author:traffic,recipient:'account2',text:completionText(b.completion),time:now,resolved:e.stage==='closed'});
   if(e.stage==='closed')b.history.push(log('נועה סגרה את הבריף לאחר אישור הלקוח'));
  }
  briefs.push(b);
 }
 return {...s,briefs,nextId:next};
}

function ensureStudioReviewDemo(s:DemoState):DemoState{
 if(s.briefs.some(b=>b.demoKey==='studio-art-review'))return {...s,briefs:s.briefs.map(b=>b.demoKey==='studio-art-review'&&b.client==='שטראוס'&&b.title==='התאמות קמפיין דיגיטל'&&b.studioReview?.status==='pending'?{...b,client:'פלאפון',title:'השקת אייפונים',trafficId:clientTraffic('פלאפון'),studioReview:{...b.studioReview,submittedAt:new Date(Math.min(Date.parse(b.studioReview.submittedAt)||Date.now(),Date.now()-4*3600000)).toISOString()}}:b)};
 const id=Math.max(s.nextId,...s.briefs.map(b=>b.id+1)),now=new Date(Date.now()-4*3600000).toISOString();
 const example:Brief={...newBrief(id),demoKey:'studio-art-review',approvers:['יניב אשואל · ארט'],accountId:'account',trafficId:clientTraffic('פלאפון'),client:'פלאפון',title:'השקת אייפונים',department:'studio',roles:['סטודיו'],roleTasks:{'סטודיו':'התאמת המאסטר המאושר לפורמטים של הקמפיין והכנת החומרים לבדיקת ארט.'},assignees:{'סטודיו':'itai'},roleWork:{'סטודיו':'done'},stage:'active',work:'done',priority:Math.max(...s.briefs.map(b=>b.priority),0)+1,background:'התאמות סטודיו למהלך השקת האייפונים לפני מסירת התוצרים לניהול הלקוח.',task:'בדיקת ההתאמות שבוצעו לפי המאסטר הקריאייטיבי המאושר.',deliverables:'פריסת באנרים לקמפיין דיגיטל וסיכום ביצוע.',materials:'/studio-review-demo.html',studioReview:{status:'pending',reviewer:'yaniv',performed:'הסטודיו הכין התאמות למאסטר המאושר, עדכן את פריסת הכותרות ובדק את מיקום הלוגו והדמות. החומרים מוכנים לבדיקת הארט. מצורף צילום משטח עבודה להמחשת הבדיקה.',materials:'/studio-review-demo.html',attachments:[{name:'צילום משטח העבודה.png',url:'/figma-workspace.png'},{name:'סיכום ביצוע.txt',url:'/studio-execution-summary.txt'}],feedback:'',submittedAt:now},messages:[{id:'studio-review-'+id,author:clientTraffic('פלאפון'),recipient:'art',text:'הסטודיו סיים את ההתאמות. יניב, נדרש אישורך לביצוע לפני העברה לניהול הלקוח.',time:now,resolved:false}],history:[{time:now,text:'הסטודיו סיים את הביצוע. נשלח לבדיקת ארט'}]};
 return {...s,nextId:id+1,briefs:[...s.briefs,example]};
}
export function decideStudioReview(s:DemoState,id:number,decision:'approved'|'changes',note:string,reviewer:string):DemoState{requirePermission(s,memberUser(reviewer),'review');
 const b=s.briefs.find(x=>x.id===id);if(!b||b.stage!=='active'||b.frozen||b.studioReview?.status!=='pending'||b.studioReview.reviewer!==reviewer)throw new Error('הביצוע אינו ממתין לאישורך כרגע.');
 if(decision==='changes'&&!note.trim())throw new Error('יש לפרט אילו תיקונים נדרשים.');
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,memberSummaries:decision==='changes'?[]:x.memberSummaries,studioReview:{...x.studioReview!,status:decision,feedback:note.trim(),decisionAt:new Date().toISOString()},work:decision==='changes'?'waiting':'done',roleWork:Object.fromEntries(x.roles.map(r=>[r,decision==='changes'?'waiting' as WorkStatus:'done' as WorkStatus])),messages:x.messages.map(m=>m.recipient===memberUser(reviewer)&&m.text.startsWith('הסטודיו סיים את ההתאמות.')?{...m,resolved:true}:m),history:[...x.history,log(decision==='approved'?(s.members.find(m=>m.id===reviewer)?.name||'המאשר')+' אישר את ביצוע הסטודיו':'נשלחו תיקונים: '+note.trim())]}:x)};
 const reviewerName=s.members.find(m=>m.id===reviewer)?.name||'הגורם המאשר';
 next=sendInfoNotice(next,id,memberUser(reviewer),[briefTraffic(b)],decision==='approved'?reviewerName+' אישר את הבריף.':'נשלחו תיקונים. '+reviewerName+' ביקש: '+note.trim());
 const workers=[...new Set(Object.values(b.assignees))].filter(Boolean);
 if(decision==='approved')return sendInfoNotice(next,id,memberUser(reviewer),workers.map(memberUser),reviewerName+' אישר את הביצוע.');
 for(const memberId of workers){
  const person=s.members.find(m=>m.id===memberId);
  next=appendMessage(next,id,memberUser(reviewer),memberUser(memberId),reviewerName+' שלח תיקונים לביצוע'+(person?' עבור '+person.name:'')+': '+note.trim());
  next={...next,briefs:next.briefs.map(x=>x.id===id?{...x,messages:x.messages.map((m,i)=>i===x.messages.length-1?{...m,noticeContext:{type:'studio-correction',target:memberId}}:m)}:x)};
 }
 return next;
}
export function resubmitStudioReview(s:DemoState,id:number,actor?:UserId):DemoState{
 actor=requireTraffic(s,id,actor);requirePermission(s,actor,'approve');
 const b=s.briefs.find(x=>x.id===id);if(!b||b.frozen||b.studioReview?.status!=='changes')return s;
 if(b.roles.some(role=>!b.assignees[role]||roleStatus(b,role)!=='done'||!currentMemberSummaries(b).some(summary=>summary.role===role)))throw new Error('יש להמתין לסיום התיקונים ולסיכומי הביצוע לפני שליחה חוזרת לאישור.');
 const next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,work:'done',roleWork:Object.fromEntries(x.roles.map(r=>[r,'done' as WorkStatus])),studioReview:{...x.studioReview!,status:'pending',submittedAt:new Date().toISOString(),decisionAt:undefined},history:[...x.history,log('הטראפיק אישרה שבוצעו התיקונים ושלחה שוב לאישור ארט')]}:x)};
 const text='הסטודיו סיים את ההתאמות. התיקונים בוצעו והחומרים ממתינים לבדיקה חוזרת.';
 return appendMessage(sendSystemMessage(next,id,actor,memberUser(b.studioReview!.reviewer),text),id,actor,memberUser(b.studioReview!.reviewer),text);
}

export function chatMembers(s:DemoState,b:Brief):Member[]{
 const parentId=b.parentId||(b.splitIds?.length?b.id:undefined);
 const related=parentId?s.briefs.filter(x=>x.parentId===parentId):[b];
 const ids=new Set(related.flatMap(x=>[...Object.values(x.assignees),...Object.values(x.approverAssignments||{})]));
 if(b.studioReview)ids.add(b.studioReview.reviewer);
 return s.members.filter(m=>ids.has(m.id));
}

function ensureRoundExamples(s:DemoState):DemoState{return {...s,briefs:s.briefs.map(b=>{
 if(b.demoKey?.startsWith('noa-expanded-')||b.demoKey?.startsWith('presentation-rounds-')||b.demoKey?.startsWith('studio-portfolio-'))return b;
 if(b.completionHistory?.length||!['לומינה','לוגיטק פתרונות'].includes(b.client))return b;
 if(b.client==='לומינה'&&b.id!==4825)return b;
 const studio=b.department==='studio';const rows=studio?[['הוכנה פריסת גדלים ראשונית לבאנרים לפי המאסטר המאושר.','מצגת פריסות ושש סקיצות JPG.'],['עודכנו הכותרות ומיקום הלוגו בעקבות הערות הארט.','פריסות מעודכנות לבדיקה שנייה.'],['בוצעו תיקוני יישור ובדיקת המידות לקראת מסירה.','קבצים סופיים וסיכום בדיקת הסטודיו.']]:[['פותחו שתי חלופות קופי ועוצבה מודעת השקה.','מצגת Lumina_Launch_R1.pdf ושתי סקיצות JPG.'],['נבחר כיוון והותאמו הכותרת והמסר לפי הערות הלקוח.','מודעה מעודכנת ומצגת סבב 2.']];
 const history=rows.map(([performed,sent],i)=>({round:i+1,team:studio?'סטודיו: איתי · אישור ארט: יניב אשואל':'קופי: דניאל גולן · ארט: יניב אשואל',performed,sent,links:'',notes:'סבב לדוגמה לצורך ההדגמה.',finishedAt:new Date(Date.now()-(rows.length-i)*86400000).toISOString()}));
 return {...b,completionHistory:history,round:Math.max(b.round,history.length+1),previousSummary:completionText(history.at(-1)!)};
 })};}

function ensureCompletedExamples(s:DemoState):DemoState{
 let next=Math.max(s.nextId,...s.briefs.map(b=>b.id+1));const briefs=[...s.briefs];
 const examples=[{key:'completed-bezeq-demo',client:'בזק',title:'קמפיין סיבים · התאמות דיגיטל',studio:true,rows:[['הוכנו שש התאמות לפורמטים דיגיטליים לפי המאסטר המאושר.','מצגת פריסות ושישה קובצי JPG.'],['תוקנו הכותרות ומיקום הלוגו לפי הערות הארט ונבדקו המידות.','שישה באנרים סופיים וקובצי מקור.']]},{key:'completed-strauss-demo',client:'שטראוס',title:'השקת סדרת חטיפים · קמפיין קיץ',studio:false,rows:[['פותחו שני כיווני קופי ועוצבו סקיצות ראשוניות.','מצגת עם שתי חלופות קריאייטיב.'],['פותח הכיוון שנבחר ועודכנו הכותרת וצילום המוצר.','מצגת כיוון נבחר ושלוש סקיצות.'],['הוטמעו הערות הלקוח ונבדקו המסרים והעיצוב לפני מסירה.','מודעת השקה מאושרת ומאסטר להמשך עבודת הסטודיו.']]}];
 for(const e of examples){if(briefs.some(b=>b.demoKey===e.key))continue;
 const team=e.studio?'סטודיו: איתי רוזן · אישור ארט: יניב אשואל':'ארט: יניב אשואל · קופי: דניאל גולן';
 const history=e.rows.map(([performed,sent],i)=>({authorId:clientTraffic(e.client),round:i+1,team,performed,sent,links:'',notes:'סבב לדוגמה למצגת.',finishedAt:new Date(Date.now()-(e.rows.length-i)*86400000).toISOString()}));
 const completion=history.at(-1)!;
 briefs.push({...newBrief(next++),demoKey:e.key,client:e.client,title:e.title,department:e.studio?'studio':'creative',roles:e.studio?['סטודיו']:['ארט','קופירייטרים'],assignees:e.studio?{'סטודיו':'itai'}:{'ארט':'yaniv','קופירייטרים':'daniel'},roleWork:e.studio?{'סטודיו':'done'}:{'ארט':'done','קופירייטרים':'done'},stage:'completed',work:'done',round:history.length,background:'דוגמה לבריף שהביצוע שלו הסתיים וממתין לסגירה או להמשך עבודה.',task:completion.performed,deliverables:completion.sent,completion,completionHistory:history,previousSummary:completionText(history[history.length-2]),history:history.map(c=>({time:c.finishedAt,text:'סבב '+c.round+' הסתיים: '+c.performed})),messages:[{id:'completion-'+e.key,author:clientTraffic(e.client),recipient:'account',text:completionText(completion),time:completion.finishedAt,resolved:false}]});
 }
 return {...s,nextId:next,briefs};
}

export function memberBriefs(s:DemoState,memberId:string,includeApprovals=false):Brief[]{return s.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&(Object.values(b.assignees).includes(memberId)||includeApprovals&&Object.values(b.approverAssignments||{}).includes(memberId))).sort((a,b)=>compareMemberPriority(s,memberId,a,b));}

export function reassignMember(s:DemoState,id:number,role:string,memberId:string,actor:UserId='traffic'):DemoState{requirePermission(s,actor,'assign');if(userRole(actor)==='studioManager'&&!managedStudioMembers(s,actor).some(m=>m.id===memberId))throw new Error('יש לבחור איש צוות מתוך הסטודיו שלך.');
 const b=s.briefs.find(x=>x.id===id),person=s.members.find(m=>m.id===memberId&&m.role===role);
 if(!b||!canHandleTraffic(b,actor)||b.stage!=='active'||b.splitIds?.length||!b.roles.includes(role)||!person||!userActive(memberUser(memberId)))throw new Error('לא ניתן לבצע את שינוי השיבוץ.');
 if(userRole(actor)==='studioManager'&&b.assignees[role]&&!managedStudioMembers(s,actor,true).some(m=>m.id===b.assignees[role]))throw new Error('אפשר להעביר רק עבודה של אנשי הסטודיו שבאחריותך.');
 validateDepartmentAssignment(b,{...b.assignees,[role]:memberId});
 const previous=b.assignees[role];if(previous===memberId)return s;
 const roleWork=Object.fromEntries(b.roles.map(r=>[r,r===role?'waiting':roleStatus(b,r)])) as Record<string,WorkStatus>;
 const work:WorkStatus=Object.values(roleWork).some(v=>v!=='waiting')?'working':'waiting';
 const description=USERS[actor].full+' שינתה את שיבוץ '+role+' מ'+(s.members.find(m=>m.id===previous)?.name||'טרם שובץ')+' ל'+person.name+'. המשימה הועברה למצב בהמתנה.';
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,memberSummaries:x.memberSummaries,assignees:{...x.assignees,[role]:memberId},roleWork,work,updateSeen:(x.updateSeen||[]).filter(v=>v!==memberId),history:[...x.history,log(description)]}:x.id===b.parentId?{...x,assignees:{...x.assignees,[role]:memberId}}:x)};
 const updated=next.briefs.find(x=>x.id===id)!;
 if(!chatMembers(next,updated).some(m=>m.id==='yaniv'))next={...next,briefs:next.briefs.map(x=>x.id===id?{...x,messages:x.messages.map(m=>m.recipient==='art'?{...m,resolved:true}:m)}:x)};
 next=notifyBriefAssignment(sendSystemMessage(next,id,actor,memberId==='yaniv'?'art':'all',description),id,actor,[memberId]);
 return sendInfoNotice(next,id,actor,[briefAccount(b),briefTraffic(b),...Object.values(updated.assignees).filter(id=>id!==memberId).map(memberUser)],'השיבוץ לתפקיד '+role+' השתנה ל'+person.name+'.',{type:'assignment',role,target:memberId});
}

// Completing a missing approver on an active brief (traffic's "השלמת שיבוץ").
export function assignApprover(s:DemoState,id:number,role:string,personId:string,actor:UserId='traffic'):DemoState{requirePermission(s,actor,'assign');
 const b=s.briefs.find(x=>x.id===id);
 if(!b||!canHandleTraffic(b,actor)||b.stage!=='active'||b.splitIds?.length||!(b.approvers||[]).includes(role)||role==='טראפיק')throw new Error('לא ניתן לשבץ גורם מאשר.');
 const valid=role==='תקציבאי/ת'?ACCOUNTS.includes(personId as AccountId):s.members.some(m=>m.id===personId&&m.role===role&&userActive(memberUser(m.id)));
 if(!valid)throw new Error('יש לשבץ גורם מאשר לתפקיד '+role);
 const previous=b.approverAssignments?.[role];if(previous===personId)return s;
 const name=(id:string)=>s.members.find(m=>m.id===id)?.name||USERS[id as UserId]?.full||'טרם שובץ';
 const description=USERS[actor].full+' שיבצה '+name(personId)+' כגורם מאשר ('+role+')'+(previous?' במקום '+name(previous):'')+'.';
 const pendingApproval=b.approvals?.[role]&&b.approvals[role].status!=='approved'?{...b.approvals,[role]:{...b.approvals[role],reviewer:personId}}:b.approvals;
 const next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,approverAssignments:{...x.approverAssignments,[role]:personId},approvals:pendingApproval,history:[...x.history,log(description)]}:x)};
 const recipient=(role==='תקציבאי/ת'?personId:memberUser(personId)) as UserId;
 return startApprovals(sendInfoNotice(next,id,actor,[recipient],'שובצת כגורם מאשר ('+role+') בבריף '+displayBriefNumber(b)+' · '+b.title+'.',{type:'assignment',role,target:personId}),id,actor);
}

// ---------- Approvals (Figma 33a–33c) ----------
// After every assigned team member finished and submitted a summary, the brief goes to all assigned approvers in parallel.
// An approver approves, or sends corrections to chosen team members; only they return to waiting, and when they finish
// again the brief returns only to that approver. Handover to account management waits until every approver approved.
// Account management is not part of brief approvals; traffic approves through the handover itself.
export const NON_APPROVAL_ROLES=['טראפיק','תקציבאי/ת'];
export function approvalRoles(b:Brief):string[]{return (b.approvers||[]).filter(r=>!NON_APPROVAL_ROLES.includes(r)&&!!b.approverAssignments?.[r]);}
export function approverUser(role:string,id:string):UserId{return (role==='תקציבאי/ת'?id:memberUser(id)) as UserId;}
export function approvalsPending(b:Brief):string[]{return approvalRoles(b).filter(r=>b.approvals?.[r]?.status!=='approved');}
export function myApprovalRole(b:Brief,viewer:UserId):string|undefined{return Object.entries(b.approvals||{}).find(([r,a])=>a.status==='pending'&&approverUser(r,a.reviewer)===viewer)?.[0];}
function teamReady(b:Brief,memberIds?:string[]):boolean{const roles=b.roles.filter(r=>!!b.assignees[r]&&(!memberIds||memberIds.includes(b.assignees[r])));return roles.length>0&&roles.every(r=>roleStatus(b,r)==='done'&&currentMemberSummaries(b).some(c=>c.role===r));}
export function startApprovals(s:DemoState,id:number,actor:UserId):DemoState{
 const b=s.briefs.find(x=>x.id===id);if(!b||b.stage!=='active'||b.frozen||b.splitIds?.length||b.studioReview)return s;
 const roles=approvalRoles(b);if(!roles.length)return s;
 const now=new Date().toISOString();const approvals={...(b.approvals||{})};const sent:string[]=[];
 for(const role of roles){const a=approvals[role],reviewer=b.approverAssignments![role];
  if(!a&&teamReady(b)){approvals[role]={status:'pending',reviewer,sentAt:now};sent.push(role);}
  else if(a?.status==='changes'&&teamReady(b,a.targets)){approvals[role]={...a,status:'pending',reviewer,sentAt:now};sent.push(role);}
 }
 if(!sent.length)return s;
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,approvals,history:[...x.history,log('הבריף נשלח לאישור: '+sent.join(' · '))]}:x)};
 for(const role of sent)next=sendInfoNotice(next,id,actor,[approverUser(role,b.approverAssignments![role])],'הבריף '+displayBriefNumber(b)+' · '+b.title+' ממתין לאישורך.');
 return sendInfoNotice(next,id,actor,[briefTraffic(b)],'הבריף נשלח לאישור.');
}
export function decideApproval(s:DemoState,id:number,role:string,decision:'approved'|'changes',note:string,targets:string[],actor:UserId):DemoState{
 const b=s.briefs.find(x=>x.id===id),a=b?.approvals?.[role];
 if(!b||!a||b.stage!=='active'||b.frozen||a.status!=='pending'||approverUser(role,a.reviewer)!==actor)throw new Error('הבריף אינו ממתין לאישורך כרגע.');
 const now=new Date().toISOString();const name=s.members.find(m=>m.id===a.reviewer)?.name||USERS[actor]?.full||'הגורם המאשר';
 if(decision==='approved'){
  const next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,approvals:{...x.approvals,[role]:{...a,status:'approved',approvedAt:now}},history:[...x.history,log(name+' אישר/ה את הביצוע')]}:x)};
  return sendInfoNotice(next,id,actor,[briefTraffic(b)],name+' אישר/ה את הביצוע.');
 }
 const members=[...new Set(targets)].filter(t=>b.roles.some(r=>b.assignees[r]===t));
 if(!note.trim())throw new Error('יש לפרט מה צריך לתקן.');if(!members.length)throw new Error('יש לבחור למי מאנשי הצוות ההערות מיועדות.');
 const roleWork=Object.fromEntries(b.roles.map(r=>[r,members.includes(b.assignees[r])?'waiting':roleStatus(b,r)])) as Record<string,WorkStatus>;
 const work:WorkStatus=Object.values(roleWork).some(v=>v!=='waiting')?'working':'waiting';
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,roleWork,work,approvals:{...x.approvals,[role]:{...a,status:'changes',changesAt:now,note:note.trim(),targets:members}},memberSummaries:(x.memberSummaries||[]).map(c=>c.round===x.round&&members.includes(c.memberId)?{...c,needsReview:true}:c),history:[...x.history,log(name+' שלח/ה הערות לתיקון')]}:x)};
 for(const memberId of members){
  next=appendMessage(next,id,actor,memberUser(memberId),name+' שלח/ה הערות לתיקון: '+note.trim());
  next={...next,briefs:next.briefs.map(x=>x.id===id?{...x,messages:x.messages.map((m,i)=>i===x.messages.length-1?{...m,noticeContext:{type:'studio-correction',target:memberId}}:m)}:x)};
 }
 return sendInfoNotice(next,id,actor,[briefTraffic(b)],name+' שלח/ה הערות לתיקון ל'+members.map(m=>s.members.find(x=>x.id===m)?.name||m).join(' ול')+'.');
}

// ---------- Execution summary as a chat message ----------
// A member sends the summary from the chat: account management gets it for attention, traffic (and any chosen chat
// participants) for information. When the brief has an approver, the summary first goes only to the approver; the
// brief's traffic gets one update that is removed when the approver decides. After approval the regular routing runs.
const FEMALE_FIRST_NAMES=new Set(['דנה','מיכל','נועה','יעל','מאיה','רעות','ליה','תמר','שירה','שני','נגה','עדי','הילה','רונית','קרן','ענבל','אורית','גלית','שרון','ליאת']);
export function genderRole(name:string,role:string){return role==='תקציבאי/ת'?(isFemaleName(name)?'תקציבאית':'תקציבאי'):role;}
export function isFemaleName(name:string){return FEMALE_FIRST_NAMES.has((name||'').trim().split(' ')[0]);}
// How the app addresses a person: the form chosen in personal settings, else a guess from the first name.
export function addressesAsFemale(name:string,userId?:string){const u=userId?currentOrganization?.users.find(x=>x.id===userId):currentOrganization?.users.find(x=>x.name===name);return u?.address?u.address==='f':isFemaleName(name);}
export function pastVerb(name:string,male:string,female:string){return isFemaleName(name)?female:male;}
// 'מנהל קריאייטיב' → 'מנהל הקריאייטיב'
export function definiteRole(role:string){return role.replace(/^(מנהל|מנהלת)\s+(?!ה)/,'$1 ה');}
export function summaryApprover(s:DemoState,b:Brief,memberId:string):{role:string;reviewer:string;user:UserId;name:string}|undefined{
 for(const role of approvalRoles(b)){const reviewer=b.approverAssignments![role];if(!reviewer||reviewer===memberId)continue;const user=approverUser(role,reviewer);if(!userActive(user))continue;
  return {role,reviewer,user,name:s.members.find(m=>m.id===reviewer)?.name||USERS[user]?.full||reviewer};}
 return undefined;
}
export function memberSummaryFor(b:Brief,role:string):MemberCompletion|undefined{return (b.memberSummaries||[]).find(c=>c.round===b.round&&c.role===role&&c.memberId===b.assignees[role]);}
export function pendingSummaryApprovals(b:Brief,viewer:UserId):MemberCompletion[]{return (b.memberSummaries||[]).filter(c=>c.round===b.round&&c.approval?.status==='pending'&&approverUser(c.approval.role,c.approval.reviewer)===viewer&&b.assignees[c.role]===c.memberId);}
// Every chat message about one member's summary in a round joins the thread of the first one (resends, approval, decisions).
function summaryThreadRoot(b:Brief|undefined,role:string,round:number):string|undefined{return b?.messages.find(m=>m.system&&m.kind==='member-summary'&&m.summaryRef?.role===role&&m.summaryRef.round===round)?.id;}
function pushMessages(s:DemoState,id:number,messages:Message[]):DemoState{return {...s,briefs:s.briefs.map(x=>x.id===id?{...x,messages:[...x.messages,...messages]}:x)};}
export function sendMemberSummary(s:DemoState,id:number,memberId:string,role:string,fields:{note:string;performed:string;sent:string;links:string;info:UserId[]}):DemoState{
 const author=memberUser(memberId);requirePermission(s,author,'summarize');
 const b=s.briefs.find(x=>x.id===id),person=s.members.find(m=>m.id===memberId);
 if(!b||!person||b.stage!=='active'||b.frozen||b.splitIds?.length||!b.roles.includes(role)||b.assignees[role]!==memberId||roleStatus(b,role)==='waiting')throw new Error('ניתן לשלוח סיכום רק למשימה שלך שנמצאת בעבודה בבריף פעיל.');
 if(!fields.performed.trim())throw new Error('יש לפרט מה עשית.');
 const now=new Date().toISOString(),approver=summaryApprover(s,b,memberId);
 const info=[...new Set([briefTraffic(b),...fields.info])].filter(u=>u!==author&&u!==briefAccount(b)&&userActive(u));
 const summary:MemberCompletion={memberId,name:person.name,role,round:b.round,note:fields.note.trim(),performed:fields.performed.trim(),sent:fields.sent.trim(),links:fields.links.trim(),info,savedAt:now,approval:approver?{role:approver.role,reviewer:approver.reviewer,status:'pending',sentAt:now}:undefined};
 const roleWork=Object.fromEntries(b.roles.map(r=>[r,r===role?'done':roleStatus(b,r)])) as Record<string,WorkStatus>;
 const work:WorkStatus=b.roles.every(r=>b.assignees[r]&&roleWork[r]==='done')?'done':Object.values(roleWork).some(v=>v!=='waiting')?'working':'waiting';
 // Earlier approval requests and correction notes for this summary are settled by the new send.
 const settled=(m:Message)=>(m.summaryRef?.role===role&&m.summaryRef.round===b.round&&!m.system&&!m.resolved)||(m.noticeContext?.type==='studio-correction'&&m.recipient===author&&m.round===b.round&&!m.resolved)||(!!m.replyTo&&m.recipient===author&&!m.resolved&&b.messages.some(o=>o.id===m.replyTo&&o.summaryRef?.role===role&&o.summaryRef.round===b.round));
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id!==id?x:{...x,roleWork,work,memberSummaries:[...(x.memberSummaries||[]).filter(c=>!(c.role===role&&c.round===b.round)),summary],messages:x.messages.filter(m=>!(m.noticeContext?.type==='summary-approval'&&m.noticeContext.role===role&&m.noticeContext.target===memberId)).map(m=>settled(m)?{...m,resolved:true,resolvedBy:author,resolvedAt:now}:m),history:[...x.history,log(person.name+(approver?' שלח/ה סיכום ביצוע לאישור '+approver.name:' שלח/ה סיכום ביצוע')+' · סבב '+b.round)]})};
 if(!approver)return routeMemberSummary(next,id,role);
 const chatId=messageId(),ref={memberId,role,round:b.round,approval:true};
 const short=approvalShortRole(approver.role);
 next=pushMessages(next,id,[
  {id:chatId,author,recipient:'all',system:true,kind:'member-summary',replyTo:summaryThreadRoot(b,role,b.round),summaryRef:ref,memberId,memberName:person.name,memberRole:role,round:b.round,text:person.name+' '+pastVerb(person.name,'שלח','שלחה')+' סיכום ביצוע בריף לאישור '+approver.name+' · '+short,time:now,resolved:true},
  {id:messageId(),author,recipient:approver.user,system:false,summaryRef:{...ref,chatId},memberId,memberName:person.name,memberRole:role,round:b.round,text:summary.note||'מצורף סיכום הביצוע שלי לאישורך.',time:now,resolved:false},
 ]);
 return sendInfoNotice(next,id,author,[briefTraffic(b)],person.name+' · '+roleLabel(role)+' '+pastVerb(person.name,'שלח','שלחה')+' את סיכום הבריף לאישור '+approver.name+', '+definiteRole(approver.role),{type:'summary-approval',role,target:memberId});
}
function approvalShortRole(role:string){return role.replace(/^(מנהל|מנהלת)\s+(ה)?/,'מ. ');}
// Regular routing: a green chat message with the summary link, account management for attention, the rest for information.
function routeMemberSummary(s:DemoState,id:number,role:string):DemoState{
 const b=s.briefs.find(x=>x.id===id);const c=b&&memberSummaryFor(b,role);if(!b||!c)return s;
 const author=memberUser(c.memberId),now=new Date().toISOString(),chatId=messageId(),ref={memberId:c.memberId,role,round:b.round};
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,memberSummaries:(x.memberSummaries||[]).map(m=>m===c?{...m,sentAt:now}:m)}:x)};
 next=pushMessages(next,id,[
  {id:chatId,author,recipient:'all',system:true,kind:'member-summary',replyTo:summaryThreadRoot(b,role,b.round),summaryRef:ref,memberId:c.memberId,memberName:c.name,memberRole:role,round:b.round,text:c.name+' '+pastVerb(c.name,'שלח','שלחה')+' סיכום ביצוע בריף',time:now,resolved:true},
  {id:messageId(),author,recipient:briefAccount(b),system:false,summaryRef:{...ref,chatId},memberId:c.memberId,memberName:c.name,memberRole:role,round:b.round,text:c.note||'סיכום הביצוע שלי מוכן.',time:now,resolved:false},
 ]);
 const info=(c.info||[briefTraffic(b)]).filter(u=>u!==author);
 if(info.length)next=pushMessages(next,id,[{id:messageId(),author,recipient:briefAccount(b),kind:'info-notice',system:true,infoRecipients:info,noticeContext:{type:'member-summary',role,target:c.memberId},summaryRef:ref,memberId:c.memberId,memberName:c.name,memberRole:role,round:b.round,text:c.note||'',time:now,resolved:true}]);
 // 'All summaries are in' is announced by the notification policy (ready).
 return next;
}
export function decideMemberSummary(s:DemoState,id:number,role:string,decision:'approved'|'changes',note:string,actor:UserId):DemoState{
 const b=s.briefs.find(x=>x.id===id);const c=b&&memberSummaryFor(b,role);const a=c?.approval;
 if(!b||!c||!a||a.status!=='pending'||b.stage!=='active'||b.frozen||approverUser(a.role,a.reviewer)!==actor)throw new Error('הסיכום אינו ממתין לאישורך כרגע.');
 const now=new Date().toISOString(),approverName=s.members.find(m=>m.id===a.reviewer)?.name||USERS[actor]?.full||'הגורם המאשר';
 const request=b.messages.findLast(m=>m.summaryRef?.approval&&m.summaryRef.role===role&&m.summaryRef.round===b.round&&!m.system);
 // The traffic update about the pending approval is replaced by what happens next.
 const base=(x:Brief,approval:SummaryApproval,extra:Partial<MemberCompletion>={})=>({...x,memberSummaries:(x.memberSummaries||[]).map(m=>m===c?{...m,...extra,approval}:m),messages:x.messages.filter(m=>!(m.noticeContext?.type==='summary-approval'&&m.noticeContext.role===role&&m.noticeContext.target===c.memberId)).map(m=>m.id===request?.id?{...m,resolved:true,resolvedBy:actor,resolvedAt:now}:m)});
 if(decision==='approved'){
  let next:DemoState={...s,briefs:s.briefs.map(x=>{if(x.id!==id)return x;const y=base(x,{...a,status:'approved',decidedAt:now});
   const all=y.roles.filter(r=>y.assignees[r]&&y.assignees[r]!==a.reviewer).every(r=>memberSummaryFor(y,r)?.approval?.role===a.role&&memberSummaryFor(y,r)?.approval?.status==='approved');
   return {...y,approvals:all?{...y.approvals,[a.role]:{status:'approved',reviewer:a.reviewer,sentAt:a.sentAt,approvedAt:now}}:y.approvals,history:[...y.history,log(approverName+' אישר/ה את סיכום הביצוע של '+c.name)]};})};
  next=pushMessages(next,id,[{id:messageId(),author:actor,recipient:'all',system:true,kind:'member-summary',replyTo:summaryThreadRoot(b,role,b.round),summaryRef:{memberId:c.memberId,role,round:b.round,approval:true},memberId:c.memberId,memberName:c.name,memberRole:role,round:b.round,text:definiteRole(a.role)+' '+pastVerb(approverName,'אישר','אישרה')+' את סיכום הביצוע של '+c.name.split(' ')[0]+' · '+roleLabel(role),time:now,resolved:true}]);
  return routeMemberSummary(next,id,role);
 }
 if(!note.trim())throw new Error('יש לפרט מה צריך לתקן.');
 const roleWork=Object.fromEntries(b.roles.map(r=>[r,r===role?'working':roleStatus(b,r)])) as Record<string,WorkStatus>;
 let next:DemoState={...s,briefs:s.briefs.map(x=>x.id!==id?x:{...base(x,{...a,status:'changes',decidedAt:now,note:note.trim()},{needsReview:true}),roleWork,work:'working' as WorkStatus,history:[...x.history,log(approverName+' החזיר/ה את סיכום הביצוע של '+c.name+' לתיקונים')]})};
 next=appendMessage(next,id,actor,memberUser(c.memberId),note.trim(),request?.id);
 return sendInfoNotice(next,id,actor,[briefTraffic(b)],approverName+' '+pastVerb(approverName,'החזיר','החזירה')+' את סיכום הביצוע של '+c.name+' · '+roleLabel(role)+' עם הערות לתיקון.',{type:'summary-approval',role,target:c.memberId});
}

export function restoreCompletedBrief(s:DemoState,id:number,actor:UserId=briefAccount(s.briefs.find(b=>b.id===id)!)):DemoState{requirePermission(s,actor,'close');
 const b=s.briefs.find(x=>x.id===id);if(!b||!canManageBrief(b,actor)||b.stage!=='closed')throw new Error('רק ניהול הלקוח יכול להחזיר בריף מהארכיון.');
 if(b.frozen)throw new Error('יש להסיר את ההקפאה לפני החזרת הבריף מהארכיון.');
 const text=USERS[actor].full+' החזירה את הבריף מהארכיון לבריפים מבוצעים, ללא פתיחת סבב חדש.';
 const next:DemoState={...s,briefs:s.briefs.map(x=>x.id===id?{...x,stage:'completed',history:[...x.history,log(text)]}:x)};
 return sendSystemMessage(next,id,actor,'traffic',text);
}

// Populate demonstration content only for finished assignments; preserve authored summaries.
export function ensureDemoSummaries(s:DemoState):DemoState {
 return {...s,briefs:s.briefs.map(b=>{
  if(!['active','completed','closed'].includes(b.stage)||b.splitIds?.length)return b;
  const summaries=[...(b.memberSummaries||[])];
  for(const role of b.roles){
   const member=s.members.find(m=>m.id===b.assignees[role]);
   if(!member)continue;
   const events=b.messages.filter(m=>m.kind==='member-status'&&m.memberId===member.id&&m.round===b.round);
   if(events.some(m=>!m.id.startsWith('demo-status-'))){
    // Repair only legacy placeholders created automatically after a real first completion.
    // A saved summary or a pre-existing demo summary must never be removed.
    const firstDone=events.find(m=>m.workStatus==='done');
    const saved=b.history.some(h=>h.text===member.name+' שמר/ה סיכום ביצוע לסבב '+b.round);
    if(b.stage==='active'&&firstDone&&!firstDone.id.startsWith('demo-status-')&&!saved){
     const index=summaries.findIndex(c=>c.role===role&&c.memberId===member.id&&c.round===b.round&&c.sent.endsWith('\nסיכום פיקטיבי לצורך ההדגמה.'));
     if(index>=0)summaries.splice(index,1);
    }
    continue;
   }
   if(roleStatus(b,role)!=='done'||summaries.some(c=>c.role===role&&c.memberId===member.id&&c.round===b.round))continue;
   const actions:Record<string,[string,string]>={
    'ארט':['פותח הכיוון החזותי, הוכנו שתי סקיצות ונבדקו היררכיית הכותרות, צבעוניות ומיקום הלוגו.','מצגת כיוון עיצובי ושתי סקיצות לתצוגה'],
    'קופירייטרים':['נכתבו שתי חלופות לכותרת, טקסט משנה והנעה לפעולה. בוצעה הגהה והתאמה לשפה המותגית.','מסמך קופי עם הכותרות והטקסטים להטמעה בעיצוב'],
    'סטודיו':['בוצעו התאמות לפי המאסטר, עודכנו הטקסטים ונבדקו יישורים, שוליים וקריאות בפורמטים הנדרשים.','קובצי תצוגה וקובצי מקור של ההתאמות'],
    'טיפול תמונה':['בוצעו ריטוש, ניקוי רקע ותיקוני צבע. נבדקו שילוב התמונה בעיצוב ואיכות הייצוא.','תמונות מעובדות וקובץ מקור בשכבות'],
    'מושיין':['הוכנה אנימציה לפי הכיוון שנבחר, עודכנו מעברים ותזמונים ונבדקה קריאות הטקסט לאורך הסרטון.','סרטון תצוגה וקובץ הפרויקט'],
    'דיגיטל · AI':['הוכנו וריאציות דיגיטליות, בוצעו התאמות לפורמטים ונבדקו פרטי התמונה, הטקסט והלוגו.','וריאציות נבחרות וקבצים מותאמים לדיגיטל'],
    'מנהלת הסטודיו':['רוכזו התוצרים ונבדקו שלמות הקבצים, שמות הגרסאות והתאמה לדרישות המסירה.','רשימת תוצרים וסיכום בדיקת הסטודיו']
   };
   const [performed,sent]=actions[role]||['הושלמה המשימה ונבדקה ההתאמה להנחיות הבריף.','התוצרים וסיכום העבודה'];
   const context=b.client+' · '+b.title+' · סבב '+b.round;
   summaries.push({memberId:member.id,name:member.name,role,round:b.round,performed,sent:sent+' הועברו ל'+USERS[briefAccount(b)].full+' באמצעות הטראפיק.\nסיכום פיקטיבי לצורך ההדגמה.',links:'',savedAt:b.completion?.finishedAt||b.history.at(-1)?.time||new Date().toISOString()});
  }
  return {...b,memberSummaries:summaries};
 })};
}

// ---------- Demo summaries with full details ----------
// Seeded and older saved summaries get a personal note, attached files, the send time and (when the brief has an
// approver and is finished) the approval, so every summary in the demo shows the whole picture.
const DEMO_FICTIVE='\nסיכום פיקטיבי לצורך ההדגמה.';
const CLIENT_SLUG:Record<string,string>={'בזק':'Bezeq','לומינה':'Lumina','נובה מרקט':'Nova','פלאפון':'Pelephone','שטראוס':'Strauss','דיסקונט':'Discount','לוגיטק':'Logitech','פרונטו קפה':'Pronto','פרונטו':'Pronto','לוגיטק פתרונות':'Logitech'};
function demoFiles(client:string,role:string,id:number):string{
 const c=CLIENT_SLUG[client]||'Brief',base='https://drive.briefly.demo/'+c+'_'+id+'/';
 const sets:Record<string,string[]>={
  'ארט':[c+'_KV_v2.pdf',c+'_Banner_1080x1080.jpg',c+'_Story_1080x1920.png','https://www.figma.com/design/'+c+'-'+id],
  'קופירייטרים':[c+'_Copy_v3.docx',c+'_Headlines.pdf'],
  'סטודיו':[c+'_Adapts.zip',c+'_Print_Ready.pdf',c+'_Preview.jpg'],
  'טיפול תמונה':[c+'_Retouch.psd',c+'_Final.jpg'],
  'מושיין':[c+'_Motion_15s.mp4',c+'_Motion_Project.zip'],
  'דיגיטל · AI':[c+'_AI_Variations.zip',c+'_Selected.png'],
  'מנהל קריאייטיב':[c+'_Concept_Deck.pdf'],
  'מנהלת הסטודיו':[c+'_Delivery_List.xlsx'],
 };
 return (sets[role]||[c+'_Delivery.pdf']).map(f=>/^https?:/.test(f)?f:base+f).join('\n');
}
function demoNote(account:string,role:string):string{
 const first=(account||'').split(' ')[0];
 const notes:Record<string,string>={
  'ארט':'היי '+first+', מצרף את הכיוון החזותי והסקיצות. אשמח שתעברי ותגידי אם יש משהו שהלקוח יאהב יותר, ואז אפתח אותו.',
  'קופירייטרים':'היי '+first+', הטקסטים מוכנים בשתי חלופות. אם הלקוח מעדיף טון אחר אשמח לדעת לפני שאני ממשיך.',
  'סטודיו':'היי '+first+', כל ההתאמות מוכנות ובדוקות לפי המאסטר. הקבצים הפתוחים בתיקייה.',
  'טיפול תמונה':'היי '+first+', הריטושים מוכנים. יש גם גרסה עם רקע בהיר אם תרצו.',
  'מושיין':'היי '+first+', האנימציה מוכנה בגרסת 15 שניות. אפשר לקצר ל-6 שניות אם צריך.',
  'דיגיטל · AI':'היי '+first+', בחרתי את הווריאציות החזקות והתאמתי אותן לפורמטים של הדיגיטל.',
 };
 return notes[role]||'היי '+first+', העבודה הושלמה והחומרים מצורפים.';
}
function enrichSummary(b:Brief,c:MemberCompletion,s:DemoState,finished:boolean):MemberCompletion{
 // Only demo content is filled in; a summary someone wrote in the demo stays exactly as written.
 const authored=!c.sent.endsWith(DEMO_FICTIVE)&&(!!c.info||b.history.some(h=>h.text.startsWith(c.name+' שמר/ה סיכום ביצוע')||h.text.startsWith(c.name+' שלח/ה סיכום ביצוע')));
 if(authored)return c;
 const account=USERS[briefAccount(b)]?.full||'';
 let next=c;
 if(c.sent.endsWith(DEMO_FICTIVE))next={...next,sent:c.sent.slice(0,-DEMO_FICTIVE.length)};
 if(!next.note)next={...next,note:demoNote(account,c.role)};
 if(!next.links)next={...next,links:demoFiles(b.client,c.role,b.id)};
 if(!next.approval&&finished){const role=approvalRoles(b)[0],reviewer=role&&b.approverAssignments?.[role];if(role&&reviewer&&reviewer!==c.memberId&&s.members.some(m=>m.id===reviewer)){const at=new Date(Date.parse(c.savedAt)+60*60000).toISOString();next={...next,approval:{role,reviewer,status:'approved',sentAt:c.savedAt,decidedAt:at},sentAt:next.sentAt||new Date(Date.parse(at)+5*60000).toISOString()};}}
 if(!next.sentAt&&!next.approval)next={...next,sentAt:next.savedAt};
 return next;
}
export function enrichDemoSummaries(s:DemoState):DemoState{
 let changed=false;
 const briefs=s.briefs.map(b=>{
  const finished=['completed','closed'].includes(b.stage);
  const sums=(b.memberSummaries||[]).map(c=>{const n=enrichSummary(b,c,s,finished||c.round<b.round);if(n!==c)changed=true;return n;});
  const fixCompletion=(c:Completion):Completion=>{
   let rows=c.memberSummaries;
   if(!rows?.length){rows=b.roles.map(role=>{const m=s.members.find(x=>x.id===b.assignees[role]);return m?{memberId:m.id,name:m.name,role,round:c.round,performed:'',sent:'',links:'',savedAt:c.finishedAt}:null;}).filter(Boolean) as MemberCompletion[];
    const fromBrief=(role:string)=>sums.find(x=>x.role===role&&x.round===c.round);
    rows=rows.map(r=>{const f=fromBrief(r.role);return f||{...r,performed:c.performed.split('\n').filter(Boolean)[0]||'העבודה הושלמה לפי הבריף.',sent:(c.sent||'התוצרים').split('\n').filter(Boolean)[0]};});}
   const enriched=rows.map(r=>enrichSummary(b,r,s,true));
   const notes=c.notes&&c.notes!=='סבב לדוגמה למצגת.'?c.notes:'החומרים הועברו לניהול הלקוח לבדיקה מול הלקוח. אם נדרש סבב נוסף אשמח לקבל את ההערות עד סוף השבוע.';
   if(JSON.stringify(enriched)!==JSON.stringify(c.memberSummaries)||notes!==c.notes){changed=true;return {...c,memberSummaries:enriched,notes};}
   return c;
  };
  const completion=b.completion?fixCompletion(b.completion):b.completion;
  const history=b.completionHistory?.map(fixCompletion);
  return {...b,memberSummaries:b.memberSummaries?sums:b.memberSummaries,completion,completionHistory:history};
 });
 return changed?{...s,briefs}:s;
}

// Fill missing freeze instructions in both fresh and previously saved demo data.
export function ensureDemoFreezeRequests(s:DemoState):DemoState {
 return {...s,briefs:s.briefs.map(b=>{
  if(!b.frozen)return b;
  const existing=freezeFormValues(b.freezeReason);
  if(existing.reason.trim()&&existing.required.trim())return b;
  const officeMeals=b.title.includes('ארוחות למשרד');
  const reason=existing.reason.trim()||(officeMeals
   ?'הלקוח עדכן את הרכב ארוחות המשרד ואת מחיר המבצע. חסרים מחירון מאושר ותמונות של המנות החדשות, ולכן אין להמשיך בקופי ובעיצוב.'
   :'חסרים אישור לקוח למסרים וחומרי עבודה מעודכנים עבור '+b.client+' · '+b.title+'. העבודה נעצרה כדי למנוע ביצוע לפי מידע לא סופי.');
  const required=existing.required.trim()||(officeMeals
   ?'יש לקבל מהלקוח רשימת מנות ומחירים סופית, תוקף המבצע ותמונות מאושרות. יש לעדכן את הבריף, לצרף את החומרים ולשלוח לטראפיק האחראית לבדיקה. הצוותים ימשיכו לעבוד רק לאחר אישור הטראפיק וביטול ההקפאה.'
   :'יש להשלים אישור לקוח בכתב למסרים ולתוצרים, לצרף חומרים סופיים ולאשר מועד הגשה מעודכן. יש לשלוח את הבריף המעודכן לטראפיק האחראית לבדיקה. חידוש העבודה יתבצע רק לאחר אישור הטראפיק וביטול ההקפאה.');
  return {...b,freezeReason:'סיבת ההקפאה: '+reason+'\nמה נדרש: '+required};
 })};
}

// Fill light portfolios once without changing managers, absences or existing briefs.
function personalizeDemoMessage(b:Brief,m:Message):Message{
 if(b.demoKey?.startsWith('studio-portfolio-')&&m.id===b.demoKey+'-reply'&&m.text==='בדקתי את הפורמטים והשלמתי את ההתאמות. אפשר לעבור על התוצרים לקראת מסירה?')return {...m,text:`סיימתי את ההתאמות של ${b.title}. אפשר לעבור על התוצרים לקראת מסירה?`};
 if(b.demoKey?.startsWith('creative-portfolio-')&&m.id===b.demoKey+'-delivery'&&m.text==='העדכונים בוצעו והתוצרים מוכנים לבדיקה. שמרתי גם את קובצי המקור.')return {...m,text:`סיימתי את העבודה על ${b.title}. התוצרים וקובצי המקור מוכנים לבדיקה.`};
 return m;
}

// One-time demo curation: 25 today, 25 tomorrow, remaining open work later.
// Keep each brief on the same day in every assigned worker's shared queue.
// Demo only (approved by Yosi): a realistic spread over the day bar. Today and tomorrow hold most of the live and
// finished work; further out there is less finished and more waiting; 'later' is mostly waiting, a little in work,
// nothing finished.
function demoWorkDates(){const out=[dateAt(0).slice(0,10)];for(let i=1;out.length<8&&i<20;i++){const d=dateAt(i).slice(0,10),wd=new Date(d+'T12:00:00').getDay();if(wd!==5&&wd!==6)out.push(d);}return out;}
function ensureDemoDailyDistribution(s:DemoState):DemoState{
 if(s.demoDailyDistributionVersion===3)return s;
 const dates=demoWorkDates();
 const active=s.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length);
 const assigned=new Map<number,number>();
 const state=(b:Brief):'done'|'working'|'waiting'=>b.work==='done'||b.roles.length>0&&b.roles.every(r=>b.roleWork?.[r]==='done')?'done':b.work==='working'||Object.values(b.roleWork||{}).some(v=>v==='working'||v==='done')?'working':'waiting';
 // Per Traffic owner: [done, working, waiting] for today and the next three workdays; the rest goes 'later'.
 const plan:[number,number,number][]=[[4,6,2],[3,5,3],[2,3,3],[0,2,3]];
 for(const owner of ['traffic','traffic2'] as const){
  const mine=active.filter(b=>briefTraffic(b)===owner).sort((a,b)=>a.deadline.localeCompare(b.deadline)||a.priority-b.priority||a.id-b.id);
  const pools={done:mine.filter(b=>state(b)==='done'),working:mine.filter(b=>state(b)==='working'),waiting:mine.filter(b=>state(b)==='waiting')};
  plan.forEach((counts,day)=>(['done','working','waiting'] as const).forEach((k,i)=>pools[k].splice(0,counts[i]).forEach(b=>assigned.set(b.id,day))));
  // Leftovers: finished work stays near (today), live work tomorrow, waiting work spreads over the later days.
  pools.done.forEach(b=>assigned.set(b.id,0));pools.working.forEach((b,i)=>assigned.set(b.id,i%3===2?4:1));pools.waiting.forEach((b,i)=>assigned.set(b.id,i%3===0?4:5+i%3));
 }
 const snapshots={...s.demoScheduleSnapshot};
 const briefs=s.briefs.map(b=>{
  const offset=assigned.get(b.id);if(offset===undefined)return b;
  const priorityDate=dates[Math.min(offset,dates.length-1)];
  // A demonstration deadline must not precede the planned work day.
  const deadline=b.deadline.slice(0,10)<priorityDate?priorityDate+b.deadline.slice(10):b.deadline;
  snapshots[String(b.id)]={...snapshots[String(b.id)],deadline,priorityDate,revisionDeadline:b.revision?.content.deadline,manualPriority:false};
  return {...b,priorityDate,deadline,memberPlanDates:undefined};
 });
 return {...s,briefs,demoScheduleSnapshot:snapshots,demoDailyDistributionVersion:3};
}

function finishDemoNormalization(s:DemoState):DemoState{
 const normalized=ensureYanivFutureExamples(ensureWorkPlanSeparation(ensureDemoPriorityMix(ensureOversightChats(ensureOversightExamples(ensureWorkloadExamples(s))))));
 const briefs=normalized.briefs.map(original=>{
  const extraDemoReview=['noa-expanded-garden-lighting','presentation-rounds-logitech-digital'].includes(original.demoKey||'')&&original.studioReview?.status==='pending'&&original.studioReview.reviewer==='yaniv';
  const b=extraDemoReview?{...original,studioReview:undefined}:original;
  const duplicateTitle=b.demoKey==='creative-portfolio-art-demo-5-0'&&b.title==='שפה חזותית למבצע סוף השבוע'?'שפה חזותית למבצע סוף השבוע · גרסת סטורי':b.demoKey==='creative-portfolio-copy-demo-4-0'&&b.title==='מסרים לקמפיין המועדון'?'מסרים לקמפיין המועדון · גרסת דיוור':null;
  const frozenWaitingDemo=b.frozen&&b.work==='waiting'&&(b.id===4334||b.demoKey==='noa-expanded-young-savers');
  return {...b,...(duplicateTitle?{title:duplicateTitle}:{}),work:frozenWaitingDemo?'working' as WorkStatus:b.work,roleWork:frozenWaitingDemo?Object.fromEntries(b.roles.map(role=>[role,'working' as WorkStatus])):b.roleWork,messages:b.messages.filter(m=>!extraDemoReview||!['noa-review-','presentation-rounds-logitech-digital-review'].some(prefix=>m.id.startsWith(prefix))).map(m=>m.kind==='brief-receipt'?{...m,kind:'info-notice' as const,system:true,recipient:'all',infoRecipients:[briefTraffic(b)],resolved:true,text:(m.memberName||USERS[m.author]?.full||'איש הצוות')+' אישר את קבלת הבריף.'}:duplicateTitle&&m.id===b.demoKey+'-briefing'?{...m,text:m.text.replace(b.title,duplicateTitle)}:m).map(m=>personalizeDemoMessage({...b,title:duplicateTitle||b.title},m))};
 });
 const noaCompleted=briefs.filter(b=>briefAccount(b)==='account2'&&b.stage==='completed'&&!b.splitIds?.length).sort((a,b)=>Date.parse(b.completion?.finishedAt||'')-Date.parse(a.completion?.finishedAt||''));
 const seenByNoa=new Set(normalized.completedSeen?.account2||[]),unreadDemo=noaCompleted.filter(b=>!!b.demoKey&&!seenByNoa.has(completedKey(b)));
 const completedSeen=unreadDemo.length>2?{...normalized.completedSeen,account2:[...seenByNoa,...unreadDemo.slice(2).map(completedKey)]}:normalized.completedSeen;
 return initializeAnalytics(repairDemoWorkTimes(ensureTrafficReminderExamples({...normalized,briefs,completedSeen})));
}
function ensureOversightExamples(s:DemoState):DemoState{
 if(s.oversightExamplesSeeded)return s;
 const at=(hours:number)=>new Date(Date.now()-hours*3600000).toISOString();
 const briefs=[...s.briefs];let next=Math.max(s.nextId,...briefs.map(b=>b.id+1));
 const add=(key:string,brief:Brief)=>{if(!briefs.some(b=>b.demoKey===key))briefs.push(brief);};
 const number=()=>next++;
 const receiptId=number(),receiptKey='oversight-bezeq-fiber';
 add(receiptKey,{...newBrief(receiptId),demoKey:receiptKey,client:'בזק',title:'מהלך סיבים לבית · מודעות שכונתיות',accountId:'account2',trafficId:'traffic2',department:'creative',roles:['ארט'],assignees:{'ארט':'yaniv'},roleTasks:{'ארט':'לפתח התאמות של המודעה למסרים בכל שכונה.'},roleWork:{'ארט':'waiting'},stage:'active',work:'waiting',deadline:dateAt(1,'15:00'),priority:7.4,background:'הרחבת פריסת הסיבים לבתים בשכונות החדשות.',task:'להתאים את המודעה המקומית ולבדוק קריאות יתרונות השירות.',deliverables:'שלוש מודעות דיגיטל לפי שכונה.',roundApprovals:[{round:1,approvedAt:at(6),actor:'traffic2'}],history:[{time:at(6),text:'דנה לוין אישרה את שיבוץ יניב'},{time:at(5),text:'יניב אישר את קבלת הבריף'}],messages:[{id:receiptKey+'-brief',author:'traffic2',recipient:'art',text:'יניב, הלקוח אישר את הפריסה. שלוש ההתאמות למודעות השכונתיות מוכנות לעבודה.',time:at(6),resolved:true,resolvedAt:at(5),resolvedBy:'art'},{id:receiptKey+'-receipt',author:'art',recipient:'all',kind:'info-notice',system:true,infoRecipients:['traffic2'],text:'יניב אישר את קבלת הבריף.',time:at(5),resolved:true},{id:receiptKey+'-detail',author:'art',recipient:'traffic2',text:'קיבלתי. אתחיל מהשכונה שבה המבצע מסתיים ראשון ואעלה סקיצה לבדיקתך.',time:at(4.8),resolved:true,resolvedAt:at(4.5),resolvedBy:'traffic2'},{id:receiptKey+'-response',author:'traffic2',recipient:'all',text:'מצוין. נועה אישרה שהמחירים והקישור לעמוד הנחיתה סופיים.',time:at(4.5),resolved:true}]});
 const returnedId=number(),returnedKey='oversight-lumina-weekend';
 add(returnedKey,{...newBrief(returnedId),demoKey:returnedKey,client:'לומינה',title:'מבצעי סופשבוע',accountId:'account',trafficId:'traffic',stage:'returned',work:'waiting',deadline:dateAt(2,'16:00'),priority:11.3,background:'הטבת סוף שבוע לקולקציית התאורה.',task:'לעדכן מסרים ומחירים לפני שיבוץ העיצוב.',deliverables:'מודעת רשת וסטורי.',feedback:'יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',completionRequest:{text:'יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',requestedBy:'traffic',requestedAt:at(27)},history:[{time:at(31),text:'רעות ברק שלחה את הבריף לטראפיק'},{time:at(27),text:'מאיה רוזן החזירה את הבריף להשלמות'}],messages:[{id:returnedKey+'-request',author:'account',recipient:'traffic',text:'מאיה, מחיר ההטבה עדיין בבדיקת הלקוח. האם אפשר להתחיל עם המבנה הקיים?',time:at(31),resolved:true,resolvedAt:at(27),resolvedBy:'traffic'},{id:returnedKey+'-return',author:'traffic',recipient:'account',kind:'brief-return',text:'הבריף הוחזר להשלמות: יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',time:at(27),resolved:false}]});
 const pendingScenarios=[['נובה מרקט','תצוגת מועדון לקוחות',44],['דיסקונט','דיוור הטבות לסתיו',39]] as const;
 for(const [client,title,hoursAgo] of pendingScenarios){const id=number(),key='oversight-pending-'+id,when=at(hoursAgo/60);add(key,{...newBrief(id),demoKey:key,client,title,accountId:'account',trafficId:'traffic',stage:'pending',work:'waiting',deadline:dateAt(1,'17:00'),priority:12+id/100000,background:'מהלך לקוח חדש שממתין לבדיקת היקף העבודה.',task:'לאשר את המסרים ולשבץ צוות מתאים.',deliverables:'מודעה דיגיטלית והתאמה למובייל.',history:[{time:when,text:'רעות ברק שלחה את הבריף לאישור טראפיק'}],messages:[{id:key+'-message',author:'account',recipient:'traffic',text:'מאיה, הבריף המעודכן נשלח לבדיקה. החומרים והדדליין סוכמו עם הלקוח.',time:when,resolved:false}]});}
 return {...s,briefs,nextId:next,oversightExamplesSeeded:true};
}
function ensureOversightChats(s:DemoState):DemoState{
 if(s.oversightChatsSeeded)return s;
 const prompts:Record<string,[string,string]>={
  'ארט':['הצילום הסופי של המוצר כבר אושר, או שכדאי לבנות את הסקיצה עם תמונת מקום?','הצילום המאושר צורף לבריף. כדאי להתחיל ממנו כדי שלא נצטרך להחליף קומפוזיציה בסיום.'],
  'קופירייטרים':['האם להדגיש את ההטבה או את היתרון של השירות בכותרת הראשונה?','הלקוח ביקש שהיתרון יוביל. את ההטבה נציין בטקסט המשנה עם התוקף המאושר.'],
  'סטודיו':['יש אישור סופי למחיר ולשורת התנאים לפני סגירת הפורמטים?','כן, ניהול הלקוח אישר את המחיר בקובץ האחרון. נבדוק יחד את הפורמט הקטן לפני ייצוא.'],
  'טיפול תמונה':['איזה צילום הוא הרפרנס לאיזון הצבעים של כל הסדרה?','הצילום הראשון בתיקיית החומרים אושר כרפרנס. עדכני אותי אם אחד הקבצים חסר.'],
  'מושיין':['הקריינות נעולה? שינוי שלה ישפיע על תזמון הכותרות.','הגרסה המצורפת היא הסופית. אפשר להתחיל אנימציה ולשלוח בדיקת תזמון קצרה לפני ייצוא.'],
  'דיגיטל · AI':['יש מגבלות לשינוי הרקע סביב המוצר כדי לשמור על דיוק האריזה?','כן. משאירים את הצילום והמוצר כפי שאושרו, ומחליפים רק את סביבת הרקע.']
 };
 const briefs=s.briefs.map(b=>{
  if(!b.demoKey?.startsWith('workload-20260926-')||!b.demoKey.endsWith('-0')||b.messages.some(m=>m.id.startsWith('oversight-chat-')))return b;
  const memberId=Object.values(b.assignees)[0],member=s.members.find(m=>m.id===memberId),pair=prompts[member?.role||''];if(!member||!pair)return b;
  const owner=briefTraffic(b),worker=memberUser(memberId),at=(hours:number)=>new Date(Date.now()-hours*3600000).toISOString();
  const messages:Message[]=[{id:'oversight-chat-'+b.id+'-question',author:worker,recipient:owner,text:pair[0],round:b.round,time:at(3.5),resolved:true,resolvedBy:owner,resolvedAt:at(2.8)},{id:'oversight-chat-'+b.id+'-answer',author:owner,recipient:worker,text:pair[1],round:b.round,time:at(2.8),resolved:true},{id:'oversight-chat-'+b.id+'-client',author:briefAccount(b),recipient:'all',text:'עדכנתי את פרטי הלקוח והדדליין בבריף. אם משהו לא תואם לחומרים, כתבו כאן לפני המסירה.',round:b.round,time:at(2.1),resolved:true}];
  return {...b,messages:[...b.messages,...messages].sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))};
 });
 return {...s,briefs,oversightChatsSeeded:true};
}
// Planning buckets describe when Traffic wants to work on a brief, independently of its due date.
function plannedWorkDay(work:WorkStatus,count:{waiting:number;working:number;done:number}):number{
 if(work==='done'){count.done++;return 0;}
 if(work==='working')return count.working++%3===1?1:0;
 return [0,1,2,2][count.waiting++%4];
}
function ensureWorkPlanSeparation(s:DemoState):DemoState{
 if(s.workPlanSeparated)return s;
 const counts:Record<string,{waiting:number;working:number;done:number}>={};
 const briefs=[...s.briefs].sort((a,b)=>a.priority-b.priority).map(b=>{
  if(b.stage!=='active'||b.splitIds?.length||b.priorityDate)return b;
  const count=counts[briefTraffic(b)]??={waiting:0,working:0,done:0};
  return {...b,priorityDate:dateAt(plannedWorkDay(b.work,count)).slice(0,10)};
 });
 const days=new Map(briefs.map(b=>[b.id,b.priorityDate]));
 return {...s,workPlanSeparated:true,briefs:s.briefs.map(b=>days.get(b.id)?{...b,priorityDate:days.get(b.id)}:b)};
}
// The initial demo gives each active brief a planned work day, with varied statuses today
// and tomorrow and only waiting briefs in the later bucket.
function ensureDemoPriorityMix(s:DemoState):DemoState{
 if(s.demoPriorityMixSeeded)return s;
 const baseIds=new Set([4330,4325,4323,4321,4825,4328,4329,4322,4331,4334,4320,4741]);
 const counts:Record<string,{waiting:number;working:number;done:number}>={};
 const briefs=s.briefs.map(b=>{
  if(b.stage!=='active'||b.splitIds?.length||(!b.demoKey&&!baseIds.has(b.id))||b.priorityDate)return b;
  const count=counts[briefTraffic(b)]??={waiting:0,working:0,done:0};
  return {...b,priorityDate:dateAt(plannedWorkDay(b.work,count)).slice(0,10)};
 });
 const ordered=[...briefs].sort((a,b)=>a.priority-b.priority),pool:Record<PriorityBucket,Brief[]>={'היום':[],'מחר':[],'בהמשך':[]};
 for(const b of ordered)if(b.stage==='active'&&!b.splitIds?.length)pool[priorityBucket(b)].push(b);
 const pattern:PriorityBucket[]=['היום','מחר','היום','בהמשך'];
 const mixed:Brief[]=[];
 while(Object.values(pool).some(items=>items.length))for(const bucket of pattern){const next=pool[bucket].shift();if(next)mixed.push(next);}
 const result=ordered.map(b=>b.stage==='active'&&!b.splitIds?.length?mixed.shift()!:b);
 const rank=new Map(result.map((b,index)=>[b.id,index]));
 return {...s,briefs:briefs.map(b=>({...b,priority:rank.get(b.id)!})),demoPriorityMixSeeded:true};
}
// The review demo changes assignments/statuses after the original chat backfill.
// Repair only its fictional history once; subsequent real actions retain their timestamps.
function repairDemoWorkTimes(s:DemoState):DemoState{
 if(s.demoWorkTimesRepaired)return s;
 const originalIds=[4330,4325,4323,4321,4825,4328,4329,4322,4331,4334,4320,4741];
 return {...s,demoWorkTimesRepaired:true,briefs:s.briefs.map(b=>{
  if((!b.demoKey&&!originalIds.includes(b.id))||!['active','completed','closed'].includes(b.stage)||b.splitIds?.length)return b;
  const messages=[...b.messages];
  for(const memberId of new Set(Object.values(b.assignees))){
   const status=memberStatus(b,memberId),member=s.members.find(m=>m.id===memberId);
   if(status==='waiting'||!member)continue;
   const events=messages.filter(m=>m.kind==='member-status'&&m.memberId===memberId&&m.round===b.round);
   const done=events.findLast(m=>m.workStatus==='done');
   const finishedAt=done?.time||currentMemberSummaries(b).find(c=>c.memberId===memberId)?.savedAt||b.completion?.finishedAt;
   const approvedAt=b.roundApprovals?.find(a=>a.round===b.round)?.approvedAt;
   const end=Math.min(Date.now(),Date.parse(finishedAt||'')||Date.now());
   const approval=Date.parse(approvedAt||'');
   if(!events.some(m=>m.workStatus==='working')){
    const start=Number.isFinite(approval)?Math.min(end,approval+3600000):end-3600000;
    messages.push({id:`demo-status-repair-${b.id}-${b.round}-${memberId}-working`,author:memberUser(memberId),recipient:'all',system:true,kind:'member-status',memberId,memberName:member.name,memberRole:member.role,round:b.round,workStatus:'working',text:member.name+' התחיל/ה עבודה.',time:new Date(start).toISOString(),resolved:true});
   }
   if(status==='done'&&!done)messages.push({id:`demo-status-repair-${b.id}-${b.round}-${memberId}-done`,author:memberUser(memberId),recipient:'all',system:true,kind:'member-status',memberId,memberName:member.name,memberRole:member.role,round:b.round,workStatus:'done',text:member.name+' סיים/ה עבודה.',time:new Date(end).toISOString(),resolved:true});
  }
  return {...b,messages:messages.sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))};
 })};
}
function ensureWorkloadExamples(s:DemoState):DemoState{
 if(s.workloadExamplesSeeded)return s;
 const plans:Record<string,[string,string,string][]>= {
  'ארט':[
   ['שפה חזותית למועדון הלקוחות','לפיתוח כיוון חזותי שמציג את יתרונות המועדון באופן פשוט, חם ואנושי.','שתי סקיצות למודעה ומצגת כיוון.'],
   ['מודעת השקה לשירות חדש','לבניית היררכיה לכותרת, צילום והנעה לפעולה על בסיס הקופי המאושר.','מאסטר למודעה וסטורי.'],
   ['כיוון עיצובי לקמפיין סתיו','לעיצוב עולם גרפי עונתי עם דגש על מוצר מרכזי ויישום בשתי קומפוזיציות.','שתי חלופות עיצוב ופלטת צבעים.'],
   ['קונספט חזותי למהלך תדמית','לפיתוח רעיון חזותי שממחיש את הבטחת המותג ויישומו במודעה ובשילוט.','מצגת קונספט ושלוש הדמיות.']
  ],
  'קופירייטרים':[
   ['מסרים להשקת שירות דיגיטלי','לכתיבת מסר מוביל שמסביר את השירות והיתרון שלו בשפה ישירה ונגישה.','שלוש כותרות, טקסט מודעה וחמישה CTA.'],
   ['תסריט לסרטון תדמית קצר','לכתיבת סרטון בן 20 שניות עם פתיח, יתרון מרכזי וסיום עם הנעה לפעולה.','שתי חלופות תסריט וטקסט קריינות.'],
   ['דיוור הטבות ללקוחות חוזרים','לכתיבת דיוור קצר שמציג שלוש הטבות עם כותרות ברורות ותנאי מימוש.','שורת נושא, כותרת וגוף דיוור.'],
   ['סדרת פוסטים לחודש הקרוב','לכתיבת ארבעה פוסטים בזוויות שונות ולשמירה על טון מותג אחיד.','ארבעה פוסטים וגרסאות לסטורי.']
  ],
  'סטודיו':[
   ['ערכת שילוט לסניפים','להתאמת המאסטר המאושר לשלוש מידות שילוט ובדיקת גלישה, צבעים וקריאות.','שלושה קובצי PDF לדפוס ומקור.'],
   ['עמוד מוצר למובייל','לעימוד עמוד מוצר עם תמונה, יתרונות ופרטי רכישה בהתאם למערכת העיצוב.','עיצוב למחשב ולמובייל.'],
   ['קטלוג מוצרים עונתי','לעימוד ארבעה עמודים לפי סדר המוצרים המאושר וביצוע הגהת מספרי דגמים.','ארבעה עמודי PDF וקובץ מקור.'],
   ['התאמות קמפיין לפרסום דיגיטלי','להכנת שש מידות מהמאסטר ולבדיקת אזורי ביטחון ולוגו בכל פורמט.','שישה באנרים בקובצי JPG ומקור.']
  ],
  'טיפול תמונה':[
   ['ריטוש סדרת צילומי מוצר','לניקוי אבק והחזרי אור ולאיזון צבעים בשישה צילומים לפי הדוגמה המאושרת.','שש תמונות TIFF וקובצי PSD.'],
   ['שילוב מוצר בסביבת שימוש','לשילוב צילום המוצר בסביבה המאושרת תוך התאמת פרספקטיבה, אור וצל.','שתי קומפוזיציות וקובצי שכבות.'],
   ['הרחבת צילום למודעה רוחבית','להרחבת הרקע משני צדי הצילום ושמירה על אזור נקי לכותרת.','צילום ביחסי 16:9 ו-4:5.'],
   ['צריבות לקטלוג החדש','לצריבת שמונה פריטים וליצירת צל אחיד בלי לפגוע בפרטים עדינים.','שמונה קובצי PNG ומקור.']
  ],
  'מושיין':[
   ['פתיח מונפש לסדרת תוכן','להנפשת פתיח בן ארבע שניות עם לוגו וכותרת על בסיס המאסטר המאושר.','פתיח רוחבי ואנכי וקובץ פרויקט.'],
   ['סרטון הטבות למועדון','להנפשת שלוש הטבות בסרטון בן 15 שניות עם קצב קריא ומסך סיום.','סרטון 1080×1920 וגרסה ריבועית.'],
   ['לופ למסכי הסניפים','להכנת לופ בן שמונה שניות שבו הפריים הראשון והאחרון מתחברים בצורה חלקה.','MP4 רוחבי וקובץ פרויקט.'],
   ['כתוביות ומעברים לסרטון מוצר','לתזמון כותרות ומעברים לפי הקריינות המאושרת ובדיקת קריאות במובייל.','סרטון בן 20 שניות בשני פורמטים.']
  ],
  'דיגיטל · AI':[
   ['סביבת מוצר לקמפיין חדש','ליצירת שלוש חלופות סביבה סביב צילום המוצר תוך שמירה על צורתו וצבעיו.','שלושה ויזואלים ומאסטר ברזולוציה מלאה.'],
   ['ויזואל ראשי לעמוד נחיתה','להכנת ויזואל עם אזור נקי לכותרת והתאמתו לתצוגת מחשב ומובייל.','שני חיתוכים וגרסת מקור.'],
   ['סדרת רקעים למהלך עונתי','ליצירת ארבעה רקעים באותה שפה ושמירה על אחידות צבע ואור.','ארבע תמונות 4K.'],
   ['הרחבת ספריית ויזואלים','לפיתוח שלוש וריאציות של הכיוון המאושר ובדיקת פרטים ודיוק המוצר.','שלוש חלופות בגודל פוסט וסטורי.']
  ]
 };
 const clients=s.organization?.clients.filter(c=>c.active&&c.accountIds.some(id=>s.organization?.users.some(u=>u.id===id&&u.active&&u.role==='account')))||[];
 if(!clients.length)return s;
 const briefs=[...s.briefs];let next=Math.max(s.nextId,...briefs.map(b=>b.id+1)),sequence=0;
 const workers=s.organization!.users.filter(u=>u.active&&u.memberId&&['art','copy','studio'].includes(u.role));
 for(const user of workers){
  const member=s.members.find(m=>m.id===user.memberId),templates=member&&plans[member.role];if(!member||!templates)continue;
  const existing=briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&Object.values(b.assignees).includes(member.id)).length;
  for(let index=0;index<Math.max(0,4-existing);index++){
   const demoKey='workload-20260926-'+member.id+'-'+index;if(briefs.some(b=>b.demoKey===demoKey))continue;
   const [title,instruction,deliverables]=templates[index%templates.length],client=clients[sequence%clients.length],accounts=client.accountIds.filter(id=>s.organization!.users.some(u=>u.id===id&&u.active&&u.role==='account'));
   const accountId=accounts[sequence%accounts.length],trafficId=client.trafficId,id=next++,work:WorkStatus=!member.active?'waiting':index%3===1?'working':index%3===2?'done':'waiting';
   const approvedAt=new Date(Date.now()-6*3600000).toISOString(),startedAt=new Date(Date.now()-4*3600000).toISOString(),now=new Date(Date.now()-3600000).toISOString(),task='המשימה: '+instruction.replace(/^ל/,'');
   const messages:Message[]=[{id:demoKey+'-briefing',author:trafficId,recipient:user.id,round:1,text:member.name.split(' ')[0]+', '+title+' עבור '+client.name+'. '+(member.active?'החומרים וההנחיות מעודכנים בבריף. אפשר לעדכן כשמתחילים.':'המשימה שובצה להמשך השבוע וממתינה לחזרתך.'),time:approvedAt,resolved:work==='done'}];
   for(const status of (work==='done'?['working','done']:work==='working'?['working']:[]) as WorkStatus[])messages.push({id:'demo-status-'+demoKey+'-'+status,author:user.id,recipient:'all',system:true,kind:'member-status',memberId:member.id,memberName:member.name,memberRole:member.role,round:1,workStatus:status,text:member.name+(status==='done'?' סיים/ה את הביצוע ושמר/ה סיכום.':' התחיל/ה עבודה על הבריף.'),time:status==='working'?startedAt:now,resolved:true});
   briefs.push({...newBrief(id),demoKey,briefNumber:String(id),client:client.name,accountId,trafficId,title,department:['ארט','קופירייטרים'].includes(member.role)?'creative':'studio',roles:[member.role],assignees:{[member.role]:member.id},roleTasks:{[member.role]:task},roleWork:{[member.role]:work},stage:'active',work,priority:Math.max(0,...briefs.map(b=>b.priority))+1,deadline:dateAt(member.active?index%3:3+index,'16:00'),background:'מהלך חדש עבור '+client.name+' שנועד לחזק את ההיכרות עם המותג ולהציג את יתרונות המוצרים והשירותים. יש להתבסס על השפה המאושרת ולשמור על מסר פשוט וברור.',task,deliverables,roundApprovals:[{round:1,approvedAt,actor:trafficId}],messages,memberSummaries:work==='done'?[{memberId:member.id,name:member.name,role:member.role,round:1,performed:'הושלמה העבודה לפי הנחיות הבריף ונבדקו התוכן והפורמטים.',sent:deliverables+' מוכנים לבדיקה פנימית.',links:'',savedAt:now}]:[],history:[{time:approvedAt,text:'הבריף אושר ושובץ על ידי '+USERS[trafficId].full}]});
   sequence++;
  }
 }
 return {...s,workloadExamplesSeeded:true,briefs,nextId:next};
}

// One-time demo expansion for studio staff with empty worklists, including saved demos.
// The marker prevents moved, closed or deleted examples from being recreated on reload.
function ensureStudioWorkExamples(s:DemoState):DemoState{
 if(s.studioExamplesSeeded)return s;
 const plans:Record<string,{title:string;task:string;deliverables:string}[]>={
  'סטודיו':[
   {title:'התאמות למבצע סוף השבוע',task:'להתאים את המאסטר המאושר לארבעה גדלי באנרים ולבדוק מחיר, תוקף וקריאות.',deliverables:'ארבעה באנרים וקובץ מקור.'},
   {title:'דיוור לחברי המועדון',task:'לעמד דיוור למחשב ולמובייל לפי הקופי המאושר ולהכין תמונות ליישום.',deliverables:'שתי תצוגות דיוור וחבילת תמונות.'},
   {title:'שילוט לנקודות המכירה',task:'להטמיע את ההגהה האחרונה ולהכין שלוש מידות שילוט לדפוס.',deliverables:'שלושה קובצי PDF לדפוס וקובצי מקור.'}
  ],
  'טיפול תמונה':[
   {title:'ריטוש צילומים לקמפיין השקה',task:'לנקות את הרקע, לתקן החזרי אור ולאזן צבעים בשישה צילומי מוצר לפי הרפרנס המאושר.',deliverables:'שש תמונות ברזולוציה מלאה וקובצי PSD בשכבות.'},
   {title:'צריבות לקטלוג הדיגיטלי',task:'לצרוב שמונה צילומי מוצרים, לשמור על פרטים עדינים ולייצר צל אחיד לכל הסדרה.',deliverables:'שמונה קובצי PNG שקופים וקובץ עבודה.'},
   {title:'שילוב צילום למודעת תדמית',task:'לשלב את צילום המוצר ברקע המאושר ולעדכן תאורה וצל לפי הערות הארט מסבב 1.',deliverables:'שלוש התאמות למודעה וקובץ PSD מסודר.'}
  ],
  'מושיין':[
   {title:'סרטון השקה לרשתות',task:'להנפיש את המאסטר לסרטון של 15 שניות עם פתיח, שלושה מסרים ומסך סיום.',deliverables:'סרטון אנכי וריבועי וקובץ פרויקט.'},
   {title:'סטוריז מונפשים למבצע',task:'להפיק שלושה סטוריז בני שש שניות עם מחיר והנעה לפעולה, לפי השפה המאושרת.',deliverables:'שלושה סרטוני MP4 בגודל 1080×1920.'},
   {title:'תיקוני תזמון לסרטון תדמית',task:'להאריך את הצגת הכותרות ולדייק מעברים ותזמון לוגו בהתאם למשוב מסבב 1.',deliverables:'סרטון של 20 שניות בשני פורמטים וקובץ פרויקט.'}
  ],
  'דיגיטל · AI':[
   {title:'וריאציות רקע לקמפיין דיגיטלי',task:'להכין ארבע חלופות רקע ולשלב בהן את צילום המוצר המאושר, תוך בדיקת פרטים, צבעים ולוגו.',deliverables:'ארבע סקיצות JPG וקובצי עבודה.'},
   {title:'התאמות ויזואל לעמוד נחיתה',task:'להרחיב את הוויזואל המאושר לתצוגת מחשב ומובייל ולשמור אזור קריא לכותרת.',deliverables:'שני ויזואלים ראשיים ושלוש תמונות משנה.'},
   {title:'סדרת ויזואלים לסושיאל',task:'לדייק את שלוש החלופות שנבחרו בסבב הראשון ולבדוק אחידות מוצר וצבעוניות.',deliverables:'שלושה ויזואלים בריבוע ובסטורי וקובצי מקור.'}
  ]
 };
 const members=[...s.members,...EXTRA_MEMBERS.filter(m=>!s.members.some(x=>x.id===m.id))];
 const staff=members.filter(m=>plans[m.role]&&s.organization?.users.some(u=>u.memberId===m.id&&u.role==='studio'&&u.active)&&!s.briefs.some(b=>b.stage==='active'&&!b.splitIds?.length&&Object.values(b.assignees).includes(m.id)));
 const clients=s.organization?.clients.filter(c=>c.active&&c.accountIds.some(id=>s.organization?.users.some(u=>u.id===id&&u.role==='account'&&u.active)))||[];
 if(!clients.length)return s;
 const briefs=[...s.briefs];let next=Math.max(s.nextId,...briefs.map(b=>b.id+1)),priority=Math.max(0,...briefs.map(b=>b.priority))+1;
 for(const [personIndex,member] of staff.entries()){
  for(const [index,plan] of plans[member.role].entries()){
   const demoKey='studio-portfolio-'+member.id+'-'+index;
   if(briefs.some(b=>b.demoKey===demoKey))continue;
   const client=clients[(personIndex*3+index)%clients.length],accountId=client.accountIds.find(id=>s.organization!.users.some(u=>u.id===id&&u.role==='account'&&u.active))!,trafficId=client.trafficId;
   const id=next++,round=index===2?2:1,work:WorkStatus=index===2?'done':index===0&&member.active?'working':'waiting';
   const at=(hoursAgo:number)=>new Date(Date.now()-hoursAgo*3600000).toISOString();
   const approvedAt=at(6),finishedAt=at(1),author=memberUser(member.id);
   const previous:Completion={round:1,authorId:trafficId,recipientName:USERS[accountId].full,team:member.role+': '+member.name,performed:'הוכנה גרסה ראשונה והוצגה לבדיקה.',sent:'תצוגה מקדימה הועברה לניהול הלקוח לקבלת משוב הלקוח.',links:'',notes:'התקבל משוב לעדכון לקראת מסירה.',finishedAt:at(24)};
   const statuses:WorkStatus[]=work==='done'?['waiting','working','done']:work==='working'?['waiting','working']:['waiting'];
   const messages:Message[]=statuses.map((status,i)=>({id:'demo-status-'+demoKey+'-'+status,author,recipient:'all',system:true,kind:status==='waiting'?'work-notice':'member-status',memberId:member.id,memberName:member.name,memberRole:member.role,round,workStatus:status,text:member.name+(status==='waiting'?' שובץ/ה לבריף. העבודה בהמתנה.':status==='working'?' התחיל/ה עבודה.':' סיים/ה עבודה. סיכום הביצוע נשמר בבריף.'),time:status==='done'?finishedAt:at(6-i),resolved:true}));
   messages.push({id:demoKey+'-question',author:trafficId,recipient:author,system:false,round,text:member.name.split(' ')[0]+', החומרים וההנחיות מעודכנים. אפשר לוודא שהפורמטים ברורים לך לפני המסירה?',time:at(2),resolved:false});
   if(work==='done'){
    messages.push({id:demoKey+'-reply',author,recipient:trafficId,system:false,round,text:'בדקתי את הפורמטים והשלמתי את ההתאמות. אפשר לעבור על התוצרים לקראת מסירה?',time:at(0.5),resolved:false});
    const question=messages.find(m=>m.id===demoKey+'-question')!;question.resolved=true;question.resolvedBy=author;question.resolvedAt=at(0.5);
   }
   briefs.push({...newBrief(id),demoKey,client:client.name,accountId,trafficId,title:plan.title,department:'studio',roles:[member.role],assignees:{[member.role]:member.id},roleTasks:{[member.role]:plan.task},roleWork:{[member.role]:work},work,stage:'active',round,priority:priority++,deadline:dateAt(index===0?(member.active?0:1):index===1?1:3+personIndex%3,'18:00'),background:'המשך המהלך עבור '+client.name+' על בסיס השפה והחומרים המאושרים. בריף לדוגמה להמחשת עבודת הסטודיו.',task:plan.task,deliverables:plan.deliverables,request:round===2?'סבב תיקונים':'בריף חדש',completionHistory:round===2?[previous]:[],previousSummary:round===2?completionText(previous):'',memberSummaries:work==='done'?[{memberId:member.id,name:member.name,role:member.role,round,performed:'הוטמעו הערות הסבב הקודם ונבדקו הפורמטים, הקריאות ואיכות הייצוא.',sent:plan.deliverables+' הוכנו לבדיקת הטראפיק.',links:'',savedAt:finishedAt}]:[],roundApprovals:[...(round===2?[{round:1,approvedAt:at(30),actor:trafficId}]:[]),{round,approvedAt,actor:trafficId}],messages,history:[{time:approvedAt,text:'הבריף אושר ושובץ על ידי '+USERS[trafficId].full},...(work==='done'?[{time:finishedAt,text:member.name+' סיים/ה עבודה ושמר/ה סיכום ביצוע.'}]:[])]});
  }
 }
 return {...s,studioExamplesSeeded:true,briefs,nextId:next};
}

// Give working art directors and copywriters with sparse queues meaningful demo work.
// This migration runs once for saved demos and never rewrites a brief the user edited.
function ensureCreativeWorkExamples(s:DemoState):DemoState{
 if(s.creativeExamplesSeeded)return s;
 const plans:Record<string,{title:string;task:string;deliverables:string}[]>={
  'ארט':[
   {title:'שפה חזותית למבצע סוף השבוע',task:'לפתח שני כיוונים למודעת המאסטר ולבדוק את התאמתם לפיד ולסטורי.',deliverables:'שתי סקיצות מאסטר והתאמה אחת לסטורי.'},
   {title:'מודעת השקה למוצר החדש',task:'לעצב קומפוזיציה שמשלבת צילום מוצר, כותרת ומחיר לפי השפה המאושרת.',deliverables:'מודעת השקה וסקיצה לבאנר.'},
   {title:'התאמות עיצוב לסדרת הסושיאל',task:'להטמיע את הערות הלקוח על הצבעוניות וההיררכיה בשלושה פוסטים.',deliverables:'שלושה פוסטים וקובצי מקור.'}
  ],
  'קופירייטרים':[
   {title:'מסרים לקמפיין המועדון',task:'לכתוב כותרת מובילה, שלוש חלופות קצרות וטקסט הנעה לפעולה לפי ההצעה שאושרה.',deliverables:'כותרת, שלוש חלופות וטקסט לכפתור.'},
   {title:'תוכן לדיוור ההשקה',task:'לנסח נושא למייל, פתיח קצר ושלוש פסקאות מוצר עם יתרון ברור בכל פסקה.',deliverables:'נושא, פריהדר וטקסט דיוור מלא.'},
   {title:'עדכון קופי למודעות הדיגיטל',task:'לדייק את המסרים לפי הערות הלקוח ולהכין שתי גרסאות קצרות לכל פורמט.',deliverables:'שש כותרות ושלושה טקסטים מלווים.'}
  ]
 };
 const members=[...s.members,...EXTRA_MEMBERS.filter(m=>!s.members.some(x=>x.id===m.id))];
 const staff=members.filter(m=>m.active&&plans[m.role]&&s.organization?.users.some(u=>u.memberId===m.id&&u.active&&['art','copy'].includes(u.role)));
 const clients=s.organization?.clients.filter(c=>c.active&&c.accountIds.some(id=>s.organization?.users.some(u=>u.id===id&&u.active&&u.role==='account')))||[];
 if(!clients.length)return s;
 const briefs=[...s.briefs];let next=Math.max(s.nextId,...briefs.map(b=>b.id+1)),priority=Math.max(0,...briefs.map(b=>b.priority))+1;
 for(const [personIndex,member] of staff.entries()){
  const current=briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&Object.values(b.assignees).includes(member.id)).length;
  const needed=Math.max(0,3-current);
  for(let index=0;index<needed;index++){
   const demoKey='creative-portfolio-'+member.id+'-'+index;if(briefs.some(b=>b.demoKey===demoKey))continue;
   const plan=plans[member.role][index%3],client=clients[(personIndex*2+index)%clients.length];
   const title=briefs.some(b=>b.client===client.name&&b.title===plan.title)?plan.title+(member.role==='ארט'?' · גרסת סטורי':' · גרסת דיוור'):plan.title;
   const accountId=client.accountIds.find(id=>s.organization!.users.some(u=>u.id===id&&u.role==='account'&&u.active))!,trafficId=client.trafficId,author=memberUser(member.id);
   const id=next++,work:WorkStatus=index===0?'working':index===1?'waiting':'done',at=(hoursAgo:number)=>new Date(Date.now()-hoursAgo*3600000).toISOString();
   const approvedAt=at(8+index),startedAt=at(5+index),answeredAt=at(3+index),finishedAt=at(1+index);
   const messages:Message[]=[
    {id:demoKey+'-briefing',author:trafficId,recipient:author,round:1,text:`${member.name.split(' ')[0]}, ההנחיות ל${title} מעודכנות בבריף. אפשר להציץ בחומרים ולסמן מתי התחלת?`,time:approvedAt,resolved:true,resolvedBy:author,resolvedAt:startedAt},
    {id:demoKey+'-question',author,recipient:trafficId,round:1,text:member.role==='ארט'?'עברתי על החומרים. יש אישור להשתמש בצילום המוצר מהסבב הקודם?':'כדי לדייק את הטון, ההצעה ללקוח תקפה גם ללקוחות קיימים?',time:startedAt,resolved:true,resolvedBy:trafficId,resolvedAt:answeredAt},
    {id:demoKey+'-answer',author:trafficId,recipient:author,round:1,text:member.role==='ארט'?'כן, הצילום אושר. אנא השאר/י מקום ברור למחיר המעודכן.':'כן, המבצע תקף גם ללקוחות קיימים. כדאי להדגיש זאת בפתיח.',time:answeredAt,resolved:work==='done',...(work==='done'?{resolvedBy:author,resolvedAt:finishedAt}:{})},
    ...(work==='done'?[{id:demoKey+'-delivery',author,recipient:trafficId,round:1,text:'העדכונים בוצעו והתוצרים מוכנים לבדיקה. שמרתי גם את קובצי המקור.',time:finishedAt,resolved:false} as Message]:[])
   ];
   briefs.push({...newBrief(id),demoKey,client:client.name,accountId,trafficId,title,department:'creative',roles:[member.role],assignees:{[member.role]:member.id},roleTasks:{[member.role]:plan.task},roleWork:{[member.role]:work},work,stage:'active',round:1,priority:priority++,deadline:dateAt(index===0?0:index===1?1:3+personIndex%3,'18:00'),background:'המשך הפעילות של '+client.name+' לפי החומרים והמסרים שאושרו. דוגמה לתהליך העבודה של צוות הקריאייטיב.',task:plan.task,deliverables:plan.deliverables,request:'בריף חדש',roundApprovals:[{round:1,approvedAt,actor:trafficId}],memberSummaries:work==='done'?[{memberId:member.id,name:member.name,role:member.role,round:1,performed:plan.task,sent:plan.deliverables,links:'',savedAt:finishedAt}]:[],messages,history:[{time:approvedAt,text:'הבריף אושר ושובץ על ידי '+USERS[trafficId].full},...(work==='waiting'?[]:[{time:startedAt,text:member.name+' התחיל/ה עבודה.'}]),...(work==='done'?[{time:finishedAt,text:member.name+' סיים/ה עבודה ושמר/ה סיכום ביצוע.'}]:[])]});
  }
 }
 return {...s,creativeExamplesSeeded:true,briefs,nextId:next};
}

// Stable keys add future work to existing demos without resetting the user's edits.
function ensureYanivFutureExamples(s:DemoState):DemoState{
 if(!s.organization?.users.some(u=>u.active&&u.memberId==='yaniv')||!s.members.some(m=>m.id==='yaniv'&&m.active))return s;
 const plans=[
  {key:'weekend-master',client:'נובה מרקט',days:1,title:'מאסטר למבצע ירקות סוף השבוע',task:'לעצב מודעת מאסטר על בסיס צילום המוצרים והמחירים המאושרים, עם היררכיה ברורה להצעה המרכזית.',deliverables:'מודעת פיד 1080×1080 וסטורי 1080×1920.'},
  {key:'reading-corner',client:'לומינה',days:1,title:'מודעת תאורה לפינת הקריאה',task:'לפתח קומפוזיציה המשלבת גוף תאורה באווירה ביתית ולהתאים אותה לשני פורמטים.',deliverables:'סקיצת פיד וסקיצת סטורי להצגת הכיוון.'},
  {key:'club-autumn',client:'נובה מרקט',days:3,title:'שפה חזותית להטבות מועדון הסתיו',task:'להציע שני כיוונים חזותיים למהלך המועדון, עם דוגמאות לשילוב ההטבה והצילום.',deliverables:'מצגת קצרה עם שני כיוונים ושתי דוגמאות לפוסטים.'},
  {key:'home-office',client:'לומינה',days:4,title:'קמפיין תאורה לפינת העבודה בבית',task:'לעצב כיוון למודעת הקמפיין ולבנות היררכיה אחידה לכותרת, למוצר ולהנעה לפעולה.',deliverables:'מודעת מאסטר ושני באנרים על בסיס הכיוון הנבחר.'},
 ];
 let next=s;
 for(const plan of plans){
  const demoKey='yaniv-future-work-'+plan.key;if(next.briefs.some(b=>b.demoKey===demoKey))continue;
  const client=next.organization!.clients.find(c=>c.active&&c.name===plan.client);
  const accountId=client?.accountIds.find(id=>next.organization!.users.some(u=>u.id===id&&u.active&&u.role==='account'));
  if(!client||!accountId)continue;
  const id=Math.max(next.nextId,...next.briefs.map(b=>b.id+1)),time=new Date().toISOString();
  const brief:Brief={...newBrief(id),id,briefNumber:String(id),demoKey,client:client.name,accountId,trafficId:client.trafficId,title:plan.title,department:'creative',roles:['ארט'],assignees:{'ארט':'yaniv'},roleTasks:{'ארט':plan.task},roleWork:{'ארט':'waiting'},stage:'active',work:'waiting',priority:Math.max(0,...next.briefs.map(b=>b.priority))+1,priorityDate:dateAt(plan.days).slice(0,10),deadline:dateAt(plan.days,'18:00'),background:'מהלך הדגמה המבוסס על השפה המותגית והחומרים המאושרים של '+client.name+'.',task:plan.task,deliverables:plan.deliverables,roundApprovals:[{round:1,approvedAt:time,actor:client.trafficId}],messages:[],history:[{time,text:'הבריף אושר ושובץ ליניב אשואל לעבודה '+(plan.days===1?'מחר':'בהמשך השבוע')+'.'}]};
  next=reconcileWorkflowNotifications(next,{...next,nextId:id+1,briefs:[...next.briefs,brief]},client.trafficId);
 }
 return next;
}

// Add presentation scenarios once by stable demo key; never overwrite a saved edit.
function ensurePresentationExamples(s:DemoState):DemoState{
 const examples:{key:string;client:string;account:AccountId;title:string;round:number;stage:Stage;days:number;work:WorkStatus;studio?:boolean;missing?:boolean;review?:boolean;task:string;deliverables:string}[]=[
  {key:'nova-weekend',client:'נובה מרקט',account:'account',title:'התאמות למבצע סוף השבוע',round:2,stage:'active',days:0,work:'waiting',task:'לעדכן את הצעת המחיר ולפתח סקיצה לפי הכיוון שהלקוח בחר בסבב הראשון.',deliverables:'מודעה מעודכנת וסטורי למבצע.'},
  {key:'lumina-launch',client:'לומינה',account:'account',title:'השקת מנורת שולחן חדשה',round:3,stage:'completed',days:1,work:'done',task:'להטמיע את הערות הלקוח בכותרת ובצילום ולהכין את חומרי המסירה.',deliverables:'מודעת השקה, סטורי וקובצי מקור.'},
  {key:'discount-mailer',client:'דיסקונט',account:'account',title:'דיוור הטבות למשפחות',round:2,stage:'completed',days:2,work:'done',studio:true,task:'לעדכן את הדיוור לפי ההגהה האחרונה ולבדוק את התאמת התמונות במובייל.',deliverables:'עיצוב דיוור סופי למחשב ולמובייל.'},
  {key:'pelephone-summer',client:'פלאפון',account:'account',title:'קמפיין גלישה לחופשת הקיץ',round:3,stage:'active',days:1,work:'done',missing:true,task:'להכין את הכיוון הנבחר למסירה, כולל התאמות למסרים ולמחירים המעודכנים.',deliverables:'מודעת מאסטר ושלוש חלופות כותרת מאושרות.'},
  {key:'bezeq-business',client:'בזק',account:'account2',title:'קמפיין סיבים לעסקים קטנים',round:2,stage:'completed',days:3,work:'done',task:'להשלים את השפה הגרפית ואת הקופי בהתאם למשוב הלקוח על הסקיצות.',deliverables:'מודעה, פוסט ועמוד פתיחה למצגת.'},
  {key:'strauss-season',client:'שטראוס',account:'account2',title:'שילוט לסדרת משקאות עונתית',round:3,stage:'completed',days:4,work:'done',studio:true,task:'להפיק גרסאות דפוס במידות המאושרות ולבצע בדיקת צבעים וטקסטים.',deliverables:'שלושה קובצי דפוס סגורים ומצגת מסירה.'},
  {key:'pronto-menu',client:'פרונטו קפה',account:'account2',title:'תפריט כריכים לסניפי הרשת',round:2,stage:'returned',days:5,work:'waiting',task:'לעדכן את תפריט הכריכים ולהציע דרך להבליט את המוצרים החדשים.',deliverables:'תפריט דלפק, שילוט קופה ופוסט.'},
  {key:'logitech-digital',client:'לוגיטק פתרונות',account:'account2',title:'באנרים לערכת עבודה מהבית',round:2,stage:'active',days:3,work:'done',studio:true,review:true,task:'להכין התאמות מהמאסטר המאושר ולבדוק את קריאות המסרים בכל גודל.',deliverables:'שישה גדלי באנרים וקובץ מקור.'},
 ];
 const briefs=[...s.briefs];let next=Math.max(s.nextId,...briefs.map(b=>b.id+1)),priority=Math.max(0,...briefs.map(b=>b.priority))+1;
 for(const e of examples){
  const demoKey='presentation-rounds-'+e.key;if(briefs.some(b=>b.demoKey===demoKey))continue;
  const id=next++,owner=clientTraffic(e.client),now=new Date().toISOString(),roles=e.studio?['סטודיו']:['ארט','קופירייטרים'];
  const assignees:Record<string,string>=e.stage==='returned'?{}:e.studio?{'סטודיו':'itai'}:{'ארט':'yaniv','קופירייטרים':'daniel'};
  const history:Completion[]=Array.from({length:e.round-(e.stage==='completed'?0:1)},(_,i)=>{
   const round=i+1,final=e.stage==='completed'&&round===e.round;
   return {authorId:owner,round,team:e.studio?'סטודיו: איתי רוזן':'ארט: יניב אשואל · קופי: דניאל גולן',performed:final?'הוטמעו ההערות הסופיות ונבדקו התוצרים לפני מסירה.':round===1?'הוכנו שני כיוונים ראשונים והוצגו חלופות ללקוח.':'פותח הכיוון שנבחר ועודכנו הקופי והעיצוב בהתאם למשוב.',sent:final?e.deliverables:'מצגת סקיצות של '+e.title+' הועברה ל'+USERS[e.account].full+' להצגה ללקוח.',links:'',notes:final?'החומרים נשלחו לניהול הלקוח לבדיקת הלקוח ולהמשך טיפול.':'התקבל משוב ונפתח סבב המשך.',finishedAt:final?now:new Date(Date.now()-(e.round-round)*86400000).toISOString()};
  });
  const b:Brief={...newBrief(id),demoKey,accountId:e.account,trafficId:owner,client:e.client,title:e.title,round:e.round,stage:e.stage,work:e.work,department:e.studio?'studio':'creative',roles,roleTasks:Object.fromEntries(roles.map(role=>[role,role==='קופירייטרים'?'לעדכן את הכותרת ואת טקסט המשנה לפי הערות הלקוח.':e.task])),assignees,roleWork:Object.fromEntries(Object.keys(assignees).map(role=>[role,e.work])),deadline:dateAt(e.days,'18:00'),priority:priority++,background:'המשך המהלך עבור '+e.client+', על בסיס הכיוון שהוצג ואושר בסבבים הקודמים.',task:e.task,deliverables:e.deliverables,request:'סבב תיקונים',completionHistory:history,previousSummary:history.length?completionText(history.filter(c=>c.round<e.round).at(-1)||history[0]):'',history:history.map(c=>({time:c.finishedAt,text:'סבב '+c.round+' הושלם והסיכום הועבר לניהול הלקוח'})),messages:[]};
  b.history.push(log(USERS[e.account].full+' שלחה את סבב '+e.round+' לטיפול'));
  if(e.stage==='completed'){
   b.completion=history.at(-1);b.history.push(log(USERS[owner].full+' אישרה את סיום הביצוע והעבירה לניהול הלקוח'));
   b.messages.push({id:demoKey+'-handoff',author:owner,recipient:e.account,text:'סבב '+e.round+' הסתיים. '+e.deliverables+' הועברו לניהול הלקוח לבדיקת הלקוח.',round:e.round,time:now,resolved:false,kind:'work-notice'});
  }
  if(e.stage==='returned'){
   b.feedback='חסרים שמות הכריכים המעודכנים, מחירון מאושר ומידות השילוט לכל סניף. נא להשלים לפני שיבוץ הצוות.';
   b.messages.push({id:demoKey+'-return',author:owner,recipient:e.account,text:'הבריף הוחזר להשלמות: '+b.feedback,round:e.round,time:now,resolved:false,kind:'brief-return'});
  }
  if(e.missing){
   b.memberSummaries=[{memberId:'daniel',name:'דניאל גולן',role:'קופירייטרים',round:e.round,performed:'הכותרת וטקסט המשנה עודכנו ונעשתה הגהה.',sent:'הקופי הסופי הועבר ליניב ולניהול הלקוח.',links:'',savedAt:now}];
   // An intentional unsummarized finished task, using the same work event as the UI.
   b.messages.push({id:demoKey+'-art-done',author:'art',recipient:'all',kind:'member-status',memberId:'yaniv',memberName:'יניב אשואל',memberRole:'ארט',round:e.round,workStatus:'done',text:'סיימתי עבודה\nסיכום הביצוע טרם מולא.',time:now,resolved:true});
  }
  if(e.review){
   b.approvers=['ארט'];b.approverAssignments={'ארט':'yaniv'};b.studioReview={status:'pending',reviewer:'yaniv',performed:'הוכנו שישה באנרים לפי המאסטר ונבדקו המידות והטקסטים.',materials:'שישה גדלי באנרים ומצגת התאמות מוכנים לבדיקת ארט.',attachments:[],feedback:'',submittedAt:now};
   b.messages.push({id:demoKey+'-review',author:owner,recipient:'art',text:'הסטודיו סיים את ההתאמות. יניב, נדרש אישורך לקריאות ולמיקום הלוגו לפני המסירה.',round:e.round,time:now,resolved:false});
  }
  briefs.push(b);
 }
 return {...s,briefs,nextId:next};
}

// Round history chats: each round reads differently, so a brief with several rounds never shows the same message twice.
const ROUND_VARIANTS:Record<number,string[]>={
 1:['עברתי על ההנחיות ושיבצתי את הצוות. נרכז כאן את השאלות ואת עדכוני ההתקדמות של הסבב.','עברתי על ההנחיות ושיבצתי את הצוות לסבב ההמשך. ההערות מהסבב הקודם מסומנות בבריף.','עברתי על ההנחיות ושיבצתי את הצוות שוב. הפעם מתמקדים רק בהערות הפתוחות.'],
 2:['הצוות התחיל לעבוד על הכיוון החזותי ועל התאמת הצילום למסר.','הצוות התחיל ליישם את הערות הלקוח על הכיוון החזותי.','הצוות עדכן את הסקיצה לפי ההערות ובודק את הקומפוזיציה מחדש.'],
 3:['הלקוח ביקש להבליט את התועלת המרכזית. נוסח הכותרת מאושר; אם נדרש קיצור לפורמט קטן, שלחו לבדיקה כאן.','הלקוח מבקש להקטין את הלוגו ולתת יותר מקום לתמונה. שאר ההערות בבריף.','הלקוח אישר את הכיוון. נשארו רק דיוקי צבע וגודל טקסט בפורמטים הקטנים.'],
 4:['הצוות בדק את הקופי מול ההנחיות ועדכן את טקסט המשנה.','הצוות קיצר את טקסט המשנה לפי בקשת הלקוח.','הצוות עבר שוב על הקופי ותיקן את הניסוח בכותרת המשנה.'],
 6:['תודה, קיבלתי את החומרים. אחרי הצגת הכיוון ללקוח הגיעו הערות נוספות; ארכז אותן בבריף לסבב הבא.','תודה. הלקוח עבר על החומרים ושלח עוד כמה דיוקים; הם מחכים בבריף לסבב הבא.','קיבלתי, תודה. נשארו הערות קטנות מהלקוח, ריכזתי אותן לסבב הבא.'],
};
const roundVariant=(i:number,round:number,text:string)=>{const v=ROUND_VARIANTS[i];if(!v||text!==v[0]&&!v.includes(text))return text;return v[(round-1)%v.length];};
function ensureRoundConversations(s:DemoState):DemoState{
 if(s.demoRoundChatSeeded)return {...s,briefs:s.briefs.map(b=>({...b,messages:b.messages.map(m=>{
  const any=/^round-chat-(\d+)-(\d+)-(\d)$/.exec(m.id);if(any&&Number(any[1])===b.id){const t=roundVariant(Number(any[3]),Number(any[2]),m.text);if(t!==m.text)m={...m,text:t};}
  const match=/^round-chat-(\d+)-(\d+)-([24])$/.exec(m.id);
  if(!match||Number(match[1])!==b.id||!((match[3]==='2'&&m.text.startsWith('התחלתי לעבוד על הכיוון החזותי.'))||(match[3]==='4'&&m.text.startsWith('בדקתי את הקופי מול ההנחיות'))))return m;
  const role=match[3]==='2'?'ארט':'קופירייטרים',assigned=Number(match[2])===b.round?b.assignees[role]:undefined;
  return assigned?{...m,author:memberUser(assigned)}:{...m,author:briefTraffic(b),text:roundVariant(Number(match[3]),Number(match[2]),role==='ארט'?'הצוות התחיל לעבוד על הכיוון החזותי ועל התאמת הצילום למסר.':'הצוות בדק את הקופי מול ההנחיות ועדכן את טקסט המשנה.')};
 })}))};
 return {...s,demoRoundChatSeeded:true,briefs:s.briefs.map(b=>{
  if(b.round<2||b.stage==='draft')return b;
  const owner=briefTraffic(b),account=briefAccount(b),messages:Message[]=[];
  const timestamps=[...b.messages.map(m=>Date.parse(m.time)),...b.history.map(h=>Date.parse(h.time))].filter(Number.isFinite);
  const anchor=Math.min(Date.now(),...timestamps);
  for(let round=1;round<=b.round;round++){
   const summary=b.completionHistory?.find(c=>c.round===round);
   if(round===b.round&&!summary)continue;
   const at=(hour:number)=>{const time=new Date(anchor-(b.round-round+1)*86400000);time.setHours(9+hour,10,0,0);return time.toISOString();};
   const lines:{author:UserId;text:string}[]=[
    {author:account,text:'סבב '+round+' · '+b.client+' · '+b.title+'\nמצורפות הנחיות הלקוח. נא לשמור על השפה המאושרת ולהציג את השינויים בצורה ברורה.'},
    {author:owner,text:'עברתי על ההנחיות ושיבצתי את הצוות. נרכז כאן את השאלות ואת עדכוני ההתקדמות של הסבב.'},
    {author:b.department==='studio'?owner:'art',text:b.department==='studio'?'הסטודיו התחיל בהתאמות על בסיס המאסטר המאושר. לאחר בדיקת הגדלים נעביר את החומרים לאישור.':'התחלתי לעבוד על הכיוון החזותי. אבדוק את היררכיית הכותרת ואת התאמת הצילום למסר.'},
    {author:account,text:'הלקוח ביקש להבליט את התועלת המרכזית. נוסח הכותרת מאושר; אם נדרש קיצור לפורמט קטן, שלחו לבדיקה כאן.'},
    {author:b.department==='studio'?owner:'copy',text:b.department==='studio'?'בוצעו התאמות למידות ונבדקה קריאות הטקסטים. החומרים מוכנים לבדיקה.':'בדקתי את הקופי מול ההנחיות ועדכנתי את טקסט המשנה. הנוסח הועבר לארט לשילוב בסקיצה.'},
    {author:owner,text:'סבב '+round+' הסתיים. החומרים הועברו ל'+USERS[account].full+' והסיכום נשמר בהיסטוריית הסבבים בבריף.'},
    {author:account,text:round<b.round?'תודה, קיבלתי את החומרים. אחרי הצגת הכיוון ללקוח הגיעו הערות נוספות; ארכז אותן בבריף לסבב הבא.':'החומרים התקבלו והועברו לבדיקה מול הלקוח. אעדכן כאן אם נדרש המשך טיפול.'},
   ];
   lines.forEach((line,i)=>{
    if(i===2||i===4){const role=i===2?'ארט':'קופירייטרים',assigned=round===b.round?b.assignees[role]:undefined;
     line.author=assigned?memberUser(assigned):owner;
     if(!assigned)line.text=i===2?'הצוות התחיל לעבוד על הכיוון החזותי ועל התאמת הצילום למסר.':'הצוות בדק את הקופי מול ההנחיות ועדכן את טקסט המשנה.';
    }
    messages.push({id:`round-chat-${b.id}-${round}-${i}`,author:line.author,recipient:'all',text:roundVariant(i,round,line.text),round,time:at(i),resolved:true});
   });
  }
  const ids=new Set(b.messages.map(m=>m.id));
  return {...b,messages:[...messages.filter(m=>!ids.has(m.id)),...b.messages].sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))};
 })};
}

function curateDemoTrafficMessages(s:DemoState):DemoState{
 if(s.demoTrafficMessagesCurated)return rebalanceTrafficDemo(s);
 // Keep a small, varied starting inbox. Resolve only known presentation fixtures;
 // real messages and the full chat history remain untouched.
 const keep=new Set(['attention-presentation-traffic','oversight-pending-4900-message','studio-portfolio-digital-ai-second-2-reply','seed-1','creative-portfolio-copy-demo-3-2-delivery']);
 const isFixture=(id:string)=>id.startsWith('studio-portfolio-')&&id.endsWith('-reply')||id.startsWith('creative-portfolio-')&&id.endsWith('-delivery')||id.startsWith('oversight-pending-')&&id.endsWith('-message');
 return rebalanceTrafficDemo({...s,demoTrafficMessagesCurated:true,briefs:s.briefs.map(b=>({...b,messages:b.messages.map(m=>!keep.has(m.id)&&(isFixture(m.id)||m.id==='attention-presentation-traffic'||m.id==='seed-1')&&(m.recipient==='traffic'||m.recipient==='traffic2')?{...m,resolved:true}:m)}))});
}

// One-time presentation curation; new messages and workflow notifications remain live.
function rebalanceTrafficDemo(s:DemoState):DemoState{
 if(s.demoTrafficBalanceVersion===1)return s;
 const dismissed={...s.dismissedAssistant};
 for(const viewer of ['traffic','traffic2']){
  const statuses=s.briefs.flatMap(b=>b.messages.filter(m=>m.id.startsWith('demo-status-')&&m.infoRecipients?.includes(viewer))).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
  dismissed[viewer]=[...new Set([...(dismissed[viewer]||[]),...statuses.slice(4).map(m=>'info:'+m.id)])];
 }
 const resolvedFixtures=new Set(['oversight-pending-4900-message','creative-portfolio-copy-demo-3-2-delivery']);
 let next:DemoState={...s,demoTrafficBalanceVersion:1,dismissedAssistant:dismissed,briefs:s.briefs.map(b=>({...b,messages:b.messages.map(m=>resolvedFixtures.has(m.id)?{...m,resolved:true}:m)}))};
 const examples:[string,string,AccountId,TrafficId,Department][]=[
  ['נובה מרקט','הטבות מועדון לחודש אוקטובר','account','traffic','creative'],
  ['לומינה','קטלוג מנורות לפינת העבודה','account','traffic','studio'],
  ['דיסקונט','דיוור מסלול חיסכון למשפחות','account','traffic','creative'],
  ['בזק','סיבים לעסקים קטנים','account2','traffic2','creative'],
  ['שטראוס','מארזי קפה לעונת הסתיו','account2','traffic2','studio'],
  ['פלאפון','חבילת גלישה לחופשות החגים','account2','traffic2','creative'],
  ['לוגיטק פתרונות','עמדת עבודה היברידית','account2','traffic2','studio'],
 ];
 for(const [index,[client,title,accountId,trafficId,department]] of examples.entries()){
  const demoKey='traffic-balance-pending-'+index;
  if(next.briefs.some(b=>b.demoKey===demoKey))continue;
  const id=Math.max(next.nextId,...next.briefs.map(b=>b.id+1));
  const roles=department==='studio'?['סטודיו']:['ארט','קופירייטרים'];
  const b:Brief={...newBrief(id),demoKey,briefNumber:String(id),client,title,accountId,trafficId,department,roles,stage:'pending',deadline:dateAt(2+index%3,'16:00'),priority:next.briefs.length,
   background:`מהלך חדש עבור ${client}, על בסיס השפה המותגית והחומרים המאושרים.`,task:`פיתוח ${title}, כולל התאמות לדיגיטל ולמובייל.`,deliverables:'מודעה דיגיטלית, סטורי וקובץ מקור פתוח.',
   roleTasks:Object.fromEntries(roles.map(role=>[role,role==='קופירייטרים'?'כתיבת כותרת ושתי חלופות לטקסט המודעה.':'פיתוח העיצוב והתאמתו לפורמטים הנדרשים.'])),history:[log(USERS[accountId].full+' שלחה את הבריף לאישור הטראפיק.')]};
  next=reconcileWorkflowNotifications(next,{...next,nextId:id+1,briefs:[...next.briefs,b]},accountId);
 }
 return next;
}

function ensureAttentionExamples(s:DemoState):DemoState{
 if(s.demoAttentionSeeded)return s;
 const briefs=[...s.briefs];
 for(const target of ['traffic','traffic2','trafficManager','account','account2','manager','art','copy'] as UserId[]){
  if(personalAttention(briefs,target).length)continue;
  const member=target==='art'?'yaniv':'daniel';
  const b=briefs.find(b=>b.stage==='active'&&!b.frozen&&!b.splitIds?.length&&(target==='manager'||target==='trafficManager'?true:isTraffic(target)?briefTraffic(b)===target:ACCOUNTS.includes(target as AccountId)?briefAccount(b)===target:Object.values(b.assignees).includes(member)));
  if(!b)continue;
  const author=isTraffic(target)?briefAccount(b):briefTraffic(b);
  const text=target==='trafficManager'?'מיכל, יש כמה משימות עם מועדי הגשה קרובים. אפשר לבדוק את חלוקת העומס בין הטראפיקיות?':target==='manager'?'יעל, נדרשת החלטתך על סדר ההצגה ללקוח ועל תיאום המשימות בין אנשי ניהול הלקוח. אפשר לעדכן כאן?':isTraffic(target)?'הלקוח ביקש עדכון על ההתקדמות של '+b.title+'. אפשר לבדוק עם הצוות מתי נוכל להציג סקיצה?':ACCOUNTS.includes(target as AccountId)?'הצוות צריך לוודא שהמסרים והחומרים האחרונים אושרו מול הלקוח לפני ההמשך. אפשר לעדכן כאן?':target==='copy'?'דניאל, אפשר לבדוק שהכותרת וטקסט המשנה תואמים את הערות הלקוח האחרונות ולעדכן כאן?':'יניב, לפני המשך העבודה אפשר לאשר שהכיוון החזותי והצילום ברורים לך?';
  briefs[briefs.indexOf(b)]={...b,messages:[...b.messages,{id:'attention-presentation-'+target,author,recipient:target,text,round:b.round,time:new Date().toISOString(),resolved:false}]};
 }
 return {...s,briefs,demoAttentionSeeded:true};
}


export interface RoundApproval {round:number;approvedAt:string;actor:UserId;}
function recordRoundApproval(b:Brief,actor:UserId):RoundApproval[]{
 const previous=b.roundApprovals||[];
 return previous.some(a=>a.round===b.round)?previous:[...previous,{round:b.round,approvedAt:new Date().toISOString(),actor}];
}
function inferredMessageRound(b:Brief,m:Message):number{
 if(m.round)return m.round;
 const finished=[...(b.completionHistory||[])].sort((a,c)=>a.round-c.round).find(c=>Date.parse(m.time)<=Date.parse(c.finishedAt));
 return finished?.round||b.round;
}
// Backfill existing demo history without replacing recorded approval times or authored messages.
function ensureChatMetadata(s:DemoState):DemoState{return {...s,briefs:s.briefs.map(b=>{
 const approvals=[...(b.roundApprovals||[])];
 const messages=b.messages.map(m=>normalizeSystemMessage({...m,round:m.round||inferredMessageRound(b,m)}));
 for(let round=1;round<=b.round;round++){
  if(approvals.some(a=>a.round===round))continue;
  const priorFinish=b.completionHistory?.find(c=>c.round===round-1)?.finishedAt;
  const finish=b.completionHistory?.find(c=>c.round===round)?.finishedAt;
  const recorded=b.history.find(h=>/אישרה את הבריף ושיבצה|הבריף אושר ושובץ/.test(h.text)&&(!priorFinish||Date.parse(h.time)>Date.parse(priorFinish))&&(!finish||Date.parse(h.time)<=Date.parse(finish)));
  const demoApproval=messages.find(m=>m.round===round&&m.id.startsWith('round-chat-')&&m.text.startsWith('עברתי על ההנחיות ושיבצתי'));
  let approvedAt=recorded?.time||demoApproval?.time;
  const demo=!!b.demoKey||[4330,4325,4323,4321,4825,4328,4329,4322,4331,4334,4320,4741].includes(b.id);
  if(!approvedAt&&demo&&(round<b.round||['active','completed','closed'].includes(b.stage))){
   const times=messages.filter(m=>m.round===round).map(m=>Date.parse(m.time)).filter(Number.isFinite);
   const anchor=finish?Date.parse(finish):times.length?Math.min(...times):Date.parse(b.history[0]?.time||'');
   if(Number.isFinite(anchor))approvedAt=new Date(anchor-3600000).toISOString();
  }
  if(approvedAt){const recordedActor=recorded?([...TRAFFICS,'trafficManager'] as UserId[]).find(id=>recorded.text.includes(USERS[id].full)):undefined;approvals.push({round,approvedAt,actor:recordedActor||demoApproval?.author||briefTraffic(b)});}
 }
 return {...b,messages,roundApprovals:approvals.sort((a,c)=>a.round-c.round)};
})};}
export function chatRounds(b:Brief){
 const groups=new Map<number,Message[]>();
 for(const m of b.messages.filter(m=>m.channel!=='assistant'&&m.channel!=='internal'&&!isRoundSummaryMessage(m)&&m.kind!=='brief-assignment'&&!(m.summaryRef&&!m.system)&&!(m.kind==='info-notice'&&(m.text.startsWith('קיבלת בריף חדש')||m.noticeContext?.type==='member-summary'||m.noticeContext?.type==='summary-approval')))){const round=inferredMessageRound(b,m);groups.set(round,[...(groups.get(round)||[]),m]);}
 for(const approval of b.roundApprovals||[])if(!groups.has(approval.round))groups.set(approval.round,[]);
 if(!groups.has(b.round))groups.set(b.round,[]);
 return [...groups.entries()].sort(([a],[c])=>a-c).map(([round,messages])=>({round,approval:b.roundApprovals?.find(a=>a.round===round),messages:messages.sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))}));
}

// Display label for a role: the copy role is stored as 'קופירייטרים' and shown as 'קופי'.
export const roleLabel=(r:string)=>r==='קופירייטרים'?'קופי':r;
function messagePerson(id:string,members:Member[]){
 const u=USERS[id as UserId],member=members.find(p=>p.id===id);
 return u?u.full+(isTraffic(id as UserId)?' ('+u.role+')':''):member?member.name+' ('+roleLabel(member.role)+')':id;
}
export function messageHeading(m:Message,members:Member[]){
 const time=new Date(m.time),date=time.toLocaleDateString('he-IL',{day:'numeric',month:'numeric'}),hour=time.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
 const recipient=m.originalRecipient||m.recipient,forwarded=recipient!==m.recipient?' (לטיפול '+messagePerson(m.recipient,members)+')':'';
 return [...((isSystemMessage(m)||m.kind==='brief-return'||m.kind==='revision-return'||m.noticeContext?.type==='brief-approval'||m.noticeContext?.type==='studio-correction')?['הודעת מערכת']:['מאת '+(m.memberName||messagePerson(m.author,members)),recipient==='all'?'צ׳אט בלבד':recipient==='everyone'?(m.recipientGroup&&m.recipients?.length?'אל '+messagePerson(m.recipients[0],members)+' +'+(m.recipients.length-1):'לכולם'):'אל '+messagePerson(recipient,members)+forwarded]),date,hour];
}
export function messageBody(m:Message){
 if(m.kind!=='member-status')return m.text;
 const action=m.workStatus==='working'?'תחילת עבודה':m.workStatus==='waiting'?'החזרת המשימה להמתנה':'סיום עבודה';
 const details=m.text.split('\n').slice(1).filter(line=>line.trim()&&line.trim()!==m.memberRole).join('\n');
 return (m.memberName||USERS[m.author].full)+(m.memberRole?' · '+roleLabel(m.memberRole):'')+' · '+action+(details?'\n'+details:'');
}
export function dismissAssistant(s:DemoState,viewer:UserId,key:string):DemoState{
 return {...s,dismissedAssistant:{...s.dismissedAssistant,[viewer]:[...new Set([...(s.dismissedAssistant?.[viewer]||[]),key])]}};
}
export function workerAlertKey(b:Brief,alert:WorkerAlert){
 const event=alert.kind==='update'?b.approvedUpdate?.approvedAt:alert.kind==='approval'?b.studioReview?.submittedAt:b.messages.findLast(m=>m.kind==='member-status'&&m.round===b.round&&(!alert.role||m.memberRole===alert.role))?.id;
 return [alert.id,b.round,alert.kind==='deadline'?b.deadline:'',event||''].join(':');
}

// Local organization model for the presentation demo. No real accounts or authentication.
export type OrgRole='admin'|'accountManager'|'account'|'trafficManager'|'traffic'|'studioManager'|'creativeDirector'|'art'|'copy'|'studio';
export const ORG_ROLES:Record<OrgRole,string>={admin:'אדמין',accountManager:'מנהלת לקוחות',account:'תקציבאי/ת',trafficManager:'מנהלת טראפיק',traffic:'טראפיק',studioManager:'מנהלת סטודיו',creativeDirector:'מנהל קריאייטיב',art:'ארט',copy:'קופירייטרים',studio:'סטודיו'};
export const PERMISSIONS={overview:'מבט כללי בתחום הצוות - צפייה',overviewAct:'ביצוע פעולות עבור אחרים במבט הכללי',view:'צפייה בבריפים בתחום הגישה',create:'יצירת בריף',edit:'עריכת בריף באחריותך',submit:'שליחה לאישור טראפיק',close:'סגירה ופתיחת סבב המשך',approve:'אישור בריף ועדכונים',return:'החזרה להשלמות',assign:'שיבוץ ושינוי צוות',priority:'קביעת סדר עבודה',freeze:'הקפאה והפשרה',complete:'סיכום סבב והעברה לניהול הלקוח',transferAccount:'העברה בין תקציבאים בצוות',transferTraffic:'העברה בין טראפיקיות',start:'התחלה וחידוש עבודה',finish:'סיום עבודה',summarize:'שמירת סיכום אישי',review:'אישור ביצוע ששויך אליך',comment:'כתיבת הודעות',manage:'ניהול המערכת'} as const;
export type Permission=keyof typeof PERMISSIONS;
const WORKER_PERMISSIONS:Permission[]=['view','start','finish','summarize','review','comment'];
const TRAFFIC_PERMISSIONS:Permission[]=['overview','view','approve','return','assign','priority','freeze','complete','comment'];
export const DEFAULT_PERMISSIONS:Record<OrgRole,Permission[]>={admin:Object.keys(PERMISSIONS) as Permission[],account:['view','create','edit','submit','close','comment'],accountManager:['overview','overviewAct','view','create','edit','submit','close','transferAccount','comment'],traffic:TRAFFIC_PERMISSIONS,trafficManager:[...TRAFFIC_PERMISSIONS,'overviewAct','transferTraffic'],creativeDirector:WORKER_PERMISSIONS,art:WORKER_PERMISSIONS,copy:WORKER_PERMISSIONS,studio:WORKER_PERMISSIONS,studioManager:['overview','overviewAct','view','assign','priority','review','comment']};
export interface OrgUser {address?:'m'|'f';photo?:string|null;demoPortrait?:number;photoRemoved?:boolean;appearance?:DashboardAppearance;phone?:string;jobTitle?:string;id:string;name:string;email:string;role:OrgRole;teamId:string;memberId?:string;job?:string;active:boolean;overrides:Partial<Record<Permission,boolean>>;demoPasswordSet?:boolean;archive?:{at:string;replacementId?:string;briefIds:number[];teamName:string};}
export interface OrgTeam {id:string;name:string;kind:'account'|'traffic'|'studio'|'creative';managerId:string;}
export interface OrgClient {id:string;name:string;teamId:string;accountIds:string[];trafficId:string;active:boolean;}
export interface BriefDepartment {id:string;name:string;memberIds:string[];enabled:boolean;managerId?:string;}
export type BriefFieldPlacement='title'|'identity'|'brief-meta'|'background'|'task'|'roles'|'details'|'deliverables'|'bottom';
export interface BriefField {formId?:string;help?:string;placement?:BriefFieldPlacement;id:string;label:string;type:'text'|'textarea'|'number'|'date'|'select';required:boolean;departments:string[];options:string[];enabled:boolean;}
export interface Organization {clientSplitVersion?:number;dashboardAppearanceVersion?:number;overviewPermissionsVersion?:number;briefDepartments?:BriefDepartment[];briefFields?:BriefField[];users:OrgUser[];teams:OrgTeam[];clients:OrgClient[];rolePermissions:Record<OrgRole,Permission[]>;personalStats?:Partial<Record<OrgRole,{off?:boolean;hidden?:string[]}>>;}
export interface AuditEvent {id:string;time:string;actorId:string;actorName:string;entity:'user'|'team'|'client'|'role'|'brief'|'form';entityId:string;label:string;action:string;changes:{field:string;before:string;after:string}[];}
const ORIGINAL_USERS=structuredClone(USERS),ORIGINAL_CLIENTS=structuredClone(CLIENTS);
let currentOrganization:Organization|undefined;
export function createOrganization(members:Member[]):Organization{
 const roles:Record<string,OrgRole>={traffic:'traffic',traffic2:'traffic',trafficManager:'trafficManager',account:'account',account2:'account',manager:'accountManager',art:'art',copy:'copy'};
 const users:OrgUser[]=Object.entries(ORIGINAL_USERS).map(([id,u])=>({id,name:u.full,email:id+'@briefly.demo',role:roles[id],teamId:['account','accountManager'].includes(roles[id])?'clients-main':['traffic','trafficManager'].includes(roles[id])?'traffic-main':'creative-main',memberId:id==='art'?'yaniv':id==='copy'?'daniel':undefined,job:id==='art'?'ארט':id==='copy'?'קופירייטרים':undefined,active:true,overrides:{},demoPasswordSet:true}));
 for(const m of members){if(users.some(u=>u.memberId===m.id))continue;const role:OrgRole=m.role==='מנהלת הסטודיו'?'studioManager':m.role==='מנהל קריאייטיב'?'creativeDirector':m.role==='ארט'?'art':m.role==='קופירייטרים'?'copy':'studio';users.push({id:'member-'+m.id,name:m.name,email:m.id+'@briefly.demo',role,job:m.role,teamId:['ארט','קופירייטרים','מנהל קריאייטיב'].includes(m.role)?'creative-main':'studio-main',memberId:m.id,active:true,overrides:{},demoPasswordSet:true});}
 users.push({id:'admin',name:'מנהל המערכת',email:'admin@briefly.demo',role:'admin',teamId:'',active:true,overrides:{},demoPasswordSet:true});
 return {dashboardAppearanceVersion:5,users:users.map(u=>({...seedProfilePhoto(u),appearance:defaultUserAppearance(u.id,u.role)})),teams:[{id:'clients-main',name:'צוות הלקוחות של יעל',kind:'account',managerId:'manager'},{id:'traffic-main',name:'טראפיק',kind:'traffic',managerId:'trafficManager'},{id:'studio-main',name:'סטודיו',kind:'studio',managerId:users.find(u=>u.role==='studioManager')?.id||''},{id:'creative-main',name:'קריאייטיב',kind:'creative',managerId:''}],clients:ORIGINAL_CLIENTS.map((c,i)=>({id:'client-'+i,name:c.name,teamId:'clients-main',accountIds:[...c.accounts],trafficId:c.traffic,active:true})),rolePermissions:structuredClone(DEFAULT_PERMISSIONS)};
}
export function installOrganization(org:Organization){
 currentOrganization=org;installProfilePhotos(org.users);
 for(const id of Object.keys(DEPTS))if(!['creative','studio','combined'].includes(id))delete DEPTS[id];
 for(const d of org.briefDepartments||[])DEPTS[d.id]=d.name;
 for(const u of org.users)USERS[u.id]={name:u.name,full:u.name,role:u.job||ORG_ROLES[u.role],letter:userInitials(u.name),color:userColor(u.id)};
 ACCOUNTS.splice(0,ACCOUNTS.length,...org.users.filter(u=>u.active&&u.role==='account').map(u=>u.id));
 TRAFFICS.splice(0,TRAFFICS.length,...org.users.filter(u=>u.active&&u.role==='traffic').map(u=>u.id));
 CLIENTS.splice(0,CLIENTS.length,...org.clients.filter(c=>c.active).map(c=>({name:c.name,traffic:c.trafficId,accounts:c.accountIds.filter(id=>org.users.some(u=>u.id===id&&u.active))})));
}
export function userRole(id:string):OrgRole{return currentOrganization?.users.find(u=>u.id===id)?.role||({manager:'accountManager',trafficManager:'trafficManager',traffic:'traffic',traffic2:'traffic',account:'account',account2:'account',art:'art',copy:'copy',admin:'admin'} as Record<string,OrgRole>)[id]||'studio';}
export function userActive(id:string){return currentOrganization?.users.find(u=>u.id===id)?.active??!!ORIGINAL_USERS[id];}
export function userMember(id:string){return currentOrganization?.users.find(u=>u.id===id)?.memberId||(id==='art'?'yaniv':id==='copy'?'daniel':'');}
export function memberUser(id:string){return currentOrganization?.users.find(u=>u.memberId===id)?.id||(id==='yaniv'?'art':id==='daniel'?'copy':id);}
export function managedAccounts(id:string){if(!currentOrganization)return id==='manager'?[...ACCOUNTS]:[id];const teams=currentOrganization.teams.filter(t=>t.managerId===id).map(t=>t.id);return currentOrganization.users.filter(u=>u.active&&u.role==='account'&&teams.includes(u.teamId)).map(u=>u.id);}
export function effectivePermissions(org:Organization,u:OrgUser):Permission[]{return [...new Set<Permission>([...DEFAULT_PERMISSIONS[u.role],'overview','overviewAct'])].filter(p=>u.overrides[p]??org.rolePermissions[u.role].includes(p));}
export function allowed(s:DemoState,id:string,p:Permission){const org=s.organization||currentOrganization,u=org?.users.find(u=>u.id===id);return u?u.active&&effectivePermissions(org!,u).includes(p):DEFAULT_PERMISSIONS[userRole(id)].includes(p);}
export function requirePermission(s:DemoState,id:string,p:Permission){if(!allowed(s,id,p))throw new Error('אין הרשאה לפעולה: '+PERMISSIONS[p]);}
export function visibleBrief(s:DemoState,viewer:string,b:Brief):boolean{
 if(!allowed(s,viewer,'view'))return false;
 const org=s.organization||currentOrganization,u=org?.users.find(u=>u.id===viewer),role=u?.role||userRole(viewer);
 if(b.stage==='placement'&&!['admin','traffic','trafficManager','account','accountManager'].includes(role))return false;
 if(role==='admin'||role==='trafficManager')return true;
 if(role==='traffic')return allowed(s,viewer,'overview')||briefTraffic(b)===viewer;
 if(allowed(s,viewer,'overview')&&overviewBrief(s,viewer,b))return true;
 if(role==='account')return briefAccount(b)===viewer&&((b.stage==='draft'&&!b.client)||!!org?.clients.some(c=>c.name===b.client&&c.accountIds.includes(viewer)));
 if(role==='accountManager')return (b.stage==='draft'&&!b.client&&managedAccounts(viewer).includes(briefAccount(b)))||!!org?.clients.some(c=>c.name===b.client&&org.teams.some(t=>t.id===c.teamId&&t.managerId===viewer));
 const member=u?.memberId||userMember(viewer);
 if(role==='studioManager'){const teamMembers=managedStudioMembers(s,viewer,true).map(m=>m.id);return Object.values(b.assignees).some(id=>teamMembers.includes(id))||Object.values(b.approverAssignments||{}).includes(member)||Object.values(b.informedAssignments||{}).includes(member)||b.studioReview?.reviewer===member;}
 return Object.values(b.assignees).includes(member)||Object.values(b.approverAssignments||{}).includes(member)||Object.values(b.informedAssignments||{}).includes(member)||b.studioReview?.reviewer===member;
}
// Viewing a colleague's work never grants permission to act on their behalf.
export function canActOnBrief(s:DemoState,actor:string,b:Brief):boolean{
 if(!visibleBrief(s,actor,b))return false;
 const role=userRole(actor),member=userMember(actor);
 if(role==='admin')return true;
 if(role==='traffic'||role==='trafficManager')return canHandleTraffic(b,actor);
 if(role==='account'||role==='accountManager')return canManageBrief(b,actor);
 if(Object.values(b.assignees).includes(member)||Object.values(b.approverAssignments||{}).includes(member)||b.studioReview?.reviewer===member)return true;
 return allowed(s,actor,'overviewAct')&&(role==='studioManager'||overviewBrief(s,actor,b));
}
export function organizationMenu(org:Organization){const ids:string[]=[];for(const team of org.teams){if(team.managerId)ids.push(team.managerId);ids.push(...org.users.filter(u=>u.teamId===team.id&&u.id!==team.managerId).map(u=>u.id));}ids.push(...org.users.map(u=>u.id));return [...new Set(ids)].map(id=>org.users.find(u=>u.id===id)!).filter(u=>u?.active&&u.role!=='admin');}
export function managedStudioMembers(s:DemoState,managerId:string,includeInactive=false):Member[]{
 const org=s.organization,teams=org?.teams.filter(t=>t.kind==='studio'&&t.managerId===managerId).map(t=>t.id)||[];
 const ids=org?.users.filter(u=>u.role==='studio'&&teams.includes(u.teamId)&&(includeInactive||u.active)).map(u=>u.memberId)||[];
 return s.members.filter(m=>ids.includes(m.id)).sort((a,b)=>STUDIO_ROLES.indexOf(a.role)-STUDIO_ROLES.indexOf(b.role)||b.name.localeCompare(a.name,'he'));
}
export function organizationGroups(org:Organization){
 const active=org.users.filter(u=>u.active&&u.role!=='admin');
 return (['traffic','account','creative','studio'] as const).map(kind=>{
  const roles:OrgRole[]=kind==='traffic'?['trafficManager','traffic']:kind==='account'?['accountManager','account']:kind==='studio'?['studioManager','studio']:['creativeDirector','art','copy'];
  const users=active.filter(u=>roles.includes(u.role)),seen=new Set<string>();
  const groups:{id:string;label:string;manager?:OrgUser;users:OrgUser[]}[]=[];
  if(kind==='creative')for(const [role,label] of [['art','ארטים'],['copy','קופים'],['creativeDirector','מנהלי קריאייטיב']] as const){groups.push({id:role,label,users:users.filter(u=>u.role===role)});}
  else for(const team of org.teams.filter(t=>t.kind===kind)){
   const manager=users.find(u=>u.id===team.managerId),members=users.filter(u=>u.teamId===team.id&&u.id!==team.managerId).sort((a,b)=>kind==='studio'?STUDIO_ROLES.indexOf(a.job||'סטודיו')-STUDIO_ROLES.indexOf(b.job||'סטודיו')||b.name.localeCompare(a.name,'he'):0);
   if(manager)seen.add(manager.id);members.forEach(u=>seen.add(u.id));
   if(manager||members.length)groups.push({id:team.id,label:team.name,manager,users:members});
  }
  if(kind!=='creative'){const other=users.filter(u=>!seen.has(u.id));if(other.length)groups.push({id:kind+'-other',label:'ללא שיוך לצוות',users:other});}
  return {kind,label:kind==='traffic'?'טראפיק':kind==='account'?'תקציבאי/ת':kind==='studio'?'סטודיו':'קריאייטיב',groups};
 });
}
function auditEvent(actorId:string,entity:AuditEvent['entity'],entityId:string,label:string,action:string,changes:AuditEvent['changes']):AuditEvent{return {id:messageId(),time:new Date().toISOString(),actorId,actorName:USERS[actorId]?.full||'מנהל המערכת',entity,entityId,label,action,changes};}
function commitOrganization(s:DemoState,org:Organization,event:AuditEvent):DemoState{installOrganization(org);return collectAnalytics(s,{...s,organization:org,audit:[...(s.audit||[]),event]});}
export function organizationIssues(org:Organization){return org.clients.filter(c=>c.active).flatMap(c=>{const errors:string[]=[];if(!org.teams.some(t=>t.id===c.teamId&&t.kind==='account'))errors.push('חסר צוות לקוחות');if(!c.accountIds.some(id=>org.users.some(u=>u.id===id&&u.active&&u.role==='account'&&u.teamId===c.teamId)))errors.push('חסר תקציבאי/ת מורשה');if(!org.users.some(u=>u.id===c.trafficId&&u.active&&u.role==='traffic'))errors.push('חסרה טראפיקית');return errors.map(reason=>({clientId:c.id,name:c.name,reason}));});}
export function saveOrgClient(s:DemoState,client:OrgClient):DemoState{
 requirePermission(s,'admin','manage');const org=structuredClone(s.organization!),old=org.clients.find(c=>c.id===client.id);client={...client,name:client.name.trim(),accountIds:[...new Set(client.accountIds)]};
 if(old&&old.teamId!==client.teamId)throw new Error('להעברת תיק הלקוח והבריפים יש להשתמש בפעולה ״העברה לצוות אחר״.');
 if(!client.name)throw new Error('יש להזין שם לקוח.');if(org.clients.some(c=>c.id!==client.id&&c.name.toLocaleLowerCase()===client.name.toLocaleLowerCase()))throw new Error('כבר קיים לקוח בשם הזה.');
 if(client.accountIds.some(id=>!org.users.some(u=>u.id===id&&u.role==='account'&&u.active&&u.teamId===client.teamId)))throw new Error('יש לבחור תקציבאים פעילים מהצוות שנבחר.');
 org.clients=old?org.clients.map(c=>c.id===client.id?client:c):[...org.clients,client];if(organizationIssues(org).some(i=>i.clientId===client.id))throw new Error('להפעלת לקוח יש לבחור צוות, תקציבאי/ת וטראפיקית.');
 const open=s.briefs.filter(b=>b.client===old?.name&&!['closed','completed'].includes(b.stage));
 if(old&&open.some(b=>!client.accountIds.includes(briefAccount(b)))&&client.active)throw new Error('יש להעביר תחילה בריפים פתוחים של תקציבאים שהוסרו מהרשאות הלקוח.');
 if(old&&!client.active&&open.length)throw new Error('יש לסיים או להעביר את הבריפים הפתוחים לפני השבתת הלקוח.');
 const names=(ids:string[])=>ids.map(id=>org.users.find(u=>u.id===id)?.name||id).join(' · ');
 const changes=[{field:'שם',before:old?.name||'',after:client.name},{field:'צוות',before:org.teams.find(t=>t.id===old?.teamId)?.name||'',after:org.teams.find(t=>t.id===client.teamId)?.name||''},{field:'תקציבאים מורשים',before:names(old?.accountIds||[]),after:names(client.accountIds)},{field:'טראפיק לבריפים חדשים',before:names(old?[old.trafficId]:[]),after:names([client.trafficId])},{field:'מצב',before:old?(old.active?'פעיל':'לא פעיל'):'',after:client.active?'פעיל':'לא פעיל'}].filter(x=>x.before!==x.after);
 const next={...s,briefs:s.briefs.map(b=>old&&b.client===old.name?{...b,client:client.name}:b)};
 return commitOrganization(next,org,auditEvent('admin','client',client.id,client.name,old?'עדכון לקוח':'יצירת לקוח',changes));
}

export interface ClientTransfer {teamId:string;accountId:string;accountIds:string[];}
export function transferClientTeam(s:DemoState,clientId:string,transfer:ClientTransfer,actor='admin'):DemoState{
 requirePermission(s,actor,'manage');
 const org=structuredClone(s.organization!),client=org.clients.find(c=>c.id===clientId),team=org.teams.find(t=>t.id===transfer.teamId&&t.kind==='account');
 if(!client)throw new Error('הלקוח לא נמצא.');
 if(!team||!org.users.some(u=>u.id===team.managerId&&u.role==='accountManager'&&u.active))throw new Error('יש לבחור צוות תקציבאות עם מנהלת פעילה.');
 if(team.id===client.teamId)throw new Error('הלקוח כבר משויך לצוות הזה.');
 const accountIds=[...new Set(transfer.accountIds)],people=org.users.filter(u=>u.active&&u.role==='account'&&u.teamId===team.id),owner=people.find(u=>u.id===transfer.accountId);
 if(!owner||!accountIds.includes(owner.id)||accountIds.some(id=>!people.some(u=>u.id===id)))throw new Error('יש לבחור תקציבאי/ת אחראי ותקציבאים מורשים מתוך צוות היעד.');
 const fromTeam=org.teams.find(t=>t.id===client.teamId),related=s.briefs.filter(b=>b.client===client.name),time=new Date().toISOString();
 // Freeze historical demo analytics before changing organizational ownership.
 const before=preserveDemoScenario(s),outgoing=new Set([...client.accountIds,...related.map(briefAccount)]);
 const targetFor=(id:string)=>outgoing.has(id)?owner.id:id===fromTeam?.managerId?team.managerId:id;
 const forward=(m:Message):Message=>{
  if(isSystemMessage(m)||m.resolved)return m;
  const replyRecipient=targetFor(m.replyRecipient||m.author);
  if(replyRecipient!==(m.replyRecipient||m.author))m={...m,replyRecipient};
  if(m.recipient==='everyone'){
   const moved=(m.recipients||[]).filter(id=>!messageResolvedFor(m,id)&&targetFor(id)!==id);
   if(!moved.length)return m;
   const recipients=[...new Set((m.recipients||[]).map(id=>moved.includes(id)?targetFor(id):id))],resolutions={...m.resolutions};
   for(const id of moved){delete resolutions[id];delete resolutions[targetFor(id)];}
   return {...m,originalRecipients:m.originalRecipients||m.recipients,recipients,resolutions,resolved:recipients.every(id=>!!resolutions[id])};
  }
  const recipient=targetFor(m.recipient);
  return recipient===m.recipient?m:{...m,originalRecipient:m.originalRecipient||m.recipient,recipient};
 };
 const description=(USERS[actor]?.full||'מנהל המערכת')+' העביר/ה את תיק הלקוח '+client.name+' מ'+(fromTeam?.name||'הצוות הקודם')+' ל'+team.name+'. האחריות על הבריף הועברה ל'+owner.name+'.';
 const briefs=before.briefs.map(b=>{
  if(b.client!==client.name)return b;
  const historical=(c:Completion)=>c.recipientName?c:{...c,recipientName:completionRecipient(b,c)};
  return {...b,accountId:owner.id,completion:b.completion?historical(b.completion):undefined,completionHistory:b.completionHistory?.map(historical),approverAssignments:['closed','completed'].includes(b.stage)?b.approverAssignments:Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([role,id])=>[role,role==='תקציבאי/ת'?targetFor(id):id])),messages:[...b.messages.map(forward),{id:messageId(),author:actor,recipient:'all',system:true,round:b.round,text:description,time,resolved:true}],history:[...b.history,{time,text:description}]};
 });
 org.clients=org.clients.map(c=>c.id===client.id?{...c,teamId:team.id,accountIds}:c);
 const names=(ids:string[])=>ids.map(id=>org.users.find(u=>u.id===id)?.name||id).join(' · ');
 const counts=Object.entries(STAGES).map(([stage,label])=>[label,related.filter(b=>b.stage===stage).length] as const).filter(([,count])=>count).map(([label,count])=>label+': '+count).join(' · ');
 const event=auditEvent(actor,'client',client.id,client.name,'העברת תיק לקוח לצוות אחר',[{field:'צוות תקציבאות',before:fromTeam?.name||'',after:team.name},{field:'אחריות לבריפים',before:names([...new Set(related.map(briefAccount))]),after:owner.name},{field:'תקציבאים מורשים',before:names(client.accountIds),after:names(accountIds)},{field:'בריפים שהועברו',before:'',after:related.length+' בריפים'+(counts?' · '+counts:'')}]);
 return commitOrganization(collectAnalytics(before,{...before,briefs}),org,event);
}
export function saveOrgTeam(s:DemoState,team:OrgTeam):DemoState{
 requirePermission(s,'admin','manage');const org=structuredClone(s.organization!),old=org.teams.find(t=>t.id===team.id);team={...team,name:team.name.trim()};
 if(!team.name)throw new Error('יש להזין שם צוות.');const expected=team.kind==='account'?'accountManager':team.kind==='traffic'?'trafficManager':team.kind==='studio'?'studioManager':undefined;
 if(expected&&!org.users.some(u=>u.id===team.managerId&&u.active&&u.role===expected))throw new Error('יש לבחור מנהלת פעילה בתפקיד המתאים.');
 org.teams=old?org.teams.map(t=>t.id===team.id?team:t):[...org.teams,team];
 if(team.managerId)org.users=org.users.map(u=>u.id===team.managerId?{...u,teamId:team.id}:u);
 return commitOrganization(s,org,auditEvent('admin','team',team.id,team.name,old?'עדכון צוות':'יצירת צוות',[{field:'שם הצוות',before:old?.name||'',after:team.name},{field:'מנהלת',before:USERS[old?.managerId||'']?.full||'',after:USERS[team.managerId]?.full||''}].filter(c=>c.before!==c.after)));
}
export function saveOrgUser(s:DemoState,user:OrgUser,clientIds:string[],replacementId='',setDemoPassword=false):DemoState{
 requirePermission(s,'admin','manage');let org=structuredClone(s.organization!);const old=org.users.find(u=>u.id===user.id);user={...user,name:user.name.trim(),email:user.email.trim().toLowerCase(),demoPasswordSet:user.demoPasswordSet||setDemoPassword};
 if(!user.name||!/^\S+@\S+\.\S+$/.test(user.email))throw new Error('יש להזין שם וכתובת מייל תקינה.');
 if(org.users.some(u=>u.id!==user.id&&u.email===user.email))throw new Error('כתובת המייל כבר משויכת למשתמש אחר.');
 if(user.id==='admin'&&(!user.active||user.role!=='admin'||user.overrides.manage===false))throw new Error('יש להשאיר את אדמין הדמו פעיל.');
 const team=org.teams.find(t=>t.id===user.teamId);
 const expected=user.role==='account'?'account':user.role==='traffic'?'traffic':['studio','studioManager'].includes(user.role)?'studio':['art','copy','creativeDirector'].includes(user.role)?'creative':null;
 if(expected&&user.teamId&&(!team||team.kind!==expected))throw new Error('יש לבחור צוות מתאים לתפקיד.');
 if(user.role==='account'&&clientIds.some(id=>!org.clients.some(c=>c.id===id&&c.teamId===user.teamId)))throw new Error('אפשר לשייך לקוחות מתוך הצוות שנבחר בלבד.');
 if(old&&old.role!==user.role&&(s.briefs.some(b=>!['closed','completed'].includes(b.stage)&&(briefAccount(b)===old.id||briefTraffic(b)===old.id||Object.values(b.assignees).includes(old.memberId||'')))||org.teams.some(t=>t.managerId===old.id)))throw new Error('יש להעביר אחריות ועבודה פתוחה לפני שינוי התפקיד.');
 if(old?.teamId!==user.teamId&&old?.role==='account'&&s.briefs.some(b=>briefAccount(b)===old.id&&!['closed','completed'].includes(b.stage)))throw new Error('יש להעביר בריפים פתוחים לפני מעבר לצוות אחר.');
 let next=s;
 if(old?.active&&!user.active){
  s=preserveDemoScenario(s);next=s;
  user={...user,archive:{at:new Date().toISOString(),replacementId:replacementId||undefined,teamName:org.teams.find(t=>t.id===old.teamId)?.name||'',briefIds:s.briefs.filter(b=>briefAccount(b)===old.id||briefTraffic(b)===old.id||Object.values(b.assignees).includes(old.memberId||'')||Object.values(b.approverAssignments||{}).includes(old.memberId||old.id)||!!old.memberId&&b.studioReview?.reviewer===old.memberId).map(b=>b.id)}};
  const hasWork=s.briefs.some(b=>b.stage!=='closed'&&(b.stage!=='completed'||old.role==='account')&&(briefAccount(b)===old.id||briefTraffic(b)===old.id||Object.values(b.assignees).includes(old.memberId||'')||Object.values(b.approverAssignments||{}).includes(old.memberId||old.id)||!!old.memberId&&b.studioReview?.reviewer===old.memberId));
  const hasResponsibility=org.clients.some(c=>c.active&&(c.trafficId===old.id||c.accountIds.includes(old.id)))||org.teams.some(t=>t.managerId===old.id);
  if(hasWork||hasResponsibility){const replacement=org.users.find(u=>u.id===replacementId&&u.id!==old.id&&u.active&&u.role===old.role&&(!old.job||u.job===old.job)&&(!(old.role==='account')||u.teamId===old.teamId));if(!replacement)throw new Error('יש לבחור מחליפה מתאימה להעברת העבודה והאחריות.');
   org.clients=org.clients.map(c=>({...c,trafficId:c.trafficId===old.id?replacement.id:c.trafficId,accountIds:[...new Set(c.accountIds.map(id=>id===old.id?replacement.id:id))]}));
   org.teams=org.teams.map(t=>t.managerId===old.id?{...t,managerId:replacement.id}:t);
   const reroute=old.memberId||old.id,target=replacement.memberId||replacement.id;
   next={...s,briefs:s.briefs.map(b=>{if(b.stage==='closed'||b.stage==='completed'&&old.role!=='account')return b;let changed=b;if(briefTraffic(b)===old.id)changed={...routeTraffic(changed,replacement.id),trafficOverride:true};if(briefAccount(b)===old.id)changed={...changed,accountId:replacement.id,completion:b.completion?{...b.completion,recipientName:completionRecipient(b,b.completion)}:undefined,completionHistory:b.completionHistory?.map(c=>({...c,recipientName:completionRecipient(b,c)}))};if(Object.values(b.assignees).includes(reroute))changed={...changed,assignees:Object.fromEntries(Object.entries(b.assignees).map(([r,id])=>[r,id===reroute?target:id])),roleWork:Object.fromEntries(b.roles.map(r=>[r,b.assignees[r]===reroute?'waiting':roleStatus(b,r)])),work:'waiting'};if(Object.values(b.approverAssignments||{}).includes(reroute))changed={...changed,approverAssignments:Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([r,id])=>[r,id===reroute?target:id]))};if(b.studioReview?.reviewer===reroute)changed={...changed,studioReview:{...b.studioReview,reviewer:target}};if(changed===b)return b;return {...changed,messages:changed.messages.map(m=>!m.resolved&&[old.id,reroute].includes(m.recipient)?{...m,recipient:replacement.id}:m),history:[...b.history,log('מנהל המערכת העביר את האחריות מ'+old.name+' ל'+replacement.name+' בעקבות השבתת משתמש')]};})};
  }
 }
 if(user.role==='account'&&user.active){
  if(old&&next.briefs.some(b=>briefAccount(b)===user.id&&!['closed','completed'].includes(b.stage)&&!org.clients.some(c=>c.name===b.client&&clientIds.includes(c.id))))throw new Error('יש להעביר בריפים פתוחים לפני הסרת הרשאה ללקוח שלהם.');
  org.clients=org.clients.map(c=>({...c,accountIds:[...c.accountIds.filter(id=>id!==user.id),...(clientIds.includes(c.id)?[user.id]:[])]}));
 }
 if(!['art','copy','studio','studioManager','creativeDirector'].includes(user.role)&&user.memberId){const oldMember=user.memberId;user={...user,memberId:undefined,job:undefined};next={...next,members:next.members.map(m=>m.id===oldMember?{...m,active:false,reason:'התפקיד השתנה'}:m)};}
 if(['art','copy','studio','studioManager','creativeDirector'].includes(user.role)){user.memberId=user.memberId||'person-'+user.id;user.job=user.role==='art'?'ארט':user.role==='copy'?'קופירייטרים':user.role==='studioManager'?'מנהלת הסטודיו':user.role==='creativeDirector'?'מנהל קריאייטיב':user.job||'סטודיו';const existing=next.members.find(m=>m.id===user.memberId);const m:Member={id:user.memberId,name:user.name,role:user.job,active:user.active&&(old?.active===false?true:existing?.active??true),reason:user.active?(old?.active===false?'':existing?.reason||''):'המשתמש אינו פעיל',notes:existing?.notes||'',absences:existing?.absences||[]};next={...next,members:existing?next.members.map(x=>x.id===m.id?m:x):[...next.members,m]};}
 org.users=old?org.users.map(u=>u.id===user.id?user:u):[...org.users,seedProfilePhoto(user)];
 const remaining=organizationIssues(org);if(remaining.length)throw new Error(remaining[0].name+': '+remaining[0].reason);
 const fields:AuditEvent['changes']=[{field:'שם',before:old?.name||'',after:user.name},{field:'מייל',before:old?.email||'',after:user.email},{field:'תפקיד',before:old?ORG_ROLES[old.role]:'',after:ORG_ROLES[user.role]},{field:'צוות',before:s.organization!.teams.find(t=>t.id===old?.teamId)?.name||'',after:org.teams.find(t=>t.id===user.teamId)?.name||''},{field:'מצב',before:old?(old.active?'פעיל':'לא פעיל'):'',after:user.active?'פעיל':'לא פעיל'},{field:'הרשאות בפועל',before:old?effectivePermissions(s.organization!,old).map(p=>PERMISSIONS[p]).join(' · '):'',after:effectivePermissions(org,user).map(p=>PERMISSIONS[p]).join(' · ')},{field:'לקוחות מורשים',before:s.organization!.clients.filter(c=>c.accountIds.includes(user.id)).map(c=>c.name).join(' · '),after:org.clients.filter(c=>c.accountIds.includes(user.id)).map(c=>c.name).join(' · ')}];
 if(setDemoPassword)fields.push({field:'סיסמת דמו',before:old?.demoPasswordSet?'הוגדרה':'לא הוגדרה',after:'עודכנה'});if(replacementId&&!user.active)fields.push({field:'העברת אחריות',before:old?.name||'',after:org.users.find(u=>u.id===replacementId)?.name||''});
 return commitOrganization(collectAnalytics(s,next),org,auditEvent('admin','user',user.id,user.name,old?'עדכון משתמש':'יצירת משתמש',fields.filter(c=>c.before!==c.after)));
}
export function savePersonalStats(s:DemoState,role:OrgRole,setting:{off?:boolean;hidden?:string[]}):DemoState{
 requirePermission(s,'admin','manage');const org=structuredClone(s.organization!),before=org.personalStats?.[role]||{};org.personalStats={...(org.personalStats||{}),[role]:{off:!!setting.off,hidden:[...new Set(setting.hidden||[])]}};
 const describe=(v:{off?:boolean;hidden?:string[]})=>v.off?'מוסתרת':'מוצגת'+(v.hidden?.length?' · '+v.hidden.length+' פריטים מוסתרים':' · כל הנתונים');
 return commitOrganization(s,org,auditEvent('admin','role',role,ORG_ROLES[role],'עדכון סטטיסטיקה אישית',[{field:'סטטיסטיקה אישית בדשבורד',before:describe(before),after:describe(setting)}].filter(c=>c.before!==c.after)));
}
export function saveRolePermissions(s:DemoState,role:OrgRole,permissions:Permission[]):DemoState{
 requirePermission(s,'admin','manage');if(role==='admin'&&!permissions.includes('manage'))throw new Error('יש להשאיר הרשאת ניהול לאדמין.');
 const permitted=[...DEFAULT_PERMISSIONS[role],'overview','overviewAct'];if(permissions.some(p=>!permitted.includes(p)))throw new Error('הפעולה אינה זמינה לתפקיד זה.');
 const org=structuredClone(s.organization!),before=org.rolePermissions[role];org.rolePermissions[role]=permissions;
 return commitOrganization(s,org,auditEvent('admin','role',role,ORG_ROLES[role],'עדכון תבנית הרשאות',[{field:'פעולות מותרות',before:before.map(p=>PERMISSIONS[p]).join(' · '),after:permissions.map(p=>PERMISSIONS[p]).join(' · ')}]));
}
export function auditBriefChanges(before:DemoState,after:DemoState,actor:string):DemoState{
 if(before===after)return after;
 after=reconcileWorkflowNotifications(before,after,actor);
 const fields:Record<string,string>={client:'לקוח',title:'שם הבריף',deadline:'מועד הגשה',stage:'סטטוס',priority:'עדיפות',priorityDate:'יום עבודה',frozen:'הקפאה',freezeReason:'סיבת הקפאה',accountId:'תקציבאי/ת',trafficId:'טראפיקית',round:'סבב',department:'סוג בריף',background:'רקע',task:'משימה',deliverables:'תוצרים',materials:'חומרים',workflowValues:'שדות בטפסי התהליך',assignees:'צוות',approverAssignments:'מאשרים',roleWork:'מצב העבודה',feedback:'השלמות',revision:'עדכון בריף',completion:'סיכום סבב',memberSummaries:'סיכומי צוות',messages:'הודעות'};
 const person=(id:string)=>USERS[id]?.full||after.members.find(m=>m.id===id)?.name||id;
 const display=(key:string,v:unknown):string=>{if(v===undefined||v===null)return '';if(key==='customValues')return customFieldText(v as Record<string,string>);if(key==='workflowValues')return Object.entries(v as Record<string,Record<string,string>>).flatMap(([form,values])=>Object.entries(values).map(([id,value])=>`${form} · ${after.organization?.briefFields?.find(f=>f.id===id)?.label||id}: ${value}`)).join('\n');if(key==='stage')return STAGES[v as Stage]||String(v);if(key==='department')return DEPTS[v as Department]||String(v);if(['accountId','trafficId'].includes(key))return person(String(v));if(typeof v==='boolean')return v?'כן':'לא';if(key==='assignees'||key==='approverAssignments')return Object.entries(v as Record<string,string>).map(([r,id])=>r+': '+person(id)).join('\n');if(key==='roleWork')return Object.entries(v as Record<string,WorkStatus>).map(([r,status])=>r+': '+WORK[status]).join('\n');if(key==='messages')return (v as Message[]).map(m=>person(m.author)+' → '+(m.recipient==='all'?'צ׳אט הבריף':person(m.recipient))+': '+m.text+(m.resolved?' [טופל]':'')).join('\n');if(key==='memberSummaries')return (v as MemberCompletion[]).map(c=>c.role+' · '+c.name+'\n'+c.performed+'\nנמסר: '+c.sent+(c.links?'\n'+c.links:'')).join('\n\n');if(key==='completion')return completionText(v as Completion);if(key==='revision'){const r=v as BriefRevision;return (r.status==='pending'?'ממתין לאישור':r.status==='returned'?'הוחזר להשלמות':'טיוטה')+'\n'+Object.entries(r.content).map(([k,value])=>(CONTENT_LABELS[k as keyof BriefContent]||k)+': '+(Array.isArray(value)?value.join(' · '):typeof value==='object'?Object.entries(value||{}).map(([r,t])=>r+': '+t).join(' · '):String(value||''))).join('\n')+(r.feedback?'\nהערות: '+r.feedback:'');}return String(v);};
 const events=after.briefs.flatMap(b=>{const old=before.briefs.find(x=>x.id===b.id);if(old===b)return [];const changes=Object.entries(fields).flatMap(([key,label])=>{const a=display(key,old?.[key as keyof Brief]),c=display(key,b[key as keyof Brief]);return a===c?[]:[{field:label,before:a,after:c}];});return changes.length?[auditEvent(actor,'brief',String(b.id),b.client+' · '+b.title,old?'עדכון בריף':'יצירת בריף',changes)]:[];});
 return collectAnalytics(before,events.length?{...after,audit:[...(after.audit||[]),...events]}:after);
}
export function conciseSummaryText(value:string,b?:Brief):string{
 const context=b?b.client+' · '+b.title+' · סבב ':'';
 return [...new Set(value.split('\n').map(x=>x.trim()).filter(x=>x&&x!=='סיכום פיקטיבי לצורך ההדגמה.'&&!(context&&x.startsWith(context))&&!(b&&x.startsWith('בהתאם למשימה: ')&&(x.slice(14).trim()===(b.roleTasks['ארט']||'').trim()||Object.values(b.roleTasks).some(t=>x==='בהתאם למשימה: '+t)||x==='בהתאם למשימה: '+b.task))))].join('\n');
}

function syncOrgMembers(s:DemoState):DemoState{return {...s,members:s.members.map(m=>{const u=s.organization?.users.find(u=>u.memberId===m.id);return u?{...m,name:u.name,role:u.job||m.role,active:u.active&&m.active}:m;})};}

function upgradeOrganization(org:Organization):Organization{if(!org.clientSplitVersion){org={...org,clientSplitVersion:1,clients:org.clients.map(c=>CLIENT_OWNER[c.name]?{...c,accountIds:[CLIENT_OWNER[c.name]]}:c)};}if(!org.dashboardAppearanceVersion){org={...org,dashboardAppearanceVersion:1,users:org.users.map(u=>({...u,appearance:defaultUserAppearance(u.id,u.role)}))};}if((org.dashboardAppearanceVersion||0)<2){org={...org,dashboardAppearanceVersion:2,users:org.users.map(u=>({...u,appearance:reviewedDashboardAppearance(u.appearance||defaultUserAppearance(u.id,u.role))}))};}if((org.dashboardAppearanceVersion||0)<3){org={...org,dashboardAppearanceVersion:3,users:org.users.map(u=>{const appearance=configuredUserAppearance(u.id);return appearance?{...u,appearance}:u;})};}if((org.dashboardAppearanceVersion||0)<4){org={...org,dashboardAppearanceVersion:4,users:org.users.map(u=>u.id==='trafficManager'?{...u,appearance:{...(u.appearance||defaultUserAppearance(u.id,u.role)),whiteControls:true}}:u)};}if((org.dashboardAppearanceVersion||0)<5){org={...org,dashboardAppearanceVersion:5,users:org.users.map(u=>({...u,appearance:PASTEL_APPEARANCE}))};}if(!org.overviewPermissionsVersion){org={...org,overviewPermissionsVersion:1,rolePermissions:{...org.rolePermissions}};for(const role of ['traffic','trafficManager','accountManager','studioManager'] as OrgRole[])org.rolePermissions[role]=[...new Set<Permission>([...(org.rolePermissions[role]||DEFAULT_PERMISSIONS[role]),'overview'])];}if((org.overviewPermissionsVersion||0)<2){org={...org,overviewPermissionsVersion:2,rolePermissions:{...org.rolePermissions}};for(const role of ['trafficManager','accountManager','studioManager'] as OrgRole[])org.rolePermissions[role]=[...new Set<Permission>([...(org.rolePermissions[role]||DEFAULT_PERMISSIONS[role]),'overviewAct'])];}const additions=createOrganization(STATISTICS_DEMO_MEMBERS).users.filter(u=>STATISTICS_DEMO_MEMBERS.some(m=>m.id===u.memberId)&&!org.users.some(x=>x.id===u.id||x.memberId===u.memberId));org={...org,users:[...org.users,...additions]};return {...org,rolePermissions:{...structuredClone(DEFAULT_PERMISSIONS),...org.rolePermissions},users:org.users.map(seedProfilePhoto).map(u=>u.appearance?u:{...u,appearance:defaultUserAppearance(u.id,u.role)}).map(u=>u.role==='studio'&&u.job==='מנהל קריאייטיב'?{...u,role:'creativeDirector'}:u)};}


// One additive demo brief shows a studio team across all four disciplines.
function ensurePendingRevisionExample(s:DemoState):DemoState{
 const demoKey='active-brief-revision-pending';
 if(s.briefs.some(b=>b.demoKey===demoKey))return s;
 const id=Math.max(s.nextId,...s.briefs.map(b=>b.id+1));
 const approvedAt=new Date(Date.now()-4*3600000).toISOString();
 const startedAt=new Date(Date.now()-3*3600000).toISOString();
 const base:Brief={...newBrief(id),demoKey,briefNumber:String(id),client:'לומינה',accountId:'account',trafficId:'traffic',title:'השקת תאורה לסלון',department:'creative',roles:['ארט','קופירייטרים'],assignees:{'ארט':'yaniv','קופירייטרים':'daniel'},roleWork:{'ארט':'working','קופירייטרים':'working'},stage:'active',work:'working',deadline:dateAt(1,'16:00'),priority:3.5,priorityDate:dateAt(0).slice(0,10),background:'קמפיין דיגיטל להשקת סדרת גופי תאורה לסלון, לקהל שמחדש את הבית לקראת הסתיו.',task:'לפתח מודעה שמציגה את מגוון גופי התאורה ומובילה לקטלוג המלא.',deliverables:'מודעה דיגיטלית אחת וסטורי בגודל 1080×1920.',roleTasks:{'ארט':'לעצב מודעת השקה וסטורי על בסיס צילומי המוצרים המאושרים.','קופירייטרים':'להציע כותרת השקה וטקסט קצר שמוביל לקטלוג.'},roundApprovals:[{round:1,approvedAt,actor:'traffic'}],history:[{time:approvedAt,text:'מאיה רוזן אישרה את הבריף ושיבצה את הצוותים.'},{time:startedAt,text:'יניב ודניאל התחילו עבודה על הכיוון שאושר.'}],messages:[{id:demoKey+'-start',author:'traffic',recipient:'all',system:true,text:'הבריף אושר והצוות התחיל לעבוד לפי ההנחיות המקוריות.',time:approvedAt,resolved:true}]};
 const draft={...base,task:'הלקוח ביקש למקד את המודעה בגוף התאורה החדש ״אור״, להחליף את המסר ל״האור שמשנה את הסלון״ ולהוביל ישירות לעמוד המוצר במקום לקטלוג.',deliverables:'מודעה דיגיטלית, סטורי 1080×1920 ושתי גרסאות כותרת לבדיקה.',roleTasks:{'ארט':'להחליף את צילום המאסטר לתמונת גוף התאורה ״אור״ ולהתאים את המודעה והסטורי למסר החדש.','קופירייטרים':'לפתח שתי גרסאות לכותרת ״האור שמשנה את הסלון״ וקריאה לפעולה לעמוד המוצר.'}};
 return saveBriefRevision({...s,nextId:id+1,briefs:[...s.briefs,base]},draft,true,'account');
}

function ensureFourPersonStudioExample(s:DemoState):DemoState{
 const demoKey='four-person-studio';
 if(s.briefs.some(b=>b.demoKey===demoKey))return s;
 const members=[...s.members,...EXTRA_MEMBERS.filter(m=>!s.members.some(existing=>existing.id===m.id))];
 const people=STUDIO_ROLES.map(role=>members.find(m=>m.role===role&&m.active));
 if(people.some(person=>!person))return s;
 const id=Math.max(s.nextId,...s.briefs.map(b=>b.id+1)),startedAt=new Date(Date.now()-45*60000).toISOString();
 const roleTasks:Record<string,string>={
  'סטודיו':'התאמת שפת הקמפיין לבאנרים ולמודעות בשלושה פורמטים.',
  'טיפול תמונה':'ריטוש ארבע תמונות מוצר והתאמת תאורה ורקע.',
  'מושיין':'הנפשת סרטון השקה באורך 10 שניות והתאמה לסטורי.',
  'דיגיטל · AI':'יצירת רקעים משלימים והתאמת החומרים לעמוד הנחיתה.'
 };
 const b:Brief={...newBrief(id),demoKey,briefNumber:String(id),client:'לומינה',accountId:'account',trafficId:clientTraffic('לומינה'),title:'השקת קולקציית הסתיו בדיגיטל',department:'studio',roles:[...STUDIO_ROLES],stage:'active',work:'working',deadline:dateAt(0,'18:00'),priority:s.briefs.length,
 background:'השקת קולקציית התאורה החדשה באתר וברשתות החברתיות.',
 task:'להכין את חבילת ההשקה לדיגיטל: התאמות עיצוב, ריטוש תמונות המוצרים, סרטון מונפש ורקעים לעמוד הנחיתה. יש לשמור על שפה אחידה בין כל התוצרים.',
 deliverables:'באנרים בשלושה גדלים, ארבע תמונות מוצר, סרטון 10 שניות ורקעים לעמוד נחיתה.',roleTasks,
 assignees:Object.fromEntries(STUDIO_ROLES.map((role,i)=>[role,people[i]!.id])),
 roleWork:Object.fromEntries(STUDIO_ROLES.map(role=>[role,role==='דיגיטל · AI'?'waiting':'working'])) as Record<string,WorkStatus>,
 roundApprovals:[{round:1,approvedAt:startedAt,actor:clientTraffic('לומינה')}],
 messages:people.flatMap((person,i)=>STUDIO_ROLES[i]==='דיגיטל · AI'?[]:[{id:`four-studio-start-${id}-${person!.id}`,author:memberUser(person!.id),recipient:'all',text:person!.name+' התחיל/ה עבודה.',time:startedAt,resolved:true,system:true,kind:'member-status' as const,memberId:person!.id,memberName:person!.name,memberRole:STUDIO_ROLES[i],round:1,workStatus:'working' as const}]),
 history:[{time:startedAt,text:'הבריף אושר ושובץ על ידי '+USERS[clientTraffic('לומינה')].full}]
 };
 return {...s,nextId:id+1,briefs:[...s.briefs,b]};
}

// Demo only (approved by Yosi): show a creative director performing, and roles that get a brief for information. Added once.
function ensureInformedExamples(s:DemoState):DemoState{
 if(s.briefs.some(b=>b.demoKey==='cd-performs'||b.demoKey==='studio-informed'))return s;
 const has=(id:string,role:string)=>s.members.some(m=>m.id===id&&m.role===role&&m.active);
 if(!has('yaniv','ארט')||!has('daniel','קופירייטרים')||!has('creative-director-3','מנהל קריאייטיב')||!has('studio-manager-demo','מנהלת הסטודיו')||!has('itai','סטודיו'))return s;
 let id=Math.max(s.nextId,...s.briefs.map(b=>b.id+1));const at=(min:number)=>new Date(Date.now()-min*60000).toISOString();
 const active=(b:Brief,traffic:UserId,startedAt:string,people:[string,string,string][]):Brief=>({...b,briefNumber:String(b.id),accountId:'account',trafficId:traffic,stage:'active',priority:s.briefs.length+b.id,
  roundApprovals:[{round:1,approvedAt:startedAt,actor:traffic}],
  messages:people.map(([memberId,name,role])=>({id:`informed-demo-start-${b.id}-${memberId}`,author:memberUser(memberId),recipient:'all',text:name+' התחיל/ה עבודה.',time:startedAt,resolved:true,system:true,kind:'member-status' as const,memberId,memberName:name,memberRole:role,round:1,workStatus:'working' as const})),
  history:[{time:startedAt,text:'הבריף אושר ושובץ על ידי '+USERS[traffic].full}]});
 const t1=clientTraffic('נובה מרקט'),t2=clientTraffic('לומינה');
 const cd=normalizeRoles(active({...newBrief(id++),demoKey:'cd-performs',client:'נובה מרקט',title:'קונספט לקמפיין 10 שנים',department:'creative',roles:['ארט','מנהל קריאייטיב'],
  background:'נובה מרקט חוגגת 10 שנים. הלקוח מבקש קונספט חגיגי שיוביל את כל מהלכי השנה.',
  task:'לפתח שני כיווני קונספט לקמפיין העשור, עם ויזואל מוביל וכותרת לכל כיוון.',
  deliverables:'שני כיווני קונספט, ויזואל מוביל לכל כיוון ומצגת קצרה להצגה ללקוח.',
  roleTasks:{'ארט':'פיתוח הוויזואל המוביל לשני הכיוונים.','מנהל קריאייטיב':'הובלת הקונספט וכתיבת הכותרות לשני הכיוונים.'},
  assignees:{'ארט':'yaniv','מנהל קריאייטיב':'creative-director-3'},roleWork:{'ארט':'working','מנהל קריאייטיב':'working'},work:'working',deadline:dateAt(1,'17:00'),
  approvers:['תקציבאי/ת'],approverAssignments:{'תקציבאי/ת':'account'},informed:['קופירייטרים'],informedAssignments:{'קופירייטרים':'daniel'}},t1,at(50),[['yaniv','יניב אשואל','ארט'],['creative-director-3','עידו ברק','מנהל קריאייטיב']]));
 const st=normalizeRoles(active({...newBrief(id++),demoKey:'studio-informed',client:'לומינה',title:'התאמות מודעות לעיתונות',department:'studio',roles:['סטודיו'],
  background:'הקונספט של קולקציית התאורה אושר, ועכשיו מתאימים אותו לעיתונות המודפסת.',
  task:'להתאים את המודעה המאושרת לשלושה גדלים של עיתונות ולהכין קבצים לדפוס.',
  deliverables:'שלוש מודעות מוכנות לדפוס, בגדלים שנקבעו מול המדיה.',
  roleTasks:{'סטודיו':'התאמת המודעה לשלושת הגדלים והכנת קבצי דפוס.'},
  assignees:{'סטודיו':'itai'},roleWork:{'סטודיו':'working'},work:'working',deadline:dateAt(1,'14:00'),
  approvers:['ארט'],approverAssignments:{'ארט':'yaniv'},informed:['מנהל קריאייטיב','מנהלת הסטודיו'],informedAssignments:{'מנהל קריאייטיב':'creative-director-3','מנהלת הסטודיו':'studio-manager-demo'}},t2,at(35),[['itai','איתי רוזן','סטודיו']]));
 let out:DemoState={...s,nextId:id,briefs:[...s.briefs,cd,st]};
 out=notifyInformed(out,cd.id,t1);out=notifyInformed(out,st.id,t2);
 return out;
}

// Demo only (approved by Yosi): seeded timelines were stamped relative to the moment the demo was first opened, so
// approvals, starts and finishes could share one minute or fall at night. Re-time each live brief once, keeping the
// order of its events: walking back from its latest event, every gap counts office time only (Sun-Thu, 08:45-18:00),
// and events that shared a minute get believable gaps (start 10-35 min after approval, one to two and a half hours of
// work, minutes between wrap-up steps). Later activity is untouched.
const OFFICE_START=8*60+45,OFFICE_END=18*60;
function officeBack(t:number,minutes:number):number{
 const minute=60000;let d=new Date(t);
 const clamp=()=>{for(let i=0;i<10;i++){const wd=d.getDay(),m=d.getHours()*60+d.getMinutes();if(wd===5||wd===6||m<OFFICE_START){d.setDate(d.getDate()-1);d.setHours(18,0,0,0);continue;}if(m>OFFICE_END){d.setHours(18,0,0,0);}break;}};
 clamp();let left=minutes;
 for(let i=0;left>0&&i<60;i++){const m=d.getHours()*60+d.getMinutes(),room=m-OFFICE_START;if(left<=room){d=new Date(d.getTime()-left*minute);left=0;}else{left-=room;d.setDate(d.getDate()-1);d.setHours(18,0,0,0);clamp();}}
 return d.getTime();
}
function spreadSeedTimes(s:DemoState,now=Date.now()):DemoState{
 if(s.demoStoryTimes1)return s;
 const minute=60000;
 const briefs=s.briefs.map(b=>{
  if(b.demoKey?.startsWith('analytics-only')||b.splitIds?.length||b.stage==='draft')return b;
  type Item={t:number;rank:number;set:(iso:string)=>void};const items:Item[]=[];
  const x:Brief=structuredClone(b);
  // A seeded 'finished' message must not contradict a role that is still in work.
  if(x.stage==='active')x.messages=x.messages.filter(m=>!(m.id.startsWith('demo-status-')&&m.workStatus==='done'&&m.memberId&&x.roles.some(r=>x.assignees[r]===m.memberId&&x.roleWork?.[r]==='working')));
  // Seeded status lines from people who were later replaced by the demo's reassignment do not belong to the brief.
  if(['active','completed','closed'].includes(x.stage)){const ids=new Set(Object.values(x.assignees));x.messages=x.messages.filter(m=>!(m.id.startsWith('demo-status-')&&m.memberId&&!ids.has(m.memberId)));}
  // A seeded history line names the original crew; name the crew that is actually assigned.
  {const first=(id?:string)=>s.members.find(m=>m.id===id)?.name.split(' ')[0];const art=first(x.assignees['ארט']),copy=first(x.assignees['קופירייטרים']);if(art&&copy&&(art!=='יניב'||copy!=='דניאל'))x.history=x.history.map(h=>h.text.startsWith('יניב ודניאל ')?{...h,text:art+' ו'+copy+' '+h.text.slice('יניב ודניאל '.length)}:h);}
  // The seeded art question belongs to the art person actually assigned to the brief.
  const artId=x.assignees['ארט'];x.messages=x.messages.map(m=>m.id==='seed-1'&&m.author==='art'&&artId&&artId!=='yaniv'?{...m,author:memberUser(artId)}:m);
  const push=(time:string|undefined,rank:number,set:(iso:string)=>void)=>{const t=Date.parse(time||'');if(Number.isFinite(t)&&t<=now+minute)items.push({t,rank,set});};
  x.roundApprovals?.forEach(r=>push(r.approvedAt,0,v=>r.approvedAt=v));
  x.history.forEach(h=>push(h.time,/פתחה את הבריף|פתח את הבריף|שלחה|נשלח לאישור|נוצר/.test(h.text)?-1:/אושר ושובץ/.test(h.text)?0.5:1,v=>h.time=v));
  x.messages.forEach(m=>push(m.time,m.kind==='member-status'?(m.workStatus==='done'?4:2):3,v=>m.time=v));
  x.memberSummaries?.forEach(c=>push(c.savedAt,5,v=>c.savedAt=v));
  x.completionHistory?.forEach(c=>push(c.finishedAt,6,v=>c.finishedAt=v));
  if(x.completion)push(x.completion.finishedAt,6,v=>x.completion!.finishedAt=v);
  if(items.length<2)return b;
  items.sort((a,c)=>a.t-c.t||a.rank-c.rank);
  // Within events stamped the same minute, the story order decides: sent, approved, started, ..., finished, closed.
  for(let i=0;i<items.length;){let j=i+1;while(j<items.length&&items[j].t-items[j-1].t<2*minute)j++;const part=items.slice(i,j).sort((a,c)=>a.rank-c.rank);items.splice(i,j-i,...part);i=j;}
  const gap=(prev:Item,it:Item,i:number)=>{const g=(it.t-prev.t)/minute;if(prev.rank===0&&it.rank===0.5&&g<2)return 0;if(g>=2)return Math.min(g,9*60);
   return it.rank===2?(prev.rank===2?4+(i*7+b.id)%9:10+(b.id*3+i)%25):it.rank===4?(prev.rank===4?6+(i*5+b.id)%15:60+(b.id*11+i*13)%90):4+(i*3+b.id)%9;};
  const last=items.at(-1)!;let t=officeBack(Math.min(last.t,now-(5+b.id%7)*minute),0);
  const times:number[]=[];times[items.length-1]=t;
  for(let i=items.length-1;i>0;i--){t=officeBack(t,gap(items[i-1],items[i],i));times[i-1]=t;}
  items.forEach((it,i)=>it.set(new Date(times[i]).toISOString()));
  // Every brief records when the account sent it, shortly before the traffic approved it.
  {const first=x.roundApprovals?.find(r=>r.round===1)||x.roundApprovals?.[0];if(first&&!x.history.some(h=>/פתחה את הבריף|פתח את הבריף|שלחה את|נשלח לאישור/.test(h.text)))x.history=[{time:new Date(officeBack(Date.parse(first.approvedAt),12+(b.id*7)%33)).toISOString(),text:USERS[briefAccount(x)].full+' שלחה את הבריף לאישור הטראפיק'},...x.history];}
  // A follow-up round is approved only after the previous round ended and the new round was sent.
  for(const r of x.roundApprovals||[]){if(r.round<2)continue;const ap=Date.parse(r.approvedAt);
   const fix=(time:string,before:number)=>Date.parse(time)>ap-before*minute?new Date(officeBack(ap,before)).toISOString():time;
   x.history=x.history.map(h=>new RegExp('סבב '+(r.round-1)+' (הסתיים|הושלם)').test(h.text)?{...h,time:fix(h.time,150)}:new RegExp('את סבב '+r.round+' ').test(h.text+' ')?{...h,time:fix(h.time,20)}:h);
   x.completionHistory=x.completionHistory?.map(c=>c.round===r.round-1?{...c,finishedAt:fix(c.finishedAt,150)}:c);}
  x.messages.sort((a,c)=>Date.parse(a.time)-Date.parse(c.time));x.history.sort((a,c)=>Date.parse(a.time)-Date.parse(c.time));
  return x;
 });
 return {...s,briefs,demoStoryTimes1:true};
}

// Demo only (approved by Yosi): a few more open messages for each Traffic person to handle during the demo. Added once.
function ensureTrafficAttentionExtra(s:DemoState,now=Date.now()):DemoState{
 if(s.demoTrafficAttentionExtra1)return s;
 const minute=60000,lines:Record<'account'|'art'|'copy',string[]>={
  account:['הלקוח ביקש להקדים את ההצגה ליום חמישי בבוקר. אפשר לבדוק אם הצוות מספיק?','הלקוח שלח הערות נוספות למסרים. לצרף אותן לסבב הנוכחי או לפתוח סבב חדש?'],
  art:['חסרים לי קבצי הלוגו בפורמט וקטורי. אפשר לבקש אותם מהלקוח?','סיימתי את הכיוון הראשון. להמשיך לגרסת הסטורי או לחכות להערות?'],
  copy:['יש שתי גרסאות לכותרת הראשית. מי מאשר את הנוסח הסופי?','אפשר לקבל את מגבלת התווים של המודעות בדיגיטל?']};
 let briefs=s.briefs,added=0;
 for(const traffic of ['traffic','traffic2'] as UserId[]){
  const mine=briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&!b.frozen&&briefTraffic(b)===traffic&&b.assignees['ארט']&&b.assignees['קופירייטרים']&&!b.messages.some(m=>m.recipient===traffic&&!m.resolved)).sort((a,b)=>a.id-b.id);
  const picks:[Brief|undefined,'account'|'art'|'copy',number][]=[[mine[0],'account',0],[mine[1],'art',0],[mine[2],'copy',0],[mine[3],'account',1]];
  picks.forEach(([b,from,variant],i)=>{if(!b)return;
   const author=from==='account'?briefAccount(b):memberUser(from==='art'?b.assignees['ארט']:b.assignees['קופירייטרים']);
   const time=new Date(officeBack(now,12+i*23+(b.id%9))).toISOString();
   const m:Message={id:'attention-extra-'+b.id+'-'+from,author,recipient:traffic,text:lines[from][(variant+(traffic==='traffic2'?1:0))%2],time,resolved:false,round:b.round};
   briefs=briefs.map(x=>x.id===b.id?{...x,messages:[...x.messages,m].sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))}:x);added++;});
 }
 return {...s,briefs,demoTrafficAttentionExtra1:true};
}

// Demo only: one reply thread per traffic manager — the traffic asked the art a question and the answer waits in
// "הודעות להתייחסות" with the original above it (ASSETS 18.10).
function ensureTrafficThreadExample(s:DemoState,now=Date.now()):DemoState{
 if(s.demoTrafficThread1)return s;
 let briefs=s.briefs;
 for(const traffic of ['traffic','traffic2'] as UserId[]){
  const b=briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&!b.frozen&&briefTraffic(b)===traffic&&b.assignees['ארט']).sort((a,b)=>b.id-a.id)[0];if(!b)continue;
  const art=memberUser(b.assignees['ארט']);const first=s.members.find(m=>m.id===b.assignees['ארט'])?.name.split(' ')[0]||'';
  const t0=new Date(officeBack(now,190)).toISOString(),t1=new Date(officeBack(now,52)).toISOString();
  const q:Message={id:'thread-q-'+b.id,author:traffic,recipient:art,text:`${first}, יש שתי חלופות קצרות לכותרת הסטורי. איזו מהן נוכל להעביר לאישור הלקוח לפני התאמת העיצוב?`,time:t0,resolved:true,round:b.round};
  const r:Message={id:'thread-r-'+b.id,author:art,recipient:traffic,text:'החלופה השנייה עובדת טוב יותר בגודל הסטורי. אפשר להעביר אותה ללקוח, ואני מתאים את העיצוב כבר היום.',time:t1,resolved:false,round:b.round,replyTo:q.id};
  briefs=briefs.map(x=>x.id===b.id?{...x,messages:[...x.messages,q,r].sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))}:x);
 }
 return {...s,briefs,demoTrafficThread1:true};
}

// Demo only (approved by Yosi): approvers stay on a few example briefs only (a creative director, the studio manager
// and an art review of studio work). Everywhere else the brief has no approvers and no approval requests. Runs once.
const APPROVER_EXAMPLES={ids:[4325,4323],keys:['studio-art-review']};
function trimDemoApprovers(s:DemoState):DemoState{
 if(s.demoApproversTrimmed1)return s;
 const keep=(b:Brief)=>APPROVER_EXAMPLES.ids.includes(b.id)||APPROVER_EXAMPLES.keys.includes(b.demoKey||'');
 const briefs=s.briefs.map(b=>{
  if(b.demoKey?.startsWith('analytics-')||keep(b)||!(b.approvers?.length||b.studioReview||b.approvals))return b;
  return {...b,approvers:[],approverAssignments:{},partApprovers:undefined,approvals:undefined,studioReview:undefined,
   messages:b.messages.map(m=>!m.resolved&&/נדרש אישורך|ממתין לאישורך/.test(m.text)?{...m,resolved:true}:m)};
 });
 return {...s,briefs,demoApproversTrimmed1:true};
}

// Demo only (approved by Yosi): each Traffic person sees one stack of work updates — the latest status of every crew
// member of one active brief, sent to her updates panel, an hour and a half back so it sits lower in the list. Added once.
function ensureTrafficStackExample(s:DemoState,now=Date.now()):DemoState{
 if(s.demoTrafficStackExample2)return s;
 let briefs=s.briefs;const dismissed={...s.dismissedAssistant};
 for(const traffic of ['traffic','traffic2'] as UserId[]){
  const b=briefs.filter(b=>b.stage==='active'&&!b.frozen&&!b.splitIds?.length&&briefTraffic(b)===traffic&&Object.keys(b.assignees).length>=2&&Object.keys(b.assignees).every(r=>b.messages.some(m=>m.kind==='member-status'&&m.memberId===b.assignees[r]&&m.round===b.round))).sort((a,c)=>Object.keys(c.assignees).length-Object.keys(a.assignees).length||a.id-c.id)[0];
  if(!b)continue;
  const latest=new Set(Object.values(b.assignees).map(id=>b.messages.filter(m=>m.kind==='member-status'&&m.memberId===id&&m.round===b.round).at(-1)!.id));
  dismissed[traffic]=(dismissed[traffic]||[]).filter(k=>!latest.has(k.replace(/^info:/,'')));
  let k=0;const order=[...latest];
  briefs=briefs.map(x=>x.id!==b.id?x:{...x,messages:x.messages.map(m=>latest.has(m.id)?{...m,infoRecipients:[...new Set([...(m.infoRecipients||[]),traffic])],time:new Date(officeBack(now,95+(order.length-1-order.indexOf(m.id))*9+(k++)*0)).toISOString()}:m).sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))});
 }
 return {...s,briefs,dismissedAssistant:dismissed,demoTrafficStackExample1:true,demoTrafficStackExample2:true};
}

// Demo only (approved by Yosi): more system updates for each Traffic person — crew started/finished notices on a few
// briefs, one brief due today whose crew has not started yet and one due today still in work. Added once.
function ensureTrafficSystemNotices(s:DemoState,now=Date.now()):DemoState{
 if(s.demoTrafficSystemNotices1)return s;
 let briefs=s.briefs;const snapshots={...s.demoScheduleSnapshot};const dismissed={...s.dismissedAssistant};
 // Due about three hours from the first opening of the demo (latest 18:00), so the start/finish checks fire right away.
 const local=new Date(now),soon=Math.min(18*60,Math.ceil((local.getHours()*60+local.getMinutes()+180)/30)*30);
 const today=dateAt(0,String(Math.floor(soon/60)).padStart(2,'0')+':'+String(soon%60).padStart(2,'0'));
 for(const traffic of ['traffic','traffic2'] as UserId[]){
  const mine=briefs.filter(b=>b.stage==='active'&&!b.frozen&&!b.splitIds?.length&&briefTraffic(b)===traffic&&!b.demoKey?.startsWith('analytics-')).sort((a,c)=>a.id-c.id);
  const sent=new Set(briefs.flatMap(b=>b.messages.filter(m=>m.kind==='member-status'&&m.infoRecipients?.includes(traffic)).map(()=>b.id)));
  // started / finished notices: the latest status of one crew member on four more briefs
  const withStatus=mine.filter(b=>!sent.has(b.id)&&b.messages.some(m=>m.kind==='member-status'&&m.round===b.round)).slice(0,4);
  withStatus.forEach((b,i)=>{const last=b.messages.filter(m=>m.kind==='member-status'&&m.round===b.round).at(-1)!;
   dismissed[traffic]=(dismissed[traffic]||[]).filter(k=>k!=='info:'+last.id);
   briefs=briefs.map(x=>x.id!==b.id?x:{...x,messages:x.messages.map(m=>m.id===last.id?{...m,infoRecipients:[...new Set([...(m.infoRecipients||[]),traffic])],time:new Date(officeBack(now,25+i*17)).toISOString()}:m).sort((a,c)=>Date.parse(a.time)-Date.parse(c.time))});});
  // due today: one not started, one still in work
  const free=mine.filter(b=>!b.demoKey?.startsWith('noa-expanded-'));
  const waiting=free.find(b=>b.work==='waiting'&&Object.keys(b.assignees).length&&Object.values(b.roleWork||{}).every(v=>v==='waiting'));
  const working=free.find(b=>b!==waiting&&b.work==='working'&&Object.values(b.roleWork||{}).some(v=>v==='working')&&!Object.values(b.roleWork||{}).includes('done'));
  for(const b of [waiting,working]){if(!b)continue;const priorityDate=today.slice(0,10);
   snapshots[String(b.id)]={...snapshots[String(b.id)],deadline:today,priorityDate,revisionDeadline:b.revision?.content.deadline,manualPriority:false};
   briefs=briefs.map(x=>x.id===b.id?{...x,deadline:today,priorityDate,memberPlanDates:undefined}:x);}
 }
 return {...s,briefs,demoScheduleSnapshot:snapshots,dismissedAssistant:dismissed,demoTrafficSystemNotices1:true};
}

export function saveBriefDepartment(s:DemoState,value:BriefDepartment):DemoState{
 requirePermission(s,'admin','manage');const org=structuredClone(s.organization!),old=org.briefDepartments?.find(d=>d.id===value.id);
 const d={...value,name:value.name.trim(),memberIds:[...new Set(value.memberIds)],managerId:value.managerId||''};
 if(!d.name)throw new Error('יש להזין שם מחלקה.');
 if(Object.entries(DEPTS).some(([id,name])=>id!==d.id&&name===d.name))throw new Error('כבר קיים סוג בריף בשם הזה.');
 if(!d.id.startsWith('dept-'))throw new Error('מזהה מחלקה לא תקין.');
 if(d.enabled&&!d.memberIds.length)throw new Error('יש לבחור לפחות איש צוות אחד למחלקה.');
 if(d.memberIds.some(id=>!s.members.some(m=>m.id===id)))throw new Error('איש הצוות אינו קיים.');
 if(d.managerId&&!org.users.some(u=>u.id===d.managerId&&u.active&&['accountManager','trafficManager','studioManager','creativeDirector'].includes(u.role)))throw new Error('יש לבחור מנהל מחלקה פעיל.');
 const open=s.briefs.filter(b=>b.department===d.id&&!['closed','completed'].includes(b.stage));
 if(open.some(b=>Object.values(b.assignees).some(id=>!d.memberIds.includes(id))))throw new Error('לא ניתן להסיר איש צוות שמשובץ לבריף פתוח במחלקה. יש לשנות את השיבוץ קודם.');
 org.briefDepartments=old?(org.briefDepartments||[]).map(x=>x.id===d.id?d:x):[...(org.briefDepartments||[]),d];
 return commitOrganization(s,org,auditEvent('admin','form',d.id,d.name,old?'עדכון מחלקה וסוג בריף':'יצירת מחלקה וסוג בריף',[{field:'אנשי צוות',before:old?.memberIds.map(id=>s.members.find(m=>m.id===id)?.name).join(' · ')||'',after:d.memberIds.map(id=>s.members.find(m=>m.id===id)?.name).join(' · ')},{field:'מנהל מחלקה',before:org.users.find(u=>u.id===old?.managerId)?.name||'',after:org.users.find(u=>u.id===d.managerId)?.name||''}]));
}
export function saveBriefFields(s:DemoState,fields:BriefField[]):DemoState{
 requirePermission(s,'admin','manage');const org=structuredClone(s.organization!);
 if(new Set(fields.map(f=>f.id)).size!==fields.length)throw new Error('שדות כפולים.');
 const cleaned=fields.map(f=>({...f,label:f.label.trim(),options:[...new Set(f.options.map(v=>v.trim()).filter(Boolean))]}));
 if(cleaned.some(f=>!f.label))throw new Error('לכל שדה נדרשת כותרת.');
 if(cleaned.some(f=>f.type==='select'&&!f.options.length))throw new Error('יש להוסיף אפשרויות לשדות בחירה.');
 org.briefFields=cleaned;
 return commitOrganization(s,org,auditEvent('admin','form','brief-fields','טופס הבריף','עדכון שדות הטופס',[{field:'שדות',before:(s.organization?.briefFields||[]).map(f=>f.label).join(' · '),after:cleaned.map(f=>f.label+(f.enabled?'':' (מוסתר)')).join(' · ')}]));
}

function seedProfilePhoto(u:OrgUser):OrgUser{
 if(Object.hasOwn(u,'photo'))return u;
 const first=DEMO_PORTRAITS[u.id];if(first!==undefined)return {...u,photo:DEMO_PORTRAIT_SRC,demoPortrait:first};
 const second=EXTRA_DEMO_PORTRAITS[u.id];
 const index=second!==undefined?second:16+[...u.id].reduce((hash,char)=>(Math.imul(hash,31)+char.charCodeAt(0))>>>0,0)%16;
 return {...u,photo:DEMO_PORTRAIT_SRC_2,demoPortrait:index-16};
}
export function saveProfilePhoto(s:DemoState,actor:string,photo:string|null,demoPortrait?:number):DemoState{
 if(!s.organization?.users.some(u=>u.id===actor&&u.active))throw new Error('המשתמש אינו פעיל.');
 if(photo&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)&&photo!==DEMO_PORTRAIT_SRC&&photo!==DEMO_PORTRAIT_SRC_2)throw new Error('תמונה לא תקינה.');
 if(photo&&photo.length>750000)throw new Error('התמונה גדולה מדי לשמירה.');
 const org={...s.organization,users:s.organization.users.map(u=>u.id===actor?{...u,photo,photoRemoved:photo===null,demoPortrait:photo===DEMO_PORTRAIT_SRC||photo===DEMO_PORTRAIT_SRC_2?demoPortrait:undefined}:u)};
 return commitOrganization(s,org,auditEvent(actor,'user',actor,USERS[actor]?.full||'','עדכון תמונת פרופיל',[]));
}

export function saveUserProfile(s:DemoState,actor:string,details:{firstName:string;lastName:string;email:string;phone:string;jobTitle:string;photo:string|null;demoPortrait?:number;appearance:DashboardAppearance;address?:'m'|'f'}):DemoState{
 const previous=s.organization?.users.find(u=>u.id===actor&&u.active);if(!previous)throw new Error('המשתמש אינו פעיל.');
 const first=details.firstName.trim(),last=details.lastName.trim(),email=details.email.trim().toLowerCase(),phone=details.phone.trim(),jobTitle=details.jobTitle.trim();
 if(!first||!last)throw new Error('יש למלא שם פרטי ושם משפחה.');
 if(!/^\S+@\S+\.\S+$/.test(email)||s.organization!.users.some(u=>u.id!==actor&&u.email===email))throw new Error('כתובת המייל אינה תקינה או כבר משויכת לעובד אחר.');
 if(phone&&!/^[+\d][\d\s().-]{5,22}$/.test(phone))throw new Error('יש להזין מספר טלפון תקין.');
 if(jobTitle.length>80)throw new Error('תיאור התפקיד ארוך מדי.');
 if(!validAppearance(details.appearance))throw new Error('רקע הדשבורד אינו תקין.');
 const updated=saveProfilePhoto(s,actor,details.photo,details.demoPortrait);
 const name=first+' '+last;
 const org={...updated.organization!,users:updated.organization!.users.map(u=>u.id===actor?{...u,name,email,phone,jobTitle,appearance:details.appearance,...(details.address?{address:details.address}:{})}:u)};
 const members=previous.memberId?updated.members.map(m=>m.id===previous.memberId?{...m,name}:m):updated.members;
 return commitOrganization({...updated,members},org,auditEvent(actor,'user',actor,name,'עדכון פרטים אישיים ומראה הדשבורד',[]));
}

export function teamAssignmentCandidates(s:DemoState,team:OrgTeam):OrgUser[]{const roles=team.kind==='account'?['account']:team.kind==='traffic'?['traffic']:team.kind==='studio'?['studio']:['art','copy','creativeDirector'];return s.organization!.users.filter(u=>u.active&&roles.includes(u.role)&&u.teamId!==team.id);}
export function assignExistingUser(s:DemoState,teamId:string,userId:string):DemoState{
 requirePermission(s,'admin','manage');const team=s.organization?.teams.find(t=>t.id===teamId),user=s.organization?.users.find(u=>u.id===userId);
 if(!team||!user||!teamAssignmentCandidates(s,team).some(u=>u.id===userId))throw new Error('יש לבחור עובד קיים ופעיל בתפקיד שמתאים לצוות.');
 const clients=s.organization!.clients.filter(c=>c.teamId===teamId&&c.accountIds.includes(userId)).map(c=>c.id);
 return saveOrgUser(s,{...user,teamId},clients);
}

function ensureReviewDemo(state:DemoState):DemoState{
 if(state.reviewDemoSeeded)return state;
 const s=structuredClone(state),date=(offset:number)=>dateAt(offset).slice(0,10);
 s.reviewDemoSeeded=true;
 const art=s.members.filter(m=>m.role==='ארט'),copy=s.members.filter(m=>m.role==='קופירייטרים');
 const setAbsence=(id:string|undefined,type:string,from:number,to?:number,current=false)=>{const m=s.members.find(m=>m.id===id);if(!m)return;m.absences=[{type,from:date(from),to:to===undefined?'':date(to),note:''}];if(current){m.active=false;m.reason=type;}else{m.active=true;m.reason='';}};
 setAbsence('roni','חופשה',-1,4,true);setAbsence('dana','יום צילום',3,3);setAbsence('shani','יום צילום',2,3);
 setAbsence(copy.find(m=>!['daniel','shani'].includes(m.id))?.id,'מחלה',-1,undefined,true);
 setAbsence('michal','מחלה',-1,undefined,true);
 setAbsence(art.find(m=>!['yaniv','dana','roni'].includes(m.id))?.id,'לא זמין',4,4);
 let a=0,c=0;
 for(const b of s.briefs){if(!['active','pending','returned','draft'].includes(b.stage)||b.splitIds?.length||b.demoKey?.startsWith('studio-portfolio-')||b.demoKey?.startsWith('creative-portfolio-')||b.demoKey?.startsWith('workload-'))continue;
  for(const [role,id] of Object.entries(b.assignees)){
   const current=s.members.find(m=>m.id===id),candidates=s.members.filter(m=>m.role===role&&m.active&&userActive(memberUser(m.id))&&(!departmentMembers(b.department)||departmentMembers(b.department)!.includes(m.id)));
   if(!candidates.length){if(current?.reason==='מחלה'){delete b.assignees[role];b.roleWork={...b.roleWork,[role]:'waiting'};}continue;}
   if(current?.reason==='מחלה')b.assignees[role]=candidates[0].id;
   else if(id==='yaniv')b.assignees[role]=candidates[a++%candidates.length].id;
   else if(id==='daniel')b.assignees[role]=candidates[c++%candidates.length].id;
  }
  if(b.stage==='active'&&!b.frozen&&!b.studioReview&&!b.demoKey?.includes('review')){
   const near=['היום','מחר','באיחור'].includes(dayGroup(b.deadline));
   const work:WorkStatus=near?(b.id%4===0?'done':'working'):(b.id%7===0?'working':'waiting');
   b.work=work;b.roleWork=Object.fromEntries(b.roles.map(r=>[r,b.assignees[r]?work:'waiting']));
   b.memberSummaries=(b.memberSummaries||[]).filter(m=>m.round!==b.round||work==='done'&&b.assignees[m.role]===m.memberId);
  }
 }
 s.memberOrders={};
 return ensureDemoSummaries(s);
}

export function overviewBrief(s:DemoState,viewer:string,b:Brief):boolean{
 if(!allowed(s,viewer,'overview'))return false;
 const u=s.organization?.users.find(u=>u.id===viewer);if(!u)return false;
 const peers=s.organization!.users.filter(p=>p.active&&p.teamId===u.teamId&&p.role===u.role&&(!u.job||p.job===u.job));
 if(u.role==='account')return peers.some(p=>p.id===briefAccount(b));
 return peers.some(p=>p.memberId&&(Object.values(b.assignees).includes(p.memberId)||Object.values(b.approverAssignments||{}).includes(p.memberId)));
}

// ===== Live demo pulse (illustration only) =====
// For the first minutes of a demo session the dashboard receives a work update every 45 seconds and a
// message every 90 seconds, so the rails look alive. Updates/messages are ordinary brief notices and chat
// messages, written on the viewer's own active briefs, from people who really work on those briefs.
export const DEMO_PULSE={updateEvery:45_000,messageEvery:90_000,duration:10*60_000};
const PULSE_MESSAGES=['היי, אפשר לקבל את הלוגו בגרסה וקטורית?','העליתי טיוטה ראשונה לתיקייה, אשמח להערות.','הלקוח ביקש להקדים את ההגשה ביום, זה אפשרי מבחינתכם?','יש עדכון לגבי התמונות מהצילום?','צריך אישור על פלטת הצבעים לפני שממשיכים.','שלחתי שני כיווני קופי, אשמח למבט שלך.','אפשר לקבל את הנוסח הסופי של הכותרת?','האם יש מגבלה על כמות הטקסט בבאנר?'];
const PULSE_UPDATES:[string,string][]=[['התחיל לעבוד על הבריף.','התחילה לעבוד על הבריף.'],['העלה קבצים חדשים לתיקיית הבריף.','העלתה קבצים חדשים לתיקיית הבריף.'],['סיים את הסבב הראשון והעביר להערות.','סיימה את הסבב הראשון והעבירה להערות.'],['חזר לעבוד על התיקונים.','חזרה לעבוד על התיקונים.'],['עדכן את התוצרים לפי ההערות.','עדכנה את התוצרים לפי ההערות.']];
// Earlier visits could repeat a pulse line on the same brief at different hours: keep only the first of each.
function dropRepeatedPulse(s:DemoState):DemoState{
 const pulse=(t:string)=>PULSE_MESSAGES.includes(t)||PULSE_UPDATES.some(([m,f])=>t.endsWith(' '+m)||t.endsWith(' '+f));
 let changed=false;const briefs=s.briefs.map(b=>{const seen=new Set<string>();const messages=b.messages.filter(m=>{const t=(m.text||'').trim();if(!pulse(t))return true;if(seen.has(t)){changed=true;return false;}seen.add(t);return true;});return messages.length===b.messages.length?b:{...b,messages};});
 return changed?{...s,briefs}:s;
}
export function demoPulse(s:DemoState,viewer:UserId,kind:'update'|'message',n:number):DemoState{
 const me=userMember(viewer);
 const mine=s.briefs.filter(b=>b.stage==='active'&&!b.splitIds?.length&&(briefAccount(b)===viewer||briefTraffic(b)===viewer||(!!me&&Object.values(b.assignees).includes(me))));
 // People on the brief other than the viewer: the team for account/traffic, the account manager for a team member.
 const people=(b:Brief)=>{const team=[...new Set(Object.values(b.assignees).filter(Boolean).map(id=>memberUser(id)))].filter(id=>id!==viewer&&USERS[id]);return team.length&&(!me||!Object.values(b.assignees).includes(me))?team:[briefAccount(b),briefTraffic(b)].filter(id=>id!==viewer&&USERS[id]);};
 const candidates=mine.filter(b=>people(b).length);if(!candidates.length)return s;
 // Never the same words twice on a brief (the demo state persists between visits): walk the combinations from
 // this pulse's slot and take the first brief + text that brief hasn't had yet; when everything was used, stay quiet.
 const said=(b:Brief,text:string)=>b.messages.some(x=>x.text.trim()===text.trim());
 const pool=kind==='message'?PULSE_MESSAGES.length:PULSE_UPDATES.length,total=candidates.length*pool;
 for(let k=0;k<total;k++){const i=n+k,brief=candidates[i%candidates.length],list=people(brief),author=list[i%list.length];
  if(kind==='message'){const text=PULSE_MESSAGES[(n+Math.floor(k/candidates.length))%pool];if(said(brief,text))continue;return appendMessage(s,brief.id,author,viewer,text);}
  const name=USERS[author].full,[m,f]=PULSE_UPDATES[(n+Math.floor(k/candidates.length))%pool],text=name+' '+(addressesAsFemale(name,author)?f:m);
  if(said(brief,text))continue;return sendInfoNotice(s,brief.id,author,[viewer],text);}
 return s;
}

// Demo only: every time the app is opened the open briefs are dealt out again over the coming work days,
// most of them landing on today and tomorrow, so each visit starts with a fresh, busy-but-real picture. Yosi, 18.10.
export function scatterDemoDeadlines(state:DemoState,rand:()=>number=Math.random):DemoState{
 const days:string[]=[];let d=nextWorkday(dateAt(0,'12:00')).slice(0,10);
 while(days.length<7){days.push(d);const n=new Date(d+'T12:00:00Z');n.setUTCDate(n.getUTCDate()+1);d=nextWorkday(n.toISOString().slice(0,10)+'T12:00').slice(0,10);}
 const weights=[30,24,13,11,9,7,6];const total=weights.reduce((a,b)=>a+b,0);
 const pick=()=>{let r=rand()*total;for(let i=0;i<weights.length;i++){r-=weights[i];if(r<0)return i;}return 0;};
 const hours=['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];
 const nowH=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',hour:'2-digit',hour12:false}).format(new Date()));
 const briefs=state.briefs.map(b=>{
  if(b.stage==='closed'||b.stage==='completed'||b.demoKey?.startsWith('analytics-'))return b;
  const i=pick(),day=days[i];
  const pool=day===dateAt().slice(0,10)?hours.filter(h=>Number(h.slice(0,2))>nowH):hours;
  const hour=(pool.length?pool:hours.slice(-1))[Math.floor(rand()*(pool.length||1))];
  const deadline=day+'T'+hour;
  return {...b,deadline,...(b.priorityDate?{priorityDate:deadline}:{})};
 });
 return {...state,briefs};
}
