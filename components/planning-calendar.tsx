'use client';
import {useMemo,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import type {Brief,Member} from '@/lib/briefly';
import PillSelect,{PillPopover} from '@/components/pill-select';
import {addDays,dayKey,dayNames,fullDate,timeOf,absenceDays,absenceClass,type CalendarEvent} from '@/lib/calendar-utils';

export type PlanningData={briefs:Brief[];members:Member[];isMine:(b:Brief)=>boolean;defaultMine:boolean;hideMine?:boolean;mineMenu?:(mine:boolean,set:(v:boolean)=>void)=>ReactNode;accounts:{id:string;name:string}[];accountOf:(b:Brief)=>string;onLocate:(id:number)=>void;railTarget:HTMLElement|null;compact?:boolean;self?:string};
type Show='none'|'all'|'events'|'availability';
type Insight={key:string;tone:'red'|'yellow'|'blue';title:string;text:string;briefId?:number};
const CREATIVE=/ארט|קופי|קריאייטיב/;
const kindClass=(kind:string)=>kind==='יום צילום'?'shoot':kind==='פגישת לקוח'?'meeting':kind==='אירוע משרד'?'office':'team';
const absencePhrase=(type:string)=>type==='לא זמין'?'מסומן כלא זמין':'ב'+type;
const OPEN_STAGES=new Set(['pending','returned','placement','active']);

export default function PlanningBody({data,days,mode,today,month,events,rangeLabel,onEvent}:{data:PlanningData;days:Date[];mode:'day'|'week'|'month';today:Date;month:number;events:CalendarEvent[];rangeLabel:string;onEvent:(e:CalendarEvent)=>void}){
 const [show,setShow]=useState<Show>('none');
 const [type,setType]=useState<'all'|'creative'|'studio'>('all');
 const [mine,setMine]=useState(data.defaultMine);
 const [picked,setPicked]=useState<string[]>([]);
 const [peopleTab,setPeopleTab]=useState<'all'|'creative'|'studio'|'account'|'clients'>('all');
 const memberName=(id:string)=>data.members.find(m=>m.id===id)?.name||'';
 // First names, unless two people share one.
 const first=(name:string)=>{const f=name.split(' ')[0];return data.members.filter(m=>m.name.split(' ')[0]===f).length>1?name:f;};
 const and=(t:string)=>/^\d/.test(t)?'ו־'+t:'ו'+t;
 const dayKeys=new Set(days.map(dayKey));
 const startOfToday=new Date(today.getFullYear(),today.getMonth(),today.getDate());
 const people=data.members.filter(m=>m.active||m.absences.length);
 const creativePeople=people.filter(m=>CREATIVE.test(m.role)),studioPeople=people.filter(m=>!CREATIVE.test(m.role));
 // Clients of the briefs on view: one's own clients in "my briefs", every client in the shared view.
 const clients=[...new Set(data.briefs.filter(b=>OPEN_STAGES.has(b.stage)&&(!mine||data.hideMine||data.isMine(b))).map(b=>b.client))].sort((a,b)=>a.localeCompare(b,'he'));
 const memberTokens=picked.filter(t=>t.startsWith('m:')).map(t=>t.slice(2)),accountTokens=picked.filter(t=>t.startsWith('a:')).map(t=>t.slice(2)),clientTokens=picked.filter(t=>t.startsWith('c:')).map(t=>t.slice(2));
 const anyPerson=memberTokens.length+accountTokens.length>0;
 // A team member's own planning only reasons about that member, never about colleagues.
 const assignees=(b:Brief)=>[...new Set(Object.values(b.assignees).filter(Boolean))].filter(id=>!data.self||id===data.self);
 // One set of filters drives the briefs, the events, the availability and the planning rail.
 const briefOk=(b:Brief)=>OPEN_STAGES.has(b.stage)&&!b.splitIds?.length&&(type==='all'||(type==='creative'?b.department!=='studio':b.department!=='creative'))&&(!mine||data.isMine(b))&&(!anyPerson||assignees(b).some(id=>memberTokens.includes(id))||accountTokens.includes(data.accountOf(b)))&&(!clientTokens.length||clientTokens.includes(b.client));
 const briefs=data.briefs.filter(b=>briefOk(b)&&dayKeys.has(dayKey(new Date(b.deadline)))).sort((a,b)=>new Date(a.deadline).getTime()-new Date(b.deadline).getTime());
 const memberOk=(m:Member)=>!anyPerson||memberTokens.includes(m.id);
 const pickedNames=[...memberTokens.map(memberName),...accountTokens.map(id=>data.accounts.find(a=>a.id===id)?.name||'')].filter(Boolean);
 const eventOk=(e:CalendarEvent)=>!anyPerson||/(^|[\s,])כל /.test(e.people)||pickedNames.some(n=>e.people.includes(n));
 const absencesOn=(date:Date)=>people.filter(memberOk).flatMap(m=>m.absences.filter(a=>absenceDays(a,today).has(dayKey(date))).map(a=>({member:m,type:a.type})));
 const byDay=(date:Date)=>briefs.filter(b=>dayKey(new Date(b.deadline))===dayKey(date));
 const workdays=days.filter(d=>d.getDay()<5);
 const counts=workdays.map(d=>byDay(d).length).filter(Boolean);
 const average=counts.length?counts.reduce((a,b)=>a+b,0)/counts.length:0;
 const overloadAt=Math.max(5,Math.ceil(average*1.25));
 const overloaded=(date:Date)=>byDay(date).length>=overloadAt;
 const unit=mode==='day'?'היום':mode==='week'?'השבוע':'החודש';

 const insights=useMemo(()=>{
  const out:Insight[]=[];const ahead=workdays.filter(d=>d>=startOfToday);
  const awayOn=(memberId:string,date:Date)=>data.members.find(m=>m.id===memberId)?.absences.find(a=>absenceDays(a,today).has(dayKey(date)));
  const rangeText=(a:{from:string;to:string})=>{const f=new Date(a.from+'T00:00');if(!a.to)return `מיום ${dayNames[f.getDay()]}`;const t=new Date(a.to+'T00:00');return a.from===a.to?`ביום ${dayNames[f.getDay()]}`:`מיום ${dayNames[f.getDay()]} עד ${dayNames[t.getDay()]}`;};
  // 1. An unusual number of briefs is due on one day.
  for(const d of ahead.filter(overloaded)){
   const list=byDay(d);const per=new Map<string,Brief[]>();list.forEach(b=>assignees(b).forEach(id=>per.set(id,[...(per.get(id)||[]),b])));
   const [topId,top=[]]=[...per.entries()].sort((a,b)=>b[1].length-a[1].length)[0]||[];
   // Suggest an earlier day only if it is lighter than average and the busiest person is available then.
   const lighter=ahead.filter(x=>x<d&&byDay(x).length<average&&!(topId&&awayOn(topId,x))).sort((a,b)=>byDay(a).length-byDay(b).length)[0];
   const away=topId?[addDays(d,-1),d].map(x=>({x,a:awayOn(topId,x)})).find(v=>v.a):undefined;
   out.push({key:'load:'+dayKey(d),tone:'red',title:`${list.length} בריפים ביום ${dayNames[d.getDay()]}`+(topId&&top.length>1?`, ${top.length} מהם אצל ${first(memberName(topId))}`:''),
    text:(away?`${first(memberName(topId!))} ${absencePhrase(away.a!.type)} ביום ${dayNames[away.x.getDay()]}, לפני ההגשה. `:'')+(lighter?`מומלץ לבדוק אם אפשר לקדם חלק מהבריפים ליום ${dayNames[lighter.getDay()]}, שבו ${byDay(lighter).length?byDay(lighter).length+' בריפים':'אין בריפים'} להגשה.`:'בימים שלפני כן אין מקום פנוי. מומלץ לבדוק עם ניהול הלקוח אם אפשר לדחות חלק מהבריפים.'),briefId:(top[0]||list[0]).id});
  }
  // 2. Briefs are due while the person working on them is away. 3. Time away the working day before a deadline leaves a short window.
  const due=briefs.filter(b=>new Date(b.deadline)>=startOfToday);
  const dayBefore=(d:Date)=>{let prev=addDays(new Date(d.getFullYear(),d.getMonth(),d.getDate()),-1);while(prev.getDay()===5||prev.getDay()===6)prev=addDays(prev,-1);return prev;};
  const ids=[...new Set(due.flatMap(assignees))];
  const listText=(list:Brief[])=>list.length===1?`"${list[0].title}" מתוכנן להגשה ביום ${dayNames[new Date(list[0].deadline).getDay()]} ב־${timeOf(new Date(list[0].deadline))}`:`${list.length} בריפים מתוכננים להגשה (${list.map(b=>`"${b.title}"`).join(', ')})`;
  for(const id of ids){const n=memberName(id);const mineList=due.filter(b=>assignees(b).includes(id));
   const during=mineList.filter(b=>awayOn(id,new Date(b.deadline)));
   if(during.length){const a=awayOn(id,new Date(during[0].deadline))!;
    out.push({key:'away:'+id,tone:'red',title:`ל${first(n)} ${during.length===1?'בריף':during.length+' בריפים'} להגשה ${a.type==='חופשה'?'בזמן החופשה':a.type==='מחלה'?'בזמן המחלה':a.type==='יום צילום'?'ביום הצילום':'ביום שסומן כלא זמין'}`,text:`${n} ${absencePhrase(a.type)} ${rangeText(a)}, ${and(listText(during))}. כדאי להעביר ${during.length===1?'את הבריף':'את הבריפים'} או לעדכן את ניהול הלקוח.`,briefId:during[0].id});}
   const shortList=mineList.filter(b=>!awayOn(id,new Date(b.deadline))&&awayOn(id,dayBefore(new Date(b.deadline))));
   if(shortList.length){const prev=dayBefore(new Date(shortList[0].deadline));const a=awayOn(id,prev)!;
    out.push({key:'short:'+id,tone:'yellow',title:shortList.length===1?`חלון עבודה קצר לפני "${shortList[0].title}"`:`חלון עבודה קצר לפני ${shortList.length} בריפים של ${first(n)}`,text:`${n} ${absencePhrase(a.type)} ביום ${dayNames[prev.getDay()]}, ${and(shortList.length===1?listText(shortList):`${shortList.length} בריפים מתוכננים להגשה למחרת`)}. כדאי לוודא שהעבודה מתקדמת כבר לפני כן.`,briefId:shortList[0].id});}
  }
  // 4. One person carries far more than the rest of the same team, while others have room.
  const rangeBriefs=briefs.filter(b=>new Date(b.deadline)>=startOfToday);
  for(const group of data.self?[]:[creativePeople,studioPeople]){
   const load=group.filter(m=>memberOk(m)&&!/מנהל/.test(m.role)).map(m=>({m,n:rangeBriefs.filter(b=>assignees(b).includes(m.id)).length,away:ahead.filter(d=>awayOn(m.id,d)).length}));
   if(load.length<3)continue;const avg=load.reduce((a,x)=>a+x.n,0)/load.length;const heavy=load.filter(x=>x.n>=3&&x.n>=avg*1.5).sort((a,b)=>b.n-a.n)[0];
   const free=load.filter(x=>x.n<=Math.floor(avg/2)&&!x.away&&x.m.active&&x!==heavy).sort((a,b)=>a.n-b.n).slice(0,2);
   if(!heavy||!free.length)continue;
   const names=free.map(x=>first(x.m.name));const allZero=free.every(x=>!x.n);
   out.push({key:'capacity:'+heavy.m.id,tone:'blue',title:`${names.map(x=>'ל'+x).join(' ו')} יש מקום ${unit}`,text:(allZero?`${names.join(' ו')} בלי בריפים להגשה ${unit}`:free.map(x=>`ל${first(x.m.name)} ${x.n?(x.n===1?'בריף אחד':x.n+' בריפים'):'אין בריפים'}`).join(' ו')+` להגשה ${unit}`)+`, מול ${heavy.n} אצל ${first(heavy.m.name)}. כדאי לבדוק העברה של חלק מהעבודה.`});
  }
  return out;
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[briefs.map(b=>b.id).join(','),data.members,rangeLabel,picked.join(',')]);

 // One person, team lead or client at a time.
 const optionLabels:[string,string][]=[...people.map(m=>['m:'+m.id,m.name] as [string,string]),...data.accounts.map(a=>['a:'+a.id,a.name] as [string,string]),...clients.map(c=>['c:'+c,c] as [string,string])];
 const pickedLabel=optionLabels.find(([t])=>t===picked[0])?.[1]||'כולם';
 const toggle=(t:string)=>setPicked(p=>p.includes(t)?[]:[t]);
 const chip=(token:string,label:string,close:()=>void)=><label key={token} className="planning-option"><input type="radio" name="planning-person" checked={picked.includes(token)} onClick={()=>{toggle(token);close();}} onChange={()=>{}}/><span>{label}</span></label>;
 const byName=(list:[string,string][])=>[...list].sort((a,b)=>a[1].localeCompare(b[1],'he'));
 const tabs:[typeof peopleTab,string][]=[['all','כולם'],['creative','קריאייטיב'],['studio','סטודיו'],['account','ניהול לקוח'],['clients','לקוחות']];
 const rows=(date:Date)=>{
  const list=byDay(date);const ev=show==='all'||show==='events'?events.filter(e=>dayKey(e.date)===dayKey(date)&&eventOk(e)):[];const av=show==='all'||show==='availability'?absencesOn(date):[];
  return {list,ev,av};
 };
 const rail=<section className="planning-rail" aria-label="תכנון עומסים">
  <div className="v2-rail-heading"><span className="pastel-icon pastel-icon-planning" aria-hidden="true"/><div className="v2-rail-heading-text"><h2>מה צפוי {unit}?</h2><p className="v2-rail-subtitle">עומסים, זמינות ובריפים לפי לוח השנה</p></div></div>
  <div className="planning-rail-scroll">{insights.length?insights.map(i=><article key={i.key} className={'planning-insight tone-'+i.tone}><strong>{i.title}</strong><p>{i.text}</p>{i.briefId&&<button type="button" className="planning-locate" onClick={()=>data.onLocate(i.briefId!)}>למיקום הבריף ברשימה</button>}</article>):<article className="planning-insight tone-blue"><strong>אין חריגות בחיתוך הזה</strong><p>הבריפים, האירועים והזמינות בטווח הזה לא מצביעים על עומס או התנגשות.</p></article>}</div>
 </section>;
 return <>
  {!data.compact&&<div className="planning-filters">
   {!data.hideMine&&(data.mineMenu?data.mineMenu(mine,setMine):<div className="planning-mine" role="group" aria-label="אילו בריפים להציג"><button type="button" aria-pressed={mine} onClick={()=>setMine(true)}>הבריפים שלי</button><button type="button" aria-pressed={!mine} onClick={()=>setMine(false)}>כל הבריפים</button></div>)}
   <div className="planning-selects">
    <PillSelect label="הצג בנוסף" value={show} options={[{value:'none',label:'רק בריפים'},{value:'all',label:'הכול'},{value:'events',label:'אירועים'},{value:'availability',label:'זמינות'}]} onChange={v=>setShow(v as Show)}/>
    <PillSelect label="סוג הבריף" value={type} options={[{value:'all',label:'הכול'},{value:'creative',label:'קריאייטיב'},{value:'studio',label:'סטודיו'}]} onChange={v=>setType(v as typeof type)}/>
    <PillPopover className="planning-people" label="סינון לפי אנשי צוות ולקוחות" text={`בריפים של: ${pickedLabel}`} sizes={['בריפים של: כולם',...optionLabels.map(([,l])=>'בריפים של: '+l)]}>{close=><div className="planning-people-menu">
     <nav className="planning-people-tabs" aria-label="קבוצה">{tabs.map(([v,l])=><button type="button" key={v} aria-pressed={peopleTab===v} onClick={()=>setPeopleTab(v)}>{l}</button>)}</nav>
     <div className="planning-options">{peopleTab==='clients'?clients.map(c=>chip('c:'+c,c,close)):byName([
      ...(peopleTab==='all'||peopleTab==='creative'?creativePeople.map(m=>['m:'+m.id,m.name] as [string,string]):[]),
      ...(peopleTab==='all'||peopleTab==='studio'?studioPeople.map(m=>['m:'+m.id,m.name] as [string,string]):[]),
      ...(peopleTab==='all'||peopleTab==='account'?data.accounts.map(a=>['a:'+a.id,a.name] as [string,string]):[])]).map(([t,l])=>chip(t,l,close))}</div>
     {picked.length>0&&<div className="planning-people-foot"><button type="button" onClick={()=>{setPicked([]);close();}}>ניקוי הבחירה</button></div>}
    </div>}</PillPopover>
   </div>
  </div>}
  <div className="calendar-days-scroll">
   <div className={'pc-grid planning '+mode} role="group" aria-labelledby="calendar-period-title">{days.map(date=>{const {list,ev,av}=rows(date);
    const heavy=overloaded(date);return <section key={dayKey(date)} className={'pc-day '+(dayKey(date)===dayKey(today)?'today ':'')+(heavy?'overloaded ':'')+(mode==='month'&&date.getMonth()!==month?'outside':'')}>
    <div className="pc-day-head"><h3>{dayNames[date.getDay()]} · {fullDate(date)}{list.length>0&&<span className={'pc-count'+(heavy?' is-heavy':'')} title={heavy?'עומס חריג':undefined}> · {list.length===1?'בריף 1':list.length+' בריפים'}</span>}{dayKey(date)===dayKey(today)&&<small>היום</small>}</h3></div>
    {list.map(b=>{const names=assignees(b).map(memberName).filter(Boolean);const other=!data.hideMine&&!mine&&!data.isMine(b);return <button type="button" key={b.id} className={'pc-brief '+(other?'not-mine':b.work)} tabIndex={-1} data-static="true"><span>{timeOf(new Date(b.deadline))} · {b.client} · {b.title}{names.length?' · '+names[0]+(names.length>1?` +${names.length-1}`:''):''}</span></button>;})}
    {ev.length>0&&<><p className="pc-section">אירועים</p>{ev.map(e=><button type="button" key={e.id} className={'pc-row '+kindClass(e.kind)} onClick={()=>onEvent(e)}><span><bdi dir="ltr">{e.time}</bdi> · {e.title.replace(' - ',' · ')} · {e.place}</span></button>)}</>}
    {av.length>0&&<><p className="pc-section">זמינות אנשי צוות</p>{av.map(({member,type})=><div key={member.id+type} className={'pc-row '+absenceClass(type)}><span>כל היום · {type} · {member.name}</span></div>)}</>}
   </section>;})}</div>
  </div>
  {data.railTarget&&createPortal(rail,data.railTarget)}
 </>;
}
