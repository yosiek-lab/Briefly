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
 // Pill bars outside the main box stay live during a page change, so their pill keeps sliding.
 document.querySelectorAll<HTMLElement>('.has-pill-slider').forEach((el,i)=>{if(!el.closest('main.main-column')&&el.offsetParent!==null)name(el,'pastel-pill-'+i,'pastel-bar');});
 const main=document.querySelector<HTMLElement>('main.main-column');
 if(main)[...main.children].forEach((el,i)=>{const h=el as HTMLElement;if(!h.matches(STILL_BARS)&&h.offsetParent!==null)name(h,'pastel-content-'+i,h.querySelector('.brief-list')?'pastel-list':'pastel-content');});
}
function clearBars(){named.forEach(el=>{el.style.viewTransitionName='';el.style.removeProperty('view-transition-class');});named.clear();}

// Demo: the motion is part of the design, so it plays even when the OS asks for reduced motion.
export function reducedMotion(){return false;}

/** Runs a navigation update with a content-only page transition (falls back to an instant update). */
export function pageTransition(update:()=>void){
 const doc=document as ViewTransitionDoc;
 if(!doc.startViewTransition||reducedMotion()||document.visibilityState!=='visible'){update();return;}
 // A page change from a pill bar: no snapshot transition (it would freeze the sliding pill). The pill slides on the
 // compositor while the new page renders, and the new content fades in with a plain CSS animation.
 // A pill-bar click is replayed only after the pill has finished sliding (see enableSlidingPills); its page
 // renders straight away and the new content fades in, with no snapshot over the bar.
 if(replayingPill){update();requestAnimationFrame(fadeInContent);return;}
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

// Pill bars: the white "selected" pill slides between tabs instead of jumping.
const PILL_BARS='.design-top-tabs, .admin-stats-top-tabs, .personal-view-tabs, .calendar-top-tabs';
const PILL_SELECTED=':scope>:is(button,[data-slot=tabs-trigger]):is(.selected,[aria-pressed=true],[data-state=active],[aria-selected=true])';
function placePills(){
 document.querySelectorAll<HTMLElement>('.pill-slider').forEach(el=>{const bar=el.parentElement;if(!bar||!bar.matches(PILL_BARS)){bar?.classList.remove('has-pill-slider');el.remove();}});
 document.querySelectorAll<HTMLElement>(PILL_BARS).forEach(bar=>{
  if(bar.querySelector(':scope .admin-stats-top-tabs, :scope>.design-top-tabs')){bar.querySelector(':scope>.pill-slider')?.remove();bar.classList.remove('has-pill-slider');return;} // outer wrapper of a nested bar
  // While a pressed tab waits for its pill (the click runs after the slide), don't pull the pill back to the old tab.
  if(bar===pressedBar&&performance.now()-lastPillPress<PILL_MS+250)return;
  let pill=bar.querySelector<HTMLElement>(':scope>.pill-slider');
  const sel=bar.querySelector<HTMLElement>(PILL_SELECTED);
  if(!sel){if(pill)pill.style.opacity='0';return;}
  if(!pill){pill=document.createElement('span');pill.className='pill-slider';pill.setAttribute('aria-hidden','true');bar.insertBefore(pill,bar.firstChild);bar.classList.add('has-pill-slider');pill.style.transition='none';}
  const b=bar.getBoundingClientRect(),r=sel.getBoundingClientRect();
  pill.style.opacity='1';pill.style.width=r.width+'px';pill.style.height=r.height+'px';pill.style.transform=`translate(${r.left-b.left+bar.scrollLeft-bar.clientLeft}px,${r.top-b.top-bar.clientTop}px)`;
  if(pill.style.transition==='none')requestAnimationFrame(()=>{pill!.style.transition='';});
 });
}
let lastPillPress=-1e9,pressedBar:HTMLElement|null=null;
const PILL_MS=380;
let replayingPill=false;
// A click on a tab of a pill bar waits until the pill has slid to it, then runs: the page render never stalls the slide.
function delayPillClicks(){
 document.addEventListener('click',e=>{
  if(replayingPill||!(e.target instanceof Element))return;
  const btn=e.target.closest<HTMLElement>('button');const bar=btn?.parentElement;
  if(!btn||!bar||!bar.matches(PILL_BARS)||!bar.classList.contains('has-pill-slider'))return;
  if(btn.matches('[aria-pressed=true],[aria-current=page],.selected'))return;
  const wait=PILL_MS-(performance.now()-lastPillPress);if(wait<=0)return;
  e.stopPropagation();e.preventDefault();
  window.setTimeout(()=>{replayingPill=true;try{btn.click();}finally{replayingPill=false;}},wait);
 },true);
}
function fadeInContent(){const main=document.querySelector<HTMLElement>('main.main-column, .statistics-workspace');if(!main)return;main.classList.remove('pastel-fade-in');void main.offsetWidth;main.classList.add('pastel-fade-in');window.setTimeout(()=>main.classList.remove('pastel-fade-in'),1200);}
function movePillTo(btn:HTMLElement){lastPillPress=performance.now();const bar=btn.parentElement as HTMLElement|null;pressedBar=bar;const pill=bar?.querySelector<HTMLElement>(':scope>.pill-slider');if(!bar||!pill)return;
 const b=bar.getBoundingClientRect(),r=btn.getBoundingClientRect(),p=pill.getBoundingClientRect();
 const to=`translate(${r.left-b.left+bar.scrollLeft-bar.clientLeft}px,${r.top-b.top-bar.clientTop}px)`,from=`translate(${p.left-b.left+bar.scrollLeft-bar.clientLeft}px,${p.top-b.top-bar.clientTop}px)`;
 // The slide is a Web Animation from where the pill is now: it plays whatever CSS transitions or page updates do meanwhile.
 pill.getAnimations().forEach(a=>a.cancel());pill.style.transition='none';pill.style.width=r.width+'px';pill.style.transform=to;
 if(Math.abs(p.left-r.left)<1&&Math.abs(p.width-r.width)<1)return;
 pill.animate([{transform:from,width:p.width+'px'},{transform:to,width:r.width+'px'}],{duration:PILL_MS,easing:'cubic-bezier(.22,1,.36,1)'});
}
export function enableSlidingPills(){
 if(typeof window==='undefined')return;
 // Move the pill the moment a tab is pressed, before the page update (and its transition) runs.
 document.addEventListener('pointerdown',e=>{const btn=(e.target as Element|null)?.closest?.('button,[data-slot=tabs-trigger]') as HTMLElement|null;if(btn&&btn.parentElement?.matches(PILL_BARS)&&!btn.matches(':disabled'))movePillTo(btn);},true);
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;placePills();});};
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-pressed','data-state','aria-selected']});
 window.addEventListener('resize',schedule);schedule();
 delayPillClicks();
}

