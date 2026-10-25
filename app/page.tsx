'use client';
import DateField from '@/components/date-field';
import {PLAN_DAYS,dateForPlanDay,planDay,memberPlanDay,memberPlanDate,memberQueue,sharedPlanDay,sharedPlanRanks,compareSharedPlan,canPlanMember,placeMemberBrief,approveWithMemberPlans,approveWithCompletion,type PlanDay,type TeamPlacement,type MemberPlacement} from '@/lib/work-planning';
import MenuSelect from '@/components/menu-select';
import {routeParams,adminHref,readStored} from '@/lib/app-routes';
import MemberPlacementDialog from '@/components/member-placement-dialog';
import TaskWizard from '@/components/task-wizard';
import AssignWizard from '@/components/assign-wizard';
import AssignWizardV2 from '@/components/assign-wizard-v2';
import { WizardTools } from '@/components/wizard-tools';
import SingleOpenDetails from '@/components/single-open-details';
import {sendMemberSummary,decideMemberSummary,memberSummaryFor,summaryApprover,pastVerb,type MemberCompletion,summaryNeedsConfirmation,briefCompletionRequest,returnedFromCompletion,revisionNeedsApproval,overviewBrief,canActOnBrief,demoPulse,DEMO_PULSE} from '@/lib/briefly';
import {createPortal} from 'react-dom';
import { Activity,Fragment,Children,cloneElement,isValidElement,useCallback,useEffect,useLayoutEffect,useRef,useState,createContext,useContext, type ReactNode, type MouseEvent, type FormEvent, type CSSProperties, type ComponentProps, type ReactElement } from 'react';
import {Trash2,UserPlus,CircleCheck,Archive,ChevronDown,ChevronUp,Eye,GripVertical,ArrowUp,ArrowDown,Plus,ArrowLeft,Send,MessageSquare,Menu,Check,X,Search,PanelRight,Maximize2,ExternalLink,Sparkles,RotateCcw,Paperclip,Settings,BarChart3} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {Tabs,TabsList,TabsTrigger,TabsContent} from '@/components/ui/tabs';
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuTrigger,DropdownMenuSeparator} from '@/components/ui/dropdown-menu';
import {SidebarProvider,Sidebar,SidebarContent,SidebarHeader,SidebarFooter,SidebarMenu,SidebarMenuItem,SidebarMenuButton} from '@/components/ui/sidebar';
import {ResizablePanelGroup,ResizablePanel,ResizableHandle} from '@/components/ui/resizable';
import {Checkbox} from '@/components/ui/checkbox';
import {Tooltip,TooltipTrigger,TooltipContent,TooltipProvider} from '@/components/ui/tooltip';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {scatterDemoDeadlines,memberReviewNeedsApproval,pendingBriefAssignment,acknowledgeBriefAssignment,confirmBriefPlacement,saveUserProfile,customFieldText,customBriefFields,workflowFields,briefTypeOptions,departmentGroups,departmentMembers,resolveMessageFor,userRole,userActive,userMember,memberUser,managedAccounts,managedStudioMembers,allowed,requirePermission,visibleBrief,auditBriefChanges,conciseSummaryText,type Permission,type BriefFieldPlacement,roundCompletions,completionRecipient,type Completion,chatRounds,messageHeading,messageBody,isSystemMessage,dismissAssistant,workerAlertKey,personalAttention,isRoundSummaryMessage,returnInstructions,updateReturnInstructions,workerAlerts,TRAFFICS,accountClients,briefTraffic,canHandleTraffic,isTraffic,trafficBriefs,transferTraffic,unreadTrafficBriefs,markTrafficSeen,saveBriefDraft,type TrafficId,type TrafficScope,memberSummaryAction,refreshDemoDeadlines,rollOverWorkPlan,displayBriefNumber,PRIORITY_BUCKETS,priorityBucket,scheduleBrief,movePriorityBrief,unreadCompletedBriefs,markCompletedSeen,unreadReturnedBriefs,markReturnedSeen,type PriorityBucket,ensureDemoSummaries,updateCompletionNotes,compareMemberPriority,moveMemberBrief,ACCOUNTS,briefAccount,transferAccount,type AccountId,freezeFormValues,currentMemberSummaries,saveMemberCompletion,teamCompletionFields,restoreCompletedBrief,reassignMember,allowedApproverRoles,informedOptions,directorPerforms,assignInformed,memberBriefs,chatMembers,decideStudioReview,resubmitStudioReview,acknowledgeUpdate,finishBrief,closeBrief,completionText,CONTENT_LABELS,briefContent,revisionDraft,saveBriefRevision,approveBriefRevision,returnBriefRevision,setBriefFrozen,STUDIO_ROLES,ROLE_GROUPS,normalizeRoles,normalizeState,changeDepartment,roleStatus,memberStatus,setMemberWorkStatus,seed,newBrief,nextRound,submitBrief,approveBrief,returnBrief,saveTrafficDraft,moveBrief,sendMessage,log,USERS,WORK,STAGES,DEPTS,ROLES,dayGroup,deadlineText,dateAt,type UserId,type Message,type Brief,type DemoState,type WorkStatus,type Department,type Member} from '@/lib/briefly';
import UserSwitcher from '@/components/user-switcher';
import ProfileSettings from '@/components/profile-personalization';
import {appearanceImage,DEFAULT_APPEARANCE,type DashboardAppearance} from '@/lib/dashboard-appearance';
import UserAvatar from '@/components/user-avatar';
import {BriefRow,BriefDrawer,AccountDrawerCard,TeamDrawerCard,PersonMenu,Toast,type BriefRowIcon,type BriefRowStatus,type AvatarImage,type PersonMenuItem} from '@/components/v2';
import {profilePhoto} from '@/lib/user-appearance';
import {smoothToggle,rememberClosed,pageTransition} from '@/lib/motion';
import DeadlinePicker from '@/components/deadline-picker';
import AvailabilityFormV2 from '@/components/availability-form-v2';
import {WizardToolsV2} from '@/components/wizard-tools-v2';
import BriefFocusPicker from '@/components/brief-focus-picker';
import {focusMember,matchesBriefFocus,type BriefFocus} from '@/lib/brief-focus';
import OfficeCalendar from '@/components/office-calendar';
import PersonalStatistics from '@/components/personal-statistics';
import BriefStatistics from '@/components/brief-statistics';
import ManagerStatistics from '@/components/manager-statistics';
import StudioManagerStatistics from '@/components/studio-manager-statistics';
import {workflowAlerts} from '@/lib/workflow-alerts';
import {missingSummaryRoles,trafficReminderTargets,lateMembers,dueSoonMembers,unacknowledgedMembers,type TrafficReminderKind} from '@/lib/traffic-reminders';
// Which reminder the traffic can send to a team member, most urgent first.
const REMINDER_TITLES:Record<string,string>={receipt:'תזכורת לאישור קבלת הבריף',work:'תזכורת לסיום העבודה · מועד ההגשה עבר',summary:'תזכורת לסיכום הביצוע',start:'תזכורת להתחלת העבודה · מועד ההגשה מתקרב',soon:'תזכורת לסיום העבודה · מועד ההגשה מתקרב',approval:'תזכורת לאישור'};
const REMIND_TIP:Record<string,[string,string]>={receipt:['לתזכר אותו?','לתזכר אותה?'],approval:['לתזכר אותו?','לתזכר אותה?'],start:['לזרז אותו?','לזרז אותה?'],soon:['לזרז אותו?','לזרז אותה?'],work:['לזרז אותו?','לזרז אותה?'],summary:['להזכיר לו?','להזכיר לה?']};
const firstName=(n:string)=>(n||'').trim().split(' ')[0];
const remindTip=(kind:string,name:string)=>(REMIND_TIP[kind]||REMIND_TIP.approval)[addressesAsFemale(name)?1:0];
// Who is looking at the screen, for addressing them by gender in components that do not receive it.
let CURRENT_VIEWER='';
const gv=(m:string,f:string)=>addressesAsFemale(USERS[CURRENT_VIEWER as UserId]?.full||'',CURRENT_VIEWER)?f:m;
const notSummed=(name:string)=>firstName(name)+(addressesAsFemale(name)?' עוד לא סיכמה':' עוד לא סיכם');
function reminderKindFor(b:Brief,id:string,status:WorkStatus,hasSummary:boolean):TrafficReminderKind|null{if(unacknowledgedMembers(b).includes(id))return 'receipt';if(lateMembers(b).includes(id))return 'work';if(status==='done'&&!hasSummary)return 'summary';if(dueSoonMembers(b,'waiting').includes(id))return 'start';if(dueSoonMembers(b,'working').includes(id))return 'soon';return null;}
import {sendTrafficReminder,trafficReminderText,isWeekendDate,WEEKEND_DEADLINE_ERROR,isFemaleName,addressesAsFemale} from '@/lib/briefly';
import {PrizeIcon,NoteIcon,IdeaIcon,FolderIcon,DocCheckIcon,StampIcon,RocketIcon,Cloud,ClipboardIcon,PresentationIcon,PaperIcon,BrushPencilIcon,TargetIcon,NotifyIcon,ShoeIcon} from '@/components/wizard-icons';
import {discardBriefDraft,genderRole} from '@/lib/briefly';
import {rowMeta,linkedIds} from '@/lib/row-meta';
import {personalStatsSetting} from '@/lib/personal-stats-settings';
import {assignApprover,approvalRoles,approverUser,approvalsPending,myApprovalRole,decideApproval} from '@/lib/briefly';
import {CLIENT_LOGOS} from '@/lib/client-logos';
import {markAssistantSurfaceSeen,type AssistantReadSurface} from '@/lib/assistant-seen';
import {approvalWaitTime,freezeEvent} from '@/lib/brief-event-meta';
import {relevantAssistantNotice} from '@/lib/assistant-notice-rules';
import {AnimatedIcon,type AnimatedIconName} from '@/components/AnimatedIcon';
import {dayKey as statsDayKey,demoAnalytics} from '@/lib/analytics';
import {personalStatistics} from '@/lib/personal-statistics';
import DeferredMount from '@/components/deferred-mount';
import BriefWizardV2 from '@/components/brief-wizard-v2';
import SummaryFormV2 from '@/components/summary-form-v2';
const STORE='briefly-figma-design-copy';
type View='active'|'pending'|'done'|'drafts'|'closed'|'creative-team'|'copy-team'|'studio-team'|'director-team'|'linked'|'calendar'|'statistics';
type AccountScope=AccountId|'all';
type Modal={kind:'delete-draft';id:number}|{kind:'brief-wizard';draft:Brief;existing:boolean}|{kind:'reassign-plan';id:number;role:string;memberId:string}|{kind:'complete-assign';id:number;role?:string}|{kind:'task';id:number}|{kind:'reminder';id:number;reminder:TrafficReminderKind;memberId:string}|{kind:'approval';id:number;role:string}|{kind:'corrections';id:number;role:string}|{kind:'profile'}|{kind:'studio-transfer';id:number}|{kind:'return-instructions';id:number}|{kind:'transfer-traffic';id:number}|{kind:'choose-account'}|{kind:'transfer-account';id:number}|{kind:'approved-completion';id:number}|{kind:'view-member-completion';id:number;role:string}|{kind:'member-completion';id:number;role:string}|{kind:'edit';draft:Brief}|{kind:'studio-review';id:number}|{kind:'read-update';id:number}|{kind:'complete';id:number}|{kind:'review';id:number}|{kind:'revision';id:number}|{kind:'member';id:string}|{kind:'approval-info';id:number;source:'studio'|'traffic'|'summary'}|{kind:'freeze-edit';id:number}|{kind:'freeze-info';id:number}|{kind:'reassign';id:number;role:string}|{kind:'restore';id:number}|{kind:'close';id:number}|{kind:'reset'}|null;
function MobileBriefFolder({view,items,onSelect}:{view:View;items:[View,string,number?][];onSelect:(view:View)=>void}){
 const active=!view.endsWith('-team')&&view!=='calendar';
 if(!active)return <button className="mobile-folder-button" aria-pressed={false} onClick={()=>onSelect('active')}>בריפים פעילים</button>;
 return <DropdownMenu dir="rtl"><DropdownMenuTrigger asChild><button className="mobile-folder-button selected" aria-pressed={true}><span>{items.find(([v])=>v===view)?.[1]||'בריפים פעילים'}</span><ChevronDown size={16}/></button></DropdownMenuTrigger><DropdownMenuContent className="mobile-folder-menu" align="start">{items.map(([v,label,count])=><DropdownMenuItem key={v} onSelect={()=>onSelect(v)}><span>{label} ({count})</span>{view===v&&<Check size={16}/>}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}
const MemberEditContext=createContext<{save?:(member:Member)=>void;openBrief?:(id:number)=>void;mine?:(b:Brief)=>boolean}>({});
function RefreshIcon({name,className=''}:{name:string;className?:string}){return <img className={'refresh-icon '+className} src={'/figma-refresh/'+name+'.svg'} alt="" aria-hidden="true"/>;}
function DesignIcon({name,className=''}:{name:string;className?:string}){return <img className={'design-icon '+className} src={'/design-icons/'+name+'.svg'} alt="" aria-hidden="true"/>;}
// Brief names are shown in row titles, window subtitles and cards; a short limit keeps every layout intact.
const BRIEF_TITLE_MAX=40;
// Lateness is counted in days: a brief whose hour passed today is not late yet.
function pastDeadlineDay(deadline:string){return !!deadline&&deadline.slice(0,10)<new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);}
// The deadline as written in the brief (archive): date and time, never relative to today.
function plainDeadline(v:string){if(!v)return 'לא נקבע';return Number(v.slice(8,10))+'.'+Number(v.slice(5,7))+', '+v.slice(11,16);}
function lateText(deadline:string){const a=new Date(deadline),n=new Date();const days=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime()-new Date(a.getFullYear(),a.getMonth(),a.getDate()).getTime())/86400000);return days<=1?'באיחור מאתמול':'באיחור מ-'+a.getDate()+'.'+(a.getMonth()+1);}
function DeadlineLabel({value}:{value:string}){return <span className="deadline-label">{deadlineText(value).split(/(\d{1,2}\.\d{1,2}|\d{2}:\d{2})/).map((part,i)=>/^\d{2}:\d{2}$/.test(part)?<span className="deadline-time" dir="ltr" key={i}>{part}</span>:/^\d{1,2}\.\d{1,2}$/.test(part)?<span className="deadline-date" dir="ltr" key={i}>{part}</span>:<span key={i}>{part}</span>)}</span>;}
function Logo(){return <img className="logo" src="/briefly-logo.png" alt="Briefly"/>;}
// Demo portrait of a person for the v2 avatars (one cell of the 4x4 sprite, or a plain photo).
function v2Photo(id:string):AvatarImage|null{const p=profilePhoto(id);return p?(p.portrait!==undefined?{src:p.src,index:p.portrait}:p.src):null;}
function Avatar({id}:{id:UserId}){return <UserAvatar id={id} name={USERS[id]?.full||''} className="avatar"/>;}
function AssistantBriefLink({title,onClick}:{title:string;onClick:()=>void}){return <strong className="assistant-brief-title"><button type="button" className="assistant-brief-link" onClick={onClick} aria-label={`איתור הבריף ${title} בדשבורד`}>{title}</button></strong>;}
function TrafficMobileTopbar({profile,name,role,attentionCount,briefUnreadCount=0,panel,menuOpen,searchOpen,search,onSearch,onSearchToggle,onPanel,onToggle}:{profile:ReactNode;name:string;role:string;attentionCount:number;briefUnreadCount?:number;panel:'briefs'|'messages';menuOpen:boolean;searchOpen:boolean;search:string;onSearch:(value:string)=>void;onSearchToggle:()=>void;onPanel:(panel:'briefs'|'messages')=>void;onToggle:()=>void}){
 return <><header className="traffic-mobile-topbar"><div className="traffic-mobile-identity">{profile}<div><strong>בוקר טוב, {name.split(' ')[0]}</strong><small>{name} · {role}</small></div></div><nav className="traffic-mobile-nav" aria-label="ניווט במבנה צר"><button className="traffic-mobile-search-toggle" aria-label={searchOpen?'סגירת חיפוש':'פתיחת חיפוש'} aria-expanded={searchOpen} aria-controls="mobile-brief-search" onClick={onSearchToggle}><Search size={25} strokeWidth={1.5}/></button><button className="traffic-mobile-briefs" aria-label="בריפים" aria-current={panel==='briefs'?'page':undefined} onClick={()=>onPanel('briefs')}><V2Icon kind="briefs"/>{briefUnreadCount>0&&<i aria-label={`${briefUnreadCount} בריפים חדשים`}/>}</button><button className="traffic-mobile-messages" aria-label="הודעות" aria-current={panel==='messages'?'page':undefined} onClick={()=>onPanel('messages')}><MessageSquare size={31} strokeWidth={1.3}/>{attentionCount>0&&<i>{attentionCount}</i>}</button><button aria-label={menuOpen?'סגירת תפריט':'פתיחת תפריט'} aria-expanded={menuOpen} aria-controls="traffic-mobile-menu" onClick={onToggle}>{menuOpen?<AnimatedIcon name="x" size={27} stroke={1.5}/>:<Menu size={27} strokeWidth={1.5}/>}</button></nav></header>{searchOpen&&<div className="traffic-mobile-search" id="mobile-brief-search"><Search size={19} aria-hidden="true"/><Input autoFocus type="search" aria-label="חיפוש בריפים במובייל" placeholder="חיפוש בריף, לקוח או איש צוות…" value={search} onChange={e=>onSearch(e.target.value)}/>{search&&<button type="button" aria-label="ניקוי החיפוש" onClick={()=>onSearch('')}><AnimatedIcon name="x" size={19}/></button>}</div>}</>;
}
type StateIconKind='assign'|'returned'|'update'|'pause'|'approval'|'summary'|'summary-view'|'revision-alert'|'finish'|'info'|'delete';
const statusIconAssets:Record<StateIconKind,string>={assign:'assign',returned:'returned',update:'notice',pause:'pause',approval:'approval',summary:'summary','summary-view':'summary-view','revision-alert':'notice',finish:'confirm',info:'info',delete:'delete'};
const STATUS_ANIM:Record<string,[AnimatedIconName,string]>={approval:['hourglass','ink'],returned:['hourglass','red'],assign:['user-plus','ink'],confirm:['circle-check','ink'],info:['info-circle','ink'],notice:['alert-circle','ink'],'revision-approval':['alert-circle','red'],pause:['pause-circle','gray'],summary:['pencil','ink'],'summary-view':['clipboard-check','ink'],delete:['trash','ink']};
function BriefStatusIcon({asset}:{asset:string}){const a=STATUS_ANIM[asset];if(a)return <AnimatedIcon name={a[0]} className={'brief-status-symbol status-anim status-anim-'+a[1]}/>;return <img className="brief-status-symbol" src={'/brief-status-icons/'+asset+'.svg'} alt="" aria-hidden="true"/>;}
function V2StateIcon({kind}:{kind:StateIconKind}){return <BriefStatusIcon asset={statusIconAssets[kind]}/>;}
type V2IconKind='briefs'|'team'|'calendar'|'archive'|'bell';
function V2Icon({kind}:{kind:V2IconKind}){if(kind==='bell')return <AnimatedIcon name="bell" className="refresh-icon rail-heading-icon rail-bell-icon"/>;if(kind==='archive')return <AnimatedIcon name="archive" className="pastel-icon-archive design-archive-icon"/>;const k=kind==='briefs'||kind==='team'||kind==='calendar'?kind:'settings';return <AnimatedIcon name={k} className={'pastel-icon-'+k}/>;}
function AssistantIcon(){return <span className="refresh-icon rail-heading-icon rail-info-icon fd-info-i" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="15" cy="15" r="13"/><path d="M15 13.5v7"/><circle cx="15" cy="9.3" r=".9" fill="currentColor" stroke="none"/></svg></span>;}
function SharedDashboardIcon({size=29}:{size?:number}){return <img className="shared-dashboard-icon" src="/design-icons/shared-dashboard.svg" width={size} height={size} alt="" aria-hidden="true" draggable={false}/>;}
type V2MenuItem={value:string;label:string;avatarId?:string;overview?:boolean;shared?:boolean;selected?:boolean;unread?:boolean;onSelect:()=>void};
function V2HoverMenu({label,items,children,className='',side='bottom',notificationCount=0,onTriggerSelect,renderMenu}:{label:string;items:V2MenuItem[];children:ReactNode;className?:string;side?:'bottom'|'right';notificationCount?:number;onTriggerSelect?:()=>void;renderMenu?:(close:()=>void)=>ReactNode}){
 const [open,setOpen]=useState(false),rootRef=useRef<HTMLDivElement|null>(null),triggerRef=useRef<HTMLButtonElement|null>(null),menuRef=useRef<HTMLDivElement|null>(null);
 const openMenu=()=>{window.dispatchEvent(new CustomEvent('v2-hover-open',{detail:label}));setOpen(true);};
 useEffect(()=>{const onOtherMenu=(event:Event)=>{if((event as CustomEvent<string>).detail!==label)setOpen(false);};const onOutside=(event:PointerEvent)=>{if(!rootRef.current?.contains(event.target as Node))setOpen(false);};window.addEventListener('v2-hover-open',onOtherMenu);document.addEventListener('pointerdown',onOutside);return()=>{window.removeEventListener('v2-hover-open',onOtherMenu);document.removeEventListener('pointerdown',onOutside);};},[label]);
 // Pill width = its widest choice, so picking never resizes it (Yosi, 18.10).
 const sizeKey=items.map(i=>String(i.label)).join('|');
 useLayoutEffect(()=>{const t=triggerRef.current;if(!t||!className.includes('v2-filter-trigger'))return;const slot=(t.querySelector('b')||t.querySelector('span')) as HTMLElement|null;if(!slot)return;
  const was=slot.textContent||'';const pre=slot.tagName==='B'?'':((was.match(/^[^:]*:\s*/)||[''])[0]);t.style.minWidth='';let w=t.offsetWidth;
  for(const it of items){if(typeof it.label!=='string')continue;slot.textContent=pre+it.label;w=Math.max(w,t.offsetWidth);}slot.textContent=was;t.style.minWidth=Math.ceil(w)+'px';},[sizeKey,className]);
 const moveFocus=(direction:number)=>{const buttons=Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]')||[]),index=buttons.indexOf(document.activeElement as HTMLButtonElement);buttons[(index+direction+buttons.length)%buttons.length]?.focus();};
 return <div ref={rootRef} className={`v2-menu-wrap ${side==='right'?'side-right':'side-bottom'}`} dir="rtl" onPointerEnter={event=>{if(event.pointerType==='mouse'||event.pointerType==='pen')openMenu();}} onPointerLeave={event=>{if(event.pointerType==='mouse'||event.pointerType==='pen')setOpen(false);}} onBlurCapture={event=>{if(window.matchMedia('(hover: hover)').matches&&event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget as Node))setOpen(false);}}><button ref={triggerRef} type="button" aria-label={notificationCount?`${label}, ${notificationCount===1?'בריף חדש אחד':`${notificationCount} בריפים חדשים`}`:label} aria-haspopup="menu" aria-expanded={open} className={className} onClick={()=>{if(onTriggerSelect&&window.matchMedia('(hover: hover)').matches){setOpen(false);onTriggerSelect();}else if(open&&!window.matchMedia('(hover: hover)').matches)setOpen(false);else openMenu();}} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();openMenu();requestAnimationFrame(()=>menuRef.current?.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus());}else if(event.key==='Escape')setOpen(false);}}>{children}{notificationCount>0&&<span className="v2-nav-notification" aria-hidden="true">{notificationCount>99?'99+':notificationCount}</span>}</button>{open&&renderMenu&&<div ref={el=>{menuRef.current=el;if(!el)return;el.removeAttribute('data-align');const box=(el.closest('main')||document.body).getBoundingClientRect(),r=el.getBoundingClientRect();if(r.left<box.left||r.right>box.right)el.setAttribute('data-align','end');}} className="bv2 bv2-menu-anchor" dir="rtl" lang="he">{renderMenu(()=>{setOpen(false);triggerRef.current?.focus();})}</div>}{open&&!renderMenu&&<div ref={menuRef} className="v2-hover-menu" role="menu" aria-label={label} onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);triggerRef.current?.focus();}else if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();moveFocus(event.key==='ArrowDown'?1:-1);}}}>{items.map(item=><button key={item.value} type="button" role="menuitem" aria-current={item.selected?'true':undefined} className={(item.selected?'v2-menu-selected ':'')+(item.avatarId||item.overview?'v2-person-choice':'')} onClick={()=>{setOpen(false);item.onSelect();}}>{item.avatarId&&<Avatar id={item.avatarId}/>} {item.overview&&<span className={"scope-overview-icon "+(item.shared?"shared-dashboard-badge":"")}>{item.shared?<SharedDashboardIcon size={18}/>:<Eye size={20} strokeWidth={1.3}/>}</span>}<span>{item.label}</span>{item.unread&&<i className="v2-menu-notification-dot" aria-hidden="true"/>}</button>)}</div>}</div>;
}
// "הבריפים שלי / כל הבריפים": a dropdown like "מיון לפי", everywhere it appears (Yosi, 12.10).
function ScopeMenu({mine,onChange,label='הצגת בריפים'}:{mine:boolean;onChange:(mine:boolean)=>void;label?:string}){return <div className="v2-filter scope-filter"><V2HoverMenu label={label} className="v2-filter-trigger" items={[{value:'mine',label:'הבריפים שלי',selected:mine,onSelect:()=>onChange(true)},{value:'all',label:'כל הבריפים',selected:!mine,onSelect:()=>onChange(false)}]}><span>הצגה: <b>{mine?'הבריפים שלי':'כל הבריפים'}</b></span><DesignIcon name="imgVector"/></V2HoverMenu></div>;}
// Row icons explain themselves on hover: the label slides open next to the icon (no tooltip bubble). Yosi, 9.10.
// Escape closes a pop-up that has no dialog of its own (the row chat), like every other pop-up.
function EscClose({onClose}:{onClose:()=>void}){const ref=useRef(onClose);ref.current=onClose;useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('[role=dialog][aria-modal=true]'))ref.current();};document.addEventListener('keydown',k);return()=>document.removeEventListener('keydown',k);},[]);return null;}
function HoverLabel({label}:{label:string}){return <span className="rh-lbl" aria-hidden="true"><span>{label}</span></span>;}
function RowTip({label,children,className=''}:{label:string;children:ReactNode;className?:string}){return <span className={'rh-wrap'+(className?' '+className:'')}>{children}<HoverLabel label={label}/></span>;}
function Pill({children,className='',onClick,title,icon}:{children?:ReactNode;className?:string;onClick?:()=>void;title?:string;icon?:StateIconKind}){
 const label=title||(typeof children==='string'?children:undefined);
 const content=icon?<><span className="v2-action-icon"><V2StateIcon kind={icon}/></span>{label&&<HoverLabel label={label}/>}</>:children;
 const classNames='pill '+className+(icon?' row-icon rh-pill row-icon-'+icon:' row-text-pill');
 const trigger=onClick?<button type="button" className={classNames} onClick={onClick} title={icon?undefined:title} aria-label={icon?label:undefined}>{content}</button>:<span className={classNames} tabIndex={icon?0:undefined} aria-label={icon?label:undefined}>{content}</span>;
 return trigger;
}
function Field({label,children}:{label:string;children:ReactNode}){return <div className="field"><div className="field-label">{label}</div>{children}</div>;}
function BriefListSeen({state,viewer,ids,surface,active,onSeen}:{state:DemoState;viewer:string;ids:number[];surface:AssistantReadSurface;active:boolean;onSeen:()=>void}){
 const callback=useRef(onSeen);callback.current=onSeen;
 const key=ids.join(','),events=state.briefs.filter(b=>ids.includes(b.id)).flatMap(b=>b.messages.filter(m=>m.channel==='assistant'&&m.infoRecipients?.includes(viewer)&&!m.assistantSeenBy?.includes(viewer)).map(m=>m.id)).join(',');
 useEffect(()=>{if(!active)return;const frame=requestAnimationFrame(()=>callback.current());return()=>cancelAnimationFrame(frame);},[viewer,key,events,surface,active]);
 return null;
}
function ReturnSentStamp({brief,className=''}:{brief:Brief;className?:string}){
 const value=briefCompletionRequest(brief)?.requestedAt||brief.messages.findLast(m=>(!m.round||m.round===brief.round)&&(['returned','return-updated','revision-returned'].includes(m.workflow?.type||'')||m.kind==='brief-return'||m.kind==='revision-return'))?.time;
 if(!value||!Number.isFinite(Date.parse(value)))return null;
 const date=new Date(value),zone={timeZone:'Asia/Jerusalem'};
 return <time className={'return-sent-stamp '+className} dateTime={value}>נשלח ביום: {date.toLocaleDateString('he-IL',{...zone,weekday:'long'})} · בתאריך: <bdi>{date.toLocaleDateString('he-IL',zone)}</bdi> · בשעה: <bdi>{date.toLocaleTimeString('he-IL',{...zone,hour:'2-digit',minute:'2-digit',hour12:false})}</bdi></time>;
}
function BriefEventStamp({brief,kind}:{brief:Brief;kind:'freeze'|'studio'|'traffic'}){
 const event=kind==='freeze'?freezeEvent(brief):undefined;
 const value=kind==='freeze'?event?.time:approvalWaitTime(brief,kind);
 if(!value||!Number.isFinite(Date.parse(value)))return <span className="brief-event-stamp">{kind==='freeze'?'מועד ההקפאה לא תועד':'מועד ההמתנה לא תועד'}</span>;
 const date=new Date(value),zone={timeZone:'Asia/Jerusalem'};
 const actor=event?.actorName||(event?.actor?USERS[event.actor]?.full||event.actor:undefined);
 return <span className="brief-event-stamp">{kind==='freeze'&&<span>הוקפא ע״י: {actor||'לא תועד'} · </span>}<time dateTime={value}>{kind==='freeze'?'ביום:':'ממתין מיום:'} {date.toLocaleDateString('he-IL',{...zone,weekday:'long'})} · {kind==='freeze'?'בתאריך:':'מתאריך:'} <bdi>{date.toLocaleDateString('he-IL',zone)}</bdi> · {kind==='freeze'?'בשעה:':'משעה:'} <bdi>{date.toLocaleTimeString('he-IL',{...zone,hour:'2-digit',minute:'2-digit',hour12:false})}</bdi></time></span>;
}
function ReadField({label,value}:{label:string;value:string}){return value?<Field label={label}><div className="read-field">{value}</div></Field>:null;}
type BriefIconName='info'|'crew'|'document'|'star'|'pen'|'stack'|'links'|'history'|'chat'|'send'|'attachment';
function BriefIcon({name}:{name:BriefIconName}){return <img className="figma-brief-icon" src={`/figma-icons/${name}.svg`} alt="" aria-hidden="true"/>;}
function TrafficBrief({brief:b,data,onOpen,onReassign,onReview,onFreeze,onComplete,onViewSummary,onSummary,onWorkChange,onAcknowledge,workerId,viewControl,extraActions,extraContent,trafficActions=true,canReassign=true,reassignRoles,viewer,readOnly=false}:{viewer?:UserId;readOnly?:boolean;brief:Brief;data:DemoState;onOpen:(id:number)=>void;onReassign:(role:string)=>void;onReview:()=>void;onFreeze:()=>void;onComplete:()=>void;onViewSummary?:(role:string)=>void;onSummary?:(role:string)=>void;onWorkChange?:(status:WorkStatus)=>void;onAcknowledge?:()=>void;workerId?:string;viewControl?:ReactNode;extraActions?:ReactNode;extraContent?:ReactNode;trafficActions?:boolean;canReassign?:boolean;reassignRoles?:string[]}){
 const crew=b.roles.map(role=>({role,member:data.members.find(m=>m.id===b.assignees[role]),status:roleStatus(b,role)}));
 const card=(title:string,icon:BriefIconName,body:ReactNode,className='',key?:string)=><section key={key} className={'traffic-brief-section '+className}><h2><BriefIcon name={icon}/>{title}</h2><div className="traffic-brief-content">{body}</div></section>;
 const configuredFields=customBriefFields(b.department);
 const detailsAt=(placement:BriefFieldPlacement)=>configuredFields.filter(f=>(f.placement||'bottom')===placement).map(f=>card(f.label,'document',<>{f.help&&<small className="brief-custom-help">{f.help}</small>}{b.customValues?.[f.id]||'טרם הוזן'}</>,'brief-custom-section',f.id));
 const archivedValues=Object.entries(b.customValues||{}).filter(([id,value])=>value&&!configuredFields.some(f=>f.id===id));
 // The actions sit on the page heading row, as in the design.
 const [headingSlot,setHeadingSlot]=useState<HTMLElement|null>(null);
 useEffect(()=>{setHeadingSlot(document.getElementById('brief-heading-actions'));},[]);
 const top=<div className={"traffic-brief-top "+(viewControl?"with-view-control":"")}><div className="traffic-brief-actions">{extraActions}{trafficActions&&<button className="pill dark" onClick={onFreeze}>{b.frozen?'הבריף מוקפא':'הקפאת הבריף'}</button>}{trafficActions&&!b.frozen&&['pending','returned'].includes(b.stage)&&<button className="pill green" onClick={onReview}>{b.stage==='returned'?'הדרישות להשלמות':'בדיקה ושיבוץ צוות'}</button>}{trafficActions&&!b.frozen&&b.stage==='active'&&!b.splitIds?.length&&<button className="pill green" onClick={onComplete}>סיום ביצוע וסיכום</button>}</div>{viewControl}</div>;
 const sentAt=b.history.find(h=>/פתחה את הבריף|פתח את הבריף|שלחה|נשלח לאישור/.test(h.text))?.time||b.history[0]?.time;
 const assignedAt=b.roundApprovals?.find(r=>r.round===b.round)?.approvedAt||b.history.findLast(h=>/שיבצה|בחרה צוות|אישרה את הבריף/.test(h.text))?.time;
 const late=pastDeadlineDay(b.deadline)&&!['completed','closed'].includes(b.stage);
 const shortStamp=(value:string)=>{const d=new Date(value);return d.getDate()+'.'+(d.getMonth()+1)+' · '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});};
 const processValues=Object.entries(b.workflowValues||{}).flatMap(([form,values])=>Object.entries(values).filter(([,value])=>value).map(([id,value])=>({form,label:data.organization?.briefFields?.find(f=>f.id===id)?.label||id,value})));
 return <div className="traffic-brief-scroll" data-brief-detail-id={b.id} key={b.id}>
  {headingSlot?createPortal(top,headingSlot):top}
  <CompletionRequestNotice brief={b}/>
  {detailsAt('title')}
  <div className="brief-page-pair brief-page-top">
   <PastelSection icon="brief-details" title="פרטי הבריף" fixed className="brief-page-facts"><dl className="brief-page-facts-grid">
    <div><dt>{genderRole(USERS[briefAccount(b)].full,'תקציבאי/ת')}:</dt><dd>{USERS[briefAccount(b)].full}</dd></div><div><dt>מספר הבריף:</dt><dd>{displayBriefNumber(b)}</dd></div><div><dt>מועד שליחה:</dt><dd>{sentAt?shortStamp(sentAt):'—'}</dd></div><div><dt>טראפיק:</dt><dd>{USERS[briefTraffic(b)].full}</dd></div>
    <div><dt>לקוח:</dt><dd>{b.client}</dd></div><div><dt>סוג ופעולות:</dt><dd>{(rowMeta(b).dept+' · '+rowMeta(b).action).replace(/AI/g,'AI\u200F')}</dd></div><div><dt>מועד שיבוץ:</dt><dd>{assignedAt?shortStamp(assignedAt):'—'}</dd></div><div><dt>גורם מאשר:</dt><dd>{b.approvers?.filter(r=>r!=='תקציבאי/ת').length?approverText(b,data):'לא הוגדר'}</dd></div>
    <div><dt>נושא:</dt><dd>{b.title}{b.topic?' · '+b.topic:''}</dd></div><div><dt>סבב מספר:</dt><dd>{String(b.round).padStart(2,'0')}</dd></div><div className={late?'is-late':''}><dt>מועד הגשה:</dt><dd>{['completed','closed'].includes(b.stage)?plainDeadline(b.deadline):late?'באיחור, '+deadlineText(b.deadline):deadlineText(b.deadline)}</dd></div>{b.informed?.length?<div><dt>לידיעה:</dt><dd>{b.informed.map(role=>personRole(role)+': '+(data.members.find(m=>m.id===b.informedAssignments?.[role])?.name||'טרם שובץ')).join(' · ')}</dd></div>:<div/>}
   </dl></PastelSection>
  </div>
  {detailsAt('identity')}{detailsAt('brief-meta')}
  <PastelSection icon="team" title="סטטוס צוותים" open className={"brief-page-team team-state-"+(b.stage!=='active'||b.splitIds?.length?'none':b.frozen?'frozen':b.work)} extra={b.stage==='active'&&!b.splitIds?.length?<span className={'brief-page-state '+(b.frozen?'frozen':b.work)}>{b.frozen?'מוקפא':WORK[b.work]}</span>:null}>
   {b.roles.length?<div className="brief-details brief-page-crew"><CrewStatus readOnly={readOnly||!viewer} reassignRoles={canReassign?reassignRoles:[]} brief={b} members={data.members} user={viewer||'traffic'} onViewSummary={role=>onViewSummary?.(role)} onSummary={role=>onSummary?.(role)} onWorkChange={status=>onWorkChange?.(status)} onAcknowledge={()=>onAcknowledge?.()} onReassign={onReassign}/></div>:<p>לא נבחרו תפקידים.</p>}
  </PastelSection>
  {b.parentId&&card('בריף משולב','document',<div>נוצר מתוך בריף {displayBriefNumber(data.briefs.find(x=>x.id===b.parentId)||b)} · <button className="traffic-brief-change" onClick={()=>onOpen(b.parentId!)}>לבריף המקורי ←</button>{data.briefs.filter(x=>x.parentId===b.parentId&&x.id!==b.id).map(x=><button className="traffic-brief-change" key={x.id} onClick={()=>onOpen(x.id)}>לבריף {displayBriefNumber(x)} ←</button>)}</div>)}
  {!!b.splitIds?.length&&card('הבריפים שנוצרו מהבריף המשולב','document',<div className="traffic-brief-split">{b.splitIds.map(id=>{const child=data.briefs.find(x=>x.id===id);return child?<button key={id} onClick={()=>onOpen(id)}>בריף {displayBriefNumber(child)} · {DEPTS[child.department]} · {child.title} ←</button>:null;})}</div>)}
  {detailsAt('details')}
  <PastelSection icon="background" title="הרקע" open><p>{b.background||'לא הוזן רקע'}</p></PastelSection>
  {detailsAt('background')}{detailsAt('task')}
  {b.roles.length>0&&<div className="brief-page-pair">{b.roles.map(role=><PastelSection key={role} icon={role==='ארט'?'brush':'pen'} title={'הנחיות ל'+personRole(role)} fixed><p>{b.roleTasks[role]||b.task||'טרם נוספו הנחיות'}</p></PastelSection>)}</div>}
  {detailsAt('roles')}
  <div className="brief-page-pair">
   <PastelSection icon="deliverables" title="תוצרים נדרשים" fixed><p>{b.deliverables||'לא הוגדרו תוצרים'}</p></PastelSection>
   <PastelSection icon="links" title="קישורים וחומרים" fixed><div className="traffic-brief-materials">{(b.materials||'לא צורפו חומרים').split('\n').map((value,i)=><div key={i}><SafeLink value={value}/></div>)}</div></PastelSection>
  </div>
  {detailsAt('deliverables')}
  {detailsAt('bottom')}
  {archivedValues.length>0&&card('פרטים נוספים','document',archivedValues.map(([id,value])=>(data.organization?.briefFields?.find(f=>f.id===id)?.label||id)+': '+value).join('\n'))}
  {processValues.length>0&&card('פרטים מטפסי התהליך','document',processValues.map((item,index)=><p key={index}><strong>{item.label}:</strong> {item.value}</p>))}
  {extraContent}
  <PastelSection icon="history" title="היסטוריית סבבי העבודה"><RoundHistory brief={b} members={data.members}/><BriefActivity brief={b} data={data}/></PastelSection>
 </div>;
}
function SafeLink({value}:{value:string}){if(value.startsWith('/')&&!value.startsWith('//'))return <a className="material-link" href={value} target="_blank" rel="noopener noreferrer"><ExternalLink size={15}/>פתיחת החומרים</a>;try{const u=new URL(value);if(!['http:','https:'].includes(u.protocol))throw new Error();return <a href={u.href} target="_blank" rel="noopener noreferrer" className="material-link"><ExternalLink size={15}/>{value}</a>;}catch{return <span>{value}</span>;}}
function roundLabel(b:Brief){const request=b.request==='סבב תיקונים'?'תיקונים':b.round>1&&(!b.request||b.request==='בריף חדש')?(b.department==='studio'?'המשך עבודת סטודיו':b.department==='creative'?'המשך עבודת קריאייטיב':'המשך עבודה'):b.request||'בריף חדש';return `סבב ${b.round} · ${request}`;}
export default function Home(){
 const [isMobile,setIsMobile]=useState(false);
 const [briefFocus,setBriefFocus]=useState<{id:number;token:number}|null>(null);
 const [workflowNow,setWorkflowNow]=useState(()=>Date.now());
 const [expandedAttentionId,setExpandedAttentionId]=useState<string|null>(null);
 const openAttentionQuietly=useCallback((id:string|null)=>{if(id)rememberClosed(document.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`));setExpandedAttentionId(id);},[]);
 const toggleAttention=(id:string)=>{const box=(x:string|null)=>x?document.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(x)}"]`):null;const closing=expandedAttentionId===id;smoothToggle(closing?[box(id)]:[box(id),box(expandedAttentionId)],()=>setExpandedAttentionId(c=>c===id?null:id),closing);};
 useEffect(()=>{
  const rails=document.querySelectorAll<HTMLElement>('.figma-design :is(.inbox-scroll,.assistant-scroll,.brief-list,.team-list,.member-job-list,.chat-scroll,.traffic-brief-scroll,.full-brief-scroll,.calendar-days-scroll,.statistics-scroll,.statistics-insight-scroll),.admin-app :is(.brief-list,.team-list,.member-job-list,.statistics-insight-scroll),.stats-person-picker-list,.staff-picker-list,.workflow-preview-scroll,.workflow-catalog-editor,.modal-scroll');
  const sync=()=>rails.forEach(rail=>{rail.dataset.overflow=rail.scrollHeight>rail.clientHeight+1?'true':'false';});
  const resize=new ResizeObserver(sync);
  const mutations=new MutationObserver(sync);
  rails.forEach(rail=>{resize.observe(rail);mutations.observe(rail,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-expanded']});});
  sync();
  return()=>{resize.disconnect();mutations.disconnect();};
 });
 const briefOpener=useRef<HTMLElement|null>(null);
 useEffect(()=>{const media=window.matchMedia('(max-width:740px)');const sync=()=>setIsMobile(media.matches);sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync);},[]);
 const [extraOverview,setExtraOverview]=useState(false);
 const [previewAppearance,setPreviewAppearance]=useState<DashboardAppearance|null>(null);
 const [chatPop,setChatPop]=useState<{id:number;focus?:string;arrived?:string;reply?:string}|null>(null);
 // The chat popup can be moved by its header and resized from its lower corners; the summary card moves with it.
 const [popBox,setPopBox]=useState<{x:number;y:number;w:number;h:number}|null>(null);
 const popDrag=(e:React.PointerEvent<HTMLDivElement>)=>{
  const wrap=e.currentTarget,target=e.target as HTMLElement,corner=target.closest<HTMLElement>('[data-resize]')?.dataset.resize;
  if(!corner&&(!target.closest('.chat-popup-header')||target.closest('button,a,input,textarea,select')))return;
  e.preventDefault();
  // Placed windows use the whole screen: they can be lifted to the top and moved anywhere.
  const pr={width:window.innerWidth,height:window.innerHeight},r=wrap.getBoundingClientRect(),start={x:r.left,y:r.top,w:r.width,h:r.height},sx=e.clientX,sy=e.clientY;
  const clamp=(v:number,a:number,b:number)=>Math.min(Math.max(v,a),Math.max(a,b));
  const move=(ev:PointerEvent)=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;
   if(!corner)setPopBox({...start,x:clamp(start.x+dx,8,pr.width-start.w-8),y:clamp(start.y+dy,8,pr.height-80)});
   else{const h=clamp(start.h+dy,420,pr.height-start.y-8);if(corner==='left'){const w=clamp(start.w-dx,480,start.x+start.w-8);setPopBox({...start,x:start.x+start.w-w,w,h});}else{const w=clamp(start.w+dx,480,pr.width-start.x-8);setPopBox({...start,w,h});}}};
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);document.body.style.userSelect='';};
  document.body.style.userSelect='none';window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
 };
 const [data,setData]=useState<DemoState|null>(null),[persona,setUser]=useState<UserId>('traffic'),[accountScope,setAccountScope]=useState<AccountScope>('all'),[studioScopeChoice,setStudioScope]=useState('all'),[trafficScope,setTrafficScope]=useState<TrafficScope>('traffic'),[started,setStarted]=useState(false),[view,setView]=useState<View>('active'),[group,setGroup]=useState('priority'),[type,setType]=useState('all'),[statuses,setStatuses]=useState<WorkStatus[]>(['waiting','working','done']),[search,setSearch]=useState(''),[expanded,setExpanded]=useState<number[]>([]),[collapsedGroups,setCollapsedGroups]=useState<string[]>([]),[expandedMemberGroups,setExpandedMemberGroups]=useState<string[]>([]),[selected,setSelected]=useState<number|null>(null),[modalLayers,setModalLayers]=useState<Modal[]>([null]),[narrow,setNarrow]=useState(false),[notice,setNotice]=useState(''),[storageError,setStorageError]=useState(false),[dragged,setDragged]=useState<number|null>(null),[draggedMember,setDraggedMember]=useState<string|undefined>(undefined),[over,setOver]=useState<number|null>(null),[newPendingIds,setNewPendingIds]=useState<number[]>([]),[newCompletedIds,setNewCompletedIds]=useState<number[]>([]),[mobilePanel,setMobilePanel]=useState<'briefs'|'messages'>('briefs'),[mobileMenuOpen,setMobileMenuOpen]=useState(false),[mobileSearchOpen,setMobileSearchOpen]=useState(false),[railTab,setRailTab]=useState<'inbox'|'assistant'>('assistant'),[railPopupMode,setRailPopupMode]=useState<'single'|'split'>('split');
 const [calendarTab,setCalendarTab]=useState<'office'|'planning'>('office'),[planningRail,setPlanningRail]=useState<HTMLElement|null>(null);
 const [briefFocusSelection,setBriefFocusSelection]=useState<BriefFocus>({kind:'all'});
 const [briefDay,setBriefDay]=useState('היום');
 const [trafficBriefVisibility,setTrafficBriefVisibility]=useState<'mine'|'all'>('mine');
 // Shared traffic dashboard: "טראפיק" filter (list only), the transfer picker under a row icon, and its undo toast.
 const [trafficFilter,setTrafficFilter]=useState<string>('all');
 const [transferPop,setTransferPop]=useState<{id:number;left:number;top:number}|null>(null);
 const [deptFilter,setDeptFilter]=useState<string>('all');
 const [quickOnly,setQuickOnly]=useState(false);const quickNext=useRef(false);
 const [rowPop,setRowPop]=useState<{kind:'link'|'next';id:number;left:number;top:number}|null>(null);
 const [undoToast,setUndoToast]=useState<{message:string;undo:()=>void;key:number}|null>(null);
 useEffect(()=>{if(userRole(persona)==='creativeDirector')setView('linked');},[persona]);
 useEffect(()=>{setBriefDay('היום');},[persona,view,group,briefFocusSelection,accountScope,trafficScope,studioScopeChoice]);
 // Locating a brief opens the day tab it sits in. It runs again after the navigation it triggered (which resets the
 // day tab), so the brief is found on any day, late briefs included.
 useEffect(()=>{if(!briefFocus||!data)return;const target=data.briefs.find(b=>b.id===briefFocus.id);if(target)setBriefDay(group==='deadline'?dayGroup(target.deadline):planBucketRef.current?planBucketRef.current(target):sharedPlanDay(target));},[briefFocus,group,view,trafficScope,accountScope,studioScopeChoice,briefFocusSelection,persona]);
 const planBucketRef=useRef<((b:Brief)=>string)|null>(null);
 const modal=modalLayers.at(-1)||null;
 // Task card: wizard by default; "read as a form" shows the classic card. Resets with every new modal.
 const [taskForm,setTaskForm]=useState(false);const taskModalKey=modal?.kind==='task'||modal?.kind==='read-update'||modal?.kind==='review'?modal.kind+modal.id:null;useEffect(()=>{setTaskForm(false);},[taskModalKey]);
 const briefTrail=useRef<{id:number|null;panel:'briefs'|'messages';narrow:boolean;layer:number;opener:HTMLElement|null;scrolls:{node:HTMLElement;top:number}[]}[]>([]);
 function setRawModal(next:Modal){setModalLayers(layers=>[...layers.slice(0,-1),next]);}
 // The popup lives in the app shell (fixed), anchored over the main column, so it can be moved anywhere on screen.
 const popOpen=!!(chatPop||modal?.kind==='member-completion');
 // Writing a summary: the chat opens on its own first, and only once it has settled does the summary card rise over it.
 const composeKey=modal?.kind==='member-completion'?modal.id+':'+modal.role:'';
 const [composeShown,setComposeShown]=useState('');
 const chatWasOpen=useRef(false);
 useEffect(()=>{if(!composeKey){setComposeShown('');return;}const wait=chatWasOpen.current?120:760;const t=window.setTimeout(()=>setComposeShown(composeKey),wait);return()=>window.clearTimeout(t);},[composeKey]);
 useEffect(()=>{chatWasOpen.current=popOpen;},[popOpen]);
 const [popAnchor,setPopAnchor]=useState<{cx:number;top:number;h:number}|null>(null);
 useLayoutEffect(()=>{if(!popOpen)return;const place=()=>{const vh=window.innerHeight,h=Math.min(720,vh-96);setPopAnchor({cx:window.innerWidth/2,top:Math.max(16,(vh-h)/2),h});};place();window.addEventListener('resize',place);return()=>window.removeEventListener('resize',place);},[popOpen]);
 function closeBriefView(){const previous=briefTrail.current.pop();setSelected(previous?.id??null);setMobilePanel(previous?.panel||'briefs');if(previous)setNarrow(previous.narrow);setModalLayers(layers=>previous?layers.slice(0,previous.layer+1):[null]);requestAnimationFrame(()=>{previous?.scrolls.forEach(({node,top})=>{if(node.isConnected)node.scrollTop=top;else if(previous.id!==null&&node.classList.contains('traffic-brief-scroll')){const restored=document.querySelector<HTMLElement>('[data-brief-detail-id="'+previous.id+'"]');if(restored)restored.scrollTop=top;}});previous?.opener?.focus({preventScroll:true});});}
 const rowDrag=useRef<{id:number;owner?:string;x:number;y:number;active:boolean}|null>(null),suppressRowClick=useRef(false);
 const alignBriefHeader=useCallback((node:HTMLElement|null)=>{
  if(!node)return;
  const workspace=node.closest<HTMLElement>('.workspace');if(!workspace)return;
  const align=()=>{if(!node.getClientRects().length)return;const header=workspace.querySelector('.workspace-header'),rail=workspace.querySelector('.right-rail');if(header&&rail)workspace.style.setProperty('--header-rail',Math.max(0,header.getBoundingClientRect().right-rail.getBoundingClientRect().left)+'px');};
  const observer=new ResizeObserver(align);observer.observe(node);observer.observe(workspace);const frame=requestAnimationFrame(()=>{const rail=workspace.querySelector('.right-rail');if(rail)observer.observe(rail);align();});align();
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();};
 },[]);
 const personaRole=userRole(persona),isAccountManager=personaRole==='accountManager',isTrafficManager=personaRole==='trafficManager',isStudioManager=personaRole==='studioManager';
 const planningOn=view==='calendar'&&calendarTab==='planning';
 const user:UserId=isTraffic(persona)||isStudioManager?'traffic':['account','accountManager'].includes(personaRole)?'account':personaRole==='copy'?'copy':'art';
 const studioScope=!data||allowed(data,persona,'overview')||studioScopeChoice!=='all'?studioScopeChoice:managedStudioMembers(data,persona)[0]?.id||'none';
 const canOverview=!!data&&allowed(data,persona,'overview');
 const scopedTraffic:TrafficScope=!canOverview&&trafficScope==='all'?(isTrafficManager?TRAFFICS[0]||persona:persona):isTrafficManager||personaRole==='traffic'?trafficScope:isStudioManager?'all':persona;
 const scopedAccount:AccountScope=isAccountManager?(!canOverview&&accountScope==='all'?managedAccounts(persona)[0]||persona:accountScope):persona;
 const accountOwners=isAccountManager?managedAccounts(persona):ACCOUNTS;
 useEffect(()=>{setExpandedMemberGroups([]);},[group,persona,view]);
 useEffect(()=>{try{const saved=readStored(STORE);const parsed=saved?JSON.parse(saved):null;const loaded=parsed?.version===1&&Array.isArray(parsed.briefs)&&Array.isArray(parsed.members)?normalizeState(parsed):seed();setData(loaded);const params=routeParams(),id=params.get('user');if(id&&loaded.organization?.users.some(u=>u.id===id&&u.active)){if(userRole(id)==='admin'){window.location.href=adminHref();return;}setUser(id);setTrafficScope(userRole(id)==='traffic'?id:'all');setGroup('priority');setStarted(true);}}catch{setData(seed());setStorageError(true);}},[]);
 // A state that arrived from another open copy of the demo (another tab or frame) is not written back:
 // writing it back made two open copies echo each other's saves, and the screen kept redrawing.
 const fromOtherCopy=useRef<DemoState|null>(null);
 useEffect(()=>{if(!data)return;if(fromOtherCopy.current===data){fromOtherCopy.current=null;return;}try{const text=JSON.stringify(data);if(localStorage.getItem(STORE)!==text)localStorage.setItem(STORE,text);setStorageError(false);}catch{setStorageError(true);}},[data]);
 // Statistics are heavy to compute (about a second); warm their caches while the dashboard is idle so opening the page is instant.
 useEffect(()=>{if(!data)return;let cancel=false;const w=window as unknown as {requestIdleCallback?:(f:()=>void,o?:{timeout:number})=>number};const idle=(f:()=>void)=>w.requestIdleCallback?w.requestIdleCallback(f,{timeout:5000}):window.setTimeout(f,800);const run=()=>idle(()=>{if(cancel)return;const now=Date.now();const store=demoAnalytics(data,new Date(statsDayKey(now)+'T12:00:00'));idle(()=>{if(cancel)return;try{personalStatistics(data,store,persona,'month','demo',now);}catch{/* not a statistics viewer */}});});const t=window.setTimeout(run,1500),iv=window.setInterval(run,10*60000);return()=>{cancel=true;window.clearTimeout(t);window.clearInterval(iv);};},[data,persona]);
 useEffect(()=>{const listener=(e:StorageEvent)=>{if(e.key===STORE&&e.newValue)try{const d=JSON.parse(e.newValue);if(d.version===1){const next=normalizeState(d);fromOtherCopy.current=next;setData(next);}}catch{}};window.addEventListener('storage',listener);return()=>window.removeEventListener('storage',listener);},[]);
 const scattered=useRef(false);
 useEffect(()=>{
  const refresh=()=>setData(s=>{
   if(!s)return s;
   const fresh=scattered.current?s:(scattered.current=true,scatterDemoDeadlines(s));
   const current=refreshDemoDeadlines(fresh),next=rollOverWorkPlan(current);
   return next;
  });
  refresh();const timer=setInterval(refresh,60_000);
  const resume=()=>{if(document.visibilityState==='visible')refresh();};
  window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',resume);
  return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',resume);};
 },[]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),4500);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{if(!undoToast)return;const t=setTimeout(()=>setUndoToast(null),6000);return()=>clearTimeout(t);},[undoToast]);
 useEffect(()=>{if(!rowPop)return;const outside=(e:PointerEvent)=>{const t=e.target as Element;if(!t.closest?.('.fd-row-pop,[data-icon=link],[data-icon=next]'))setRowPop(null);};const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setRowPop(null);};const away=()=>setRowPop(null);
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);document.addEventListener('wheel',away,true);window.addEventListener('resize',away);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc);document.removeEventListener('wheel',away,true);window.removeEventListener('resize',away);};},[rowPop]);
 useEffect(()=>{if(!transferPop)return;const outside=(e:PointerEvent)=>{const t=e.target as Element;if(!t.closest?.('.bv2-transfer-layer,[data-icon=transfer]'))setTransferPop(null);};const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setTransferPop(null);};const away=()=>setTransferPop(null);
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);document.addEventListener('scroll',away,true);window.addEventListener('resize',away);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc);document.removeEventListener('scroll',away,true);window.removeEventListener('resize',away);};},[transferPop]);
 useEffect(()=>{setTrafficFilter('all');setTransferPop(null);setUndoToast(null);},[persona]);
 useEffect(()=>{setRailPopupMode('split');setExpandedAttentionId(null);},[persona]);
 function chooseRailPopupMode(mode:'single'|'split'){setRailPopupMode(mode);}
 useEffect(()=>{if(!briefFocus)return;const frame=requestAnimationFrame(()=>{const row=document.querySelector<HTMLElement>(`.brief-list [data-brief-id="${briefFocus.id}"]`);if(!row)return;const list=row.closest<HTMLElement>('.brief-list');if(list&&list.scrollHeight>list.clientHeight+5){list.scrollTo({top:list.scrollTop+row.getBoundingClientRect().top-list.getBoundingClientRect().top-(list.clientHeight-row.clientHeight)/2,behavior:'smooth'});}else row.scrollIntoView({block:'center',behavior:'smooth'});});const timer=setTimeout(()=>setBriefFocus(current=>current?.token===briefFocus.token?null:current),2000);return()=>{cancelAnimationFrame(frame);clearTimeout(timer);};},[briefFocus,view]);
 useEffect(()=>{const refresh=()=>setWorkflowNow(Date.now());const timer=setInterval(refresh,60_000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[]);
 const workflowDraftRef=useRef<Record<string,{formId:string;values:Record<string,string>}>>({});
 const workflowKey=(m:NonNullable<Modal>)=>m.kind+('id' in m?'-'+m.id:m.kind==='edit'?'-'+m.draft.id+'-'+m.draft.round:'');
 // Live demo pulse: while the demo tab is in view, an update every 45s and a message every 90s, for the first
 // 10 minutes of the session only (kept across reloads in sessionStorage). Turn off with ?live=0.
 const pulseViewer=useRef(persona);pulseViewer.current=persona;
 const dataReady=!!data;
 useEffect(()=>{if(!dataReady)return;let off=false;try{off=new URLSearchParams(location.search).get('live')==='0';}catch{}if(off)return;
  const KEY='briefly-live-pulse';const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY)||'')||{active:0,updates:0,messages:0};}catch{return {active:0,updates:0,messages:0};}};
  const st=read();if(st.active>=DEMO_PULSE.duration)return;
  const timer=window.setInterval(()=>{if(document.hidden)return;st.active+=1000;
   const wantUpdates=Math.floor(st.active/DEMO_PULSE.updateEvery),wantMessages=Math.floor(st.active/DEMO_PULSE.messageEvery);
   if(wantUpdates>st.updates||wantMessages>st.messages){const viewer=pulseViewer.current;
    const u=wantUpdates>st.updates?st.updates:-1,m=wantMessages>st.messages?st.messages:-1;st.updates=wantUpdates;st.messages=wantMessages;
    setData(d=>{if(!d)return d;let next=d;if(u>=0)next=demoPulse(next,viewer,'update',u);if(m>=0)next=demoPulse(next,viewer,'message',m);return next;});}
   try{sessionStorage.setItem(KEY,JSON.stringify(st));}catch{}
   if(st.active>=DEMO_PULSE.duration)window.clearInterval(timer);},1000);
  return()=>window.clearInterval(timer);},[dataReady]);
 function commit(next:DemoState){
  if(!data)return;
  const draft=modal?workflowDraftRef.current[workflowKey(modal)]:undefined;
  if(draft){
   const target=modal?.kind==='edit'?modal.draft:modal&&'id' in modal&&typeof modal.id==='number'?data.briefs.find(b=>b.id===modal.id):undefined;
   const department=target?.department||'creative';
   const fields=data.organization?.briefFields?.filter(f=>f.enabled&&(f.formId||'brief')===draft.formId&&(!f.departments.length||f.departments.includes(department)))||[];
   const savingDraft=modal?.kind==='edit'&&next.briefs.find(b=>b.id===modal.draft.id)?.stage==='draft';
   for(const field of fields){const value=draft.values[field.id]?.trim()||'';if(field.required&&!value&&!savingDraft)throw new Error('יש להשלים את השדה '+field.label);if(value&&field.type==='number'&&!Number.isFinite(Number(value)))throw new Error('יש להזין מספר בשדה '+field.label);if(value&&field.type==='select'&&!field.options.includes(value))throw new Error('יש לבחור ערך תקין בשדה '+field.label);}
   if(modal?.kind==='member')next={...next,members:next.members.map(m=>m.id===modal.id?{...m,workflowValues:{...m.workflowValues,[draft.formId]:{...draft.values}}}:m)};
   else if(target)next={...next,briefs:next.briefs.map(b=>b.id===target.id||b.parentId===target.id?{...b,workflowValues:{...b.workflowValues,[draft.formId]:{...draft.values}}}:b)};
   delete workflowDraftRef.current[workflowKey(modal!)];
  }
  setData(auditBriefChanges(data,ensureDemoSummaries(next),persona));
 }
 function update(fn:(s:DemoState)=>DemoState){if(data)commit(fn(rollOverWorkPlan(refreshDemoDeadlines(data))));}
 function patch(id:number,change:Partial<Brief>,event?:string){if(!data?.briefs.some(b=>b.id===id&&canActOnBrief(data,persona,b)))return;update(s=>({...s,briefs:s.briefs.map(b=>b.id===id?{...b,...change,history:event?[...b.history,log(event)]:b.history}:b)}));}
 // Only a change of page animates; staying on the same page (locating a brief, a scope change) updates in place.
 const keepSearch=useRef(false);
 function navigate(v:View,owner:AccountScope=scopedAccount,trafficOwner:TrafficScope=scopedTraffic){if(v===view){navigateNow(v,owner,trafficOwner);return;}pageTransition(()=>navigateNow(v,owner,trafficOwner));}
 function navigateNow(v:View,owner:AccountScope=scopedAccount,trafficOwner:TrafficScope=scopedTraffic){briefTrail.current=[];setQuickOnly(quickNext.current);quickNext.current=false;setModalLayers([null]);setView(v);setSelected(null);setMobilePanel('briefs');setMobileMenuOpen(false);setMobileSearchOpen(false);setExpanded([]);setCollapsedGroups([]);setExpandedMemberGroups([]);(keepSearch.current?(keepSearch.current=false):setSearch(''));setGroup('priority');setBriefFocusSelection({kind:'all'});setType('all');setStatuses(['waiting','working','done']);if(v==='pending'&&isTraffic(persona)&&data){setNewPendingIds(unreadTrafficBriefs(data,trafficOwner,persona).filter(b=>b.stage==='pending').map(b=>b.id));update(s=>markTrafficSeen(s,trafficOwner,persona,'pending'));}else setNewPendingIds([]);if(v==='pending'&&user==='account'&&data){const owners=owner==='all'?accountOwners:[owner];setNewPendingIds(owners.flatMap(account=>unreadReturnedBriefs(data,account,account===persona?persona:can('overviewAct')?persona+':'+account:account)).map(b=>b.id));update(s=>owners.filter(account=>account===persona||can('overviewAct')).reduce((next,account)=>markReturnedSeen(next,account,account===persona?persona:can('overviewAct')?persona+':'+account:account),s));}if(v==='done'&&user==='account'&&data){const owners=owner==='all'?accountOwners:[owner];setNewCompletedIds(owners.flatMap(account=>unreadCompletedBriefs(data,account,account===persona?persona:can('overviewAct')?persona+':'+account:account)).map(b=>b.id));update(s=>owners.filter(account=>account===persona||can('overviewAct')).reduce((next,account)=>markCompletedSeen(next,account,account===persona?persona:can('overviewAct')?persona+':'+account:account),s));}else setNewCompletedIds([]);}
 function switchUser(id:UserId){setTrafficBriefVisibility('mine');setExtraOverview(false);setStudioScope('all');setTrafficScope(userRole(id)==='traffic'?id:'all');if(userRole(id)==='accountManager'){setAccountScope('all');setStatuses(['waiting','working','done']);}setUser(id);setNarrow(false);setModal(null);navigate('active');setGroup('priority');}
 // Capture hook for the screen map (dev only): open any popup from the console.
 useEffect(()=>{if(routeParams().get('capture')==='1')(window as unknown as {__bf:unknown}).__bf={open:(m:Modal)=>setModal(m),data};});
 function setModal(next:Modal){
  if(next&&data){const actions:Partial<Record<NonNullable<Modal>['kind'],Permission[]>>={'studio-transfer':['assign'],'return-instructions':['return'],'transfer-traffic':['transferTraffic'],'transfer-account':['transferAccount'],'choose-account':['create'],'member-completion':['summarize'],complete:['complete'],review:['approve','return'],revision:['approve','return','freeze'],'freeze-edit':['freeze'],reassign:['assign'],restore:['close'],close:['close'],member:['assign']};const needs=actions[next.kind];const target='id' in next&&typeof next.id==='number'?data.briefs.find(b=>b.id===next.id):undefined;if(needs&&(!needs.some(p=>allowed(data,persona,p))||target&&!canActOnBrief(data,persona,target))){setNotice('אין הרשאה לפעולה זו.');return;}}
  if(next&&('id' in next)&&typeof next.id==='number'&&['approved-completion','view-member-completion'].includes(next.kind))setData(s=>s?markAssistantSurfaceSeen(s,persona,[next.id as number],'detail'):s);
  setRawModal(next);
 }
 function toast(t:string){setNotice(t);}
 if(!data)return <div className="opening"><Logo/><p>טוען את סביבת העבודה…</p></div>;
 if(!userActive(persona))return <div className="opening" dir="rtl"><p>המשתמש אינו פעיל.</p><a className="btn" href={adminHref()}>חזרה לניהול המערכת</a></div>;
 const can=(p:Permission)=>allowed(data,persona,p);
 const canBrief=(b:Brief,p:Permission)=>can(p)&&canActOnBrief(data,persona,b);
 const canReadOnly=(b:Brief)=>!canActOnBrief(data,persona,b);
 const currentProfile=data.organization!.users.find(u=>u.id===persona)!;
 const appearance=previewAppearance||currentProfile.appearance||DEFAULT_APPEARANCE;
 const dashboardStyle={['--bf-main-alpha' as string]:appearance.panelAlpha??.86,['--bf-rail-alpha' as string]:appearance.railAlpha??.86,backgroundColor:appearance.type==='color'?appearance.value:DEFAULT_APPEARANCE.value,backgroundImage:appearance.type==='image'?'url(\"'+appearanceImage(appearance.value)+'\")':undefined} as CSSProperties;
 const me=USERS[persona], brief=data.briefs.find(b=>b.id===selected&&visibleBrief(data,persona,b)),isWorker=user==='art'||user==='copy',memberId=userMember(persona),memberRole=data.members.find(m=>m.id===memberId)?.role||'ארט';
 const studioMembers=managedStudioMembers(data,persona),studioIds=new Set(studioMembers.map(m=>m.id));
 const studioRoles=(b:Brief)=>b.roles.filter(r=>STUDIO_ROLES.includes(r)&&(!b.assignees[r]||studioIds.has(b.assignees[r])));
 const studioWorkStatus=(b:Brief)=>studioScope!=='all'?memberStatus(b,studioScope):b.work;
 const showExtraOverview=canOverview&&extraOverview&&!isTraffic(persona)&&!isAccountManager&&!isStudioManager;
 const visible=data.briefs.filter(b=>visibleBrief(data,persona,b));
 const notificationBriefs=personaRole==='traffic'?visible.filter(b=>briefTraffic(b)===persona):visible;
 const ownMember=userMember(persona),studioPersonal=isStudioManager&&studioScope===ownMember,isDirector=userRole(persona)==='creativeDirector';
 const accountBriefs=showExtraOverview?visible.filter(b=>overviewBrief(data,persona,b)):studioPersonal?visible.filter(b=>Object.values(b.approverAssignments||{}).includes(ownMember)||Object.values(b.informedAssignments||{}).includes(ownMember)):isStudioManager?visible.filter(b=>studioScope==='all'||Object.values(b.assignees).includes(studioScope)):user==='traffic'?visible.filter(b=>scopedTraffic==='all'||briefTraffic(b)===scopedTraffic):user==='account'&&scopedAccount!=='all'?visible.filter(b=>briefAccount(b)===scopedAccount):visible;
 const active=accountBriefs.filter(b=>!b.splitIds?.length&&(b.stage==='active'||user==='traffic'&&b.stage==='placement')), drafts=accountBriefs.filter(b=>user==='account'&&b.stage==='draft'), pending=accountBriefs.filter(b=>!b.splitIds?.length&&(b.stage==='pending'||b.stage==='returned'||user==='account'&&b.stage==='placement')),done=accountBriefs.filter(b=>(b.stage==='completed'||isTraffic(persona)&&b.stage==='closed')&&!b.splitIds?.length);
 // Traffic: quick-fix requests (approve + assign) get their own folder, "קופה קטנה" (Yosi, 25.10).
 const isQuickBrief=(b:Brief)=>!!(b.quickFix||rowMeta(b).quickFix);const quickSplit=isTraffic(persona);const quickPending=quickSplit?pending.filter(isQuickBrief):[];const pendingMain=quickSplit?pending.filter(b=>!isQuickBrief(b)):pending;
 const unreadCount=isTraffic(persona)?unreadTrafficBriefs({...data,briefs:notificationBriefs},scopedTraffic,persona).filter(b=>b.stage==='pending').length:0;
 const unread=unreadCount>0;
 const activeRevisionCount=isTraffic(persona)?notificationBriefs.filter(b=>b.stage==='active'&&b.revision?.status==='pending').length:0;
 const completedUnreadCount=(scopedAccount==='all'?accountOwners:[scopedAccount]).reduce((total,account)=>total+unreadCompletedBriefs({...data,briefs:visible},account,account===persona?persona:can('overviewAct')?persona+':'+account:account).length,0);
 const returnedUnreadCount=(scopedAccount==='all'?accountOwners:[scopedAccount]).reduce((total,account)=>total+unreadReturnedBriefs({...data,briefs:visible},account,account===persona?persona:can('overviewAct')?persona+':'+account:account).length,0);
 const needsOwnSummary=(b:Brief)=>isWorker&&b.stage==='active'&&!b.frozen&&b.assignees[memberRole]===memberId&&roleStatus(b,memberRole)==='done'&&!currentMemberSummaries(b).some(summary=>summary.role===memberRole);
 const workerAttentionBriefs=isWorker?visible.filter(b=>pendingBriefAssignment(b,memberId)||memberReviewNeedsApproval(b,memberId)||needsOwnSummary(b)||b.stage==='active'&&b.updated&&Object.values(b.assignees).includes(memberId)&&!b.updateSeen?.includes(memberId)):[];
 const workerFolderUnread=(v:View)=>workerAttentionBriefs.some(b=>v===(Object.values(b.assignees).includes(memberId)?'active':'linked'));
 const folderUnread=(v:View)=>isWorker?workerFolderUnread(v):user==='traffic'?((v==='pending'&&unread)||(v==='active'&&activeRevisionCount>0)):user==='account'&&((v==='done'&&completedUnreadCount>0)||(v==='pending'&&returnedUnreadCount>0));
 const briefNotificationCount=isWorker?workerAttentionBriefs.length:user==='traffic'?unreadCount+activeRevisionCount:user==='account'?completedUnreadCount+returnedUnreadCount:0;
 const doneLabel=isTraffic(persona)?'בוצעו ונסגרו':'בריפים מבוצעים';
 const selectedWorkMember=focusMember(data,briefFocusSelection);
 const sharedTraffic=isTraffic(persona)&&scopedTraffic==='all';
 const planMember=selectedWorkMember||(isStudioManager&&studioScope!=='all'?studioScope:undefined)||(isWorker?memberId:undefined);
 const planRanks=sharedPlanRanks(data);
 const isLateBrief=(b:Brief)=>b.stage==='active'&&pastDeadlineDay(b.deadline)&&(planMember?memberStatus(b,planMember):b.work)!=='done';
const planBucket=(b:Brief)=>isLateBrief(b)?'באיחור':planMember?memberPlanDay(b,planMember):sharedPlanDay(b);planBucketRef.current=planBucket;
 const priorityMode=view==='active'&&group==='priority';
 const ownerGrouped=sharedTraffic&&['pending','done','closed'].includes(view);
 const dayNavigation=!ownerGrouped&&(priorityMode||(isWorker&&['active','linked'].includes(view)&&group==='priority')||(group==='deadline'&&['active','pending','linked'].includes(view)));
 const allowPriorityDrag=user==='traffic'&&can('priority')&&priorityMode&&!!planMember&&(sharedTraffic||isStudioManager);
 const priorityOwner=selectedWorkMember||(isStudioManager&&studioScope!=='all'?studioScope:undefined);
 const headerBriefCount=(items:Brief[])=>isTraffic(persona)&&view==='active'&&scopedTraffic!=='all'?items.filter(b=>b.stage==='active'&&briefTraffic(b)===scopedTraffic).length:items.length;
 const attention=personalAttention(notificationBriefs,persona).sort((a,b)=>Date.parse(b.message.time)-Date.parse(a.message.time));
 const myBriefs=isWorker&&!showExtraOverview?memberBriefs({...data,briefs:visible},memberId):accountBriefs;
 const personalTrafficList=isTraffic(persona)&&scopedTraffic!=='all'&&view==='active';
 // "הבריפים שלי / כל הבריפים" (Yosi, 25.10): all shows every brief in the system; other traffic's briefs are faded.
 const trafficOthersFaded=personalTrafficList&&trafficBriefVisibility==='all';
 const activePlanBriefs=isTraffic(persona)?(personalTrafficList?(trafficBriefVisibility==='mine'?visible.filter(b=>briefTraffic(b)===scopedTraffic):data.briefs):canOverview?visible:myBriefs):myBriefs;
 const base=view==='drafts'?drafts:view==='pending'?(quickOnly?quickPending:pendingMain):view==='done'?done:view==='closed'?accountBriefs.filter(b=>b.stage==='closed'):view==='linked'?visible.filter(b=>b.stage==='active'&&!b.splitIds?.length&&!Object.values(b.assignees).includes(memberId)):activePlanBriefs.filter(b=>b.stage==='active'&&!b.splitIds?.length||user==='traffic'&&b.stage==='placement'&&!b.splitIds?.length);
 const searchText=(b:Brief)=>`${displayBriefNumber(b)} ${b.client} ${b.title} ${USERS[briefAccount(b)].full} ${USERS[briefTraffic(b)].full} ${Object.values(b.assignees).map(id=>data.members.find(m=>m.id===id)?.name).join(' ')}`;
 // v2 brief rows (Figma Brief row 3866:1153): the traffic and traffic-manager dashboards on desktop; other personas keep the old row.
 const v2Rows=!isMobile;
 // "טראפיק: כולן" (shared dashboard only): filters the list, the folder boxes and the scope stay shared.
 const trafficOwners=[...new Set([...TRAFFICS,...base.map(briefTraffic)])].sort((a,b)=>USERS[a].full.localeCompare(USERS[b].full,'he'));
 const trafficFilterOn=sharedTraffic&&trafficFilter!=='all'&&trafficOwners.includes(trafficFilter as TrafficId)?trafficFilter:'all';
 const trafficMenuItems:PersonMenuItem[]=[{value:'all',label:'כולן',count:base.length,selected:trafficFilterOn==='all',divider:true,onSelect:()=>{setTrafficFilter('all');setExpanded([]);}},...trafficOwners.map(t=>({value:t,label:USERS[t].full,person:{image:v2Photo(t)},count:base.filter(b=>briefTraffic(b)===t).length,selected:trafficFilterOn===t,onSelect:()=>{setTrafficFilter(t);setExpanded([]);}}))];
 // Transfer from the row icon (traffic manager): no confirm step, an undo toast instead.
 const transferBrief=(id:number,target:TrafficId)=>{const before=data.briefs.find(x=>x.id===id);setTransferPop(null);if(!before)return;try{update(s=>transferTraffic(s,id,target,persona));}catch(error){toast(error instanceof Error?error.message:'ההעברה לא הצליחה');return;}
  setUndoToast({key:Date.now(),message:'הבריף הועבר ל'+USERS[target].full,undo:()=>{update(s=>({...s,briefs:s.briefs.map(x=>x.id===id?before:x)}));setUndoToast(null);}});};
 // A search with no result in this list points to the lists where the brief is.
 const searchElsewhere=search.trim()?([['active',activePlanBriefs.filter(b=>b.stage==='active'&&!b.splitIds?.length)],['pending',pending],['done',done]] as [View,Brief[]][]).filter(([v])=>v!==view).map(([v,list])=>[v,list.filter(b=>searchText(b).includes(search)).length] as [View,number]).filter(([,n])=>n>0):[];
 const filtered=base.filter(b=>(deptFilter==='all'||rowMeta(b).dept===deptFilter)&&(trafficFilterOn==='all'||briefTraffic(b)===trafficFilterOn)&&matchesBriefFocus(data,b,briefFocusSelection)&&(type==='all'||b.department===type||b.department==='combined')&&(view!=='active'||statuses.includes(b.frozen?'waiting':selectedWorkMember&&Object.values(b.assignees).includes(selectedWorkMember)?memberStatus(b,selectedWorkMember):isStudioManager?studioWorkStatus(b):b.work))&&`${displayBriefNumber(b)} ${b.client} ${b.title} ${USERS[briefAccount(b)].full} ${USERS[briefTraffic(b)].full} ${Object.values(b.assignees).map(id=>data.members.find(m=>m.id===id)?.name).join(' ')}`.includes(search)).sort((a,b)=>['done','closed'].includes(view)?completionTime(b)-completionTime(a)||b.id-a.id:group==='deadline'?a.deadline.localeCompare(b.deadline):selectedWorkMember?compareMemberPriority(data,selectedWorkMember,a,b):isStudioManager&&studioScope!=='all'?compareMemberPriority(data,studioScope,a,b):isWorker?compareMemberPriority(data,memberId,a,b):compareSharedPlan(planRanks,a,b));
 const groups:Record<string,Brief[]>={};for(const b of filtered){const name=ownerGrouped?USERS[briefTraffic(b)].full:isWorker?(group==='deadline'?dayGroup(b.deadline):planBucket(b)):group==='client'?b.client:group==='member'?Object.values(b.assignees).map(id=>data.members.find(m=>m.id===id)?.name).filter(Boolean).join(' · ')||'טרם שובץ':group==='account'?USERS[briefAccount(b)].full:group==='traffic'?USERS[briefTraffic(b)].full:priorityMode?planBucket(b):group==='deadline'&&view!=='done'?dayGroup(b.deadline):view==='active'?'לפי עדיפות':view==='pending'?(isStudioManager?'בטיפול הטראפיק':'מחכים לאישור'):view==='done'?doneLabel:'ארכיון';(groups[name]??=[]).push(b);}
 const listDays=group==='priority'?PLAN_DAYS:PRIORITY_BUCKETS;
 if(dayNavigation)for(const bucket of listDays)groups[bucket]??=[];
 if(dayNavigation&&group==='priority')groups['באיחור']??=[];
 const dayOptions=[...(group==='priority'||groups['באיחור']?.length||briefDay==='באיחור'?['באיחור']:[]),...listDays];
 const dayTitle=(day:string)=>group==='deadline'||day==='באיחור'?day:(selectedWorkMember||isWorker?'משימות ל':'מתוכנן ל')+(day==='בהמשך'?'המשך':day);
 if(!ownerGrouped&&!isWorker&&group==='member'){
  for(const key of Object.keys(groups))delete groups[key];
  for(const b of filtered){const ids=[...new Set(Object.values(b.assignees).filter(id=>!!id&&(!isStudioManager||studioIds.has(id))))];for(const id of ids.length?ids:['unassigned-'+(b.department==='studio'?'studio':'creative')])(groups[id]??=[]).push(b);}
  for(const [id,items] of Object.entries(groups))items.sort((a,b)=>compareMemberPriority(data,id,a,b));
 }
 const memberCategory=(id:string)=>{const role=data.members.find(m=>m.id===id)?.role;return id==='unassigned-studio'||STUDIO_ROLES.includes(role||'')||role==='מנהלת הסטודיו'?'סטודיו':'קריאייטיב';};
 function reorder(from:number,to:number,owner?:string){
  if(!allowPriorityDrag||!owner)return;
  try{update(s=>{const target=s.briefs.find(b=>b.id===to);if(!target||from===to)return s;const queue=memberQueue(s,owner,memberPlanDay(target,owner)),fromIndex=queue.findIndex(b=>b.id===from),targetIndex=queue.findIndex(b=>b.id===to);const beforeId=fromIndex>=0&&fromIndex<targetIndex?queue[targetIndex+1]?.id:to;return placeMemberBrief(s,owner,from,{date:memberPlanDate(target,owner),beforeId},persona,sharedTraffic);});toast('השיבוץ ברשימת העובד עודכן.');}catch(e){toast((e as Error).message);}
  setDragged(null);setOver(null);
 }
 function moveToBucket(id:number,bucket:PlanDay,owner?:string){
  if(!allowPriorityDrag||!owner)return;
  try{update(s=>placeMemberBrief(s,owner,id,{date:dateForPlanDay(bucket)},persona,sharedTraffic));setBriefDay(bucket);toast('הבריף שובץ ל'+bucket+' ברשימת העובד.');}catch(e){toast((e as Error).message);}
  setDragged(null);setOver(null);
 }
 function rowDropTarget(x:number,y:number,owner?:string):{id:number}|{bucket:PlanDay}|null{
  const element=document.elementFromPoint(x,y),row=element?.closest<HTMLElement>('[data-brief-id]');
  if(row&&row.dataset.dragOwner===(owner||''))return {id:Number(row.dataset.briefId)};
  const bucket=element?.closest<HTMLElement>('[data-drop-bucket]');
  if(bucket&&bucket.dataset.dragOwner===(owner||''))return {bucket:bucket.dataset.dropBucket as PlanDay};
  return null;
 }
 function dragRow(event:React.PointerEvent<HTMLDivElement>){
  const drag=rowDrag.current;if(!drag)return;
  if(!drag.active){
   if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6)return;
   drag.active=true;suppressRowClick.current=true;event.currentTarget.setPointerCapture(event.pointerId);setDragged(drag.id);setDraggedMember(drag.owner);
  }
  event.preventDefault();
  const target=rowDropTarget(event.clientX,event.clientY,drag.owner);setOver(target&&'id' in target?target.id:null);
  const list=event.currentTarget.closest<HTMLElement>('.brief-list');
  if(list){const rect=list.getBoundingClientRect();if(event.clientY<rect.top+35)list.scrollTop-=18;else if(event.clientY>rect.bottom-35)list.scrollTop+=18;}
 }
 function finishRowDrag(event:React.PointerEvent<HTMLDivElement>,cancel=false){
  const drag=rowDrag.current;rowDrag.current=null;if(!drag?.active)return;
  event.preventDefault();if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
  if(!cancel){const target=rowDropTarget(event.clientX,event.clientY,drag.owner);if(target&&'id' in target&&target.id!==drag.id)reorder(drag.id,target.id,drag.owner);else if(target&&'bucket' in target)moveToBucket(drag.id,target.bucket,drag.owner);}
  setDragged(null);setDraggedMember(undefined);setOver(null);
 }
 function acknowledge(b:Brief){try{update(s=>acknowledgeBriefAssignment(s,b.id,persona));toast('קבלת הבריף אושרה ונשלחה הודעה לטראפיק');}catch(e){toast((e as Error).message);}}
 function changeWork(b:Brief,status:WorkStatus){if(b.frozen||b.stage!=='active'||b.assignees[memberRole]!==memberId)return;if(!can(status==='working'?'start':'finish')){toast('אין הרשאה לשינוי הסטטוס.');return;}update(s=>setMemberWorkStatus(s,b.id,memberId,status));toast('הסטטוס שלך עודכן אצל הטראפיק והתקציבאי/ת');}
 function openBrief(id:number){
  const target=data!.briefs.find(b=>b.id===id);if(!target||!visibleBrief(data!,persona,target)){toast('הבריף אינו בתחום הגישה שלך.');return;}
  setData(s=>s?markAssistantSurfaceSeen(s,persona,[id],'detail'):s);
  const opener=document.activeElement as HTMLElement;
  briefTrail.current.push({id:selected,panel:mobilePanel,narrow,layer:modalLayers.length-1,opener,scrolls:Array.from(document.querySelectorAll<HTMLElement>('.brief-list,.team-list,.modal-scroll,.traffic-brief-scroll,.inbox-scroll,.assistant-scroll')).filter(node=>node.getClientRects().length>0).map(node=>({node,top:node.scrollTop}))});
  briefOpener.current=opener;setMobilePanel('briefs');setSelected(id);
  let prompt:Modal=null;
  if(isWorker&&target.updated&&!target.updateSeen?.includes(memberId)&&Object.values(target.assignees).includes(memberId))prompt={kind:'read-update',id};
  if(!modal&&user==='traffic'&&(canBrief(target,'approve')||canBrief(target,'return'))&&target.revision?.status==='pending')prompt={kind:'revision',id};
  if(modal)setModalLayers(layers=>[...layers,prompt]);else if(prompt)setRawModal(prompt);
 }

 function locateBrief(id:number){
  const target=data!.briefs.find(b=>b.id===id&&visibleBrief(data!,persona,b));
  if(!target){toast('הבריף אינו בתחום הגישה שלך.');return;}
  if(target.splitIds?.length){openBrief(id);return;}
  const destination:View=target.stage==='closed'?'closed':target.stage==='completed'?'done':
   target.stage==='pending'||target.stage==='returned'||target.stage==='placement'&&user==='account'?'pending':
   isWorker&&target.stage==='active'&&!Object.values(target.assignees).includes(memberId)?'linked':'active';
  if(isWorker&&!['active','linked','done'].includes(destination)){openBrief(id);return;}
  if(isTrafficManager)setTrafficScope(briefTraffic(target));
  else if(user==='traffic'&&scopedTraffic!==briefTraffic(target)&&canOverview)setTrafficScope('all');
  if(isAccountManager)setAccountScope(briefAccount(target));
  if(isStudioManager)setStudioScope('all');
  setExtraOverview(user==='account'&&!isAccountManager&&briefAccount(target)!==persona&&canOverview);
  navigate(destination,briefAccount(target),briefTraffic(target));
  setData(s=>s?markAssistantSurfaceSeen(s,persona,[id],'detail'):s);
  setBriefFocus({id,token:Date.now()});
 }

 function openEdit(b?:Brief){if(!(b?canBrief(b,'edit'):can('create'))){toast('אין הרשאה לפעולה זו.');return;}if(!b&&scopedAccount==='all'){setModal({kind:'choose-account'});return;}const fresh=b??{...newBrief(data!.nextId),briefNumber:'',accountId:scopedAccount as AccountId};const saved=data!.briefs.some(x=>x.id===fresh.id);if(!saved||fresh.stage==='draft'&&fresh.round===1){setModal({kind:'brief-wizard',draft:structuredClone(fresh),existing:saved});return;}setModal({kind:'edit',draft:structuredClone(b?.stage==='active'?revisionDraft(b):fresh)});}
 function openNewFor(owner:AccountId){openEdit({...newBrief(data!.nextId),briefNumber:'',accountId:owner});}
 function selectTrafficScope(owner:TrafficScope){if(owner==='all'&&!canOverview)return;setTrafficBriefVisibility('mine');setTrafficScope(owner);navigate('active',scopedAccount,owner);}
 function selectStudioScope(id:string){if(id==='all'&&!canOverview)return;setStudioScope(id);navigate('active');}
 function selectAccountScope(owner:AccountScope){if(owner==='all'&&!canOverview)return;setAccountScope(owner);navigate('active',owner);}
 function message(id:number,text:string,recipient:string,replyTo?:string){if(!data!.briefs.some(b=>b.id===id&&canBrief(b,'comment'))){toast('אין הרשאה לכתיבת הודעות.');return;}update(s=>sendMessage(s,id,persona,recipient,text,replyTo));toast(recipient==='all'?'ההודעה נוספה לצ׳אט הבריף':recipient==='everyone'?'ההודעה נשלחה להתייחסות של כל משתתפי הבריף':recipient.startsWith('group:')?'ההודעה נשלחה להתייחסות של '+recipient.slice(6).split(',').length+' נמענים':`ההודעה נשלחה להתייחסות של ${USERS[recipient as UserId]?.name||data!.members.find(m=>m.id===recipient)?.name||recipient}`);}
 const profile=<UserSwitcher organization={data.organization!} current={persona} onSelect={switchUser}><button className="profile" aria-label="החלפת משתמש"><Avatar id={persona}/><span>{me.name} · {personRole(me.role)}</span><ChevronDown size={14}/></button></UserSwitcher>;
 const gx=(m:string,f:string)=>addressesAsFemale(USERS[user]?.full||'',user)?f:m;
 CURRENT_VIEWER=user;
 const studioPill=(b:Brief)=>b.studioReview&&b.studioReview.status!=='approved'&&!(isWorker&&b.studioReview.status==='pending')?<Pill icon={b.studioReview.status==='pending'?'approval':undefined} className={b.studioReview.status==='pending'?'dark':'red studio-review-corrections'} onClick={()=>setModal(b.studioReview?.reviewer!==memberId&&b.studioReview?.status==='pending'?{kind:'approval-info',id:b.id,source:'studio'}:{kind:'studio-review',id:b.id})}>{b.studioReview.status==='pending'?(b.studioReview?.reviewer===memberId?'אישור הבריף':'מחכים לאישור'):'יש תיקונים'}</Pill>:null;
 const missingTeamSummaries=missingSummaryRoles;
 const summaryWaitPill=(b:Brief)=>{const missing=missingTeamSummaries(b);return isTraffic(persona)&&canHandleTraffic(b,persona)&&view==='active'&&missing.length>0&&b.studioReview?.status!=='pending'?<Pill icon="approval" className="dark" title="לא כולם סיכמו" onClick={()=>setModal({kind:'approval-info',id:b.id,source:'summary'})}>ממתין לסיכומי ביצוע</Pill>:null;};
 const hasUpdate=(b:Brief)=>b.updated&&(!isWorker||Object.values(b.assignees).includes(memberId)&&!b.updateSeen?.includes(memberId));
 // Brief approved with roles or approvers still unassigned: traffic can assign from the row, account management sees it as info.
 const missingAssignment=(b:Brief)=>['active','placement'].includes(b.stage)&&!b.splitIds?.length?[...b.roles.filter(r=>!b.assignees[r]),...(b.approvers||[]).filter(r=>!['טראפיק','תקציבאי/ת'].includes(r)&&!b.approverAssignments?.[r]).map(r=>'מאשר: '+r)]:[];
 const approvalIcon=(b:Brief)=>{const role=myApprovalRole(b,persona);return role?<RowTip label={'אישור הבריף'}><button type="button" className="row-task-card is-new" aria-label={'אישור הבריף'} onClick={e=>{e.stopPropagation();setModal({kind:'approval',id:b.id,role});}}><span className="pastel-icon pastel-icon-task" aria-hidden="true"/></button></RowTip>:null;};
 const approvalWaitPill=(b:Brief)=>!isWorker&&b.stage==='active'&&!myApprovalRole(b,persona)&&Object.values(b.approvals||{}).some(a=>a.status==='pending')?<Pill className="approval-wait">ממתין לאישור</Pill>:null;
 const taskIcon=(b:Brief)=>isWorker&&b.stage==='active'&&b.assignees[memberRole]===memberId?<RowTip label="מה הסיפור?" className="rh-task"><button type="button" className={'row-task-card'+(pendingBriefAssignment(b,memberId)?' is-new':'')} aria-label="כרטיס משימה" onClick={e=>{e.stopPropagation();setModal({kind:'task',id:b.id});}}><AnimatedIcon name="briefs" className="pastel-icon-briefs"/></button></RowTip>:null;
 const missingIcon=(b:Brief)=>{const miss=missingAssignment(b);if(!miss.length||!(user==='traffic'||user==='account'))return null;const label='חסר מישהו';const roleOnly=b.roles.filter(r=>!b.assignees[r]);const act=user==='traffic'&&canBrief(b,'assign');
  return <button type="button" className={'row-missing-assignment'+(act?'':' is-info')} aria-label={label} title={label} data-tip={label} onClick={act?()=>setModal({kind:'complete-assign',id:b.id}):undefined} tabIndex={act?0:-1}><span className="pastel-icon pastel-icon-missing" aria-hidden="true"/></button>;};
 const revisionButton=(b:Brief)=>view==='active'&&b.stage==='active'&&b.revision&&(isTraffic(persona)?revisionNeedsApproval(b):user==='account')?<>{b.revision.status==='pending'&&<Pill icon="revision-alert" className="revision-awaiting" title={user==='traffic'?'עדכון מחכה לך':'מחכים לטראפיק'} onClick={()=>canReadOnly(b)||isStudioManager||user==='traffic'&&b.revision?.status==='draft'?openBrief(b.id):user==='traffic'?setModal({kind:b.revision?.status==='returned'?'return-instructions':'revision',id:b.id}):openEdit(b)}>עדכון לבריף - ממתין לאישור הטראפיק</Pill>}{b.revision.status!=='pending'&&<Pill icon={b.revision.status==='returned'?'returned':undefined} title={b.revision.status==='returned'?'מחכים להשלמות':undefined} className={b.revision.status==='returned'?'red row-needs-completion':'dark'} onClick={()=>canReadOnly(b)||user==='traffic'&&b.revision?.status==='draft'?openBrief(b.id):user==='traffic'?setModal({kind:'return-instructions',id:b.id}):openEdit(b)}>{b.revision.status==='returned'?'ממתין להשלמות':'טיוטת עדכון'}</Pill>}</>:null;
 const statusPill=(b:Brief)=>isWorker&&b.stage==='active'&&!b.frozen&&hasUpdate(b)?<Pill icon="update" className="brief-update-alert" title="הבריף עודכן" onClick={()=>setModal({kind:'read-update',id:b.id})}>הבריף עודכן</Pill>:<Pill icon={b.frozen?'pause':undefined} title={b.frozen?'בהקפאה':undefined} className={'row-stage-status '+(b.frozen?'dark':b.stage==='returned'?'red':hasUpdate(b)?'dark':'muted')} onClick={b.frozen?()=>setModal({kind:'freeze-info',id:b.id}):isWorker&&hasUpdate(b)?()=>setModal({kind:'read-update',id:b.id}):undefined}>{b.frozen?'הבריף מוקפא':b.stage!=='active'?STAGES[b.stage]:hasUpdate(b)?'הבריף עודכן':'מאושר לעבודה'}</Pill>;
 const approvalPill=(b:Brief)=>view!=='pending'&&user!=='traffic'&&!isWorker&&(b.stage==='pending'||b.stage==='placement'||b.revision?.status==='pending'&&user!=='account')?<Pill icon="approval" className="dark" title={b.stage==='placement'?'מחכים לאישור שיבוץ':'מחכים לאישור'} onClick={b.stage==='placement'?undefined:()=>setModal({kind:'approval-info',id:b.id,source:'traffic'})}>{b.stage==='placement'?'ממתין לאישור שיבוץ':'ממתין לאישור'}</Pill>:null;
 const approvedSummaryButton=(b:Brief)=>(user==='account'||user==='traffic')&&['completed','closed'].includes(b.stage)&&b.completion?<Pill icon="summary-view" className="dark" title="סיכום ביצוע" onClick={()=>setModal({kind:'approved-completion',id:b.id})}>סיכום ביצוע</Pill>:null;
 const summaryButton=(b:Brief)=>needsOwnSummary(b)?<RowTip label="מחכים לסיכום ביצוע"><button type="button" className="row-task-card is-new row-summary-alert" aria-label="נדרש סיכום ביצוע" onClick={e=>{e.stopPropagation();setModal({kind:'member-completion',id:b.id,role:memberRole});}}><span className="pastel-icon pastel-icon-task" aria-hidden="true"/></button></RowTip>:null;
 // Chat icon on every row: opens the brief chat over the list; a red dot marks a message waiting for the viewer.
 const rowChat=(b:Brief)=>{const waiting=attention.filter(a=>a.brief.id===b.id).sort((x,y)=>Date.parse(x.message.time)-Date.parse(y.message.time))[0];return <RowTip label={waiting?'הודעה חדשה':'צ׳אט'} className="rh-chat"><button type="button" className={'row-chat-button'+(waiting?' has-pending':'')} aria-label={(waiting?'יש לך הודעה · ':'צ׳אט הבריף · ')+b.title} onClick={e=>{e.stopPropagation();setChatPop({id:b.id,focus:waiting?.message.summaryRef?.chatId||waiting?.message.id});}}>{waiting?<AnimatedIcon key="chat-more" name="chat-more" className="pastel-icon-chat chat-waiting-icon" loop={1700}/>:<AnimatedIcon key="chat" name="chat" className="pastel-icon-chat"/>}</button></RowTip>;};
 const deadline=(b:Brief)=>{const late=pastDeadlineDay(b.deadline)&&b.stage!=='completed'&&b.stage!=='closed';const dueToday=late||dayGroup(b.deadline)==='היום';return <Pill className={'brief-deadline '+(dueToday?'red':'yellow')+(late?' is-late':'')}><AnimatedIcon name="clock" className={'brief-status-symbol deadline-anim'+(dueToday?' is-due':'')}/>{late?<span className="deadline-label" title={deadlineText(b.deadline)}>{lateText(b.deadline)}</span>:<DeadlineLabel value={b.deadline}/>}</Pill>;};
 const briefDrawer=(b:Brief)=><div className="brief-details"><div className="design-owner-card"><div className="brief-owner-names"><Avatar id={briefAccount(b)}/><strong>{USERS[briefAccount(b)].full}</strong><span aria-hidden="true">·</span><span className="crew-role">{isFemaleName(USERS[briefAccount(b)].full)?"תקציבאית":"תקציבאי"}</span></div><p>{b.task}</p><div className="design-owner-actions"><span className="owner-traffic">{USERS[briefTraffic(b)].full} · טראפיק</span><button className="owner-open-brief motion-fill" onClick={()=>openBrief(b.id)}>מעבר לבריף</button>{isAccountManager&&canBrief(b,'transferAccount')&&<button className="text-link" onClick={()=>setModal({kind:'transfer-account',id:b.id})}>שינוי שיבוץ</button>}</div></div><p className="mobile-detail-meta">בריף {displayBriefNumber(b)} · {DEPTS[b.department]} · סבב {b.round}</p><p>{b.task}</p><CrewStatus readOnly={canReadOnly(b)} reassignRoles={isStudioManager?studioRoles(b):undefined} brief={b} members={data.members} user={persona} onViewSummary={role=>setModal({kind:'view-member-completion',id:b.id,role})} onSummary={role=>setModal({kind:'member-completion',id:b.id,role})} onWorkChange={status=>changeWork(b,status)} onAcknowledge={()=>acknowledge(b)} onReassign={role=>setModal({kind:'complete-assign',id:b.id,role})} onRemind={isTraffic(persona)&&canHandleTraffic(b,persona)&&!canReadOnly(b)?(kind,memberId)=>setModal({kind:'reminder',id:b.id,reminder:kind,memberId}):undefined}/><div className="detail-bottom"><span>{'תקציבאי/ת: '+USERS[briefAccount(b)].full+' · טראפיק: '+USERS[briefTraffic(b)].full}</span><div className="detail-brief-links">{isTrafficManager&&canBrief(b,'transferTraffic')&&<button className="text-link" onClick={()=>setModal({kind:'transfer-traffic',id:b.id})}>העברה לטראפיקית</button>}<button className="text-link" onClick={()=>openBrief(b.id)}>לבריף המלא <ArrowLeft size={14}/></button></div></div>{b.frozen&&<ReadField label="בריף מוקפא · הנחיות מהטראפיק" value={b.freezeReason||'יש לפנות לטראפיק לקבלת הנחיות'}/>} {b.feedback&&<p className="feedback">{b.feedback}</p>}{b.stage==='closed'&&!b.frozen&&user==='account'&&canBrief(b,'close')&&<button className="btn" onClick={()=>setModal({kind:'restore',id:b.id})}>החזר להמשך עבודה</button>}{b.stage==='completed'&&<div className="done-row-foot">{!b.frozen&&user==='account'&&canBrief(b,'close')?<div className="row-actions done-row-actions"><button className="btn dark" onClick={()=>setModal({kind:'close',id:b.id})}>סגירת בריף</button><button className="btn" onClick={()=>openEdit(nextRound(b,persona))}>המשך עבודה</button></div>:<span/>}<ClosedBy brief={b}/></div>}</div>;
 const toggleRow=(b:Brief,card:HTMLElement|null)=>{const other=document.querySelector<HTMLElement>('.brief-card:has(>.brief-details)');const closing=expanded.includes(b.id);smoothToggle(closing?[card]:[card,other!==card?other:null],()=>setExpanded(s=>s.includes(b.id)?[]:[b.id]),closing);};
 // v2 row icons for the traffic dashboards: the same states and actions as the old row, drawn as Figma's row icons.
 const v2Icons=(b:Brief):BriefRowIcon[]=>{
  const icons:BriefRowIcon[]=[];const add=(icon:BriefRowIcon|false|null|undefined)=>{if(icon)icons.push(icon);};
  const waiting=attention.filter(a=>a.brief.id===b.id).sort((x,y)=>Date.parse(x.message.time)-Date.parse(y.message.time))[0];
  add({name:'chat',label:waiting?'הודעה חדשה':'צ׳אט הבריף',unread:!!waiting,onClick:()=>setChatPop({id:b.id,focus:waiting?.message.summaryRef?.chatId||waiting?.message.id})});
  // Transfer (traffic manager only), always visible: opens the picker under the icon.
  if(isTrafficManager&&canBrief(b,'transferTraffic'))add({name:'transfer',label:'העברה לטראפיק',expanded:transferPop?.id===b.id,noLabel:transferPop?.id===b.id,onClick:e=>{const r=(e.currentTarget.querySelector('.bv2-row-slot')||e.currentTarget).getBoundingClientRect();setTransferPop(t=>t?.id===b.id?null:{id:b.id,left:r.left+r.width/2,top:r.bottom});}});
  if(isStudioManager&&canBrief(b,'assign')&&b.stage==='active'&&studioRoles(b).length>0)add({name:'transfer',label:'העברת עבודה',onClick:()=>studioRoles(b).length===1?setModal({kind:'reassign',id:b.id,role:studioRoles(b)[0]}):setModal({kind:'studio-transfer',id:b.id})});
  if(b.frozen)add({name:'pause',label:'בריף מוקפא',onClick:()=>setModal({kind:'freeze-info',id:b.id})});
  else if(b.stage==='pending'&&user==='traffic'&&canBrief(b,'approve'))add({name:'assign',label:'לשיבוץ',onClick:()=>setModal({kind:'review',id:b.id})});
  else if(b.stage==='returned')add({name:'hourglass',tone:'accent',label:'מחכים להשלמות',onClick:canBrief(b,'return')?()=>setModal({kind:'return-instructions',id:b.id}):()=>openBrief(b.id)});
  if(user==='traffic'&&canHandleTraffic(b,persona)&&returnedFromCompletion(b))add({name:'alert',label:'חזר מהשלמות'});
  if(b.stage==='placement'&&!b.frozen&&user==='traffic'&&canBrief(b,'approve'))add({name:'approve',label:'אישור שיבוץ',onClick:()=>setModal({kind:'review',id:b.id})});
  if(['completed','closed'].includes(b.stage)&&b.completion&&!(user==='account'&&view==='done'))add({name:'summary',label:'סיכום ביצוע',onClick:()=>setModal({kind:'approved-completion',id:b.id})});
  if(canBrief(b,'complete')&&b.stage==='active'&&b.work==='done'&&!b.frozen&&!b.splitIds?.length)add({name:'pencil',label:'סגירת בריף',onClick:()=>setModal({kind:'complete',id:b.id})});
  if(view==='active'&&b.stage==='active'&&b.revision&&revisionNeedsApproval(b)){const r=b.revision;
   if(r.status==='pending')add({name:'alert',label:'עדכון חדש',onClick:()=>canReadOnly(b)?openBrief(b.id):setModal({kind:'revision',id:b.id})});
   else add({name:r.status==='returned'?'hourglass':'pencil',tone:r.status==='returned'?'accent':undefined,label:r.status==='returned'?'ממתין להשלמות':'טיוטת עדכון',onClick:()=>canReadOnly(b)||r.status==='draft'?openBrief(b.id):setModal({kind:'return-instructions',id:b.id})});}
  if(b.studioReview&&b.studioReview.status!=='approved')add(b.studioReview.status==='pending'?{name:'hourglass',label:'ממתין לאישור',onClick:()=>setModal({kind:'approval-info',id:b.id,source:'studio'})}:{name:'alert',tone:'accent',label:'יש תיקונים',onClick:()=>setModal({kind:'studio-review',id:b.id})});
  if(canHandleTraffic(b,persona)&&view==='active'&&missingTeamSummaries(b).length>0&&b.studioReview?.status!=='pending')add({name:'summary-missing',label:'חסרים סיכומים',onClick:()=>setModal({kind:'approval-info',id:b.id,source:'summary'})});
  if(b.stage==='active'&&!myApprovalRole(b,persona)&&Object.values(b.approvals||{}).some(a=>a.status==='pending'))add({name:'hourglass',label:'ממתין לאישור'});
  const role=myApprovalRole(b,persona);if(role)add({name:'approve',label:'אישור בריף',onClick:()=>setModal({kind:'approval',id:b.id,role})});
  const miss=missingAssignment(b);if(miss.length&&!isWorker&&user!=='account'){const act=canBrief(b,'assign');add({name:'missing',label:'חסר איש צוות',onClick:act?()=>setModal({kind:'complete-assign',id:b.id}):undefined});}
  // Team member (Figma D3): own task, receipt, update and the summary review.
  if(isWorker){
   if(pendingBriefAssignment(b,memberId))add({name:'approve',label:'אישור קבלה',onClick:()=>acknowledge(b)});
   if(memberReviewNeedsApproval(b,memberId))add({name:'approve',label:'בדיקת סיכום',onClick:()=>setModal({kind:'studio-review',id:b.id})});
   if(b.stage==='active'&&!b.frozen&&hasUpdate(b))add({name:'alert',label:'בריף עודכן',onClick:()=>setModal({kind:'read-update',id:b.id})});
   if(needsOwnSummary(b))add({name:'task',label:'לכתיבת סיכום',onClick:()=>setModal({kind:'member-completion',id:b.id,role:memberRole})});
  }
  // Account manager: edit, returned, draft delete; next step only on executed briefs (Figma D2b).
  if(user==='account'){
   if(b.stage==='returned'&&canBrief(b,'edit'))add({name:'hourglass',tone:'accent',label:'ממתין להשלמות',onClick:()=>openEdit(b)});
   if(canBrief(b,'edit')&&['draft','pending','returned','active'].includes(b.stage))add({name:'pencil',label:'עריכת בריף',onClick:()=>openEdit(b)});
   if(b.stage==='draft'&&canBrief(b,'edit'))add({name:'delete',label:'מחיקת טיוטה',onClick:()=>setModal({kind:'delete-draft',id:b.id})});
   if(b.stage==='completed'&&!b.frozen&&canBrief(b,'close'))add({name:'next',label:'מה הלאה?',expanded:rowPop?.kind==='next'&&rowPop.id===b.id,noLabel:rowPop?.id===b.id,onClick:e=>{const r=(e.currentTarget.querySelector('.bv2-row-slot')||e.currentTarget).getBoundingClientRect();setRowPop(t=>t?.kind==='next'&&t.id===b.id?null:{kind:'next',id:b.id,left:r.left+r.width/2,top:r.bottom});}});
  }
  if(linkedIds(b).length>1)add({name:'link',label:'בריפים מקושרים',expanded:rowPop?.kind==='link'&&rowPop.id===b.id,noLabel:rowPop?.id===b.id,onClick:e=>{const r=(e.currentTarget.querySelector('.bv2-row-slot')||e.currentTarget).getBoundingClientRect();setRowPop(t=>t?.kind==='link'&&t.id===b.id?null:{kind:'link',id:b.id,left:r.left+r.width/2,top:r.bottom});}});
  return icons;
 };
 const workerStatus=(b:Brief)=>isWorker&&view!=='linked'&&b.stage==='active'&&!b.frozen&&!pendingBriefAssignment(b,memberId)&&b.roles.some(r=>b.assignees[r]===memberId)?<span className="fd-row-status" onClick={e=>e.stopPropagation()}><RowStatusMenu status={memberStatus(b,memberId)} onChange={st=>changeWork(b,st)} onFinish={()=>setModal({kind:'member-completion',id:b.id,role:b.roles.find(r=>b.assignees[r]===memberId)!})}/></span>:null;
 // Figma Brief drawer (D2 4463:24958): account card first (right), then one card per role; f6f6f6 tray, white cards.
 const v2Drawer=(b:Brief)=>{const acc=briefAccount(b),m=rowMeta(b),ai=(x:string)=>x.replace(/AI/g,'AI\u200F');
  return <BriefDrawer>
   <AccountDrawerCard person={{name:USERS[acc].full,role:genderRole(USERS[acc].full,'תקציבאי/ת'),image:v2Photo(acc)}}
    details={[{label:'מס בריף',value:displayBriefNumber(b)},{label:'נושא',value:b.topic||b.title},{label:'פעולות',value:ai(m.action)}]}
    aside={[{label:'',value:ai(`${m.dept} · סבב ${b.round}${b.directions?` · כיוונים: ${b.directions}`:''}`)},{label:'טראפיק',value:USERS[briefTraffic(b)].full},{label:'הערות',value:b.feedback?.trim()||'אין הערות'}]}
    onOpenBrief={()=>openBrief(b.id)}/>
   {b.roles.map(role=>{const id=b.assignees[role],person=data.members.find(x=>x.id===id),st=roleStatus(b,role),t=crewTimes(b,id,role,st);
    return <TeamDrawerCard key={role} person={{name:person?.name||'טרם שובץ',role:b.roleLabels?.[role]||personRole(role),image:id?v2Photo(memberUser(id)):null}}
     status={b.frozen?'waiting':!id?'waiting':st} statusLabel={b.frozen?'מוקפא':!id?'טרם שובץ':undefined} compact={b.roles.length>2}
     assignedAt={t.assigned} startedAt={t.start} finishedAt={t.finish}
     onSwap={isTraffic(persona)&&canBrief(b,'assign')?()=>setModal({kind:'complete-assign',id:b.id,role}):undefined}/>;})}
  </BriefDrawer>;};
 const v2Card=(b:Brief,owner:string|undefined,order:Brief[],displayIndex?:number)=>{
  const exp=expanded.includes(b.id),canSort=allowPriorityDrag&&!!owner&&canPlanMember(data,persona,b,owner,sharedTraffic);
  const status:BriefRowStatus=b.frozen?'waiting':b.stage==='active'?(b.work==='done'?'done':b.work==='working'?'working':'waiting'):b.stage==='completed'?'done':'waiting';
  const finished=['completed','closed'].includes(b.stage),late=pastDeadlineDay(b.deadline)&&!finished;
  const text=finished?plainDeadline(b.deadline):deadlineText(b.deadline),cut=text.lastIndexOf(', ');
  const doneAt=finished?(b.completion?.finishedAt||b.history.at(-1)?.time):undefined,doneDate=doneAt&&!isNaN(Date.parse(doneAt))?`${String(new Date(doneAt).getDate()).padStart(2,'0')}.${String(new Date(doneAt).getMonth()+1).padStart(2,'0')}`:'';
  const deadline=finished&&doneDate?{day:'הוגש '+doneDate,time:''}:late?{day:'באיחור',time:b.deadline.slice(11,16),title:lateText(b.deadline)}:cut>0?{day:text.slice(0,cut),time:text.slice(cut+2)}:{day:text,time:''};
  const ownerId=briefTraffic(b),meta=rowMeta(b);
  return <article key={b.id} data-brief-id={b.id} data-drag-owner={owner||''} className={`brief-card bv2-brief-card ${briefFocus?.id===b.id?'brief-jump-target':''} ${view==='pending'?'brief-pending-view':''} ${dragged===b.id?'row-dragging':''} ${user==='traffic'&&view==='pending'&&newPendingIds.includes(b.id)?'new-pending':''} ${b.stage==='placement'?'placement-pending':''} ${over===b.id?'drag-over':''} ${trafficOthersFaded&&briefTraffic(b)!==scopedTraffic?'is-others':''}`} onDragOver={e=>{if(canSort&&dragged!==null&&draggedMember===owner){e.preventDefault();setOver(b.id);}}} onDrop={e=>{e.preventDefault();e.stopPropagation();if(canSort&&dragged!==null&&draggedMember===owner)reorder(dragged,b.id,owner);}}>
   <div className="bv2" dir="rtl" lang="he" data-draggable={canSort} onDragStart={e=>e.preventDefault()} onPointerDown={e=>{suppressRowClick.current=false;if(canSort&&e.button===0&&e.pointerType!=='touch')rowDrag.current={id:b.id,owner,x:e.clientX,y:e.clientY,active:false};}} onPointerMove={dragRow} onPointerUp={e=>finishRowDrag(e)} onPointerCancel={e=>finishRowDrag(e,true)} onClickCapture={e=>{if(suppressRowClick.current){e.preventDefault();e.stopPropagation();suppressRowClick.current=false;}}}>
    <BriefRow status={meta.quickFix&&!finished?'quickfix':status} index={displayIndex??order.indexOf(b)+1} client={b.client} title={b.title} deadline={meta.quickFix&&!finished?{day:'קופה קטנה',time:''}:deadline} expanded={exp}
     meta={`${meta.dept} · ${meta.action}`.replace(/AI/g,'AI\u200F')} timeIcon={meta.quickFix&&!finished?'quick':meta.rtm?'rtm':'clock'} extra={workerStatus(b)}
     owner={sharedTraffic?{name:USERS[ownerId].full,image:v2Photo(ownerId)}:undefined} icons={v2Icons(b)} onOpen={()=>openBrief(b.id)}
     onToggle={()=>toggleRow(b,document.querySelector<HTMLElement>(`.brief-card[data-brief-id="${b.id}"]`))}>{exp&&v2Drawer(b)}</BriefRow>
   </div>
  </article>;
 };
 const card=(b:Brief,owner?:string,order:Brief[]=filtered,displayIndex?:number)=>{if(v2Rows)return v2Card(b,owner,order,displayIndex);const exp=expanded.includes(b.id),canSort=allowPriorityDrag&&!!owner&&canPlanMember(data,persona,b,owner,sharedTraffic);return <article key={b.id} data-brief-id={b.id} data-drag-owner={owner||''} className={`brief-card ${isTraffic(persona)&&view==='active'&&scopedTraffic!=='all'&&briefTraffic(b)!==scopedTraffic?'other-traffic-brief':''} ${briefFocus?.id===b.id?'brief-jump-target':''} ${view==='pending'?'brief-pending-view':''} ${isWorker&&(pendingBriefAssignment(b,memberId)||memberReviewNeedsApproval(b,memberId))?'new-assignment':''} ${dragged===b.id?'row-dragging':''} ${(user==='traffic'||user==='account')&&view==='pending'&&newPendingIds.includes(b.id)?'new-pending':''} ${user==='account'&&canBrief(b,'create')&&view==='done'&&newCompletedIds.includes(b.id)?'new-completed':''} ${b.frozen?'frozen':''} ${b.stage==='placement'?'placement-pending':''} ${over===b.id?'drag-over':''} ${trafficOthersFaded&&briefTraffic(b)!==scopedTraffic?'is-others':''}`} onDragOver={e=>{if(canSort&&dragged!==null&&draggedMember===owner){e.preventDefault();setOver(b.id);}}} onDrop={e=>{e.preventDefault();e.stopPropagation();if(canSort&&dragged!==null&&draggedMember===owner)reorder(dragged,b.id,owner);}}><div data-draggable={canSort} onDragStart={e=>e.preventDefault()} onPointerDown={e=>{suppressRowClick.current=false;if(canSort&&e.button===0&&e.pointerType!=='touch')rowDrag.current={id:b.id,owner,x:e.clientX,y:e.clientY,active:false};}} onPointerMove={dragRow} onPointerUp={e=>finishRowDrag(e)} onPointerCancel={e=>finishRowDrag(e,true)} onClickCapture={e=>{if(suppressRowClick.current){e.preventDefault();e.stopPropagation();suppressRowClick.current=false;}}} className={`brief-banner ${isWorker?'worker-status-'+(view==='linked'?b.work:memberStatus(b,memberId)):isStudioManager&&b.stage==='active'?studioWorkStatus(b):b.stage==='active'?b.work:b.stage==='completed'?'done':b.stage==='placement'?'placement':'muted'}`}>
 {b.stage==='placement'&&user==='traffic'&&canBrief(b,'approve')&&!b.frozen&&!b.placementNoticeDismissed&&<div className="placement-hint" role="status"><span className="placement-hint-arrows" aria-hidden="true"><ChevronUp/><ChevronDown/></span><span>בחרו מיקום ברשימות הצוות<br/>בלחיצה על אישור שיבוץ</span></div>}
 {canSort&&<div className="priority"><button type="button" className="grip brief-drag-handle" aria-label={`גרירת ${b.title}`} title="גרירה לשינוי סדר העדיפות"><img src="/design-icons/brief-drag-handle.svg" alt="" width={10} height={19} draggable={false}/></button><span>{user==='traffic'&&canBrief(b,'priority')&&view==='active'&&(group==='priority'||group==='all')?displayIndex:(owner?order:[...active].sort((a,b)=>a.priority-b.priority)).findIndex(x=>x.id===b.id)+1}</span><DropdownMenu dir="rtl"><DropdownMenuTrigger asChild><button type="button" className="mobile-priority-trigger" aria-label={`שינוי עדיפות ${b.title}`}><GripVertical className="mobile-priority-grip" size={16}/><ChevronDown className="desktop-priority-arrow" size={12}/></button></DropdownMenuTrigger><DropdownMenuContent className="mobile-priority-menu" align="end" onClick={event=>event.stopPropagation()}><DropdownMenuItem disabled={order.indexOf(b)===0} onSelect={()=>reorder(b.id,order[order.indexOf(b)-1].id,owner)}><ArrowUp size={16}/>העלה עדיפות</DropdownMenuItem><DropdownMenuItem disabled={order.indexOf(b)===order.length-1} onSelect={()=>reorder(b.id,order[order.indexOf(b)+1].id,owner)}><ArrowDown size={16}/>הורד עדיפות</DropdownMenuItem>{canSort&&<><DropdownMenuSeparator/>{PLAN_DAYS.map(bucket=><DropdownMenuItem key={bucket} disabled={planBucket(b)===bucket} onSelect={()=>moveToBucket(b.id,bucket,owner)}>העברה ל{bucket==='בהמשך'?'המשך':bucket}</DropdownMenuItem>)}</>}</DropdownMenuContent></DropdownMenu><div className="move-buttons"><button aria-label={`העלה עדיפות ${b.title}`} disabled={order.indexOf(b)===0} onClick={()=>reorder(b.id,order[order.indexOf(b)-1].id,owner)}><ArrowUp size={12}/></button><button aria-label={`הורד עדיפות ${b.title}`} disabled={order.indexOf(b)===order.length-1} onClick={()=>reorder(b.id,order[order.indexOf(b)+1].id,owner)}><ArrowDown size={12}/></button></div></div>}
 {!canSort&&priorityMode&&<span className="priority readonly-priority">{displayIndex}</span>}
 <button className="brief-name" onClick={()=>openBrief(b.id)}><span className="brief-title-text"><span className="design-client">{b.client}</span><RefreshIcon name={b.frozen?"briefs-imgEllipse8":"briefs-imgEllipse6"}/><strong>{b.title}</strong></span><span className="round-label">{roundLabel(b)}</span><span className="v2-row-meta"><span>{displayBriefNumber(b)}</span><RefreshIcon name={b.frozen?"briefs-imgEllipse7":"briefs-imgEllipse5"}/><span>{DEPTS[b.department]}</span><RefreshIcon name={b.frozen?"briefs-imgEllipse7":"briefs-imgEllipse5"}/><span>סבב {b.round}</span>{((isTraffic(persona)&&scopedTraffic==='all')||showExtraOverview)&&<span> · טראפיק: {USERS[briefTraffic(b)].full}</span>}{isStudioManager&&<span className="studio-row-owner"> · {Object.values(b.assignees).filter(id=>studioIds.has(id)).map(id=>data.members.find(m=>m.id===id)?.name).join(' · ')}</span>}</span></button>
 <div className="brief-badges">{isWorker&&view==='linked'&&!memberReviewNeedsApproval(b,memberId)&&<Pill icon="info" title="רק לידיעה" onClick={()=>openBrief(b.id)}>לידיעה</Pill>}{isWorker&&memberReviewNeedsApproval(b,memberId)&&<Pill icon="finish" title="בדיקה ואישור" onClick={()=>setModal({kind:'studio-review',id:b.id})}>בדיקת סיכום הביצוע</Pill>}{isWorker&&pendingBriefAssignment(b,memberId)&&<Pill icon="finish" className="assignment-receipt-button" title="אישור קבלה" onClick={()=>acknowledge(b)}>אישור קבלת הבריף</Pill>}{user==='traffic'&&canHandleTraffic(b,persona)&&returnedFromCompletion(b)&&<span className="returned-completion-label">חזר מהשלמות</span>}{b.stage==='placement'&&!b.frozen&&user==='traffic'&&canBrief(b,'approve')&&<><button type="button" className="placement-confirm" onClick={()=>setModal({kind:'review',id:b.id})}>אישור שיבוץ</button></>}{isStudioManager&&canBrief(b,'assign')&&b.stage==='active'&&studioRoles(b).length>0&&<button className="btn small row-transfer" onClick={()=>studioRoles(b).length===1?setModal({kind:'reassign',id:b.id,role:studioRoles(b)[0]}):setModal({kind:'studio-transfer',id:b.id})}>העברת עבודה</button>}{approvedSummaryButton(b)}{user==='traffic'&&canBrief(b,'complete')&&b.stage==='active'&&b.work==='done'&&!b.frozen&&!b.splitIds?.length&&<Pill icon="summary" className="dark" onClick={()=>setModal({kind:'complete',id:b.id})} title="סגירת הבריף">סגירת הבריף</Pill>}{revisionButton(b)}{studioPill(b)}{summaryWaitPill(b)}{approvalPill(b)}{isWorker?<>{(()=>{const textStatus=(b.frozen||hasUpdate(b)||b.stage!=='active')&&!b.frozen&&!(b.stage==='active'&&hasUpdate(b));const menu=view!=='linked'&&b.stage==='active'&&!b.frozen&&!pendingBriefAssignment(b,memberId)&&b.roles.some(r=>b.assignees[r]===memberId);return <>{view!=='linked'&&<span className="row-status-slot">{menu&&<RowStatusMenu status={memberStatus(b,memberId)} onChange={st=>changeWork(b,st)} onFinish={()=>setModal({kind:'member-completion',id:b.id,role:b.roles.find(r=>b.assignees[r]===memberId)!})}/>}{textStatus&&statusPill(b)}</span>}{view==='linked'&&textStatus&&statusPill(b)}{summaryButton(b)}{(b.frozen||hasUpdate(b)||b.stage!=='active')&&!textStatus&&statusPill(b)}</>;})()}{approvalIcon(b)}{taskIcon(b)}{deadline(b)}{rowChat(b)}</>:<>{b.frozen?<Pill icon="pause" className="dark" title="בהקפאה" onClick={()=>setModal({kind:'freeze-info',id:b.id})}>הבריף מוקפא</Pill>:b.stage==='pending'&&user==='traffic'&&canBrief(b,'approve')?<Pill icon="assign" className="dark brief-stage-action" title="לבדוק ולשבץ" onClick={()=>setModal({kind:'review',id:b.id})}>בדיקה ושיבוץ צוות</Pill>:b.stage==='returned'?<Pill icon="returned" className="red row-needs-completion brief-stage-action" title="מחכים להשלמות" onClick={user==='account'&&canBrief(b,'edit')?()=>openEdit(b):canBrief(b,'return')?()=>setModal({kind:'return-instructions',id:b.id}):()=>openBrief(b.id)}>ממתין להשלמות</Pill>:null}{approvalWaitPill(b)}{approvalIcon(b)}{missingIcon(b)}{deadline(b)}{rowChat(b)}{user==='account'&&canBrief(b,'edit')&&['draft','pending','returned','active'].includes(b.stage)&&<Pill icon="summary" className="brief-row-edit" title="עריכת בריף" onClick={()=>openEdit(b)}>עריכת בריף</Pill>}{user==='account'&&b.stage==='draft'&&canBrief(b,'edit')&&<Pill icon="delete" className="brief-row-delete" title="מחיקת הטיוטה" onClick={()=>setModal({kind:'delete-draft',id:b.id})}/>}</>}</div>
 <button className="expand" aria-label={exp?'סגירת פרטי הבריף':'פתיחת פרטי הבריף'} aria-expanded={exp} onClick={e=>{e.stopPropagation();toggleRow(b,(e.currentTarget as HTMLElement).closest('.brief-card') as HTMLElement|null);}}><RefreshIcon name={b.frozen?"briefs-expand-frozen":"briefs-imgGroup14"} className={exp?'is-expanded':''}/></button></div>
 {exp&&briefDrawer(b)}</article>};
 // Row chat docks into the left rail on desktop, replacing messages + updates (Figma Example C). Floating pop-up stays for narrow screens and the summary flow.
 const chatDocked=!!chatPop&&!(modal?.kind==='member-completion'&&isWorker)&&!narrow&&!isMobile;
 const inbox=<FirstViewInbox viewer={persona}><section className="inbox"><div className="v2-rail-heading"><span className="v2-bell"><V2Icon kind="bell"/>{attention.length>0&&<i>{attention.length}</i>}</span><div className="v2-rail-heading-text"><h2>הודעות להתייחסות</h2><p className="v2-rail-subtitle">הודעות מבריפים שדורשות את התייחסותך</p></div><button type="button" className="rail-expand" aria-label="הצגת הודעות להתייחסות ועדכונים ותזכורות בטאבים" title="הגדלה" onClick={()=>{setRailTab('inbox');chooseRailPopupMode('single');}}><img src="/rail-icons/expand.svg" alt=""/></button></div><div className="inbox-scroll">{attention.length?attention.map(({brief:b,message:m})=>{const open=expandedAttentionId===m.id;const orig=replyOriginal(b,m);const chain:Message[]=[];{let x=orig,g=0;while(x&&g++<20){chain.unshift(x);x=replyOriginal(b,x);}}const chatOpen=()=>setChatPop({id:b.id,focus:m.id,reply:m.id});const toAuthor=threadAuthor(m,data.members);return <div className={`attention-card ${m.kind==='brief-assignment'?'assignment-message':m.kind==='brief-receipt'?'receipt-message':''} ${orig?'is-thread thread-depth-'+Math.min(chain.length,3):''}`} data-message-id={m.id} data-expanded={open} key={m.id} onClick={event=>{if((event.target as HTMLElement).closest('button,a,input,textarea,select')||window.getSelection()?.toString())return;toggleAttention(m.id);}}><div className="attention-icons">{!canReadOnly(b)&&m.kind!=='brief-assignment'&&m.id!==b.revision?.notificationId&&m.noticeContext?.type!=='brief-approval'&&<button className="attention-dismiss" aria-label="סימון הודעה כטופלה" onClick={()=>patch(b.id,{messages:b.messages.map(x=>x.id===m.id?resolveMessageFor(x,persona):x)})}><AnimatedIcon name="x" size={14} stroke={1.8}/></button>}{(!orig||open)&&<button type="button" className="attention-toggle" aria-label={open?"סגירת אפשרויות התגובה":"פתיחת אפשרויות התגובה"} aria-expanded={open} onClick={e=>{e.stopPropagation();toggleAttention(m.id);}}>{open?<ChevronUp size={15} strokeWidth={1.7}/>:<ChevronDown size={15} strokeWidth={1.7}/>}</button>}</div>{orig&&open&&chain.map((x,i)=><div className={'thread-prev'+(i===0?' is-root':' is-mid')+(x.author===persona?' is-out':' is-in')} key={x.id}><small className="message-meta">הודעה ל{threadAuthor(chain[i+1]||m,data.members)} · {threadStamp(x.time)}</small><p>{messageBody(x)}</p></div>)}<div className="attention-main"><InboxMeta message={m} members={data.members}/><strong><button type="button" className="inbox-brief-link" onClick={()=>locateBrief(b.id)} aria-label={`איתור הבריף ${b.client} · ${b.title} בדשבורד`}>{b.client} · {b.title}</button></strong>{open&&<div className="attention-unfold">{m.summaryRef?<NoteText text={m.text}/>:<p>{m.text}</p>}{m.replyRecipient&&<small className="forwarded-reply-note">תשובה תועבר ל{USERS[m.replyRecipient]?.full||m.replyRecipient}</small>}{(m.id===b.revision?.notificationId&&b.revision?.status==='pending'?<div className="inbox-message-actions"><button className="btn green" onClick={()=>setModal({kind:'revision',id:b.id})}>צפייה בשינויים וקבלת החלטה</button></div>:m.noticeContext?.type==='brief-approval'&&b.stage==='pending'?<div className="inbox-message-actions"><button className="btn green" onClick={()=>setModal({kind:'review',id:b.id})}>בדיקה ושיבוץ צוות</button></div>:m.kind==='brief-assignment'?<div className="inbox-message-actions assignment-message-actions"><button type="button" className="message-view-brief" onClick={()=>openBrief(b.id)}>לצפייה בבריף</button>{!canReadOnly(b)&&pendingBriefAssignment(b,memberId)?.id===m.id&&<button type="button" className="assignment-message-confirm" onClick={()=>acknowledge(b)}><CircleCheck size={24} strokeWidth={1.5}/> אישור קבלה</button>}</div>:<ReplyInput readOnly={canReadOnly(b)} viewLabel={m.summaryRef?(m.summaryRef.approval?'לצפיה בסיכום ולאישור':'לצפיה בסיכום ביצוע'):undefined} onSend={text=>message(b.id,text,m.replyRecipient||m.author,m.id)} onResolve={()=>patch(b.id,{messages:b.messages.map(x=>x.id===m.id?resolveMessageFor(x,persona):x)})} hideView={!!orig&&!m.summaryRef} onView={()=>m.summaryRef?setModal({kind:'view-member-completion',id:b.id,role:m.summaryRef.role}):chatOpen()}/>)}</div>}</div>{orig&&<div className="attention-foot"><button type="button" className="attention-chat-link" onClick={chatOpen}><AnimatedIcon name="chat" size={15}/><span>פתיחה בצ׳אט</span></button><button type="button" className="attention-thread-toggle" aria-expanded={open} onClick={e=>{e.stopPropagation();toggleAttention(m.id);}}><span>{open?'סגירת שרשור':'פתיחת שרשור'}</span>{open?<ChevronUp size={14} strokeWidth={1.7}/>:<ChevronDown size={14} strokeWidth={1.7}/>}</button></div>}</div>;}):<div className="empty compact"><MessageSquare size={26}/><p>אין הודעות שממתינות להתייחסותך</p></div>}</div></section></FirstViewInbox>;
 const dismissed=new Set(data.dismissedAssistant?.[persona]||[]);
 const dismiss=(key:string)=>update(s=>dismissAssistant(s,persona,key));
 const dismissMany=(keys:string[])=>update(s=>keys.reduce((next,key)=>dismissAssistant(next,persona,key),s));
 const mayaAssistant=persona==='traffic';
 const rawWorkflowItems=workflowAlerts({...data,briefs:personaRole==='traffic'?notificationBriefs:accountBriefs},persona,new Date(workflowNow),
  isTrafficManager&&scopedTraffic==='all'||isAccountManager&&scopedAccount==='all'||isStudioManager&&studioScope==='all').filter(item=>!dismissed.has(item.key));
 // Maya already sees direct chat requests in the inbox and older approvals in one summary.
 // Keep one operational reminder per brief so the assistant remains useful at a glance.
 // Deadline and progress reminders of the same kind are capped so the rail keeps a mix of updates;
 // dismissing one brings up the next of that kind.
 const workflowItems=(()=>{const n:Record<string,number>={};return rawWorkflowItems.filter(i=>{const c=WORKFLOW_KIND_CAP[i.kind];if(c===undefined)return true;n[i.kind]=(n[i.kind]||0)+1;return n[i.kind]<=c;});})();
 const workflowBriefIds=new Set(rawWorkflowItems.map(item=>item.briefId));
 const workflowApprovalIds=new Set(rawWorkflowItems.filter(item=>item.kind==='brief-approval-delay').map(item=>item.briefId));
 const workflowTime=(briefId:number)=>{const brief=data.briefs.find(b=>b.id===briefId);return [...(brief?.messages.map(m=>m.time)||[]),...(brief?.history.map(h=>h.time)||[])].sort().at(-1)||brief?.deadline||'';};
 const workflowCards=workflowItems.map(item=><div className={'assistant-reminder workflow-alert'+(item.urgent?' workflow-urgent':'')+(GENERAL_ALERTS(item.kind)?' assistant-general':'')} key={item.key}><DismissReminder label={item.title+' · '+item.text} onDismiss={()=>dismiss(item.key)}/><AssistantTime time={workflowTime(item.briefId)}/>{GENERAL_ALERTS(item.kind)?<strong>{item.title}</strong>:<AssistantBriefLink title={item.title} onClick={()=>locateBrief(item.briefId)}/>}<p>{item.text}</p></div>);
 const frontWorkflowCards=workflowCards;
 const infoNotices=notificationBriefs.flatMap(brief=>[...brief.messages].reverse().filter(m=>relevantAssistantNotice(brief,m,persona,new Date(workflowNow))&&!dismissed.has('info:'+m.id)).map(message=>({brief,message}))).sort((a,b)=>Date.parse(b.message.time)-Date.parse(a.message.time));
 const assistantNoticeText=(m:Message)=>m.kind==='member-status'?`${m.memberName||'איש הצוות'} ${m.workStatus==='working'?'התחיל/ה או חידש/ה עבודה':m.workStatus==='done'?'סיים/ה עבודה':'החזיר/ה את המשימה להמתנה'}.`:m.text;
 const summaryNotices=isTraffic(persona)?notificationBriefs.filter(b=>!['completed','closed'].includes(b.stage)&&missingTeamSummaries(b).length>0):[];
 const infoEntries=[
  ...infoNotices.map(({brief:b,message:m})=>({time:m.time,dismissKey:'info:'+m.id,kind:m.workflow?.type|| (m.kind==='member-status'?'member-status':m.text.startsWith('קיבלת בריף חדש')?'assignment':m.noticeContext?.type),briefId:b.id,card:<div className={"assistant-reminder assistant-info"+(m.noticeContext?.type==='member-summary'||m.noticeContext?.type==='summary-approval'?' summary-notice':'')+(m.workflow?.type==='traffic-reminder'?' assistant-traffic-reminder':'')+(m.kind==='member-status'&&m.workStatus?' work-'+m.workStatus:WORK_NOTICE_STATUS[m.workflow?.type||'']?' work-'+WORK_NOTICE_STATUS[m.workflow?.type||'']:'')} key={m.id}><DismissReminder label={b.title+' · '+assistantNoticeText(m)} onDismiss={()=>dismiss('info:'+m.id)}/>{m.noticeContext?.type==='member-summary'?<small className="summary-notice-meta"><span className="summary-notice-label">הודעה לידיעה</span> · {m.memberName} · ל{USERS[briefAccount(b)]?.full} · {new Date(m.time).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})} · {new Date(m.time).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</small>:<AssistantTime time={m.time}/>}<div className="assistant-info-heading"><AssistantBriefLink title={`${b.client} · ${b.title}`} onClick={()=>locateBrief(b.id)}/></div>{m.noticeContext?.type==='member-summary'?(m.text?<NoteText text={m.text}/>:null):<p>{assistantNoticeText(m)}</p>}{(m.noticeContext?.type==='member-summary'||m.noticeContext?.type==='summary-approval')&&m.noticeContext.role&&<button type="button" className="summary-link" onClick={()=>setModal({kind:'view-member-completion',id:b.id,role:m.noticeContext!.role!})}>לצפיה בסיכום ביצוע</button>}</div>})),
  ...summaryNotices.flatMap(b=>{const people=missingTeamSummaries(b).map(role=>data.members.find(m=>m.id===b.assignees[role])?.name||role);const key='missing-summary:'+b.id+':'+b.round+':'+people.join('|');if(dismissed.has(key))return [];const time=b.history.at(-1)?.time||b.deadline;return [{time,kind:'summary',briefId:b.id,card:<div className="assistant-reminder assistant-info" key={key}><DismissReminder label={'סיכום ביצוע חסר · '+b.title} onDismiss={()=>dismiss(key)}/><AssistantTime time={time}/><AssistantBriefLink title={`${b.client} · ${b.title}`} onClick={()=>locateBrief(b.id)}/><p>{me.name.split(' ')[0]}, {people.length===1?'סיכום הביצוע של ':'סיכומי הביצוע של '}{people.join(' ו-')}{people.length===1?' עדיין חסר.':' עדיין חסרים.'}</p></div>}];})
 ].sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
 // Work updates (started, finished, back to waiting) that follow one another in the rail are stacked automatically into
 // one card that can be opened, whatever brief they belong to.
 type RailEntry={time:string;kind?:string;briefId?:number;dismissKey?:string;card:ReactElement};
 const stackRuns=(entries:RailEntry[])=>{const out:RailEntry[]=[];let run:RailEntry[]=[];
  const flush=()=>{if(run.length>1){const list=run;out.push({...list[0],kind:'member-status-group',card:<NoticeStack key={'stack:'+(list[0].dismissKey||list[0].time)} cards={list.map(x=>x.card as ReactElement<{className?:string;children?:ReactNode}>)} onDismissAll={()=>dismissMany(list.flatMap(x=>x.dismissKey?[x.dismissKey]:[]))}/>});}else out.push(...run);run=[];};
  for(const e of entries){if(e.kind==='member-status'||WORK_NOTICE_STATUS[e.kind||'']||WORK_STACK_EXTRA.has(e.kind||'')){run.push(e);continue;}flush();out.push(e);}flush();return out;};
 const assistantInfoEntries=(()=>{const out:typeof infoEntries=[];let run:typeof infoEntries=[];
  const flush=()=>{if(run.length>1){const list=run;out.push({...list[0],kind:'member-status-group',card:<NoticeStack key={'stack:'+('dismissKey' in list[0]?list[0].dismissKey:list[0].time)} cards={list.map(x=>x.card as ReactElement<{className?:string;children?:ReactNode}>)} onDismissAll={()=>dismissMany(list.flatMap(x=>'dismissKey' in x&&x.dismissKey?[x.dismissKey]:[]))}/>});}else out.push(...run);run=[];};
  for(const e of infoEntries){if(e.kind==='member-status'||WORK_NOTICE_STATUS[e.kind||'']||WORK_STACK_EXTRA.has(e.kind||'')){run.push(e);continue;}flush();out.push(e);}flush();return out;})();
 const revisionInfoCards=assistantInfoEntries.filter(item=>item.kind==='revision').map(item=>item.card);
 const otherInfoCards=assistantInfoEntries.filter(item=>item.kind!=='revision').map(item=>item.card);
 const assistantInfoCount=revisionInfoCards.length+otherInfoCards.length;
 const personalAlerts=isWorker?workerAlerts({...data,briefs:visible},memberId).filter(alert=>!dismissed.has(workerAlertKey(data.briefs.find(b=>b.id===alert.briefId)!,alert))):[];
 const oldApprovals=(personaRole==='traffic'?notificationBriefs:accountBriefs).filter(b=>!workflowApprovalIds.has(b.id)&&!b.splitIds?.length&&!b.frozen&&(b.stage==='pending'||b.stage==='active'&&b.revision?.status==='pending')&&(briefTraffic(b)===persona||isTrafficManager&&scopedTraffic==='all'&&canBrief(b,'approve'))&&workflowNow-Date.parse(b.revision?.submittedAt||b.history.at(-1)?.time||'')>30*60000);
 const pendingReminder='pending:'+oldApprovals.map(b=>b.id+':'+b.round+':'+b.revision?.submittedAt).sort().join('|');
 const oldReturns=notificationBriefs.filter(b=>b.stage==='returned'&&b.completionRequest?.requestedBy===persona&&Date.now()-Date.parse(b.completionRequest.requestedAt)>20*3600000);
 const oldStudioReviews=notificationBriefs.filter(b=>b.stage==='active'&&b.studioReview?.status==='pending'&&briefAccount(b)===persona&&Date.now()-Date.parse(b.studioReview.submittedAt)>3*3600000);
 const overdueCards=[...oldReturns.map(b=>({key:'return:'+b.id+':'+b.completionRequest!.requestedAt,time:b.completionRequest!.requestedAt,brief:b,text:`שהחזרת אתמול ל${USERS[briefAccount(b)].name.split(' ')[0]} להשלמות עדיין לא חזר. אולי שווה לברר מה קורה.`})),...oldStudioReviews.map(b=>({key:'studio:'+b.id+':'+b.studioReview!.submittedAt,time:b.studioReview!.submittedAt,brief:b,text:`של הסטודיו ממתין לאישור של ${data.members.find(m=>m.id===b.studioReview!.reviewer)?.name||'הארט'} כבר יותר מ-3 שעות. זה מעכב את הסגירה.`}))].filter(item=>!dismissed.has(item.key));
 const workerAssistantEntries=[
  ...assistantInfoEntries.map(item=>({time:item.time,card:item.card})),
  ...frontWorkflowCards.map((card,index)=>{const item=workflowItems.find(entry=>String(card.key)===entry.key)||workflowItems[index];const brief=data.briefs.find(b=>b.id===item?.briefId);return {time:brief?.messages.map(m=>m.time).sort().at(-1)||brief?.history.map(h=>h.time).sort().at(-1)||new Date(workflowNow).toISOString(),card};}),
  ...personalAlerts.map(alert=>{const b=data.briefs.find(b=>b.id===alert.briefId)!;return {time:b.messages.map(m=>m.time).sort().at(-1)||b.history.map(h=>h.time).sort().at(-1)||b.deadline,card:<div className="assistant-reminder" key={alert.id}><DismissReminder label={alert.title+' · '+b.title} onDismiss={()=>dismiss(workerAlertKey(b,alert))}/><ReminderTime briefs={[b]}/><AssistantBriefLink title={`${b.client} · ${b.title}`} onClick={()=>locateBrief(b.id)}/><p>{alert.detail}</p></div>};})
 ].sort((a,b)=>(Date.parse(b.time)||0)-(Date.parse(a.time)||0));
 const workerAssistantCount=workerAssistantEntries.length;
 const workerAssistant=<section className="assistant worker-assistant" aria-label="עדכונים ותזכורות"><div className="v2-rail-heading"><span className="v2-rail-assistant-icon"><AssistantIcon/>{workerAssistantCount>0&&<i aria-label={`${workerAssistantCount} עדכונים ותזכורות`}>{workerAssistantCount>99?'99+':workerAssistantCount}</i>}</span><div className="v2-rail-heading-text"><h2>עדכונים ותזכורות</h2><p className="v2-rail-subtitle">דברים שדורשים תשומת לב במשימות שלך</p></div><button type="button" className="rail-expand" aria-label="הצגת עדכונים ותזכורות והודעות להתייחסות בטאבים" title="הגדלה" onClick={()=>{setRailTab('assistant');chooseRailPopupMode('single');}}><img src="/rail-icons/expand.svg" alt=""/></button></div><div className="assistant-scroll">{workerAssistantEntries.map(item=>item.card)}{workerAssistantCount===0&&<p className="assistant-empty">אין תזכורות להצגה.</p>}</div></section>;
 const studioReminders=[{key:'studio-load:'+active.map(b=>b.id).join(','),title:briefsLabel(active.length)+' בטיפול הסטודיו',text:'מבט על השיבוצים, סדר העבודה והעומס אצל אנשי הצוות.',action:()=>selectStudioScope('all'),link:'למבט הכללי'},{key:'studio-finished:'+active.filter(b=>b.work==='done').map(b=>b.id).join(','),title:briefsLabel(active.filter(b=>b.work==='done').length,'ממתין','ממתינים')+' למסירת הטראפיק',text:'הצוות סיים את הביצוע. הטראפיק אחראית לסיכום ולהעברה להתקציבאי/ת.',action:()=>{navigate('active');setStatuses(['done']);},link:'לבריפים שהצוות סיים'}];
 const overdueReminderCards=overdueCards.filter(item=>!workflowBriefIds.has(item.brief.id)).map(item=>({time:item.time,kind:'overdue',card:<div className="assistant-reminder" key={item.key}><DismissReminder label={item.brief.title} onDismiss={()=>dismiss(item.key)}/><AssistantTime time={item.time}/><AssistantBriefLink title={`${item.brief.client} · ${item.brief.title}`} onClick={()=>locateBrief(item.brief.id)}/><p>שמתי לב שהבריף {item.text}</p></div>}));
 // Work updates are stacked only when they follow one another in the final, time-ordered rail, so single
 // updates between reminders stay on their own.
 const assistantCards=stackRuns([...infoEntries.map(e=>({...e,card:e.card as ReactElement})),...workflowCards.map((card,i)=>({time:workflowTime(workflowItems[i].briefId),kind:'workflow',card})),...overdueReminderCards].sort((a,b)=>(Date.parse(b.time)||0)-(Date.parse(a.time)||0))).map(e=>e.card);

 const assistantCount=assistantCards.length+(isStudioManager?studioReminders.filter(r=>!dismissed.has(r.key)).length:!dismissed.has(pendingReminder)&&oldApprovals.length>0?1:0);
 // Trash in "עדכונים ותזכורות" clears every card in the box at once, including capped workflow items waiting behind it (Yosi, 25.10).
 const clearAllUpdates=()=>dismissMany([...rawWorkflowItems.map(i=>i.key),...infoNotices.map(n=>'info:'+n.message.id),...summaryNotices.map(b=>'missing-summary:'+b.id+':'+b.round+':'+missingTeamSummaries(b).map(role=>data.members.find(m=>m.id===b.assignees[role])?.name||role).join('|')),...overdueCards.map(i=>i.key),pendingReminder,...(isStudioManager?studioReminders.map(r=>r.key):[])]);
 const assistant=<section className="assistant"><div className="v2-rail-heading"><span className="v2-rail-assistant-icon"><AssistantIcon/>{assistantCount>0&&<i aria-label={`${assistantCount} עדכונים ותזכורות`}>{assistantCount>99?'99+':assistantCount}</i>}</span><div className="v2-rail-heading-text"><h2>עדכונים ותזכורות</h2><p className="v2-rail-subtitle">כמה דברים שכדאי לשים לב אליהם</p></div><button type="button" className="rail-expand fd-rail-clear" aria-label="ניקוי כל העדכונים" title="ניקוי הכל" onClick={clearAllUpdates}><svg width="21" height="21" viewBox="0 0 21 21" fill="none" stroke="#666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.57 5.14H18"/><path d="M6.86 5.14V3.43c0-.45.18-.89.5-1.21.32-.32.76-.5 1.21-.5H12c.45 0 .89.18 1.21.5.32.32.5.76.5 1.21v1.71"/><path d="M16.29 5.14v12c0 .45-.18.89-.5 1.21-.32.32-.76.5-1.21.5H6c-.45 0-.89-.18-1.21-.5-.32-.32-.5-.76-.5-1.21v-12"/><path d="M8.57 9.43v5.14M12 9.43v5.14"/></svg></button></div><div className="assistant-scroll">{assistantCards}{isStudioManager?studioReminders.filter(r=>!dismissed.has(r.key)).map(r=><div key={r.key} className="assistant-reminder assistant-general"><DismissReminder label={r.title} onDismiss={()=>dismiss(r.key)}/><strong>{r.title}</strong><p>{r.text}</p></div>):!dismissed.has(pendingReminder)&&oldApprovals.length>0?<div key={pendingReminder} className="assistant-reminder assistant-general"><DismissReminder label="בריפים מחכים לאישור" onDismiss={()=>dismiss(pendingReminder)}/><AssistantTime time={oldApprovals.map(b=>b.revision?.submittedAt||b.history.at(-1)?.time||'').sort().at(-1)!}/><strong>בריפים מחכים לאישור</strong><p>{me.name.split(' ')[0]}, שימי לב {oldApprovals.length===1?'שבריף אחד מחכה':'ש-'+briefsLabel(oldApprovals.length)+' מחכים'} לאישור כבר יותר מחצי שעה.</p></div>:null}{assistantCount===0&&<p className="assistant-empty">אין תזכורות להצגה.</p>}</div></section>;
const navItemsBase:[View,string,number?][]=[['active',isWorker?'המשימות שלי':isStudioManager?'בריפי הסטודיו':'בריפים פעילים',isWorker?myBriefs.length:headerBriefCount(active)],...(isWorker?[['linked','לידיעה ולאישור',visible.filter(b=>b.stage==='active'&&!b.splitIds?.length&&!Object.values(b.assignees).includes(memberId)).length] as [View,string,number]]:[['pending',isStudioManager?'בטיפול הטראפיק':'מחכים לאישור',pendingMain.length] as [View,string,number],...(quickSplit?[['pending','קופה קטנה',quickPending.length] as [View,string,number]]:[]),['done',doneLabel,done.length] as [View,string,number],...(user==='account'?[['drafts','טיוטות',drafts.length] as [View,string,number]]:[]),...(user==='account'||isTrafficManager||isStudioManager?[['closed','ארכיון',accountBriefs.filter(b=>b.stage==='closed').length] as [View,string,number]]:[])])];
 const navItems:[View,string,number?][]=studioPersonal?[]:isDirector?[...navItemsBase.filter(n=>n[0]==='linked'),...navItemsBase.filter(n=>n[0]!=='linked')]:navItemsBase;
 const scopeItems:V2MenuItem[]=[...accountOwners.map(owner=>({value:owner,avatarId:owner,label:USERS[owner].full,selected:scopedAccount===owner,onSelect:()=>selectAccountScope(owner)})),...(canOverview?[{value:'all',overview:true,shared:true,label:'מבט כללי',selected:scopedAccount==='all',onSelect:()=>selectAccountScope('all')}]:[])];
 const trafficScopeItems:V2MenuItem[]=[...(isTrafficManager?TRAFFICS:[persona]).map(owner=>({value:owner,avatarId:owner,label:USERS[owner].full,selected:scopedTraffic===owner,onSelect:()=>selectTrafficScope(owner)})),...(canOverview?[{value:'all',overview:true,shared:true,label:'דשבורד משותף',selected:scopedTraffic==='all',onSelect:()=>selectTrafficScope('all')}]:[])];

 const studioScopeItems:V2MenuItem[]=[{value:ownMember,avatarId:persona,label:USERS[persona].full,selected:studioPersonal,onSelect:()=>selectStudioScope(ownMember)},...(canOverview?[{value:'all',overview:true,shared:true,label:'מבט כללי',selected:studioScope==='all',onSelect:()=>selectStudioScope('all')}]:[]),...studioMembers.map(m=>({value:m.id,avatarId:memberUser(m.id),label:m.name,selected:studioScope===m.id,onSelect:()=>selectStudioScope(m.id)}))];
 const teamViews:[View,string][]=isStudioManager?[['studio-team','צוות הסטודיו']]:[['creative-team','ארטים'],['copy-team','קופירייטרים'],['studio-team','סטודיו'],['director-team','מנהלי קריאייטיב']];
 const teamCount=(v:View)=>(isStudioManager?studioMembers:data.members).filter(m=>userActive(memberUser(m.id))&&(v==='director-team'?m.role==='מנהל קריאייטיב':v==='studio-team'?STUDIO_ROLES.includes(m.role):v==='copy-team'?m.role==='קופירייטרים':m.role==='ארט')).length;
 const teamMenuItems=teamViews.map(([value,label])=>({value,label,selected:view===value,onSelect:()=>navigate(value)}));
 const managerNavigation=<div className="manager-accounts"><V2HoverMenu label="בחירת מבט ותקציבאי/ת" className="manager-scope-inline" items={scopeItems}>{scopedAccount==='all'?'מבט כללי':USERS[scopedAccount].full}<ChevronDown size={16}/></V2HoverMenu></div>;
 const briefFolders=navItems.filter(([v])=>v!=='closed');
 const folderItems=briefFolders.map(([v,label,count])=>({value:v,label:`${label} (${count})`,selected:view===v,unread:folderUnread(v),onSelect:()=>navigate(v)}));
 const titleSwitchItems:V2MenuItem[]=view.endsWith('-team')?teamMenuItems:folderItems;
 const listLabel=(view==='active'?(showExtraOverview?'בריפים פעילים':isWorker?'המשימות שלי':studioPersonal?'לידיעה ולאישור':isStudioManager?'בריפי הסטודיו':'בריפים פעילים'):view==='linked'?'לידיעה ולאישור':view==='drafts'?'טיוטות':view==='pending'?(quickOnly?'קופה קטנה':isStudioManager?'בטיפול הטראפיק':'מחכים לאישור'):view==='done'?doneLabel:view==='closed'?'ארכיון':view==='calendar'?'לוח שנה':view==='creative-team'?'ארטים':view==='copy-team'?'קופירייטרים':view==='studio-team'?'סטודיו':'מנהלי קריאייטיב')/* Figma: the scope lives in the side menu pill, not in the title. */;
 const listCount=view==='active'?(isWorker?myBriefs.length:headerBriefCount(active)):view==='pending'?(quickOnly?quickPending:pendingMain).length:view==='done'?done.length:view==='closed'?accountBriefs.filter(b=>b.stage==='closed').length:filtered.length;
 const sortOptions:[string,string][]=[['priority','עדיפות'],['deadline','מועד הגשה']];
 const chooseBriefFocus=(value:BriefFocus)=>{setBriefFocusSelection(value);setGroup('priority');setExpanded([]);setCollapsedGroups([]);setType('all');setStatuses(['waiting','working','done']);setSearch('');};
 // Clients in the people and clients filter: one's own clients on a personal dashboard, every client on a shared one.
 const orgClients=(data.organization?.clients||[]).filter(c=>c.active);
 const focusClients=isTraffic(persona)?(scopedTraffic==='all'||trafficBriefVisibility==='all'?undefined:orgClients.filter(c=>c.trafficId===scopedTraffic).map(c=>c.name))
  :user==='account'?(isAccountManager&&scopedAccount==='all'?undefined:orgClients.filter(c=>c.accountIds.includes(isAccountManager?scopedAccount:persona)).map(c=>c.name)):undefined;
 const focusPicker=<BriefFocusPicker data={data} value={briefFocusSelection} onChange={chooseBriefFocus} clients={focusClients}/>;
 const titleSwitchVisible=!(brief&&!isMobile)&&view!=='calendar';
 const titleSwitch=()=>titleSwitchVisible?<V2HoverMenu label={view.endsWith('-team')?'מעבר בין צוותים':'מעבר בין בריפים'} className="traffic-title-switch" items={titleSwitchItems}><ChevronDown size={17}/></V2HoverMenu>:null;
 const workerViewControl=null;
 const fullBrief=brief?<TrafficBrief viewer={persona} readOnly={canReadOnly(brief)} reassignRoles={isStudioManager?studioRoles(brief):undefined} viewControl={!isMobile?workerViewControl:null} brief={brief} data={data} trafficActions={user==='traffic'&&!isStudioManager&&!canReadOnly(brief)} canReassign={user==='traffic'&&canBrief(brief,'assign')} onOpen={openBrief} onReassign={role=>setModal(isStudioManager?{kind:'reassign',id:brief.id,role}:{kind:'complete-assign',id:brief.id,role})} workerId={isWorker?memberId:undefined} onWorkChange={status=>changeWork(brief,status)} onAcknowledge={()=>acknowledge(brief)} onViewSummary={role=>setModal({kind:'view-member-completion',id:brief.id,role})} onSummary={role=>setModal({kind:'member-completion',id:brief.id,role})} onReview={()=>setModal({kind:brief.stage==='returned'?'return-instructions':'review',id:brief.id})} onFreeze={()=>setModal({kind:'freeze-edit',id:brief.id})} onComplete={()=>setModal({kind:'complete',id:brief.id})} extraActions={<>{isTrafficManager&&canBrief(brief,'transferTraffic')&&<button className="pill dark" onClick={()=>setModal({kind:'transfer-traffic',id:brief.id})}>העברה לטראפיקית</button>}{(user==='account'||user==='traffic')&&['completed','closed'].includes(brief.stage)&&brief.completion&&<button type="button" className="pill brief-summary-text" onClick={()=>setModal({kind:'approved-completion',id:brief.id})}>שנציץ בסיכום?</button>}{revisionButton(brief)}{studioPill(brief)}{summaryWaitPill(brief)}{approvalPill(brief)}{user==='traffic'&&canBrief(brief,'complete')&&!brief.frozen&&brief.studioReview?.status==='changes'&&<button className="pill dark" disabled={brief.roles.some(role=>roleStatus(brief,role)!=='done'||!currentMemberSummaries(brief).some(summary=>summary.role===role))} title="לאחר השלמת התיקונים וסיכומי הביצוע" onClick={()=>{update(s=>resubmitStudioReview(s,brief.id,persona));toast('נשלח לבדיקה חוזרת אצל יניב');}}>שליחה חוזרת לארט</button>}{isAccountManager&&canBrief(brief,'transferAccount')&&<button className="pill dark" onClick={()=>setModal({kind:'transfer-account',id:brief.id})}>העברה לתקציבאי/ת אחר</button>}{user==='account'&&canBrief(brief,'edit')&&['draft','returned','pending','active'].includes(brief.stage)&&<button className="pill green" onClick={()=>openEdit(brief)}>עריכת הבריף</button>}{user==='account'&&canBrief(brief,'close')&&brief.stage==='closed'&&!brief.frozen&&<button className="pill green" onClick={()=>setModal({kind:'restore',id:brief.id})}>החזר להמשך עבודה</button>}{user==='account'&&canBrief(brief,'close')&&brief.stage==='completed'&&!brief.frozen&&<><button className="pill green" onClick={()=>openEdit(nextRound(brief,persona))}>המשך עבודה</button><button className="pill dark" onClick={()=>setModal({kind:'close',id:brief.id})}>סגירת בריף</button></>}{isWorker&&<>{pendingBriefAssignment(brief,memberId)&&<button className="pill assignment-full-ack" onClick={()=>acknowledge(brief)}><CircleCheck size={24} strokeWidth={1.5}/> אישור קבלת הבריף</button>}{statusPill(brief)}</>}</>} extraContent={<>{canReadOnly(brief)&&<p className='brief-read-only' role='note'>צפייה בלבד · הבריף באחריות {USERS[user==='account'?briefAccount(brief):briefTraffic(brief)].full}</p>}{brief.frozen&&<ReadField label="הבריף מוקפא · הנחיות לצוותים" value={brief.freezeReason||'מחכים לאישור הטראפיק להמשך עבודה'}/>}<RevisionNotice brief={brief} user={user}/></>}/>:null;
 const inlineBrief=!isMobile&&brief;
 const workflowEntry=(m:Modal):WorkflowEntry|null=>{
  if(!m)return null;
  const names:Partial<Record<NonNullable<Modal>['kind'],string>>={'return-instructions':'return','transfer-traffic':'transfer','transfer-account':'transfer',review:'assign',revision:'revision','member-completion':'summary',complete:'complete','read-update':'read','studio-review':'approval',member:'availability','freeze-edit':'freeze',restore:'close',close:'close'};
  const formId=m.kind==='edit'?(m.draft.round>1?'round':'brief'):names[m.kind];
  if(!formId)return null;
  const brief=m.kind==='edit'?m.draft:'id' in m&&typeof m.id==='number'?data.briefs.find(b=>b.id===m.id):undefined;
  const member=m.kind==='member'?data.members.find(person=>person.id===m.id):undefined;
  const key=workflowKey(m);
  return {formId,department:brief?.department||'creative',initial:formId==='availability'?member?.workflowValues?.[formId]||{}:brief?.workflowValues?.[formId]||{},stored:formId==='availability'?member?.workflowValues:brief?.workflowValues,onChange:(currentForm,values)=>{workflowDraftRef.current[key]={formId:currentForm,values};}};
 };
 const renderModal=(modal:Modal)=><WorkflowEntryContext.Provider value={workflowEntry(modal)}><> {modal?.kind==='return-instructions'&&user==='traffic'&&<ReturnInstructionsForm brief={data.briefs.find(b=>b.id===modal.id)!} onClose={()=>setModal(null)} onSave={note=>{try{commit(updateReturnInstructions(data,modal.id,note,persona));setModal(null);toast('הדרישות להשלמות עודכנו ונשלחה הודעה להתקציבאי/ת');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='transfer-traffic'&&isTrafficManager&&<TrafficTransferForm brief={data.briefs.find(b=>b.id===modal.id)!} onClose={()=>setModal(null)} onTransfer={target=>{commit(transferTraffic(data,modal.id,target,persona));setModal(null);setSelected(null);toast('הבריף הועבר לטיפול של '+USERS[target].full);}}/>}
 {modal?.kind==='choose-account'&&isAccountManager&&<ModalBox title="בשם מי מהתקציבאי/ת לפתוח את הבריף?" onClose={()=>setModal(null)}><div className="account-create-choices">{accountOwners.map(owner=><button className="btn" key={owner} onClick={()=>openNewFor(owner)}><UserAvatar id={owner} name={USERS[owner].full} className="manager-scope-avatar"/>{USERS[owner].full}</button>)}</div></ModalBox>}
 {modal?.kind==='transfer-account'&&isAccountManager&&<AccountTransferForm owners={accountOwners} brief={data.briefs.find(b=>b.id===modal.id)!} onClose={()=>setModal(null)} onTransfer={target=>{try{update(s=>transferAccount(s,modal.id,target,persona));setModal(null);setSelected(null);toast('הבריף הועבר לניהולה של '+USERS[target].full+' באותה תיקייה ובאותו סטטוס');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='delete-draft'&&(()=>{const d=data.briefs.find(x=>x.id===modal.id);return d?<ModalBox title="למחוק את הטיוטה?" onClose={()=>setModal(null)}><p>הטיוטה "{d.client?d.client+' · ':''}{d.title||'ללא נושא'}" תימחק ולא יהיה אפשר לשחזר אותה.</p><div className="modal-actions"><button className="btn red" onClick={()=>{try{commit(discardBriefDraft(data,d.id,persona));setModal(null);toast('הטיוטה נמחקה');}catch(e){toast((e as Error).message);}}}>מחיקת הטיוטה</button><button className="btn" onClick={()=>setModal(null)}>ביטול</button></div></ModalBox>:null;})()}{modal?.kind==='brief-wizard'&&<BriefWizardV2 key={modal.draft.id} draft={modal.draft} existing={modal.existing} author={persona} briefs={data.briefs} onClose={()=>setModal(null)} onSend={draft=>{try{commit(submitBrief(data,draft,persona));toast('הבריף נשלח לאישור הטראפיק');return true;}catch(e){toast((e as Error).message);return false;}}} makeDraft={()=>({...newBrief(data.nextId),briefNumber:''})} onSaveDraft={draft=>{try{commit(saveBriefDraft(data,draft,persona));setModal(null);toast('הטיוטה נשמרה בלשונית טיוטות');}catch(e){toast((e as Error).message);}}}/>}{modal?.kind==='edit'&&<BriefForm members={data.members} key={`${modal.draft.id}-${modal.draft.round}`} draft={modal.draft} onClose={()=>setModal(null)} onSubmit={draft=>{try{commit(draft.stage==='active'?saveBriefRevision(data,draft,true,persona):submitBrief(data,draft,persona));setModal(null);toast('נשלח לאישור הטראפיק');}catch(e){toast((e as Error).message);}}} onSave={draft=>{if(draft.stage==='active'){commit(saveBriefRevision(data,draft,false,persona));setModal(null);toast('טיוטת העדכון נשמרה. הגרסה המאושרת נשארה ללא שינוי');return;}commit(saveBriefDraft(data,draft,persona));setModal(null);toast('הטיוטה נשמרה');}}/>}
 {modal?.kind==='review'&&!taskForm&&(()=>{const rb=data.briefs.find(b=>b.id===modal.id);if(!rb)return null;const approved=(msg:string)=>{setModal(null);setView('active');setSelected(null);setMobilePanel('briefs');setGroup('priority');setStatuses(['waiting','working','done']);setCollapsedGroups([]);toast(msg);};return <AssignWizardV2 key={modal.id} brief={rb} data={data} actor={persona} tabs={assignTabsFor(rb)} roleLabel={personRole} onClose={()=>setModal(null)} onForm={()=>setTaskForm(true)} onApprove={(assignments,plans)=>{try{commit(approveWithMemberPlans(data,modal.id,assignments,plans,persona));setModal(null);setView('active');setSelected(null);setMobilePanel('briefs');setGroup('priority');setStatuses(['waiting','working','done']);setCollapsedGroups([]);toast('השיבוץ אושר והבריף נוסף לרשימת המשימות של כל איש צוות.');}catch(e){toast((e as Error).message);}}} onReturn={note=>{try{commit(returnBrief(data,modal.id,note,persona));setModal(null);setSelected(null);toast('הבריף הוחזר להתקציבאי/ת להשלמות');}catch(e){toast((e as Error).message);}}} onParallel={(assignments,plans,note)=>{try{commit(approveWithCompletion(data,modal.id,assignments,plans,note,persona));approved('הבריף נכנס לעבודה, וההשלמות נשלחו להתקציבאי/ת.');}catch(e){toast((e as Error).message);}}} onWait={(assignments,plans,note)=>{try{commit(returnBrief(saveTrafficDraft(data,modal.id,assignments,plans,persona,note),modal.id,note,persona));setModal(null);setSelected(null);toast('השיבוץ נשמר והבריף הוחזר להתקציבאי/ת להשלמות');}catch(e){toast((e as Error).message);}}} onDraft={(assignments,plans)=>{try{commit(assignments?saveTrafficDraft(data,modal.id,assignments,plans,persona):{...data,briefs:data.briefs.map(x=>x.id===modal.id?{...x,trafficDraft:undefined}:x)});setModal(null);if(assignments)toast('השיבוץ נשמר בבריף');}catch(e){toast((e as Error).message);}}}/>;})()}
 {modal?.kind==='review'&&taskForm&&<ReviewForm tools={<WizardTools onStart={()=>setTaskForm(false)} onForm={()=>setTaskForm(false)} formOn/>} key={modal.id} data={data} brief={data.briefs.find(b=>b.id===modal.id)!} onClose={()=>setModal(null)} onApprove={(assignments,plans)=>{try{commit(approveWithMemberPlans(data,modal.id,assignments,plans,persona));setModal(null);setView('active');setSelected(null);setMobilePanel('briefs');setGroup('priority');setStatuses(['waiting','working','done']);setCollapsedGroups([]);toast('השיבוץ אושר והבריף נוסף לרשימת המשימות של כל איש צוות.');}catch(e){toast((e as Error).message);}}} onReturn={note=>{try{commit(returnBrief(data,modal.id,note,persona));setModal(null);setSelected(null);toast('הבריף הוחזר להתקציבאי/ת להשלמות');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='revision'&&<RevisionReview brief={data.briefs.find(b=>b.id===modal.id)!} data={data} onClose={()=>setModal(null)} onAction={(action,assign,note)=>{try{commit(action==='approve'?approveBriefRevision(data,modal.id,assign,persona):action==='return'?returnBriefRevision(data,modal.id,note,persona):setBriefFrozen(data,modal.id,true,note,persona));setSelected(null);setMobilePanel('briefs');setModal(null);toast(action==='approve'?'העדכון אושר והצוותים קיבלו הודעה':action==='return'?'העדכון הוחזר להתקציבאי/ת להשלמות':'הבריף הוקפא ונשלחה לצוותים הודעת עצירה');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='approved-completion'&&(user==='account'||user==='traffic')&&<ApprovedCompletionDialog brief={data.briefs.find(b=>b.id===modal.id)!} canEdit={user==='traffic'&&canBrief(data.briefs.find(b=>b.id===modal.id)!,'complete')} onClose={()=>setModal(null)} onSave={notes=>{try{update(s=>updateCompletionNotes(s,modal.id,notes,persona));setModal(null);toast('ההערות עודכנו בסיכום הביצוע ונשלחו להתקציבאי/ת');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='view-member-completion'&&<MemberCompletionView brief={data.briefs.find(b=>b.id===modal.id)!} role={modal.role} members={data.members} viewer={persona} viewerId={isWorker?memberId:undefined} onEdit={()=>setModal({kind:'member-completion',id:modal.id,role:modal.role})} onClose={()=>setModal(null)} onDecide={(decision,note)=>{try{commit(decideMemberSummary(data,modal.id,modal.role,decision,note,persona));setModal(null);toast(decision==='approved'?'הסיכום אושר ונשלח להתקציבאי/ת':'ההערות נשלחו לאיש הצוות');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='complete'&&<CompletionForm brief={data.briefs.find(b=>b.id===modal.id)!} members={data.members} onClose={()=>setModal(null)} onFinish={(fields,confirmed)=>{try{commit(finishBrief(data,modal.id,fields,confirmed,persona));setModal(null);if(selected===modal.id){if(briefTrail.current.length)closeBriefView();else setSelected(null);}toast('סיכום הביצוע נשלח להתקציבאי/ת והבריף עבר לבוצעו ונשלחו');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='read-update'&&(()=>{const ub=data.briefs.find(b=>b.id===modal.id);if(!ub)return null;if(taskForm)return <TaskCard tools={<WizardTools onStart={()=>setTaskForm(false)} onForm={()=>setTaskForm(false)} formOn/>} brief={ub} role={memberRole} memberId={memberId} onClose={()=>setModal(null)} onAck={()=>{}} onAckStart={()=>{}} onWork={st=>changeWork(ub,st)} onSummary={mode=>setModal(mode==='view'?{kind:'view-member-completion',id:ub.id,role:memberRole}:{kind:'member-completion',id:ub.id,role:memberRole})} onOpenBrief={()=>{setModal(null);openBrief(ub.id);}} onChat={()=>{update(s=>acknowledgeUpdate(s,modal.id,memberId));setModal(null);openBrief(ub.id);}}/>;return <TaskWizard onForm={()=>setTaskForm(true)} mode="update" brief={ub} role={memberRole} memberId={memberId} members={data.members} accountName={USERS[briefAccount(ub)]?.full||''} trafficName={USERS[briefTraffic(ub)]?.full||''} pending={false} status={roleStatus(ub,memberRole)} roleLabel={personRole} onClose={()=>setModal(null)} onAck={()=>{}} onAckStart={()=>{}} onStart={()=>{}} onChat={()=>{update(s=>acknowledgeUpdate(s,modal.id,memberId));setModal(null);openBrief(ub.id);}} onRead={()=>{update(s=>acknowledgeUpdate(s,modal.id,memberId));toast('אישור הקריאה נשמר בצ׳אט ובהיסטוריית הבריף');}}/>;})()}
 {modal?.kind==='studio-review'&&<StudioReviewForm brief={data.briefs.find(b=>b.id===modal.id)!} canDecide={can('review')&&data.briefs.find(b=>b.id===modal.id)?.studioReview?.reviewer===memberId} onClose={()=>setModal(null)} onDecision={(decision,note)=>{try{commit(decideStudioReview(data,modal.id,decision,note,memberId));setModal(null);toast(decision==='approved'?'הביצוע אושר. ההחלטה נשלחה לטראפיק ונשמרה בצ׳אט':'נשלחו תיקונים');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='member'&&<MemberForm member={data.members.find(m=>m.id===modal.id)!} onClose={()=>setModal(null)} onSave={member=>{update(s=>({...s,members:s.members.map(m=>m.id===member.id?member:m)}));setModal(null);toast('זמינות איש הצוות עודכנה');}}/>}
 {modal?.kind==='approval-info'&&(()=>{const b=data.briefs.find(x=>x.id===modal.id)!;const traffic=modal.source==='traffic',summary=modal.source==='summary';const reviewer=data.members.find(m=>m.id===b.studioReview?.reviewer);const missing=missingTeamSummaries(b).map(role=>role+' · '+(data.members.find(m=>m.id===b.assignees[role])?.name||'לא שובץ')).join(' · ');return <ModalBox leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} title={summary?'ממתין לסיכומי ביצוע':'ממתין לאישור'} headingMeta={!summary&&<BriefEventStamp brief={b} kind={traffic?'traffic':'studio'}/>} onClose={()=>setModal(null)}><ReadField label="הבריף" value={b.client+' · '+b.title}/>{!summary&&<><ReadField label="מחכים לאישור של" value={traffic?USERS[briefTraffic(b)].full+' · טראפיק':reviewer?reviewer.name+' · '+reviewer.role:(b.approvers||[]).join(' · ')||'לא הוגדר גורם מאשר'}/><ReadField label="מה נדרש לאשר?" value={traffic?(b.revision?.status==='pending'?'עדכון לבריף הפעיל':'בדיקת הבריף ושיבוץ הצוות'):'החומרים שבוצעו בסטודיו'}/></>}{missing&&<ReadField label="מי טרם הגיש סיכום ביצוע?" value={missing}/>}<div className="modal-actions">{isTraffic(persona)&&canHandleTraffic(b,persona)&&canBrief(b,'comment')&&!traffic&&trafficReminderTargets(data,b,summary?'summary':'approval').length>0&&<button className="btn green" onClick={()=>{update(s=>sendTrafficReminder(s,b.id,summary?'summary':'approval',persona));setModal(null);toast('התזכורת נשלחה לעוזר של מי שממתינים לטיפולו.');}}>שלח תזכורת</button>}{!summary&&b.studioReview&&<button className="btn" onClick={()=>setModal({kind:'studio-review',id:b.id})}>לפרטי הביצוע והחומרים</button>}</div></ModalBox>;})()}
 {(modal?.kind==='freeze-edit'||modal?.kind==='freeze-info'&&user==='traffic'&&canBrief(data.briefs.find(b=>b.id===modal.id)!,'freeze'))&&<FreezeForm brief={data.briefs.find(b=>b.id===modal.id)!} onClose={()=>setModal(null)} onReview={()=>setModal({kind:'revision',id:modal.id})} onUnfreeze={()=>{update(s=>setBriefFrozen(s,modal.id,false,'',persona));setModal(null);toast('ההקפאה בוטלה והבריף חזר לסטטוס הקודם');}} onSave={note=>{update(s=>setBriefFrozen(s,modal.id,true,note,persona));setModal(null);toast('ההקפאה נשמרה ונשלחו עדכונים לגורמים הרלוונטיים');}}/>}
 {modal?.kind==='freeze-info'&&(user!=='traffic'||!canBrief(data.briefs.find(b=>b.id===modal.id)!,'freeze'))&&<FreezeInfo brief={data.briefs.find(b=>b.id===modal.id)!} canEdit={user==='account'&&canBrief(data.briefs.find(b=>b.id===modal.id)!,'edit')} onClose={()=>setModal(null)} onEdit={()=>openEdit(data.briefs.find(b=>b.id===modal.id)!)}/>}
 {modal?.kind==='studio-transfer'&&<ModalBox leading={(()=>{const x=data.briefs.find(b=>b.id===modal.id);return x&&<ClientLogoBadge client={x.client} logo={CLIENT_LOGOS[x.client]}/>;})()} title="איזו משימה להעביר?" onClose={()=>setModal(null)}><div className="modal-actions multiple">{studioRoles(data.briefs.find(b=>b.id===modal.id)!).map(role=><button key={role} className="btn" onClick={()=>setModal({kind:'reassign',id:modal.id,role})}>{role} · {data.members.find(m=>m.id===data.briefs.find(b=>b.id===modal.id)!.assignees[role])?.name||'טרם שובץ'}</button>)}</div></ModalBox>}
 {modal?.kind==='approval'&&(()=>{const ab=data.briefs.find(b=>b.id===modal.id);if(!ab)return null;return <ApprovalCard brief={ab} role={modal.role} members={data.members} onClose={()=>setModal(null)} onApprove={()=>{try{commit(decideApproval(data,ab.id,modal.role,'approved','',[],persona));setModal(null);toast('הביצוע אושר והטראפיק עודכנה');}catch(e){toast((e as Error).message);}}} onCorrections={()=>setModal({kind:'corrections',id:ab.id,role:modal.role})} onOpenBrief={()=>{setModal(null);openBrief(ab.id);}} onChat={()=>{setModal(null);openBrief(ab.id);}}/>;})()}
 {modal?.kind==='corrections'&&(()=>{const ab=data.briefs.find(b=>b.id===modal.id);if(!ab)return null;return <CorrectionsForm brief={ab} members={data.members} onClose={()=>setModal({kind:'approval',id:ab.id,role:modal.role})} onSend={(note,targets)=>{try{commit(decideApproval(data,ab.id,modal.role,'changes',note,targets,persona));setModal(null);toast('ההערות נשלחו לאנשי הצוות שנבחרו');}catch(e){toast((e as Error).message);}}}/>;})()}
 {modal?.kind==='reminder'&&(()=>{const rb=data.briefs.find(b=>b.id===modal.id);if(!rb)return null;return <ReminderForm brief={rb} kind={modal.reminder} memberId={modal.memberId} members={data.members} defaultText={trafficReminderText(modal.reminder,persona)} onClose={()=>setModal(null)} onSend={text=>{try{update(s=>sendTrafficReminder(s,rb.id,modal.reminder,persona,modal.memberId,text));setModal(null);toast('התזכורת נשלחה ל'+(data.members.find(m=>m.id===modal.memberId)?.name||USERS[modal.memberId as UserId]?.full||''));}catch(e){toast((e as Error).message);}}}/>;})()}
 {modal?.kind==='task'&&(()=>{const tb=data.briefs.find(b=>b.id===modal.id);if(!tb)return null;const st=roleStatus(tb,memberRole);const chat=()=>{setModal(null);openBrief(tb.id);setTimeout(()=>(document.querySelector('.chat-composer textarea, .chat-input textarea, [data-chat-input]') as HTMLElement|null)?.focus(),500);};if(!taskForm&&(st!=='done'||pendingBriefAssignment(tb,memberId)))return <TaskWizard onForm={()=>setTaskForm(true)} brief={tb} role={memberRole} memberId={memberId} members={data.members} accountName={USERS[briefAccount(tb)]?.full||''} trafficName={USERS[briefTraffic(tb)]?.full||''} pending={!!pendingBriefAssignment(tb,memberId)} status={st} roleLabel={personRole} onClose={()=>setModal(null)} onAck={()=>acknowledge(tb)} onAckStart={()=>{try{update(s=>setMemberWorkStatus(acknowledgeBriefAssignment(s,tb.id,persona),tb.id,memberId,'working'));toast('קבלת הבריף אושרה והעבודה התחילה');}catch(e){toast((e as Error).message);}}} onStart={()=>changeWork(tb,'working')} onChat={chat}/>;return <TaskCard tools={st!=='done'||pendingBriefAssignment(tb,memberId)?<WizardTools onStart={()=>setTaskForm(false)} onForm={()=>setTaskForm(false)} formOn wizardLabel="חזרה לאשף"/>:undefined} brief={tb} role={memberRole} memberId={memberId} onClose={()=>setModal(null)} onAck={()=>acknowledge(tb)} onAckStart={()=>{try{update(s=>setMemberWorkStatus(acknowledgeBriefAssignment(s,tb.id,persona),tb.id,memberId,'working'));toast('קבלת הבריף אושרה והעבודה התחילה');}catch(e){toast((e as Error).message);}}} onWork={st=>{if(st==='done'&&memberSummaryAction(tb,memberRole).mode!=='view'){setModal({kind:'member-completion',id:tb.id,role:memberRole});return;}changeWork(tb,st);}} onSummary={mode=>setModal(mode==='view'?{kind:'view-member-completion',id:tb.id,role:memberRole}:{kind:'member-completion',id:tb.id,role:memberRole})} onOpenBrief={()=>{setModal(null);openBrief(tb.id);}} onChat={()=>{setModal(null);openBrief(tb.id);setTimeout(()=>(document.querySelector('.chat-composer textarea, .chat-input textarea, [data-chat-input]') as HTMLElement|null)?.focus(),500);}}/>;})()}
 {modal?.kind==='complete-assign'&&(()=>{const cb=data.briefs.find(b=>b.id===modal.id);if(!cb)return null;return <CompleteAssignmentForm brief={cb} data={data} initialRole={modal.role} allowedMemberIds={departmentMembers(cb.department)} onClose={()=>setModal(null)} onSave={(staff,approvers)=>{try{let next=data;for(const c of staff)next=placeMemberBrief(reassignMember(next,cb.id,c.role,c.memberId,persona),c.memberId,cb.id,c.placement,persona);for(const a of approvers)next=a.role.startsWith('informed:')?assignInformed(next,cb.id,a.role.slice(9),a.id,persona):assignApprover(next,cb.id,a.role,a.id,persona);commit(next);setModal(null);toast('השיבוץ עודכן.');}catch(e){toast((e as Error).message);}}}/>;})()}
 {modal?.kind==='reassign-plan'&&<MemberPlacementDialog data={data} brief={data.briefs.find(b=>b.id===modal.id)!} memberId={modal.memberId} onClose={()=>setModal(null)} onConfirm={placement=>{try{commit(placeMemberBrief(reassignMember(data,modal.id,modal.role,modal.memberId,persona),modal.memberId,modal.id,placement,persona));setModal(null);toast('איש הצוות והמיקום ברשימת המשימות עודכנו.');}catch(e){toast((e as Error).message);}}}/>}
 {modal?.kind==='reassign'&&<StaffPicker allowedMemberIds={isStudioManager?studioMembers.filter(m=>!departmentMembers(data.briefs.find(b=>b.id===modal.id)!.department)||departmentMembers(data.briefs.find(b=>b.id===modal.id)!.department)!.includes(m.id)).map(m=>m.id):departmentMembers(data.briefs.find(b=>b.id===modal.id)!.department)} role={modal.role} data={data} onClose={()=>setModal(null)} onSelect={id=>setModal({kind:'reassign-plan',id:modal.id,role:modal.role,memberId:id})}/> }
 {modal?.kind==='restore'&&user==='account'&&<ModalBox leading={(()=>{const x=data.briefs.find(b=>b.id===modal.id);return x&&<ClientLogoBadge client={x.client} logo={CLIENT_LOGOS[x.client]}/>;})()} title="החזר להמשך עבודה" onClose={()=>setModal(null)}><p>כיצד להמשיך עם הבריף?</p><div className="modal-actions multiple"><button className="btn green" onClick={()=>openEdit(nextRound(data.briefs.find(b=>b.id===modal.id)!,persona))}>פתיחת בריף תיקונים</button><button className="btn" onClick={()=>{update(s=>restoreCompletedBrief(s,modal.id,persona));setModal(null);navigate('done');toast('הבריף הוחזר לבריפים מבוצעים ולבוצעו ונשלחו אצל הטראפיק');}}>החזרה לבריפים מבוצעים</button></div></ModalBox>}
 {modal?.kind==='close'&&user==='account'&&<ModalBox leading={(()=>{const x=data.briefs.find(b=>b.id===modal.id);return x&&<ClientLogoBadge client={x.client} logo={CLIENT_LOGOS[x.client]}/>;})()} title="סגירת בריף" onClose={()=>setModal(null)}><div className="modal-scroll"><ReadField label="הבריף" value={data.briefs.find(b=>b.id===modal.id)!.title}/><p>סגירה מעבירה את הבריף לארכיון ושומרת את הסיכומים וההיסטוריה.</p></div><div className="modal-actions"><button className="btn dark" onClick={()=>{try{update(s=>closeBrief(s,modal.id,persona));setModal(null);toast('הבריף הועבר לארכיון');}catch(e){toast((e as Error).message);}}}>אישור סגירה</button></div></ModalBox>}
 {modal?.kind==='profile'&&<ProfileSettings user={currentProfile} department={data.organization!.teams.find(team=>team.id===currentProfile.teamId)?.name} onPreview={setPreviewAppearance} onClose={()=>{setPreviewAppearance(null);setModal(null);}} onSave={details=>{commit(saveUserProfile(data,persona,details));toast('ההגדרות האישיות נשמרו');}}/>}
 {modal?.kind==='reset' &&<ModalBox title="איפוס ההדגמה" onClose={()=>setModal(null)}><p>הבריפים וההודעות שהוספת יימחקו מהדפדפן הזה, ונתוני הדוגמה יחזרו למצב ההתחלתי.</p><div className="modal-actions"><button className="btn red" onClick={()=>{setData(seed());switchUser('traffic');setModal(null);setStarted(false);}}>איפוס ההדגמה</button></div></ModalBox>}
</></WorkflowEntryContext.Provider>;
 const selectedBriefId=selected;
 const managerOverview=(isTrafficManager&&scopedTraffic==='all')||(isAccountManager&&scopedAccount==='all')||(isStudioManager&&studioScope==='all')||showExtraOverview;
 const statisticsViewer=isTrafficManager&&scopedTraffic!=='all'?scopedTraffic:isAccountManager&&scopedAccount!=='all'?scopedAccount:isStudioManager&&studioScope!=='all'?memberUser(studioScope):persona;
 const managerStatisticsScope={label:isTrafficManager?'הטראפיק':isAccountManager?'ניהול לקוחות':isStudioManager?'הסטודיו':'הצוות',briefIds:accountBriefs.map(b=>b.id),...(isTrafficManager?{trafficIds:TRAFFICS}:isAccountManager?{accountIds:accountOwners}:isStudioManager?{memberIds:studioMembers.map(m=>m.id)}:{memberIds:[...new Set(accountBriefs.flatMap(b=>Object.values(b.assignees)))]})};
 const renderWorkspace=(detail:boolean)=>{const brief=detail?data.briefs.find(b=>b.id===selectedBriefId):undefined;const inlineBrief=detail?brief:null;const selected=detail?brief?.id:null;return (view==='statistics'?(isTrafficManager||isAccountManager)?<ManagerStatistics key={persona} data={data} managerId={persona} initialPerson={managerOverview?'all':statisticsViewer}/>:isStudioManager?<StudioManagerStatistics key={persona} data={data} managerId={persona} initialPerson={managerOverview?'all':statisticsViewer}/>:managerOverview?<BriefStatistics data={data} managerScope={managerStatisticsScope}/>:<PersonalStatistics data={data} viewer={statisticsViewer}/>:<WorkspacePanes enabled={!!selected&&!isMobile} narrow={narrow} selected={!!selected&&!isMobile} traffic={true}>
 <main className="main-column" ref={alignBriefHeader}><div className={"design-page-heading "+(!inlineBrief&&view!=='calendar'&&!view.endsWith('-team')?'list-heading-in-toolbar':'')+(!inlineBrief&&view.endsWith('-team')?' is-team-heading':'')}>{inlineBrief?<div className="brief-page-heading"><ClientLogoBadge client={inlineBrief.client} logo={CLIENT_LOGOS[inlineBrief.client]}/><div><small>{inlineBrief.client}</small><h1>{inlineBrief.title}</h1></div><div id="brief-heading-actions" className="brief-heading-actions"/></div>:<h1>{view.endsWith('-team')?`סטטוס צוותים · ${listLabel}`:listLabel}</h1>}{inlineBrief&&<button type="button" className="traffic-brief-close" aria-label="סגירת הבריף וחזרה למסך הקודם" title="סגירת הבריף" onClick={closeBriefView}><AnimatedIcon name="x" size={21}/></button>}</div><h1 className="traffic-mobile-title">{inlineBrief?`${inlineBrief.client} · ${inlineBrief.title}`:view.endsWith('-team')?`סטטוס צוותים · ${listLabel}`:`${listLabel}${view==='calendar'?'':` (${listCount})`}`}</h1>
 {!isWorker&&!inlineBrief&&<nav className="mobile-hierarchy" aria-label="ניווט וסינון במובייל">
 {isAccountManager?managerNavigation:<div className={"mobile-primary "+(user==='traffic'?'with-calendar':'')}><MobileBriefFolder view={view} items={briefFolders} onSelect={v=>{navigate(v);setStatuses(['waiting','working','done']);}}/>{user==='traffic'?<button className={view.endsWith('-team')?'selected':''} aria-pressed={view.endsWith('-team')} onClick={()=>navigate(isStudioManager?'studio-team':'creative-team')}>סטטוס צוותים</button>:<button className="mobile-new-brief" aria-label="פתיחת בריף חדש" onClick={()=>openEdit()}><Plus size={18}/> בריף חדש</button>}{user==='traffic'&&<button className={view==='calendar'?'selected':''} aria-pressed={view==='calendar'} onClick={()=>navigate('calendar')}>לוח שנה</button>}</div>}
 {view==='calendar'?null:view.endsWith('-team')?<div className="mobile-team-tabs" aria-label="סוג צוות">{teamViews.map(([v,label])=><button key={v} aria-pressed={view===v} className={view===v?'selected':''} onClick={()=>navigate(v)}>{label}</button>)}</div>:<>
 <div className="mobile-brief-focus">{focusPicker}</div><div className="mobile-compact-filters with-sort">{<MenuSelect aria-label="מיון בריפים" value={group} onChange={e=>{setGroup(e.target.value);setExpanded([]);}}>{sortOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</MenuSelect>}<MenuSelect aria-label="סוג הבריף במובייל" value={type} onChange={e=>setType(e.target.value)}><option value="all">כל הסוגים</option><option value="creative">קריאייטיב</option><option value="studio">סטודיו</option></MenuSelect>{view==='active'&&<MenuSelect aria-label="סטטוס הבריף במובייל" value={statuses.length===1?statuses[0]:'all'} onChange={e=>setStatuses(e.target.value==='all'?['waiting','working','done']:[e.target.value as WorkStatus])}><option value="all">כל הסטטוסים</option><option value="waiting">בהמתנה</option><option value="working">בעבודה</option><option value="done">הסתיים</option></MenuSelect>}</div>
 </>}
 </nav>}
 {isWorker&&!inlineBrief&&<div className="view-switch art-top-controls"><Tabs value={view} onValueChange={v=>navigate(v as View)} dir="rtl"><TabsList className="filter-tabs"><TabsTrigger value="active">המשימות שלי ({myBriefs.length})</TabsTrigger><TabsTrigger value="linked">לידיעה ולאישור</TabsTrigger></TabsList></Tabs>{workerViewControl}</div>}
 {!isMobile&&brief?fullBrief:
 view==='calendar'?<OfficeCalendar key={persona+'-'+(studioScope)+'-'+calendarTab} members={data.members} planning={planningOn?(()=>{const accountPlanner=user==='account'&&!isAccountManager&&!isWorker;return {briefs:data.briefs.filter(b=>visibleBrief(data,persona,b)&&(!(isWorker||studioPersonal)||Object.values(b.assignees).includes(memberId))&&(!accountPlanner||briefAccount(b)===persona)),self:(isWorker||studioPersonal)?memberId:undefined,members:data.members,isMine:b=>(isWorker||studioPersonal)?Object.values(b.assignees).includes(memberId):isTraffic(persona)?!isTrafficManager&&briefTraffic(b)===persona:briefAccount(b)===persona,defaultMine:isTraffic(persona)?!isTrafficManager:false,mineMenu:(m:boolean,set:(v:boolean)=>void)=><ScopeMenu label="אילו בריפים להציג" mine={m} onChange={set}/>,hideMine:isTrafficManager||isAccountManager||isStudioManager||isWorker||studioPersonal||accountPlanner,compact:isWorker||studioPersonal,accounts:accountPlanner?[]:ACCOUNTS.map(a=>({id:a,name:USERS[a].full})),accountOf:briefAccount,onLocate:locateBrief,railTarget:planningRail};})():undefined} person={isWorker?{name:me.full,team:memberRole}:studioPersonal?{name:me.full,team:'סטודיו'}:undefined} title={studioPersonal?'לוח השנה שלי':isTrafficManager||isAccountManager||isStudioManager?'לוח שנה · דשבורד משותף':undefined} team={studioPersonal?undefined:isTrafficManager?TRAFFICS.map(t=>({name:USERS[t].full,team:'טראפיק'})):isAccountManager?accountOwners.map(a=>({name:USERS[a].full,team:'תקציבאי/ת'})):isStudioManager?studioMembers.map(m=>({name:m.name,team:m.role})):undefined}/>:
 view.endsWith('-team')?<TeamList data={{...data,briefs:isTraffic(persona)?visible:accountBriefs,members:isStudioManager?studioMembers:data.members}} onOpenBrief={openBrief} onDashboard={isStudioManager?selectStudioScope:undefined} mine={isTraffic(persona)?(b:Brief)=>briefTraffic(b)===persona:undefined} studio={view==='studio-team'} directors={view==='director-team'} roles={view==='creative-team'?['ארט']:view==='copy-team'?['קופירייטרים']:undefined} onEdit={id=>setModal({kind:'member',id})} onToggle={id=>{if(!can('assign')){toast('אין הרשאה לעדכון הצוות.');return;}update(s=>({...s,members:s.members.map(m=>m.id===id?{...m,active:!m.active,reason:m.active?'לא זמין':''}:m)}));}}/>:
 <><div className={"list-toolbar desktop-list-controls "+(isWorker?"worker-list-controls":"")}><div className="list-title-status"><div className="list-title-count"><h1 className="design-list-title">{listLabel}</h1></div></div>{isWorker&&!v2Rows?workerViewControl:<div className="v2-filters">{personalTrafficList&&<div className="fd-scope-toggle" role="group" aria-label="אילו בריפים להציג">{([['mine','הבריפים שלי'],['all','כל הבריפים']] as const).map(([v,l])=><button key={v} type="button" aria-pressed={trafficBriefVisibility===v} onClick={()=>{setTrafficBriefVisibility(v);setExpanded([]);}}>{l}</button>)}</div>}{v2Rows&&!isWorker&&<div className="v2-filter dept-filter"><V2HoverMenu label="סוג בריף" className="v2-filter-trigger" items={['all','קריאייטיב','סושיאל','סטודיו','סטודיו AI'].map(v=>({value:v,label:v==='all'?'כולם':v.replace(/AI/g,'AI\u200F'),selected:deptFilter===v,onSelect:()=>{setDeptFilter(v);setExpanded([]);}}))}><span>סוג בריף: <b>{deptFilter==='all'?'כולם':deptFilter.replace(/AI/g,'AI\u200F')}</b></span><DesignIcon name="imgVector1"/></V2HoverMenu></div>}{<div className="v2-filter"><V2HoverMenu label="מיון לפי" className="v2-filter-trigger primary" items={sortOptions.map(([value,label])=>({value,label,selected:group===value,onSelect:()=>{setGroup(value);setExpanded([]);setCollapsedGroups([]);setExpandedMemberGroups([]);}}))}><span>מיון לפי: <b>{sortOptions.find(([value])=>value===group)?.[1]||'מועד הגשה'}</b></span><DesignIcon name="imgVector"/></V2HoverMenu></div>}{!isWorker&&focusPicker}{view==='active'&&<div className="v2-filter status-filter"><V2HoverMenu label="סטטוס" className="v2-filter-trigger" items={[{value:'all',label:'כולם',selected:statuses.length===3||statuses.length===0,onSelect:()=>setStatuses(['waiting','working','done'])},...(['waiting','working','done'] as WorkStatus[]).map(v=>({value:v,label:WORK[v],selected:statuses.length===1&&statuses[0]===v,onSelect:()=>setStatuses([v])}))]}><span>סטטוס: <b>{statuses.length===1?WORK[statuses[0]]:'כולם'}</b></span><DesignIcon name="imgVector1"/></V2HoverMenu></div>}{sharedTraffic&&v2Rows&&<div className="v2-filter traffic-filter"><V2HoverMenu label="טראפיק" className="v2-filter-trigger" items={trafficMenuItems.map(i=>({value:i.value,label:i.label,selected:i.selected,onSelect:i.onSelect||(()=>{})}))} renderMenu={close=><PersonMenu label="טראפיק" items={trafficMenuItems.map(i=>({...i,onSelect:()=>{close();i.onSelect?.();}}))} onClose={close}/>}><span>טראפיק: <b>{trafficFilterOn==='all'?'כולן':USERS[trafficFilterOn as TrafficId].full}</b></span><DesignIcon name="imgVector1"/></V2HoverMenu></div>}<label className="fd-search"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l4.5 4.5"/></svg><input aria-label="חיפוש בריפים" placeholder="חיפוש" value={search} onChange={e=>{if(selected)setSelected(null);setSearch(e.target.value);}}/></label></div>}</div>
 <div className="mobile-nav legacy-mobile-nav">{user==='account'&&can('create')&&<MenuSelect aria-label="חלוקת בריפים" value={group} onChange={e=>setGroup(e.target.value)}><option value="deadline">לפי מועד הגשה</option><option value="priority">לפי עדיפות</option></MenuSelect>}{navItems.map(([v,t,c])=><button className={`pill ${view===v?'dark':''}`} key={v} onClick={()=>navigate(v)}>{t} ({c})</button>)}{user==='account'&&can('create')&&<button className="pill green" onClick={()=>openEdit()}>+ בריף חדש</button>}</div>
 <Tabs className={'brief-day-layout '+(dayNavigation?'with-day-navigation':'')} dir="rtl" value={briefDay} onValueChange={day=>{setBriefDay(day);setExpanded([]);}}>
 {dayNavigation&&<TabsList variant="line" className="brief-day-navigation" aria-label={group==='deadline'?'בריפים לפי יום הדדליין':'בריפים לפי יום העבודה'}>{dayOptions.map(day=><TabsTrigger key={day} value={day} data-drop-bucket={allowPriorityDrag&&day!=='באיחור'?day:undefined} data-drag-owner={priorityOwner||''} onDragOver={event=>{if(allowPriorityDrag&&dragged!==null&&draggedMember===priorityOwner&&day!=='באיחור')event.preventDefault();}} onDrop={event=>{if(allowPriorityDrag&&dragged!==null&&draggedMember===priorityOwner&&day!=='באיחור'){event.preventDefault();moveToBucket(dragged,day as PlanDay,priorityOwner);}}}>{day} · {headerBriefCount(groups[day]||[])}</TabsTrigger>)}</TabsList>}
 <TabsContent value={briefDay} asChild><div className="brief-list" key={`${user}-${view}-${group}-${trafficBriefVisibility}-${JSON.stringify(briefFocusSelection)}-${dayNavigation?briefDay:''}`}>{['active','pending','done','linked'].includes(view)&&<BriefListSeen state={data} viewer={persona} ids={(dayNavigation?groups[briefDay]||[]:filtered).map(b=>b.id)} surface={view as AssistantReadSurface} active={!selected&&mobilePanel==='briefs'} onSeen={()=>setData(s=>s?markAssistantSurfaceSeen(s,persona,(dayNavigation?groups[briefDay]||[]:filtered).map(b=>b.id),view as AssistantReadSurface):s)}/>}{Object.entries(groups).filter(([label])=>!dayNavigation||label===briefDay).sort(([a],[b])=>group==='member'&&!isWorker?Number(memberCategory(a)==='סטודיו')-Number(memberCategory(b)==='סטודיו'):(isWorker||group==='deadline'||priorityMode)?['באיחור','היום','מחר','מחרתיים','בהמשך'].indexOf(a)-['באיחור','היום','מחר','מחרתיים','בהמשך'].indexOf(b):0).map(([label,items],index,orderedGroups)=>{const memberGroup=!ownerGrouped&&group==='member'&&!isWorker;const name=memberGroup?(data.members.find(m=>m.id===label)?.name||'טרם שובץ'):(isWorker||priorityMode)&&['היום','מחר','מחרתיים','בהמשך'].includes(label)?selectedWorkMember?'משימות ל'+(label==='בהמשך'?'המשך':label):'מתוכנן ל'+(label==='בהמשך'?'המשך':label):label;const redundantHeading=!ownerGrouped&&!memberGroup&&!dayNavigation&&Object.keys(groups).length===1&&['מחכים לאישור','בטיפול הטראפיק',doneLabel,'ארכיון'].includes(label);const collapsed=dayNavigation||redundantHeading?false:memberGroup?!expandedMemberGroups.includes(label):collapsedGroups.includes(label);return <Fragment key={label}>{memberGroup&&(index===0||memberCategory(orderedGroups[index-1][0])!==memberCategory(label))&&<h2 className="member-category-heading">{memberCategory(label)}</h2>}<section className={"brief-group "+(memberGroup?"member-brief-group member-card ":"")+(allowPriorityDrag&&dragged!==null?"priority-drop-group":"")} key={label} data-drop-bucket={allowPriorityDrag?label:undefined} data-drag-owner={priorityOwner||''} onDragOver={e=>{if(allowPriorityDrag&&dragged!==null&&draggedMember===priorityOwner)e.preventDefault();}} onDrop={e=>{if(allowPriorityDrag&&dragged!==null&&draggedMember===priorityOwner){e.preventDefault();moveToBucket(dragged,label as PlanDay,priorityOwner);}}}>{memberGroup?<MemberBanner member={data.members.find(m=>m.id===label)} name={name} count={headerBriefCount(items)} expanded={!collapsed} onToggle={()=>setExpandedMemberGroups(x=>x.includes(label)?[]:[label])}/>:!redundantHeading&&<h3>{isWorker?<span className="worker-day-heading">{name} · {headerBriefCount(items)} {headerBriefCount(items)===1?'בריף':'בריפים'}</span>:<button className="v2-group-toggle" aria-label={`${collapsed?'פתיחת':'סגירת'} ${memberGroup?'הבריפים של':'קבוצת'} ${name}`} aria-expanded={!collapsed} aria-controls={memberGroup?`member-briefs-${label}`:undefined} onClick={()=>memberGroup?setExpandedMemberGroups(x=>x.includes(label)?[]:[label]):setCollapsedGroups(x=>x.includes(label)?x.filter(g=>g!==label):[...x,label])}><span className="v2-group-arrow">{collapsed?<ChevronDown size={13}/>:<ChevronUp size={13}/>}</span>{name} · {headerBriefCount(items)} {headerBriefCount(items)===1?'בריף':'בריפים'}</button>}</h3>}{(isWorker||!collapsed)&&(memberGroup?<div className="member-brief-days" id={`member-briefs-${label}`}>{PRIORITY_BUCKETS.map(bucket=>{const dayItems=items.filter(b=>priorityBucket(b)===bucket),key=`${label}:${bucket}`,acceptDrop=dragged!==null&&draggedMember===label&&!label.startsWith('unassigned');if(!dayItems.length&&!acceptDrop)return null;return <section className={'member-day-group '+(acceptDrop?'priority-drop-group':'')} key={key} data-drop-bucket={bucket} data-drag-owner={label} onDragOver={e=>{if(acceptDrop)e.preventDefault();}} onDrop={e=>{if(acceptDrop){e.preventDefault();e.stopPropagation();moveToBucket(dragged!,bucket,label);}}}><h4><button className="v2-group-toggle" aria-label={`${collapsedGroups.includes(key)?'פתיחת':'סגירת'} קבוצת ${bucket} של ${data.members.find(m=>m.id===label)?.name||'טרם שובץ'}`} aria-expanded={!collapsedGroups.includes(key)} onClick={()=>setCollapsedGroups(x=>x.includes(key)?x.filter(g=>g!==key):[...x,key])}><span className="v2-group-arrow">{collapsedGroups.includes(key)?<ChevronDown size={13}/>:<ChevronUp size={13}/>}</span>{'מתוכנן ל'+(bucket==='בהמשך'?'המשך':bucket)} · {dayItems.length} {dayItems.length===1?'בריף':'בריפים'}</button></h4>{!collapsedGroups.includes(key)&&dayItems.map((b,i)=>card(b,label,dayItems,i+1))}{!dayItems.length&&acceptDrop&&<div className="priority-empty-drop">העברה ל{bucket==='בהמשך'?'המשך':bucket}</div>}</section>})}</div>:items.map((b,i)=>card(b,priorityOwner,items,i+1)))}</section></Fragment>})}{!(dayNavigation?groups[briefDay]?.length:filtered.length)&&<div className="empty"><Check size={30}/><h3>{dayNavigation?'אין בריפים בקבוצה '+dayTitle(briefDay):'אין בריפים בתצוגה הזאת'}</h3><p>{search?(searchElsewhere.length?'החיפוש מצא בריפים ברשימות אחרות:':'אפשר לנסות חיפוש אחר.'):'בריפים מתאימים יופיעו כאן לאחר שליחה או שיבוץ.'}</p>{search&&searchElsewhere.length>0&&<div className="search-elsewhere">{searchElsewhere.map(([v,n])=><button type="button" key={v} onClick={()=>{keepSearch.current=true;navigate(v);}}>{(navItems.find(([k])=>k===v)?.[1]||v)} · {briefsLabel(n)}</button>)}</div>}{user==='account'&&can('create')&&<button className="btn green" onClick={()=>openEdit()}>פתיחת בריף חדש</button>}</div>}</div></TabsContent></Tabs></>}
  {data&&!chatDocked&&(chatPop||modal?.kind==='member-completion'&&isWorker)&&(()=>{const composing=modal?.kind==='member-completion'&&isWorker?modal:null;const b=data.briefs.find(x=>x.id===(composing?composing.id:chatPop!.id));if(!b)return null;const pend=new Set(attention.filter(a=>a.brief.id===b.id).map(a=>a.message.id));const close=()=>{setChatPop(null);if(composing)setModal(null);};
   const overlay=composing&&composeShown===composing.id+':'+composing.role?<SummaryFormHost key={b.id+'-'+composing.role} brief={b} data={data} memberId={memberId} role={composing.role} onCancel={()=>{if(roleStatus(b,composing.role)==='working')changeWork(b,'done');setModal(null);}} onSend={fields=>{try{const next=sendMemberSummary(data,b.id,memberId,composing.role,fields);commit(next);const sentMsg=next.briefs.find(x=>x.id===b.id)?.messages.findLast(m=>m.kind==='member-summary');setModal(null);setChatPop({id:b.id,focus:sentMsg?.id,arrived:sentMsg?.id});}catch(e){toast((e as Error).message);}}}/>:null;
   const shell=typeof document!=='undefined'?document.querySelector('.app-shell'):null;const node=<div className={'chat-popup-wrap is-floating'+(composing?' is-composing':'')+(popBox?' is-placed':'')} style={{...(popAnchor?{'--anchor-cx':popAnchor.cx+'px','--anchor-top':popAnchor.top+'px','--anchor-h':popAnchor.h+'px'}:{}),...(popBox?{'--pop-x':popBox.x+'px','--pop-y':popBox.y+'px','--pop-w':popBox.w+'px','--pop-h':popBox.h+'px'}:{})} as CSSProperties} onPointerDown={popDrag} onKeyDown={e=>{if(e.key==='Escape')close();}}><span className="chat-popup-resize is-left" data-resize="left" aria-hidden="true"/><span className="chat-popup-resize is-right" data-resize="right" aria-hidden="true"/><Chat popup key={'pop-'+b.id} brief={b} participants={chatMembers(data,b)} members={data.members} user={persona} readOnly={canReadOnly(b)} pendingIds={pend} focusId={chatPop?.focus} replyId={chatPop?.reply} arrivedId={chatPop?.arrived} onViewSummary={role=>setModal({kind:'view-member-completion',id:b.id,role})} onSend={(t,to,r)=>message(b.id,t,to,r)} onResolve={m=>patch(b.id,{messages:b.messages.map(x=>x.id===m.id?resolveMessageFor(x,persona):x)})} onView={()=>{close();openBrief(b.id);}} onClose={close}/>{overlay}</div>;
   // like every other pop-up, the page behind the chat softly blurs (Yosi, 12.10)
   const withScrim=<><div className="chat-popup-scrim" aria-hidden="true" onMouseDown={close}/><EscClose onClose={close}/>{node}</>;return shell?createPortal(withScrim,shell):withScrim;})()}
 </main>
 <aside className={`right-rail ${selected?'chat-rail':''}`}>{planningOn&&!brief?<div className="planning-rail-slot" ref={setPlanningRail}/>:brief?<><button className="traffic-mobile-back-messages" onClick={closeBriefView}>← חזרה להודעות</button><Chat readOnly={canReadOnly(brief)} key={`${brief.id}-${user}`} brief={brief} participants={chatMembers(data,brief)} members={data.members} user={persona} pendingIds={new Set(attention.filter(a=>a.brief.id===brief.id).map(a=>a.message.id))} onResolve={m=>patch(brief.id,{messages:brief.messages.map(x=>x.id===m.id?resolveMessageFor(x,persona):x)})} onViewSummary={role=>setModal({kind:'view-member-completion',id:brief.id,role})} onSend={(text,to,r)=>message(brief.id,text,to,r)}/></>:chatDocked&&chatPop&&data.briefs.some(x=>x.id===chatPop.id)?(()=>{const b=data.briefs.find(x=>x.id===chatPop.id)!;const close=()=>setChatPop(null);return <div className="rail-chat-dock" onKeyDown={e=>{if(e.key==='Escape')close();}}><Chat popup key={'dock-'+b.id} brief={b} participants={chatMembers(data,b)} members={data.members} user={persona} readOnly={canReadOnly(b)} pendingIds={new Set(attention.filter(a=>a.brief.id===b.id).map(a=>a.message.id))} focusId={chatPop.focus} replyId={chatPop.reply} arrivedId={chatPop.arrived} onViewSummary={role=>setModal({kind:'view-member-completion',id:b.id,role})} onSend={(t,to,r)=>message(b.id,t,to,r)} onResolve={m=>patch(b.id,{messages:b.messages.map(x=>x.id===m.id?resolveMessageFor(x,persona):x)})} onView={()=>{close();openBrief(b.id);}} onClose={close}/></div>;})():<DashboardRailPanels key={persona} viewer={persona} enabled={!isMobile&&!narrow} inbox={inbox} assistant={isWorker?workerAssistant:assistant} mode={railPopupMode} tab={railTab} onTab={setRailTab} onExpand={()=>chooseRailPopupMode('split')} inboxCount={attention.length} assistantCount={isWorker?workerAssistantCount:assistantCount}/>}</aside>
 </WorkspacePanes>);};
 if(!started)return <div className="opening" dir="rtl"><Logo/><button className="opening-button" onClick={()=>setStarted(true)}>להעיף את הבריף <ArrowLeft size={20}/></button><span className="opening-note">הדגמה אינטראקטיבית</span></div>;
 return <MemberEditContext.Provider value={{save:can('assign')?member=>update(s=>({...s,members:s.members.map(m=>m.id===member.id?member:m)})):undefined,openBrief,mine:isTraffic(persona)?(b:Brief)=>briefTraffic(b)===persona:undefined}}><SidebarProvider className="briefly-provider"><LatestMessageOpener scope={persona} latestId={attention[0]?.message.id||null} onOpen={openAttentionQuietly}/><div style={dashboardStyle} className={`app-shell traffic-v2 figma-design mobile-panel-${mobilePanel} ${currentProfile.appearance||previewAppearance?'dashboard-personalized':''} ${appearance.whiteControls?'dashboard-white-controls':''} ${user==='traffic'?'traffic-role':''} ${isWorker?'art-shell':''} ${isStudioManager?'studio-manager-role':''} ${narrow?'split-demo':''} ${view==='statistics'?'personal-stats-view':''} ${view==='calendar'?'calendar-view':''}`}>
 {!narrow&&<Sidebar collapsible="none" className="nav-sidebar traffic-sidebar" dir="rtl"><SidebarHeader><button type="button" className="v2-brand-reset" aria-label="איפוס ההדגמה" title="איפוס ההדגמה" onClick={()=>setModal({kind:'reset'})}><img className="v2-brand-mark fd-logo" src="/design-icons/briefly-red.svg" alt="Briefly"/></button></SidebarHeader><SidebarContent><div className="fd-side-profile">{profile}<strong>בוקר טוב, {me.name.split(' ')[0]}</strong><small>{me.full} · {personRole(me.role)==='תקציבאי/ת'?(isFemaleName(me.full)?'תקציבאית':'תקציבאי'):personRole(me.role)}</small></div><div className="v2-nav-icons" aria-label="ניווט דשבורד">{canOverview&&!isTraffic(persona)&&!isAccountManager&&!isStudioManager&&<button aria-label={showExtraOverview?'חזרה למבט האישי':'מבט כללי'} aria-pressed={showExtraOverview} onClick={()=>{setExtraOverview(x=>!x);navigate('active');}}><Eye size={24}/></button>}{isTraffic(persona)&&<V2HoverMenu label="בחירת מבט וטראפיקית" className={'manager-scope-button shared-traffic-scope '+(scopedTraffic==='all'?'scope-all':'scope-person')} side="right" items={trafficScopeItems}>{scopedTraffic==='all'?<SharedDashboardIcon/>:<Avatar id={scopedTraffic}/>}<span className="fd-scope-label">{scopedTraffic==='all'?'דשבורד משותף':scopedTraffic===persona?'הדשבורד שלי':'הדשבורד של '+(USERS[scopedTraffic]?.name||'').split(' ')[0]}</span></V2HoverMenu>}{isStudioManager&&<V2HoverMenu label="בחירת מבט ואיש צוות בסטודיו" className={'manager-scope-button '+(studioScope==='all'?'scope-all':'scope-person')} side="right" items={studioScopeItems}>{studioScope==='all'?<SharedDashboardIcon/>:<Avatar id={memberUser(studioScope)}/>}<span className="fd-scope-label">{studioScope==='all'?'דשבורד ניהולי':'דשבורד אישי'}</span></V2HoverMenu>}{isAccountManager&&<V2HoverMenu label="בחירת מבט ותקציבאי/ת" className={'manager-scope-button '+(scopedAccount==='all'?'scope-all':'scope-person')} side="right" items={scopeItems}>{scopedAccount==='all'?<SharedDashboardIcon/>:<Avatar id={scopedAccount}/>}<span className="fd-scope-label">{scopedAccount==='all'?'מבט כללי':scopedAccount===persona?'הדשבורד שלי':'הדשבורד של '+(USERS[scopedAccount]?.name||'').split(' ')[0]}</span></V2HoverMenu>}{user==='account'&&can('create')&&(isAccountManager&&scopedAccount==='all'?<V2HoverMenu label="בריף חדש" className="v2-create-brief" side="right" items={accountOwners.map(owner=>({value:owner,avatarId:owner,label:USERS[owner].full,onSelect:()=>openNewFor(owner)}))}><AnimatedIcon name="plus" className="pastel-icon-plus v2-plus-icon"/></V2HoverMenu>:<button className="v2-create-brief" aria-label="בריף חדש" title="בריף חדש" onClick={()=>openEdit()}><AnimatedIcon name="plus" className="pastel-icon-plus v2-plus-icon"/></button>)}<button title={user==='traffic'?'כל הבריפים':'הבריפים שלי'} aria-label={user==='traffic'?'כל הבריפים':'הבריפים שלי'} aria-current={['active','done','pending','linked'].includes(view)?'page':undefined} className={'design-brief-nav '+(['active','done','pending','linked'].includes(view)?'selected':'')} onClick={()=>navigate('active')}><V2Icon kind="briefs"/>{briefNotificationCount>0&&<i className="dashboard-notification-dot" aria-label={`${briefNotificationCount} בריפים חדשים`}/>}</button>{['active','done','pending','linked'].includes(view)&&<div className="fd-side-folders" role="group" aria-label="רשימות בריפים">{briefFolders.map(([v,label,count])=>{const q=label==='קופה קטנה',on=view===v&&q===quickOnly;return <button key={v+label} type="button" className={"fd-folder-pill"+(on?" is-active":"")+(!q&&folderUnread(v)?" has-unread":"")} aria-current={on?"page":undefined} onClick={()=>{quickNext.current=q;navigate(v);}}><span className="fd-folder-count">{count}</span><span className="fd-folder-label">{label}</span></button>;})}</div>}{user==='traffic'?<button title="סטטוס צוותים" aria-label="סטטוס צוותים" aria-current={view.endsWith('-team')?'page':undefined} onClick={()=>navigate(isStudioManager?'studio-team':'creative-team')} className={view.endsWith('-team')?'selected':''}><V2Icon kind="team"/></button>:null}{view.endsWith('-team')&&<div className="fd-side-folders">{teamViews.map(([v,label])=><button type="button" key={v} className={'fd-folder-pill'+(view===v?' is-active':'')} onClick={()=>navigate(v)}><span className="fd-folder-count">{teamCount(v)}</span><span className="fd-folder-label">{label}</span></button>)}</div>}<button title="לוח שנה" aria-label="לוח שנה" className={view==='calendar'?'selected':''} onClick={()=>navigate('calendar')}><V2Icon kind="calendar"/></button>{view==='calendar'&&<div className="fd-side-folders fd-calendar-folders" role="group" aria-label="סוג לוח השנה">{((isWorker||studioPersonal)?[['office','לוח השנה שלי'],['planning','תכנון בריפים']] as const:[['office','לוח שנה משרדי'],['planning','תכנון עומסים']] as const).map(([v,label])=><button key={v} type="button" className={'fd-folder-pill'+(calendarTab===v?' is-active':'')} aria-current={calendarTab===v?'page':undefined} onClick={()=>setCalendarTab(v)}><span className="fd-folder-label">{label}</span></button>)}</div>}{(user==='account'||isTrafficManager||isStudioManager)&&<button title="ארכיון" aria-label="ארכיון" className={'v2-archive-button '+(user==='traffic'?'fd-hide ':'')+(view==='closed'?'selected':'' )} onClick={()=>navigate('closed')}><V2Icon kind="archive"/></button>}{!personalStatsSetting(data.organization,userRole(persona)).off&&<button className={"personal-stats-nav "+(view==='statistics'?'selected':'')} title="המספרים שלי" aria-label="המספרים שלי" aria-current={view==='statistics'?'page':undefined} onClick={()=>navigate('statistics')}><AnimatedIcon name="stats" className="pastel-icon-stats"/></button>}{view==='statistics'&&<div id="personal-stats-topnav" className="fd-side-folders fd-side-stats"/>}</div><div className="v2-legacy-nav">{isAccountManager&&managerNavigation}{!isAccountManager&&<div className="nav-caption">בריפים</div>}{user==='account'&&can('create')&&!isAccountManager&&<button className="btn green new-brief" onClick={()=>openEdit()}><Plus size={18}/> בריף חדש</button>}{!isAccountManager&&<SidebarMenu>{navItems.map(([key,label,count])=><SidebarMenuItem key={key}><SidebarMenuButton isActive={view===key&&!selected} onClick={()=>navigate(key)} className="nav-button"><span>{label} ({count})</span>{folderUnread(key)&&<i className="red-dot"/>}</SidebarMenuButton>{key==='active'&&view==='active'&&!selected&&!isWorker&&<div className="subnav">{[['priority','לפי עדיפות'],['deadline','לפי מועד הגשה']].map(([id,label])=><button className={group===id?'chosen':''} key={id} onClick={()=>{setGroup(id);setExpanded([]);}}>{label}</button>)}</div>}</SidebarMenuItem>)}</SidebarMenu>}{user==='traffic'&&<><div className="nav-caption team-caption">סטטוס צוותים</div><SidebarMenu>{(['creative-team','copy-team','studio-team','director-team'] as View[]).map((v,i)=><SidebarMenuItem key={v}><SidebarMenuButton className="nav-button" isActive={view===v} onClick={()=>navigate(v)}>{['ארטים','קופירייטרים','סטודיו','מנהלי קריאייטיב'][i]}</SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu><SidebarMenu><SidebarMenuItem><SidebarMenuButton className="nav-button" isActive={view==='calendar'} onClick={()=>navigate('calendar')}>לוח שנה משרדי</SidebarMenuButton></SidebarMenuItem></SidebarMenu></>}</div></SidebarContent><SidebarFooter><button className="reset-link" title="הגדרות אישיות" aria-label="הגדרות אישיות" onClick={()=>setModal({kind:'profile'})}><AnimatedIcon name="settings" className="pastel-icon-settings"/></button><strong>{me.name} · {personRole(me.role)}</strong><small>אדלר חומסקי</small></SidebarFooter></Sidebar>}
 {narrow&&<div className="figma-preview" aria-label="הדמיית משטח עבודה בפיגמה"><div className="figma-caption"><span>משטח העבודה בפיגמה</span><span>צילום להמחשה</span></div><div className="figma-image"><img src="/figma-workspace.png" alt="משטח עיצוב בפיגמה"/></div></div>}
 <div className={"workspace "+(inlineBrief?"brief-detail-workspace":"")} dir="rtl"><TrafficMobileTopbar profile={profile} name={me.full} role={personRole(me.role)} attentionCount={attention.length} briefUnreadCount={briefNotificationCount} panel={mobilePanel} menuOpen={mobileMenuOpen} searchOpen={mobileSearchOpen} search={search} onSearch={value=>{setSelected(null);setSearch(value);}} onSearchToggle={()=>{if(mobileSearchOpen){setMobileSearchOpen(false);setSearch('');}else{if(view==='calendar'||view.endsWith('-team'))navigate('active');setSelected(null);setMobilePanel('briefs');setMobileMenuOpen(false);setMobileSearchOpen(true);}}} onPanel={panel=>{if(panel==='briefs')navigate('active');else{setMobilePanel('messages');setMobileMenuOpen(false);setMobileSearchOpen(false);setSearch('');}}} onToggle={()=>setMobileMenuOpen(open=>!open)}/>{mobileMenuOpen&&<div className="traffic-mobile-menu-backdrop" onClick={()=>setMobileMenuOpen(false)}><nav id="traffic-mobile-menu" className="traffic-mobile-menu" aria-label="כל אפשרויות הניווט" onClick={event=>event.stopPropagation()}><h2>בריפים</h2>{user==='account'&&can('create')&&<button className="green" onClick={()=>{setMobileMenuOpen(false);openEdit();}}><Plus size={17}/> בריף חדש</button>}{navItems.map(([v,label,count])=><button key={v} className={view===v?'current':''} onClick={()=>navigate(v)}>{label} ({count}){folderUnread(v)&&<i className="red-dot"/>}</button>)}{isTraffic(persona)&&<><h2>מבט על הטראפיק</h2>{trafficScopeItems.map(item=><button key={item.value} className={item.selected?'current':''} onClick={item.onSelect}>{item.avatarId&&<Avatar id={item.avatarId}/>} {item.overview&&<span className={"scope-overview-icon "+(item.shared?"shared-dashboard-badge":"")}>{item.shared?<SharedDashboardIcon size={18}/>:<Eye size={20} strokeWidth={1.3}/>}</span>}<span>{item.label}</span></button>)}</>}{isStudioManager&&<><h2>מבט על הסטודיו</h2>{studioScopeItems.map(item=><button key={item.value} className={item.selected?'current':''} onClick={item.onSelect}>{item.avatarId&&<Avatar id={item.avatarId}/>} {item.overview&&<span className={"scope-overview-icon "+(item.shared?"shared-dashboard-badge":"")}>{item.shared?<SharedDashboardIcon size={18}/>:<Eye size={20} strokeWidth={1.3}/>}</span>}<span>{item.label}</span></button>)}</>}{isAccountManager&&<><h2>מבט על הבריפים</h2>{scopeItems.map(item=><button key={item.value} className={item.selected?'current':''} onClick={item.onSelect}>{item.avatarId&&<Avatar id={item.avatarId}/>} {item.overview&&<span className={"scope-overview-icon "+(item.shared?"shared-dashboard-badge":"")}>{item.shared?<SharedDashboardIcon size={18}/>:<Eye size={20} strokeWidth={1.3}/>}</span>}<span>{item.label}</span></button>)}</>}{user==='traffic'&&<><h2>סטטוס צוותים</h2>{teamViews.map(([v,label])=><button key={v} className={view===v?'current':''} onClick={()=>navigate(v)}>{label}</button>)}</>}<button className={view==='calendar'?'current':''} onClick={()=>navigate('calendar')}>לוח שנה</button><button className="traffic-mobile-reset" onClick={()=>{setMobileMenuOpen(false);setModal({kind:'profile'});}}><img src="/design-icons/imgGroup4.svg" alt=""/>הגדרות אישיות</button></nav></div>}{!inlineBrief&&<header className="workspace-header">{view==='calendar'&&<nav className="design-top-tabs calendar-top-tabs" aria-label="סוג לוח השנה">{((isWorker||studioPersonal)?[['office','לוח השנה שלי'],['planning','תכנון בריפים']] as const:[['office','לוח שנה משרדי'],['planning','תכנון עומסים']] as const).map(([v,label])=><button key={v} type="button" className={calendarTab===v?'selected':''} aria-current={calendarTab===v?'page':undefined} onClick={()=>setCalendarTab(v)}><span className="design-tab-label">{label}</span></button>)}</nav>}{view!=='calendar'&&<>{view!=='closed'&&<nav className={view==='statistics'?'statistics-header-nav':'design-top-tabs'} aria-label={view==='statistics'?'נושאי הסטטיסטיקה':view.endsWith('-team')?'סוג צוות':'רשימות בריפים'}>{view==='statistics'?null:view.endsWith('-team')?teamViews.map(([v,label])=><button key={v} className={'design-team-tab '+(view===v?'selected':'')} aria-current={view===v?'page':undefined} onClick={()=>navigate(v)}><span className="design-tab-label">{label}</span><span className="design-tab-count" aria-label={`${teamCount(v)} אנשי צוות`}>{teamCount(v)}</span></button>):briefFolders.map(([v,label,count])=><button key={v} className={view===v?'selected':''} aria-current={view===v?'page':undefined} onClick={()=>navigate(v)}><span className="design-tab-label">{label}</span><span className={'design-tab-count '+(folderUnread(v)?'has-unread':'')} aria-label={folderUnread(v)?`${briefsLabel(count)}, יש עדכונים חדשים`:undefined}>{count}</span></button>)}</nav>}<div className="header-search"><label><DesignIcon name="imgSearch"/><input aria-label="חיפוש בריפים" placeholder="חיפוש בריף, לקוח או איש צוות…" value={search} onChange={e=>{if(selected)setSelected(null);setSearch(e.target.value);}}/></label></div></>}<div className="header-profile" data-no-tip=""><div className="v2-hello"><strong>בוקר טוב, {me.name.split(' ')[0]}</strong><small>{me.full} · {personRole(me.role)==='תקציבאי/ת'?(isFemaleName(me.full)?'תקציבאית':'תקציבאי'):personRole(me.role)}</small></div>{profile}</div></header>}

 {storageError&&<div className="storage-warning">השמירה בדפדפן אינה זמינה כרגע. השינויים יישארו עד לסגירת העמוד.</div>}
 <Activity mode={selected&&!isMobile?'hidden':'visible'}>{renderWorkspace(false)}</Activity>{selected&&!isMobile&&renderWorkspace(true)}</div></div>
 {isMobile&&brief&&mobilePanel==='briefs'&&<MobileBriefDialog key={`${brief.id}-${persona}`} brief={brief} opener={briefOpener.current} details={fullBrief} onClose={closeBriefView} renderChat={active=><Chat readOnly={canReadOnly(brief)} brief={brief} participants={chatMembers(data,brief)} members={data.members} user={persona} active={active} onViewSummary={role=>setModal({kind:'view-member-completion',id:brief.id,role})} onSend={(text,to,r)=>message(brief.id,text,to,r)}/>}/>}

 {modalLayers.map((layer,index)=><Activity key={index} mode={index===modalLayers.length-1?'visible':'hidden'}>{renderModal(layer)}</Activity>)}
 {notice&&<div className="toast" role="status"><Check size={17}/>{notice}</div>}
 {transferPop&&(()=>{const tb=data.briefs.find(x=>x.id===transferPop.id);if(!tb)return null;const current=briefTraffic(tb);const people=[...new Set([...TRAFFICS,current])].sort((a,b)=>Number(b!==current)-Number(a!==current)||USERS[a].full.localeCompare(USERS[b].full,'he'));
  return createPortal(<div className="bv2 bv2-popover-layer bv2-transfer-layer" dir="rtl" lang="he" style={{left:transferPop.left,top:transferPop.top}}><PersonMenu label="להעביר את הבריף ל:" title="להעביר את הבריף ל:" autoFocus onClose={()=>setTransferPop(null)}
   items={people.map(t=>({value:t,label:USERS[t].full,person:{image:v2Photo(t)},disabled:t===current,suffix:t===current?' · כרגע':undefined,onSelect:()=>transferBrief(tb.id,t)}))}/></div>,document.body);})()}
 {rowPop&&(()=>{const rb=data.briefs.find(x=>x.id===rowPop.id);if(!rb)return null;
  if(rowPop.kind==='link'){const group=linkedIds(rb).map(id=>data.briefs.find(x=>x.id===id)).filter(Boolean) as Brief[];const num=displayBriefNumber(data.briefs.find(x=>x.id===linkedIds(rb)[0])||rb);
   const st=(x:Brief)=>['completed','closed'].includes(x.stage)||x.work==='done'?['done','הסתיים']:x.work==='working'?['working','בעבודה']:['waiting','בהמתנה'];const allActive=group.every(x=>!['completed','closed'].includes(x.stage));const femV=addressesAsFemale(USERS[persona]?.full||'',persona);
   return createPortal(<div className="fd-row-pop fd-link-pop" dir="rtl" lang="he" style={{left:rowPop.left,top:rowPop.top}} role="dialog" aria-label="בריפים באותו מספר"><div className="fd-pop-head"><span title={'מספר בריף '+num}>{group.length} בריפים {allActive?'פעילים ':''}תחת מספר בריף זה. {femV?'לחצי':'לחץ'} למעבר לבריף</span><button type="button" aria-label="סגירה" onClick={()=>setRowPop(null)}><svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="#666" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M1 1l9 9M10 1l-9 9"/></svg></button></div><div className="fd-link-list">{group.map((x,i)=>{const m=rowMeta(x),[k,l]=st(x);return <button type="button" key={x.id} data-st={k} className={'fd-link-item'+(x.id===rb.id?' is-current':'')} onClick={()=>{setRowPop(null);locateBrief(x.id);}}><span>{i+1}. {`${m.dept} · ${m.action}`.replace(/AI/g,'AI\u200F')}</span><i data-st={k}>{l}</i></button>;})}</div></div>,document.body);}
  const go=(label:string)=>{setRowPop(null);try{const nr={...nextRound(rb,persona),request:label};openEdit(label==='קופה קטנה'?{...nr,quickFix:true,rowDept:'סטודיו',actions:['תיקונים'],department:'studio',deadline:dateAt(0,'18:00')}:nr);}catch(e){toast((e as Error).message);}};
  return createPortal(<div className="fd-row-pop fd-next-pop" dir="rtl" lang="he" style={{left:rowPop.left,top:rowPop.top}} role="menu" aria-label="מה הלאה?">
   <p className="fd-pop-group">לפני שליחה ללקוח</p>
   <button type="button" role="menuitem" onClick={()=>go('תיקוני סבב')}><strong>תיקוני סבב</strong><small>תיקונים פנימיים, דרך הטראפיק</small></button>
   <button type="button" role="menuitem" onClick={()=>go('קופה קטנה')}><strong>קופה קטנה</strong><small>תיקון קטן בסטודיו</small></button>
   <p className="fd-pop-group">אחרי משוב לקוח</p>
   <button type="button" role="menuitem" onClick={()=>go('תיקוני לקוח')}><strong>תיקוני לקוח</strong></button>
   <button type="button" role="menuitem" onClick={()=>go('חשיבה מחדש')}><strong>חשיבה מחדש</strong></button>
   <button type="button" role="menuitem" onClick={()=>go('המשך עבודה')}><strong>המשך עבודה</strong><small>באותה מחלקה או במחלקה אחרת</small></button>
   <hr/>
   <button type="button" role="menuitem" onClick={()=>{setRowPop(null);setModal({kind:'close',id:rb.id});}}><strong>סגירה</strong><small>מעבר לארכיון</small></button>
  </div>,document.body);})()}
 {undoToast&&typeof document!=='undefined'&&document.querySelector('main.main-column')&&createPortal(<div className="bv2 bv2-toast-host" dir="rtl" lang="he" key={undoToast.key}><Toast message={undoToast.message} action="בטל" onAction={undoToast.undo}/></div>,document.querySelector('main.main-column')!)}
 </SidebarProvider></MemberEditContext.Provider>;
}
// Open the newest visible entry on entry, persona change or arrival. Manual
// expansion/collapse remains intact until the newest message changes.
function LatestMessageOpener({scope,latestId,onOpen}:{scope:string;latestId:string|null;onOpen:(id:string|null)=>void}){
 useEffect(()=>{onOpen(latestId);},[scope,latestId,onOpen]);
 return null;
}
function MessageTextarea({value,ref:outer,...props}:ComponentProps<'textarea'>){
 const ref=useRef<HTMLTextAreaElement>(null);
 const setRef=(el:HTMLTextAreaElement|null)=>{ref.current=el;if(typeof outer==='function')outer(el);else if(outer)(outer as {current:HTMLTextAreaElement|null}).current=el;};
 const resize=useCallback(()=>{const el=ref.current;if(!el||!el.clientWidth)return;el.style.height='0px';const style=getComputedStyle(el);el.style.height=`${el.scrollHeight+parseFloat(style.borderTopWidth||'0')+parseFloat(style.borderBottomWidth||'0')}px`;},[]);
 useEffect(()=>{resize();},[value,resize]);
 useEffect(()=>{const el=ref.current;if(!el)return;let width=0;const observer=new ResizeObserver(()=>{if(el.clientWidth!==width){width=el.clientWidth;resize();}});observer.observe(el);let mounted=true;document.fonts.ready.then(()=>{if(mounted)resize();});return()=>{mounted=false;observer.disconnect();};},[resize]);
 return <textarea {...props} value={value} ref={setRef} className={'message-textarea '+(props.className||'')} rows={1}/>;
}
function ReplyInput({onSend,onResolve,onView,readOnly=false,viewLabel='פתיחה בצ׳אט',hideView=false}:{onSend:(text:string)=>void;onResolve:()=>void;onView:()=>void;readOnly?:boolean;viewLabel?:string;hideView?:boolean}){const [text,setText]=useState('');return <form className="reply inbox-reply" onSubmit={e=>{e.preventDefault();if(text.trim()&&!readOnly){onSend(text);setText('');}}}>{!readOnly&&<MessageTextarea aria-label="תשובה להודעה" placeholder="כתבו הודעה…" value={text} onChange={e=>setText(e.target.value)}/>}<div className="inbox-message-actions">{hideView?<span/>:<button type="button" className={'message-view-brief'+(viewLabel!=='פתיחה בצ׳אט'?' is-summary-link':' is-chat-link')} onClick={onView}>{viewLabel==='פתיחה בצ׳אט'&&<AnimatedIcon name="chat" size={15}/>}<span>{viewLabel}</span></button>}{!readOnly&&<span className="inbox-reply-buttons"><button type="button" className="message-resolved" onClick={onResolve}>טופל</button><button type="submit" className="message-send" disabled={!text.trim()}>שלח/י</button></span>}</div></form>;}

function MobileBriefDialog({brief,opener,details,renderChat,onClose}:{brief:Brief;opener:HTMLElement|null;details:ReactNode;renderChat:(active:boolean)=>ReactNode;onClose:()=>void}){
 const [tab,setTab]=useState('details'),[viewport,setViewport]=useState<{height:number;top:number}|null>(null);
 useEffect(()=>{
  const visual=window.visualViewport;
  let frame=0;
  const sync=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>setViewport({height:visual?.height||window.innerHeight,top:visual?.offsetTop||0}));};
  sync();visual?.addEventListener('resize',sync);visual?.addEventListener('scroll',sync);window.addEventListener('resize',sync);
  return()=>{cancelAnimationFrame(frame);visual?.removeEventListener('resize',sync);visual?.removeEventListener('scroll',sync);window.removeEventListener('resize',sync);};
 },[]);
 const close=()=>{if(document.activeElement instanceof HTMLElement)document.activeElement.blur();onClose();};
 const style=viewport?{'--brief-viewport-height':`${viewport.height}px`,'--brief-viewport-top':`${viewport.top}px`} as CSSProperties:undefined;
 return <Dialog open onOpenChange={open=>{if(!open)close();}}><DialogContent className="mobile-full-brief" style={style} dir="rtl" showCloseButton={false} onOpenAutoFocus={event=>event.preventDefault()} onCloseAutoFocus={event=>{event.preventDefault();opener?.focus({preventScroll:true});}}><DialogTitle className="sr-only">{brief.client} - {brief.title}</DialogTitle><DialogDescription className="sr-only">פרטי הבריף והצ׳אט שלו. אפשר לסגור ולחזור לאותו מקום ברשימה.</DialogDescription><Tabs value={tab} onValueChange={setTab} dir="rtl" className="mobile-brief-tabs"><div className="mobile-full-brief-header"><TabsList className="mobile-brief-tab-list" aria-label="תצוגת הבריף"><TabsTrigger value="details"><span className="mobile-brief-tab-icon"><V2Icon kind="briefs"/></span><span>פרטי הבריף</span></TabsTrigger><TabsTrigger value="chat"><span className="mobile-brief-tab-icon"><MessageSquare size={23} strokeWidth={1.5}/></span><span>צ׳אט הבריף</span></TabsTrigger></TabsList><button className="icon-button" type="button" aria-label="סגירת הבריף וחזרה לרשימה" onClick={close}><AnimatedIcon name="x" size={22}/></button></div><TabsContent value="details" forceMount hidden={tab!=='details'} className="mobile-brief-panel">{details}</TabsContent><TabsContent value="chat" forceMount hidden={tab!=='chat'} className="mobile-brief-panel">{renderChat(tab==='chat')}</TabsContent></Tabs></DialogContent></Dialog>;
}
function DismissReminder({label,onDismiss}:{label:string;onDismiss:()=>void}){return <button className="assistant-dismiss" type="button" aria-label={'הסרת תזכורת: '+label} title="המסר עבר" onClick={onDismiss}><AnimatedIcon name="x" size={14} stroke={1.8}/></button>;}
function FirstViewInbox({viewer,children}:{viewer:string;children:ReactNode}){const root=useRef<HTMLDivElement>(null);useEffect(()=>{const node=root.current;if(!node)return;const key='briefly-inbox-seen:'+viewer;let seen=new Set<string>();try{seen=new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch{}const firstVisit=new Set<string>();const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const card=entry.target as HTMLElement,id=card.dataset.messageId!;if(!seen.has(id)){firstVisit.add(id);seen.add(id);try{localStorage.setItem(key,JSON.stringify([...seen].slice(-3000)));}catch{}}card.dataset.new=String(firstVisit.has(id));}},{root:node.querySelector('.inbox-scroll'),threshold:.4});const observed=new WeakSet<Element>();const observe=()=>node.querySelectorAll('[data-message-id]').forEach(el=>{if(!observed.has(el)){observed.add(el);observer.observe(el);}});observe();const mutations=new MutationObserver(observe);mutations.observe(node,{childList:true,subtree:true});return()=>{observer.disconnect();mutations.disconnect();};},[viewer]);return <div className="first-view-inbox" ref={root}>{children}</div>;}
function InboxMeta({message:m,members}:{message:Message;members:Member[]}){const minutes=Math.max(0,Math.floor((Date.now()-Date.parse(m.time))/60000));const when=minutes<1?'עכשיו':minutes===1?'לפני דקה':minutes<60?`לפני ${minutes} דקות`:minutes<120?'לפני שעה':minutes<1440?`לפני ${Math.floor(minutes/60)} שעות`:new Date(m.time).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'});return <small className="message-meta"><span className="fd-meta-avatar"><UserAvatar id={m.author} name={m.memberName||USERS[m.author]?.full||m.author}/></span>{(()=>{const nm=m.memberName||USERS[m.author]?.full||members.find(p=>p.id===m.author)?.name||m.author;return [nm,genderRole(nm,personRole(m.memberRole||USERS[m.author]?.role||members.find(p=>p.id===m.author||p.id===userMember(m.author))?.role||''))].filter(Boolean).join(', ');})()} · <time dateTime={m.time}>{when}</time></small>;}
function ReminderTime({briefs}:{briefs:Brief[]}){const latest=briefs.flatMap(b=>b.messages.map(m=>m.time)).filter(Boolean).sort().at(-1);if(!latest)return null;return <time className="reminder-time" dateTime={latest}>{new Date(latest).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})} · {new Date(latest).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</time>;}
function AssistantTime({time}:{time:string}){return <time className="assistant-time" dateTime={time}>{new Date(time).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})} · {new Date(time).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</time>;}
function MessageMeta({message,members}:{message:Message;members:Member[]}){return <small className="message-meta">{messageHeading(message,members).map((part,i)=><span key={i}>{i>0&&<span className="message-meta-separator" aria-hidden="true"> · </span>}{i===0?<strong>{part}</strong>:part}</span>)}</small>;}
// Recipients for attention: chat only, everyone, or any number of people ('מאיה, טראפיק +2').
function RecipientPicker({value,options,onChange}:{value:string;options:{id:string;name:string;role:string}[];onChange:(v:string)=>void}){
 const [open,setOpen]=useState(false);const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!open)return;const off=(e:globalThis.MouseEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};const esc=(e:globalThis.KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};window.addEventListener('mousedown',off);window.addEventListener('keydown',esc);return()=>{window.removeEventListener('mousedown',off);window.removeEventListener('keydown',esc);};},[open]);
 const ids=value==='all'||value==='everyone'?[]:value.startsWith('group:')?value.slice(6).split(','):[value];
 const chosen=options.filter(o=>ids.includes(o.id));
 const label=value==='all'?'הודעה לכלל הצ׳אט':value==='everyone'?'הודעה לכולם':chosen.length?'הודעה ל'+chosen[0].name+', '+personRole(chosen[0].role)+(chosen.length>1?' +'+(chosen.length-1):''):'הודעה לכלל הצ׳אט';
 const set=(next:string[])=>onChange(next.length?next.length===1?next[0]:'group:'+next.join(','):'all');
 const toggle=(id:string)=>set(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);
 return <div className="recipient-picker" ref={root} onKeyDown={e=>{if(open&&e.key==='Escape'){e.stopPropagation();setOpen(false);}}}><button type="button" className="recipient-picker-trigger" aria-haspopup="true" aria-expanded={open} aria-label={'נמענים להתייחסות: '+label} onClick={()=>setOpen(v=>!v)}><span>{label}</span><ChevronDown size={14} strokeWidth={1.8}/></button>
  {open&&<div className="recipient-picker-menu" role="menu">
   <button type="button" role="menuitemradio" aria-checked={value==='all'} className={'is-chat'+(value==='all'?' is-current':'')} onClick={()=>{onChange('all');setOpen(false);}}><span className="picker-box" data-checked={value==='all'} aria-hidden="true">{value==='all'&&<Check size={12} strokeWidth={2.2}/>}</span><span>לכלל הצ׳אט</span></button>
   <button type="button" role="menuitemradio" aria-checked={value==='everyone'} className={'is-everyone'+(value==='everyone'?' is-current':'')} onClick={()=>{onChange('everyone');setOpen(false);}}><span className="picker-box" data-checked={value==='everyone'} aria-hidden="true">{value==='everyone'&&<Check size={12} strokeWidth={2.2}/>}</span><span>לכולם</span></button>
   {options.map(o=><label key={o.id} className={ids.includes(o.id)?'is-current':''}><Checkbox checked={ids.includes(o.id)} onCheckedChange={()=>toggle(o.id)}/><span>{recipientLabel(o.name,o.role)}</span></label>)}
  </div>}
 </div>;
}
// Brief chat. Replies are shown under the message they answer (collapsed: "N תגובות · אחרונה: …").
// Messages that await the viewer carry the inbox actions; 'מענה' turns the composer into reply mode.
function Chat({brief,participants,members,user,onSend,active=true,readOnly=false,popup=false,pendingIds,focusId,replyId,onResolve,onView,onClose,onViewSummary,overlay,arrivedId}:{replyId?:string;arrivedId?:string;onViewSummary?:(role:string)=>void;overlay?:ReactNode;readOnly?:boolean;brief:Brief;participants:Member[];members:Member[];user:UserId;active?:boolean;onSend:(text:string,to:string,replyTo?:string)=>void;popup?:boolean;pendingIds?:Set<string>;focusId?:string;onResolve?:(m:Message)=>void;onView?:()=>void;onClose?:()=>void}){
 const [text,setText]=useState(''),[to,setTo]=useState<string>(user==='art'||user==='copy'?briefTraffic(brief):'all'),[replyTo,setReplyTo]=useState<Message|null>(()=>replyId?brief.messages.find(x=>x.id===replyId)||null:null);const [quoteOpen,setQuoteOpen]=useState(false);useEffect(()=>setQuoteOpen(false),[replyTo?.id]);useEffect(()=>{const el=scroll.current;if(el&&replyTo)requestAnimationFrame(()=>{el.scrollTop=el.scrollHeight;});},[quoteOpen,replyTo?.id]);
 const recipients=[{id:briefTraffic(brief),name:USERS[briefTraffic(brief)].full,role:USERS[briefTraffic(brief)].role},{id:briefAccount(brief),name:USERS[briefAccount(brief)].full,role:USERS[briefAccount(brief)].role},...participants.map(m=>({...m,id:memberUser(m.id)}))].filter(m=>m.id!==user);
 const recipientKey=recipients.map(m=>m.id).join('|');useEffect(()=>{if(to==='all'||to==='everyone')return;const ids=to.startsWith('group:')?to.slice(6).split(','):[to];const kept=ids.filter(id=>recipients.some(m=>m.id===id));if(kept.length!==ids.length)setTo(kept.length?kept.length===1?kept[0]:'group:'+kept.join(','):'all');},[recipientKey,to]);
 const byId=new Map(brief.messages.map(m=>[m.id,m]));
 // Replies to a summary sent for attention are shown under the summary message in the chat.
 const rootOf=(m:Message)=>{let r=m,guard=0;while(guard++<40){if(r.replyTo&&byId.has(r.replyTo)){r=byId.get(r.replyTo)!;continue;}if(r.summaryRef?.chatId&&!r.system&&byId.has(r.summaryRef.chatId)){r=byId.get(r.summaryRef.chatId)!;continue;}break;}return r;};
 const isReply=(m:Message)=>!!m.replyTo&&byId.has(m.replyTo)&&(!isSystemMessage(m)||m.kind==='member-summary');
 const repliesOf=new Map<string,Message[]>();for(const m of brief.messages)if(isReply(m)){const r=rootOf(m).id;repliesOf.set(r,[...(repliesOf.get(r)||[]),m]);}
 const [openThreads,setOpenThreads]=useState<Set<string>>(()=>new Set([...(pendingIds||[]),...(focusId?[focusId]:[])].map(id=>byId.get(id)).filter(Boolean).map(m=>rootOf(m!).id)));
 const scroll=useRef<HTMLDivElement>(null);const textRef=useRef<HTMLTextAreaElement>(null);
 useEffect(()=>{if(replyId)window.setTimeout(()=>textRef.current?.focus(),350);},[replyId]);
 // After answering inside a thread, the thread folds back into its stack at once. Yosi, 11.10.
 const seenIds=useRef(new Set(brief.messages.map(m=>m.id)));
 useEffect(()=>{const fresh=brief.messages.filter(m=>!seenIds.current.has(m.id));fresh.forEach(m=>seenIds.current.add(m.id));const roots=fresh.filter(m=>m.author===user&&isReply(m)).map(m=>rootOf(m).id);if(roots.length)setOpenThreads(s=>{const n=new Set(s);roots.forEach(r=>n.delete(r));return n;});},[brief.messages.length]);
 useEffect(()=>{const el=scroll.current;if(!active||!el)return;const target=focusId?el.querySelector<HTMLElement>(`[data-message-id="${focusId}"]`):null;if(target){el.scrollTop=Math.max(0,target.offsetTop-el.offsetTop-12);}else el.scrollTop=el.scrollHeight;},[brief.messages.length,active,focusId]);
 const author=(m:Message)=>m.memberName||USERS[m.author]?.full||members.find(p=>p.id===m.author||memberUser(p.id)===m.author)?.name||m.author;
 const stamp=(v:string)=>{const d=new Date(v);return {day:d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric'}),time:d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})};};
 // A summary sent for attention is acted on from its chat message.
 const proxies=new Map(brief.messages.filter(m=>m.summaryRef?.chatId&&!m.system&&pendingIds?.has(m.id)).map(m=>[m.summaryRef!.chatId!,m]));
 const bubble=(m:Message,reply=false,foot?:ReactNode,extra='',corner?:ReactNode)=>{const target=proxies.get(m.id)||m;const pending=!readOnly&&!!pendingIds?.has(target.id);return <div className={`chat-message ${m.author===user?'mine':''} ${isSystemMessage(m)?'system-message':''} ${m.kind==='member-status'?'status-'+m.workStatus:WORK_NOTICE_STATUS[m.workflow?.type||'']?'status-'+WORK_NOTICE_STATUS[m.workflow?.type||'']:''} ${m.kind==='brief-assignment'?'assignment-message':m.kind==='brief-receipt'?'receipt-message':''} ${m.recipient!=='all'&&!isSystemMessage(m)?'private-message':!isSystemMessage(m)?'chat-only-message':''} ${pending?'awaiting-me':''} ${reply?'chat-reply':''} ${m.kind==='member-summary'?'summary-message':''} ${m.id===arrivedId?'just-arrived':''} ${extra}`} key={m.id} data-message-id={m.id}>{corner}{pending&&!corner&&<button type="button" className="chat-message-dismiss" aria-label="סימון הודעה כטופלה" onClick={()=>onResolve?.(target)}><AnimatedIcon name="x" size={14} stroke={1.8}/></button>}<MessageMeta message={m} members={members}/><p>{messageBody(m)}</p>{m.kind==='member-summary'&&!m.summaryRef?.approval&&m.summaryRef&&<button type="button" className="summary-link" onClick={()=>onViewSummary?.(m.summaryRef!.role)}>לצפיה בסיכום הביצוע</button>}{m.recipient!=='all'&&m.resolved&&m.author!==user&&(m.recipient===user||m.kind==='brief-assignment')&&!brief.messages.some(x=>x.replyTo===m.id)&&<span className="recipient-label">{m.kind==='brief-assignment'?(m.resolvedBy?'קבלת הבריף אושרה':'שיוך הבריף השתנה'):'טופל'}</span>}
  {pending&&<div className="chat-message-actions">{target.summaryRef&&onViewSummary?<button type="button" className="message-view-brief" onClick={()=>onViewSummary(target.summaryRef!.role)}>{target.summaryRef.approval?'לצפייה בסיכום ולאישור':'לצפייה בסיכום ביצוע'}</button>:<span/>}<span className="chat-message-buttons"><button type="button" className="message-resolved" onClick={()=>onResolve?.(target)}>טופל</button><button type="button" className="message-reply" disabled={replyTo?.id===target.id} onClick={()=>{setReplyTo(target);setTimeout(()=>textRef.current?.focus(),0);}}>מענה</button></span></div>}{foot}</div>;};
 // A thread reads as a stack (like the stacked updates): the latest message on top, the earlier ones under it; all green.
 const thread=(m:Message)=>{const replies=repliesOf.get(m.id)||[];if(!replies.length)return bubble(m);const open=openThreads.has(m.id),last=replies[replies.length-1],ls=stamp(last.time);
  const toggle=()=>setOpenThreads(s=>{const n=new Set(s);if(n.has(m.id))n.delete(m.id);else n.add(m.id);return n;});
  // ASSETS 18.10: the open / close control sits in the card's top corner; closed, the thread is a stack with the latest reply
  // on top; open, the original is green and the replies lie over it in lilac.
  const corner=<button type="button" className="chat-thread-toggle" aria-expanded={open} onClick={toggle}><span>{open?'סגירת שרשור':'פתיחת שרשור'}</span>{open?<ChevronUp size={15} strokeWidth={1.7}/>:<ChevronDown size={15} strokeWidth={1.7}/>}</button>;void ls;
  if(!open)return <div className={'chat-thread is-stack thread-depth-'+Math.min(replies.length,3)} key={m.id}>{bubble(last,false,undefined,'thread-card thread-top',corner)}</div>;
  const all=[m,...replies];
  return <div className="chat-thread is-open" key={m.id}>{all.map((x,i)=>bubble(x,i>0,undefined,'thread-card '+(i===0?'thread-root':'thread-reply'),i===0?corner:undefined))}</div>;};
 const rs=replyTo?stamp(replyTo.time):null;
 const send=()=>{if(!text.trim())return;if(replyTo){onSend(text,replyTo.replyRecipient||replyTo.author,replyTo.id);setReplyTo(null);}else onSend(text,to);setText('');};
 // Figma Example C · צ׳אט הבריף: X on the left, "צ׳אט הבריף: לקוח" + brief name beside the chat icon, a divider and the participants' names. Same head on the brief page (Yosi, 25.10).
 const fem=addressesAsFemale(USERS[user]?.full||'',user);
 const people=[USERS[briefAccount(brief)].full,USERS[briefTraffic(brief)].full,...participants.map(m=>m.name)].filter((n,i,a)=>n&&a.indexOf(n)===i).join(' · ');
 const header=<><div className={'chat-header chat-fd-header'+(popup?' chat-popup-header':'')}>{onClose&&<button type="button" className="icon-button chat-popup-close" aria-label="סגירת הצ׳אט" onClick={onClose}><AnimatedIcon name="x" size={17}/></button>}<div className="chat-fd-title"><span className="chat-fd-icon"><AnimatedIcon name="chat" size={30} stroke={1.4}/></span><div className="chat-fd-text"><h2>צ׳אט הבריף: {brief.client}</h2><small>{brief.title}</small></div></div></div><div className="chat-fd-divider" aria-hidden="true"/><p className="chat-fd-people">{people}</p></>;
 // Every round starts with a system card announcing it (Yosi, 25.10): round 1 "הבריף נפתח על ידי …", later rounds "… פתח/ה את סבב N".
 const roundOpening=(group:ReturnType<typeof chatRounds>[number])=>{const first=group.messages[0];if(first&&first.system&&/פתח[הו]? את סבב|הבריף נפתח/.test(first.text||''))return null;
  const actor=group.round===1?briefAccount(brief):(group.approval?.actor||briefTraffic(brief));const name=USERS[actor as UserId]?.full||'';
  const text=group.round===1?`הבריף נפתח על ידי ${name}`:`${name} ${addressesAsFemale(name,actor)?'פתחה':'פתח'} את סבב ${group.round}`;
  const at=group.round===1?(brief.history[0]?.time||group.approval?.approvedAt||first?.time):(group.approval?.approvedAt||first?.time);const d=at&&!isNaN(Date.parse(at))?new Date(at):null;
  return <div className="chat-message system-message chat-round-opening"><small className="message-meta"><span><strong>הודעת מערכת</strong></span>{d&&<><span><span className="message-meta-separator"> · </span>{d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})}</span><span><span className="message-meta-separator"> · </span>{d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</span></>}</small><p>{text}</p></div>;};
 return <section className={'chat'+(popup?' chat-popup':'')}>{header}<div className="chat-scroll" ref={scroll}>{chatRounds(brief).map(group=><section className="chat-round" key={group.round} aria-label={'סבב '+String(group.round)}><div className="chat-round-heading"><strong>פתיחת סבב {String(group.round)}</strong><small>{group.approval?<>אושר ע״י {USERS[group.approval.actor].full} · <time dateTime={group.approval.approvedAt}>{new Date(group.approval.approvedAt).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})} · {new Date(group.approval.approvedAt).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</time></>:group.round===brief.round&&['draft','pending','returned'].includes(brief.stage)?'טרם אושר לעבודה':'מועד האישור לא תועד'}</small></div>{roundOpening(group)}{group.messages.length?group.messages.filter(m=>!isReply(m)&&!(replyTo&&rootOf(replyTo).id===m.id)).map((m,i)=>({m,i,t:Math.max(Date.parse(m.time)||0,...(repliesOf.get(m.id)||[]).map(r=>Date.parse(r.time)||0))})).sort((a,b)=>a.t-b.t||a.i-b.i).map(x=>thread(x.m)):<p className="chat-round-empty">עדיין אין הודעות בסבב הזה.</p>}</section>)}{!readOnly&&<form className={'chat-composer'+(replyTo?' is-reply':'')+(replyTo&&(repliesOf.get(rootOf(replyTo).id)||[]).length?(quoteOpen?' has-thread-open':' has-thread thread-depth-'+Math.min((repliesOf.get(rootOf(replyTo).id)||[]).length,3)):'')} onSubmit={e=>{e.preventDefault();send();}}>{replyTo&&rs?(()=>{const root=rootOf(replyTo),reps=repliesOf.get(root.id)||[];const chain=reps.length?[root,...reps]:null;
  const meta=(x:Message)=>{const st=stamp(x.time);return 'מאת '+author(x)+(x.recipient&&x.recipient!=='all'&&USERS[x.recipient as UserId]?' · אל '+USERS[x.recipient as UserId].full:'')+' · '+st.day+' · '+st.time;};
  const item=(x:Message,cls:string,tools?:ReactNode)=><div className={'chat-quote-item '+cls+(x.author===user?' is-out':' is-in')} key={x.id}>{tools&&<div className="chat-quote-tools">{tools}</div>}<small className="message-meta">{meta(x)}</small><p>{messageBody(x)}</p></div>;
  // Replying inside a thread: the whole thread sticks to the composer, closed (the message being answered on top);
  // it can be opened to read all of it. Yosi, 18.10.
  return <div className={'chat-reply-quote'+(chain?' is-thread'+(quoteOpen?' is-open':''):'')}>{(()=>{const toggle=chain?<button type="button" className="chat-quote-toggle" aria-expanded={quoteOpen} onClick={()=>setQuoteOpen(o=>!o)}><span>{quoteOpen?'סגירת שרשור':'פתיחת שרשור'}</span>{quoteOpen?<ChevronDown size={15} strokeWidth={1.7}/>:<ChevronUp size={15} strokeWidth={1.7}/>}</button>:null;const cancel=<button type="button" className="chat-reply-cancel" aria-label="ביטול המענה" onClick={()=>setReplyTo(null)}><AnimatedIcon name="x" size={14} stroke={1.8}/></button>;
   // Opened, the close control sits on the green original and the X on the message being answered. The thread opens upwards. Yosi, 18.10.
   return chain&&quoteOpen?chain.map((x,i)=>item(x,i===0?'is-root':'is-reply',<>{i===chain.length-1&&cancel}{i===0&&toggle}</>)):item(replyTo,'is-last',<>{cancel}{toggle}</>);})()}</div>;})():null}<div className="recipient-select">{replyTo?<span className="recipient-pill">הודעה ל{author(replyTo)}{(()=>{const r=USERS[replyTo.author as UserId]?.role||members.find(p=>memberUser(p.id)===replyTo.author)?.role;return r?', '+personRole(r):'';})()}</span>:<RecipientPicker value={to} options={recipients} onChange={setTo}/>}</div><div className="composer-row"><span className="chat-attachment-icon" aria-hidden="true"><AnimatedIcon name="attach" size={20}/><span className="chat-btn-label">{fem?'צרפי קובץ':'צרף קובץ'}</span></span><MessageTextarea ref={textRef} aria-label="הודעה בצ׳אט הבריף" placeholder="כתבו הודעה…" value={text} onChange={e=>setText(e.target.value)} rows={2}/><button className="send-button" aria-label="שליחת הודעה" disabled={!text.trim()}><AnimatedIcon name="send" size={20}/><span className="chat-btn-label">{fem?'שלחי':'שלח'}</span></button></div></form>}</div>{overlay}</section>;}
const WorkflowPreviewContext=createContext(false);
type WorkflowEntry={formId:string;department:Department;initial:Record<string,string>;stored?:Record<string,Record<string,string>>;onChange?:(formId:string,values:Record<string,string>)=>void};
const WorkflowEntryContext=createContext<WorkflowEntry|null>(null);
function WorkflowRuntimeFields({formId:override}:{formId?:string}){
 const entry=useContext(WorkflowEntryContext),formId=override||entry?.formId||'',fields=entry?workflowFields(formId,entry.department):[];
 const [values,setValues]=useState<Record<string,string>>(()=>entry?.stored?.[formId]||(formId===entry?.formId?entry?.initial:{}));
 useEffect(()=>{if(entry?.onChange)entry.onChange(formId,values);},[entry?.onChange,formId,values]);
 if(!fields.length)return null;
 return <fieldset className="workflow-runtime-fields"><legend>פרטים נוספים</legend>{fields.map(f=><label key={f.id}>{f.label}{f.required?' *':''}{f.help&&<small>{f.help}</small>}{f.type==='textarea'?<Textarea rows={2} required={f.required} value={values[f.id]||''} onChange={e=>setValues(v=>({...v,[f.id]:e.target.value}))}/>:f.type==='select'?<MenuSelect required={f.required} value={values[f.id]||''} onChange={e=>setValues(v=>({...v,[f.id]:e.target.value}))}><option value="">בחירה</option>{f.options.map(option=><option key={option}>{option}</option>)}</MenuSelect>:<Input type={f.type} required={f.required} step={f.type==='number'?'any':undefined} value={values[f.id]||''} onChange={e=>setValues(v=>({...v,[f.id]:e.target.value}))}/>}</label>)}</fieldset>;
}
function insertWorkflowFields(node:ReactNode,field:ReactNode):{content:ReactNode;inserted:boolean}{
 let inserted=false;
 const visit=(child:ReactNode):ReactNode=>{if(!isValidElement<{className?:string;children?:ReactNode}>(child))return child;const props=child.props;
  if(props.className?.split(/\s+/).includes('modal-scroll')){inserted=true;return cloneElement(child,{},<>{props.children}{field}</>);}
  if(props.children){const mapped=Children.map(props.children,visit);return cloneElement(child,{},mapped);}return child;};
 const content=Children.map(node,visit);return {content,inserted};
}
function CompletionRequestNotice({brief}:{brief:Brief}){const request=briefCompletionRequest(brief);if(!request)return null;return <section className="feedback completion-request"><strong>{returnedFromCompletion(brief)?'ההשלמות שנדרשו:':'הערות הטראפיק'} · {USERS[request.requestedBy]?.full||request.requestedBy}</strong><p>{request.text}</p></section>;}
// Who closed the execution and handed it to account management, and when.
function ClosedBy({brief:b}:{brief:Brief}){
 const log=b.history.findLast(h=>/אישרה את סיום הביצוע|הביצוע הסתיים/.test(h.text));
 const time=b.completion?.finishedAt||log?.time;if(!time)return null;
 const name=(b.completion?.authorId&&USERS[b.completion.authorId]?.full)||USERS[briefTraffic(b)].full;
 const d=new Date(time);
 return <span className="closed-by">נסגר ע״י {name} · {d.getDate()}.{d.getMonth()+1} · <bdi dir="ltr">{d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</bdi></span>;
}
// A reply shows the message it answers above it, with a divider, so its context stays clear later on.
const threadStamp=(time:string)=>{const d=new Date(time),now=new Date();const day=d.toDateString()===now.toDateString()?'היום':d.getDate()+'.'+(d.getMonth()+1);return day+' · '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});};
function threadAuthor(m:Message,members:Member[]){const member=members.find(x=>x.id===m.memberId||x.id===userMember(m.author)||x.id===m.author);return [m.memberName||USERS[m.author as UserId]?.full||member?.name,m.memberRole||USERS[m.author as UserId]?.role||(member?personRole(member.role):'')].filter(Boolean).join(', ');}
function replyOriginal(b:Brief,m:Message){return m.replyTo?b.messages.find(x=>x.id===m.replyTo):undefined;}
function ReplyThread({brief:b,message:m,members}:{brief:Brief;message:Message;members:Member[]}){
 const original=replyOriginal(b,m);if(!original)return null;
 return <div className="reply-thread"><small className="thread-meta">{threadAuthor(original,members)} · {threadStamp(original.time)}</small><p>{messageBody(original)}</p><hr/><small className="thread-meta">{threadAuthor(m,members)} · {threadStamp(m.time)}</small></div>;
}
// Work updates made during the demo (start, finish, back to waiting) read and stack like the seeded work updates.
const WORK_NOTICE_STATUS:Record<string,string>={'work-started':'working','work-finished':'done','work-paused':'waiting'};
// A crew member's receipt of the brief and personal summary are work updates too, so a run of them stacks together.
const WORKFLOW_KIND_CAP:Record<string,number>={'unfinished-soon':2,'unstarted-today':2,'ready-to-close':1,'message-no-reply':2,'unavailable-worker':1,'late-plan':1,'unread-assignment':1};
const GENERAL_ALERTS=(kind:string)=>kind.startsWith('manager-')||kind==='sick-worker-urgent'||kind==='upcoming-absence';
const WORK_STACK_EXTRA=new Set(['receipt','summary']);
function NoticeStack({cards,onDismissAll}:{cards:ReactElement<{className?:string;children?:ReactNode}>[];onDismissAll:()=>void}){
 const [open,setOpen]=useState(false);
 // The stack is the newest card itself, so it keeps the rail's card styling; older updates open below it (ASSETS 18.10).
 // No wrapper: every card stays a direct child of the rail list, so all of the rail's card rules (colours by type) apply.
 const withExtra=(card:ReactElement<{className?:string;children?:ReactNode}>,extra:ReactNode,cls:string,style?:CSSProperties)=>cloneElement(card,{className:(card.props.className||'')+' '+cls,...(style?{style}:{})} as never,<>{card.props.children}{extra}</>);
 const toggle=()=>setOpen(o=>!o);
 // One foot row on the first card: delete on the right, open / close on the left.
 const foot=(isOpen:boolean)=><div className="notice-stack-foot"><button type="button" className="notice-stack-clear" onClick={onDismissAll}><Trash2 size={14} strokeWidth={1.6} aria-hidden="true"/><span>מחיקת מקבץ</span></button><button type="button" className="notice-stack-open" aria-label={isOpen?'סגירת המקבץ':'פתיחת המקבץ'} aria-expanded={isOpen} onClick={toggle}><span>{isOpen?'סגירת מקבץ':'פתיחת מקבץ'}</span>{isOpen?<ChevronUp size={14} strokeWidth={1.7} aria-hidden="true"/>:<ChevronDown size={14} strokeWidth={1.7} aria-hidden="true"/>}</button></div>;
 const n=Math.min(cards.length-1,3);
 return <>{open?cards.map((c,i)=>i===0?withExtra(c,foot(true),'notice-stack-card is-stack-open'):cloneElement(c,{className:(c.props.className||'')+' notice-stack-more',style:{'--i':i} as CSSProperties} as never)):withExtra(cards[0],foot(false),'notice-stack-card is-stack-closed stack-n-'+n)}</>;
}
function ModalBox({title,subtitle,headingMeta,onClose,children,confirm,workflowForm,leading,actions,className,fixed}:{fixed?:boolean;title:string;subtitle?:ReactNode;headingMeta?:ReactNode;leading?:ReactNode;actions?:ReactNode;className?:string;onClose:()=>void;children:ReactNode;confirm?:{label:string;disabled:boolean;onClick:()=>void};workflowForm?:string}){const preview=useContext(WorkflowPreviewContext),entry=useContext(WorkflowEntryContext);const field=entry&&entry.formId!=='brief'&&workflowForm!=='none'?<WorkflowRuntimeFields key={workflowForm||entry.formId} formId={workflowForm}/>:null;const nested=field?insertWorkflowFields(children,field):{content:children,inserted:true};const body=<>{!nested.inserted&&field}{nested.content}</>;const header=<div className="modal-header">{leading}<div className="modal-heading"><div className="modal-title-line">{preview?<h2>{title}</h2>:<DialogTitle>{title}</DialogTitle>}{headingMeta}</div>{subtitle&&<p className="modal-subtitle">{subtitle}</p>}</div>{actions&&<div className="modal-header-actions">{actions}</div>}{!preview&&(confirm?<button type="button" className="icon-button modal-confirm" aria-label={confirm.label} title={confirm.label} disabled={confirm.disabled} onClick={confirm.onClick}><Check size={20}/></button>:<button type="button" className="icon-button" aria-label="סגירת הטופס וחזרה לרשימת הבריפים" onClick={onClose}><AnimatedIcon name="x" size={20}/></button>)}</div>;if(preview)return <section className="brief-modal workflow-inline-form" dir="rtl">{header}{body}</section>;return <Dialog open onOpenChange={open=>{if(!open)onClose();}}><DialogContent className={"brief-modal"+(fixed?"":" fit-modal")+(className?" "+className:"")} dir="rtl" showCloseButton={false} onOpenAutoFocus={e=>{e.preventDefault();}}>{header}<DialogDescription className="sr-only">פרטי הבריף ופעולות להמשך טיפול</DialogDescription>{body}</DialogContent></Dialog>;}

function BriefForm({draft,members,onClose,onSubmit,onSave}:{draft:Brief;members:Member[];onClose:()=>void;onSubmit:(b:Brief)=>void;onSave:(b:Brief)=>void}){const [b,setB]=useState(()=>normalizeRoles(draft));const change=(key:keyof Brief,value:unknown)=>setB(x=>normalizeRoles({...x,[key]:value}));const validRoles=b.roles.length>0&&(b.department!=='combined'||ROLE_GROUPS.every(g=>g.roles.some(r=>b.roles.includes(r))));function submit(e:FormEvent){e.preventDefault();if(validRoles&&!isWeekendDate(b.deadline)&&b.briefNumber?.trim()!=="")onSubmit({...b,briefNumber:displayBriefNumber(b)});}return <ModalBox className="pastel-brief-form" subtitle={b.stage==='returned'?<><span>השלמת פרטי בריף</span><ReturnSentStamp brief={b}/></>:'תקציבאי/ת: '+USERS[briefAccount(b)].full} title={b.stage==='returned'?b.title:b.stage==='active'?'עריכת בריף פעיל':b.round>1?`סבב ${b.round} · ${b.request}`:'פתיחת בריף חדש'} onClose={onClose}><form className="modal-form" onSubmit={submit}><div className="modal-scroll"><CustomFormFields brief={b} placement="title" onChange={values=>change('customValues',values)}/>{b.stage==='active'&&<p className="revision-info">השינויים יישלחו לאישור הטראפיק. עד לאישור, הצוות יראה את הגרסה המאושרת.</p>}<CompletionRequestNotice brief={b}/><ReadField label="סיכום הסבב הקודם" value={b.previousSummary}/><div className="form-grid"><label>שם הבריף *<Input required maxLength={BRIEF_TITLE_MAX} value={b.title} onChange={e=>change('title',e.target.value.slice(0,BRIEF_TITLE_MAX))} placeholder="למשל: השקת קולקציית הסתיו"/><small className="field-counter">{b.title.length}/{BRIEF_TITLE_MAX}</small></label><label>לקוח *<MenuSelect required aria-label="לקוח" value={b.client} onChange={e=>change('client',e.target.value)}><option value="">בחירת לקוח</option>{draft.client&&!accountClients(briefAccount(b)).includes(draft.client)&&<option value={draft.client}>{draft.client} · לקוח הבריף הקיים</option>}{accountClients(briefAccount(b)).map(client=><option key={client} value={client}>{client}</option>)}</MenuSelect></label></div><CustomFormFields brief={b} placement="identity" onChange={values=>change('customValues',values)}/>{b.round>1&&<label>סוג הבקשה<MenuSelect value={b.request} onChange={e=>change('request',e.target.value)}>{['סבב תיקונים','המשך עבודת קריאייטיב','המשך עבודת סטודיו','חשיבה מחודשת'].map(s=><option key={s}>{s}</option>)}</MenuSelect></label>}<div className="form-grid brief-number-grid"><label>מועד הגשה *<Input required type="datetime-local" value={b.deadline} onInput={e=>{const v=e.currentTarget.value;e.currentTarget.setCustomValidity(isWeekendDate(v)?WEEKEND_DEADLINE_ERROR:'');change('deadline',v);}} aria-invalid={isWeekendDate(b.deadline)||undefined}/>{isWeekendDate(b.deadline)&&<small className="field-error weekend-deadline-error">{WEEKEND_DEADLINE_ERROR}</small>}</label><label>מספר הבריף *<Input required inputMode="numeric" value={b.briefNumber??String(b.id)} onChange={e=>change('briefNumber',e.target.value)} placeholder="מספר הבריף"/></label><label>סוג הבריף<MenuSelect disabled={b.stage==='active'} value={b.department} onChange={e=>{const d=e.target.value as Department;setB(x=>changeDepartment(x,d));}}>{briefTypeOptions().map(([k,v])=><option key={k} value={k}>{v}</option>)}</MenuSelect></label></div><CustomFormFields brief={b} placement="brief-meta" onChange={values=>change('customValues',values)}/><label>הרקע והמשימה<Textarea value={b.background} onChange={e=>change('background',e.target.value)} placeholder="מה הרקע, ומה בגדול צריך לעשות?" rows={4}/></label><CustomFormFields brief={b} placement="background" onChange={values=>change('customValues',values)}/><CustomFormFields brief={b} placement="task" onChange={values=>change('customValues',values)}/><BriefRoleSections b={b} change={change} customRoles={<CustomFormFields brief={b} placement="roles" onChange={values=>change('customValues',values)}/>}/><CustomFormFields brief={b} placement="details" onChange={values=>change('customValues',values)}/><label>תוצרים נדרשים *<Textarea required value={b.deliverables} onChange={e=>change('deliverables',e.target.value)} placeholder="פורמטים, מידות וכמות תוצרים" rows={3}/></label><CustomFormFields brief={b} placement="deliverables" onChange={values=>change('customValues',values)}/><label>חומרים וקישורים<Textarea value={b.materials} onChange={e=>change('materials',e.target.value)} placeholder="קישור לקובץ פיגמה, לספרייה או לחומרים. כל קישור בשורה נפרדת." rows={2}/></label><CustomFormFields brief={b} onChange={values=>change('customValues',values)}/></div><div className="modal-actions multiple"><button className="btn green" type="submit" disabled={!validRoles}>שליחה לאישור טראפיק</button><button className="btn" type="button" onClick={()=>onSave(b)}>שמירת טיוטה</button><button className="btn" type="button" onClick={onClose}>ביטול</button></div></form></ModalBox>;}
// Roles, approvers and informed roles. A combined brief shows them per part, in tabs.
function BriefRoleSections({b,change,customRoles}:{b:Brief;change:(key:keyof Brief,value:unknown)=>void;customRoles:ReactNode}){
 const groups=departmentGroups(b.department),[part,setPart]=useState(groups[0]?.id);
 const group=groups.find(g=>g.id===part)||groups[0];
 const combined=b.department==='combined';
 const partDept=(combined?group?.id:b.department) as Department;
 const chip=(label:string,on:boolean,toggle:()=>void)=><button type="button" key={label} className="role-chip" aria-pressed={on} onClick={toggle}>{label}{on&&<Check size={14} strokeWidth={1.8} aria-hidden="true"/>}</button>;
 // In a combined brief, approvers and informed roles belong to the open part.
 const partKey=(key:'approvers'|'informed')=>key==='approvers'?'partApprovers':'partInformed';
 const listOf=(key:'roles'|'approvers'|'informed'):string[]=>key!=='roles'&&combined?(b[partKey(key)]?.[group!.id]||[]):((b[key]||[]) as string[]);
 const toggleIn=(key:'roles'|'approvers'|'informed',name:string)=>{const list=listOf(key),next=list.includes(name)?list.filter(x=>x!==name):[...list,name];if(key!=='roles'&&combined)change(partKey(key),{...(b[partKey(key)]||{}),[group!.id]:next});else change(key,next);};
 const partRoles=combined?b.roles.filter(r=>group!.roles.includes(r)):b.roles;
 const approverChoices=allowedApproverRoles(partDept).filter(name=>name!=='תקציבאי/ת'&&!(partRoles.includes('מנהל קריאייטיב')&&name==='מנהל קריאייטיב'));
 const informedChoices=informedOptions({roles:partRoles,department:partDept,approvers:listOf('approvers')});
 const missing=group&&!group.roles.some(r=>b.roles.includes(r));
 return <>
  {combined&&b.stage!=='active'&&<div className="brief-part-tabs" role="tablist" aria-label="חלקי הבריף">{groups.map(g=><button type="button" role="tab" key={g.id} aria-selected={g.id===group?.id} onClick={()=>setPart(g.id)}>חלק {g.label}</button>)}</div>}
  {(combined&&b.stage!=='active'?[group]:groups).filter(Boolean).map(g=><section className="brief-box role-box" key={g!.id}>
   <h3>בעלי התפקידים הנדרשים *</h3>
   <div className="role-chips">{g!.roles.map(role=>chip(personRole(role),b.roles.includes(role),()=>toggleIn('roles',role)))}</div>
   {g!.roles.filter(role=>b.roles.includes(role)).map(role=><label key={role} className="role-task">המשימה ל{taskRole(role)}<Textarea value={b.roleTasks[role]??''} onChange={e=>change('roleTasks',{...b.roleTasks,[role]:e.target.value})} placeholder={'מה '+(role==='מנהל קריאייטיב'?'מנהל הקריאייטיב':'ה'+personRole(role))+' צריך לבצע בסבב הזה?'} rows={2}/></label>)}
   {(combined?missing:!b.roles.length)&&<p className="error">{combined?'יש לבחור לפחות תפקיד אחד בחלק הזה.':'יש לבחור לפחות תפקיד אחד.'}</p>}
  </section>)}
  {customRoles}
  {approverChoices.length>0&&<section className="brief-box"><h3>גורמים מאשרים</h3><small>אילו תפקידים נדרשים לאשר את הביצוע? הטראפיק תשבץ את המאשרים.</small><div className="role-chips">{approverChoices.map(name=>chip(personRole(name),listOf('approvers').includes(name),()=>toggleIn('approvers',name)))}</div></section>}
  {informedChoices.length>0&&<section className="brief-box informed-roles"><h3>בעלי תפקידים לידיעה</h3><small>אילו תפקידים יקבלו את הבריף לידיעה? הטראפיק תשבץ את האנשים.</small><div className="role-chips">{informedChoices.map(name=>chip(personRole(name),listOf('informed').includes(name),()=>toggleIn('informed',name)))}</div></section>}
 </>;
}
function ReviewForm({brief:b,data,onClose,onApprove,onReturn,tools}:{tools?:ReactNode;brief:Brief;data:DemoState;onClose:()=>void;onApprove:(a:Record<string,string>,plans:TeamPlacement)=>void;onReturn:(text:string)=>void}){
 const [plans,setPlans]=useState<TeamPlacement>({}),[placing,setPlacing]=useState<{role:string;memberId:string}|null>(null);
 const [assign,setAssign]=useState<Record<string,string>>({...b.assignees,...Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([r,id])=>['approval:'+r,id])),...(b.approvers?.includes('טראפיק')?{'approval:טראפיק':briefTraffic(b)}:{})});
 const [picker,setPicker]=useState<string|null>(null),[returning,setReturning]=useState(false),[note,setNote]=useState('');
 const canApprove=b.roles.every(r=>!assign[r]||!!plans[assign[r]])&&(b.department!=='combined'||ROLE_GROUPS.every(g=>g.roles.some(r=>b.roles.includes(r))));
 const tabs=assignTabsFor(b);
 const current=(t:AssignTab)=>t.approval?assign['approval:'+t.role]:t.informed?assign['informed:'+t.role]:assign[t.role];
 const missing=tabs.some(t=>!current(t));
 const custom=customFieldText(b.customValues);
 const logo=CLIENT_LOGOS[b.client];
 const title=returning?'החזרת בריף להשלמות':`בדיקת בריף ושיבוץ צוות${b.round>1?' · סבב '+b.round:''}`;
 const actions=returning?<><button className="btn green" disabled={!note.trim()} onClick={()=>onReturn(note)}>שליחה להתקציבאי/ת</button><button className="btn" onClick={()=>setReturning(false)}>חזרה לבדיקת הבריף</button></>
  :<>{tools}<button className="btn green" disabled={!canApprove} onClick={()=>onApprove(assign,plans)}>{b.department==='combined'?'אישור ופיצול הבריף':'אישור'}</button><button className="btn" onClick={()=>setReturning(true)}>החזרה להשלמות</button>{missing&&<small className="missing-assignment-note"><span className="pastel-icon pastel-icon-missing" aria-hidden="true"/>חסר שיבוץ</small>}</>;
 return <><ModalBox fixed workflowForm={returning?'return':'assign'} className={"pastel-review-modal"+(returning?" is-compact":"")} title={title} subtitle={b.client+' · '+b.title} onClose={onClose} leading={<ClientLogoBadge client={b.client} logo={logo}/>} actions={actions}>
  <div className="modal-scroll" key={returning?'return':'review'}>
   {returning?<>
    <PastelSection icon="brief-details" title="הבריף" fixed><p>{displayBriefNumber(b)} · {b.client} · {b.title}</p></PastelSection>
    <PastelSection icon="background" title={'מה חסר כדי להתקדם? · ההבהרות יישלחו ל'+(USERS[briefAccount(b)]?.full||'תקציבאי/ת')} fixed><Textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="כתבי אילו פרטים צריך להשלים…" rows={5}/><small className="pastel-hint">הבריף יוחזר להשלמה לפני שיבוץ והתחלת עבודה.</small></PastelSection>
   </>:<>
    <CompletionRequestNotice brief={b}/>
    <PastelSection icon="brief-details" title="פרטי הבריף" open>
     <div className="brief-facts">
      <dl><div><dt>{genderRole(USERS[briefAccount(b)]?.full||'','תקציבאי/ת')}:</dt><dd>{USERS[briefAccount(b)]?.full||'—'}</dd></div><div><dt>לקוח:</dt><dd>{b.client}</dd></div><div><dt>נושא:</dt><dd>{b.title}</dd></div></dl>
      <dl><div><dt>מספר הבריף:</dt><dd>{displayBriefNumber(b)}</dd></div><div><dt>סוג הבריף:</dt><dd>{({creative:'קריאייטיב',studio:'סטודיו',combined:'משולב'} as Record<string,string>)[b.department]||b.department}</dd></div><div><dt>סבב מספר:</dt><dd>{String(b.round).padStart(2,'0')}</dd></div></dl>
      <DeadlineCard value={b.deadline}/>
     </div>
     {custom&&<p className="brief-facts-extra">{custom}</p>}
    </PastelSection>
    <PastelSection icon="background" title="הרקע"><p>{b.background||'לא צוין רקע.'}</p></PastelSection>
    <PastelSection icon="history" title="היסטוריית הסבבים"><RoundHistory brief={b}/></PastelSection>
    <PastelSection icon="deliverables" title="תוצרים נדרשים" fixed><p>{b.deliverables||'—'}</p></PastelSection>
    <PastelSection className="assign-section" icon="team" title="שיבוץ אנשי צוות" open>
     <AssignTabs brief={b} data={data} tabs={tabs} current={current} onPick={t=>setPicker(t.key)} detail={t=>!t.approval&&!t.informed&&plans[assign[t.role]]?'שובץ ל'+planDay(plans[assign[t.role]].date):undefined}/>
    </PastelSection>
    {b.department==='combined'&&<PastelSection icon="brief-details" title="פיצול הבריף לאחר האישור" open><div className="split-preview">{ROLE_GROUPS.map(g=><div className="split-child" key={g.id}><strong>בריף {g.label} · {b.title}</strong><span>{b.roles.filter(r=>g.roles.includes(r)).map(personRole).join(' · ')||'לא נבחרו תפקידים במחלקה זו'}</span></div>)}<small>ייווצרו שני בריפים עם מספרים נפרדים וקישור לבריף המקורי.</small></div></PastelSection>}
    <PastelSection icon="links" title="קישורים וחומרים"><p className="pastel-links">{b.materials||'לא צורפו חומרים.'}</p></PastelSection>
   </>}
  </div>
 </ModalBox>
 {picker&&<AssignPicker tab={tabs.find(t=>t.key===picker)!} data={data} brief={b} onClose={()=>setPicker(null)} onPick={(t,id)=>{setPicker(null);if(t.approval)setAssign(x=>({...x,['approval:'+t.role]:id}));else if(t.informed)setAssign(x=>({...x,['informed:'+t.role]:id}));else setPlacing({role:t.role,memberId:id});}}/>}
 {placing&&<MemberPlacementDialog data={data} brief={b} memberId={placing.memberId} value={plans[placing.memberId]} onClose={()=>setPlacing(null)} onConfirm={placement=>{setAssign(x=>({...x,[placing.role]:placing.memberId}));setPlans(x=>({...x,[placing.memberId]:placement}));setPlacing(null);}}/>}
 </>;
}
const stampText=(v:string|number|Date)=>{const d=new Date(v);return d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})+' · '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});};
const briefsLabel=(n:number=0,one='',many='')=>n+' '+(n===1?'בריף'+(one&&' '+one):'בריפים'+(many&&' '+many));
// Chat recipient menu: first name and a short profession, e.g. 'אורי, קופי' or 'רעות, נ.לקוח'.
const SHORT_ROLES:Record<string,string>={'קופירייטרים':'קופי','קופירייטר':'קופי','קופירייטרית':'קופי','ניהול לקוח':'נ.לקוח','תקציבאי/ת':'נ.לקוח','תקציבאית':'נ.לקוח','מנהלת לקוחות':'מ.לקוחות','מנהל לקוחות':'מ.לקוחות','מנהלת טראפיק':'מ.טראפיק','מנהל טראפיק':'מ.טראפיק','מנהלת הסטודיו':'מ.סטודיו','מנהל הסטודיו':'מ.סטודיו','מנהלת סטודיו':'מ.סטודיו','מנהל סטודיו':'מ.סטודיו','מנהל קריאייטיב':'מ.קריאייטיב','מנהלת קריאייטיב':'מ.קריאייטיב','מנהל/ת קריאייטיב':'מ.קריאייטיב'};
const recipientLabel=(name:string,role:string)=>name.split(' ')[0]+', '+(SHORT_ROLES[role]||role.replace(/^מנהל(ת)?\s+(ה)?/,'מ.'));
const personRole=(r:string)=>r==='קופירייטרים'?'קופי':r;
const taskRole=(r:string)=>r==='מנהל קריאייטיב'?'מנהל הקריאייטיב':personRole(r);
type AssignTab={key:string;role:string;approval:boolean;informed?:boolean;label:string};
const INFORMED_TEXT='איש הצוות יקבל את הבריף ואת העדכונים שלו לידיעה, בלי משימה ובלי אישור.';
function assignTabsFor(b:Brief,withInformed=true):AssignTab[]{return [...b.roles.map(r=>({key:'role:'+r,role:r,approval:false,label:personRole(r)})),...(b.approvers||[]).filter(r=>!['טראפיק','תקציבאי/ת'].includes(r)).map(r=>({key:'approval:'+r,role:r,approval:true,label:personRole(r)+' - לאישור'})),...(withInformed?b.informed||[]:[]).map(r=>({key:'informed:'+r,role:r,approval:false,informed:true,label:personRole(r)+' - לידיעה'}))];}
function ClientLogoBadge({client,logo}:{client:string;logo?:string}){return <span className="modal-client-logo" aria-hidden="true">{logo?<img src={'/client-logos/'+logo} alt=""/>:<span>{client.slice(0,2)}</span>}</span>;}
function PastelSection({icon,title,open,fixed,extra,className='',children}:{icon:string;title:string;open?:boolean;fixed?:boolean;extra?:ReactNode;className?:string;children:ReactNode}){
 const head=<><span className={'pastel-icon pastel-icon-'+icon} aria-hidden="true"/><h3>{title}</h3>{extra}{!fixed&&<span className="pastel-section-chev" aria-hidden="true"/>}</>;
 if(fixed)return <section className={"pastel-section is-fixed "+className}><header className="pastel-section-head">{head}</header><div className="pastel-section-body">{children}</div></section>;
 // Opening a section brings the whole of it into view (the page scrolls up as it opens); closing lets it settle back. Yosi, 12.10.
 return <details className={"pastel-section "+className} open={open} onToggle={e=>{const d=e.currentTarget;if(!d.open||!d.dataset.userToggle)return;delete d.dataset.userToggle;const bring=()=>d.scrollIntoView({block:'nearest',behavior:'smooth'});requestAnimationFrame(()=>requestAnimationFrame(bring));window.setTimeout(bring,450);}}><summary className="pastel-section-head" onClick={e=>{(e.currentTarget.parentElement as HTMLElement).dataset.userToggle="1";}}>{head}</summary><div className="pastel-section-body">{children}</div></details>;
}
function DeadlineCard({value}:{value:string}){const d=new Date(value);const ok=!isNaN(d.getTime());const days=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
 return <div className="deadline-card"><div className="deadline-card-meta"><small>מועד הגשה</small><small>{ok?days[d.getDay()]+' · '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):''}</small></div><strong>{ok?`${d.getDate()}.${d.getMonth()+1}.${String(d.getFullYear()).slice(2)}`:value}</strong><span className="pastel-icon pastel-icon-calendar" aria-hidden="true"/></div>;}
function AssignTabs({brief:b,data,tabs,current,onPick,detail,initialKey}:{brief:Brief;data:DemoState;tabs:AssignTab[];current:(t:AssignTab)=>string|undefined;onPick:(t:AssignTab)=>void;detail?:(t:AssignTab)=>string|undefined;initialKey?:string}){
 const [tab,setTab]=useState(initialKey||(tabs.find(t=>!current(t))||tabs[0])?.key);
 const t=tabs.find(x=>x.key===tab)||tabs[0];if(!t)return null;
 const personName=(id:string)=>data.members.find(m=>m.id===id)?.name||USERS[id as UserId]?.full||'';
 const personUser=(id:string)=>(USERS[id as UserId]?id:memberUser(id)) as UserId;
 // Every role's card is laid in the same grid cell; only the chosen one shows. The card is as tall as the longest one,
 // so switching roles never resizes the window. Title and photo sit at the top; the guidance runs down below them.
 const card=(x:AssignTab)=>{const id=current(x);const instructions=x.approval?'אישור התוצרים לפני המסירה ללקוח.':x.informed?INFORMED_TEXT:(b.roleTasks[x.role]||b.background);const extra=detail?.(x);const on=x.key===t.key;
  const head=(x.informed?'לידיעה בלבד':x.approval?x.label:'הנחיות ל'+x.label)+(id?' · '+personName(id):'');
  return <div key={x.key} className="assign-panel" role="tabpanel" aria-hidden={!on} data-active={on||undefined}>
   <div className="assign-text"><strong>{head}</strong>{extra&&<em>{extra}</em>}<p>{instructions}</p></div>
   <div className="assign-slot">{id?<><span className="assign-photo"><Avatar id={personUser(id)}/></span><button type="button" tabIndex={on?0:-1} className="assign-swap" aria-label={'החלפת '+x.label} title={'החלפת '+x.label} onClick={()=>onPick(x)}><span className="pastel-icon pastel-icon-swap" aria-hidden="true"/></button></>:<button type="button" tabIndex={on?0:-1} className="assign-add" aria-label={'שיבוץ '+x.label} title={'שיבוץ '+x.label} onClick={()=>onPick(x)}><UserPlus size={34} strokeWidth={1.3}/></button>}</div>
  </div>;};
 // Figma "שיבוץ חדש": the roles as a vertical list on the right, the chosen role's card beside it.
 return <div className="assign-layout">
  <div className="assign-tabs" role="tablist" aria-orientation="vertical">{tabs.map(x=><button key={x.key} type="button" role="tab" aria-selected={x.key===t.key} data-assigned={!!current(x)} onClick={()=>setTab(x.key)}><span className="assign-check" aria-hidden="true"/>{x.label}</button>)}</div>
  <div className="assign-cards">{tabs.map(card)}</div></div>;
}

function AssignPicker({tab:pt,data,brief:b,allowedMemberIds,onClose,onPick}:{tab:AssignTab;data:DemoState;brief:Brief;allowedMemberIds?:string[];onClose:()=>void;onPick:(t:AssignTab,id:string)=>void}){
 if(pt.approval&&pt.role==='תקציבאי/ת')return <ModalBox workflowForm="none" title="בחירת תקציבאי/ת" onClose={onClose}><div className="modal-scroll staff-picker-list">{ACCOUNTS.map(a=><div key={a} className="member-banner"><span className="member-banner-avatar"><Avatar id={a}/></span><span className="staff-name-count">{USERS[a].full}</span><button type="button" className="btn staff-assign" onClick={()=>onPick(pt,a)}>שיבוץ לבריף</button></div>)}</div></ModalBox>;
 return <StaffPicker role={pt.role} data={data} deadline={b.deadline} allowedMemberIds={pt.approval||pt.informed?undefined:(allowedMemberIds||departmentMembers(b.department))} onClose={onClose} onSelect={mid=>onPick(pt,mid)}/>;
}
type StaffChange={role:string;memberId:string;placement:any};
function CompleteAssignmentForm({brief:b,data,initialRole,allowedMemberIds,onClose,onSave}:{brief:Brief;data:DemoState;initialRole?:string;allowedMemberIds?:string[];onClose:()=>void;onSave:(staff:StaffChange[],approvers:{role:string;id:string}[])=>void}){
 const tabs=assignTabsFor(b);
 const [staff,setStaff]=useState<Record<string,StaffChange>>({}),[appr,setAppr]=useState<Record<string,string>>({});
 const current=(t:AssignTab)=>t.approval?(appr[t.role]||b.approverAssignments?.[t.role]):t.informed?(appr['informed:'+t.role]||b.informedAssignments?.[t.role]):(staff[t.role]?.memberId||b.assignees[t.role]);
 const [picker,setPicker]=useState<string|null>(null),[placing,setPlacing]=useState<{role:string;memberId:string}|null>(null);
 const missing=tabs.some(x=>!current(x));
 const changed=Object.keys(staff).length+Object.keys(appr).length>0;
 const initialKey=initialRole?(initialRole.startsWith('approval:')?tabs.find(t=>t.key===initialRole)?.key:tabs.find(t=>!t.approval&&t.role===initialRole)?.key):undefined;
 return <><ModalBox fixed workflowForm="none" className="complete-assign-modal" title={tabs.some(x=>x.approval?!b.approverAssignments?.[x.role]:x.informed?!b.informedAssignments?.[x.role]:!b.assignees[x.role])?'השלמת שיבוץ צוות':'עדכון שיבוץ צוות'} subtitle={b.client+' · '+b.title} onClose={onClose}
  leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>}
  actions={<><button type="button" className="btn green" disabled={!changed} onClick={()=>onSave(Object.values(staff),Object.entries(appr).map(([role,id])=>({role,id})))}>שמירת השיבוץ</button>{missing&&<small className="missing-assignment-note"><span className="pastel-icon pastel-icon-missing" aria-hidden="true"/>חסר שיבוץ</small>}</>}>
  <div className="modal-scroll"><PastelSection className="assign-section" icon="team" title="שיבוץ אנשי צוות" fixed><AssignTabs brief={b} data={data} tabs={tabs} current={current} initialKey={initialKey} onPick={t=>setPicker(t.key)}/></PastelSection></div>
 </ModalBox>
 {picker&&<AssignPicker tab={tabs.find(x=>x.key===picker)!} data={data} brief={b} allowedMemberIds={allowedMemberIds} onClose={()=>setPicker(null)} onPick={(t,id)=>{setPicker(null);if(t.approval)setAppr(x=>({...x,[t.role]:id}));else if(t.informed)setAppr(x=>({...x,['informed:'+t.role]:id}));else setPlacing({role:t.role,memberId:id});}}/>}
 {placing&&<MemberPlacementDialog data={data} brief={b} memberId={placing.memberId} value={staff[placing.role]?.memberId===placing.memberId?staff[placing.role].placement:undefined} onClose={()=>setPlacing(null)} onConfirm={placement=>{setStaff(x=>({...x,[placing.role]:{role:placing.role,memberId:placing.memberId,placement}}));setPlacing(null);}}/>}
 </>;
}
function MaterialsList({text}:{text:string}){
 const items=(text||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
 if(!items.length)return <p>לא צורפו חומרים.</p>;
 return <ul className="task-links">{items.map((line,i)=>{const m=line.match(/(https?:\/\/\S+|\/\S+\.\S+)/);if(!m)return <li key={i} className="is-text">{line}</li>;
  const url=m[1];const label=line.replace(url,'').replace(/[·:\-–\s]+$/,'').replace(/^[·:\-–\s]+/,'').trim()||url;  return <li key={i}><a href={url} target="_blank" rel="noreferrer"><span className="pastel-icon pastel-icon-links" aria-hidden="true"/>{label}</a></li>;})}</ul>;
}
function TaskCard({brief:b,role,memberId,onClose,onAck,onAckStart,onWork,onSummary,onOpenBrief,onChat,tools}:{tools?:ReactNode;brief:Brief;role:string;memberId:string;onClose:()=>void;onAck:()=>void;onAckStart:()=>void;onWork:(s:WorkStatus)=>void;onSummary:(mode:'create'|'view'|'edit')=>void;onOpenBrief:()=>void;onChat:()=>void}){
 const pending=!!pendingBriefAssignment(b,memberId);
 const status=roleStatus(b,role);
 const summary=(b.memberSummaries||[]).find(c=>c.round===b.round&&c.role===role&&c.memberId===memberId);
 const action=memberSummaryAction(b,role);
 const d=new Date(b.deadline);const days=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
 const due=isNaN(d.getTime())?deadlineText(b.deadline):`${days[d.getDay()]} ${d.getDate()}.${d.getMonth()+1} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
 const pill=pending?{k:'new',t:'בריף חדש'}:status==='working'?{k:'working',t:'בעבודה'}:status==='done'?{k:'done',t:'הסתיים'}:{k:'waiting',t:'בהמתנה'};
 const sentAt=summary?.savedAt?new Date(summary.savedAt):null;
 const frozen=b.frozen;
 const actions=frozen?null:pending?<><button className="btn green" onClick={onAckStart}>אישור והתחלת עבודה</button><button className="btn" onClick={onAck}>אישור קבלת הבריף</button></>
  :status==='waiting'?<button className="btn green" onClick={()=>onWork('working')}>התחלת עבודה</button>
  :status==='working'?<><button className="btn green" onClick={()=>onWork('done')}>סיום עבודה</button><button className="btn" onClick={()=>onWork('waiting')}>חזרה להמתנה</button></>
  :<>{action.mode!=='view'&&<button className="btn green" onClick={()=>onSummary(action.mode)}>{action.mode==='edit'?'אישור או עדכון הסיכום':'סיכום ושליחת חומרים'}</button>}<button className="btn" onClick={()=>onWork('working')}>חזרה לעבודה</button><button className="btn" onClick={()=>onWork('waiting')}>חזרה להמתנה</button></>;
 return <ModalBox workflowForm="none" className={'task-card-modal'+(tools?' has-wz-tools':'')} title={b.title} subtitle={`${b.client} · בריף ${displayBriefNumber(b)} · סבב ${String(b.round).padStart(2,'0')} · הגשה: ${due}`} onClose={onClose}
  leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} actions={<>{tools}<span className="task-status-pill" data-kind={pill.k}>{pill.t}</span></>}>
  <div className="modal-scroll">
   {frozen&&<div className="task-notice is-frozen"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/>הבריף מוקפא. אין לבצע עבודה עד להסרת ההקפאה.</div>}
   {!frozen&&status==='done'&&action.mode!=='view'&&<div className="task-notice is-missing"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/>{action.mode==='edit'?'הסיכום שלך נשמר. יש לאשר אותו או לעדכן לפני שהוא נשלח להתקציבאי/ת':'סיימת את העבודה, אבל הסיכום והחומרים עוד לא נשלחו להתקציבאי/ת'}</div>}
   {!frozen&&status==='done'&&action.mode==='view'&&<div className="task-notice is-sent"><span className="task-notice-check" aria-hidden="true"/>הסיכום והחומרים נשלחו להתקציבאי/ת{sentAt&&!isNaN(sentAt.getTime())?` · ${sentAt.getDate()}.${sentAt.getMonth()+1} · ${String(sentAt.getHours()).padStart(2,'0')}:${String(sentAt.getMinutes()).padStart(2,'0')}`:''}<button type="button" className="text-link" onClick={()=>onSummary('view')}>צפייה בסיכום</button></div>}
   <PastelSection icon="brush" title={'הנחיות ל'+personRole(role)} fixed><p>{b.roleTasks[role]||b.background}</p></PastelSection>
   <PastelSection icon="deliverables" title="תוצרים נדרשים" fixed><p>{b.deliverables||'—'}</p></PastelSection>
   <PastelSection icon="links" title="קישורים וחומרים" open><MaterialsList text={b.materials}/></PastelSection>
  </div>
  <div className="task-footer">
   <div className="task-footer-actions">{actions}</div>
   <div className="task-footer-links"><button type="button" className="text-link" onClick={onOpenBrief}><span className="pastel-icon pastel-icon-background" aria-hidden="true"/>לבריף המלא</button><button type="button" className="text-link" onClick={onChat}><span className="pastel-icon pastel-icon-chat" aria-hidden="true"/>שאלה בצ׳אט</button></div>
  </div>
 </ModalBox>;
}
function ApprovalCard({brief:b,role,members,onClose,onApprove,onCorrections,onOpenBrief,onChat}:{brief:Brief;role:string;members:Member[];onClose:()=>void;onApprove:()=>void;onCorrections:()=>void;onOpenBrief:()=>void;onChat:()=>void}){
 const summaries=currentMemberSummaries(b);const [viewing,setViewing]=useState<string|null>(null);
 const d=new Date(b.deadline);const days=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
 const due=isNaN(d.getTime())?deadlineText(b.deadline):`${days[d.getDay()]} ${d.getDate()}.${d.getMonth()+1} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
 return <><ModalBox workflowForm="none" className="task-card-modal approval-card-modal" title={b.title} subtitle={`${b.client} · בריף ${displayBriefNumber(b)} · סבב ${String(b.round).padStart(2,'0')} · הגשה: ${due}`} onClose={onClose}
  leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} actions={<span className="task-status-pill" data-kind="new">לאישורך</span>}>
  <div className="modal-scroll">
   <PastelSection icon="deliverables" title="תוצרים נדרשים" fixed><p>{b.deliverables||'—'}</p></PastelSection>
   <PastelSection icon="team" title="סיכומי הצוות" fixed>
    <div className="approval-summaries">{b.roles.filter(r=>b.assignees[r]).map(r=>{const c=summaries.find(x=>x.role===r);const name=members.find(m=>m.id===b.assignees[r])?.name||'';
     return <section className="handover-card is-white" key={r}><header><strong>{personRole(r)} · {name}</strong>{c&&<button type="button" className="crew-icon-button" aria-label={'צפייה בסיכום · '+name} title="סיכום ביצוע" onClick={()=>setViewing(r)}><span className="pastel-icon pastel-icon-task" aria-hidden="true"/></button>}{!c&&<span className="crew-icon-button is-info summary-missing" role="img" aria-label={'טרם הוגש סיכום ביצוע · '+name} title={notSummed(name)}><span className="pastel-icon pastel-icon-task" aria-hidden="true"/></span>}</header>{c&&<p>{c.performed}{c.sent&&<><br/>{c.sent.startsWith('נשלח')?c.sent:'נשלח: '+c.sent}</>}</p>}</section>;})}</div>
   </PastelSection>
   <PastelSection icon="links" title="קישורים וחומרים" open><MaterialsList text={[b.materials,...summaries.map(c=>c.links)].filter(Boolean).join('\n')}/></PastelSection>
  </div>
  <div className="task-footer">
   <div className="task-footer-actions"><button className="btn green" onClick={onApprove}>אישור הביצוע</button><button className="btn" onClick={onCorrections}>שליחת הערות לתיקון</button></div>
   <div className="task-footer-links"><button type="button" className="text-link" onClick={onOpenBrief}><span className="pastel-icon pastel-icon-background" aria-hidden="true"/>לבריף המלא</button><button type="button" className="text-link" onClick={onChat}><span className="pastel-icon pastel-icon-chat" aria-hidden="true"/>שאלה בצ׳אט</button></div>
  </div>
 </ModalBox>
 {viewing&&<MemberCompletionView brief={b} role={viewing} members={members} onEdit={()=>setViewing(null)} onClose={()=>setViewing(null)}/>}</>;
}
function CorrectionsForm({brief:b,members,onClose,onSend}:{brief:Brief;members:Member[];onClose:()=>void;onSend:(note:string,targets:string[])=>void}){
 const people=[...new Map(b.roles.filter(r=>b.assignees[r]).map(r=>[b.assignees[r],{id:b.assignees[r],label:(members.find(m=>m.id===b.assignees[r])?.name||'')+' · '+personRole(r)}])).values()];
 const [targets,setTargets]=useState<string[]>(people.length===1?[people[0].id]:[]),[note,setNote]=useState('');
 return <ModalBox workflowForm="none" className="task-card-modal completion-modal" title="שליחת הערות לתיקון" subtitle={`${b.client} · ${b.title} · בריף ${displayBriefNumber(b)} · סבב ${String(b.round).padStart(2,'0')}`} onClose={onClose}>
  <form className="modal-form" onSubmit={e=>{e.preventDefault();onSend(note,targets);}}>
   <div className="modal-scroll">
    <div className="pastel-field"><span className="pastel-field-label">ההערות יישלחו אל</span><div className="pastel-field-box correction-targets">{people.map(p=><label key={p.id} className="correction-target"><Checkbox checked={targets.includes(p.id)} onCheckedChange={v=>setTargets(t=>v===true?[...t,p.id]:t.filter(x=>x!==p.id))}/><span>{p.label}</span></label>)}</div></div>
    <label className="pastel-field"><span className="pastel-field-label">מה צריך לתקן? *</span><Textarea required rows={4} placeholder="פרט מה צריך לשנות ומה נשאר מאושר…" value={note} onChange={e=>setNote(e.target.value)}/></label>
    <div className="pastel-field"><span className="pastel-field-label">מה יקרה בהמשך</span><div className="pastel-field-box">אנשי הצוות שנבחרו יחזרו להמתנה ויקבלו את ההערות. הסיכום שלהם נשמר, וכשיסיימו הבריף יחזור לאישורך. מי שלא נבחר לא נדרש לשום פעולה.</div></div>
   </div>
   <div className="task-footer"><div className="task-footer-actions"><button className="btn green" disabled={!note.trim()||!targets.length}>שליחת הערות לתיקון</button></div></div>
  </form>
 </ModalBox>;
}
function ApproverCards({brief:b,members,canReassign,onReassign,onRemind}:{brief:Brief;members:Member[];canReassign:boolean;onReassign:(role:string)=>void;onRemind?:(kind:TrafficReminderKind,memberId:string)=>void}){
 const roles=approvalRoles(b);if(!roles.length)return null;
 const fmt=(v?:string)=>{if(!v)return '';const d=new Date(v);return d.getDate()+'.'+(d.getMonth()+1)+' · '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});};
 return <div className="approver-section"><h4>גורמים מאשרים</h4><div className="crew-rows approver-rows" style={{'--crew-columns':Math.max(Math.min(2,b.roles.length),1)} as CSSProperties}>{roles.map(role=>{
  const id=b.approverAssignments![role],person=members.find(m=>m.id===id);
  // Summaries sent from the chat are approved one by one; the card follows them until the brief-level approval exists.
  const sums=(b.memberSummaries||[]).filter(c=>c.round===b.round&&c.approval?.role===role&&b.assignees[c.role]===c.memberId).map(c=>c.approval!);
  const last=(st:string)=>sums.filter(x=>x.status===st).map(x=>x.decidedAt||x.sentAt).sort().at(-1);
  const a=b.approvals?.[role]||(sums.length?{status:sums.some(x=>x.status==='pending')?'pending' as const:sums.some(x=>x.status==='changes')?'changes' as const:'approved' as const,reviewer:id,sentAt:sums.map(x=>x.sentAt).sort().at(-1)!,changesAt:last('changes'),approvedAt:last('approved')}:undefined);
  const partial=!b.approvals?.[role]&&a?.status==='approved';
  const status=a?.status==='approved'?'approved':a?.status==='changes'?'changes':a?'pending':'idle';
  const label={approved:partial?'אושר חלקית':'אושר',changes:'נשלחו תיקונים',pending:'ממתין לאישור',idle:'טרם נשלח לאישור'}[status];
  const current=status==='approved'?'is-finish':status==='changes'?'is-start':'is-assigned';
  const slot=(l:string,v:string|undefined,cls:string)=><span className={'crew-time '+cls+(cls===current?' is-current':'')}>{v&&<>{l} <time dateTime={v} dir="ltr">{fmt(v)}</time></>}</span>;
  return <div className="crew-row approver-row" key={role} data-status={'approval-'+status}>
   <div className="crew-head"><div className="crew-person"><Avatar id={approverUser(role,id)}/><strong>{person?.name||USERS[id as UserId]?.full||''}</strong><span className="crew-dot">·</span><span className="crew-role">אישור {personRole(role)}</span></div>
    <div className="crew-tools">{onRemind&&status==='pending'&&<button type="button" className="crew-icon-button" aria-label={'שליחת תזכורת · '+(person?.name||'')} title={remindTip('approval',person?.name||'')} onClick={()=>onRemind('approval',id)} data-tip={REMINDER_TITLES.approval}><span className="pastel-icon pastel-icon-bell" aria-hidden="true"/></button>}{canReassign&&<button type="button" className="crew-icon-button" aria-label={'החלפת גורם מאשר · '+personRole(role)} title="החלפת איש צוות" onClick={()=>onReassign(role)}><span className="pastel-icon pastel-icon-swap" aria-hidden="true"/></button>}</div></div>
   <div className="crew-bar" aria-label={'מצב: '+label}><span className="crew-bar-fill"/><span className="crew-bar-label">{label}</span></div>
   <div className="crew-work-times">{slot('נשלח:',a?.sentAt,'is-assigned')}{slot('תיקונים:',status==='pending'&&!a?.changesAt?undefined:a?.changesAt,'is-start')}{slot('אושר:',a?.approvedAt,'is-finish')}</div>
  </div>;})}</div></div>;
}
function ReminderForm({brief:b,kind,memberId,members,defaultText,onClose,onSend}:{brief:Brief;kind:TrafficReminderKind;memberId:string;members:Member[];defaultText:string;onClose:()=>void;onSend:(text:string)=>void}){
 const [text,setText]=useState(defaultText);const person=members.find(m=>m.id===memberId);const role=b.roles.find(r=>b.assignees[r]===memberId)||Object.entries(b.approverAssignments||{}).find(([,v])=>v===memberId)?.[0]||person?.role||'';
 return <ModalBox workflowForm="none" className="task-card-modal completion-modal" title="שליחת תזכורת" subtitle={b.client+' · '+b.title} leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} onClose={onClose}>
  <form className="modal-form" onSubmit={e=>{e.preventDefault();onSend(text);}}>
   <div className="modal-scroll">
    <div className="pastel-field"><span className="pastel-field-label">התזכורת תישלח אל</span><div className="pastel-field-box reminder-recipient"><Avatar id={memberUser(memberId) as UserId}/><span>{(person?.name||USERS[memberId as UserId]?.full||'')+(role?' · '+personRole(role):'')}</span><small>{REMINDER_TITLES[kind]}</small></div></div>
    <label className="pastel-field"><span className="pastel-field-label">נוסח ההודעה</span><Textarea rows={4} value={text} onChange={e=>setText(e.target.value)}/></label>
    <div className="pastel-field"><span className="pastel-field-label">מה יקרה בהמשך</span><div className="pastel-field-box">ההודעה תופיע אצל {person?.name||'איש הצוות'} בעדכונים ובתזכורות, ותיסגר לבד כשהטיפול יושלם.</div></div>
   </div>
   <div className="task-footer"><div className="task-footer-actions"><button className="btn green" disabled={!text.trim()}>שליחת התזכורת</button></div></div>
  </form>
 </ModalBox>;
}
function absenceLabel(type:string){return type==='חופשה'?'בחופש':type==='יום צילום'?'ביום צילום':type||'לא זמין';}
function absenceClass(type:string){return type==='חופשה'?'vacation':type==='יום צילום'?'shoot':type==='מחלה'?'sick':'away';}
function absenceDates(a:Member['absences'][number]){const day=(v:string)=>v?new Date(v+'T12:00:00').toLocaleDateString('he-IL',{day:'numeric',month:'numeric'}):'';return !a.from?'לא נקבע תאריך':!a.to?'מ-'+day(a.from):a.from===a.to?'ב-'+day(a.from):'מ-'+day(a.from)+'-'+day(a.to);}
function MemberBanner({member,name,count,index,expanded,onToggle,onSelect,onStatus,onDashboard}:{member?:Member;name?:string;count:number;index?:number;expanded:boolean;onToggle:()=>void;onSelect?:()=>void;onStatus?:()=>void;onDashboard?:()=>void}){
 const label=member?.name||name||'טרם שובץ';
 return <div className="member-banner" data-active={member?.active?'true':'false'}>{index!==undefined&&<span className="member-index">{index}.</span>}{member&&<span className="member-banner-avatar"><Avatar id={memberUser(member.id) as UserId}/></span>}<button className="staff-name-count" aria-expanded={expanded} onClick={onToggle}>{label}<span> · {briefsLabel(count,'פעיל','פעילים')}</span></button>{onDashboard&&<button className="text-link" onClick={onDashboard}>לדשבורד האישי</button>}{member&&<Pill className={'member-active '+(member.active?'done':absenceClass(member.reason))} onClick={onStatus}>{member.active?'פעיל':absenceLabel(member.reason)}</Pill>}{onSelect&&<button className="staff-assign btn dark" onClick={onSelect}>שיבוץ לבריף</button>}<button className="expand" aria-expanded={expanded} aria-label={`${expanded?'סגירת':'פתיחת'} ${label}`} onClick={onToggle}>{expanded?<ChevronUp size={19}/>:<ChevronDown size={19}/>}</button></div>;
}
function MemberOverview({member:m,data,compact=false,onEdit,onOpenBrief,assignmentNote}:{member:Member;data:DemoState;compact?:boolean;onEdit?:()=>void;onOpenBrief?:(id:number)=>void;assignmentNote?:string}){
 const jobs=memberBriefs(data,m.id);const day=(v:string)=>v?new Date(v+'T12:00:00').toLocaleDateString('he-IL',{day:'numeric',month:'numeric'}):'לא נקבע';
 return <div className={'member-overview '+(compact?'compact-member':'')}><section className="member-availability member-panel"><header><h3>זמינות והיעדרויות</h3>{compact&&onEdit&&<button className="text-link" onClick={onEdit}>לעדכון</button>}</header><div className="member-panel-body">{!m.active&&!m.absences.some(a=>a.type===m.reason)&&<div className="member-absence"><span className={'absence-tag '+(m.reason==='מחלה'?'sick':m.reason==='יום צילום'?'shoot':'away')}>{absenceLabel(m.reason)}</span><span>אינו זמין כרגע</span></div>}{m.absences.map((a,i)=><div className="member-absence" key={i}><span className={'absence-tag '+absenceClass(a.type)}>{absenceLabel(a.type)}</span><span>{absenceDates(a)}{a.note&&' · '+a.note}</span></div>)}{m.active&&!m.absences.length&&<p>אין היעדרויות מתוכננות</p>}</div>{!compact&&onEdit&&<button className="text-link" onClick={onEdit}>לעדכון זמינויות והיעדרויות</button>}</section><section className="member-notes member-panel"><header><h3>הערות טראפיק</h3>{compact&&onEdit&&<button className="text-link" onClick={onEdit}>לעדכון</button>}</header>{assignmentNote&&<p className="assignment-absence-note">{assignmentNote}</p>}{(m.notes||!assignmentNote)&&<p>{m.notes||'אין הערות'}</p>}{!compact&&onEdit&&<button className="text-link" onClick={onEdit}>לעדכון הערות</button>}</section><section className="member-workload member-panel"><header><h3>{briefsLabel(jobs.length,'פעיל','פעילים')}</h3><small>על פי תיעדוף</small></header><div className="member-job-list">{jobs.length?jobs.map((b,i)=><button type="button" className={'member-job-line '+memberStatus(b,m.id)} key={b.id} onClick={()=>onOpenBrief?.(b.id)} disabled={!onOpenBrief}><span className="member-job-number">{i+1}</span><span className="member-job-title">{displayBriefNumber(b)} · {b.client} · {b.title}</span><span className="member-job-deadline">{WORK[memberStatus(b,m.id)]} · {deadlineText(b.deadline)}</span></button>):<p>אין בריפים פעילים</p>}</div></section></div>;
}

// The member card the "i" of a staff choice opens (Figma 19): status-coloured header with assignment, availability and
// traffic notes, and the member's briefs by day with the same day tabs and rows as the team status page.
function StaffMemberCard({member:m,data,note,onBack,onSelect,onEdit,onOpenBrief,mine}:{member:Member;data:DemoState;note?:string;onBack:()=>void;onSelect:()=>void;onEdit?:()=>void;onOpenBrief?:(id:number)=>void;mine?:(b:Brief)=>boolean}){
 const [openInfo,setOpenInfo]=useState(true),[day,setDay]=useState(''),[onlyMine,setOnlyMine]=useState(false);
 const allJobs=memberBriefs(data,m.id),jobs=allJobs.filter(b=>!onlyMine||!mine||mine(b));
 const bucket=(b:Brief)=>b.stage==='active'&&pastDeadlineDay(b.deadline)&&memberStatus(b,m.id)!=='done'?'באיחור':memberPlanDay(b,m.id);
 const days=[...(jobs.some(b=>bucket(b)==='באיחור')?['באיחור']:[]),...PLAN_DAYS];
 const current=days.includes(day)?day:(days.find(d=>jobs.some(b=>bucket(b)===d))||days[0]);
 const rows=jobs.filter(b=>bucket(b)===current);
 const state=m.active?'active':absenceClass(m.reason);
 return <div className="staff-member-card" data-state={state}>
  <header className="staff-member-head"><Avatar id={memberUser(m.id) as UserId}/><h3>{m.name} · {personRole(m.role)}</h3><span className={'team-state '+state}>{m.active?'פעיל':absenceLabel(m.reason)}</span><button type="button" className="staff-assign btn dark" onClick={onSelect}>שיבוץ לבריף</button><button type="button" className="staff-member-back" aria-label="חזרה לרשימת אנשי הצוות" title="חזרה לרשימה" onClick={onBack}><AnimatedIcon name="x" size={17} stroke={1.6}/></button></header>
  <section className="staff-member-box"><header><h4>זמינות, היעדרויות והערות טראפיק</h4><button type="button" className="staff-member-fold" aria-expanded={openInfo} aria-label={openInfo?'סגירת הזמינות וההערות':'פתיחת הזמינות וההערות'} onClick={()=>setOpenInfo(o=>!o)}>{openInfo?<ChevronUp size={16} strokeWidth={1.6}/>:<ChevronDown size={16} strokeWidth={1.6}/>}</button></header>
   {openInfo&&<div className="staff-member-info"><div className="staff-member-absences">{!m.active&&!m.absences.some(a=>a.type===m.reason)&&<span className="staff-member-absence"><span className={'absence-tag '+absenceClass(m.reason)}>{absenceLabel(m.reason)}</span>אינו זמין כרגע</span>}{m.absences.map((a,i)=><span className="staff-member-absence" key={i}><span className={'absence-tag '+absenceClass(a.type)}>{absenceLabel(a.type)}</span>{absenceDates(a)}{a.note&&' · '+a.note}</span>)}{m.active&&!m.absences.length&&<span>אין היעדרויות מתוכננות</span>}</div>{note&&<p className="assignment-absence-note">{note}</p>}<p><span className="staff-member-label">הערות טראפיק:</span> {m.notes||'אין הערות'}</p></div>}
  </section>
  <section className="staff-member-box team-member-briefs"><header><h4>{briefsLabel(allJobs.length,'פעיל','פעילים')}</h4>{mine&&<ScopeMenu label="סינון הבריפים לפי טראפיק" mine={onlyMine} onChange={m=>{setOnlyMine(m);setDay('');}}/>}</header>
   <nav className="team-day-tabs" aria-label="משימות לפי יום">{days.map(d=><button type="button" key={d} aria-pressed={d===current} onClick={()=>setDay(d)} aria-label={d+' · '+briefsLabel(jobs.filter(b=>bucket(b)===d).length)}>{d} · {jobs.filter(b=>bucket(b)===d).length}</button>)}</nav>
   <div className="team-brief-rows">{rows.map((b,i)=><button type="button" key={b.id} className={'team-brief-row '+memberStatus(b,m.id)+(bucket(b)==='באיחור'?' late':'')} onClick={()=>onOpenBrief?.(b.id)} disabled={!onOpenBrief}><span className="team-brief-index">{i+1}</span><span className="team-brief-title">{displayBriefNumber(b)} · {b.client} · {b.title}</span><span className="team-brief-end">{WORK[memberStatus(b,m.id)]} · {bucket(b)==='באיחור'?lateText(b.deadline):deadlineText(b.deadline)}<AnimatedIcon name="clock" className="pastel-icon-clock"/></span></button>)}{!rows.length&&<p className="team-briefs-empty">אין בריפים {current==='בהמשך'?'בהמשך':'ל'+current}.</p>}</div>
  </section>
 </div>;
}
function StaffPicker({role,data,onClose,onSelect,allowedMemberIds,deadline}:{role:string;data:DemoState;onClose:()=>void;onSelect:(id:string)=>void;allowedMemberIds?:string[];deadline?:string}){
 const [opened,setOpened]=useState<string|null>(null),[editing,setEditing]=useState<Member|null>(null);const actions=useContext(MemberEditContext);
 const people=data.members.filter(m=>m.role===role&&userActive(memberUser(m.id))&&(!allowedMemberIds||allowedMemberIds.includes(m.id)));
 const noteFor=(m:Member)=>{const absence=m.absences.find(a=>deadline&&a.from<=deadline.slice(0,10)&&a.to>=deadline.slice(0,10));return (!m.active||absence)?`${absence?absence.type+' במועד הדדליין':(m.reason||'לא זמין')+' כרגע'} · אפשר לשבץ לעבודה עתידית לאחר בדיקת זמינות${deadline?' עד '+deadlineText(deadline):''}.`:undefined;};
 const card=people.find(m=>m.id===opened);
 // The "i" opens the member card in place of the list; its X returns to the list.
 return <><ModalBox fixed workflowForm="none" className={card?'staff-card-modal':undefined} title={card?`פרטי ${personRole(role)}`:`בחירת ${personRole(role)}`} onClose={onClose}><div className="modal-scroll staff-picker-list">{card?<StaffMemberCard member={card} data={data} note={noteFor(card)} mine={actions.mine} onBack={()=>setOpened(null)} onSelect={()=>onSelect(card.id)} onEdit={actions.save?()=>setEditing(card):undefined} onOpenBrief={actions.openBrief}/>:people.map((m,i)=><div className="member-card staff-choice-card" key={m.id}><MemberBanner member={m} count={memberBriefs(data,m.id).length} index={i+1} expanded={false} onToggle={()=>setOpened(m.id)} onSelect={()=>onSelect(m.id)}/></div>)}</div></ModalBox>{editing&&<WorkflowEntryContext.Provider value={null}><MemberForm member={editing} onClose={()=>setEditing(null)} onSave={m=>{actions.save?.(m);setEditing(null);}}/></WorkflowEntryContext.Provider>}</>;
}


function TeamList({data,studio,directors,roles:onlyRoles,onEdit,onToggle,onDashboard,onOpenBrief,mine}:{data:DemoState;studio:boolean;directors:boolean;roles?:string[];onEdit:(id:string)=>void;onToggle:(id:string)=>void;onDashboard?:(id:string)=>void;onOpenBrief:(id:number)=>void;mine?:(b:Brief)=>boolean}){
 const roles=onlyRoles||(directors?['מנהל קריאייטיב']:studio?STUDIO_ROLES:['ארט','קופירייטרים']);
 const groups=roles.map(role=>({role,people:data.members.filter(m=>m.role===role&&userActive(memberUser(m.id)))})).filter(g=>g.people.length);
 const all=groups.flatMap(g=>g.people);
 const [selected,setSelected]=useState<string|null>(null),[day,setDay]=useState(''),[onlyMine,setOnlyMine]=useState(!!mine);
 const m=all.find(x=>x.id===selected)||all[0];
 if(!m)return <div className="team-status"><p className="team-status-empty">אין אנשי צוות פעילים להצגה.</p></div>;
 const state=(x:Member)=>x.active?'active':absenceClass(x.reason),stateLabel=(x:Member)=>x.active?'פעיל':absenceLabel(x.reason);
 const allJobs=memberBriefs(data,m.id),jobs=allJobs.filter(b=>!onlyMine||!mine||mine(b));
 const bucket=(b:Brief)=>b.stage==='active'&&pastDeadlineDay(b.deadline)&&memberStatus(b,m.id)!=='done'?'באיחור':memberPlanDay(b,m.id);
 const days=[...(jobs.some(b=>bucket(b)==='באיחור')?['באיחור']:[]),...PLAN_DAYS];
 const current=days.includes(day)?day:(days.find(d=>jobs.some(b=>bucket(b)===d))||days[0]);
 const rows=jobs.filter(b=>bucket(b)===current);
 const heading=(role:string,n:number)=>role==='מנהלת הסטודיו'?role:'צוות '+(role==='קופירייטרים'?'קופירייטרים':personRole(role))+' · '+(n===1?'איש צוות אחד':n+' אנשי צוות');
 return <div className="team-status">
  <aside className="team-status-list" aria-label="רשימת אנשי צוות">{groups.map(g=><section key={g.role}><h3>{heading(g.role,g.people.length)}</h3>{g.people.map(p=><button type="button" key={p.id} className={'team-member-card'+(p.id===m.id?' selected':'')} aria-pressed={p.id===m.id} onClick={()=>{setSelected(p.id);setDay('');}}><Avatar id={memberUser(p.id) as UserId}/><span className="team-member-name"><strong>{p.name}</strong><small>{briefsLabel(memberBriefs(data,p.id).length,'פעיל','פעילים')}</small></span><span className={'team-state '+state(p)}>{stateLabel(p)}</span></button>)}</section>)}</aside>
  <section className="team-member-detail" aria-label={'פרטי '+m.name}>
   <header className="team-member-head"><Avatar id={memberUser(m.id) as UserId}/><div><h2>{m.name} · {personRole(m.role)}</h2><p>{briefsLabel(allJobs.length,'פעיל','פעילים')}</p></div>{onDashboard&&<button type="button" className="text-link team-dashboard-link" onClick={()=>onDashboard(m.id)}>לדשבורד האישי</button>}<button type="button" className={'team-state '+state(m)} title="שינוי זמינות" onClick={()=>onToggle(m.id)}>{stateLabel(m)}</button></header>
   <div className="team-member-boxes">
    <section className="team-box"><header><h3>זמינות והיעדרויות</h3><button type="button" className="team-edit" aria-label="עריכת זמינות והיעדרויות" onClick={()=>onEdit(m.id)}><span className="pastel-icon pastel-icon-pen" aria-hidden="true"/></button></header><div className="team-absences">{!m.active&&!m.absences.some(a=>a.type===m.reason)&&<div className="team-absence"><span className={'absence-tag '+absenceClass(m.reason)}>{absenceLabel(m.reason)}</span><span>אינו זמין כרגע</span></div>}{m.absences.map((a,i)=><div className="team-absence" key={i}><span className={'absence-tag '+absenceClass(a.type)}>{absenceLabel(a.type)}</span><span>{absenceDates(a)}{a.note&&' · '+a.note}</span></div>)}{m.active&&!m.absences.length&&<p>אין היעדרויות מתוכננות</p>}</div></section>
    <section className="team-box"><header><h3>הערות טראפיק</h3><button type="button" className="team-edit" aria-label="עריכת הערות טראפיק" onClick={()=>onEdit(m.id)}><span className="pastel-icon pastel-icon-pen" aria-hidden="true"/></button></header><p>{m.notes||'אין הערות'}</p></section>
   </div>
   <section className="team-box team-member-briefs"><div className="team-briefs-top"><nav className="team-day-tabs" aria-label="משימות לפי יום">{days.map(d=><button type="button" key={d} aria-pressed={d===current} onClick={()=>setDay(d)} aria-label={d+' · '+briefsLabel(jobs.filter(b=>bucket(b)===d).length)}>{d} · {jobs.filter(b=>bucket(b)===d).length}</button>)}</nav>{mine&&<ScopeMenu label="סינון הבריפים לפי טראפיק" mine={onlyMine} onChange={setOnlyMine}/>}</div>
    <div className="team-brief-rows">{rows.map((b,i)=><button type="button" key={b.id} className={'team-brief-row '+memberStatus(b,m.id)+(bucket(b)==='באיחור'?' late':'')} onClick={()=>onOpenBrief(b.id)}><span className="team-brief-index">{i+1}</span><span className="team-brief-title">{displayBriefNumber(b)} · {b.client} · {b.title}</span><span className="team-brief-end">{WORK[memberStatus(b,m.id)]} · {bucket(b)==='באיחור'?lateText(b.deadline):deadlineText(b.deadline)}<AnimatedIcon name="clock" className="pastel-icon-clock"/></span></button>)}{!rows.length&&<p className="team-briefs-empty">אין בריפים {current==='בהמשך'?'בהמשך':'ל'+current}.</p>}</div>
   </section>
  </section>
 </div>;
}

function MemberForm({member,onClose,onSave}:{member:Member;onClose:()=>void;onSave:(m:Member)=>void}){return <AvailabilityFormV2 member={member} onClose={onClose} onSave={onSave}/>;}

function crewTimes(brief:Brief,memberId:string|undefined,role:string,status:WorkStatus){
 const events=brief.messages.filter(m=>m.kind==='member-status'&&m.memberId===memberId&&m.round===brief.round).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
 const start=events.find(m=>m.workStatus==='working')?.time;
 const roundMessages=brief.messages.filter(m=>m.round===brief.round).map(m=>m.time).sort();
 const assignedRaw=brief.messages.filter(m=>m.kind==='brief-assignment'&&m.memberId===memberId).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time)).at(-1)?.time||brief.roundApprovals?.find(r=>r.round===brief.round)?.approvedAt||(memberId?brief.history.findLast(h=>/שיבצה|שובץ|שיבוץ|אישרה את הבריף|העבירה אותו לצוותים|לטיפול/.test(h.text))?.time:undefined)||(memberId?roundMessages[0]:undefined);
 const assigned=assignedRaw&&start&&Date.parse(assignedRaw)>Date.parse(start)?start:assignedRaw;
 const finish=status==='done'?(events.findLast(m=>m.workStatus==='done')?.time||currentMemberSummaries(brief).find(c=>c.role===role&&c.memberId===memberId)?.savedAt):undefined;
 const f=(t?:string)=>{if(!t)return undefined;const d=new Date(t);if(isNaN(d.getTime()))return undefined;const p2=(n:number)=>String(n).padStart(2,'0');return `${p2(d.getDate())}.${p2(d.getMonth()+1)} · ${p2(d.getHours())}:${p2(d.getMinutes())}`;};
 return {assigned:f(assigned),start:f(start),finish:f(finish)};
}
function CrewWorkTimes({brief,memberId,role,status}:{brief:Brief;memberId?:string;role:string;status:WorkStatus}){
 const events=brief.messages.filter(m=>m.kind==='member-status'&&m.memberId===memberId&&m.round===brief.round).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
 const start=events.find(m=>m.workStatus==='working')?.time;
 // Assignment: the member's own assignment notice; otherwise when the traffic approved this round and sent it to the team;
 // otherwise the first activity of the round. Never later than the start of work.
 const roundMessages=brief.messages.filter(m=>m.round===brief.round).map(m=>m.time).sort();
 const assignedRaw=brief.messages.filter(m=>m.kind==='brief-assignment'&&m.memberId===memberId).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time)).at(-1)?.time||brief.roundApprovals?.find(r=>r.round===brief.round)?.approvedAt||(memberId?brief.history.findLast(h=>/שיבצה|שובץ|שיבוץ|אישרה את הבריף|העבירה אותו לצוותים|לטיפול/.test(h.text))?.time:undefined)||(memberId?roundMessages[0]:undefined);
 const assigned=assignedRaw&&start&&Date.parse(assignedRaw)>Date.parse(start)?start:assignedRaw;
 const finish=status==='done'?(events.findLast(m=>m.workStatus==='done')?.time||currentMemberSummaries(brief).find(c=>c.role===role&&c.memberId===memberId)?.savedAt):undefined;
 const format=(value:string)=>{const d=new Date(value);return d.getDate()+'.'+(d.getMonth()+1)+' · '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});};
 // A stage that has not happened yet is not shown; its column stays in place.
 const slot=(label:string,value:string|undefined,cls:string)=><span className={'crew-time '+cls}>{value&&<>{label} <time dateTime={value} dir="ltr">{format(value)}</time></>}</span>;
 // Each stage keeps its own record: assignment on the right, start in the middle, finish on the left.
 return <div className="crew-work-times">{slot('שיבוץ:',assigned,'is-assigned')}{slot('התחלה:',start,'is-start')}{slot('סיום:',finish,'is-finish')}</div>;
}
// Status menu on the worker's own row: change state without opening the row. The current state comes first.
const ROW_STATUS_ITEMS:Record<WorkStatus,[string,WorkStatus|'finish'|null,string][]>={
 waiting:[['בהמתנה',null,'waiting'],['התחלתי','working','working']],
 working:[['בעבודה',null,'working'],['סיימתי','finish','done'],['הפסקתי','waiting','waiting']],
 done:[['סיימתי',null,'done'],['המשכתי','working','working'],['הפסקתי','waiting','waiting']]};
function RowStatusMenu({status,onChange,onFinish}:{status:WorkStatus;onChange:(s:WorkStatus)=>void;onFinish:()=>void}){
 const [open,setOpen]=useState(false),[pos,setPos]=useState<CSSProperties|null>(null);const ref=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{if(!open){setPos(null);return;}const r=ref.current?.getBoundingClientRect();if(r)setPos({position:'fixed',top:r.bottom+8,left:Math.max(8,r.left-14)});},[open]);
 useEffect(()=>{if(!open)return;const close=()=>setOpen(false);window.addEventListener('scroll',close,true);window.addEventListener('resize',close);const down=(e:globalThis.MouseEvent)=>{const t=e.target as Element;if(!ref.current?.contains(t)&&!t.closest?.('.row-status-list'))setOpen(false);};const key=(e:globalThis.KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};document.addEventListener('mousedown',down);document.addEventListener('keydown',key);return()=>{window.removeEventListener('scroll',close,true);window.removeEventListener('resize',close);document.removeEventListener('mousedown',down);document.removeEventListener('keydown',key);};},[open]);
 const items=ROW_STATUS_ITEMS[status]||ROW_STATUS_ITEMS.waiting;
 return <div className="row-status-menu" ref={ref} onClick={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
  <button type="button" className="row-status-trigger" aria-haspopup="menu" aria-expanded={open} aria-label={'שינוי מצב העבודה · '+items[0][0]} onClick={()=>setOpen(o=>!o)}><span>{items[0][0]}</span><ChevronDown size={18} strokeWidth={2.2} aria-hidden="true"/></button>
  {open&&pos&&createPortal(<div className="row-status-list" role="menu" style={pos} onPointerDown={e=>e.stopPropagation()} onMouseDown={e=>e.stopPropagation()}>{items.map(([label,to,tone])=><button type="button" role="menuitem" key={label} className={'row-status-item tone-'+tone+(to?'':' is-current')} aria-current={to?undefined:'true'} onClick={()=>{setOpen(false);if(to==='finish')onFinish();else if(to)onChange(to);}}>{label}</button>)}</div>,document.querySelector('.app-shell')||document.body)}
 </div>;
}
// The worker's own status bar: the fill shows how far the task is; the other labels are the moves.
// 'סיימתי' opens the execution summary; the task becomes done only when the summary is sent.
function StatusSwitch({status,onChange,onFinish}:{status:WorkStatus;onChange:(s:WorkStatus)=>void;onFinish:()=>void}){
 const cells:[string,(()=>void)|null][]=status==='waiting'?[['בהמתנה',null],['התחלתי',()=>onChange('working')],['',null]]:status==='working'?[['הפסקתי',()=>onChange('waiting')],['בעבודה',null],['סיימתי',onFinish]]:[['הפסקתי',()=>onChange('waiting')],['המשכתי',()=>onChange('working')],['הסתיים',null]];
 return <div className="crew-bar status-switch" role="group" aria-label={'מצב: '+WORK[status]}><span className="crew-bar-fill"/>{cells.map(([t,f],i)=>t?<button type="button" key={i} className={'status-switch-cell'+(f?'':' is-current')} disabled={!f} aria-pressed={!f} onClick={f||undefined}>{t}</button>:<span key={i} className="status-switch-cell"/>)}</div>;
}
function MemberWorkActions({brief,role,onChange,onSummary,onViewSummary,onAcknowledge}:{brief:Brief;role:string;onChange:(status:WorkStatus)=>void;onSummary:()=>void;onViewSummary:()=>void;onAcknowledge?:()=>void}){
 const status=roleStatus(brief,role),summary=memberSummaryAction(brief,role);
 if(pendingBriefAssignment(brief,brief.assignees[role]))return <div className="member-work-actions"><button type="button" className="text-link assignment-ack" onClick={onAcknowledge}>אישור קבלת הבריף</button></div>;
 return <div className="member-work-actions">{status==='waiting'?<button type="button" className="text-link" onClick={()=>onChange('working')}>לתחילת עבודה</button>:status==='working'?<><button type="button" className="text-link" onClick={()=>onChange('done')}>סיום עבודה</button><button type="button" className="text-link" onClick={()=>onChange('waiting')}>עצירת עבודה</button></>:<><button type="button" className="text-link summary-view-link" onClick={summary.mode==='view'?onViewSummary:onSummary}><BriefStatusIcon asset={summary.mode==='view'?'summary-view':'summary'}/>{summary.label}</button><button type="button" className="text-link" onClick={()=>onChange('working')}>חזרה לעבודה</button><button type="button" className="text-link" onClick={()=>onChange('waiting')}>עצירת עבודה</button></>}</div>;
}
function CrewStatus({brief:b,members,user,readOnly=false,reassignRoles,onWorkChange,onAcknowledge,onReassign,onSummary,onViewSummary,onRemind}:{brief:Brief;readOnly?:boolean;onRemind?:(kind:TrafficReminderKind,memberId:string)=>void;onViewSummary:(role:string)=>void;members:Member[];user:UserId;reassignRoles?:string[];onSummary:(role:string)=>void;onWorkChange:(status:WorkStatus)=>void;onAcknowledge:()=>void;onReassign:(role:string)=>void}){
 return <section className="crew-status" aria-label="מצב העבודה של אנשי הצוות"><h3>מצב העבודה של הצוות</h3><div className="crew-rows" style={{'--crew-columns':Math.min(2,b.roles.length)||1} as CSSProperties}>{b.roles.map(role=>{
  const id=b.assignees[role],person=members.find(m=>m.id===id),status=roleStatus(b,role),canChange=!readOnly&&userRole(user)!=='studioManager'&&userMember(user)===id&&b.stage==='active'&&!b.frozen;
  const canReassign=!readOnly&&(isTraffic(user)||userRole(user)==='studioManager')&&(!reassignRoles||reassignRoles.includes(role))&&b.stage==='active'&&!b.splitIds?.length;
  // The member's own summary counts once sent, also while it waits for approval.
  const own=canChange?memberSummaryFor(b,role):undefined;
  const hasSummary=status==='done'&&(canChange?!!own&&!own.needsReview&&own.approval?.status!=='changes':currentMemberSummaries(b).some(c=>c.role===role));
  const label=b.frozen?'מוקפא':id?WORK[status]:'טרם שובץ';
  return <div className={"crew-row crew-surface-"+(b.frozen?"waiting":status)} key={role} data-status={b.frozen?'frozen':id?status:'empty'}>
   <div className="crew-head"><div className="crew-person">{id&&<Avatar id={memberUser(id) as UserId}/>}<strong>{person?.name||'טרם שובץ'}</strong><span className="crew-dot">·</span><span className="crew-role">{personRole(role)}</span>{b.approvedUpdate&&id&&<small className="read-receipt">{b.updateSeen?.includes(id)?'קרא את העדכון':'טרם אישר קריאה'}</small>}</div>
    <div className="crew-tools">{canChange&&status==='done'&&(hasSummary?<button type="button" className="crew-icon-button" aria-label={'צפייה בסיכום ביצוע · '+(person?.name||role)} title="סיכום ביצוע" onClick={()=>onViewSummary(role)}><BriefStatusIcon asset="summary-view"/></button>:<button type="button" className="crew-icon-button" aria-label={'כתיבת סיכום ביצוע · '+(person?.name||role)} title={summaryNeedsConfirmation(b,role)?gv('תציץ ותאשר','תציצי ותאשרי'):gv('בוא נסכם!','בואי נסכם!')} onClick={()=>onSummary(role)}><span className="summary-missing-icon" aria-hidden="true"/></button>)}{!canChange&&status==='done'&&!hasSummary&&<span className="crew-icon-button is-info" role="img" aria-label={(summaryNeedsConfirmation(b,role)?'נדרש אישור או עדכון הסיכום':'טרם הוגש סיכום')+' · '+(person?.name||role)} title={summaryNeedsConfirmation(b,role)?gv('תציץ ותאשר','תציצי ותאשרי'):gv('בוא נסכם!','בואי נסכם!')}><span className="summary-missing-icon" aria-hidden="true"/></span>}{!canChange&&hasSummary&&<button type="button" className="crew-icon-button" aria-label={'צפייה בסיכום ביצוע · '+(person?.name||role)} title="סיכום ביצוע" onClick={()=>onViewSummary(role)}><BriefStatusIcon asset="summary-view"/></button>}{canReassign&&<button type="button" className="crew-icon-button" aria-label={(id?'שינוי שיבוץ ':'שיבוץ ')+personRole(role)} title={id?'שנעשה חילוף?':'לשבץ '+personRole(role)} onClick={()=>onReassign(role)}><span className={'pastel-icon '+(id?'pastel-icon-swap':'pastel-icon-missing')} aria-hidden="true"/></button>}{!id&&!canReassign&&<span className="crew-icon-button is-info" title="חסר שיבוץ"><span className="pastel-icon pastel-icon-missing" aria-hidden="true"/></span>}{onRemind&&id&&(()=>{const kind=reminderKindFor(b,id,status,hasSummary);return kind?<button type="button" className="crew-icon-button" aria-label={'שליחת תזכורת · '+(person?.name||'')} title={remindTip(kind,person?.name||'')} onClick={()=>onRemind(kind,id)}><span className="pastel-icon pastel-icon-bell" aria-hidden="true"/></button>:null;})()}</div></div>
   {canChange&&id&&!pendingBriefAssignment(b,id)?<StatusSwitch status={status} onChange={onWorkChange} onFinish={()=>onSummary(role)}/>:<div className="crew-bar" aria-label={'מצב: '+label}><span className="crew-bar-fill"/><span className="crew-bar-label">{label}</span></div>}
   <CrewWorkTimes brief={b} memberId={id} role={role} status={status}/>
   {canChange&&id&&pendingBriefAssignment(b,id)&&<div className="crew-actions"><MemberWorkActions brief={b} role={role} onChange={onWorkChange} onSummary={()=>onSummary(role)} onViewSummary={()=>onViewSummary(role)} onAcknowledge={onAcknowledge}/></div>}
  </div>;
 })}</div><ApproverCards brief={b} members={members} canReassign={!readOnly&&isTraffic(user)&&b.stage==='active'} onReassign={role=>onReassign('approval:'+role)} onRemind={onRemind}/></section>;
}

function RevisionNotice({brief:b,user}:{brief:Brief;user:UserId}){
 if(user==='art'||user==='copy'||!b.revision)return null;
 return <section className="revision-info"><strong>{b.revision.status==='returned'?'העדכון הוחזר להשלמות':b.revision.status==='draft'?'קיימת טיוטת עדכון':'עדכון ממתין לאישור הטראפיק'}</strong><p>בעמוד זה מוצגת הגרסה המאושרת. השינויים יועברו לצוותים רק לאחר אישור.</p>{b.revision.feedback&&<p className="feedback">{b.revision.feedback}</p>}</section>;
}
function RevisionReview({brief:b,data,onClose,onAction}:{brief:Brief;data:DemoState;onClose:()=>void;onAction:(action:'approve'|'return'|'freeze',assign:Record<string,string>,note:string)=>void}){
 const [assign,setAssign]=useState<Record<string,string>>({...b.assignees,...Object.fromEntries(Object.entries(b.approverAssignments||{}).map(([r,id])=>['approval:'+r,id])),...Object.fromEntries(Object.entries(b.informedAssignments||{}).map(([r,id])=>['informed:'+r,id])),...(b.approvers?.includes('טראפיק')?{'approval:טראפיק':briefTraffic(b)}:{})}),[picker,setPicker]=useState<string|null>(null),[mode,setMode]=useState<'review'|'return'|'freeze'>('review'),[note,setNote]=useState('');
 if(!b.revision)return null;const proposed=revisionDraft(b),old=briefContent(b),fresh=briefContent(proposed);
 const changed=(Object.keys(CONTENT_LABELS) as (keyof typeof old)[]).filter(k=>JSON.stringify(old[k])!==JSON.stringify(fresh[k]));
 const display=(key:keyof typeof old,value:typeof old[keyof typeof old])=>key==='customValues'?customFieldText(value as Record<string,string>):key==='deadline'?deadlineText(String(value)):key==='department'?DEPTS[value as Department]:key==='roles'||key==='approvers'||key==='informed'?(value as string[]).filter(r=>r!=='תקציבאי/ת').map(personRole).join(' · '):Array.isArray(value)?value.join(' · '):typeof value==='object'?Object.entries(value).map(([r,v])=>personRole(r)+': '+v).join('\n'):String(value||'לא הוזן');
 const tabs=assignTabsFor(proposed);
 const current=(t:AssignTab)=>t.approval?assign['approval:'+t.role]:t.informed?assign['informed:'+t.role]:assign[t.role];
 const missing=tabs.some(t=>!current(t));
 const pending=b.revision.status==='pending';
 const actions=mode==='review'?<><button className="btn green" disabled={!pending} onClick={()=>onAction('approve',assign,'')}>{b.frozen?'אישור וביטול ההקפאה':'אישור העדכון'}</button><button className="btn" disabled={!pending} onClick={()=>setMode('return')}>החזרה להשלמות</button>{!b.frozen&&<button className="btn" onClick={()=>setMode('freeze')}>הקפאת הבריף</button>}{missing&&<small className="missing-assignment-note"><span className="pastel-icon pastel-icon-missing" aria-hidden="true"/>חסר שיבוץ</small>}</>
  :<><button className="btn green" disabled={!note.trim()} onClick={()=>onAction(mode,assign,note)}>{mode==='freeze'?'הקפאת הבריף':'שליחה להתקציבאי/ת'}</button><button className="btn" onClick={()=>setMode('review')}>חזרה לבדיקת העדכון</button></>;
 return <><ModalBox fixed workflowForm="none" className={"pastel-review-modal"+(mode!=='review'?' is-compact':'')} title={mode==='return'?'החזרת העדכון להשלמות':mode==='freeze'?'הקפאת הבריף':'בדיקת עדכון לבריף'} subtitle={b.client+' · '+b.title} leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} actions={actions} onClose={onClose}>
  <div className="modal-scroll" key={mode}>
   <CompletionRequestNotice brief={b}/>
   {b.frozen&&<div className="task-notice is-frozen"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/>הבריף מוקפא. אישור העדכון יאפשר לצוותים לחזור לעבודה.</div>}
   {mode==='review'?<>
    <PastelSection icon="background" title="מה השתנה בעדכון" open>
     <div className="revision-changes">{changed.map(k=><div className="revision-change" key={k}><strong>{CONTENT_LABELS[k]}</strong><div className="revision-pair"><div className="revision-new"><small>העדכון המבוקש</small><p>{display(k,fresh[k])}</p></div><div className="revision-old"><small>הגרסה המאושרת</small><p>{display(k,old[k])}</p></div></div></div>)}
      {!changed.length&&<p className="pastel-hint">לא נמצאו שינויים בפרטי הבריף.</p>}{changed.length>0&&<small className="pastel-hint">שאר פרטי הבריף לא השתנו.</small>}</div>
     {b.revision.feedback&&<p className="pastel-hint">הערות להשלמה: {b.revision.feedback}</p>}
    </PastelSection>
    <PastelSection icon="brief-details" title="פרטי הבריף"><div className="brief-facts"><dl><div><dt>{genderRole(USERS[briefAccount(b)]?.full||'','תקציבאי/ת')}:</dt><dd>{USERS[briefAccount(b)]?.full||'—'}</dd></div><div><dt>לקוח:</dt><dd>{b.client}</dd></div><div><dt>נושא:</dt><dd>{proposed.title}</dd></div></dl><dl><div><dt>מספר הבריף:</dt><dd>{displayBriefNumber(b)}</dd></div><div><dt>סוג ופעולות:</dt><dd>{(rowMeta(proposed).dept+' · '+rowMeta(proposed).action).replace(/AI/g,'AI\u200F')}</dd></div><div><dt>סבב מספר:</dt><dd>{String(b.round).padStart(2,'0')}</dd></div></dl><DeadlineCard value={proposed.deadline}/></div></PastelSection>
    <PastelSection className="assign-section" icon="team" title="שיבוץ אנשי צוות" open><AssignTabs brief={proposed} data={data} tabs={tabs} current={current} onPick={t=>setPicker(t.key)}/></PastelSection>
    <PastelSection icon="links" title="קישורים וחומרים"><MaterialsList text={proposed.materials}/></PastelSection>
   </>:<>
    <PastelSection icon="brief-details" title="הבריף" fixed><p>{displayBriefNumber(b)} · {b.client} · {b.title}</p></PastelSection>
    <PastelSection icon="background" title={mode==='freeze'?'סיבת ההקפאה והנחיות לצוות':'מה צריך להשלים? · ההערות יישלחו ל'+(USERS[briefAccount(b)]?.full||'התקציבאי/ת')} fixed><Textarea value={note} onChange={e=>setNote(e.target.value)} rows={5}/><small className="pastel-hint">{mode==='freeze'?'העבודה תיעצר אצל הצוותים. העדכון יישאר ממתין לאישור, והבריף יישאר ברשימות.':'העדכון יחזור להתקציבאי/ת. הגרסה המאושרת ומצב ההקפאה לא ישתנו.'}</small></PastelSection>
   </>}
  </div>
 </ModalBox>
 {picker&&<AssignPicker tab={tabs.find(t=>t.key===picker)!} data={data} brief={proposed} onClose={()=>setPicker(null)} onPick={(t,id)=>{setPicker(null);setAssign(x=>({...x,[t.approval?'approval:'+t.role:t.informed?'informed:'+t.role:t.role]:id}));}}/>}
 </>;
}
function RoundHistoryTabs({brief:b}:{brief:Brief}){
 const rounds=roundCompletions(b);const [tab,setTab]=useState(rounds.length?rounds[rounds.length-1].round:0);
 if(!rounds.length)return <p>{b.previousSummary||(b.round>1?'אין סיכום לסבב הקודם.':'זה הסבב הראשון של הבריף.')}</p>;
 const c=rounds.find(r=>r.round===tab)||rounds[rounds.length-1];
 return <><div className="assign-tabs round-tabs" role="tablist" data-variant="line">{rounds.map(r=><button key={r.round} type="button" role="tab" aria-selected={r.round===c.round} onClick={()=>setTab(r.round)}>סבב {r.round}</button>)}</div>
  <div className="round-summary"><p>{c.team?c.team+'\n':''}{c.performed||'לא תועד סיכום'}{c.notes?'\nהערות: '+c.notes:''}</p></div></>;
}

function AvailabilityEvents({member:m}:{member:Member}){
 if(!m.absences.length)return null;
 const format=(v:string)=>v?new Date(v+'T12:00:00').toLocaleDateString('he-IL',{day:'numeric',month:'numeric',year:'numeric'}):'לא נקבע';
 return <section className="availability-events" aria-label={'היעדרויות מתוכננות של '+m.name}><strong>היעדרויות מתוכננות</strong>{m.absences.map((a,i)=><div className="availability-event" key={i}><Pill className={a.type==='מחלה'?'orange':'blue'}>{absenceLabel(a.type)}</Pill><span>{absenceDates(a)}{a.note?' · '+a.note:''}</span></div>)}</section>;
}

// Execution summary (Figma: summary as a chat message). The view is shared by the account, traffic, the approver and the member.
function summaryFileName(link:string){const clean=link.split(/[?#]/)[0].replace(/\/+$/,'');try{return decodeURIComponent(clean.split('/').pop()||link);}catch{return clean.split('/').pop()||link;}}
// A greeting on its own first line reads as the note's heading (Figma: 'היי רעות').
function NoteText({text,className=''}:{text:string;className?:string}){const [first,...rest]=text.split('\n');return <p className={'note-text '+className}>{rest.length?<><span className="note-first">{first}</span>{'\n'+rest.join('\n')}</>:text}</p>;}
function summaryStamp(v?:string){if(!v)return '';const d=new Date(v);return d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})+' · '+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});}
function SummaryApprovalLine({summary:c,members}:{summary:MemberCompletion;members:Member[]}){
 const a=c.approval;if(!a)return null;const name=members.find(m=>m.id===a.reviewer)?.name||USERS[a.reviewer as UserId]?.full||'';const role=a.role.replace(/^(מנהל|מנהלת)\s+ה?/,'$1 ');
 return <div className={'summary-approval-line is-'+a.status}>{a.status==='approved'?<img className="summary-approval-check" src="/summary-icons/checkbox.svg" alt=""/>:<AnimatedIcon name="hourglass" className="pastel-icon-hourglass"/>}<span>{a.status==='approved'?'מאושר '+role:a.status==='changes'?'הוחזר לתיקונים · '+role:'ממתין לאישור '+role}  ·  {name}{a.decidedAt||a.status==='pending'?'  ·  '+summaryStamp(a.decidedAt||a.sentAt).replace(' · ',' ·  '):''}</span></div>;
}
function SummaryBoxes({brief:b,summary:c,members,hideApproval=false}:{brief:Brief;summary:MemberCompletion;members:Member[];hideApproval?:boolean}){
 const account=USERS[briefAccount(b)]?.full.split(' ')[0]||'';
 const label=(icon:string,text:string)=><h4><img src={'/summary-icons/label-'+icon+'.svg'} alt=""/>{text}</h4>;
 return <div className="summary-boxes">
  <section className="summary-view-box">{label('performed','מה עשיתי?')}<p>{c.performed}</p></section>
  <section className="summary-view-box">{label('sent','מה שלחתי?')}<p className="summary-sent-line">{c.sentAt||!c.approval?'נשלח ל'+account+', תקציבאי/ת  ·  '+summaryStamp(c.sentAt||c.savedAt).replace(' · ',' ·  '):c.approval?.status==='pending'?'יישלח ל'+account+', תקציבאי/ת לאחר האישור':'טרם נשלח'}</p>{c.sent&&<p>{c.sent}</p>}</section>
  <section className="summary-view-box">{label('files','חומרים מצורפים ולינקים')}{c.links?<ul className="summary-files">{c.links.split('\n').filter(Boolean).map((link,i)=>{const text=summaryFileLabel(link),isLink=text!==summaryFileName(link),href=/^(https?:)?\/\//.test(link)||link.startsWith('/')?link:undefined;return <li key={i} title={link}><SummaryFileIcon link={link}/>{href?<a className={'summary-file-name'+(isLink?' is-link':'')} href={href} target="_blank" rel="noreferrer">{text}</a>:<span className="summary-file-name">{text}</span>}</li>;})}</ul>:<p className="summary-empty">לא צורפו חומרים</p>}</section>
 </div>;
}
function MemberCompletionView({brief:b,role,members=[],viewer,viewerId,onEdit,onClose,onDecide}:{brief:Brief;role:string;members?:Member[];viewer?:UserId;viewerId?:string;onEdit:()=>void;onClose:()=>void;onDecide?:(decision:'approved'|'changes',note:string)=>void}){
 const c=memberSummaryFor(b,role);const [notes,setNotes]=useState<string|null>(null);
 const canEdit=!!viewerId&&c?.memberId===viewerId&&b.stage==='active'&&!b.frozen&&!b.splitIds?.length&&(!!c?.needsReview||c?.approval?.status==='changes');
 const deciding=!!c&&!!onDecide&&c.approval?.status==='pending'&&!!viewer&&approverUser(c.approval.role,c.approval.reviewer)===viewer;
 const memberName=c?.name||members.find(m=>m.id===b.assignees[role])?.name||'';
 return <ModalBox workflowForm="none" className="task-card-modal summary-view-modal" leading={c?<span className="summary-view-avatar"><Avatar id={memberUser(c.memberId) as UserId}/></span>:<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} title={'סיכום ביצוע · '+memberName+' · '+personRole(role).replace(/^(מנהל|מנהלת)\s+ה?/,'מ. ')} subtitle={[displayBriefNumber(b),b.client,b.title,'סבב '+b.round].join('  ·  ')} onClose={onClose}>
  <div className="modal-scroll">{c?<>
   {deciding&&c.note&&<section className="summary-view-note"><small>{c.name.split(' ')[0]} {pastVerb(c.name,'כתב','כתבה')}:</small><p>{c.note}</p></section>}
   <SummaryBoxes brief={b} summary={c} members={members}/>
   <SummaryApprovalLine summary={c} members={members}/>
   {c.approval?.status==='changes'&&c.approval.note&&<section className="summary-view-note is-changes"><small>הערות לתיקון</small><p>{c.approval.note}</p></section>}
   {deciding&&notes!==null&&<label className="pastel-field"><span className="pastel-field-label">הערות לתיקון אל {c.name.split(' ')[0]}</span><Textarea autoFocus rows={3} placeholder="מה צריך לתקן או להשלים…" value={notes} onChange={e=>setNotes(e.target.value)}/></label>}
  </>:<p>טרם הוגש סיכום ביצוע לסבב הנוכחי.</p>}</div>
  {(deciding||canEdit)&&<div className="task-footer"><div className="task-footer-actions">
   {deciding&&(notes===null?<><button type="button" className="btn green" onClick={()=>onDecide!('approved','')}>אישור הסיכום</button><button type="button" className="btn" onClick={()=>setNotes('')}>החזרה עם הערות</button></>:<><button type="button" className="btn green" disabled={!notes.trim()} onClick={()=>onDecide!('changes',notes)}>שליחת ההערות</button><button type="button" className="btn" onClick={()=>setNotes(null)}>ביטול</button></>)}
   {canEdit&&<button type="button" className="btn green" onClick={onEdit}>עדכון ושליחה מחדש</button>}
  </div></div>}
 </ModalBox>;
}
// Composer over the brief chat. Account management is fixed for attention, traffic is fixed for information and more
// chat participants can be added; when the brief has an approver the summary goes to the approver first.
// Figma 3343:14272 (composer) · 3342:12421 (approval variant). Mint card over the chat; recipients under the boxes.
// File-type icons from the Figma icon bank (public/file-icons); links without a file get the link icon.
const FILE_ICON_TYPES:Record<string,string>={jpg:'jpg',jpeg:'jpg',rar:'rar',ppt:'ppt',pptx:'ppt',key:'ppt',gif:'gif',png:'png',webp:'png',mov:'mov',mp3:'mp3',pdf:'pdf',svg:'svg',css:'css',doc:'doc',docx:'doc',avi:'avi',wav:'wav',zip:'zip',ai:'ai',txt:'txt',md:'txt',mp4:'mp4',xls:'xls',xlsx:'xls',psd:'psd',csv:'csv'};
function SummaryFileIcon({link}:{link:string}){const ext=(summaryFileName(link).match(/\.([a-z0-9]{2,4})$/i)?.[1]||'').toLowerCase();const type=FILE_ICON_TYPES[ext];return type?<img className="summary-file-icon" src={'/file-icons/'+type+'.svg'} alt={type.toUpperCase()}/>:ext?<img className="summary-file-icon" src="/file-icons/doc.svg" alt=""/>:<img className="summary-file-icon is-link" src="/summary-icons/file-link.svg" alt=""/>;}
function summaryFileLabel(link:string){const name=summaryFileName(link);return /figma\.com/.test(link)&&!/\.[a-z0-9]{2,4}$/i.test(name)?'קישור לקובץ פיגמה':!/\.[a-z0-9]{2,4}$/i.test(name)&&/^https?:/.test(link)?'קישור':name;}
type SummaryFields={note:string;performed:string;sent:string;links:string;info:UserId[]};
function SummaryComposer({brief:b,data,memberId,role,onCancel,onSend,initial,review=false,tools}:{brief:Brief;data:DemoState;memberId:string;role:string;onCancel:()=>void;onSend:(fields:SummaryFields)=>void;initial?:SummaryFields;review?:boolean;tools?:ReactNode}){
 const existing=initial?{...initial,round:b.round,role,memberId}:(b.memberSummaries||[]).find(c=>c.round===b.round&&c.role===role&&c.memberId===memberId);
 const author=memberUser(memberId),account=briefAccount(b),traffic=briefTraffic(b),approver=summaryApprover(data,b,memberId);
 const others=[...new Map(chatMembers(data,b).map(m=>[memberUser(m.id),{id:memberUser(m.id),name:m.name,role:m.role}])).values()].filter(p=>p.id!==author&&p.id!==account&&p.id!==traffic&&p.id!==approver?.user);
 const [note,setNote]=useState(existing?.note||''),[performed,setPerformed]=useState(existing?.performed||''),[sent,setSent]=useState(existing?.sent&&!existing.sent.startsWith('נשלח ל')?existing.sent:'');
 const [links,setLinks]=useState<string[]>(existing?.links?existing.links.split('\n').filter(Boolean):[]),[draft,setDraft]=useState(''),[adding,setAdding]=useState(false);
 const [info,setInfo]=useState<Set<UserId>>(()=>new Set((existing?.info||[]).filter(id=>others.some(o=>o.id===id)))),[menu,setMenu]=useState(false),[sending,setSending]=useState(false);
 const addLink=()=>{const v=draft.trim();if(!v)return;setLinks(l=>[...l,v]);setDraft('');setAdding(false);};
 const formRef=useRef<HTMLFormElement>(null);
 // The card can be moved by its title and resized from its lower corners, within the dashboard frame.
 const [box,setBox]=useState<{x:number;y:number;w:number;h:number}|null>(null);
 const dragCard=(e:React.PointerEvent<HTMLFormElement>)=>{
  const el=e.currentTarget,target=e.target as HTMLElement,corner=target.closest<HTMLElement>('[data-cresize]')?.dataset.cresize;
  if(!corner&&!target.closest('.summary-composer-title'))return;
  const wrap=el.offsetParent as HTMLElement|null,frame=wrap?.offsetParent as HTMLElement|null;if(!wrap)return;e.preventDefault();e.stopPropagation();
  const wr=wrap.getBoundingClientRect(),fr={left:0,top:0,right:window.innerWidth,bottom:window.innerHeight},r=el.getBoundingClientRect();void frame;
  const start={x:r.left-wr.left,y:r.top-wr.top,w:r.width,h:r.height},sx=e.clientX,sy=e.clientY;
  const minX=fr.left-wr.left+8,maxX=fr.right-wr.left-8,minY=fr.top-wr.top+8,maxY=fr.bottom-wr.top-8;
  const clamp=(v:number,a:number,b:number)=>Math.min(Math.max(v,a),Math.max(a,b));
  const move=(ev:PointerEvent)=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;
   if(!corner)setBox({...start,x:clamp(start.x+dx,minX,maxX-start.w),y:clamp(start.y+dy,minY,maxY-80)});
   else{const h=clamp(start.h+dy,360,maxY-start.y);if(corner==='left'){const w=clamp(start.w-dx,520,start.x+start.w-minX);setBox({...start,x:start.x+start.w-w,w,h});}else{const w=clamp(start.w+dx,520,maxX-start.x);setBox({...start,w,h});}}};
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);document.body.style.userSelect='';};
  document.body.style.userSelect='none';window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
 };
 // Send: the card shrinks into the place of the new chat message (bottom of the chat) and turns into it.
 const submit=(e:FormEvent)=>{e.preventDefault();if(review){const all=draft.trim()?[...links,draft.trim()]:links;onSend({note,performed,sent,links:all.join('\n'),info:[...info]});return;}if(!performed.trim()||sending)return;const all=draft.trim()?[...links,draft.trim()]:links;setSending(true);
  const done=()=>onSend({note,performed,sent,links:all.join('\n'),info:[traffic,...info]});
  const el=formRef.current,scroll=el?.closest('.chat-popup-wrap')?.querySelector<HTMLElement>('.chat-scroll');
  if(!el||!scroll||!el.animate||false){done();return;}
  const from=el.getBoundingClientRect(),area=scroll.getBoundingClientRect();
  const to={left:area.left+4,top:area.bottom-96,width:area.width-24,height:84};
  const sx=to.width/from.width,sy=to.height/from.height,dx=to.left-from.left,dy=to.top-from.top;
  el.style.transformOrigin='0 0';
  for(const child of Array.from(el.children))(child as HTMLElement).animate([{opacity:1},{opacity:0,offset:.35},{opacity:0}],{duration:560,fill:'forwards',easing:'ease-out'});
  el.animate([{transform:'none',borderRadius:'22px',boxShadow:'0 8px 12px rgba(41,51,69,.12)',background:'#DFF2E5'},{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,borderRadius:'12px',boxShadow:'0 0 0 rgba(41,51,69,0)',background:'#DFF2E5'}],{duration:560,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).finished.then(done,done);};
 const full=(id:UserId)=>USERS[id]?.full||data.members.find(m=>memberUser(m.id)===id)?.name||'';
 const chosen=others.filter(o=>info.has(o.id));
 const chevron=<img className="summary-chevron" src="/summary-icons/chevron.svg" alt=""/>;
 const field=(label:string,value:string,extra?:{chevron?:boolean})=><div className="summary-recipient" key={label+value}><small>{label}</small><span>{value}{extra?.chevron&&chevron}</span></div>;
 const infoMenu=<div className="summary-recipient is-info"><small>לידיעה</small><button type="button" aria-expanded={menu} aria-haspopup="true" onClick={()=>setMenu(v=>!v)}><span className="summary-recipient-value">{chosen.length?chosen[0].name+'  ·  '+personRole(chosen[0].role)+(chosen.length>1?' +'+(chosen.length-1):''):'הוספה מהצ׳אט'}</span>{chevron}</button>
  {menu&&<div className="summary-info-menu" role="menu">{others.map(o=><label key={o.id}><Checkbox checked={info.has(o.id)} onCheckedChange={v=>setInfo(s=>{const n=new Set(s);if(v===true)n.add(o.id);else n.delete(o.id);return n;})}/><span>{o.name}  ·  {personRole(o.role)}</span></label>)}{!others.length&&<small className="summary-info-empty">אין משתתפים נוספים בצ׳אט</small>}</div>}
 </div>;
 return <form ref={formRef} onPointerDown={dragCard} style={box?{'--cmp-x':box.x+'px','--cmp-y':box.y+'px','--cmp-w':box.w+'px','--cmp-h':box.h+'px'} as CSSProperties:undefined} className={'summary-composer'+(review?' is-review':'')+(sending?' is-sending':'')+(box?' is-placed':'')} role="dialog" aria-label="סיכום ביצוע בריף" onSubmit={submit} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onCancel();}}}>
  <button type="button" className="summary-composer-close" aria-label="סגירת סיכום הביצוע" onClick={onCancel}><AnimatedIcon name="x" size={20} stroke={1.45}/></button>{tools}
  <span className="summary-composer-resize is-left" data-cresize="left" aria-hidden="true"/><span className="summary-composer-resize is-right" data-cresize="right" aria-hidden="true"/>
  <h3 className="summary-composer-title">סיכום ביצוע בריף</h3>{review&&<p className="summary-composer-subtitle">{addressesAsFemale(USERS[memberUser(memberId)]?.full||'',memberUser(memberId))?'את יכולה':'אתה יכול'} לערוך כאן את הפרטים, אם {addressesAsFemale(USERS[memberUser(memberId)]?.full||'',memberUser(memberId))?'תרצי':'תרצה'}</p>}
  <div className="summary-composer-body">
   <label className="summary-box is-note"><Textarea aria-label="הודעה אישית" rows={3} placeholder={review?"היי, כמה מילים אישיות…":"הודעה אישית שתופיע בהודעה (לא בטופס הסיכום)…"} value={note} onChange={e=>setNote(e.target.value)}/></label>
   <label className="summary-box"><span>מה עשיתי?{!review&&<em className="bw-req" aria-hidden="true">*</em>}</span><Textarea required={!review} rows={2} placeholder={review?"רק כמה מילים, לא מגילה.":"מה הוכן, מה השתנה ומה חשוב לדעת…"} value={performed} onChange={e=>setPerformed(e.target.value)}/></label>
   <label className="summary-box"><span>מה שלחתי?</span><Textarea rows={1} placeholder={review?"רק הסבר קטן על מה שנשלח.":"תיאור התוצרים המצורפים…"} value={sent} onChange={e=>setSent(e.target.value)}/></label>
   <div className="summary-box is-files"><div className="summary-files-main"><span>קבצים ולינקים מצורפים</span>
     {links.length>0&&<ul className="summary-files">{links.map((link,i)=><li key={i} title={link}><SummaryFileIcon link={link}/><span className={'summary-file-name'+(summaryFileLabel(link)!==summaryFileName(link)?' is-link':'')}>{summaryFileLabel(link)}</span><button type="button" aria-label={'הסרת '+summaryFileLabel(link)} onClick={()=>setLinks(l=>l.filter((_,j)=>j!==i))}><AnimatedIcon name="x" size={10}/></button></li>)}</ul>}
     {(adding||!links.length)&&<input className="summary-file-input" aria-label="קישור לקובץ או לתיקייה" placeholder="הדבקת קישור לקובץ או לתיקייה ואנטר" value={draft} autoFocus={adding} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addLink();}}}/>}
    </div>
    <button type="button" className="summary-attach-button" aria-label="צירוף קובץ או לינק" onClick={()=>{if(draft.trim())addLink();else setAdding(true);}}><AnimatedIcon name="attach"/></button>
   </div>
  </div>
  {review?<footer className="summary-review-actions"><button type="button" className="summary-review-cancel" onClick={onCancel}>ביטול</button><button type="submit" className="summary-review-ok">נראה אחלה</button></footer>:<footer className="summary-recipients">
   <div className="summary-recipient-fields">
    {approver?field('לאישור',approver.name+'  ·  '+approver.role.replace(/^(מנהל|מנהלת)\s+ה?/,'מ. '),{chevron:true}):field('להתייחסות',full(account)+'  ·  תקציבאי/ת')}
    {field('לידיעה',full(traffic)+'  ·  טראפיק')}{infoMenu}
   </div>
   <button type="submit" className="summary-send" aria-label={approver?'שליחה לאישור':'שליחת הסיכום'} title={approver?'שליחה לאישור':'שליחת הסיכום'} disabled={!performed.trim()||sending}><AnimatedIcon name="send"/></button>
  </footer>}
 </form>;
}

// Execution-summary wizard (Figma "BRIEF SUMMERY ART"): intro → note → what I did → files → review (→ approval notice) → sent.
type WizardStep='intro'|'note'|'did'|'files'|'review'|'approval'|'sent'|'edit';
const WIZARD_ORDER:WizardStep[]=['intro','note','did','files','review','approval','sent'];
function WizardDots({step,current:fixed,total=4}:{step?:WizardStep;current?:number;total?:number}){
 const current=fixed??(step==='note'?1:step==='did'?2:step==='files'?3:step==='review'||step==='approval'?4:0);
 return <div className="wz-dots" aria-label={current?`שלב ${current} מתוך ${total}`:`${total} שלבים`}><span className="wz-dots-line"><i style={{width:current>1?`${(current-1)/(total-1)*100}%`:'0%'}}/></span>
  {Array.from({length:total},(_,i)=>i+1).map(n=>{const done=n<current,now=n===current;return <span key={n} className={'wz-dot'+(done?' is-done':now?' is-now':'')}>{done?<svg viewBox="0 0 12 9" aria-hidden="true"><path d="M1 4.5L4.3 7.8L11 1" pathLength={1}/></svg>:<b>{n}</b>}</span>;})}
 </div>;
}
function SummaryWizard({brief:b,data,memberId,role,onCancel,onSend}:{brief:Brief;data:DemoState;memberId:string;role:string;onCancel:()=>void;onSend:(fields:SummaryFields)=>void}){
 const existing=(b.memberSummaries||[]).find(c=>c.round===b.round&&c.role===role&&c.memberId===memberId);
 const author=memberUser(memberId),account=briefAccount(b),traffic=briefTraffic(b),approver=summaryApprover(data,b,memberId);
 const full=(id:UserId)=>USERS[id]?.full||data.members.find(m=>memberUser(m.id)===id)?.name||'';
 const first=(name:string)=>(name||'').trim().split(' ')[0];
 const me=full(author),she=addressesAsFemale(me,author),g=(m:string,f:string)=>she?f:m;
 const accountName=full(account),trafficName=full(traffic);
 const others=[...new Map(chatMembers(data,b).map(m=>[memberUser(m.id),{id:memberUser(m.id),name:m.name,role:m.role}])).values()].filter(p=>p.id!==author&&p.id!==account&&p.id!==traffic&&p.id!==approver?.user);

 void existing;
 // The wizard always starts clean: the boxes show friendly grey prompts, not earlier or demo text.
 const [step,setStep]=useState<WizardStep>('intro'),[dir,setDir]=useState<1|-1>(1);
 const [note,setNote]=useState(''),[performed,setPerformed]=useState(''),[sent,setSent]=useState('');
 const [links,setLinks]=useState<string[]>([]),[draft,setDraft]=useState(''),[adding,setAdding]=useState(false);
 const [info,setInfo]=useState<Set<UserId>>(()=>new Set((existing?.info||[]).filter(id=>others.some(o=>o.id===id)))),[menu,setMenu]=useState(false);
 const cardRef=useRef<HTMLDivElement>(null);
 const go=(next:WizardStep)=>{setDir(WIZARD_ORDER.indexOf(next)>=WIZARD_ORDER.indexOf(step)?1:-1);setMenu(false);setStep(next);};
 const back=(to:WizardStep)=>{setDir(-1);setMenu(false);setStep(to);};
 const addLink=()=>{const v=draft.trim();if(!v)return;setLinks(l=>[...l,v]);setDraft('');setAdding(false);};
 const fields=(raw=false):SummaryFields=>{const all=draft.trim()?[...links,draft.trim()]:links;const body=note.trim();
  return {note:body,performed:raw?performed:performed.trim()||(all.length?'מצורפים הקבצים והקישורים.':'המשימה הושלמה.'),sent,links:all.join('\n'),info:[traffic,...info]};};
 // Send: the rocket takes off, then the card folds into the new green message at the bottom of the chat.
 const launch=()=>{const f=fields();go('sent');
  const reduce=false;
  window.setTimeout(()=>{const el=cardRef.current,scroll=el?.closest('.chat-popup-wrap')?.querySelector<HTMLElement>('.chat-scroll');
   if(!el||!scroll||!el.animate||reduce){onSend(f);return;}
   const from=el.getBoundingClientRect(),area=scroll.getBoundingClientRect();
   const to={left:area.left+4,top:area.bottom-96,width:area.width-24,height:84};
   el.style.transformOrigin='0 0';
   for(const child of Array.from(el.children))(child as HTMLElement).animate([{opacity:1},{opacity:0,offset:.3},{opacity:0}],{duration:620,fill:'forwards'});
   el.animate([{transform:'none',borderRadius:'22px',background:'#ffffff'},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${to.width/from.width},${to.height/from.height})`,borderRadius:'12px',background:'#DFF2E5',boxShadow:'0 0 0 rgba(41,51,69,0)'}],{duration:620,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).finished.then(()=>onSend(f),()=>onSend(f));
  },reduce?300:1800);};
 const send=()=>approver?go('approval'):launch();
 const chosen=others.filter(o=>info.has(o.id));
 const names=(list:typeof chosen)=>list.map(o=>o.name+', '+(definiteRoleTitle(o.role))).join(' ו');
 const btn=(label:string,onClick:()=>void,kind:'main'|'soft'='soft',extra:Record<string,unknown>={})=><button type="button" className={'wz-btn is-'+kind} onClick={onClick} {...extra}>{label}</button>;
 const title=(a:string,bLine:string,size:'lg'|'md'='lg')=><h2 className={'wz-title is-'+size}><span>{a}</span><span className="wz-title-accent">{bLine}</span></h2>;
 const [form,setForm]=useState(false),[formKey,setFormKey]=useState(0);
 const clearAll=()=>{setNote('');setPerformed('');setSent('');setLinks([]);setDraft('');setAdding(false);setInfo(new Set());setMenu(false);};
 const sync=(f:SummaryFields)=>{setNote(f.note);setPerformed(f.performed);setSent(f.sent);setLinks(f.links.split('\n').filter(Boolean));setDraft('');};
 if(form&&step!=='sent')return <SummaryComposer key={'form'+formKey} brief={b} data={data} memberId={memberId} role={role} initial={{...fields(true),info:[...info]}} onCancel={onCancel} onSend={onSend}
  tools={<WizardTools onStart={()=>{setForm(false);back('intro');}} onForm={()=>setForm(false)} formOn onReset={()=>{clearAll();setFormKey(k=>k+1);}}/>}/>;
 if(step==='edit')return <SummaryComposer brief={b} data={data} memberId={memberId} role={role} review initial={fields(true)} onCancel={()=>back('review')} onSend={f=>{setNote(f.note);setPerformed(f.performed);setSent(f.sent);setLinks(f.links.split('\n').filter(Boolean));setDraft('');back('review');}}/>;
 let body:ReactNode;
 switch(step){
  case 'intro':body=<><div className="wz-art is-msg"><PrizeIcon/></div>{title(`מעולה, ${first(me)}. סיימת את המשימה!`,`${g('תרצה','תרצי')} לשלוח סיכום ביצוע לתקציבאי/ת?`)}<div className="wz-actions is-msg">{btn('לא עכשיו',onCancel)}{btn('כן, יאללה',()=>go('note'),'main')}</div></>;break;
  case 'note':body=<><div className="wz-art"><NoteIcon/></div>{title('יאללה מתחילים...',`${g('תרצה','תרצי')} לכתוב ל${first(accountName)} כמה מילים?`,'md')}<label className="wz-box"><textarea aria-label={'הודעה אישית ל'+accountName} value={note} placeholder={`ברור ש${g('אתה רוצה','את רוצה')}. קדימה...`} onChange={e=>setNote(e.target.value)}/></label><div className="wz-actions">{btn('אפשר לוותר',()=>{setNote('');go('did');})}{btn('אפשר להמשיך',()=>go('did'),'main')}</div></>;break;
  case 'did':body=<><div className="wz-art"><IdeaIcon/></div>{title('אחלה, ממשיכים.','בא לך לספר בכמה מילים מה עשית?','md')}<label className="wz-box"><textarea aria-label="מה עשיתי?" value={performed} placeholder="רק כמה מילים, לא מגילה." onChange={e=>setPerformed(e.target.value)}/></label><div className="wz-actions">{btn('רגע, בוא נחזור',()=>back('note'))}{btn('אין צורך',()=>go('files'))}{btn(g('סיפרתי, קדימה','סיפרתי, קדימה'),()=>go('files'),'main')}</div></>;break;
  case 'files':body=<><div className="wz-art"><FolderIcon/></div>{title('הנה המשכנו, כבר מסיימים.',`${g('תרצה','תרצי')} לצרף קבצים ולהסביר מה ${g('אתה שולח','את שולחת')}?`,'md')}<div className="wz-split">
    <label className="wz-box is-half"><textarea aria-label="מה שלחתי?" value={sent} placeholder={`רק הסבר קטן על מה ש${g('אתה שולח','את שולחת')}.`} onChange={e=>setSent(e.target.value)}/></label>
    <div className="wz-box is-half is-files"><strong className="wz-files-title">קבצים ולינקים מצורפים</strong><div className="wz-files-scroll">
     {links.length>0&&<ul className="summary-files">{links.map((link,i)=><li key={i} title={link}><SummaryFileIcon link={link}/><span className={'summary-file-name'+(summaryFileLabel(link)!==summaryFileName(link)?' is-link':'')}>{summaryFileLabel(link)}</span><button type="button" aria-label={'הסרת '+summaryFileLabel(link)} onClick={()=>setLinks(l=>l.filter((_,j)=>j!==i))}><AnimatedIcon name="x" size={10}/></button></li>)}</ul>}
     {(adding||!links.length)&&<input className="wz-file-input" aria-label="קישור לקובץ או לתיקייה" placeholder="הדבקת קישור ואנטר" value={draft} autoFocus={adding} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addLink();}}}/>}
     </div><button type="button" className="wz-attach" aria-label="צירוף קובץ או לינק" onClick={()=>{if(draft.trim())addLink();else setAdding(true);}}><AnimatedIcon name="attach" size={14}/></button>
    </div></div><div className="wz-actions">{btn('רגע, בוא נחזור',()=>back('did'))}{btn('אין צורך',()=>go('review'))}{btn('אפשר להתקדם',()=>{addLink();go('review');},'main')}</div></>;break;
  case 'review':body=<><div className="wz-art is-msg"><DocCheckIcon/></div>{title(`זהו, ${first(me)}. סיימנו.`,`${g('תן','תני')} אישור ונשלח את ההודעה.`)}
   <p className="wz-text">{approver?<>הסיכום יישלח קודם ל{approver.name} לאישור ולידיעת {trafficName} הטראפיק</>:<>הסיכום יישלח ל{accountName} מהתקציבאי/ת ולידיעת {trafficName} הטראפיק</>}<br/>{chosen.length?<span className="wz-text-accent">ועכשיו גם לידיעת {names(chosen)}</span>:others.length?<>אם בא לך לכתב עוד אנשים לידיעה מקבוצת הצ׳אט... {g('אתה מוזמן','את מוזמנת')}</>:null}</p>
   <div className="wz-actions is-msg">{btn('רגע, בוא נחזור',()=>back('files'))}
    {others.length>0&&<span className="wz-cc">{btn('לכתב עוד אנשים',()=>setMenu(v=>!v),'soft',{'aria-expanded':menu,'aria-haspopup':'true'})}{menu&&<div className="summary-info-menu wz-cc-menu" role="menu">{others.map(o=><label key={o.id}><Checkbox checked={info.has(o.id)} onCheckedChange={v=>setInfo(s=>{const n=new Set(s);if(v===true)n.add(o.id);else n.delete(o.id);return n;})}/><span>{o.name}  ·  {personRole(o.role)}</span></label>)}</div>}</span>}
    {btn('לצפות בסיכום',()=>go('edit'))}{btn('אפשר לשלוח',send,'main')}</div></>;break;
  case 'approval':body=<><div className="wz-art is-msg"><StampIcon/></div>{title(`${first(me)}, ${g('שים','שימי')} לב!`,`הבריף דורש את אישור ${approver?definiteRoleTitle(approver.role).replace(/^ה/,''):'מנהל'}`)}
   <p className="wz-text">זה אומר שהבריף קודם יעבור ל{approver?.name} לאישורו ולידיעת {trafficName} הטראפיק<br/>אם {first(approver?.name||'')} {approver&&addressesAsFemale(approver.name,approver.user)?'תאשר':'יאשר'} ההודעה תעבור לתקציבאי/ת. אם לא, {g('תקבל','תקבלי')} הודעה על זה.</p>
   <div className="wz-actions is-msg">{btn('רגע, בוא נחזור',()=>back('review'))}{btn('סבבה, הבנתי',launch,'main')}</div></>;break;
  case 'sent':body=<div className="wz-sent"><Cloud className="is-a"/><Cloud className="is-b"/><Cloud className="is-c"/><div className="wz-rocket-wrap is-launch"><RocketIcon/></div><h2 className="wz-title is-lg is-sent"><span>ההודעה נשלחה. </span><span className="wz-title-accent is-light">להתראות.</span></h2></div>;break;
 }
 return <div ref={cardRef} className={'summary-wizard is-'+step} role="dialog" aria-label="סיכום ביצוע בריף" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();if(menu)setMenu(false);else onCancel();}}}>
  {step!=='sent'&&<button type="button" className="wz-close" aria-label="סגירת סיכום הביצוע" onClick={onCancel}><AnimatedIcon name="x" size={20} stroke={1.45}/></button>}
  {step!=='sent'&&step!=='approval'&&<WizardTools onStart={()=>back('intro')} onForm={()=>{setMenu(false);setForm(true);}} onReset={()=>{clearAll();back('intro');}}/>}
  {step!=='sent'&&<WizardDots step={step}/>}
  <div key={step} className={'wz-stage '+(dir>0?'is-fwd':'is-back')}>{body}</div>
 </div>;
}
function SummaryFormHost({brief:b,data,memberId,role,onCancel,onSend}:{brief:Brief;data:DemoState;memberId:string;role:string;onCancel:()=>void;onSend:(fields:SummaryFields)=>void}){
 const author=memberUser(memberId),account=briefAccount(b),traffic=briefTraffic(b),approver=summaryApprover(data,b,memberId);
 const full=(id:UserId)=>USERS[id]?.full||data.members.find(m=>memberUser(m.id)===id)?.name||'';
 const others=[...new Map(chatMembers(data,b).map(m=>[memberUser(m.id),{id:memberUser(m.id) as string,name:m.name,role:personRole(m.role)}])).values()].filter(p=>p.id!==author&&p.id!==account&&p.id!==traffic&&p.id!==approver?.user);
 const meta=rowMeta(b);
 return <SummaryFormV2 briefTitle={b.title} client={b.client} sub={`${meta.dept} · ${meta.action}`.replace(/AI/g,'AI\u200F')} author={full(author)} accountName={full(account)} trafficName={full(traffic)} trafficId={traffic}
  approver={approver?{name:approver.name,roleTitle:personRole(approver.role)}:null} others={others} deliverables={(b.deliverables||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6)}
  onCancel={onCancel} onSend={f=>onSend(f as unknown as SummaryFields)}/>;
}
function definiteRoleTitle(role:string){const r=personRole(role);return /^(מנהל|מנהלת)\s/.test(r)?r.replace(/^(מנהל|מנהלת)\s+(?!ה)/,'$1 ה'):'ה'+r;}

// Brief-writing wizard (Figma "BRIEF Writting Creative / Studio / Creative + Studio").
// Dots count phases, not screens (Yosi): 1 details · 2 type · 3 team & tasks (one phase per part — a combined brief has creative and studio) · last: finish.
// Skipped screens (approval, informed) never change the count; it changes once, when the type is chosen.
type BriefStep='basics'|'background'|'type'|'goal'|'team'|'files'|'approval'|'informed'|'review'|'summary'|'sent'|'exit';
const LINK_LIKE=/^(https?:\/\/|www\.)|\.[a-z0-9]{2,4}$/i;
function splitMaterials(text:string){const lines=(text||'').split('\n').map(x=>x.trim()).filter(Boolean);return {links:lines.filter(l=>LINK_LIKE.test(l)),note:lines.filter(l=>!LINK_LIKE.test(l)).join('\n')};}
function joinMaterials(links:string[],note:string){return [...links,...(note.trim()?[note.trim()]:[])].join('\n');}
const wizardRoleLabel=(r:string)=>r==='מנהל קריאייטיב'?'מ. קריאייטיב':r==='מנהלת הסטודיו'?'מ. סטודיו':r==='דיגיטל · AI'?'דיגיטל ו-AI':personRole(r);
const wizardTabLabel=(r:string)=>r==='מנהל קריאייטיב'?'מנהל קריאייטיב':wizardRoleLabel(r);
const CREATIVE_CIRCLE=['ארט','קופירייטרים','מנהל קריאייטיב'];
function BriefWizard({draft,author,existing,onClose,onSubmit,onSaveDraft,onDiscard}:{draft:Brief;author:UserId;existing:boolean;onClose:()=>void;onSubmit:(b:Brief)=>void;onSaveDraft:(b:Brief)=>void;onDiscard:()=>void}){
 const me=USERS[author]?.full||'',she=addressesAsFemale(me,author),g=(m:string,f:string)=>she?f:m;
 const first=(name:string)=>(name||'').trim().split(' ')[0];
 const [b,setB]=useState<Brief>(()=>normalizeRoles({...draft,briefNumber:draft.briefNumber??'',deadline:existing?draft.deadline:''}));
 const change=(patch:Partial<Brief>)=>setB(x=>({...x,...patch}));
 const [typeChosen,setTypeChosen]=useState(existing);
 const groups=departmentGroups(b.department);
 const [part,setPart]=useState(0);
 const group=groups[Math.min(part,groups.length-1)];
 const combined=b.department==='combined';
 // Roles chosen in the wizard: every role starts unchecked for a new brief.
 const [picked,setPicked]=useState<string[]>(()=>existing?b.roles:[]);
 const [focusRole,setFocusRole]=useState<Record<string,string>>({});
 const initialFiles=()=>{const out:Record<string,{links:string[];note:string}>={};for(const gr of ROLE_GROUPS)out[gr.id]=splitMaterials(b.partMaterials?.[gr.id]??b.materials);out[b.department]=out[b.department]||splitMaterials(b.materials);return out;};
 const [files,setFiles]=useState(initialFiles),[linkDraft,setLinkDraft]=useState(''),[addingLink,setAddingLink]=useState(false);
 const summarySnap=useRef(''),summaryChanged=!!summarySnap.current&&summarySnap.current!==JSON.stringify({b,files});
 const [step,setStep]=useState<BriefStep>('basics'),[dir,setDir]=useState<1|-1>(1),[back,setBack]=useState<BriefStep>('basics');
 const [clientMenu,setClientMenu]=useState(false),[deadlineFocus,setDeadlineFocus]=useState(false),[summaryTab,setSummaryTab]=useState(0);
 const cardRef=useRef<HTMLDivElement>(null);
 const [summaryLink,setSummaryLink]=useState<string|null>(null);
 // Fill as a form: the same brief, every field on one sheet (built on the summary sheet). Yosi, 11.10.
 const [form,setForm]=useState(false),[formExit,setFormExit]=useState(false),[formLinks,setFormLinks]=useState<Record<string,string>>({}),[formDeadline,setFormDeadline]=useState(false);
 const opened=useRef<{b:Brief;picked:string[];files:ReturnType<typeof initialFiles>;typeChosen:boolean}|null>(null);
 if(!opened.current)opened.current={b,picked,files,typeChosen};
 const account=briefAccount(b),traffic=briefTraffic(b),trafficName=USERS[traffic]?.full||'',trafficShe=addressesAsFemale(trafficName,traffic);
 const partKey=group?.id||b.department;
 const partFiles=files[partKey]||{links:[],note:''};
 const setPartFiles=(patch:Partial<{links:string[];note:string}>)=>setFiles(f=>({...f,[partKey]:{...(f[partKey]||{links:[],note:''}),...patch}}));
 const partRoles=group?group.roles:[];
 const partPicked=picked.filter(r=>partRoles.includes(r));
 // Approval and "informed" choices are kept per part (creative / studio) and asked after that part's files.
 const approversOf=(id:string)=>combined?(b.partApprovers?.[id]||[]):(b.approvers||[]);
 const informedOf=(id:string)=>combined?(b.partInformed?.[id]||[]):(b.informed||[]);
 const setApproversOf=(id:string,list:string[])=>setB(x=>combined?{...x,partApprovers:{...(x.partApprovers||{}),[id]:list},partInformed:{...(x.partInformed||{}),[id]:(x.partInformed?.[id]||[]).filter(r=>!list.includes(r))}}:{...x,approvers:list,informed:(x.informed||[]).filter(r=>!list.includes(r))});
 const setInformedOf=(id:string,list:string[])=>setB(x=>combined?{...x,partInformed:{...(x.partInformed||{}),[id]:list}}:{...x,informed:list});
 const setApprovers=(list:string[])=>setApproversOf(partKey,list);
 const setInformed=(list:string[])=>setInformedOf(partKey,list);
 const approverOptsFor=(i:number)=>{const gr=groups[i];if(!gr)return [];const pp=picked.filter(r=>gr.roles.includes(r));if(gr.id==='creative')return pp.includes('מנהל קריאייטיב')?[]:['מנהל קריאייטיב'];return allowedApproverRoles(gr.id as Department).filter(n=>n!=='תקציבאי/ת'&&n!=='טראפיק'&&!gr.roles.includes(n));};
 const informedOptsFor=(i:number,approvers=approversOf(groups[i]?.id||''))=>{const gr=groups[i];if(!gr)return [];const pp=picked.filter(r=>gr.roles.includes(r));if(gr.id==='creative')return CREATIVE_CIRCLE.filter(r=>!pp.includes(r)&&!approvers.includes(r));if(gr.id==='studio')return ['ארט','קופירייטרים','מנהל קריאייטיב','מנהלת הסטודיו'].filter(r=>!approvers.includes(r));return [];};
 const approverChoices=approverOptsFor(part);
 const studioPart=partKey==='studio';
 const deadlineOk=!!b.deadline&&!isWeekendDate(b.deadline);
 const basicsOk=!!b.client&&!!(b.briefNumber||'').trim()&&!!b.title.trim()&&deadlineOk;
 const teamOk=partPicked.length>0&&partPicked.every(r=>(b.roleTasks[r]||'').trim());
 const dirty=!!(b.client||b.title.trim()||(b.briefNumber||'').trim()||b.background.trim()||Object.values(b.roleTasks).some(t=>(t||'').trim()));
 const go=(next:BriefStep,d:1|-1=1)=>{setDir(d);setClientMenu(false);setStep(next);};
 const totalStages=3+(typeChosen?groups.length:1);
 const stage=step==='basics'||step==='background'?1:step==='type'?2:step==='goal'||step==='team'||step==='files'||step==='approval'||step==='informed'?3+part:step==='review'?totalStages:0;
 // Final brief: roles = checked roles, task text derived from them, materials per part.
 const built=():Brief=>{
  const roles=picked.filter(r=>groups.some(gr=>gr.roles.includes(r)));
  const roleTasks=Object.fromEntries(roles.map(r=>[r,(b.roleTasks[r]||'').trim()]));
  const task='';
  const mats=Object.fromEntries(groups.map(gr=>[gr.id,joinMaterials(files[gr.id]?.links||[],files[gr.id]?.note||'')]));
  return normalizeRoles({...b,title:b.title.trim(),briefNumber:(b.briefNumber||'').trim(),roles,roleTasks,task,materials:combined?Object.values(mats).filter(Boolean).join('\n'):mats[b.department]||'',partMaterials:combined?mats:undefined});
 };
 const hasFiles=!!(partFiles.links.length||linkDraft.trim()||partFiles.note.trim());
 const addLink=()=>{const v=linkDraft.trim();if(!v)return;setPartFiles({links:[...partFiles.links,v]});setLinkDraft('');setAddingLink(false);};
 const afterFiles=()=>{if(approverChoices.length)go('approval');else afterApproval([]);};
 const afterApproval=(list:string[])=>{if(informedOptsFor(part,list).length)go('informed');else nextPart();};
 const nextPart=()=>{if(part<groups.length-1){setPart(part+1);go('team');}else go('review');};
 const lastStepOf=(i:number):BriefStep=>informedOptsFor(i).length?'informed':approverOptsFor(i).length?'approval':'files';
 const prevFromTeam=()=>{if(part===0)go('type',-1);else{const p=part-1;setPart(p);go(lastStepOf(p),-1);}};
 const goalOf=(id:string)=>combined?(b.partTasks?.[id]||''):b.task;
 const setGoal=(id:string,v:string)=>combined?change({partTasks:{...(b.partTasks||{}),[id]:v}}):change({task:v});
 const resume=()=>{go(back,-1);if(formExit){setForm(true);setFormExit(false);}};
 const exit=()=>{if(step==='sent')return;if(step==='exit'){resume();return;}if(!dirty){onClose();return;}if(form){setForm(false);setFormExit(true);}setBack(step);go('exit');};
 const toStart=()=>{setForm(false);setPart(0);go('basics',-1);};
 const resetAll=()=>{const o=opened.current!;setB(o.b);setPicked(o.picked);setFiles(o.files);setTypeChosen(o.typeChosen);setFocusRole({});setFormLinks({});setLinkDraft('');setAddingLink(false);setPart(0);summarySnap.current='';if(!form)go('basics',-1);};
 const formOk=basicsOk&&typeChosen&&groups.every(gr=>{const pp=picked.filter(r=>gr.roles.includes(r));return pp.length>0&&pp.every(r=>(b.roleTasks[r]||'').trim());});
 const check=(on:boolean)=><span className="bw-box" aria-hidden="true">{on&&<svg viewBox="0 0 12 9"><path d="M1 4.5L4.3 7.8L11 1"/></svg>}</span>;
 const checks=(items:{key:string;label:string;on:boolean;toggle:()=>void}[])=><div className="bw-checks is-approvers">{items.map(it=><button type="button" role="checkbox" aria-checked={it.on} key={it.key} className={'bw-check'+(it.on?' is-on':'')} onClick={it.toggle}>{check(it.on)}{it.label}</button>)}</div>;
 const roleList=(list:string[])=>{const names=list.map(r=>r==='קופירייטרים'?'קופי':r);return names.length>1?names.slice(0,-1).join(', ')+' ו'+names.at(-1):names[0]||'';};
 const send=()=>{const final=built();go('sent');window.setTimeout(()=>onSubmit(final),false?300:2100);};
 const btn=(label:string,onClick:()=>void,kind:'main'|'soft'='soft',disabled=false)=><button type="button" className={'wz-btn is-'+kind} onClick={onClick} disabled={disabled}>{label}</button>;
 const title=(a:string,line:string,size:'lg'|'md'='md')=><h2 className={'wz-title is-'+size}><span>{a}</span><span className="wz-title-accent">{line}</span></h2>;
 const fileList=(links:string[],remove:(i:number)=>void)=>links.length>0&&<ul className="summary-files">{links.map((link,i)=><li key={i} title={link}><SummaryFileIcon link={link}/><span className={'summary-file-name'+(summaryFileLabel(link)!==summaryFileName(link)?' is-link':'')}>{summaryFileLabel(link)}</span><button type="button" aria-label={'הסרת '+summaryFileLabel(link)} onClick={()=>remove(i)}><AnimatedIcon name="x" size={10}/></button></li>)}</ul>;
 const dayName=(v:string)=>['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'][new Date(v).getDay()];
 const deadlineLabel=(v:string)=>{if(!v)return '';const d=new Date(v);return `${dayName(v)} · ${d.getDate()}.${d.getMonth()+1} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
 const typeLabel=combined?'משולב':DEPTS[b.department]||'';
 let body:ReactNode;
 switch(step){
  case 'basics':body=<><div className="wz-art"><ClipboardIcon/></div>{title(`היי ${first(me)}, יאללה כותבים בריף חדש!`,`${g('בוא','בואי')} נתחיל עם כמה פרטים בסיסיים.`)}
   <div className="bw-grid">
    <div className="bw-field bw-client"><button type="button" className={'bw-input'+(b.client?' has-value':'')} aria-haspopup="listbox" aria-expanded={clientMenu} onClick={()=>{setDeadlineFocus(false);setClientMenu(v=>!v);}}>{b.client||'על איזה לקוח אנחנו מדברים?'}</button>
     {clientMenu&&<ul className="bw-menu" role="listbox" aria-label="לקוח">{[...accountClients(account)].sort((x,y)=>x.localeCompare(y,'he')).map(c=><li key={c} role="option" aria-selected={b.client===c}><button type="button" onClick={()=>{change({client:c});setClientMenu(false);}}>{c}</button></li>)}</ul>}</div>
    <input className={'bw-input'+((b.briefNumber||'')?' has-value':'')} aria-label="מספר הבריף" inputMode="numeric" placeholder="מה מספר הבריף?" value={b.briefNumber||''} onChange={e=>change({briefNumber:e.target.value})}/>
    <div className="bw-field bw-deadline"><button type="button" className={'bw-input bw-deadline-btn'+(b.deadline?' has-value':'')} aria-label="מועד הגשה" aria-haspopup="dialog" aria-expanded={deadlineFocus} aria-invalid={isWeekendDate(b.deadline)||undefined} onClick={()=>{setClientMenu(false);setDeadlineFocus(v=>!v);}}><span className="bw-cal" aria-hidden="true"><AnimatedIcon name="calendar" size={16}/></span>{b.deadline?deadlineLabel(b.deadline):'מה הדדליין של הבריף?'}</button>
     {deadlineFocus&&<DeadlinePicker value={b.deadline} onChange={v=>change({deadline:v})} onClose={()=>setDeadlineFocus(false)}/>}</div>
    <div className="bw-field"><input className={'bw-input'+(b.title?' has-value':'')} aria-label="נושא הבריף" maxLength={BRIEF_TITLE_MAX} placeholder="מה הנושא בכמה מילים? (לא מגילה)" value={b.title} onChange={e=>change({title:e.target.value.slice(0,BRIEF_TITLE_MAX)})}/><small className="bw-counter">{b.title.length}/{BRIEF_TITLE_MAX}</small></div>
   </div>
   {isWeekendDate(b.deadline)&&<p className="bw-error" role="alert">{WEEKEND_DEADLINE_ERROR}</p>}
   <div className="wz-actions">{btn('בעצם, לא בא לי',exit)}{btn(basicsOk?'אפשר להמשיך':`${g('תסיים','תסיימי')} ונמשיך`,()=>go('background'),'main',!basicsOk)}</div></>;break;
  case 'background':body=<><div className="wz-art"><PresentationIcon/></div>{title('יופי. עכשיו לרקע ולמשימה בגדול.',`כאן זה המקום להרחיב על הבריף ועל מה שצריך לעשות, אז ${g('תתפרע','תתפרעי')}.`)}
   <label className="wz-box"><textarea aria-label="הרקע והמשימה" value={b.background} placeholder="כן, כאן אפשר מגילה." onChange={e=>change({background:e.target.value})}/></label>
   <div className="wz-actions">{btn('אפשר לוותר',()=>{change({background:''});go('type');})}{btn('אפשר להתקדם',()=>go('type'),'main')}</div></>;break;
  case 'type':body=<><div className="wz-art"><PaperIcon/></div>{title('לפני שנעבור לבחירת אנשי הצוות,','אנחנו צריכים קודם להגדיר את סוג הבריף.')}
   <div className="bw-checks" role="radiogroup" aria-label="סוג הבריף">{briefTypeOptions().map(([k,v])=>{const on=typeChosen&&b.department===k;return <button type="button" role="radio" aria-checked={on} key={k} className={'bw-check'+(on?' is-on':'')} onClick={()=>{setTypeChosen(true);setB(x=>changeDepartment(x,k as Department));setPart(0);}}><span className="bw-box" aria-hidden="true">{on&&<svg viewBox="0 0 12 9"><path d="M1 4.5L4.3 7.8L11 1"/></svg>}</span>בריף {v}</button>;})}</div>
   <div className="wz-actions">{btn('רגע, בוא נחזור',()=>go('background',-1))}{btn(typeChosen?'אפשר להמשיך':'חייבים להחליט',()=>{setPart(0);go('team');},'main',!typeChosen)}</div>
   <p className="bw-foot">סתם {g('שתדע','שתדעי')}, בריף משולב יתפצל אצל הטראפיק לשני בריפים נפרדים תחת אותו מספר בריף.</p></>;break;
  case 'goal':{const heading=combined&&part===0?[`${g('בחרת','בחרת')} בריף משולב, אז נתחיל מה${group.label}.`,`${g('בוא','בואי')} ננסה לתמצת מה בגדול המשימה שלהם.`]:combined?[`עכשיו נעבור ל${group.label}.`,`${g('בוא','בואי')} ננסה לתמצת מה בגדול המשימה שלהם.`]:[`יאללה ממשיכים עם ה${group?.label||DEPTS[b.department]}!`,`${g('בוא','בואי')} ננסה לתמצת מה בגדול המשימה.`];
   body=<><div className="wz-art"><TargetIcon/></div>{title(heading[0],heading[1])}
    <label className="wz-box"><textarea aria-label="המשימה בכללותה" value={goalOf(partKey)} placeholder={`לא צריך להרחיב כאן מדי, בהמשך ${g('תגדיר','תגדירי')} משימה לכל איש צוות.`} onChange={e=>setGoal(partKey,e.target.value)}/></label>
    <div className="wz-actions">{combined&&part===0&&btn('רגע, בוא נחזור',()=>go('type',-1))}{btn('אפשר לוותר',()=>{setGoal(partKey,'');go('team');})}{btn('אפשר להתקדם',()=>go('team'),'main')}</div></>;break;}
  case 'team':{const focused=partPicked.includes(focusRole[partKey]||'')?focusRole[partKey]:partPicked[0];
   const toggle=(r:string)=>{if(picked.includes(r)){setPicked(p=>p.filter(x=>x!==r));}else{setPicked(p=>[...p,r]);setFocusRole(f=>({...f,[partKey]:r}));}};
   const heading=studioPart?['עכשיו נתחיל לחלק משימות.',`${g('בחר','בחרי')} את אנשי הצוות ו${g('הגדר','הגדירי')} לכל אחד את המשימה שלו.`]:['עכשיו מגיע החלק המעניין...',`${g('בחר','בחרי')} את אנשי הצוות ו${g('הגדר','הגדירי')} לכל אחד את המשימה שלו.`];
   body=<><div className="wz-art is-team">{studioPart?<BrushPencilIcon/>:<IdeaIcon/>}</div>{title(heading[0],heading[1])}
    <div className="bw-team">
     <div className="bw-tabs" role="tablist" aria-label="אנשי הצוות">{partRoles.map(r=>{const on=partPicked.includes(r);return <button type="button" role="tab" key={r} aria-selected={on&&focused===r} className={'bw-tab'+(r==='מנהל קריאייטיב'?' is-wide':'')+(on?' is-on':'')+(on&&focused===r?' is-focus':'')} onClick={()=>{if(on&&focused!==r)setFocusRole(f=>({...f,[partKey]:r}));else toggle(r);}}><span className="bw-box" aria-hidden="true">{on&&<svg viewBox="0 0 12 9"><path d="M1 4.5L4.3 7.8L11 1"/></svg>}</span>{wizardTabLabel(r)}</button>;})}</div>
     <div className={'wz-box bw-task'+(focused?'':' is-empty')}>{!focused&&partRoles[0]&&<><strong>המשימה ל{taskRole(partRoles[0])}:</strong><textarea disabled aria-hidden="true" placeholder={`מה ה${partRoles[0]==='מנהל קריאייטיב'?'מנהל קריאייטיב':personRole(partRoles[0])} צריך לעשות?`}/></>}{focused&&<><strong>המשימה ל{taskRole(focused)}:</strong><textarea key={focused} aria-label={'המשימה ל'+taskRole(focused)} autoFocus value={b.roleTasks[focused]||''} placeholder={`מה ה${focused==='מנהל קריאייטיב'?'מנהל קריאייטיב':personRole(focused)} צריך לעשות?`} onChange={e=>change({roleTasks:{...b.roleTasks,[focused]:e.target.value}})}/></>}</div>
    </div>
    <div className="wz-actions">{btn('רגע, בוא נחזור',prevFromTeam)}{btn(partPicked.length?`יאללה, ${g('בחרתי','בחרתי')}`:`${g('תבחר','תבחרי')} ונתקדם`,()=>go('files'),'main',!teamOk)}</div></>;break;}
  case 'files':body=<><div className="wz-art"><FolderIcon/></div>{title(combined&&studioPart?`אחרי שהגדרנו משימות לאנשי ה${group.label}`:combined?`עכשיו, אחרי שהגדרנו משימות לאנשי ה${group.label},`:'עכשיו, אחרי שהגדרנו משימות לאנשי הצוות,',`${g('אתה יכול','את יכולה')} לצרף להם קבצים ולינקים.`)}
   <div className="bw-files">
    <div className="wz-box bw-filebar"><button type="button" className="wz-attach" aria-label="צירוף קובץ או לינק" onClick={()=>{if(linkDraft.trim())addLink();else setAddingLink(true);}}><AnimatedIcon name="attach" size={14}/></button>
     <div className="bw-filebar-list">{fileList(partFiles.links,i=>setPartFiles({links:partFiles.links.filter((_,j)=>j!==i)}))}{(addingLink||!partFiles.links.length)&&<input className="wz-file-input" aria-label="קישור לקובץ או לתיקייה" placeholder="הדבקת קישור ואנטר" value={linkDraft} autoFocus={addingLink} onChange={e=>setLinkDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addLink();}}}/>}</div></div>
    <label className="wz-box bw-filenote"><textarea aria-label="הסבר על הקבצים" value={partFiles.note} placeholder={`אפשר גם הסבר קצר, אם ${g('אתה ממש חייב','את ממש חייבת')}`} onChange={e=>setPartFiles({note:e.target.value})}/></label>
   </div>
   <div className="wz-actions">{btn('רגע, בוא נחזור',()=>go('team',-1))}{btn('אין צורך',()=>{setLinkDraft('');afterFiles();},hasFiles?'soft':'main')}{btn('צירפתי, נמשיך',()=>{addLink();afterFiles();},hasFiles?'main':'soft',!hasFiles)}</div></>;break;
  case 'approval':{const lead=combined&&!studioPart&&part<groups.length-1?'עוד מעט עוברים לסטודיו.':'מריחים את הסוף!';const list=approversOf(partKey).filter(r=>approverChoices.includes(r));const finish=(l:string[])=>{setApprovers(l);afterApproval(l);};
   const backBtn=btn('רגע, בוא נחזור',()=>go('files',-1));
   if(partKey==='creative'){const doers=partPicked.filter(r=>r==='ארט'||r==='קופירייטרים');
    if(doers.length<2){body=<><div className="wz-art is-msg"><StampIcon/></div>{title(lead,`${g('אתה רוצה','את רוצה')} שמנהל קריאייטיב יאשר את התוצרים בסוף?`,'lg')}
     <div className="wz-actions is-msg">{backBtn}{btn('כן, רעיון טוב!',()=>{change({approvalOf:doers});finish(['מנהל קריאייטיב']);})}{btn('לא, אין צורך',()=>{change({approvalOf:undefined});finish([]);},'main')}</div></>;}
    else{const of=list.length?(b.approvalOf?.length?b.approvalOf:doers):[];const setOf=(next:string[])=>{change({approvalOf:next.length?next:undefined});setApprovers(next.length?['מנהל קריאייטיב']:[]);};
     const tog=(r:string)=>setOf(of.includes(r)?of.filter(x=>x!==r):[...of,r]);const all=doers.every(r=>of.includes(r));
     body=<><div className="wz-art is-msg"><StampIcon/></div>{title(lead,`${g('אתה רוצה','את רוצה')} שמנהל קריאייטיב יאשר את התוצרים בסוף?`,'lg')}
      {checks([{key:'ארט',label:'כן, של הארט',on:of.includes('ארט')&&!all,toggle:()=>tog('ארט')},{key:'קופי',label:'כן, של הקופי',on:of.includes('קופירייטרים')&&!all,toggle:()=>tog('קופירייטרים')},{key:'all',label:'כן, של כולם',on:all,toggle:()=>setOf(all?[]:doers)}])}
      <div className="wz-actions is-msg">{backBtn}{btn(of.length?'קדימה, בחרתי':'לא, אין צורך',()=>finish(of.length?['מנהל קריאייטיב']:[]),'main')}</div></>;}}
   else{const tog=(r:string)=>setApprovers(list.includes(r)?list.filter(x=>x!==r):[...list,r]);
    body=<><div className="wz-art is-msg"><StampIcon/></div>{title(lead,`${g('אתה רוצה','את רוצה')} שמישהו יאשר את התוצרים של ה${group?.label||'סטודיו'} בסוף?`,'lg')}
     {checks(approverChoices.map(r=>({key:r,label:wizardRoleLabel(r),on:list.includes(r),toggle:()=>tog(r)})))}
     <div className="wz-actions is-msg">{backBtn}{btn(list.length?'קדימה, בחרתי':'לא, אין צורך',()=>finish(list),'main')}</div></>;}
   break;}
  case 'informed':{const opts=informedOptsFor(part);const list=informedOf(partKey).filter(r=>opts.includes(r));const backBtn=btn('רגע, בוא נחזור',()=>go(approverChoices.length?'approval':'files',-1));
   const creativeLabel=(r:string)=>r==='מנהל קריאייטיב'?'מנהל הקריאייטיב':personRole(r);
   if(partKey==='creative'&&opts.length===1){const r=opts[0];
    body=<><div className="wz-art is-msg"><NotifyIcon/></div>{title('ועוד משהו קטן...',`${g('תרצה','תרצי')} לצרף את ${creativeLabel(r)} לעדכון בצ׳אט הבריף?`,'lg')}
     <div className="wz-actions is-msg">{backBtn}{btn('כן, רעיון טוב!',()=>{setInformed([r]);nextPart();})}{btn('לא, אין צורך',()=>{setInformed([]);nextPart();},'main')}</div></>;}
   else{const tog=(r:string)=>setInformed(list.includes(r)?list.filter(x=>x!==r):[...list,r]);
    body=<><div className="wz-art is-msg"><NotifyIcon/></div>{title('ועוד משהו קטן...',`${g('תרצה','תרצי')} לצרף גורמים נוספים לעדכון בתהליך?`,'lg')}
     {checks(opts.map(r=>({key:r,label:partKey==='creative'?'כן, '+creativeLabel(r):wizardRoleLabel(r),on:list.includes(r),toggle:()=>tog(r)})))}
     <div className="wz-actions is-msg">{backBtn}{btn(list.length?'קדימה, בחרתי':'לא, אין צורך',nextPart,'main')}</div></>;}
   break;}
  case 'review':body=<><div className="wz-art is-msg"><DocCheckIcon/></div>{title(`זהו, ${first(me)}. סיימנו.`,`${g('תן','תני')} אישור ונשלח את הבריף.`,'lg')}
   <p className="wz-text">אחרי האישור, הבריף יישלח ל{first(trafficName)} הטראפיק לאישור.<br/>{first(trafficName)} {trafficShe?'תשבץ':'ישבץ'} את אנשי הצוות ותישלח אליך הודעה לעדכון.</p>
   <div className="wz-actions is-msg">{btn('רגע, בוא נחזור',()=>{setPart(groups.length-1);go(lastStepOf(groups.length-1),-1);})}{btn('לצפות בסיכום',()=>{setSummaryTab(0);summarySnap.current=JSON.stringify({b,files});go('summary');})}{btn('אפשר לשלוח',send,'main')}</div></>;break;
  case 'summary':{const sg=groups[Math.min(summaryTab,groups.length-1)];const roles=picked.filter(r=>sg.roles.includes(r));const sf=files[sg.id]||{links:[],note:''};
   body=<div className="bw-summary">
    <header className="bw-summary-head"><ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/><div><h2>{b.client} · {b.title}</h2><small>טופס בריף {typeLabel} לאישור טראפיק · {me}</small></div></header>
    {combined&&<div className="bw-summary-tabs" role="tablist">{groups.map((gr,i)=><button type="button" role="tab" key={gr.id} aria-selected={i===summaryTab} onClick={()=>setSummaryTab(i)}>בריף {gr.label}</button>)}</div>}
    <div className="bw-summary-scroll">
     <div className="bw-summary-row"><section className="bw-sbox"><strong>פרטי הבריף</strong><span>{(b.briefNumber||'').trim()} · {b.client} · {b.title} · סבב {b.round}</span></section><section className="bw-sbox is-date"><strong>מועד הגשה</strong><span>{deadlineLabel(b.deadline)}</span></section></div>
     <label className="bw-sbox"><strong>הרקע והמשימה</strong><textarea value={b.background} placeholder="כן, כאן אפשר מגילה." onChange={e=>change({background:e.target.value})}/></label>
     {roles.map(r=><label className="bw-sbox" key={r}><strong>המשימה ל{taskRole(r)}</strong><textarea value={b.roleTasks[r]||''} onChange={e=>change({roleTasks:{...b.roleTasks,[r]:e.target.value}})}/></label>)}
     {(()=>{const ap=approversOf(sg.id),inf=informedOf(sg.id);const scope=sg.id==='creative'&&ap.length&&b.approvalOf?.length===1?(b.approvalOf[0]==='ארט'?' (של הארט)':' (של הקופי)'):'';return <>
      <section className="bw-sbox"><strong>גורמים לאישור</strong><span className={ap.length?'':'is-empty'}>{ap.length?roleList(ap)+scope:'לא נבחרו גורמים לאישור.'}</span></section>
      {inf.length>0&&<section className="bw-sbox"><strong>גורמים לידיעה</strong><span>{roleList(inf)}</span></section>}</>;})()}
     <section className="bw-sbox is-files"><strong>קבצים ולינקים מצורפים</strong><button type="button" className="wz-attach bw-sbox-attach" aria-label="צירוף קובץ או לינק" onClick={()=>setSummaryLink(v=>v===null?'':v)}><AnimatedIcon name="attach" size={14}/></button>{sf.note&&<span>{sf.note}</span>}{fileList(sf.links,i=>setFiles(f=>({...f,[sg.id]:{...sf,links:sf.links.filter((_,j)=>j!==i)}})))}{summaryLink!==null&&<input className="wz-file-input" autoFocus aria-label="קישור לקובץ או לתיקייה" placeholder="הדבקת קישור ואנטר" value={summaryLink} onChange={e=>setSummaryLink(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();const v=summaryLink.trim();if(v)setFiles(f=>({...f,[sg.id]:{...sf,links:[...sf.links,v]}}));setSummaryLink(null);}if(e.key==='Escape'){e.stopPropagation();setSummaryLink(null);}}}/>}{!sf.links.length&&!sf.note&&summaryLink===null&&<span className="is-empty">לא צורפו קבצים.</span>}</section>
    </div>
    <footer className="bw-summary-actions">{btn('ביטול',()=>{if(summaryChanged){const snap=JSON.parse(summarySnap.current);setB(snap.b);setFiles(snap.files);}go('review',-1);})}{btn(summaryChanged?'שמירת שינויים':'נראה אחלה',()=>go('review',-1),'main')}</footer>
   </div>;break;}
  case 'exit':body=back==='basics'?<><div className="wz-art is-msg"><ShoeIcon/></div>{title(`רק התחלנו וכבר ${g('אתה הולך','את הולכת')}?!`,`בטוח ש${g('אתה רוצה','את רוצה')} לצאת?`,'lg')}
   <div className="wz-actions is-msg">{btn('לא, בוא נמשיך',resume)}{btn(`כן, ${g('בטוח','בטוחה')} לגמרי`,onClose,'main')}</div></>
   :<><div className="wz-art is-msg"><ShoeIcon/></div>{title(`${first(me)}, לאיפה ${g('אתה הולך','את הולכת')}?!`,'רוצה לשמור את הבריף בטיוטות?','lg')}
   <div className="wz-actions is-msg">{btn('לא, אין צורך',onClose)}{btn('כן, בטח',()=>onSaveDraft(built()),'main')}</div>{existing&&<button type="button" className="bw-delete-draft" onClick={onDiscard}>או למחוק את הטיוטה לגמרי</button>}</>;break;
  case 'sent':body=<div className="wz-sent"><Cloud className="is-a"/><Cloud className="is-b"/><Cloud className="is-c"/><div className="wz-rocket-wrap is-launch"><RocketIcon/></div><h2 className="wz-title is-lg is-sent"><span>הבריף נשלח. </span><span className="wz-title-accent is-light">יאללה, שיהיה בהצלחה!</span></h2></div>;break;
 }
 const req=(label:string)=><strong>{label}<em className="bw-req" aria-hidden="true">*</em></strong>;
 const chip=(key:string,label:string,on:boolean,toggle:()=>void,role:'checkbox'|'radio'='checkbox')=><button type="button" role={role} aria-checked={on} key={key} className={'bw-fchip'+(on?' is-on':'')} onClick={toggle}>{check(on)}<span className="bw-fchip-t">{label}</span></button>;
 const formBody=step==='sent'||step==='exit'?null:<div className="bw-summary bw-form">
  <header className="bw-summary-head"><ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/><div><h2>{b.client||b.title?[b.client,b.title.trim()].filter(Boolean).join(' · '):'בריף חדש'}</h2><small>מילוי כטופס · {me} · השדות המסומנים ב<span className="bw-req">*</span> הם שדות חובה</small></div></header>
  <div className="bw-summary-scroll">
   <div className="bw-summary-row">
    <label className="bw-sbox is-field">{req('לקוח')}<select aria-label="לקוח" required value={b.client} onChange={e=>change({client:e.target.value})}><option value="" disabled>על איזה לקוח מדובר?</option>{[...accountClients(account)].sort((x,y)=>x.localeCompare(y,'he')).map(c=><option key={c} value={c}>{c}</option>)}</select></label>
    <label className="bw-sbox is-date">{req('מספר הבריף')}<input aria-label="מספר הבריף" inputMode="numeric" required placeholder="מה מספר הבריף?" value={b.briefNumber||''} onChange={e=>change({briefNumber:e.target.value})}/></label>
   </div>
   <div className="bw-summary-row">
    <label className="bw-sbox is-field">{req('נושא הבריף')}<input aria-label="נושא הבריף" required maxLength={BRIEF_TITLE_MAX} placeholder="מה הנושא בכמה מילים?" value={b.title} onChange={e=>change({title:e.target.value.slice(0,BRIEF_TITLE_MAX)})}/><small className="bw-fcount">{b.title.length}/{BRIEF_TITLE_MAX}</small></label>
    <div className="bw-sbox is-date bw-fdeadline">{req('מועד הגשה')}<button type="button" className={'bw-fpick'+(b.deadline?'':' is-empty')} aria-label="מועד הגשה" aria-expanded={formDeadline} onClick={()=>setFormDeadline(v=>!v)}>{b.deadline?deadlineLabel(b.deadline):'מה הדדליין?'}<AnimatedIcon name="calendar" size={14}/></button>
     {formDeadline&&<DeadlinePicker value={b.deadline} onChange={v=>change({deadline:v})} onClose={()=>setFormDeadline(false)}/>}</div>
   </div>
   {isWeekendDate(b.deadline)&&<p className="bw-error" role="alert">{WEEKEND_DEADLINE_ERROR}</p>}
   <label className="bw-sbox"><strong>הרקע והמשימה</strong><textarea value={b.background} placeholder="כן, כאן אפשר מגילה." onChange={e=>change({background:e.target.value})}/></label>
   <section className="bw-sbox">{req('סוג הבריף')}<div className="bw-fchips" role="radiogroup" aria-label="סוג הבריף">{briefTypeOptions().map(([k,v])=>chip(k,'בריף '+v,typeChosen&&b.department===k,()=>{setTypeChosen(true);setB(x=>changeDepartment(x,k as Department));setPart(0);},'radio'))}</div></section>
   {typeChosen&&groups.map((gr,i)=>{const pp=picked.filter(r=>gr.roles.includes(r));const ap=approversOf(gr.id),inf=informedOf(gr.id);const apOpts=approverOptsFor(i),infOpts=informedOptsFor(i,ap);const gf=files[gr.id]||{links:[],note:''};const draftLink=formLinks[gr.id]||'';
    const setGF=(patch:Partial<{links:string[];note:string}>)=>setFiles(f=>({...f,[gr.id]:{...(f[gr.id]||{links:[],note:''}),...patch}}));
    const addFormLink=()=>{const v=draftLink.trim();if(!v)return;setGF({links:[...gf.links,v]});setFormLinks(l=>({...l,[gr.id]:''}));};
    const toggleRole=(r:string)=>{if(picked.includes(r))setPicked(p=>p.filter(x=>x!==r));else setPicked(p=>[...p,r]);};
    const toggleAp=(r:string)=>{const next=ap.includes(r)?ap.filter(x=>x!==r):[...ap,r];setApproversOf(gr.id,next);if(gr.id==='creative')change({approvalOf:next.length?pp.filter(x=>x==='ארט'||x==='קופירייטרים'):undefined});};
    return <Fragment key={gr.id}>
     {combined&&<h3 className="bw-fpart">בריף {gr.label}</h3>}
     <section className="bw-sbox">{req('אנשי הצוות')}<div className="bw-fchips">{gr.roles.map(r=>chip(r,wizardRoleLabel(r),pp.includes(r),()=>toggleRole(r)))}</div></section>
     {pp.map(r=><label className="bw-sbox" key={r}>{req('המשימה ל'+(r==='מנהל קריאייטיב'?'מ. קריאייטיב':taskRole(r)))}<textarea required value={b.roleTasks[r]||''} placeholder={r==='מנהל קריאייטיב'?'מה מ. קריאייטיב צריך לעשות?':`מה ה${personRole(r)} צריך לעשות?`} onChange={e=>change({roleTasks:{...b.roleTasks,[r]:e.target.value}})}/></label>)}
     {apOpts.length>0&&<section className="bw-sbox"><strong>גורמים לאישור</strong><div className="bw-fchips">{apOpts.map(r=>chip(r,wizardRoleLabel(r),ap.includes(r),()=>toggleAp(r)))}</div></section>}
     {infOpts.length>0&&<section className="bw-sbox"><strong>גורמים לידיעה</strong><div className="bw-fchips">{infOpts.map(r=>chip(r,wizardRoleLabel(r),inf.includes(r),()=>setInformedOf(gr.id,inf.includes(r)?inf.filter(x=>x!==r):[...inf,r])))}</div></section>}
     <section className="bw-sbox is-files"><strong>קבצים ולינקים מצורפים</strong><button type="button" className="wz-attach bw-sbox-attach" aria-label="צירוף קובץ או לינק" onClick={addFormLink}><AnimatedIcon name="attach" size={14}/></button>
      {fileList(gf.links,j=>setGF({links:gf.links.filter((_,k)=>k!==j)}))}
      <input className="wz-file-input" aria-label="קישור לקובץ או לתיקייה" placeholder="הדבקת קישור ואנטר" value={draftLink} onChange={e=>setFormLinks(l=>({...l,[gr.id]:e.target.value}))} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addFormLink();}}}/>
      <textarea aria-label="הסבר על הקבצים" value={gf.note} placeholder="הסבר קצר על הקבצים (לא חובה)" onChange={e=>setGF({note:e.target.value})}/></section>
    </Fragment>;})}
  </div>
  <footer className="bw-summary-actions">{btn('שמירת טיוטה',()=>onSaveDraft(built()))}{btn('שליחה לאישור טראפיק',()=>{setForm(false);send();},'main',!formOk)}{!formOk&&<span className="bw-fhint">אפשר לשלוח אחרי שכל שדות החובה (<span className="bw-req">*</span>) מלאים</span>}</footer>
 </div>;
 return <div className="brief-wizard-layer" onMouseDown={e=>{if(e.target===e.currentTarget)exit();}}>
  <div ref={cardRef} className={'summary-wizard brief-wizard is-'+(form?'summary is-form':step)+(b.department==='creative'?' is-solo-creative':'')} role="dialog" aria-modal="true" aria-label="כתיבת בריף חדש" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();if(clientMenu)setClientMenu(false);else exit();}}}>
   {step!=='sent'&&<button type="button" className="wz-close" aria-label="סגירת כתיבת הבריף" onClick={exit}><AnimatedIcon name="x" size={20} stroke={1.45}/></button>}
   {step!=='sent'&&step!=='exit'&&<WizardTools onStart={toStart} onForm={()=>{setClientMenu(false);setDeadlineFocus(false);setFormDeadline(false);setForm(v=>!v);}} formOn={form} onReset={resetAll}/>}
   {stage>0&&!form&&<WizardDots current={stage} total={totalStages}/>}
   <div key={form?'form':step+':'+part} className={'wz-stage '+(dir>0?'is-fwd':'is-back')}>{form?formBody:body}</div>
  </div>
 </div>;
}
function TeamSummaryFields({brief:b,members}:{brief:Brief;members:Member[]}){
 const summaries=currentMemberSummaries(b);
 return <>{b.roles.map(role=>{const c=summaries.find(c=>c.role===role);return <section className="revision-info team-summary-card" key={role}><h3>{role} · {members.find(m=>m.id===b.assignees[role])?.name||'טרם שובץ'}</h3>{c?<div className="team-summary-text">{c.performed}{c.sent&&'\n'+c.sent}{c.links&&<div className="team-summary-links">{c.links.split('\n').filter(Boolean).map((link,i)=><div key={i}><SafeLink value={link}/></div>)}</div>}</div>:<p className="feedback">{roleStatus(b,role)==='done'?'סומן סיימתי, אך טרם הוגש סיכום ביצוע':'טרם הוגש סיכום ביצוע'}</p>}</section>;})}</>;
}
// Keeps a scroll area at the height it opened with, so closing cards inside it only changes the scroll.
function useLockedHeight(){return useCallback((el:HTMLDivElement|null)=>{if(!el)return;requestAnimationFrame(()=>{if(!el.style.minHeight&&el.offsetHeight)el.style.minHeight=el.offsetHeight+'px';});},[]);}
function SummaryFileList({links}:{links:string}){return <ul className="summary-files">{links.split('\n').filter(Boolean).map((link,i)=>{const text=summaryFileLabel(link),isLink=text!==summaryFileName(link),href=/^(https?:)?\/\//.test(link)||link.startsWith('/')?link:undefined;return <li key={i} title={link}><SummaryFileIcon link={link}/>{href?<a className={'summary-file-name'+(isLink?' is-link':'')} href={href} target="_blank" rel="noreferrer">{text}</a>:<span className="summary-file-name">{text}</span>}</li>;})}</ul>;}
// One member's card in the traffic summary (Figma 3343:22637).
function HandoverMemberCard({memberId,name,role,summary:c,account,missing}:{memberId?:string;name:string;role:string;summary?:MemberCompletion;account:string;missing?:string}){
 // Cards open closed: the header says whose summary it is, the arrow opens it. Yosi, 11.10.
 const [open,setOpen]=useState(false);
 return <section className={'handover-member'+(open?'':' is-collapsed')}>{memberId&&<span className="handover-member-avatar"><Avatar id={memberUser(memberId) as UserId}/></span>}<div className="handover-member-body">
  <button type="button" className="handover-member-toggle" aria-expanded={open} aria-label={(open?'סגירת':'פתיחת')+' הסיכום של '+name} onClick={()=>setOpen(v=>!v)}>{open?<ChevronUp size={22} strokeWidth={1.8}/>:<ChevronDown size={22} strokeWidth={1.8}/>}</button>
  <h4>סיכום ביצוע של {name} · {personRole(role)}</h4>
  {!open?null:c?<><div className="handover-item"><strong>מה עשיתי?</strong><p>{c.performed}</p></div>
   <div className="handover-item"><strong>מה שלחתי?</strong><p>{c.sent&&<>{c.sent}<br/></>}{c.sentAt||!c.approval?'נשלח ל'+account+', תקציבאי/ת  ·  '+summaryStamp(c.sentAt||c.savedAt).replace(' · ',' ·  '):'טרם נשלח'}</p></div>
   {c.links&&<div className="handover-item"><strong>חומרים מצורפים ולינקים</strong><SummaryFileList links={c.links}/></div>}</>:<p className="handover-missing">{missing}</p>}
 </div></section>;
}
function CompletionForm({brief:b,members,onClose,onFinish}:{brief:Brief;members:Member[];onClose:()=>void;onFinish:(fields:{performed:string;sent:string;links:string;notes:string},confirmed:boolean)=>void}){
 const [notes,setNotes]=useState(''),[confirmed,setConfirmed]=useState(false),[viewing,setViewing]=useState<string|null>(null);
 const summaries=currentMemberSummaries(b),missing=b.roles.filter(r=>!summaries.some(c=>c.role===r));
 const waitingApproval=!b.studioReview&&approvalRoles(b).some(r=>b.approvals?.[r])?approvalsPending(b):[];
 const blocked=waitingApproval.length?'הביצוע ממתין לאישור: '+waitingApproval.map(r=>'אישור '+personRole(r)).join(' · ')+'. המסירה תתאפשר אחרי שכל הגורמים המאשרים יאשרו.':b.studioReview&&b.studioReview.status!=='approved'?'הביצוע ממתין לאישור ארט. יש לקבל אישור לפני המסירה להתקציבאי/ת.':b.frozen?'הבריף מוקפא. יש להסיר את ההקפאה לפני סיום הביצוע.':b.revision?'קיים עדכון שטרם הושלם. יש להשלים את הטיפול בו לפני סיום הביצוע.':!summaries.length?'טרם הוגשו סיכומי ביצוע. יש לקבל סיכום מהצוות לפני המסירה. החוסר יצוין גם בסיכום שיועבר להתקציבאי/ת.':'';
 const lockRef=useLockedHeight();
 const traffic=briefTraffic(b),account=USERS[briefAccount(b)]?.full.split(' ')[0]||'';
 const fileList=(links:string)=><ul className="summary-files">{links.split('\n').filter(Boolean).map((link,i)=>{const text=summaryFileLabel(link),isLink=text!==summaryFileName(link),href=/^(https?:)?\/\//.test(link)||link.startsWith('/')?link:undefined;return <li key={i} title={link}><SummaryFileIcon link={link}/>{href?<a className={'summary-file-name'+(isLink?' is-link':'')} href={href} target="_blank" rel="noreferrer">{text}</a>:<span className="summary-file-name">{text}</span>}</li>;})}</ul>;
 // Figma ASSETS "סיכום וסגירת בריף": member rows (closed), traffic notes, close / cancel.
 return <><HandoverCard label="סיכום וסגירת בריף" onClose={onClose}>
  <HandoverHead b={b} action="סיכום וסגירת בריף"/>
  <form className="nhv-form" onSubmit={e=>{e.preventDefault();onFinish({...teamCompletionFields(b,members),notes},confirmed||missing.length===0);}}>
   <div className="nbw-scroll nhv-scroll">
    {blocked&&<div className="task-notice is-missing"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/>{blocked}</div>}
    {b.roles.map(role=>{const c=summaries.find(c=>c.role===role),id=b.assignees[role];const name=members.find(m=>m.id===id)?.name||'טרם שובץ';
     const why=!c?(summaryNeedsConfirmation(b,role)?'נדרש אישור או עדכון הסיכום':memberSummaryFor(b,role)?.approval?.status==='pending'?'הסיכום ממתין לאישור':roleStatus(b,role)==='done'?'סומן סיימתי, אך טרם הוגש סיכום ביצוע':'טרם הוגש סיכום ביצוע'):'';
     return <HandoverRow key={role} memberId={id} name={name} role={role} summary={c} account={account} missing={why}/>;})}
    <section className="nhv-sec"><h3>הערות טראפיק</h3><textarea className="nhv-textarea" aria-label="הערות טראפיק" placeholder="הערות להמשך טיפול להתקציבאי/ת…" value={notes} onChange={e=>setNotes(e.target.value)}/></section>
    {[...new Map(summaries.filter(c=>c.approval?.status==='approved').map(c=>[c.approval!.role+'|'+c.approval!.reviewer,c])).values()].map(c=><SummaryApprovalLine key={c.approval!.role} summary={c} members={members}/>)}
    {missing.length>0&&<label className="completion-confirm"><Checkbox checked={confirmed} onCheckedChange={v=>setConfirmed(v===true)}/><span>בדקתי את הסיכומים ואת החוסרים ואני {addressesAsFemale(USERS[traffic]?.full||'',traffic)?'מאשרת':'מאשר'} סגירה ומסירה להתקציבאי/ת</span></label>}
   </div>
   <div className="nbw-actions"><button type="submit" className="nbw-btn nbw-primary" disabled={!!blocked||missing.length>0&&!confirmed}>סגירת הבריף</button><button type="button" className="nbw-btn nbw-dark" onClick={onClose}>ביטול</button></div>
  </form>
 </HandoverCard>
 {viewing&&<MemberCompletionView brief={b} role={viewing} members={members} onEdit={()=>setViewing(null)} onClose={()=>setViewing(null)}/>}
 </>;
}
function SummaryLinks({value}:{value:string}){
 return <div className="summary-links">{value.trim()?value.split('\n').map((line,i)=><div key={i}>{line.startsWith('/')?<SafeLink value={line}/>:line.split(/(https?:\/\/[^\s<>]+)/g).map((part,j)=>/^https?:\/\//.test(part)?<SafeLink key={j} value={part}/>:<span key={j}>{part}</span>)}</div>):'לא צורפו קישורים לתוצרים'}</div>;
}
function CompletionFields({completion:c,recipient,hideNotes=false,teamLabel='הצוותים שעבדו'}:{completion:Pick<Completion,'team'|'performed'|'sent'|'notes'|'links'>;recipient?:string;hideNotes?:boolean;teamLabel?:string}){
 return <div className="round-summary-fields"><ReadField label={teamLabel} value={c.team||'לא תועד צוות בסיכום'}/><ReadField label="מה בוצע" value={c.performed||'טרם הוגש סיכום ביצוע'}/>{recipient&&<ReadField label="למי נשלחו התוצרים" value={recipient}/>}<ReadField label="מה נשלח ולמי" value={c.sent||'לא תועדה מסירת תוצרים'}/>{!hideNotes&&<ReadField label="הערות להמשך טיפול" value={c.notes||'לא נוספו הערות להמשך טיפול'}/>}<Field label="קישורים לתוצרים שנשלחו"><div className="read-field"><SummaryLinks value={c.links}/></div></Field></div>;
}
function CompactRoundSummary({brief:b,completion:c,recipient}:{brief:Brief;completion:Partial<Completion>;recipient?:string}){
 const rows=c.memberSummaries||[],clean=(v:string)=>conciseSummaryText(v,b);
 const notes=clean(c.notes||''),links=[...new Set((rows.length?rows.map(r=>r.links).join('\n'):c.links||'').split('\n').map(x=>x.trim()).filter(Boolean))].join('\n');
 const sent=rows.length?rows.map(r=>r.sent).join(' '):c.sent||'';
 return <div className="compact-round-summary">{rows.length?rows.map(r=><div className="compact-member-summary" key={r.memberId+'-'+r.role}><strong>{r.role} · {r.name}</strong><p>{clean(r.performed)}</p>{r.sent.trim()&&<p><b>נמסר:</b> {clean(r.sent)}</p>}</div>):<>{c.team&&<p className="compact-summary-team"><strong>{c.team}</strong></p>}{c.performed&&<p>{clean(c.performed)}</p>}{c.sent&&<p><strong>נמסר:</strong> {clean(c.sent)}</p>}</>}<div className="compact-summary-footer">{recipient&&!sent.includes(recipient)&&<p><strong>הועבר ל:</strong> {recipient}</p>}{notes&&notes!=='סבב לדוגמה למצגת.'&&<p><strong>להמשך:</strong> {notes}</p>}{links&&<SummaryLinks value={links}/>}</div></div>;
}
// Round history as tabs (one per round, the latest open): when the round started and ended, who worked and what
// they did (from each person's execution summary), what was sent, to whom and when, and the Traffic note.
function RoundHistory({brief:b,members=[]}:{brief:Brief;members?:Member[]}){
 const completed=roundCompletions(b),current=currentMemberSummaries(b);
 const unfinished=!completed.some(c=>c.round===b.round)&&(b.stage==='active'||current.length>0);
 const tabs=[...completed.map(c=>c.round),...(unfinished?[b.round]:[])];
 const [tab,setTab]=useState(tabs.at(-1)??0);
 if(!tabs.length)return <p className="round-history-empty">סיכומי הסבבים יופיעו כאן לאחר שמירת סיכומי העבודה.</p>;
 const round=tabs.includes(tab)?tab:tabs.at(-1)!;
 const two=(n:number)=>String(n).padStart(2,'0');
 // Every round's panel is laid out in the same grid cell, so the box keeps the height of the tallest round and
 // switching rounds never makes it jump (Yosi, 12.10).
 const panel=(round:number)=>{
 const c=completed.find(x=>x.round===round);
 const prev=completed.filter(x=>x.round<round).at(-1);
 const started=b.roundApprovals?.find(a=>a.round===round)?.approvedAt||prev?.finishedAt||(round===1?b.history[0]?.time:undefined);
 const rows=c?(c.memberSummaries||[]):current;
 const clean=(v:string)=>conciseSummaryText(v,b);
 const notes=c?clean(c.notes||''):'';
 const recipient=c?completionRecipient(b,c):'';
 const missing=c?[]:b.roles.filter(role=>!current.some(x=>x.role===role)).map(role=>personRole(role)+' · '+(members.find(m=>m.id===b.assignees[role])?.name||'טרם שובץ'));
  return <>
   <p className="round-history-dates"><span>נכנס לעבודה: {started?stampText(started):'לא תועד'}</span><span>{c?'הסתיים: '+stampText(c.finishedAt):b.frozen?'הבריף מוקפא':'בעבודה · ממתין לסיכום הטראפיק'}</span></p>
   {notes&&notes!=='סבב לדוגמה למצגת.'&&<section><h4>הערות הטראפיק</h4><p>{notes}</p></section>}
   {rows.length?rows.map(r=><section key={r.memberId+'-'+r.role}><h4>{personRole(r.role)}: {r.name}</h4><p>{clean(r.performed)||'לא תועד מה בוצע'}</p>{r.sent.trim()&&<p><span className="round-history-label">נשלח:</span> {clean(r.sent)}{r.savedAt?' · '+stampText(r.savedAt):''}</p>}{r.links.trim()&&<SummaryLinks value={r.links}/>}</section>):c?<section>{c.team&&<h4>{c.team}</h4>}<p>{clean(c.performed)||'לא תועד מה בוצע'}</p>{c.sent&&<p><span className="round-history-label">נשלח:</span> {clean(c.sent)}</p>}{c.links?.trim()&&<SummaryLinks value={c.links}/>}</section>:<p>טרם הוגשו סיכומי ביצוע בסבב הזה.</p>}
   {c&&recipient&&<p className="round-history-handover"><span className="round-history-label">הועבר ל:</span> {recipient} · {stampText(c.finishedAt)}</p>}
   {missing.length>0&&<p className="round-summary-status summary-missing-list">{missing.map(n=><span key={n} role="img" aria-label={'טרם הוגש סיכום · '+n} title="טרם הוגש סיכום"><span className="summary-missing-icon" aria-hidden="true"/>{n}</span>)}</p>}</>;};

 return <div className="round-history">
  <div className="round-history-top"><div className="round-history-tabs" role="tablist" aria-label="סבבי הבריף">{tabs.map(r=><button key={r} type="button" role="tab" aria-selected={r===round} onClick={()=>setTab(r)}>סבב {two(r)}</button>)}</div>
   <button type="button" className="round-history-folder" disabled aria-label={'כל החומרים שנשלחו בסבב '+round} title="כל החומרים שנשלחו בסבב · בקרוב"><span className="pastel-icon pastel-icon-folder" aria-hidden="true"/></button></div>
  <div className="round-history-body round-history-stack">{tabs.map(r=><div key={r} role="tabpanel" className="round-history-panel" aria-hidden={r!==round||undefined} data-on={r===round||undefined}>{panel(r)}</div>)}</div>
 </div>;
}
function BriefActivity({brief:b,data}:{brief:Brief;data:DemoState}){
 const events=(data.audit||[]).filter(e=>e.entity==='brief'&&e.entityId===String(b.id));
 if(!events.length)return null;
 return <SingleOpenDetails className="brief-audit"><summary>יומן שינויים בבריף ({events.length})</summary>{[...events].reverse().map(e=><SingleOpenDetails key={e.id}><summary>{e.actorName} · {e.action} · {new Date(e.time).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})}, {new Date(e.time).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})}</summary>{e.changes.map((c,i)=><div className="brief-audit-change" key={i}><strong>{c.field}</strong><div><small>לפני</small><p>{c.before||'לא הוגדר'}</p></div><div><small>אחרי</small><p>{c.after||'הוסר'}</p></div></div>)}</SingleOpenDetails>)}</SingleOpenDetails>;
}
function completionTime(b:Brief){return Date.parse(b.history.findLast(e=>e.text.includes('סגרה את הבריף'))?.time||b.completion?.finishedAt||'')||0;}
function CompletionSummary({brief:b,hideNotes=false,hideMetadata=false}:{brief:Brief;hideNotes?:boolean;hideMetadata?:boolean}){
 const c=b.completion;if(!c)return null;
 return <section className="completion-summary"><h3>סיכום ביצוע · סבב {c.round}</h3>{!hideMetadata&&<small>סוכם על ידי {USERS[c.authorId||'traffic'].full} · {stampText(c.finishedAt)}</small>}<CompactRoundSummary brief={b} completion={hideNotes?{...c,notes:''}:c} recipient={completionRecipient(b,c)}/></section>;
}

function UpdateReadForm({brief:b,role,onClose,onRead}:{role:string;brief:Brief;onClose:()=>void;onRead:()=>void}){
 return <ModalBox leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} title="הבריף עודכן - מה השתנה?" onClose={onClose}><div className="modal-scroll"><ReadField label="הבריף" value={displayBriefNumber(b)+' · '+b.client+' · '+b.title}/>{b.approvedUpdate?<><small>אושר על ידי מאיה · {stampText(b.approvedUpdate.approvedAt)}</small>{b.approvedUpdate.changes.map((c,i)=><section className="revision-diff" key={i}><h3>{c.label}</h3><ReadField label="לפני העדכון" value={c.before}/><ReadField label="אחרי העדכון" value={c.after}/></section>)}</>:<><p>פרטי הגרסה המעודכנת שאושרה לעבודה:</p><ReadField label="המשימה עכשיו" value={b.task}/><ReadField label={'ההנחיות ל'+role} value={b.roleTasks[role]||b.task}/><ReadField label="תוצרים נדרשים" value={b.deliverables}/><ReadField label="פרטים נוספים" value={customFieldText(b.customValues)}/>{!!b.approvers?.length&&<ReadField label="גורמים מאשרים" value={b.approvers?.join(' · ')||'לא נדרשו'}/>}<ReadField label="מועד הגשה" value={deadlineText(b.deadline)}/></>}{b.frozen&&<p className="feedback">הבריף עדיין מוקפא. אישור קריאה אינו אישור לחזור לעבודה.</p>}</div><div className="modal-actions"><button className="btn green" onClick={onRead}>קראתי והבנתי</button><button className="btn" onClick={onClose}>אקרא בהמשך</button></div></ModalBox>;
}

function DashboardRailPanels({viewer,enabled,inbox,assistant,mode,tab,onTab,onExpand,inboxCount,assistantCount}:{viewer:UserId;enabled:boolean;inbox:ReactNode;assistant:ReactNode;mode:'single'|'split';tab:'inbox'|'assistant';onTab:(tab:'inbox'|'assistant')=>void;onExpand:()=>void;inboxCount:number;assistantCount:number}){
 const root=useRef<HTMLDivElement>(null);
 const [layout,setLayout]=useState<Record<string,number>>({inbox:59,assistant:41});
 const [ready,setReady]=useState(false),[wide,setWide]=useState(false),[minimum,setMinimum]=useState({inbox:320,assistant:250});
 useEffect(()=>{const media=window.matchMedia('(min-width:851px)');const sync=()=>setWide(media.matches);sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync);},[]);
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('briefly-rail-heights-'+viewer)||'null');if(saved&&Number.isFinite(saved.inbox)&&Number.isFinite(saved.assistant))setLayout(saved);}catch{}setReady(true);},[viewer]);
 useEffect(()=>{
  if(!enabled||!wide||!ready||mode==='single'||!root.current)return;
  const node=root.current;
  const measure=()=>{
   const height=(selector:string,scrollSelector:string,floor:number)=>{
    const box=node.querySelector<HTMLElement>(selector),list=box?.querySelector<HTMLElement>(scrollSelector),first=list?.firstElementChild,heading=box?.querySelector('.v2-rail-heading');
    if(!box||!list||!first||!heading)return floor;
    const style=getComputedStyle(box),listStyle=getComputedStyle(list);
    const expanded=[...list.querySelectorAll<HTMLElement>(':scope > [data-expanded="true"]')];
    const cardHeight=Math.max(first.getBoundingClientRect().height,...expanded.map(card=>card.getBoundingClientRect().height));
    return Math.max(floor,Math.ceil(heading.getBoundingClientRect().height+cardHeight+(parseFloat(style.rowGap)||0)+(parseFloat(style.paddingTop)||0)+(parseFloat(style.paddingBottom)||0)+(parseFloat(style.borderTopWidth)||0)+(parseFloat(style.borderBottomWidth)||0)+(parseFloat(listStyle.paddingTop)||0)+(parseFloat(listStyle.paddingBottom)||0)+8));
   };
   const next={inbox:height('.inbox','.inbox-scroll',320),assistant:height('.assistant','.assistant-scroll',250)};
   setMinimum(previous=>previous.inbox===next.inbox&&previous.assistant===next.assistant?previous:next);
  };
  const observer=new ResizeObserver(measure);
  node.querySelectorAll('.inbox,.assistant,.v2-rail-heading,.inbox-scroll>:first-child,.assistant-scroll>:first-child,.inbox-scroll>[data-expanded="true"],.assistant-scroll>[data-expanded="true"]').forEach(el=>observer.observe(el));
  measure();return()=>observer.disconnect();
 },[enabled,wide,ready,inbox,assistant,mode]);
 if(!enabled||!wide||!ready)return <>{inbox}{assistant}</>;
 if(mode==='single')return <div className="dashboard-rail-tabbed"><div className="dashboard-rail-tabbar"><div role="tablist" aria-label="הודעות והתראות" className="dashboard-rail-tabs"><button type="button" role="tab" aria-selected={tab==='inbox'} onClick={()=>onTab('inbox')}><span className="dashboard-tab-icon"><V2Icon kind="bell"/>{inboxCount>0&&<i>{inboxCount>99?'99+':inboxCount}</i>}</span><span>הודעות להתייחסות</span></button><button type="button" role="tab" aria-selected={tab==='assistant'} onClick={()=>onTab('assistant')}><span className="dashboard-tab-icon"><AssistantIcon/>{assistantCount>0&&<i>{assistantCount>99?'99+':assistantCount}</i>}</span><span>עדכונים ותזכורות</span></button></div><button type="button" className="dashboard-rail-expand" aria-label="חזרה לתצוגת שתי התיבות" title="חזרה לתצוגת שתי התיבות" onClick={onExpand}><img src="/rail-icons/collapse.svg" alt=""/></button></div><div className="dashboard-rail-tab-content" role="tabpanel">{tab==='inbox'?inbox:assistant}</div></div>;
 return <div className="dashboard-rail-panels" ref={root} style={{minHeight:minimum.inbox+minimum.assistant+30}}><ResizablePanelGroup orientation="vertical" defaultLayout={layout} onLayoutChanged={next=>{setLayout(next);try{localStorage.setItem('briefly-rail-heights-'+viewer,JSON.stringify(next));}catch{}}}><ResizablePanel id="inbox" minSize={minimum.inbox+'px'}>{inbox}</ResizablePanel><ResizableHandle withHandle className="dashboard-rail-handle" aria-label="שינוי גובה תיבות ההודעות והעדכונים" title="מזיז לי!"/><ResizablePanel id="assistant" minSize={minimum.assistant+'px'}>{assistant}</ResizablePanel></ResizablePanelGroup></div>;
}

function WorkspacePanes({enabled,narrow,selected,traffic,children}:{enabled:boolean;narrow:boolean;selected:boolean;traffic:boolean;children:ReactNode}){
 const [small,setSmall]=useState(false),[ready,setReady]=useState(false);
 const [layouts,setLayouts]=useState<Record<string,Record<string,number>>>({horizontal:{brief:65,chat:35},vertical:{brief:60,chat:40}});
 useEffect(()=>{const media=window.matchMedia('(max-width:740px)');const sync=()=>setSmall(media.matches);sync();media.addEventListener('change',sync);try{const stored=JSON.parse(localStorage.getItem(traffic?'briefly-pane-layout-traffic':'briefly-pane-layout')||(!traffic&&localStorage.getItem('briefly-art-pane-layout'))||'null');if(stored&&['horizontal','vertical'].every(k=>Number.isFinite(stored[k]?.brief)&&Number.isFinite(stored[k]?.chat)))setLayouts(stored);else if(traffic){const chat=Math.min(45,Math.max(25,396/(window.innerWidth-84)*100));setLayouts({horizontal:{brief:100-chat,chat},vertical:{brief:60,chat:40}});}}catch{}setReady(true);return()=>media.removeEventListener('change',sync);},[traffic]);
 if(!enabled||!ready||traffic&&small)return <div className={'workspace-body '+(selected?'brief-view':'')}>{children}</div>;
 const orientation=narrow||small?'vertical':'horizontal',panes=Children.toArray(children);
 // The brief and its chat sit side by side at fixed widths, like the dashboard and its rail; they are not resizable.
 return <div className={'pane-workspace pane-fixed '+(orientation==='vertical'?'pane-stack':'pane-side')}><div className="pane-brief">{panes[0]}</div><div className="pane-chat">{panes[1]}</div></div>;
}

function StudioReviewForm({brief:b,canDecide,onClose,onDecision}:{brief:Brief;canDecide:boolean;onClose:()=>void;onDecision:(decision:'approved'|'changes',note:string)=>void}){
 const [note,setNote]=useState(''),[error,setError]=useState('');const r=b.studioReview;if(!r)return null;const actionable=canDecide&&r.status==='pending'&&!b.frozen;const writingCorrections=note.trim().length>0;
 return <ModalBox leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} title="סיכום ביצוע לאישור" onClose={onClose}><div className="modal-scroll"><ReadField label="הבריף" value={displayBriefNumber(b)+' · '+b.client+' · '+b.title}/><ReadField label="מה בוצע?" value={r.performed}/><Field label="חומרים לבדיקת הארט"><SafeLink value={r.materials}/></Field><Field label="קבצים מצורפים"><div className="review-attachments">{r.attachments.map(a=><a key={a.url} href={a.url} download className="material-link"><Paperclip size={16}/>{a.name}</a>)}</div></Field>{r.feedback&&<ReadField label="הערות מהבדיקה הקודמת" value={r.feedback}/>}<ReadField label="סטטוס הבדיקה" value={r.status==='pending'?'ממתין לאישור '+(USERS[memberUser(r.reviewer)]?.full||'הגורם המאשר'):r.status==='approved'?'הביצוע אושר על ידי '+(USERS[memberUser(r.reviewer)]?.full||'הגורם המאשר'):'נשלחו תיקונים'}/>{b.frozen&&<p className="feedback">הבריף מוקפא. לא ניתן לאשר ביצוע בזמן ההקפאה.</p>}{actionable&&<label>הערות ותיקונים<Textarea value={note} onChange={e=>{setNote(e.target.value);setError('');}} rows={4} placeholder="פרט מה צריך לשנות או לתקן…"/></label>}{error&&<p className="error" role="alert">{error}</p>}</div><div className={'modal-actions studio-review-actions '+(actionable?'multiple':'')}>{actionable&&<><button className={writingCorrections?'btn review-approval-muted':'btn green'} disabled={writingCorrections} onClick={()=>onDecision('approved','')}>אישור הביצוע</button><button className={writingCorrections?'btn green':'btn'} onClick={()=>{if(!note.trim()){setError('יש לפרט את התיקונים הנדרשים לפני השליחה.');return;}onDecision('changes',note);}}>שליחת הערות לתיקון</button></>}</div></ModalBox>;
}

function ReturnInstructionsForm({brief,onClose,onSave}:{brief:Brief;onClose:()=>void;onSave:(note:string)=>void}){
 const initial=returnInstructions(brief),[note,setNote]=useState(initial);
 return <ModalBox leading={<ClientLogoBadge client={brief.client} logo={CLIENT_LOGOS[brief.client]}/>} title="החזרה להשלמות" onClose={onClose}><form className="modal-form" onSubmit={e=>{e.preventDefault();if(note.trim())onSave(note);}}><div className="modal-scroll"><ReadField label="הבריף" value={displayBriefNumber(brief)+' · '+brief.client+' · '+brief.title}/><ReadField label="התקציבאי/ת האחראי" value={USERS[briefAccount(brief)].full}/><label>מה צריך להשלים? *<Textarea required value={note} onChange={e=>setNote(e.target.value)} rows={5}/></label><p>עדכון הדרישות יישלח להתקציבאי/ת ויישמר בצ׳אט ובהיסטוריית הבריף.</p></div><div className="modal-actions"><button className="btn green" type="submit" disabled={!note.trim()||note.trim()===initial.trim()}>עדכון ושליחה להתקציבאי/ת</button><ReturnSentStamp brief={brief} className="return-sent-footer"/></div></form></ModalBox>;
}

function FreezeForm({brief,onClose,onSave,onUnfreeze,onReview}:{brief:Brief;onClose:()=>void;onSave:(note:string)=>void;onUnfreeze:()=>void;onReview:()=>void}){
 const initial=freezeFormValues(brief.freezeReason),[reason,setReason]=useState(initial.reason),[required,setRequired]=useState(initial.required);
 const note='סיבת ההקפאה: '+reason.trim()+(required.trim()?'\nמה נדרש: '+required.trim():'');
 const actions=brief.frozen?<><button className="btn green" onClick={onUnfreeze}>ביטול ההקפאה</button><button className="btn" disabled={!reason.trim()} onClick={()=>onSave(note)}>שמירת ההנחיות</button>{brief.revision?.status==='pending'&&<button className="btn" onClick={onReview}>בדיקת העדכון שנשלח</button>}</>
  :<button className="btn green" disabled={!reason.trim()} onClick={()=>onSave(note)}>הקפאת הבריף</button>;
 return <ModalBox workflowForm="none" className="task-card-modal completion-modal" title={brief.frozen?'הבריף מוקפא':'הקפאת הבריף'} subtitle={brief.client+' · '+brief.title} leading={<ClientLogoBadge client={brief.client} logo={CLIENT_LOGOS[brief.client]}/>} actions={actions} onClose={onClose}>
  <div className="modal-scroll">
   {brief.frozen&&<div className="task-notice is-frozen"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/><BriefEventStamp brief={brief} kind="freeze"/></div>}
   {brief.revision?.status==='pending'&&<div className="task-notice is-missing"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/>התקבל עדכון לבדיקה. ביטול ההקפאה אינו מאשר את העדכון.</div>}
   <label className="pastel-field"><span className="pastel-field-label">סיבת ההקפאה *</span><Textarea value={reason} onChange={e=>setReason(e.target.value)} rows={3}/></label>
   <label className="pastel-field"><span className="pastel-field-label">מה נדרש כדי להתקדם?</span><Textarea value={required} onChange={e=>setRequired(e.target.value)} rows={3}/></label>
   <div className="pastel-field"><span className="pastel-field-label">מה יקרה בהמשך</span><div className="pastel-field-box">{brief.frozen?'הבריף יחזור לסטטוס הקודם שלו והצוותים יוכלו להמשיך לעבוד.':'העבודה תיעצר אצל הצוותים והבריף יישאר בסטטוס הנוכחי. התקציבאי/ת יקבל את הסיבה ומה נדרש, ויוכל לערוך את הבריף ולשלוח אותו מחדש.'}</div></div>
  </div>
 </ModalBox>;
}
function FreezeInfo({brief,canEdit,onClose,onEdit}:{brief:Brief;canEdit:boolean;onClose:()=>void;onEdit:()=>void}){
 const v=freezeFormValues(brief.freezeReason);
 return <ModalBox workflowForm="none" className="task-card-modal completion-modal" title="הבריף מוקפא" subtitle={brief.client+' · '+brief.title} leading={<ClientLogoBadge client={brief.client} logo={CLIENT_LOGOS[brief.client]}/>} actions={canEdit?<button className="btn green" onClick={onEdit}>עריכת הבריף ושליחה מחדש</button>:undefined} onClose={onClose}>
  <div className="modal-scroll">
   <div className="task-notice is-frozen"><span className="pastel-icon pastel-icon-info" aria-hidden="true"/><BriefEventStamp brief={brief} kind="freeze"/></div>
   <div className="pastel-field"><span className="pastel-field-label">סיבת ההקפאה</span><div className="pastel-field-box">{v.reason||'לא תועדה סיבת ההקפאה. יש לפנות לטראפיק לבירור.'}</div></div>
   {v.required&&<div className="pastel-field"><span className="pastel-field-label">מה נדרש כדי להתקדם</span><div className="pastel-field-box">{v.required}</div></div>}
   {brief.revision?.feedback&&<div className="pastel-field"><span className="pastel-field-label">תיקונים נוספים שנדרשו</span><div className="pastel-field-box">{brief.revision.feedback}</div></div>}
   <div className="pastel-field"><span className="pastel-field-label">מה יקרה בהמשך</span><div className="pastel-field-box">העבודה מושהית. אחרי העריכה הבריף יישלח לטראפיק לבדיקה, והיא תחליט אם לבטל את ההקפאה.</div></div>
  </div>
 </ModalBox>;
}

function approverText(b:Brief,data:DemoState){return (b.approvers||[]).filter(r=>r!=='תקציבאי/ת').map(role=>{const id=b.approverAssignments?.[role];return personRole(role)+': '+(data.members.find(m=>m.id===id)?.name||(USERS[id as UserId]?.full||'טרם שובץ'));}).join(' · ')||'לא נדרשו גורמים מאשרים';}
function ApproverFields({roles,data,assign,onChange,trafficOwner}:{trafficOwner:TrafficId;roles:string[];data:DemoState;assign:Record<string,string>;onChange:(a:Record<string,string>)=>void}){const [picker,setPicker]=useState<string|null>(null);if(!roles.length)return null;return <section className="approver-fields"><h3>שיבוץ גורמים מאשרים</h3>{roles.map(role=><Field key={role} label={role}>{['תקציבאי/ת','טראפיק'].includes(role)?<MenuSelect aria-label={'גורם מאשר · '+role} value={assign['approval:'+role]||''} onChange={e=>onChange({...assign,['approval:'+role]:e.target.value})}><option value="">בחירת גורם מאשר</option>{(role==='טראפיק'?[trafficOwner]:ACCOUNTS).map(id=><option key={id} value={id}>{USERS[id].full}</option>)}</MenuSelect>:<button className="picker-field" onClick={()=>setPicker(role)}>{data.members.find(m=>m.id===assign['approval:'+role])?.name||'בחירת גורם מאשר'}<ChevronDown size={16}/></button>}</Field>)}{picker&&<StaffPicker role={picker} data={data} onClose={()=>setPicker(null)} onSelect={id=>{onChange({...assign,['approval:'+picker]:id});setPicker(null);}}/>}</section>}

function TrafficTransferForm({brief,onClose,onTransfer}:{brief:Brief;onClose:()=>void;onTransfer:(id:TrafficId)=>void}){
 const [target,setTarget]=useState(TRAFFICS.find(id=>id!==briefTraffic(brief))||'');
 return <ModalBox leading={<ClientLogoBadge client={brief.client} logo={CLIENT_LOGOS[brief.client]}/>} title="העברת בריף לטראפיקית" onClose={onClose}><div className="modal-scroll"><ReadField label="הבריף" value={displayBriefNumber(brief)+' · '+brief.client+' · '+brief.title}/><ReadField label="הטראפיקית הנוכחית" value={USERS[briefTraffic(brief)].full}/><label>העברה אל<MenuSelect aria-label="הטראפיקית החדשה" value={target} onChange={e=>setTarget(e.target.value)}>{TRAFFICS.filter(id=>id!==briefTraffic(brief)).map(id=><option key={id} value={id}>{USERS[id].full}</option>)}</MenuSelect></label><p>העברת הבריף הזה בלבד. הצוותים, הסטטוס, הסיכומים והשיחה נשמרים. השיוך החדש יישמר גם בסבבים הבאים; בריפים חדשים של הלקוח ימשיכו להגיע לטראפיקית הקבועה שלו.</p></div><div className="modal-actions"><button className="btn green" disabled={!target} onClick={()=>onTransfer(target)}>העברת הבריף</button></div></ModalBox>;
}

function AccountTransferForm({brief,owners,onClose,onTransfer}:{owners:AccountId[];brief:Brief;onClose:()=>void;onTransfer:(id:AccountId)=>void}){
 const eligible=owners.filter(id=>id!==briefAccount(brief)&&accountClients(id).includes(brief.client));const [target,setTarget]=useState<AccountId>(eligible[0]||'');
 return <ModalBox leading={<ClientLogoBadge client={brief.client} logo={CLIENT_LOGOS[brief.client]}/>} title="שינוי שיבוץ תקציבאי/ת" onClose={onClose}><div className="modal-scroll"><ReadField label="הבריף" value={displayBriefNumber(brief)+' · '+brief.client+' · '+brief.title}/><ReadField label="התקציבאי/ת הנוכחי" value={USERS[briefAccount(brief)].full}/><label>העברה אל<MenuSelect aria-label="התקציבאי/ת החדש" value={target} onChange={e=>setTarget(e.target.value as AccountId)}>{eligible.map(id=><option key={id} value={id}>{USERS[id].full}</option>)}</MenuSelect></label><p>הבריף יופיע אצל התקציבאי/ת החדש באותה תיקייה ובאותו סטטוס. העבודה, הסיכומים והשיחה יישמרו.{(brief.parentId||brief.splitIds?.length)?' גם הבריפים המקושרים יעברו יחד.':''}</p></div><div className="modal-actions"><button className="btn green" disabled={!target} onClick={()=>onTransfer(target)}>העברת הבריף</button></div></ModalBox>;
}

// The approved traffic summary, read as it was handed over (Figma 3306:571); traffic can still edit its notes.
// Summary views in the wizard card language (Figma ASSETS "סיכום ביצוע" / "סיכום וסגירת בריף", Yosi 25.10):
// red "title - action" header with the client logo, member summaries as grey accordion rows, a drawer with
// "מה נעשה / מה נשלח / קבצים שנשלחו", the traffic notes box, and 32px r8 buttons.
function HandoverHead({b,action}:{b:Brief;action:string}){const meta=rowMeta(b),logo=CLIENT_LOGOS[b.client];
 return <header className="nbw-head"><div className="nbw-head-brief"><span className="nbw-logo">{logo?<img src={'/client-logos/'+logo} alt=""/>:<span>{b.client.slice(0,1)}</span>}</span><div className="nbw-head-text"><h2>{b.title} · {action}</h2><p>מס {displayBriefNumber(b)} · {`${meta.dept} · ${meta.action}`.replace(/AI/g,'AI\u200F')}</p></div></div></header>;}
function HandoverRow({memberId,name,role,summary:c,account,missing,defaultOpen=false}:{memberId?:string;name:string;role:string;summary?:MemberCompletion;account:string;missing?:string;defaultOpen?:boolean}){
 const [open,setOpen]=useState(defaultOpen);
 const stamp=c?(c.sentAt||!c.approval?'נשלח ל'+account+', תקציבאי/ת · '+summaryStamp(c.sentAt||c.savedAt):'טרם נשלח'):(missing||'טרם הוגש סיכום ביצוע');
 const links=(c?.links||'').split('\n').filter(Boolean);
 // No summary yet: a soft-red row with "!" instead of the arrow, nothing to open (Yosi, 25.10).
 if(!c)return <section className="nhv-row is-missing" aria-label={'חסר סיכום · '+name}><div className="nhv-row-head">{memberId&&<span className="nhv-avatar"><Avatar id={memberUser(memberId) as UserId}/></span>}<span className="nhv-row-text"><strong>סיכום ביצוע של {name}, {personRole(role)}</strong><small>{missing||'טרם הוגש סיכום ביצוע'}</small></span><span className="nhv-warn" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#fff"/><path d="M10 5.6v5.2" stroke="#666" strokeWidth="2" strokeLinecap="round"/><circle cx="10" cy="14.2" r="1.25" fill="#666"/></svg></span></div></section>;
 return <section className={'nhv-row'+(open?' is-open':'')}>
  <button type="button" className="nhv-row-head" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{memberId&&<span className="nhv-avatar"><Avatar id={memberUser(memberId) as UserId}/></span>}<span className="nhv-row-text"><strong>סיכום ביצוע של {name}, {personRole(role)}</strong><small>{stamp}</small></span><span className="nhv-chev" aria-hidden="true">{open?<ChevronUp size={20} strokeWidth={1.5}/>:<ChevronDown size={20} strokeWidth={1.5}/>}</span></button>
  {open&&<div className="nhv-drawer">{c?<><p><b>מה נעשה:</b> {c.performed||'—'}</p><p><b>מה נשלח:</b> {c.sent||'—'}</p>{links.length>0&&<div className="nhv-files"><b>קבצים שנשלחו:</b><span>{links.map((l,i)=>{const text=summaryFileLabel(l),href=/^(https?:)?\/\//.test(l)||l.startsWith('/')?l:undefined;return href?<a key={i} className="nhv-chip" href={href} target="_blank" rel="noreferrer">{text}{text!==summaryFileName(l)?' ↗':''}</a>:<span key={i} className="nhv-chip">{text}</span>;})}</span></div>}</>:<p className="nhv-missing">{missing||'טרם הוגש סיכום ביצוע'}</p>}</div>}
 </section>;
}
function HandoverCard({children,onClose,label}:{children:ReactNode;onClose:()=>void;label:string}){
 const node=<div className="nbw-backdrop nhv" dir="rtl" lang="he" onPointerDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="nbw-card nhv-card" role="dialog" aria-modal="true" aria-label={label}><WizardToolsV2 onClose={onClose}/>{children}</div></div>;
 return typeof document!=='undefined'?createPortal(node,document.body):node;
}
function ApprovedCompletionDialog({brief:b,canEdit,onClose,onSave}:{brief:Brief;canEdit:boolean;onClose:()=>void;onSave:(notes:string)=>void}){
 const c=b.completion;const [notes,setNotes]=useState(c?.notes||'');
 const author=(c?.authorId||briefTraffic(b)) as UserId,account=(c?.recipientName||USERS[briefAccount(b)]?.full||'').split(' ')[0];
 const rows=c?.memberSummaries||[];
 return <HandoverCard label="סיכום ביצוע" onClose={onClose}>
  <HandoverHead b={b} action="סיכום ביצוע"/>
  <div className="nbw-scroll nhv-scroll">
   <section className="nhv-notes"><span className="nhv-avatar"><Avatar id={author}/></span><div className="nhv-notes-body"><strong>הערות טראפיק</strong>{canEdit?<textarea aria-label="הערות טראפיק" placeholder="הערות להמשך טיפול להתקציבאי/ת…" value={notes} onChange={e=>setNotes(e.target.value)}/>:<p>{c?.notes||'לא נוספו הערות'}</p>}<small>נסגר ונשלח ל{account}, תקציבאי/ת · {summaryStamp(new Date(completionTime(b)).toISOString())}</small></div></section>
   {rows.length?rows.map((r,i)=><HandoverRow key={r.memberId+'-'+r.role} memberId={r.memberId} name={r.name} role={r.role} summary={r} account={account} defaultOpen={i===0}/>):c&&<HandoverRow name={c.team||'הצוות'} role="" summary={{performed:c.performed,sent:c.sent,links:c.links} as MemberCompletion} account={account} defaultOpen/>}
   {[...new Map(rows.filter(r=>r.approval?.status==='approved').map(r=>[r.approval!.role+'|'+r.approval!.reviewer,r])).values()].map(r=><SummaryApprovalLine key={r.approval!.role} summary={r} members={[]}/>)}
  </div>
  {canEdit&&notes.trim()!==(c?.notes||'')&&<div className="nbw-actions"><button type="button" className="nbw-btn nbw-primary" onClick={()=>onSave(notes)}>שמירת ההערות</button><button type="button" className="nbw-btn nbw-dark" onClick={onClose}>ביטול</button></div>}
 </HandoverCard>;
}
function CustomFormFields({brief:b,onChange,placement='bottom'}:{placement?:BriefFieldPlacement;brief:Brief;onChange:(values:Record<string,string>)=>void}){const fields=customBriefFields(b.department).filter(f=>(f.placement||'bottom')===placement);if(!fields.length)return null;return <fieldset className="custom-brief-fields"><legend>פרטים נוספים</legend>{fields.map(f=>{const value=b.customValues?.[f.id]||'',set=(value:string)=>onChange({...b.customValues,[f.id]:value});return <label key={f.id}>{f.label}{f.required?' *':''}{f.help&&<small className="custom-field-help">{f.help}</small>}{f.type==='textarea'?<Textarea required={f.required} value={value} onChange={e=>set(e.target.value)} rows={3}/>:f.type==='select'?<MenuSelect required={f.required} value={value} onChange={e=>set(e.target.value)}><option value="">בחירה</option>{f.options.map(o=><option key={o}>{o}</option>)}</MenuSelect>:<Input required={f.required} type={f.type} step={f.type==='number'?'any':undefined} value={value} onChange={e=>set(e.target.value)}/>}</label>;})}</fieldset>;}

export function WorkflowFormPreview({kind,data,previewDepartment='creative'}:{kind:string;data:DemoState;previewDepartment?:Department}){
 const [notice,setNotice]=useState('');
 const done=()=>setNotice('זו תצוגה מקדימה. הפעולה בפועל מתבצעת מתוך הבריף.');
 const source=data.briefs.find(b=>b.stage==='active'&&b.department==='creative'&&!b.splitIds?.length)||data.briefs[0]||newBrief(0);
 const b={...source,revision:undefined,completionRequest:undefined,feedback:'',frozen:false};
 const request={text:'יש להשלים את מידות התוצרים, המסרים המאושרים וקישור לחומרים.',requestedBy:briefTraffic(b),requestedAt:new Date().toISOString()};
 const member=data.members.find(m=>Object.values(b.assignees).includes(m.id))||data.members[0];
 const completed=data.briefs.find(b=>b.stage==='completed'&&b.memberSummaries?.length)||b;
 let content:ReactNode;
 switch(kind){
 case 'brief': content=<BriefForm draft={{...newBrief(data.nextId),accountId:briefAccount(b),department:previewDepartment}} members={data.members} onClose={done} onSave={done} onSubmit={done}/>;break;
 case 'round':content=<BriefForm draft={{...b,stage:'draft',round:b.round+1,request:'סבב תיקונים',task:'',deliverables:'',previousSummary:b.task}} members={data.members} onClose={done} onSave={done} onSubmit={done}/>;break;
 case 'assign':content=<ReviewForm brief={{...b,stage:'pending',completionRequest:{...request,resubmittedAt:new Date().toISOString()}}} data={data} onClose={done} onApprove={done} onReturn={done}/>;break;
 case 'return':content=<ReturnInstructionsForm brief={{...b,stage:'returned',feedback:request.text,completionRequest:request}} onClose={done} onSave={done}/>;break;
 case 'freeze':content=<FreezeForm brief={b} onClose={done} onSave={done} onUnfreeze={done} onReview={done}/>;break;
 case 'complete':content=<CompletionForm brief={{...completed,stage:'active',revision:undefined,frozen:false}} members={data.members} onClose={done} onFinish={done}/>;break;
 case 'revision':content=<RevisionReview brief={{...b,revision:{status:'pending',approvalRequired:true,content:{...briefContent(b),task:b.task+'\nנדרשת גם התאמה לפורמט סטורי.'},feedback:'',submittedAt:new Date().toISOString()}}} data={data} onClose={done} onAction={done}/>;break;
 case 'summary':content=member?<div className="summary-composer-preview"><SummaryComposer brief={b} data={data} memberId={member.id} role={member.role} onCancel={done} onSend={done}/></div>:null;break;
 case 'read':content=<UpdateReadForm brief={{...b,approvedUpdate:{approvedAt:new Date().toISOString(),changes:[{label:'המשימה עכשיו',before:b.task,after:b.task+'\nנדרשת גם התאמה לפורמט סטורי.'}]}}} role={member?.role||'ארט'} onClose={done} onRead={done}/>;break;
 case 'approval':content=<StudioReviewForm brief={{...b,studioReview:{status:'pending',reviewer:member?.id||'',performed:b.background,materials:b.materials,attachments:[],feedback:'',submittedAt:new Date().toISOString()}}} canDecide onClose={done} onDecision={done}/>;break;
 case 'availability':content=member?<MemberForm member={member} onClose={done} onSave={done}/>:null;break;
 case 'transfer':content=<TrafficTransferForm brief={b} onClose={done} onTransfer={done}/>;break;
 case 'close':content=<ModalBox leading={<ClientLogoBadge client={b.client} logo={CLIENT_LOGOS[b.client]}/>} title="סגירה והמשך טיפול" onClose={done}><ReadField label="הבריף" value={b.client+' · '+b.title}/><p>לאחר סיום הביצוע ניתן לסגור את הבריף או לפתוח סבב המשך. מהארכיון אפשר להחזירו לטיפול.</p><div className="modal-actions"><button className="btn dark" onClick={done}>סגירת בריף</button><button className="btn" onClick={done}>המשך עבודה</button><button className="btn" onClick={done}>החזר להמשך עבודה</button></div></ModalBox>;break;
 default:content=<section className="workflow-message-preview"><h3>הודעות לאורך חיי הבריף</h3>{['שליחת בריף לאישור','אישור צוות ושיבוץ','החזרה להשלמות','שליחת עדכון לבריף','אישור עדכון והודעה לצוותים','הקפאה והפשרה','שינוי שיבוץ','התחלת וסיום עבודה','שמירת סיכום אישי','מסירה לתקציבאי/ת','בקשת תיקונים','סגירה ופתיחת סבב נוסף'].map(label=><div key={label}><strong>{label}</strong><p>תיעוד הפעולה נשמר בצ׳אט ובהיסטוריית הבריף.</p></div>)}<p>בנוסף קיימים צ׳אט אישי ובצוות הבריף, בקשות למענה ותזכורות לטיפול. אין שליחה במייל.</p></section>;
 }
 return <WorkflowEntryContext.Provider value={{formId:kind,department:previewDepartment,initial:b.workflowValues?.[kind]||{}}}><WorkflowPreviewContext.Provider value={true}>{content}{notice&&<p className="workflow-preview-notice" role="status">{notice}</p>}</WorkflowPreviewContext.Provider></WorkflowEntryContext.Provider>;
}
