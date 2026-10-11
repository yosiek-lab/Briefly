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
  const wasStats=!!document.querySelector('.statistics-workspace');
  const transition=doc.startViewTransition(()=>{flushSync(update);markBars();
   // entering the statistics (Yosi, 12.10)
   // the boxes themselves stay put, as on every other page — only what is inside them fades in
   if(!wasStats)document.querySelectorAll<HTMLElement>('.statistics-workspace :is(.statistics-data,.statistics-insight-rail)').forEach(box=>{box.classList.remove('pastel-fade-in');void box.offsetWidth;box.classList.add('pastel-fade-in');window.setTimeout(()=>box.classList.remove('pastel-fade-in'),1300);});});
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
  window.setTimeout(()=>{replayingPill=true;try{btn.click();}finally{replayingPill=false;}requestAnimationFrame(()=>fadeAfterTab(bar));},wait);
 },true);
}
// A tab inside a page (statistics topics, calendar views…): like the brief tabs, the content from the heading down
// fades in while the boxes stay put (Yosi, 12.10).
function replay(el:HTMLElement){el.classList.remove('pastel-fade-in');void el.offsetWidth;el.classList.add('pastel-fade-in');window.setTimeout(()=>el.classList.remove('pastel-fade-in'),1300);}
function fadeAfterTab(bar:HTMLElement){
 const ws=bar.closest('.statistics-workspace')||document.querySelector('.statistics-workspace');
 if(ws&&(bar.closest('.statistics-workspace,.statistics-header-nav')||bar.matches('.personal-view-tabs,.admin-stats-top-tabs'))){ws.querySelectorAll<HTMLElement>('.statistics-scroll,.statistics-insight-scroll').forEach(replay);return;}
 if(bar.matches('.design-top-tabs:not(.calendar-top-tabs)'))return; // the brief lists already fade through pageTransition
 fadeInContent();
}
function fadeInContent(){const main=document.querySelector<HTMLElement>('main.main-column, .statistics-workspace');if(!main)return;main.classList.remove('pastel-fade-in');void main.offsetWidth;main.classList.add('pastel-fade-in');window.setTimeout(()=>main.classList.remove('pastel-fade-in'),1200);}
function movePillTo(btn:HTMLElement){lastPillPress=performance.now();const bar=btn.parentElement as HTMLElement|null;pressedBar=bar;const pill=bar?.querySelector<HTMLElement>(':scope>.pill-slider');if(!bar||!pill)return;
 const b=bar.getBoundingClientRect(),r=btn.getBoundingClientRect(),p=pill.getBoundingClientRect();
 const to=`translate(${r.left-b.left+bar.scrollLeft-bar.clientLeft}px,${r.top-b.top-bar.clientTop}px)`,from=`translate(${p.left-b.left+bar.scrollLeft-bar.clientLeft}px,${p.top-b.top-bar.clientTop}px)`;
 // The slide is a Web Animation from where the pill is now: it plays whatever CSS transitions or page updates do meanwhile.
 pill.getAnimations().forEach(a=>a.cancel());pill.style.transition='none';pill.style.width=r.width+'px';pill.style.transform=to;
 if(Math.abs(p.left-r.left)<1&&Math.abs(p.width-r.width)<1)return;
 pill.animate([{transform:from,width:p.width+'px'},{transform:to,width:r.width+'px'}],{duration:PILL_MS,easing:'cubic-bezier(.22,1,.36,1)'});
 inkFollowsPill(bar,btn,{l:p.left-b.left,t:p.top-b.top,w:p.width,h:p.height},{l:r.left-b.left,t:r.top-b.top,w:r.width,h:r.height});
}
/* While the pill slides, each label is drawn in its "on the pill" colours exactly where the pill covers it and in its
   "off the pill" colours everywhere else, so no word ever vanishes into the pill or into the bar (Yosi, 12.10).
   A copy of the labels in the selected look sits over the bar, clipped to the moving pill; underneath, every tab
   shows the plain look. Both go away once the slide has ended and the page has taken the new tab. */
