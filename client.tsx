// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import './app/styles/tailwind.css';
import './app/styles/index.css';
import './components/v2/styles';
import './app/styles/popup-more.css';
import './app/styles/stage-29-11.css';
import './app/styles/stage-10-12.css';
import './app/styles/host-guard.css';
import { createRoot } from 'react-dom/client';
import { isAdminRoute } from '@/lib/app-routes';
import { Admin } from '@/app/admin/page';
import { Home, viewFn_3 } from '@/app/page';
import { enableMotionAfterLoad, enableSlidingPills } from '@/lib/motion';
import { enableTitleTooltips } from '@/lib/title-tooltips';

export const value_208 = 44;

export const value_209 = 6;

export const value_210 = 16;

export const value_211 =
  'button, a, input, textarea, select, label, [role="tab"], [role="button"], [contenteditable="true"]';

export const value_212 = '.nbw-backdrop > *, .nbw-pick-layer > *';

export const value_213 = '.nbw-backdrop > *, .nbw-pick-layer > *, .rsp';

export function nbwBackdropFn(e, t) {
  let n = e?.closest(t);
  return n && !n.classList.contains('nbw-backdrop') && !n.classList.contains('nbw-pick-layer') ? n : null;
}

export function helper_401(e) {
  let t = e instanceof Element ? e : null;
  return !t || t.closest(value_211) ? null : nbwBackdropFn(t, value_212);
}

export const helper_402 = (e, t) => t - e.getBoundingClientRect().top <= value_208;

export function helper_403(e, t, n) {
  let r = e instanceof Element ? e : null,
    i = r?.matches('.nbw-backdrop, .nbw-pick-layer') ? r : null,
    a = i ? i.lastElementChild : nbwBackdropFn(r, value_213);
  if (!a) return null;
  let o = a.getBoundingClientRect();
  if (t < o.left - value_209 || t > o.right + value_209 || n < o.top - value_209 || n > o.bottom + value_209)
    return null;
  let s = {
    l: Math.abs(t - o.left) <= value_209,
    r: Math.abs(o.right - t) <= value_209,
    t: Math.abs(n - o.top) <= value_209,
    b: Math.abs(o.bottom - n) <= value_209,
  };
  return s.l || s.r || s.t || s.b
    ? {
        card: a,
        edges: s,
      }
    : null;
}

export const nwseFn = (e) =>
  (e.t && e.l) || (e.b && e.r) ? 'nwse' : (e.t && e.r) || (e.b && e.l) ? 'nesw' : e.l || e.r ? 'ew' : 'ns';

export const rsNwseValue = ['rs-nwse', 'rs-nesw', 'rs-ew', 'rs-ns'];

export function helper_404(e) {
  let t = document.documentElement;
  for (let n of rsNwseValue) t.classList.toggle(n, n === 'rs-' + e);
}

export const helper_405 = (e) => (e.style.translate || '0px 0px').split(' ').map((e) => parseFloat(e) || 0);

export let value_214 = 0;

export const popupResizeFn = () => {
  value_214 ||= requestAnimationFrame(() => {
    ((value_214 = 0), dispatchEvent(new Event('popup-resize')));
  });
};

export function helper_406(e) {
  ((e.style.width = ''),
    (e.style.maxWidth = ''),
    (e.style.minHeight = ''),
    (e.style.maxHeight = ''),
    popupResizeFn());
}

export function isDragHoverFn() {
  let e = null,
    t = (t) => {
      e !== t && (e?.classList.remove('is-drag-hover'), (e = t), t?.classList.add('is-drag-hover'));
    };
  (document.addEventListener(
    'pointermove',
    (e) => {
      if (e.buttons) return;
      let n = helper_403(e.target, e.clientX, e.clientY);
      if ((helper_404(n ? nwseFn(n.edges) : null), n)) {
        t(null);
        return;
      }
      let r = helper_401(e.target);
      t(r && helper_402(r, e.clientY) ? r : null);
    },
    {
      passive: true,
    },
  ),
    document.addEventListener(
      'dblclick',
      (e) => {
        let t = helper_403(e.target, e.clientX, e.clientY);
        t && (e.preventDefault(), e.stopPropagation(), helper_406(t.card));
      },
      true,
    ));
  let n = false;
  (document.addEventListener(
    'pointerdown',
    (e) => {
      if (((n = false), e.button !== 0)) return;
      let t = helper_403(e.target, e.clientX, e.clientY);
      t && (e.stopPropagation(), (n = true), isResizingFn(e, t.card, t.edges));
    },
    true,
  ),
    document.addEventListener(
      'click',
      (e) => {
        n && ((n = false), e.stopPropagation(), e.preventDefault());
      },
      true,
    ),
    document.addEventListener(
      'mousedown',
      (e) => {
        helper_403(e.target, e.clientX, e.clientY) && e.stopPropagation();
      },
      true,
    ),
    document.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.defaultPrevented) return;
      let t = helper_401(e.target);
      if (!t || !helper_402(t, e.clientY)) return;
      e.preventDefault();
      let [n, r] = helper_405(t),
        i = e.clientX,
        a = e.clientY,
        o = t.getBoundingClientRect();
      t.classList.add('is-dragging');
      let s = (e) => {
          let s = Math.max(Math.min(e.clientX - i, innerWidth - value_210 - o.right), value_210 - o.left),
            c = Math.max(Math.min(e.clientY - a, innerHeight - value_210 - o.bottom), value_210 - o.top);
          t.style.translate = `${n + s}px ${r + c}px`;
        },
        c = () => {
          (t.classList.remove('is-dragging'),
            removeEventListener('pointermove', s),
            removeEventListener('pointerup', c),
            removeEventListener('pointercancel', c));
        };
      (addEventListener('pointermove', s),
        addEventListener('pointerup', c),
        addEventListener('pointercancel', c));
    }));
}

