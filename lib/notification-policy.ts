import {memberPlanDay,memberQueue} from './work-planning.ts';
import {trafficReminderVisible} from './traffic-reminders.ts';
import {priorityBucket,userRole, type Brief, type DemoState, type Message} from './briefly.ts';

// Role names as written in messages: 'קופי' rather than the team name.
const roleWord=(r:string)=>r==='קופירייטרים'?'קופי':r==='תקציבאי/ת'?'ניהול לקוח':r;

// One catalogue owns both the delivery rules and the user-facing specification.
export const NOTIFICATION_POLICY = [
 ['submitted','שליחת בריף / סבב לאישור','{actor} שלח/ה את הבריף לאישור הטראפיק.','טראפיק אחראית','התקבל בריף מ{actor}. יש לבדוק את הפרטים ולשבץ צוות.','עד צפייה ברשימת הממתינים; תזכורת עיכוב נשארת עד טיפול'],
 ['returned','החזרת בריף להשלמות','{actor} החזיר/ה את הבריף להשלמות: {detail}','ניהול לקוח אחראי','הבריף הוחזר להשלמות על ידי {actor}: {detail}','עד צפייה ברשימת הממתינים; תזכורת עיכוב נשארת עד שליחה חוזרת'],
 ['return-updated','עדכון דרישות להשלמות','{actor} עדכן/ה את הדרישות להשלמות: {detail}','ניהול לקוח אחראי','דרישות ההשלמה עודכנו: {detail}','עד שליחה חוזרת'],
 ['placement','בחירת צוות לפני אישור שיבוץ','{actor} בחר/ה צוות. הבריף ממתין לאישור השיבוץ.','טראפיק אחראית','הצוות נבחר. יש לקבוע את סדר העבודה ולאשר את השיבוץ.','עד אישור השיבוץ'],
 ['assigned','אישור שיבוץ והעברה לצוותים','{actor} אישר/ה את הבריף והעביר/ה אותו לטיפול הצוותים.','כל המבצעים המשובצים; ניהול לקוח ומאשרים לידיעה','קיבלת בריף חדש מ{actor}. יש לאשר את קבלת הבריף בתוך הבריף לפני תחילת העבודה.','מבצע: עד אישור קבלה; אחרים: עד הסרה'],
 ['receipt','אישור קבלת בריף','{actor} אישר/ה את קבלת הבריף.','טראפיק אחראית','{actor} אישר/ה את קבלת הבריף.','עד צפייה בבריף או הסרה'],
 ['work-started','התחלה / חידוש עבודה','{actor} התחיל/ה או חידש/ה עבודה בתפקיד {role}.','טראפיק, ניהול לקוח ויתר המבצעים באותו בריף עבודה','{actor} התחיל/ה או חידש/ה עבודה בתפקיד {role}.','עד שינוי מצב העבודה או הסרה'],
 ['work-paused','החזרת משימה להמתנה','{actor} החזיר/ה את המשימה בתפקיד {role} להמתנה.','טראפיק, ניהול לקוח ויתר המבצעים','המשימה של {actor} חזרה להמתנה.','עד שינוי מצב העבודה או הסרה'],
 ['work-finished','סימון סיום עבודה','{actor} סיים/ה עבודה בתפקיד {role}.','טראפיק, ניהול לקוח ויתר המבצעים','{actor} סיים/ה עבודה בתפקיד {role}.','עד שינוי מצב העבודה או הסרה'],
 ['summary','שמירה / עדכון סיכום אישי','{actor} שמר/ה סיכום ביצוע לתפקיד {role}. {detail}','טראפיק והמאשרים המשובצים','סיכום הביצוע של {actor} זמין לבדיקה.','עד אישור, עדכון סיכום או מסירה לניהול הלקוח'],
 ['ready','השלמת כל סיכומי הביצוע','כל אנשי הצוות סיימו והגישו סיכומי ביצוע.','טראפיק אחראית','כל סיכומי הביצוע הוגשו. יש לבדוק אישורים ולהעביר לניהול הלקוח.','עד מסירה או חזרה לביצוע'],
 ['review-requested','שליחת ביצוע לאישור / לבדיקה חוזרת','החומרים נשלחו לבדיקת {targetName}.','המאשר המשויך; טראפיק לידיעה','החומרים ממתינים לבדיקה שלך. יש לאשר או להחזיר לתיקונים.','עד החלטת המאשר'],
 ['corrections','החזרת ביצוע לתיקונים','{actor} החזיר/ה את הביצוע לתיקונים: {detail}','כל המבצעים באותו בריף; טראפיק וניהול לקוח','נשלחו תיקונים מ{actor}: {detail}','עד הגשה חוזרת לאישור'],
 ['review-approved','אישור הביצוע','{actor} אישר/ה את הביצוע. {detail}','טראפיק, ניהול לקוח והמבצעים','{actor} אישר/ה את הביצוע. {detail}','עד צפייה בבריף או הסרה'],
 ['revision-submitted','שליחת עדכון בריף לאישור','{actor} שלח/ה עדכון לבריף לאישור הטראפיק.','טראפיק אחראית','נשלח עדכון מ{actor}. יש לבדוק את השינויים ולאשר או להחזיר להשלמות.','עד החלטת הטראפיק'],
 ['revision-returned','החזרת עדכון להשלמות','{actor} החזיר/ה את עדכון הבריף להשלמות: {detail}','ניהול לקוח אחראי','עדכון הבריף הוחזר להשלמות: {detail}','עד שליחה חוזרת'],
 ['updated','אישור עדכון והפצתו','{actor} אישר/ה עדכון לבריף: {detail}','מבצעים, מאשרים וניהול לקוח','הבריף עודכן באישור {actor}: {detail}. יש לעיין בשינויים לפני המשך העבודה.','מבצע: עד אישור קריאה; אחרים: עד הסרה'],
 ['update-read','אישור קריאת עדכון','{actor} אישר/ה שקרא/ה את עדכון הבריף.','טראפיק אחראית','{actor} אישר/ה שקרא/ה את עדכון הבריף.','עד צפייה בבריף או הסרה'],
 ['frozen','הקפאת בריף','{actor} הקפיא/ה את הבריף. {detail}','כל המבצעים, המאשרים, ניהול הלקוח והטראפיק','הבריף הוקפא על ידי {actor}. יש לעצור פעולות בבריף. {detail}','עד הסרת הקפאה או הסרה אישית'],
 ['freeze-updated','עדכון הנחיות הקפאה','{actor} עדכן/ה את הנחיות ההקפאה: {detail}','כל המבצעים, המאשרים, ניהול הלקוח והטראפיק','הבריף עדיין מוקפא. הנחיות ההקפאה עודכנו: {detail}','עד הסרת הקפאה או הסרה אישית'],
 ['resumed','הסרת הקפאה','{actor} הסיר/ה את ההקפאה. הבריף חזר למצבו הקודם.','כל המבצעים, המאשרים, ניהול הלקוח והטראפיק','ההקפאה הוסרה על ידי {actor}. אפשר להמשיך בטיפול בהתאם לסטטוס הבריף.','עד תחילת עבודה, הקפאה חדשה או סגירה'],
 ['completed','סיכום הטראפיק ומסירה לניהול הלקוח','{actor} סיים/ה את הסבב והעביר/ה את החומרים והסיכום ל{targetName}.','ניהול לקוח אחראי; צוות ומאשרים לידיעה','הביצוע הסתיים והחומרים הועברו אליך. יש להמשיך טיפול מול הלקוח ולסגור או לפתוח סבב נוסף.','ניהול לקוח: עד צפייה ברשימת הביצועים; צוות: עד צפייה בבריף. תזכורת טיפול נשארת עד סגירה / סבב נוסף'],
 ['completion-notes','עדכון הערות בסיכום הטראפיק','{actor} עדכן/ה את הערות סיכום הביצוע: {detail}','ניהול לקוח אחראי','הערות הטראפיק בסיכום הביצוע עודכנו: {detail}','עד צפייה בבריף או הסרה'],
 ['closed','סגירה סופית וארכוב','{actor} סגר/ה את הבריף לאחר אישור הלקוח.','טראפיק, מבצעים ומאשרים בסבב האחרון','הבריף נסגר לאחר אישור הלקוח ונשמר בארכיון.','עד הסרה; אינו נעלם בגלל הארכוב'],
 ['restored','החזרה מהארכיון','{actor} החזיר/ה את הבריף מהארכיון לבריפים שבוצעו.','ניהול לקוח וטראפיק','הבריף הוחזר מהארכיון. טרם נפתח סבב עבודה חדש.','עד צפייה בבריף או הסרה'],
 ['round-opened','שמירת סבב המשך','{actor} פתח/ה טיוטת סבב {round}.','ניהול לקוח אחראי בלבד אם הפעולה נעשתה בשמה','נפתחה טיוטת סבב {round}. יש להשלים ולשלוח לאישור הטראפיק.','עד שליחת הסבב; צוות יקבל הודעה רק לאחר שיבוץ'],
 ['reassigned','החלפת מבצע','{actor} העביר/ה את תפקיד {role} מ{previousName} ל{targetName}.','המבצע היוצא והנכנס, יתר הצוות, הטראפיק וניהול הלקוח','תפקיד {role} הועבר מ{previousName} ל{targetName}.','נכנס: עד אישור קבלה; אחרים: עד הסרה'],
 ['approver-changed','החלפת גורם מאשר','{actor} שינה/תה את המאשר בתפקיד {role} מ{previousName} ל{targetName}.','המאשר הקודם והחדש; טראפיק, ניהול לקוח ומבצעים','הגורם המאשר בתפקיד {role} הוחלף ל{targetName}.','עד החלפה נוספת או הסרה'],
 ['traffic-changed','העברה בין טראפיקיות','{actor} העביר/ה את הטיפול בבריף מ{previousName} ל{targetName}.','טראפיק קודמת וחדשה, ניהול לקוח, מבצעים ומאשרים','הטראפיק האחראית לבריף היא כעת {targetName}.','עד העברה נוספת או הסרה'],
 ['account-changed','העברה בין אנשי ניהול לקוח / צוותי לקוח','{actor} העביר/ה את האחריות על הבריף מ{previousName} ל{targetName}.','ניהול לקוח קודם וחדש, טראפיק, מבצעים ומאשרים','ניהול הלקוח האחראי לבריף היא כעת {targetName}.','עד העברה נוספת או הסרה'],
 ['schedule','שינוי יום עבודה','{actor} שינה/תה את יום העבודה המתוכנן ל{detail}.','המבצעים והטראפיק האחראית','יום העבודה המתוכנן השתנה ל{detail}. מועד ההגשה לא השתנה.','עד צפייה ברשימת המשימות, שינוי תכנון נוסף או סיום הטיפול'],
 ['member-plan','שינוי שיבוץ ברשימת עובד','{actor} שינתה את השיבוץ ברשימת {targetName}: {detail}.','העובד שהשיבוץ ברשימתו השתנה והטראפיקית האחראית לבריף','{actor} שינתה את השיבוץ ברשימת {targetName}: {detail}.','עד שינוי שיבוץ נוסף או הסרה'],
 ['priority','שינוי סדר עדיפויות','{actor} שינה/תה את סדר העדיפויות של הבריף.','האדם שברשימתו הוזז הבריף במפורש; בשינוי כללי - המבצעים המשובצים','הטראפיק עדכנה את תעדוף הבריף ברשימת המשימות שלך למקום {position}.','עד שינוי סדר נוסף או הסרה'],
 ['traffic-reminder','תזכורת אישית יזומה מהטראפיק','ללא הודעת מערכת בצ׳אט','רק המאשר הממתין או המבצעים שסיכומם עדיין חסר','{actor} הטראפיק מבקשת להזכיר לך שהיא ממתינה לטיפולך {detail}.','עד השלמת הטיפול, תזכורת חדשה באותו נושא או הסרה אישית'],
 ['availability','שינוי זמינות / היעדרות של משתתף','עודכנה הזמינות של {targetName}: {detail}','טראפיק ומנהל הצוות האחראי','הזמינות של {targetName} השתנתה: {detail}. יש לבדוק את השיבוץ.','עד שינוי זמינות נוסף או הסרה'],
] as const;
export type NotificationType = typeof NOTIFICATION_POLICY[number][0];
type Event = {type:NotificationType;recipients:string[];scope?:string;values?:Record<string,string>;memberId?:string};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const unique=(ids:(string|undefined)[])=>[...new Set(ids.filter(Boolean) as string[])];