const INK_PROPS=['color','-webkit-text-fill-color','background-color','background-image','border-top-color','border-right-color','border-bottom-color','border-left-color','border-top-width','border-right-width','border-bottom-width','border-left-width','border-top-style','border-right-style','border-bottom-style','border-left-style','box-shadow','opacity','font-weight'];
function copyAll(from:Element,to:HTMLElement){const cs=getComputedStyle(from);for(let i=0;i<cs.length;i++){const k=cs[i];if(/^(transition|animation|view-transition)/.test(k))continue;to.style.setProperty(k,cs.getPropertyValue(k),'important');}const a=[...from.children],b=[...to.children] as HTMLElement[];b.forEach((c,i)=>{if(a[i])copyAll(a[i],c);});}
// count bubbles keep their own look throughout (their colour is state, not 'on the pill'): never restyled, never copied
const KEEP='.design-tab-count,.v2-nav-notification,[class*=count]';
function copyLook(from:Element,to:HTMLElement){if(to.matches(KEEP))return;const cs=getComputedStyle(from);for(const k of INK_PROPS)to.style.setProperty(k,cs.getPropertyValue(k),'important');const a=[...from.children],b=[...to.children] as HTMLElement[];b.forEach((c,i)=>{if(a[i])copyLook(a[i],c);});}
function inkFollowsPill(bar:HTMLElement,target:HTMLElement,a:{l:number;t:number;w:number;h:number},z:{l:number;t:number;w:number;h:number}){
 bar.querySelector(':scope>.pill-ink')?.remove();bar.querySelectorAll<HTMLElement>('[data-ink-plain]').forEach(n=>{n.removeAttribute('data-ink-plain');n.removeAttribute('style');});
 const tabs=[...bar.children].filter((n):n is HTMLElement=>n instanceof HTMLElement&&n.matches('button,[data-slot=tabs-trigger]'));
 const on=tabs.find(t=>t.matches('.selected,[aria-pressed=true],[data-state=active],[aria-selected=true],[aria-current=page]'));const off=tabs.find(t=>t!==on);
 if(!on||!off)return;
 const bb=bar.getBoundingClientRect(),W=bb.width,H=bb.height;
 const ink=document.createElement('span');ink.className='pill-ink';ink.setAttribute('aria-hidden','true');
 Object.assign(ink.style,{position:'absolute',left:'0',top:'0',width:W+'px',height:H+'px',zIndex:'3',pointerEvents:'none'});
 for(const t of tabs){const r=t.getBoundingClientRect(),c=t.cloneNode(true) as HTMLElement;c.removeAttribute('id');c.tabIndex=-1;copyAll(t,c);
  const pos:Record<string,string>={position:'absolute',margin:'0',inset:'auto',left:(r.left-bb.left)+'px',top:(r.top-bb.top)+'px',width:r.width+'px',height:r.height+'px','box-sizing':'border-box',transform:'none',flex:'none',translate:'none'};for(const k in pos)c.style.setProperty(k,pos[k],'important');
  copyLook(on,c);c.style.setProperty('background-color','transparent','important');c.style.setProperty('box-shadow','none','important');c.querySelectorAll<HTMLElement>(KEEP).forEach(k=>k.style.setProperty('visibility','hidden','important'));ink.appendChild(c);}
 // underneath: the tab that is losing the pill takes the plain look right away
 copyLook(off,on);on.style.setProperty('background-color','transparent','important');on.setAttribute('data-ink-plain','');
 copyLook(off,target);target.style.setProperty('background-color','transparent','important');target.setAttribute('data-ink-plain','');
 const clip=(x:{l:number;t:number;w:number;h:number})=>`inset(${x.t}px ${W-x.l-x.w}px ${H-x.t-x.h}px ${x.l}px round 999px)`;
 bar.appendChild(ink);
 ink.animate([{clipPath:clip(a)},{clipPath:clip(z)}],{duration:PILL_MS,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
 // the replayed click lands at PILL_MS; give the page a moment to take the new tab, then hand back to the real styles
 window.setTimeout(()=>{
  // hand back to the real styles in one frame, with no colour transition, then drop the copy
  const plain=[...bar.querySelectorAll<HTMLElement>('[data-ink-plain]')];
  plain.forEach(n=>{n.removeAttribute('data-ink-plain');n.removeAttribute('style');copyClear(n);[n,...n.querySelectorAll<HTMLElement>('*')].forEach(x=>x.style.setProperty('transition','none','important'));});
  void bar.offsetWidth;ink.remove();
  requestAnimationFrame(()=>requestAnimationFrame(()=>plain.forEach(n=>[n,...n.querySelectorAll<HTMLElement>('*')].forEach(x=>x.style.removeProperty('transition')))));
 },PILL_MS+140);
}
function copyClear(n:HTMLElement){n.querySelectorAll<HTMLElement>('*').forEach(c=>c.removeAttribute('style'));}
export function enableSlidingPills(){
 if(typeof window==='undefined')return;
 // Move the pill the moment a tab is pressed, before the page update (and its transition) runs.
 document.addEventListener('pointerdown',e=>{const btn=(e.target as Element|null)?.closest?.('button,[data-slot=tabs-trigger]') as HTMLElement|null;if(btn&&btn.parentElement?.matches(PILL_BARS)&&!btn.matches(':disabled'))movePillTo(btn);},true);
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;placePills();});};
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-pressed','data-state','aria-selected']});
 window.addEventListener('resize',schedule);schedule();
 delayPillClicks();
}

