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

/** Expand / collapse: the box opens downward and the rows below slide down with it (and back up on close).
 *  Only transform / clip-path are animated (compositor-friendly), so a heavy page doesn't stall the motion.
 *  Everything that keeps its place in the DOM slides from where it was to where it lands (FLIP). */
const EXPAND_MS=800,COLLAPSE_MS=520;
// soft spring: opens a touch past its height and settles back; closing eases out and lands gently
const SPRING='linear(0, 0.06 6%, 0.24 13%, 0.52 22%, 0.78 32%, 0.95 42%, 1.025 52%, 1.035 60%, 1.015 72%, 1.003 84%, 1)';
const SETTLE='cubic-bezier(.55,0,.25,1)';
// the clip keeps the box's own rounded corners, so its bottom edge looks like the card's edge while it moves
const roundOf=(b:HTMLElement)=>{const r=getComputedStyle(b);return ` round ${r.borderTopLeftRadius} ${r.borderTopRightRadius} ${r.borderBottomRightRadius||'10px'} ${r.borderBottomLeftRadius||'10px'}`;};
const GLIDE='cubic-bezier(.33,0,.15,1)'; // messages: a soft glide, no bounce
// slide whatever kept its place inside a box: a child that moved slides as one piece (its own children ride along)
function innerMoves(box:HTMLElement,rel:Map<Element,number>,t:number){const out:[Element,number][]=[];for(const c of box.children){const was=rel.get(c);const dc=was===undefined?0:was-(c.getBoundingClientRect().top-t);if(Math.abs(dc)>.5){out.push([c,dc]);continue;}for(const g of c.children){const w=rel.get(g);if(w===undefined)continue;const dg=w-(g.getBoundingClientRect().top-t);if(Math.abs(dg)>.5)out.push([g,dg]);}}return out;}
const MOVERS='.brief-card, .brief-group > h3, .brief-group > h4, .member-category-heading, .member-day-group > h4, .priority-empty-drop, [data-message-id]';
const closedStore=new Map<string,{h:number;inner:Map<Element,number>;tops:number[]}>();
const keyOf=(b:HTMLElement)=>b.dataset.messageId?'m:'+b.dataset.messageId:b.dataset.briefId?'b:'+b.dataset.briefId:'';
const closedLayout={has:(b:HTMLElement)=>closedStore.has(keyOf(b)),get:(b:HTMLElement)=>{const v=closedStore.get(keyOf(b));if(!v)return undefined;
  // nodes may have been re-created since: fall back to matching by position in the box
  const now=innerOf(b);if(now.some(n=>v.inner.has(n)))return v;const inner=new Map<Element,number>();now.forEach((n,i)=>{if(i<v.tops.length)inner.set(n,v.tops[i]);});return {...v,inner};},
 set:(b:HTMLElement,v:{h:number;inner:Map<Element,number>})=>{const k=keyOf(b);if(k)closedStore.set(k,{...v,tops:[...v.inner.values()]});},
 delete:(b:HTMLElement)=>{closedStore.delete(keyOf(b));}};