export function reconcileWorkflowNotifications(before:DemoState,after:DemoState,actor:string):DemoState{
 const users=after.organization?.users||[];
 const uid=(id:string)=>users.find(u=>u.id===id||u.memberId===id)?.id||id;
 const name=(id:string)=>users.find(u=>u.id===id||u.memberId===id)?.name||after.members.find(m=>m.id===id)?.name||id||'לא שובץ';
 const traffic=(b:Brief)=>b.trafficId||after.organization?.clients.find(c=>c.name===b.client)?.trafficId||'traffic';
 const account=(b:Brief)=>b.accountId||'account';
 const crew=(b:Brief)=>unique(Object.values(b.assignees)).map(uid);
 const reviewers=(b:Brief)=>unique([...Object.values(b.approverAssignments||{}),b.studioReview?.reviewer]).map(uid);
 const all=(b:Brief)=>unique([traffic(b),account(b),...crew(b),...reviewers(b)]);
 const status=(b:Brief,r:string)=>b.roleWork?.[r]||b.work;
 const time=new Date().toISOString();
 return {...after,briefs:after.briefs.map(b=>{
  const old=before.briefs.find(x=>x.id===b.id),events:Event[]=[];
  if(old){const ids=new Set(b.messages.map(m=>m.id));b={...b,messages:[...old.messages.filter(m=>!ids.has(m.id)),...b.messages]};}
  const add=(type:NotificationType,recipients:string[],values:Record<string,string>={},scope='',memberId?:string)=>events.push({type,recipients,values,scope,memberId});
  if(b.splitIds?.length)return b;
  // A summary sent from the chat carries its own messages; it replaces the generic finish and summary notices.
  const summarySenders=new Set(b.messages.filter(m=>(m.summaryRef||m.noticeContext?.type==='summary-approval')&&!old?.messages.some(x=>x.id===m.id)).map(m=>m.summaryRef?.memberId||m.noticeContext!.target||''));
  const transitioned=!old||old.stage!==b.stage||old.round!==b.round;
  if(b.stage==='pending'&&(transitioned||b.messages.some(m=>m.noticeContext?.type==='brief-approval'&&!old?.messages.some(x=>x.id===m.id))))add('submitted',[traffic(b)]);
  if(b.stage==='placement'&&old?.stage!=='placement')add('placement',[traffic(b)]);
  if(b.stage==='active'&&old&&['placement','pending'].includes(old.stage))add('assigned',all(b));
  if(b.stage==='returned'&&(old?.stage!=='returned'||old.feedback!==b.feedback))add(old?.stage==='returned'?'return-updated':'returned',[account(b)],{detail:b.feedback});
  if(b.round>(old?.round||b.round))add('round-opened',[account(b)]);
  if(old&&(b.frozen!==old.frozen||b.frozen&&b.freezeReason!==old.freezeReason))add(b.frozen?old!.frozen?'freeze-updated':'frozen':'resumed',all(b),{detail:b.freezeReason||''});
  if(b.revision?.status==='pending'&&(old?.revision?.submittedAt!==b.revision.submittedAt||old?.revision?.status!=='pending'))add('revision-submitted',[traffic(b)]);
  if(b.revision?.status==='returned'&&(old?.revision?.status!=='returned'||old.revision.feedback!==b.revision.feedback))add('revision-returned',[account(b)],{detail:b.revision.feedback});
  if(old?.revision?.status==='pending'&&!b.revision&&b.approvedUpdate?.approvedAt!==old.approvedUpdate?.approvedAt)add('updated',all(b),{detail:b.approvedUpdate?.changes.map(c=>c.label).join(', ')||'פרטי הבריף'});
  if(old){
   if(b.stage==='completed'&&old.stage!=='completed')add(old.stage==='closed'?'restored':'completed',all(b),{targetName:name(account(b))});
   if(b.stage==='closed'&&old.stage!=='closed')add('closed',all(b));
   if(b.completion&&old.completion&&b.completion.notes!==old.completion.notes)add('completion-notes',[account(b)],{detail:b.completion.notes||'ההערות הוסרו'});
   for(const id of b.updateSeen||[])if(!old.updateSeen?.includes(id))add('update-read',[traffic(b)],{actor:name(id)},id);
   for(const [role,id] of Object.entries(b.assignees))if(old.assignees[role]!==id&&old.stage==='active'&&b.stage==='active')add('reassigned',unique([...all(b),uid(old.assignees[role]||'')]),{role,previousName:name(old.assignees[role]||''),targetName:name(id)},role,id);
   for(const [role,id] of Object.entries(b.approverAssignments||{}))if(old.stage==='active'&&old.approverAssignments?.[role]!==id)add('approver-changed',unique([...all(b),uid(old.approverAssignments?.[role]||'')]),{role,previousName:name(old.approverAssignments?.[role]||''),targetName:name(id)},role);
   for(const [type,get] of [['traffic-changed',traffic],['account-changed',account]] as const)if(get(b)!==get(old))add(type,unique([...all(b),get(old)]),{previousName:name(get(old)),targetName:name(get(b))});
   const plannedMove=!transitioned&&b.memberPlanDates&&b.priorityMove&&b.priorityMove.id!==old.priorityMove?.id;
   if(plannedMove&&b.stage==='active'){
    const member=b.priorityMove!.memberId,day=memberPlanDay(b,member),position=memberQueue(after,member,day).findIndex(x=>x.id===b.id)+1;
    add('member-plan',[traffic(b),uid(member)],{targetName:name(member),detail:day+', מקום '+position,position:String(position)},member,member);
   }else if(!transitioned&&b.priorityDate!==old.priorityDate&&['active','placement'].includes(b.stage))add('schedule',[traffic(b),...crew(b)],{detail:b.priorityDate||'היום'});
   else if(!transitioned&&!b.memberPlanDates&&(b.priority!==old.priority||b.priorityMove?.id!==old.priorityMove?.id)&&b.stage==='active')add('priority',b.priorityMove?.id!==old.priorityMove?.id?[uid(b.priorityMove!.memberId)]:crew(b));
   if(b.stage==='active'&&old.stage==='active'&&same(b.assignees,old.assignees)&&b.studioReview?.status===old.studioReview?.status&&!events.some(e=>['updated','corrections'].includes(e.type))){
    for(const id of unique(Object.values(b.assignees))){const roles=b.roles.filter(r=>b.assignees[r]===id&&!summarySenders.has(id)),changed=roles.filter(r=>status(old,r)!==status(b,r));if(changed.length){const work=changed.every(r=>status(b,r)==='done')?'work-finished':changed.some(r=>status(b,r)==='working')?'work-started':'work-paused';add(work,[traffic(b),account(b),...crew(b)],{actor:name(id),role:changed.map(roleWord).join(', ')},id,id);}}
   }
  }
  const review=b.studioReview;
  if(review&&(review.status!==old?.studioReview?.status||review.submittedAt!==old.studioReview?.submittedAt||review.decisionAt!==old.studioReview?.decisionAt)){
   if(review.status==='pending')add('review-requested',[uid(review.reviewer),traffic(b)],{targetName:name(review.reviewer)});
   if(review.status==='changes')add('corrections',[traffic(b),account(b),...crew(b)],{detail:review.feedback});
   if(review.status==='approved')add('review-approved',[traffic(b),account(b),...crew(b)],{detail:review.feedback});
  }
  for(const summary of b.memberSummaries||[]){if(summary.round!==b.round||b.assignees[summary.role]!==summary.memberId||summarySenders.has(summary.memberId))continue;const prev=old?.memberSummaries?.find(s=>s.role===summary.role&&s.round===summary.round&&s.memberId===summary.memberId);if(summary.savedAt!==prev?.savedAt)add('summary',[traffic(b),...reviewers(b)],{actor:name(summary.memberId),role:roleWord(summary.role),detail:'מה בוצע: '+summary.performed+'\nמה נשלח: '+summary.sent+(summary.links?'\nחומרים: '+summary.links:'')},summary.role);}
  const ready=(x:Brief)=>x.roles.length>0&&x.roles.every(r=>status(x,r)==='done'&&x.memberSummaries?.some(s=>s.round===x.round&&s.role===r&&s.memberId===x.assignees[r]&&!s.needsReview&&(!s.approval||s.approval.status==='approved')));
  if(old&&b.stage==='active'&&ready(b)&&!ready(old))add('ready',[traffic(b)]);
  for(const m of b.messages)if(m.kind==='brief-assignment'&&m.resolved&&old?.messages.some(p=>p.id===m.id&&!p.resolved)&&uid(m.memberId||'')===actor)add('receipt',[traffic(b)],{},m.memberId);
  for(const id of unique([...Object.values(b.assignees),...Object.values(b.approverAssignments||{})])){
   const prev=before.members.find(m=>m.id===id),current=after.members.find(m=>m.id===id);
   if(prev&&current&&(!same(prev.absences,current.absences)||prev.active!==current.active||prev.reason!==current.reason)){
    const person=users.find(u=>u.memberId===id),manager=after.organization?.teams.find(t=>t.id===person?.teamId)?.managerId;
    add('availability',unique([traffic(b),manager]),{targetName:name(id),detail:current.active?(current.absences.at(-1)?.type||'זמין/ה'):(current.reason||'לא זמין/ה')},id);
   }
  }
  if(!events.length)return b;
  const oldIds=new Set(old?.messages.map(m=>m.id));
  // Preserve human conversations and internal acknowledgements, but render only one system entry per event.
  const messages=b.messages.map(m=>!oldIds.has(m.id)&&!m.summaryRef&&m.noticeContext?.type!=='summary-approval'&&(m.system||m.kind||m.noticeContext)?{...m,channel:'internal' as const}:m);
  for(const e of events){
   const row=NOTIFICATION_POLICY.find(r=>r[0]===e.type)!;
   const values={actor:name(actor)+(userRole(actor)==='studioManager'?' · מנהלת הסטודיו':''),round:String(b.round),role:'',detail:'',previousName:'',targetName:'',...e.values};
   const format=(text:string)=>text.replace(/\{(\w+)\}/g,(_,key)=>values[key as keyof typeof values]||'').trim();
   const eventId=crypto.randomUUID(),workflow={type:e.type,scope:e.scope,target:e.memberId,value:e.type==='updated'?b.approvedUpdate?.approvedAt:e.type==='revision-submitted'?b.revision?.submittedAt:undefined};
   // Work updates read in the chat as the seeded ones do: "name · role · action".
   const workAction=e.type==='work-started'?'תחילת עבודה':e.type==='work-finished'?'סיום עבודה':e.type==='work-paused'?'החזרת המשימה להמתנה':'';
   const chatText=workAction?[name(actor),values.role,workAction].filter(Boolean).join(' · '):format(row[2]);
   messages.push({id:eventId,author:actor,recipient:'all',system:true,kind:'info-notice',channel:'chat',workflow,round:b.round,text:chatText,time,resolved:true});
   for(const recipient of unique(e.recipients.map(uid)).filter(id=>id&&users.some(u=>u.id===id&&u.active)&&(id!==actor||e.type==='placement'))){
    let text=format(row[4]);const worker=crew(b).includes(recipient);
    if(e.type==='member-plan'&&recipient===uid(e.memberId||''))text=values.actor+' עדכנה את שיבוץ הבריף ברשימת המשימות שלך: '+values.detail+'.';
    if(e.type==='priority'){
     const member=users.find(u=>u.id===recipient)?.memberId||recipient,order=after.memberOrders?.[member]||[];
     const ordered=after.briefs.filter(x=>x.stage==='active'&&!x.splitIds?.length&&Object.values(x.assignees).includes(member)&&priorityBucket(x)===priorityBucket(b)).sort((a,c)=>(order.indexOf(a.id)<0?Infinity:order.indexOf(a.id))-(order.indexOf(c.id)<0?Infinity:order.indexOf(c.id))||a.priority-c.priority);
     const position=ordered.findIndex(x=>x.id===b.id)+1;
     text='לתשומת לבך, הטראפיק עדכנה את תעדוף הבריף ברשימת המשימות שלך '+(position===1?'לראש הרשימה.':'למקום '+position+'.');
    }
    if(e.type==='assigned'&&!worker)text='הבריף אושר והועבר לטיפול הצוותים.';
    if(e.type==='reassigned')text=recipient===uid(e.memberId||'')?'המשימה הועברה אליך מ'+values.previousName+'. יש לאשר את קבלת הבריף בתוך הבריף לפני תחילת העבודה.':!crew(b).includes(recipient)&&!all(b).includes(recipient)?'המשימה שלך הועברה ל'+values.targetName+'. אין להמשיך בביצוע.':text;
    if(e.type==='completed'&&recipient!==account(b))text='הביצוע הסתיים והחומרים הועברו לניהול הלקוח '+name(account(b))+'.';
    if(e.type==='review-requested'&&recipient!==uid(review?.reviewer||''))text='החומרים הועברו לבדיקה של '+values.targetName+'.';
    messages.push({id:eventId+':'+recipient,author:actor,recipient:'all',system:true,kind:'info-notice',channel:'assistant',workflow,infoRecipients:[recipient],round:b.round,text,time,resolved:true});
   }
  }
  return {...b,messages};
 })};
}