/** Expand / collapse of a brief row or an inbox message.
 *  The box's real height is animated, so the layout itself pushes everything below it (nothing can overlap or
 *  drift out of sync). To keep that cheap, the list it sits in is layout-contained while it moves.
 *  Inside the box: content that only exists while open slides in/out under the part above it; parts that exist
 *  in both states glide from where they were to where they land. */
const ROW_OPEN=720,ROW_CLOSE=480,MSG_OPEN=640,MSG_CLOSE=520;
const SPRING='linear(0, 0.06 6%, 0.24 13%, 0.52 22%, 0.78 32%, 0.95 42%, 1.025 52%, 1.035 60%, 1.015 72%, 1.003 84%, 1)';
const OPEN_EASE='cubic-bezier(.25,.75,.2,1)';
const SETTLE='cubic-bezier(.55,0,.25,1)';
const GLIDE='cubic-bezier(.33,0,.15,1)';
type Closed={h:number;inner:Map<Element,number>;tops:number[]};
const closedStore=new Map<string,Closed>();
const keyOf=(b:HTMLElement)=>b.dataset.messageId?'m:'+b.dataset.messageId:b.dataset.briefId?'b:'+b.dataset.briefId:'';
const visible=(n:Element)=>n.getClientRects().length>0;
const partsOf=(box:HTMLElement)=>[...box.children].filter(visible);
const relTop=(n:Element,box:HTMLElement)=>n.getBoundingClientRect().top-box.getBoundingClientRect().top;
function snapshot(box:HTMLElement):Closed{const inner=new Map<Element,number>();partsOf(box).forEach(n=>inner.set(n,relTop(n,box)));return {h:box.getBoundingClientRect().height,inner,tops:[...inner.values()]};}
function closedOf(box:HTMLElement):Closed|undefined{const v=closedStore.get(keyOf(box));if(!v)return undefined;const now=partsOf(box);if(now.some(n=>v.inner.has(n)))return v;const inner=new Map<Element,number>();now.forEach((n,i)=>{if(i<v.tops.length)inner.set(n,v.tops[i]);});return {...v,inner};}
const scopeOf=(box:HTMLElement)=>box.closest<HTMLElement>('.brief-list, .inbox-scroll, .inbox, main, aside');
function contain(box:HTMLElement,ms:number){const sc=scopeOf(box);if(!sc)return;sc.classList.add('motion-contain');window.setTimeout(()=>sc.classList.remove('motion-contain'),ms+80);}
function grow(box:HTMLElement,from:number,to:number,ms:number,easing:string,fill:FillMode='none',delay=0){box.style.overflow='hidden';const a=box.animate([{height:from+'px'},{height:to+'px'}],{duration:ms,easing,fill,delay});const done=()=>{if(fill==='none')box.style.overflow='';};a.addEventListener('finish',done);a.addEventListener('cancel',()=>{box.style.overflow='';});return a;}

