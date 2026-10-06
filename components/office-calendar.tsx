'use client';
import {useState} from 'react';
import {ChevronRight,ChevronLeft} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
const addDays=(date:Date,n:number)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+n);
const weekStart=(date:Date)=>addDays(date,-date.getDay());
const key=(date:Date)=>`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
const dayNames=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const shortDate=(date:Date)=>`${date.getDate()}.${date.getMonth()+1}.${String(date.getFullYear()).slice(-2)}`;
type Event={id:number;date:Date;title:string;time:string;kind:string;place:string;people:string;note:string};
const samples=[
 [0,'09:30 - 10:00','ישיבת תכנון שבועית','ישיבת צוות','חדר ישיבות ראשי','מאיה רוזן, יעל כהן, רעות ברק ונועה לוי','מעבר על עומסים, דדליינים ושיבוץ הצוותים לשבוע הקרוב.'],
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
export default function OfficeCalendar({person,team,title}:{person?:{name:string;team:string};team?:{name:string;team:string}[];title?:string}={}){
 const [who,setWho]=useState('all');const focus=person||team?.find(t=>t.name===who);
 const [today]=useState(()=>new Date());
 const [cursor,setCursor]=useState(()=>new Date());
 const [mode,setMode]=useState('week');
 const [selected,setSelected]=useState<Event|null>(null);
 const [events]=useState<Event[]>(()=>samples.map(([offset,time,title,kind,place,people,note],id)=>({id,date:addDays(weekStart(new Date()),offset),time,title,kind,place,people,note})));
 const shown=events.filter(e=>!focus||concerns(e.people,focus));
 const first=mode==='week'?weekStart(cursor):weekStart(new Date(cursor.getFullYear(),cursor.getMonth(),1));
 const monthFirst=new Date(cursor.getFullYear(),cursor.getMonth(),1);
 const monthLast=new Date(cursor.getFullYear(),cursor.getMonth()+1,0);
 const days=Array.from({length:mode==='week'?7:Math.ceil((monthFirst.getDay()+monthLast.getDate())/7)*7},(_,i)=>addDays(first,i));
 const dateLabel=(d:Date)=>d.toLocaleDateString('he-IL',{day:'numeric',month:'long'});
 const move=(period:'week'|'month',n:number)=>{setMode(period);setCursor(d=>period==='week'?addDays(d,7*n):new Date(d.getFullYear(),d.getMonth()+n,1));};
 const kindClass=(kind:string)=>kind==='יום צילום'?'shoot':kind==='פגישת לקוח'?'meeting':kind==='אירוע משרד'?'office':'team';
 return <section className="office-calendar" aria-label={person?"לוח השנה שלי":"לוח שנה משרדי"}>
 <header className="calendar-toolbar"><h1 className="design-list-title calendar-title">{title||(person?"לוח השנה שלי":"לוח שנה משרדי")}</h1><div className="calendar-period-controls">{(['week','month'] as const).map(period=><div className={'calendar-period-control '+(mode===period?'selected':'')} key={period} role="group" aria-label={period==='week'?'ניווט שבועות':'ניווט חודשים'}><button type="button" aria-label={period==='week'?'לשבוע הקודם':'לחודש הקודם'} onClick={()=>move(period,-1)}><ChevronRight size={18}/></button><button type="button" className="calendar-mode-button" aria-pressed={mode===period} onClick={()=>setMode(period)}>{period==='week'?'שבוע':'חודש'}</button><button type="button" aria-label={period==='week'?'לשבוע הבא':'לחודש הבא'} onClick={()=>move(period,1)}><ChevronLeft size={18}/></button></div>)}<button className="btn small calendar-today" onClick={()=>setCursor(new Date())}>היום</button></div><div className="calendar-legend">{['ישיבת צוות','פגישת לקוח','יום צילום','אירוע משרד'].map(kind=><span key={kind} className={kindClass(kind)}>{kind}</span>)}</div></header>{team&&team.length>0&&<nav className="calendar-person-tabs" aria-label="לוח שנה לפי איש צוות">{[{name:'all',label:'כל הצוות'},...team.map(t=>({name:t.name,label:t.name}))].map(t=><button type="button" key={t.name} aria-pressed={who===t.name} onClick={()=>setWho(t.name)}>{t.label}</button>)}</nav>}
 <h2 id="calendar-period-title" className="calendar-period-title" aria-live="polite">{mode==='week'?<>מיום ראשון <bdi dir="ltr">{shortDate(first)}</bdi> עד יום שבת <bdi dir="ltr">{shortDate(addDays(first,6))}</bdi></>:cursor.toLocaleDateString('he-IL',{month:'long',year:'numeric'})}</h2>
 <div className="calendar-days-scroll" key={mode+key(first)}>
 <div className={'calendar-grid '+mode} role="group" aria-labelledby="calendar-period-title">{days.map(date=>{const items=shown.filter(e=>key(e.date)===key(date));return <section key={key(date)} className={'calendar-day '+(key(date)===key(today)?'today ':'')+(mode==='month'&&date.getMonth()!==cursor.getMonth()?'outside':'')}><h3>{mode==='week'?`יום ${dayNames[date.getDay()]}`:dayNames[date.getDay()]} <span>{date.getDate()}{mode==='week'?`/${date.getMonth()+1}`:''}</span>{key(date)===key(today)&&<small>היום</small>}</h3>{items.map(event=><button key={event.id} className={'calendar-event '+kindClass(event.kind)} onClick={()=>setSelected(event)}><time dir="ltr">{event.time}</time><strong>{event.title}</strong><span>{event.place}</span></button>)}{mode==='week'&&!items.length&&<p className="calendar-empty-day">אין אירועים מתוכננים</p>}</section>;})}</div>
 {!days.some(d=>shown.some(e=>key(e.date)===key(d)))&&<p className="calendar-empty-day">אין אירועי הדגמה בתקופה זו. לחצו על ״היום״ לחזרה לאירועי הדוגמה.</p>}
 </div>
 <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent dir="rtl" className="calendar-event-dialog">{selected&&<><DialogTitle>{selected.title}</DialogTitle><DialogDescription>אירוע פיקטיבי להדגמה</DialogDescription><dl><dt>מועד</dt><dd>{dateLabel(selected.date)} · <span dir="ltr">{selected.time}</span></dd><dt>סוג האירוע</dt><dd>{selected.kind}</dd><dt>מיקום</dt><dd>{selected.place}</dd><dt>משתתפים</dt><dd>{selected.people}</dd></dl><p>{selected.note}</p></>}</DialogContent></Dialog>
 </section>;
}
