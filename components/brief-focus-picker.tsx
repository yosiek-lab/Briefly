'use client';
// People and clients filter for the brief lists. Same menu as the planning calendar: tabs by group, an alphabetical
// name list in four columns, one choice. The trigger shows only the chosen name (no photo).
import {useState} from 'react';
import {PillPopover} from '@/components/pill-select';
import {focusCategory,type BriefFocus,type FocusCategory} from '@/lib/brief-focus';
import type {DemoState} from '@/lib/briefly';

const TABS:[FocusCategory,string][]=[['all','כולם'],['creative','קריאייטיב'],['studio','סטודיו'],['accounts','ניהול לקוח'],['clients','לקוחות']];
const LABEL='אנשי צוות ולקוחות';

export default function BriefFocusPicker({data,value,onChange,clients:clientNames}:{data:DemoState;value:BriefFocus;onChange:(value:BriefFocus)=>void;clients?:string[]}){
 const users=(data.organization?.users||[]).filter(u=>u.active&&['art','copy','creativeDirector','studio','studioManager','account','accountManager'].includes(u.role));
 const clients=clientNames??(data.organization?.clients||[]).filter(c=>c.active).map(c=>c.name);
 const selected=value.kind==='person'?users.find(u=>u.id===value.id):undefined;
 const label=value.kind==='client'?value.name:selected?.name||'כולם';
 const [tab,setTab]=useState<FocusCategory>('all');
 const byName=<T,>(list:T[],name:(x:T)=>string)=>[...list].sort((a,b)=>name(a).localeCompare(name(b),'he'));
 const people=byName(users.filter(u=>tab==='all'||focusCategory(u)===tab),u=>u.name);
 const isPicked=(kind:'person'|'client',key:string)=>kind==='person'?value.kind==='person'&&value.id===key:value.kind==='client'&&value.name===key;
 const option=(kind:'person'|'client',key:string,text:string,close:()=>void)=><label key={kind+key} className="planning-option"><input type="radio" name="brief-focus-person" checked={isPicked(kind,key)} onClick={()=>{onChange(isPicked(kind,key)?{kind:'all'}:kind==='person'?{kind:'person',id:key}:{kind:'client',name:key});close();}} onChange={()=>{}}/><span>{text}</span></label>;
 const sizes=[`${LABEL}: כולם`,...users.map(u=>`${LABEL}: ${u.name}`),...(data.organization?.clients||[]).filter(c=>c.active).map(c=>`${LABEL}: ${c.name}`)];
 return <div className="brief-focus-control">
  <PillPopover className="planning-people brief-focus-pill" label="סינון לפי אנשי צוות ולקוחות" text={`${LABEL}: ${label}`} sizes={sizes}>{close=><div className="planning-people-menu" onMouseDown={()=>{if(tab==='all'&&value.kind==='client')setTab('clients');}}>
   <nav className="planning-people-tabs" aria-label="קבוצה">{TABS.map(([v,l])=><button type="button" key={v} aria-pressed={tab===v} onClick={()=>setTab(v)}>{l}</button>)}</nav>
   <div className="planning-options">{tab==='clients'?byName(clients,c=>c).map(c=>option('client',c,c,close)):people.map(u=>option('person',u.id,u.name,close))}</div>
   {value.kind!=='all'&&<div className="planning-people-foot"><button type="button" onClick={()=>{onChange({kind:'all'});close();}}>ניקוי הבחירה</button></div>}
  </div>}</PillPopover>
 </div>;
}
