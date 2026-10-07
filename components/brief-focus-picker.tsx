'use client';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {ChevronDown,X} from 'lucide-react';
import {Popover,PopoverContent,PopoverTrigger} from '@/components/ui/popover';
import {Tabs,TabsList,TabsTrigger} from '@/components/ui/tabs';
import UserAvatar from '@/components/user-avatar';
import {CLIENT_LOGOS} from '@/lib/client-logos';
import {focusCategory,type BriefFocus,type FocusCategory} from '@/lib/brief-focus';
import {ORG_ROLES,type DemoState} from '@/lib/briefly';

type PanelBounds={left:number;top:number;width:number;height:number};
const PANEL_MARGIN=14;
function fitPanel(bounds:PanelBounds):PanelBounds{
 const width=Math.min(bounds.width,window.innerWidth-PANEL_MARGIN*2);
 const height=Math.min(bounds.height,window.innerHeight-PANEL_MARGIN*2);
 return {width,height,left:Math.max(PANEL_MARGIN,Math.min(bounds.left,window.innerWidth-PANEL_MARGIN-width)),top:Math.max(PANEL_MARGIN,Math.min(bounds.top,window.innerHeight-PANEL_MARGIN-height))};
}
function ClientLogo({name}:{name:string}){
 return <span className="brief-focus-client-logo" title={name} aria-label={name}>{CLIENT_LOGOS[name]?<img src={'/client-logos/'+CLIENT_LOGOS[name]} alt=""/>:<span>{name}</span>}</span>;
}
export default function BriefFocusPicker({data,value,onChange}:{data:DemoState;value:BriefFocus;onChange:(value:BriefFocus)=>void}){
 const [open,setOpen]=useState(false),[category,setCategory]=useState<FocusCategory>('all');
 const panelRef=useRef<HTMLDivElement>(null);
 const [bounds,setBounds]=useState<PanelBounds|null>(null);
 const gesture=useRef<{pointerId:number;kind:'move'|'resize';x:number;y:number;bounds:PanelBounds}|null>(null);
 useEffect(()=>{
  if(!open)return;
  const fit=()=>setBounds(current=>current?fitPanel(current):current);
  window.addEventListener('resize',fit);
  return ()=>window.removeEventListener('resize',fit);
 },[open]);
 const startGesture=(event:PointerEvent<HTMLElement>,kind:'move'|'resize')=>{
  if(event.button!==0||!event.isPrimary||!panelRef.current)return;
  if(kind==='move'&&(event.target as HTMLElement).closest('button'))return;
  const rect=panelRef.current.getBoundingClientRect();
  const initial=fitPanel({left:rect.left,top:rect.top,width:rect.width,height:rect.height});
  gesture.current={pointerId:event.pointerId,kind,x:event.clientX,y:event.clientY,bounds:initial};
  setBounds(initial);
  event.currentTarget.setPointerCapture(event.pointerId);
  event.preventDefault();
 };
 const moveGesture=(event:PointerEvent<HTMLElement>)=>{
  const active=gesture.current;
  if(!active||active.pointerId!==event.pointerId)return;
  const initial=active.bounds;
  if(active.kind==='move')setBounds(fitPanel({...initial,left:initial.left+event.clientX-active.x,top:initial.top+event.clientY-active.y}));
  else setBounds({...initial,height:Math.min(window.innerHeight-PANEL_MARGIN-initial.top,Math.max(180,initial.height+event.clientY-active.y))});
 };
 const stopGesture=(event:PointerEvent<HTMLElement>)=>{
  if(gesture.current?.pointerId!==event.pointerId)return;
  gesture.current=null;
  if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
 };
 const users=(data.organization?.users||[]).filter(u=>u.active&&['art','copy','creativeDirector','studio','studioManager','account','accountManager'].includes(u.role));
 const selected=value.kind==='person'?users.find(u=>u.id===value.id):undefined;
 const label=value.kind==='client'?value.name:selected?.name||'כולם';
 const candidates=users.filter(u=>focusCategory(u)===category);
 const roleLabel=(u:typeof users[number])=>u.role==='art'?'ארטים':u.role==='copy'?'קופירייטרים':u.role==='creativeDirector'?'מנהלי קריאייטיב':u.role==='accountManager'?'מנהלות לקוחות':u.role==='account'?'אנשי ניהול לקוח':u.job||ORG_ROLES[u.role];
 const roleOrder=category==='creative'?['ארטים','קופירייטרים','מנהלי קריאייטיב']:category==='accounts'?['מנהלות לקוחות','אנשי ניהול לקוח']:['מנהלת הסטודיו','סטודיו','פוטושופ','מושיין','דיגיטל · AI'];
 const roles=[...new Set(candidates.map(roleLabel))].sort((a,b)=>{const rank=(v:string)=>roleOrder.includes(v)?roleOrder.indexOf(v):roleOrder.length;return rank(a)-rank(b);});
 const clients=(data.organization?.clients||[]).filter(c=>c.active);
 const studioPeople=[...candidates.filter(u=>u.role==='studioManager'),...roles.flatMap(role=>candidates.filter(u=>u.role!=='studioManager'&&roleLabel(u)===role))];
 const peopleGrid=(people:typeof users)=><div className="brief-focus-people">{people.map(u=><button type="button" key={u.id} aria-pressed={value.kind==='person'&&value.id===u.id} onClick={()=>{onChange({kind:'person',id:u.id});setOpen(false);}}><UserAvatar id={u.id} name={u.name}/><span><strong>{u.name}</strong><small>{u.role==='copy'?'קופי':u.job||ORG_ROLES[u.role]}</small></span></button>)}</div>;
 return <div className="brief-focus-control">
  {value.kind!=='all'&&<span className="brief-focus-selected-avatar">{value.kind==='client'?<ClientLogo name={value.name}/>:<UserAvatar id={value.id} name={label}/>}</span>}
  <Popover open={open} onOpenChange={next=>{setOpen(next);gesture.current=null;if(next){setBounds(null);setCategory(value.kind==='client'?'clients':focusCategory(selected));}}}>
   <PopoverTrigger asChild><button type="button" className="v2-filter-trigger brief-focus-trigger" aria-label={'מיון לפי אנשי צוות: '+label}><span>מיון לפי אנשי צוות: <b>{label}</b></span><ChevronDown size={17}/></button></PopoverTrigger>
   <PopoverContent ref={panelRef} data-detached={bounds?'true':undefined} style={bounds?{position:'fixed',left:bounds.left,top:bounds.top,width:bounds.width,height:bounds.height,maxHeight:'calc(100dvh - 28px)'}:undefined} className="brief-focus-popover" align="start" side="bottom" sideOffset={16} collisionPadding={14} dir="rtl" aria-label="מיון לפי אנשי צוות">
    <header title="גרירת החלון" onPointerDown={event=>startGesture(event,'move')} onPointerMove={moveGesture} onPointerUp={stopGesture} onPointerCancel={stopGesture} onLostPointerCapture={stopGesture}><h2>סינון לפי אנשים ולקוחות</h2><button type="button" aria-label="סגירת בחירת אנשי צוות" onClick={()=>setOpen(false)}><X size={21}/></button></header>
    <Tabs value={category} onValueChange={tab=>{setCategory(tab as FocusCategory);if(tab==='all'){onChange({kind:'all'});setOpen(false);}}} dir="rtl">
     <TabsList className="brief-focus-tabs">{([['all','כולם'],['creative','קריאייטיב'],['studio','סטודיו'],['accounts','ניהול לקוח'],['clients','לקוחות']] as const).map(([id,title])=><TabsTrigger key={id} value={id} onClick={()=>{if(id==='all'&&category==='all'){onChange({kind:'all'});setOpen(false);}}}>{title}</TabsTrigger>)}</TabsList>
    </Tabs>
    {category!=='all'&&<div className="brief-focus-options">
     {category==='clients'?<div className="brief-focus-client-grid">{clients.map(client=><button type="button" key={client.id} aria-label={'בחירת לקוח '+client.name} aria-pressed={value.kind==='client'&&value.name===client.name} onClick={()=>{onChange({kind:'client',name:client.name});setOpen(false);}}><ClientLogo name={client.name}/><span>{client.name}</span></button>)}</div>:
      category==='studio'?<section aria-label="אנשי הסטודיו">{peopleGrid(studioPeople)}</section>:
      roles.map(role=><section key={role}><h3>{role}</h3>{peopleGrid(candidates.filter(u=>roleLabel(u)===role))}</section>)}
     {category!=='clients'&&!roles.length&&<p className="brief-focus-empty">אין אנשי צוות במחלקה הזאת.</p>}
    </div>}
    <button type="button" className="brief-focus-resize" aria-label="שינוי גובה החלון" title="גררו להגדלת או הקטנת גובה החלון" onPointerDown={event=>startGesture(event,'resize')} onPointerMove={moveGesture} onPointerUp={stopGesture} onPointerCancel={stopGesture} onLostPointerCapture={stopGesture} onKeyDown={event=>{
     if(!['ArrowUp','ArrowDown'].includes(event.key)||!panelRef.current)return;
     event.preventDefault();
     const rect=panelRef.current.getBoundingClientRect();
     const initial=fitPanel({left:rect.left,top:rect.top,width:rect.width,height:rect.height});
     setBounds({...initial,height:Math.min(window.innerHeight-PANEL_MARGIN-initial.top,Math.max(180,initial.height+(event.key==='ArrowDown'?24:-24)))});
    }}><span aria-hidden="true"/></button>
   </PopoverContent>
  </Popover>
 </div>;
}