export function workflowNoticeVisible(b:Brief,m:Message,viewer:string,memberId:string){
 if(m.channel!=='assistant'||!m.workflow||!m.infoRecipients?.includes(viewer)||m.assistantSeenBy?.includes(viewer))return false;
 const {type,scope}=m.workflow;
 const crew=Object.values(b.assignees).includes(memberId),reviewer=Object.values(b.approverAssignments||{}).includes(memberId)||b.studioReview?.reviewer===memberId;
 const responsible=b.trafficId===viewer||b.accountId===viewer||crew||reviewer;
 const operational=new Set(['submitted','placement','returned','return-updated','revision-submitted','revision-returned','frozen','freeze-updated','resumed','assigned','updated','review-requested','corrections','ready','round-opened','summary','work-started','work-paused','work-finished','priority','schedule','member-plan','traffic-reminder']);
 if(operational.has(type)&&(!responsible||b.stage==='closed'||m.round!==undefined&&b.round!==m.round))return false;
 const topic=(t:string)=>['frozen','freeze-updated','resumed'].includes(t)?'freeze':['work-started','work-paused','work-finished'].includes(t)?'work':['returned','return-updated'].includes(t)?'return':['priority','schedule','member-plan'].includes(t)?'plan':t;
 if(b.messages.findLast(x=>x.channel==='assistant'&&x.infoRecipients?.includes(viewer)&&x.round===m.round&&x.workflow?.scope===scope&&topic(x.workflow?.type||'')===topic(type))?.id!==m.id)return false;
 if(type==='traffic-reminder')return trafficReminderVisible(b,m,memberId);
 if(type==='submitted')return b.stage==='pending'&&b.round===m.round&&b.trafficId===viewer;
 if(type==='placement')return b.stage==='placement';
 if(type==='returned'||type==='return-updated')return b.stage==='returned'&&b.accountId===viewer;
 if(type==='revision-submitted')return b.trafficId===viewer&&b.revision?.status==='pending'&&b.revision.submittedAt===m.workflow.value;
 if(type==='revision-returned')return b.accountId===viewer&&b.revision?.status==='returned';
 if(type==='frozen'||type==='freeze-updated')return b.frozen;
 if(type==='resumed')return !b.frozen&&['pending','returned','placement','active'].includes(b.stage)&&!b.messages.some(x=>x.channel==='chat'&&x.workflow?.type==='work-started'&&Date.parse(x.time)>=Date.parse(m.time));
 if(['work-started','work-paused','work-finished'].includes(type))return b.stage==='active'&&(!scope||Object.values(b.assignees).includes(scope));
 if(type==='summary')return b.stage==='active'&&b.studioReview?.status!=='approved'&&b.memberSummaries?.some(x=>x.round===b.round&&x.role===scope&&!x.needsReview&&x.memberId===b.assignees[x.role])===true;
 if(['priority','schedule','member-plan'].includes(type))return b.stage==='active'&&(!m.workflow.target||Object.values(b.assignees).includes(m.workflow.target));
 if(type==='assigned'||type==='reassigned'){
  if(!crew)return type==='assigned'?responsible:m.workflow.target!==memberId;
  if(b.roles.filter(r=>b.assignees[r]===memberId).some(r=>(b.roleWork?.[r]||b.work)!=='waiting'))return false;
  const receipt=b.messages.findLast(x=>x.kind==='brief-assignment'&&x.memberId===memberId&&x.round===b.round);
  return !!receipt&&!receipt.resolved&&b.stage==='active';
 }
 if(type==='updated'&&Object.values(b.assignees).includes(memberId))return b.stage==='active'&&b.approvedUpdate?.approvedAt===m.workflow.value&&!b.updateSeen?.includes(memberId);
 if(type==='review-requested')return b.stage==='active'&&b.studioReview?.status==='pending'&&(b.studioReview.reviewer===memberId||b.trafficId===viewer);
 if(type==='corrections')return b.stage==='active'&&b.studioReview?.status==='changes';
 if(type==='ready')return b.stage==='active'&&b.work==='done';
 if(type==='completed')return responsible&&(b.accountId!==viewer||b.stage==='completed'&&b.round===m.round);
 if(type==='round-opened')return b.stage==='draft'&&b.round===m.round;
 return true;
}