const innerOf=(box:HTMLElement)=>[...box.querySelectorAll(':scope > *, :scope > * > *')].filter(n=>n.getClientRects().length>0);
// parts that exist only in one of the two states (direct children, or children of a part that stays)
function extraParts(box:HTMLElement,known:Map<Element,number>){const out:HTMLElement[]=[];for(const c of box.children){if(!known.has(c)){out.push(c as HTMLElement);continue;}for(const g of c.children)if(!known.has(g)&&(g as HTMLElement).getClientRects().length)out.push(g as HTMLElement);}return out;}
function scopeOf(box:HTMLElement){return (box.closest('.brief-list, .inbox, .v2-rail-panel, aside, main') as HTMLElement|null)||document.body;}
function slide(el:Element,from:number,to:number,ms:number,easing:string){if(Math.abs(from-to)<.5)return null;return (el as HTMLElement).animate([{transform:`translateY(${from}px)`},{transform:`translateY(${to}px)`}],{duration:ms,easing});}
export function smoothToggle(boxes:(HTMLElement|null|undefined)[],update:()=>void,closing=false){
 const els=[...new Set(boxes.filter((e):e is HTMLElement=>!!e&&typeof e.animate==='function'))];
 if(!els.length){update();return;}
 // opening one while another is open: the open one folds away first, then the new one opens
 if(!closing&&els.length>1){const [main,...rest]=els;const other=rest.find(o=>closedLayout.has(o));
  if(other){runToggle([other],((pre:()=>void)=>runToggle([main],update,false,undefined,pre)) as unknown as ()=>void,true,()=>{});return;}}
 runToggle(els,update,closing);
}
function runToggle(els:HTMLElement[],update:()=>void,closing:boolean,chain?:()=>void,pre?:()=>void){
 const scope=scopeOf(els[0]);
 const movers=[...scope.querySelectorAll<HTMLElement>(MOVERS)].filter(n=>!els.some(b=>b!==n&&b.contains(n)));
 const topOf=(n:Element)=>n.getBoundingClientRect().top;
 if(closing&&els.length===1){
  const box=els[0];const saved=closedLayout.get(box);const h=box.getBoundingClientRect().height;
  if(saved&&saved.h<h-1){
   const msg=!!box.dataset.messageId;const delta=h-saved.h,boxTop=topOf(box);const below=movers.filter(n=>n!==box&&topOf(n)>boxTop+1);
   const anims:Animation[]=[];
   box.classList.add('is-collapsing');
   anims.push(box.animate([{clipPath:`inset(0 0 0px 0${roundOf(box)})`},{clipPath:`inset(0 0 ${delta}px 0${roundOf(box)})`}],{duration:COLLAPSE_MS,easing:msg?GLIDE:SETTLE,fill:'forwards'}));
   below.forEach(n=>{const a=slide(n,0,-delta,COLLAPSE_MS,msg?GLIDE:SETTLE);if(a){(a.effect as KeyframeEffect).updateTiming({fill:'forwards'});anims.push(a);}});
   // drawer: the extra content slides back up under the part above it (clipped at its own top), fading a little
   {const xs=extraParts(box,saved.inner);const g=Math.min(...xs.map(n=>topOf(n)));xs.forEach(n=>{const c=Math.max(0,delta-(topOf(n)-g));anims.push(n.animate([{transform:'translateY(0px)',clipPath:'inset(0px 0 0 0)',opacity:1},{transform:`translateY(${-delta}px)`,clipPath:`inset(${c}px 0 0 0)`,opacity:.35}],{duration:COLLAPSE_MS,easing:msg?GLIDE:SETTLE,fill:'forwards'}));});}
   const boxTop0=topOf(box);innerMoves(box,saved.inner,boxTop0).forEach(([n,d])=>{const a=slide(n,0,d,COLLAPSE_MS,msg?GLIDE:SETTLE);if(a){(a.effect as KeyframeEffect).updateTiming({fill:'forwards'});anims.push(a);}});
   anims[0].onfinish=()=>{box.classList.remove('is-collapsing');closedLayout.delete(box);if(chain){(update as unknown as (pre:()=>void)=>void)(()=>anims.forEach(a=>a.cancel()));}else{flushSync(update);anims.forEach(a=>a.cancel());}};
   return;
  }
 }
 // open (or anything else): render the new state, then slide everything from where it was
 const before=new Map<Element,number>();movers.forEach(n=>before.set(n,topOf(n)));
 const boxBefore=els.map(b=>({b,h:b.getBoundingClientRect().height,top:topOf(b),inner:new Map(innerOf(b).map(n=>[n,topOf(n)-topOf(b)] as [Element,number]))}));
 pre?.();
 flushSync(update);
 const msgs=els.some(b=>!!b.dataset.messageId),EASE=msgs?GLIDE:SPRING,MS=msgs?680:EXPAND_MS;
 movers.forEach(n=>{if(!n.isConnected)return;const was=before.get(n);if(was===undefined)return;slide(n,was-topOf(n),0,MS,EASE);});
 boxBefore.forEach(({b,h,top,inner})=>{if(!b.isConnected)return;const nh=b.getBoundingClientRect().height;
  if(nh>h+1){
   const t=topOf(b);closedLayout.set(b,{h,inner});
   b.classList.remove('is-collapsing');b.classList.add('is-expanding');window.setTimeout(()=>b.classList.remove('is-expanding'),EXPAND_MS);
   b.animate([{clipPath:`inset(0 0 ${nh-h}px 0${roundOf(b)})`},{clipPath:`inset(0 0 0px 0${roundOf(b)})`}],{duration:MS,easing:EASE});
   // the parts that were already visible slide from their closed spot to their open spot
   innerMoves(b,inner,t).forEach(([n,d])=>slide(n,d,0,MS,EASE));
   // drawer: the new content slides out from under the part above it, together with the box edge
   {const d=nh-h;const xs=extraParts(b,inner);const g=Math.min(...xs.map(n=>topOf(n)));xs.forEach(n=>{const c=Math.max(0,d-(topOf(n)-g));n.animate([{transform:`translateY(${-d}px)`,clipPath:`inset(${c}px 0 0 0)`,opacity:.35},{transform:'translateY(0px)',clipPath:'inset(0px 0 0 0)',opacity:1}],{duration:MS,easing:EASE});});}
   void top;
  }else closedLayout.delete(b);
 });
}
/** Remember how a box looks while closed, for a box that is about to be opened without an animation. */
export function rememberClosed(box:HTMLElement|null|undefined){if(!box)return;const t=box.getBoundingClientRect().top;closedLayout.set(box,{h:box.getBoundingClientRect().height,inner:new Map(innerOf(box).map(n=>[n,n.getBoundingClientRect().top-t] as [Element,number]))});}
