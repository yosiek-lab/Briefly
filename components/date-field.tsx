'use client';
import {useState} from 'react';
import type {ChangeEvent, InputHTMLAttributes} from 'react';
import DeadlinePicker from './deadline-picker';
import {CalendarV2} from './wizard-tools-v2';

/* A date field that reads like the rest of Briefly (12.10.2026) and opens Briefly's own calendar (the deadline picker,
   date-only, any day) instead of the browser's — with the Figma calendar icon (Yosi, 25.10). */
export default function DateField({className='',value,onChange,readOnly,disabled,emptyText,clearLabel,prefix,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,'type'|'prefix'>&{emptyText?:string;clearLabel?:string;prefix?:string}){
 const v=typeof value==='string'?value:'';
 const [open,setOpen]=useState(false);
 const shown=/^\d{4}-\d{2}-\d{2}$/.test(v)?`${Number(v.slice(8,10))}.${Number(v.slice(5,7))}.${v.slice(0,4)}`:(emptyText||'בחירת תאריך');
 const pick=(next:string)=>{const fake={target:{value:next},currentTarget:{value:next}} as unknown as ChangeEvent<HTMLInputElement>;onChange?.(fake);};
 const locked=readOnly||disabled;
 return <span className={'date-field dp-field '+className} data-empty={!v||undefined} data-open={open||undefined}>
  <button type="button" className="dp-trigger" aria-label={(props['aria-label'] as string)||'בחירת תאריך'} aria-haspopup="dialog" aria-expanded={open} disabled={locked} onClick={()=>setOpen(o=>!o)}>
   <span className="date-field-text">{prefix&&<span className="date-field-prefix">{prefix} </span>}{shown}</span>
   <span className="date-field-icon"><CalendarV2/></span>
  </button>
  {open&&!locked&&<span className="dp-pop" onClick={e=>e.preventDefault()}><DeadlinePicker dateOnly anyDay value={v} onChange={pick} onClose={()=>setOpen(false)} extra={clearLabel?{label:clearLabel,onClick:()=>pick('')}:undefined}/></span>}
 </span>;
}
