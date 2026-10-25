'use client';
// Briefly date & time picker (deadline). Hebrew, Sunday-first month grid; Friday/Saturday and past days are not
// selectable (briefs are due on working days). Times are offered on the half hour within office hours.
import {useEffect,useMemo,useRef,useState} from 'react';

const MONTHS=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
const DAYS=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
const TIMES=Array.from({length:21},(_,i)=>{const m=8*60+i*30;return String(Math.floor(m/60)).padStart(2,'0')+':'+(m%60?'30':'00');});
const pad=(n:number)=>String(n).padStart(2,'0');
const ymd=(d:Date)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const sameDay=(a:Date,b:Date)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();

// dateOnly + anyDay: the same picker for plain date choices (statistics ranges etc.), Yosi 25.10.
export default function DeadlinePicker({value,onChange,onClose,dateOnly=false,anyDay=false,label,extra,reset}:{value:string;onChange:(v:string)=>void;onClose:()=>void;dateOnly?:boolean;anyDay?:boolean;label?:string;extra?:{label:string;onClick:()=>void};reset?:{label:string;onClick:()=>void}}){
 const today=useMemo(()=>{const t=new Date();t.setHours(0,0,0,0);return t;},[]);
 const picked=value?new Date(dateOnly&&/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T12:00':value):null;
 const [month,setMonth]=useState(()=>{const d=picked&&!isNaN(+picked)?picked:today;return new Date(d.getFullYear(),d.getMonth(),1);});
 const [day,setDay]=useState<Date|null>(picked&&!isNaN(+picked)?new Date(picked.getFullYear(),picked.getMonth(),picked.getDate()):null);
 const [time,setTime]=useState(picked&&!isNaN(+picked)?pad(picked.getHours())+':'+pad(picked.getMinutes()):'16:00');
 const ref=useRef<HTMLDivElement>(null),timesRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{const down=(e:MouseEvent)=>{if(!ref.current?.contains(e.target as Node)&&!(e.target as HTMLElement).closest?.('.bw-deadline, .dp-trigger, .naw-cal-btn'))onClose();};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose();}};document.addEventListener('mousedown',down);document.addEventListener('keydown',key,true);return()=>{document.removeEventListener('mousedown',down);document.removeEventListener('keydown',key,true);};},[onClose]);
 useEffect(()=>{const el=timesRef.current?.querySelector('[aria-pressed=true]') as HTMLElement|null;if(el&&timesRef.current)timesRef.current.scrollTop=el.offsetTop-timesRef.current.clientHeight/2+el.clientHeight/2;},[]);
 const cells=useMemo(()=>{const first=new Date(month);const start=new Date(first);start.setDate(1-first.getDay());return Array.from({length:42},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d;});},[month]);
 const rows=cells.slice(35).every(d=>d.getMonth()!==month.getMonth())?cells.slice(0,35):cells;
 const blocked=(d:Date)=>!anyDay&&(d<today||d.getDay()===5||d.getDay()===6);
 const commit=(d:Date|null,t:string)=>{if(!d)return;if(dateOnly){onChange(ymd(d));onClose();}else onChange(ymd(d)+'T'+t);};
 const canPrev=anyDay||new Date(month.getFullYear(),month.getMonth(),0)>=today;
 const shift=(n:number)=>setMonth(m=>new Date(m.getFullYear(),m.getMonth()+n,1));
 return <div ref={ref} className={'bw-dp'+(dateOnly?' is-date-only':'')} role="dialog" aria-label={label||(dateOnly?'בחירת תאריך':'בחירת מועד הגשה')}>
  <div className="bw-dp-cal">
   <header className="bw-dp-head">
    <button type="button" className="bw-dp-nav" aria-label="החודש הקודם" disabled={!canPrev} onClick={()=>shift(-1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8L6 12.5"/></svg></button>
    <strong>{MONTHS[month.getMonth()]} {month.getFullYear()}</strong>
    <button type="button" className="bw-dp-nav" aria-label="החודש הבא" onClick={()=>shift(1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8L10 12.5"/></svg></button>
   </header>
   <div className="bw-dp-grid" role="grid">
    {DAYS.map((d,i)=><span key={d} className={'bw-dp-dow'+(i>4?' is-weekend':'')}>{d}</span>)}
    {rows.map(d=>{const out=d.getMonth()!==month.getMonth(),off=blocked(d),on=!!day&&sameDay(d,day),isToday=sameDay(d,today);
     return <button type="button" key={+d} disabled={off} aria-pressed={on} className={'bw-dp-day'+(out?' is-out':'')+(isToday?' is-today':'')+(on?' is-on':'')} onClick={()=>{setDay(d);commit(d,time);}}>{d.getDate()}</button>;})}
   </div>
   <footer className="bw-dp-foot">{reset?<button type="button" onClick={()=>{reset.onClick();onClose();}}>{reset.label}</button>:<button type="button" onClick={()=>{let d=new Date(today);while(blocked(d))d.setDate(d.getDate()+1);setMonth(new Date(d.getFullYear(),d.getMonth(),1));setDay(d);commit(d,time);}}>היום</button>}{extra&&<button type="button" className="bw-dp-extra" onClick={()=>{extra.onClick();onClose();}}>{extra.label}</button>}{!anyDay&&<span>שישי ושבת לא זמינים</span>}</footer>
  </div>
  {!dateOnly&&<div className="bw-dp-times" ref={timesRef} aria-label="שעה">
   {TIMES.map(t=><button type="button" key={t} aria-pressed={t===time} className={'bw-dp-time'+(t===time?' is-on':'')} onClick={()=>{setTime(t);commit(day,t);if(day)onClose();}}>{t}</button>)}
  </div>}
 </div>;
}