/** Expand / collapse with the box growing downward (and shrinking back), pushing whatever is below it.
 *  open: the update renders first, then each box grows from its old height. close: each box shrinks to the
 *  height it had before it was opened, and only then the update removes the extra content. */
const EXPAND_MS=800,COLLAPSE_MS=520;
// soft spring: grows a touch past its height and settles back; closing eases out and lands gently
const SPRING='linear(0, 0.06 6%, 0.24 13%, 0.52 22%, 0.78 32%, 0.95 42%, 1.025 52%, 1.035 60%, 1.015 72%, 1.003 84%, 1)';
const SETTLE='cubic-bezier(.55,0,.25,1)';
export function smoothToggle(boxes:(HTMLElement|null|undefined)[],update:()=>void,closing=false){
 const els=boxes.filter((e):e is HTMLElement=>!!e&&typeof e.animate==='function');
 if(!els.length){update();return;}
 const before=els.map(e=>e.getBoundingClientRect().height);
 const finish=(e:HTMLElement)=>{e.style.height='';e.style.overflow='';};
 if(closing){
  let left=els.length;const done=()=>{if(--left===0){flushSync(update);els.forEach(e=>{finish(e);e.classList.remove('is-collapsing');});}};
  els.forEach((e,i)=>{const to=Number(e.dataset.closedHeight||0);if(!to||to>=before[i]){done();return;}
   e.getAnimations().forEach(a=>a.cancel());e.style.overflow='hidden';e.classList.add('is-collapsing');
   const a=e.animate([{height:before[i]+'px'},{height:to+'px'}],{duration:COLLAPSE_MS,easing:SETTLE,fill:'forwards'});
   a.onfinish=()=>{done();a.cancel();};});
  return;
 }
 flushSync(update);
 els.forEach((e,i)=>{const to=e.getBoundingClientRect().height;if(Math.abs(to-before[i])<1)return;
  if(to>before[i]){e.dataset.closedHeight=String(before[i]);e.classList.remove('is-collapsing');e.classList.add('is-expanding');window.setTimeout(()=>e.classList.remove('is-expanding'),EXPAND_MS);}
  e.getAnimations().forEach(a=>a.cancel());e.style.overflow='hidden';
  const a=e.animate([{height:before[i]+'px'},{height:to+'px'}],{duration:to>before[i]?EXPAND_MS:COLLAPSE_MS,easing:to>before[i]?SPRING:SETTLE});
  a.onfinish=()=>finish(e);a.oncancel=()=>finish(e);});
}