export function helper_407(e) {
  let t = e.getBoundingClientRect(),
    n = Math.max(Math.min(0, innerWidth - value_210 - t.right), value_210 - t.left),
    r = Math.max(Math.min(0, innerHeight - value_210 - t.bottom), value_210 - t.top);
  if (!n && !r) return;
  let [i, a] = helper_405(e);
  e.style.translate = `${i + n}px ${a + r}px`;
}

export function isResizingFn(e, t, n) {
  e.preventDefault();
  let r = t.getBoundingClientRect();
  t.dataset.baseW || ((t.dataset.baseW = String(r.width)), (t.dataset.baseH = String(r.height)));
  let i = +t.dataset.baseW,
    a = +t.dataset.baseH,
    o = e.clientX,
    s = e.clientY;
  t.classList.add('is-resizing');
  let c = (e) => {
      let c = e.clientX - o,
        l = e.clientY - s;
      if (n.l || n.r) {
        let e = n.r ? innerWidth - value_210 - r.left : r.right - value_210,
          a = Math.min(Math.max(r.width + (n.r ? c : -c), i), innerWidth - 2 * value_210, Math.max(e, i));
        ((t.style.width = a + 'px'), (t.style.maxWidth = 'none'));
      }
      if (n.t || n.b) {
        let e = n.b ? innerHeight - value_210 - r.top : r.bottom - value_210,
          i = Math.min(Math.max(r.height + (n.b ? l : -l), a), innerHeight - 2 * value_210, Math.max(e, a));
        ((t.style.minHeight = i + 'px'), (t.style.maxHeight = 'none'));
      }
      let u = t.getBoundingClientRect(),
        [d, f] = helper_405(t),
        p = n.l ? r.right - u.right : n.r ? r.left - u.left : 0,
        m = n.t ? r.bottom - u.bottom : n.b ? r.top - u.top : 0;
      ((p || m) && (t.style.translate = `${d + p}px ${f + m}px`), helper_407(t), popupResizeFn());
    },
    l = () => {
      (t.classList.remove('is-resizing'),
        removeEventListener('pointermove', c),
        removeEventListener('pointerup', l),
        removeEventListener('pointercancel', l));
    };
  (addEventListener('pointermove', c),
    addEventListener('pointerup', l),
    addEventListener('pointercancel', l));
}

export const helper_408 = (e) => typeof e == 'string' && /(^|\/\/)([a-z0-9-]+\.)?figma\.com\//i.test(e);

export function helper_409() {
  let e = new URL('./figma-sample.png', window.location.href).href,
    t = window.open('', '_blank');
  if (!t) return;
  ((t.document.title = 'קובץ העבודה בפיגמה · דוגמה'),
    (t.document.body.style.cssText =
      'margin:0;background:#2c2c2c;display:flex;align-items:center;justify-content:center;min-height:100vh'));
  let n = t.document.createElement('img');
  ((n.src = e),
    (n.alt = 'דוגמה לקובץ העבודה בפיגמה'),
    (n.style.cssText = 'max-width:100vw;max-height:100vh;display:block'),
    t.document.body.appendChild(n));
}

export function helper_410() {
  let e = window.open.bind(window);
  ((window.open = (t, n, r) => (helper_408(String(t ?? '')) ? (helper_409(), null) : e(t, n, r))),
    document.addEventListener(
      'click',
      (e) => {
        let t = e.target?.closest?.('a[href]');
        t && helper_408(t.href) && (e.preventDefault(), e.stopPropagation(), helper_409());
      },
      true,
    ));
}

((document.documentElement.lang = 'he'), (document.documentElement.dir = 'rtl'));

export const RecoveredView_19 = isAdminRoute() ? Admin : Home;

(window.addEventListener('hashchange', () => window.location.reload()),
  enableMotionAfterLoad(),
  enableSlidingPills(),
  viewFn_3(),
  enableTitleTooltips(),
  isDragHoverFn(),
  helper_410(),
  createRoot(document.getElementById('root')).render(<RecoveredView_19 />));