/** Remember how a box looks while closed (for a box that opens without an animation, e.g. the newest message). */
export function rememberClosed(box:HTMLElement|null|undefined){if(box){const k=keyOf(box);if(k)closedStore.set(k,snapshot(box));}}

export function smoothToggle(boxes:(HTMLElement|null|undefined)[],update:()=>void,closing=false){
 const els=[...new Set(boxes.filter((e):e is HTMLElement=>!!e&&typeof e.animate==='function'))];
 if(!els.length){update();return;}
 if(closing){collapse(els[0],()=>flushSync(update));return;}
 const [main,...rest]=els;const other=rest.find(o=>closedStore.has(keyOf(o)));
 // opening one while another is open: the open one folds away first, then the new one opens
 if(other){collapse(other,()=>expand(main,update,true));return;}
 expand(main,update,false);
}
function expand(box:HTMLElement,update:()=>void,afterFold:boolean){
 const msg=!!box.dataset.messageId,ms=msg?MSG_OPEN:ROW_OPEN,ease=msg?GLIDE:OPEN_EASE;
 const before=snapshot(box);
 flushSync(update);
 if(afterFold)document.querySelectorAll<HTMLElement>('[data-folding]').forEach(f=>{f.getAnimations().forEach(a=>a.cancel());f.removeAttribute('data-folding');f.style.height='';f.style.overflow='';});
 const h1=box.getBoundingClientRect().height;
 if(h1<=before.h+1)return;
 closedStore.set(keyOf(box),before);contain(box,ms+200);
 const anims:Animation[]=[grow(box,before.h,h1,ms,ease)];
 const parts=partsOf(box);
 parts.forEach(n=>{const was=before.inner.get(n);
  if(was!==undefined){const d=was-relTop(n,box);if(Math.abs(d)>.5)anims.push(n.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:ms,easing:ease,fill:'backwards'}));}
  // brief rows: the box opens first and the details fade in once there is room for them, so the rows below
  // never seem to slide over half-visible cards (Yosi, 12.10); messages keep their slide-in.
  else anims.push(msg?n.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:Math.round(ms*.85),delay:Math.round(ms*.08),easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})
   :n.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:Math.round(ms*.5),delay:Math.round(ms*.42),easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}));});
 // The open row's first paint (React effects, icons mounting, layout) can hold the main thread for a while.
 // Started right away, the animation's clock would run during that stall and the box would leap to the end.
 // So it waits, frozen on its first frame, and starts once frames are flowing again. Yosi's recording, 12.10.
 anims.forEach(a=>a.pause());
 requestAnimationFrame(()=>requestAnimationFrame(()=>anims.forEach(a=>{if(a.playState==='paused')a.play();})));
}
function collapse(box:HTMLElement,then:()=>void){
 const msg=!!box.dataset.messageId,ms=msg?MSG_CLOSE:ROW_CLOSE,ease=msg?GLIDE:SETTLE;
 const saved=closedOf(box);const h=box.getBoundingClientRect().height;
 if(!saved||saved.h>=h-1){closedStore.delete(keyOf(box));then();return;}
 contain(box,ms);box.setAttribute('data-folding','');
 // brief rows: the details fade out first, then the empty box closes (nothing visible is swept over).
 const lead=msg?0:Math.round(ms*.3);
 const anims:Animation[]=[grow(box,h,saved.h,ms,ease,'both',lead)];
 partsOf(box).forEach(n=>{const was=saved.inner.get(n);
  if(was!==undefined){const d=was-relTop(n,box);if(Math.abs(d)>.5)anims.push(n.animate([{transform:'none'},{transform:`translateY(${d}px)`}],{duration:ms,delay:lead,easing:ease,fill:'both'}));}
  else anims.push(n.animate([{opacity:1,transform:'none'},{opacity:0,transform:msg?'translateY(-14px)':'translateY(-6px)'}],{duration:msg?Math.round(ms*.7):Math.round(ms*.4),easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}));});
 anims[0].addEventListener('finish',()=>{closedStore.delete(keyOf(box));then();
  // the update has removed the open-only content: drop the frozen end state
  if(box.hasAttribute('data-folding')){box.removeAttribute('data-folding');anims.forEach(a=>a.cancel());box.style.height='';box.style.overflow='';}});
}
