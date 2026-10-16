'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ChevronDown} from 'lucide-react';

// A pill-shaped select. Its width is fixed by the longest possible label, so switching options never resizes it.
export function PillPopover({text,sizes,label,className='',children}:{text:string;sizes:string[];label:string;className?:string;children:(close:()=>void)=>ReactNode}){
 const [open,setOpen]=useState(false);const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!open)return;const down=(e:MouseEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false);};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('mousedown',down);document.addEventListener('keydown',key);return()=>{document.removeEventListener('mousedown',down);document.removeEventListener('keydown',key);};},[open]);
 return <div className={'pill-select '+className} ref={ref}>
  <button type="button" className="pill-select-button" aria-label={label} aria-haspopup="true" aria-expanded={open} onClick={()=>setOpen(o=>!o)}>
   <span className="pill-select-sizer">{[text,...sizes.filter(s=>s!==text)].map((s,i)=><span key={s} className={i?'':'current'} aria-hidden={i?true:undefined}>{s.includes(': ')?<>{s.slice(0,s.indexOf(': ')+2)}<b>{s.slice(s.indexOf(': ')+2)}</b></>:s}</span>)}</span>
   <ChevronDown size={14} strokeWidth={1.6} aria-hidden="true"/>
  </button>
  {open&&<div className="pill-select-menu">{children(()=>setOpen(false))}</div>}
 </div>;
}

export default function PillSelect({label,value,options,onChange}:{label:string;value:string;options:{value:string;label:string}[];onChange:(value:string)=>void}){
 const current=options.find(o=>o.value===value)||options[0];
 return <PillPopover label={label} text={`${label}: ${current.label}`} sizes={options.map(o=>`${label}: ${o.label}`)}>{close=><ul role="listbox" aria-label={label}>{options.map(o=><li key={o.value}><button type="button" role="option" aria-selected={o.value===current.value} onClick={()=>{onChange(o.value);close();}}>{o.label}</button></li>)}</ul>}</PillPopover>;
}
