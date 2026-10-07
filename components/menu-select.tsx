'use client';
// A drop-in for <select>: the field itself stays the native <select> (same look, value, `required`, validation),
// but its list opens as Briefly's own menu instead of the browser's native list, so every menu looks the same.
import {Children,isValidElement,useEffect,useLayoutEffect,useRef,useState,type ReactNode,type ReactElement,type SelectHTMLAttributes,type CSSProperties} from 'react';
import {createPortal} from 'react-dom';

type Opt={value:string;label:ReactNode;disabled?:boolean;group?:string};
function readOptions(children:ReactNode,group?:string):Opt[]{
 const out:Opt[]=[];
 Children.forEach(children,child=>{
  if(!isValidElement(child))return;
  const el=child as ReactElement<{value?:string|number;children?:ReactNode;disabled?:boolean;label?:string;hidden?:boolean}>;
  if(el.type==='optgroup'){out.push(...readOptions(el.props.children,el.props.label));return;}
  if(el.type==='option'){if(el.props.hidden||(el.props.disabled&&String(el.props.value??'')===''))return;const v=el.props.value??(typeof el.props.children==='string'?el.props.children:'');out.push({value:String(v),label:el.props.children,disabled:el.props.disabled,group});return;}
  if(el.props&&(el.props as {children?:ReactNode}).children!==undefined)out.push(...readOptions((el.props as {children?:ReactNode}).children,group));
 });
 return out;
}
function setNativeValue(sel:HTMLSelectElement,v:string){
 const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;setter?.call(sel,v);
 sel.dispatchEvent(new Event('change',{bubbles:true}));
}

export default function MenuSelect(props:SelectHTMLAttributes<HTMLSelectElement>){
 const {children,onMouseDown,onKeyDown,...rest}=props;
 const ref=useRef<HTMLSelectElement>(null),menuRef=useRef<HTMLDivElement>(null);
 const [open,setOpen]=useState(false),[pos,setPos]=useState<CSSProperties>({}),[host,setHost]=useState<HTMLElement|null>(null);
 const options=readOptions(children);
 const place=()=>{const sel=ref.current;if(!sel)return;const container=(sel.closest('[data-slot=dialog-content],[role=dialog]') as HTMLElement|null)||document.body;setHost(container);
  const r=sel.getBoundingClientRect(),c=container===document.body?{top:0,left:0}:container.getBoundingClientRect(),fixed=container===document.body;
  const below=window.innerHeight-r.bottom,up=below<220&&r.top>below,max=Math.max(160,Math.min(320,(up?r.top:below)-16));
  setPos({position:fixed?'fixed':'absolute',right:'auto',top:up?'auto':r.bottom-c.top+6+(fixed?0:container.scrollTop),bottom:up?(fixed?window.innerHeight-r.top+6:c.top+container.clientHeight-r.top+6):undefined,left:r.left-c.left+(fixed?0:container.scrollLeft),minWidth:r.width,maxHeight:max});};
 useLayoutEffect(()=>{if(open)place();},[open]);
 useEffect(()=>{if(!open)return;
  const down=(e:MouseEvent)=>{const t=e.target as Node;if(!menuRef.current?.contains(t)&&!ref.current?.contains(t))setOpen(false);};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false);ref.current?.focus();}};
  const move=(e:Event)=>{if(menuRef.current&&e.target instanceof Node&&menuRef.current.contains(e.target))return;setOpen(false);};
  document.addEventListener('mousedown',down,true);document.addEventListener('keydown',key,true);window.addEventListener('resize',move);window.addEventListener('scroll',move,true);
  requestAnimationFrame(()=>menuRef.current?.querySelector<HTMLButtonElement>('[aria-selected=true],[role=option]')?.scrollIntoView({block:'nearest'}));
  return()=>{document.removeEventListener('mousedown',down,true);document.removeEventListener('keydown',key,true);window.removeEventListener('resize',move);window.removeEventListener('scroll',move,true);};},[open]);
 const current=String(props.value??ref.current?.value??'');
 const choose=(v:string)=>{setOpen(false);const sel=ref.current;if(sel&&sel.value!==v)setNativeValue(sel,v);sel?.focus();};
 let lastGroup:string|undefined;
 return <>
  <select ref={ref} {...rest} data-menu-open={open||undefined}
   onMouseDown={e=>{onMouseDown?.(e);if(e.button!==0||props.disabled)return;e.preventDefault();ref.current?.focus();setOpen(o=>!o);}}
   onKeyDown={e=>{onKeyDown?.(e);if([' ','Enter'].includes(e.key)||(e.altKey&&e.key==='ArrowDown')||e.key==='F4'){e.preventDefault();setOpen(true);}}}>{children}</select>
  {open&&host&&createPortal(<div ref={menuRef} className={'menu-select-menu pill-select-menu'+((rest as Record<string,unknown>)['data-menu-class']?' '+String((rest as Record<string,unknown>)['data-menu-class']):'')} role="listbox" dir="rtl" style={pos}><ul>{options.map((o,i)=>{const head=o.group&&o.group!==lastGroup;lastGroup=o.group;return <li key={o.value+'|'+i}>{head&&<small className="menu-select-group">{o.group}</small>}<button type="button" role="option" aria-selected={o.value===current} disabled={o.disabled} onClick={()=>choose(o.value)}>{o.label}</button></li>;})}</ul></div>,host)}
 </>;
}
