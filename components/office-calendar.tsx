'use client';
import {useState} from 'react';
import {ChevronRight,ChevronLeft} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import PillSelect from '@/components/pill-select';
import PlanningBody,{type PlanningData} from '@/components/planning-calendar';
import type {Member} from '@/lib/briefly';
import {addDays,weekStart,dayKey,dayNames,fullDate,shortDayMonth,absenceDays,absenceClass,type CalendarEvent} from '@/lib/calendar-utils';
const samples=[
 [0,'09:30 - 10:00','ישיבת תכנון שבועית','ישיבת צוות','חדר ישיבות ראשי','מאיה רוזן, יעל כהן, רעות ברק ונועה לוי','מעבר על עומסים, בריפים להגשה ושיבוץ הצוותים לשבוע הקרוב.'],
 [1,'10:00 - 12:30','לומינה - יום צילום קולקציית תאורה','יום צילום','סטודיו צילום','יניב אשואל, דניאל גולן ורעות ברק','צילום מוצרי הקולקציה ובדיקת התאמה לקונספט הקריאייטיבי.'],
 [2,'11:00 - 12:00','נובה מרקט - הצגת קונספטים','פגישת לקוח','חדר ישיבות ראשי','רעות ברק, יניב אשואל ויעל כהן','הצגת כיוונים לקמפיין החורף וריכוז הערות הלקוח.'],
 [2,'14:00 - 14:45','סטודיו - תיאום הפקות','ישיבת צוות','חדר סטודיו','מאיה רוזן, מיכל שפירא ואיתי רוזן','תכנון התאמות, בדיקת חומרים ותיאום זמני מסירה.'],
 [3,'10:30 - 11:30','בזק - פגישת התאמות דיגיטל','פגישת לקוח','חדר ישיבות דיגיטל','נועה לוי, דניאל גולן ואיתי רוזן','מעבר משותף על הפורמטים והמסרים לפני הכנת החומרים.'],
 [4,'16:00 - 17:00','מפגש משרד וקבלת פנים','אירוע משרד','מטבח המשרד','כל צוותי המשרד','מפגש צוות קצר, היכרות ועדכונים מהמחלקות.'],
 [7,'09:30 - 10:00','ישיבת תכנון שבועית','ישיבת צוות','חדר ישיבות ראשי','מאיה רוזן, יעל כהן, רעות ברק ונועה לוי','סקירת המשימות והאירועים המתוכננים לשבוע.'],
 [8,'09:00 - 12:00','שטראוס - יום צילום מוצרים','יום צילום','סטודיו צילום','נועה לוי, יניב אשואל וצוות ההפקה','צילום סדרת מוצרים לקמפיין הדיגיטל.'],
 [10,'13:00 - 14:00','לומינה - הצגת תוצרים','פגישת לקוח','חדר ישיבות ראשי','רעות ברק, יניב אשואל ודניאל גולן','הצגת העיצוב והקופי, ואיסוף הערות להמשך.'],
 [11,'15:00 - 16:00','סדנת כלים לצוותי הקריאייטיב','אירוע משרד','חלל ההדרכות','צוותי הקריאייטיב והסטודיו','הדגמה פנימית ושיתוף תהליכי עבודה.']
] as const;
// Team members get their own calendar: events they take part in, plus events for their team or the whole office.
function concerns(people:string,person:{name:string;team:string}){const creative=/ארט|קופי|קריאייטיב/.test(person.team);return people.includes(person.name)||/(^|[\s,])כל /.test(people)||(creative?people.includes('קריאייטיב'):/סטודיו|הפקה/.test(people));}
const kindClass=(kind:string)=>kind==='יום צילום'?'shoot':kind==='פגישת לקוח'?'meeting':kind==='אירוע משרד'?'office':'team';
const LEGEND:[string,string][]=[['ישיבת צוות','team'],['פגישת לקוח','meeting'],['יום צילום','shoot'],['חופשה','vacation'],['מחלה','sick'],['אירוע משרד','office']];
export type CalendarTab='office'|'planning';
export default function OfficeCalendar({person,team,title,members=[],planning}:{person?:{name:string;team:string};team?:{name:string;team:string}[];title?:string;members?:Member[];planning?:PlanningData}={}){
 const [who,setWho]=useState('all');const focus=person||team?.find(t=>t.name===who);
 const [today]=useState(()=>new Date());
 // The office works Sunday to Thursday; Friday and Saturday are never shown.
 const workday=(d:Date)=>{const x=new Date(d);while(x.getDay()===5||x.getDay()===6)x.setDate(x.getDate()+1);return x;};
 const [cursor,setCursor]=useState(()=>workday(new Date()));
 const [mode,setMode]=useState<'day'|'week'|'month'>('week');
 const [selected,setSelected]=useState<CalendarEvent|null>(null);
 const [events]=useState<CalendarEvent[]>(()=>samples.map(([offset,time,title,kind,place,people,note],id)=>({id,date:addDays(weekStart(new Date()),offset),time,title,kind,place,people,note})));
 const shown=events.filter(e=>!focus||concerns(e.people,focus));
 const monthFirst=new Date(cursor.getFullYear(),cursor.getMonth(),1);
 const monthLast=new Date(cursor.getFullYear(),cursor.getMonth()+1,0);
 const days=(mode==='day'?[new Date(cursor.getFullYear(),cursor.getMonth(),cursor.getDate())]:mode==='week'?Array.from({length:7},(_,i)=>addDays(weekStart(cursor),i)):Array.from({length:Math.ceil((monthFirst.getDay()+monthLast.getDate())/7)*7},(_,i)=>addDays(weekStart(monthFirst),i))).filter(d=>d.getDay()<5);
 const move=(n:number)=>setCursor(d=>mode==='day'?(()=>{let x=addDays(d,n);while(x.getDay()===5||x.getDay()===6)x=addDays(x,n);return x;})():mode==='week'?addDays(d,7*n):new Date(d.getFullYear(),d.getMonth()+n,1));
 const rangeLabel=mode==='day'?`${dayNames[cursor.getDay()]} ${shortDayMonth(cursor)}`:mode==='week'?`${dayNames[days[0].getDay()]} ${shortDayMonth(days[0])} עד ${dayNames[days.at(-1)!.getDay()]} ${shortDayMonth(days.at(-1)!)}`:cursor.toLocaleDateString('he-IL',{month:'long',year:'numeric'});
 const unit=mode==='day'?'ליום':mode==='week'?'לשבוע':'לחודש';
 const absent=(date:Date)=>members.flatMap(m=>m.absences.filter(a=>absenceDays(a,today).has(dayKey(date))).map(a=>({member:m,type:a.type}))).filter(x=>!focus||x.member.name===focus.name);
 const dateLabel=(d:Date)=>d.toLocaleDateString('he-IL',{day:'numeric',month:'long'});
 const heading=planning?(planning.compact?'לוח שנה · תכנון בריפים':'לוח שנה · תכנון עומסים'):title||(person?'לוח השנה שלי':'לוח שנה משרדי');
 return <section className={'office-calendar pastel-calendar '+(planning?'planning-calendar':'')+(planning?.compact?' is-compact':'')} aria-label={heading}>
 <header className="calendar-toolbar"><h1 className="design-list-title calendar-title">{heading}</h1>
  <div className="calendar-period-controls">
   <PillSelect label="תצוגה" value={mode} options={[{value:'day',label:'יום'},{value:'week',label:'שבוע'},{value:'month',label:'חודש'}]} onChange={v=>setMode(v as typeof mode)}/>
   <div className="calendar-date-nav" role="group" aria-label="ניווט בתאריכים"><button type="button" aria-label={unit+' הקודם'} onClick={()=>move(-1)}><ChevronRight size={14}/></button><span id="calendar-period-title" aria-live="polite">{rangeLabel}</span><button type="button" aria-label={unit+' הבא'} onClick={()=>move(1)}><ChevronLeft size={14}/></button></div>
   <button type="button" className="calendar-today" onClick={()=>setCursor(workday(new Date()))}>היום</button>
  </div>
  {!planning?.compact&&<div className="calendar-legend">{LEGEND.map(([kind,cls])=><span key={kind} className={'calendar-legend-item '+cls}>{kind}</span>)}</div>}
 </header>
 {!planning&&team&&team.length>0&&<nav className="calendar-person-tabs" aria-label="לוח שנה לפי איש צוות">{[{name:'all',label:'כל הצוות'},...team.map(t=>({name:t.name,label:t.name}))].map(t=><button type="button" key={t.name} aria-pressed={who===t.name} onClick={()=>setWho(t.name)}>{t.label}</button>)}</nav>}
 {planning?<PlanningBody data={planning} days={days} mode={mode} today={today} month={cursor.getMonth()} events={events} rangeLabel={rangeLabel} onEvent={setSelected}/>:
 <div className="calendar-days-scroll" key={mode+dayKey(days[0])}>
  <div className={'pc-grid '+mode} role="group" aria-labelledby="calendar-period-title">{days.map(date=>{const items=shown.filter(e=>dayKey(e.date)===dayKey(date));const away=absent(date);return <section key={dayKey(date)} className={'pc-day '+(dayKey(date)===dayKey(today)?'today ':'')+(mode==='month'&&date.getMonth()!==cursor.getMonth()?'outside':'')}>
   <h3>{dayNames[date.getDay()]} · {fullDate(date)}{dayKey(date)===dayKey(today)&&<small>היום</small>}</h3>
   {items.map(event=><button type="button" key={event.id} className={'pc-event '+kindClass(event.kind)} onClick={()=>setSelected(event)}><time dir="ltr">{event.time}</time><strong>{event.title.replace(' - ',' · ')} · {event.place}</strong></button>)}
   {away.map(({member,type})=><div key={member.id+type} className={'pc-event '+absenceClass(type)}><time>כל היום</time><strong>{type} · {member.name}</strong></div>)}
  </section>;})}</div>
 </div>}
 <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent dir="rtl" className="calendar-event-dialog">{selected&&<><DialogTitle>{selected.title}</DialogTitle><DialogDescription>אירוע פיקטיבי להדגמה</DialogDescription><dl><dt>מועד</dt><dd>{dateLabel(selected.date)} · <span dir="ltr">{selected.time}</span></dd><dt>סוג האירוע</dt><dd>{selected.kind}</dd><dt>מיקום</dt><dd>{selected.place}</dd><dt>משתתפים</dt><dd>{selected.people}</dd></dl><p>{selected.note}</p></>}</DialogContent></Dialog>
 </section>;
}
