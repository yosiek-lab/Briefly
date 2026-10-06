'use client';
import {Fragment,useEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type KeyboardEvent as ReactKeyboardEvent} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import UserAvatar from '@/components/user-avatar';
import {memberStatus,memberUser,displayBriefNumber,deadlineText,WORK,briefTraffic,USERS,type Brief,type DemoState} from '@/lib/briefly';
import {PLAN_DAYS,memberQueue,dateForPlanDay,planDay,type PlanDay,type MemberPlacement} from '@/lib/work-planning';

type Drag={pointerId:number;x:number;y:number;startX:number;startY:number;left:number;top:number;width:number;height:number;offsetX:number;offsetY:number;active:boolean;original?:MemberPlacement};
export default function MemberPlacementDialog({data,brief,memberId,value,onClose,onConfirm}:{data:DemoState;brief:Brief;memberId:string;value?:MemberPlacement;onClose:()=>void;onConfirm:(value:MemberPlacement)=>void}){
 const member=data.members.find(m=>m.id===memberId)!;
 const [placement,setPlacement]=useState<MemberPlacement|undefined>(value);
 const [drag,setDrag]=useState<Drag|null>(null);
 const dragRef=useRef<Drag|null>(null),placementRef=useRef(placement);
 const listRef=useRef<HTMLDivElement>(null),rowRef=useRef<HTMLDivElement>(null);
 const queues=Object.fromEntries(PLAN_DAYS.map(day=>[day,memberQueue(data,memberId,day).filter(b=>b.id!==brief.id)])) as Record<PlanDay,Brief[]>;
 const days=PLAN_DAYS.filter(day=>day!=='מחרתיים'||queues[day].length||value&&planDay(value.date)===day);
 const choose=(next:MemberPlacement|undefined)=>{
  placementRef.current=next;
  setPlacement(old=>old?.date===next?.date&&old?.beforeId===next?.beforeId?old:next);
 };
 const findPosition=(x:number,y:number)=>{
  const list=listRef.current;if(!list)return;
  const rect=list.getBoundingClientRect();
  if(x<rect.left-30||x>rect.right+30||y<rect.top||y>rect.bottom)return;
  const sections=[...list.querySelectorAll<HTMLElement>('[data-placement-day]')];
  const section=sections.find((el,index)=>y<(sections[index+1]?.getBoundingClientRect().top??Infinity));
  if(!section)return;
  const day=section.dataset.placementDay as PlanDay;
  const rows=[...section.querySelectorAll<HTMLElement>('[data-placement-brief]')];
  const before=rows.find(el=>{const r=el.getBoundingClientRect();return y<r.top+r.height/2;});
  choose({date:dateForPlanDay(day),beforeId:before?Number(before.dataset.placementBrief):undefined});
 };
 const finish=(cancel=false)=>{
  const current=dragRef.current;if(!current)return;
  if(cancel)choose(current.original);
  dragRef.current=null;setDrag(null);
  if(current.active)requestAnimationFrame(()=>rowRef.current?.focus({preventScroll:true}));
 };
 const start=(event:ReactPointerEvent<HTMLDivElement>)=>{
  if(event.button!==0||(event.target as HTMLElement).closest('button'))return;
  event.preventDefault();
  const rect=event.currentTarget.getBoundingClientRect();
  const next:Drag={pointerId:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height,offsetX:event.clientX-rect.left,offsetY:event.clientY-rect.top,active:false,original:placementRef.current};
  dragRef.current=next;setDrag(next);
 };
 const isDragging=!!drag;
 useEffect(()=>{
  if(!isDragging)return;
  const move=(event:PointerEvent)=>{
   const current=dragRef.current;if(!current||event.pointerId!==current.pointerId)return;
   event.preventDefault();
   const next={...current,x:event.clientX,y:event.clientY,left:event.clientX-current.offsetX,top:event.clientY-current.offsetY,active:current.active||Math.hypot(event.clientX-current.startX,event.clientY-current.startY)>4};
   dragRef.current=next;setDrag(next);
   if(next.active)findPosition(next.x,next.y);
  };
  const up=(event:PointerEvent)=>{if(event.pointerId===dragRef.current?.pointerId)finish();};
  const cancel=()=>finish(true);
  let frame=0;
  const scroll=()=>{
   const current=dragRef.current,list=listRef.current;
   if(current?.active&&list){
    const rect=list.getBoundingClientRect(),edge=42;
    const speed=current.y<rect.top+edge?-Math.min(12,(rect.top+edge-current.y)/3):current.y>rect.bottom-edge?Math.min(12,(current.y-rect.bottom+edge)/3):0;
    if(speed&&current.x>=rect.left-30&&current.x<=rect.right+30){const old=list.scrollTop;list.scrollTop+=speed;if(old!==list.scrollTop)findPosition(current.x,Math.max(rect.top+1,Math.min(rect.bottom-1,current.y)));}
   }
   frame=requestAnimationFrame(scroll);
  };
  frame=requestAnimationFrame(scroll);
  window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);};
 },[isDragging]);
 const keyboard=(event:ReactKeyboardEvent<HTMLDivElement>)=>{
  if(event.target!==event.currentTarget||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
  event.preventDefault();
  const positions=days.flatMap(day=>[...queues[day].map(b=>({date:dateForPlanDay(day),beforeId:b.id})),{date:dateForPlanDay(day),beforeId:undefined}]);
  const index=positions.findIndex(p=>p.date===placement?.date&&p.beforeId===placement?.beforeId);
  const next=event.key==='Home'?0:event.key==='End'?positions.length-1:Math.max(0,Math.min(positions.length-1,index+(event.key==='ArrowUp'?-1:1)));
  choose(positions[next]);requestAnimationFrame(()=>{rowRef.current?.focus({preventScroll:true});rowRef.current?.scrollIntoView({block:'nearest'});});
 };
 const content=(overlay=false)=><><span className="placement-brief-title">{brief.client}<span className="placement-dot"> · </span><strong>{brief.title}</strong></span><button type="button" className="placement-confirm-inline" disabled={!placement||!!drag?.active} tabIndex={overlay?-1:0} onClick={()=>placement&&onConfirm(placement)}>אישור שיבוץ</button><span className="placement-source-deadline"><img src="/brief-status-icons/deadline-default.svg" alt=""/>{deadlineText(brief.deadline)}</span></>;
 const incoming=()=> <div ref={rowRef} className={'placement-moving-row'+(drag?.active?' is-placeholder':'')} dir="rtl" tabIndex={drag?.active?-1:0} role="group" aria-label={'שיבוץ '+brief.client+' · '+brief.title} aria-describedby="placement-keyboard-help" onPointerDown={start} onKeyDown={keyboard} onDragStart={e=>e.preventDefault()}>{content()}</div>;
 const selectedDay=placement?planDay(placement.date):null;
 return <Dialog open onOpenChange={open=>{if(!open)onClose();}}><DialogContent className="placement-dialog" dir="rtl" showCloseButton={false} onEscapeKeyDown={event=>{if(dragRef.current){event.preventDefault();finish(true);}}}>
  <header className="placement-dialog-header"><div className="placement-person"><UserAvatar id={memberUser(memberId)} name={member.name}/><div><DialogTitle>שיבוץ בריף</DialogTitle><p>{member.name} · {member.role==='קופירייטרים'?'קופי':member.role}</p></div></div><button type="button" className="placement-close" aria-label="סגירת חלון השיבוץ" onClick={onClose}><X size={26}/></button></header>
  <DialogDescription className="placement-instruction">יש לגרור את הבריף ולשבצו לפי סדר עדיפות</DialogDescription>
  <p id="placement-keyboard-help" className="sr-only">אפשר להזיז את הבריף גם באמצעות החצים למעלה ולמטה במקלדת, ואז לאשר את השיבוץ.</p>
  {!placement&&<div className="placement-source-home">{incoming()}</div>}
  <div ref={listRef} className="placement-queue-scroll">{days.map(day=>{
   const rows=queues[day],insertIndex=selectedDay===day?(placement?.beforeId===undefined?rows.length:rows.findIndex(b=>b.id===placement.beforeId)):-1;
   return <section className="placement-day" key={day} data-placement-day={day}><h3>{day==='בהמשך'?'מתוכנן להמשך':'מתוכנן ל'+day} ({rows.length+(selectedDay===day?1:0)})</h3><div className="placement-day-rows">{rows.map((b,index)=><Fragment key={b.id}>{insertIndex===index&&incoming()}<div data-placement-brief={b.id} className={'placement-queue-row '+(b.frozen?'frozen':memberStatus(b,memberId))+(briefTraffic(b)!==briefTraffic(brief)?' other-traffic':'')} data-tip={briefTraffic(b)!==briefTraffic(brief)?'בריף של '+(USERS[briefTraffic(b)]?.full||''):undefined}><span className="placement-rank">{index+1+(insertIndex>=0&&insertIndex<=index?1:0)}</span><span className="placement-queue-title">{displayBriefNumber(b)} · {b.client} · {b.title}</span><span className="placement-queue-meta">{b.frozen?'מוקפא':WORK[memberStatus(b,memberId)]} · {deadlineText(b.deadline)}</span></div></Fragment>)}{selectedDay===day&&(insertIndex===rows.length||insertIndex<0)&&incoming()}</div></section>;
  })}</div>
  <div className="sr-only" aria-live="polite">{placement?'הבריף שובץ ל'+planDay(placement.date):'יש לבחור מיקום לבריף'}</div>
  {drag?.active&&createPortal(<div className="placement-moving-row placement-drag-overlay" dir="rtl" aria-hidden="true" style={{left:drag.left,top:drag.top,width:drag.width,height:drag.height}}>{content(true)}</div>,document.body)}
 </DialogContent></Dialog>;
}
