'use client';
import type {InputHTMLAttributes} from 'react';

/* A date field that always reads like the rest of Briefly (12.10.2026), whatever the browser's language.
   The native date input still does the work (keyboard, picker); it sits invisibly over the formatted text. QA 12.10 */
export default function DateField({className='',value,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,'type'>){
 const v=typeof value==='string'?value:'';
 const shown=/^\d{4}-\d{2}-\d{2}$/.test(v)?`${Number(v.slice(8,10))}.${Number(v.slice(5,7))}.${v.slice(0,4)}`:'בחירת תאריך';
 return <span className={'date-field '+className} data-empty={!v||undefined}>
  <span className="date-field-text" aria-hidden="true">{shown}</span>
  <svg className="date-field-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/></svg>
  <input type="date" value={v} {...props} onClick={e=>{try{(e.currentTarget as HTMLInputElement).showPicker?.();}catch{}props.onClick?.(e);}}/>
 </span>;
}
