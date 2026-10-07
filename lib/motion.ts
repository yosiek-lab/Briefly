// Briefly · Pastel motion helpers. Visual only: callers run exactly the same update with or without animation.
import {flushSync} from 'react-dom';

// Headings, toolbars and line tabs inside the main panel stay still while the content underneath changes.
const STILL_BARS='main.main-column .design-page-heading, main.main-column .list-toolbar, main.main-column [role=tablist][data-variant=line]';

type ViewTransitionDoc=Document&{startViewTransition?:(update:()=>void)=>{finished:Promise<void>}};

// The panels themselves (the main box, the side rails) never move: only what is inside the main box fades in.
const named=new Set<HTMLElement>();
function name(el:HTMLElement,n:string,cls:string){el.style.viewTransitionName=n;el.style.setProperty('view-transition-class',cls);named.add(el);}
function markBars(){
 document.querySelectorAll<HTMLElement>(STILL_BARS).forEach((el,i)=>name(el,'pastel-bar-'+i,'pastel-bar'));
 const main=document.querySelector<HTMLElement>('main.main-column');
 if(main)[...main.children].forEach((el,i)=>{const h=el as HTMLElement;if(!h.matches(STILL_BARS)&&h.offsetParent!==null)name(h,'pastel-content-'+i,'pastel-content');});
}
function clearBars(){named.forEach(el=>{el.style.viewTransitionName='';el.style.removeProperty('view-transition-class');});named.clear();}

export function reducedMotion(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}

/** Runs a navigation update with a content-only page transition (falls back to an instant update). */
export function pageTransition(update:()=>void){
 const doc=document as ViewTransitionDoc;
 if(!doc.startViewTransition||reducedMotion()||document.visibilityState!=='visible'){update();return;}
 markBars();
 try{
  const transition=doc.startViewTransition(()=>{flushSync(update);markBars();});
  transition.finished.finally(clearBars);
 }catch{clearBars();update();}
}

/** Enables entrance animations only after the first paint, so the dashboard does not animate on load. */
export function enableMotionAfterLoad(){
 if(typeof window==='undefined')return;
 window.setTimeout(()=>document.documentElement.classList.add('motion-ready'),1200);
 // Secondary buttons: the lilac fill grows from the pointer position.
 document.addEventListener('pointermove',event=>{
  const target=(event.target as Element|null)?.closest?.('.motion-fill') as HTMLElement|null;
  if(!target)return;
  const r=target.getBoundingClientRect();
  target.style.setProperty('--fill-x',(event.clientX-r.left)+'px');
  target.style.setProperty('--fill-y',(event.clientY-r.top)+'px');
 },{passive:true});
}
