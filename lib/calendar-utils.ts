export type CalendarEvent={id:number;date:Date;title:string;time:string;kind:string;place:string;people:string;note:string};
export const addDays=(date:Date,n:number)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+n);
export const weekStart=(date:Date)=>addDays(date,-date.getDay());
export const dayKey=(date:Date)=>`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
export const dayNames=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const pad=(n:number)=>String(n).padStart(2,'0');
export const fullDate=(date:Date)=>`${pad(date.getDate())}.${pad(date.getMonth()+1)}.${String(date.getFullYear()).slice(-2)}`;
export const shortDayMonth=(date:Date)=>`${date.getDate()}.${date.getMonth()+1}`;
export const timeOf=(date:Date)=>`${pad(date.getHours())}:${pad(date.getMinutes())}`;
export const parseDay=(value:string)=>{const [y,m,d]=value.slice(0,10).split('-').map(Number);return new Date(y,(m||1)-1,d||1);};
// An absence without an end date is current: it covers its first day through today.
export function absenceDays(a:{from:string;to:string},today:Date):Set<string>{
 const out=new Set<string>();if(!a.from)return out;const from=parseDay(a.from);const to=a.to?parseDay(a.to):(today>from?today:from);
 for(let d=from;d<=to;d=addDays(d,1))out.add(dayKey(d));return out;
}
export const absenceClass=(type:string)=>type==='חופשה'?'vacation':type==='מחלה'?'sick':type==='יום צילום'?'shoot':'away';
