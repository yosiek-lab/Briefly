// One tooltip look everywhere: any element's native `title` is shown as the app's dark tooltip instead of the browser's.
// The text moves to data-tip-title while hovered so the browser bubble never appears, and is restored afterwards.
export function enableTitleTooltips(){
 if(typeof document==='undefined')return;
 let tip:HTMLDivElement|null=null,arrow:HTMLSpanElement|null=null,owner:HTMLElement|null=null,timer=0;
 const ensure=()=>{if(tip)return tip;tip=document.createElement('div');tip.className='app-title-tip';tip.setAttribute('role','tooltip');tip.dir='rtl';arrow=document.createElement('span');arrow.className='app-title-tip-arrow';tip.appendChild(document.createElement('span'));tip.appendChild(arrow);document.body.appendChild(tip);return tip;};
 const hide=()=>{window.clearTimeout(timer);if(owner){const t=owner.getAttribute('data-tip-title');if(t!==null){owner.setAttribute('title',t);owner.removeAttribute('data-tip-title');}owner=null;}if(tip)tip.classList.remove('is-on');};
 const show=(el:HTMLElement)=>{const text=el.getAttribute('data-tip-title');if(!text)return;const t=ensure();(t.firstChild as HTMLElement).textContent=text;t.classList.remove('is-on','is-below');
  const r=el.getBoundingClientRect();t.style.left='0px';t.style.top='0px';t.style.visibility='hidden';t.style.display='block';
  // The bubble sits above the element, centred on it (below only when there is no room at the top). Yosi, 18.10.
  const w=t.offsetWidth,h=t.offsetHeight;const cx=r.left+r.width/2;const left=Math.min(Math.max(6,cx-w/2),window.innerWidth-w-6);
  let top=r.top-h-9,side='is-above';if(top<6){top=r.bottom+9;side='is-below';}
  t.style.left=left+'px';t.style.top=top+'px';t.style.setProperty('--tip-arrow',(cx-left)+'px');t.classList.remove('is-left','is-right','is-above','is-below');t.classList.add(side);t.style.visibility='';requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('is-on')));};
 document.addEventListener('mouseover',e=>{const el=(e.target as Element|null)?.closest?.('[title],[data-tip-title]') as HTMLElement|null;if(el===owner)return;hide();if(!el||!el.getAttribute('title')&&!el.hasAttribute('data-tip-title'))return;
  if(el.closest('svg')&&el.tagName.toLowerCase()!=='svg')return;
  // Icons explain nothing on hover: an icon-only control shows no tip (its aria-label stays). Yosi, 18.10.
  if(!(el.textContent||'').trim()&&!el.closest('.wz-tools')){el.removeAttribute('title');return;}
  // Statistics pages (every dashboard): no hover text boxes. Yosi, 11.10.
  if(el.closest('[data-no-tip],.statistics-workspace,.admin-statistics,.statistics-page')){el.removeAttribute('title');return;}
  // A tip that only repeats what is already written on the element (a file name and its link, a label) is dropped,
  // unless that text is cut off on screen. Yosi, 11.10.
  {const t=(el.getAttribute('title')||el.getAttribute('data-tip-title')||'').trim(),shown=(el.textContent||'').replace(/\s+/g,' ').trim();
   const cut=[el,...Array.from(el.querySelectorAll<HTMLElement>('*'))].some(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflow!=='visible');
   const base=(v:string)=>{const x=v.split(/[?#]/)[0].split('/').filter(Boolean).pop()||v;try{return decodeURIComponent(x);}catch{return x;}};
   if(t&&shown&&!cut&&(shown.includes(t)||t.includes(shown)||base(t)===shown)){el.removeAttribute('title');return;}}
  const text=el.getAttribute('title');if(text){el.setAttribute('data-tip-title',text);el.removeAttribute('title');}owner=el;timer=window.setTimeout(()=>{if(owner===el)show(el);},200);},true);
 document.addEventListener('mouseout',e=>{if(!owner)return;const to=(e as MouseEvent).relatedTarget as Node|null;if(to&&owner.contains(to))return;hide();},true);
 for(const ev of ['scroll','pointerdown','keydown','blur'])window.addEventListener(ev,hide,true);
}
