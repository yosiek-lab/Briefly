// Briefly · Pastel motion helpers. Visual only: callers run exactly the same update with or without animation.
import {flushSync} from 'react-dom';

// Headings, toolbars and line tabs inside the main panel stay still while the content underneath changes.
const STILL_BARS='main.main-column .design-page-heading, main.main-column .list-toolbar, main.main-column [role=tablist][data-variant=line]';

type ViewTransitionDoc=Document&{startViewTransition?:(update:()=>void)=>{finished:Promise<void>}};

function markBars(){document.querySelectorAll<HTMLElement>(STILL_BARS).forEach((el,i)=>{el.style.viewTransitionName='pastel-bar-'+i;el.style.setProperty('view-transition-class','pastel-bar');});}
function clearBars(){document.querySelectorAll<HTMLElement>(STILL_BARS).forEach(el=>{el.style.viewTransitionName='';el.style.removeProperty('view-transition-class');});}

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
