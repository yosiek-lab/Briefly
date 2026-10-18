'use client';
// People and clients filter for the brief lists. Same menu as the planning calendar: tabs by group, an alphabetical
// name list in four columns, one choice. The trigger shows only the chosen name (no photo).
import {useState} from 'react';
import type React from 'react';
import {PillPopover} from '@/components/pill-select';
import type {BriefFocus} from '@/lib/brief-focus';
import type {DemoState,OrgUser} from '@/lib/briefly';
import UserAvatar from '@/components/user-avatar';

// The menu's tabs, per ASSETS (Yosi, 18.10): one tab per role group, and the clients.
type MenuTab='copy'|'art'|'cd'|'studio'|'accounts'|'clients';
const TABS:[MenuTab,string,string[]][]=[['copy','קופירייטרים',['copy']],['art','ארטים',['art']],['cd','מ.קריאייטיב',['creativeDirector']],['studio','סטודיו',['studio','studioManager']],['accounts','ניהול לקוח',['account','accountManager']],['clients','לקוחות',[]]];
const tabOf=(u?:OrgUser):MenuTab=>TABS.find(t=>u&&t[2].includes(u.role))?.[0]||'copy';
const LABEL='בריפים של';

export default function BriefFocusPicker({data,value,onChange,clients:clientNames}:{data:DemoState;value:BriefFocus;onChange:(value:BriefFocus)=>void;clients?:string[]}){
 const users=(data.organization?.users||[]).filter(u=>u.active&&['art','copy','creativeDirector','studio','studioManager','account','accountManager'].includes(u.role));
 const clients=clientNames??(data.organization?.clients||[]).filter(c=>c.active).map(c=>c.name);
 const selected=value.kind==='person'?users.find(u=>u.id===value.id):undefined;
 const label=value.kind==='client'?value.name:selected?.name||'כולם';
 const [tab,setTab]=useState<MenuTab>(()=>value.kind==='client'?'clients':tabOf(selected));
 const byName=<T,>(list:T[],name:(x:T)=>string)=>[...list].sort((a,b)=>name(a).localeCompare(name(b),'he'));
 const roles=TABS.find(t=>t[0]===tab)?.[2]||[];
 const people=byName(users.filter(u=>roles.includes(u.role)),u=>u.name);
 const isPicked=(kind:'person'|'client',key:string)=>kind==='person'?value.kind==='person'&&value.id===key:value.kind==='client'&&value.name===key;
 const pick=(kind:'person'|'client',key:string,close:()=>void)=>{onChange(isPicked(kind,key)?{kind:'all'}:kind==='person'?{kind:'person',id:key}:{kind:'client',name:key});close();};
 const option=(kind:'person'|'client',key:string,text:string,close:()=>void,i:number)=><button type="button" key={kind+key} className={'people-chip'+(isPicked(kind,key)?' is-picked':'')} aria-pressed={isPicked(kind,key)} style={{'--i':i} as React.CSSProperties} onClick={()=>pick(kind,key,close)}>{kind==='person'?<UserAvatar id={key} name={text} className="people-chip-avatar"/>:<span className="people-chip-avatar is-client" aria-hidden="true">{text.slice(0,1)}</span>}<span className="people-chip-text"><strong>{text}</strong><small>פעיל</small></span></button>;
 const sizes=[`${LABEL}: כולם`,...users.map(u=>`${LABEL}: ${u.name}`),...(data.organization?.clients||[]).filter(c=>c.active).map(c=>`${LABEL}: ${c.name}`)];
 return <div className="brief-focus-control">
  <PillPopover className="planning-people brief-focus-pill" label="סינון לפי אנשי צוות ולקוחות" text={`${LABEL}: ${label}`} sizes={sizes}>{close=><div className="planning-people-menu people-menu-v2">
   <nav className="planning-people-tabs" aria-label="קבוצה">{TABS.map(([v,l])=><button type="button" key={v} aria-pressed={tab===v} onClick={()=>setTab(v)}>{l}</button>)}</nav>
   <div className="people-grid" key={tab}>{tab==='clients'?byName(clients,c=>c).map((c,i)=>option('client',c,c,close,i)):people.map((u,i)=>option('person',u.id,u.name,close,i))}</div>
   <div className="people-menu-foot"><button type="button" className="people-all" onClick={()=>{onChange({kind:'all'});close();}}>כולם</button><button type="button" className="people-cancel" onClick={close}>ביטול</button></div>
  </div>}</PillPopover>
 </div>;
}
