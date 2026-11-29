// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export function enableTitleTooltips() {
  if (typeof document > 'u') return;
  let tip = null,
    arrow = null,
    owner = null,
    timer = 0,
    ensure = () =>
      tip ||
      ((tip = document.createElement('div')),
      (tip.className = 'app-title-tip'),
      tip.setAttribute('role', 'tooltip'),
      (tip.dir = 'rtl'),
      (arrow = document.createElement('span')),
      (arrow.className = 'app-title-tip-arrow'),
      tip.appendChild(document.createElement('span')),
      tip.appendChild(arrow),
      document.body.appendChild(tip),
      tip),
    hide = () => {
      if ((window.clearTimeout(timer), owner)) {
        let e = owner.getAttribute('data-tip-title');
        (owner.hasAttribute('data-auto-tip')
          ? (owner.removeAttribute('data-tip-title'),
            owner.removeAttribute('title'),
            owner.removeAttribute('data-auto-tip'))
          : e !== null && (owner.setAttribute('title', e), owner.removeAttribute('data-tip-title')),
          (owner = null));
      }
      tip && tip.classList.remove('is-on');
    },
    show = (e) => {
      let text = e.getAttribute('data-tip-title');
      if (!text) return;
      let n = ensure();
      ((n.firstChild.textContent = text), n.classList.remove('is-on', 'is-below'));
      let r = e.getBoundingClientRect();
      ((n.style.left = '0px'),
        (n.style.top = '0px'),
        (n.style.visibility = 'hidden'),
        (n.style.display = 'block'));
      let a = n.offsetWidth,
        h = n.offsetHeight,
        cx = r.left + r.width / 2,
        left = Math.min(Math.max(6, cx - a / 2), window.innerWidth - a - 6),
        top = r.top - h - 9,
        side = 'is-above';
      (top < 6 && ((top = r.bottom + 9), (side = 'is-below')),
        (n.style.left = left + 'px'),
        (n.style.top = top + 'px'),
        n.style.setProperty('--tip-arrow', cx - left + 'px'),
        n.classList.remove('is-left', 'is-right', 'is-above', 'is-below'),
        n.classList.add(side),
        (n.style.visibility = ''),
        requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('is-on'))));
    },
    s = (e) => {
      let t = e;
      for (let e = 0; t && e < 4; e++, t = t.parentElement) {
        if (t.hasAttribute?.('title') || t.hasAttribute?.('data-tip-title')) return null;
        if (
          getComputedStyle(t).textOverflow === 'ellipsis' &&
          t.scrollWidth > t.clientWidth + 1 &&
          (t.textContent || '').trim()
        )
          return t;
      }
      return null;
    };
  (document.addEventListener(
    'mouseover',
    (e) => {
      let t = e.target?.closest?.('[title],[data-tip-title]');
      if (!t) {
        let n = s(e.target);
        n &&
          !n.closest('[data-no-tip],.statistics-workspace,.admin-statistics,.statistics-page') &&
          (n.setAttribute('title', (n.textContent || '').replace(/\s+/g, ' ').trim()),
          n.setAttribute('data-auto-tip', ''),
          (t = n));
      }
      if (
        t === owner ||
        (hide(), !t || (!t.getAttribute('title') && !t.hasAttribute('data-tip-title'))) ||
        (t.closest('svg') && t.tagName.toLowerCase() !== 'svg')
      )
        return;
      if (!(t.textContent || '').trim() && !t.closest('.wz-tools')) {
        t.removeAttribute('title');
        return;
      }
      if (t.closest('[data-no-tip],.statistics-workspace,.admin-statistics,.statistics-page')) {
        t.removeAttribute('title');
        return;
      }
      {
        let e = (t.getAttribute('title') || t.getAttribute('data-tip-title') || '').trim(),
          shown = (t.textContent || '').replace(/\s+/g, ' ').trim(),
          cut = [t, ...Array.from(t.querySelectorAll('*'))].some(
            (e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible',
          );
        if (
          e &&
          shown &&
          !cut &&
          (shown.includes(e) ||
            e.includes(shown) ||
            ((v) => {
              let t = v.split(/[?#]/)[0].split('/').filter(Boolean).pop() || v;
              try {
                return decodeURIComponent(t);
              } catch {
                return t;
              }
            })(e) === shown)
        ) {
          t.removeAttribute('title');
          return;
        }
      }
      let text = t.getAttribute('title');
      (text && (t.setAttribute('data-tip-title', text), t.removeAttribute('title')),
        (owner = t),
        (timer = window.setTimeout(() => {
          owner === t && show(t);
        }, 200)));
    },
    true,
  ),
    document.addEventListener(
      'mouseout',
      (e) => {
        if (!owner) return;
        let t = e.relatedTarget;
        (t && owner.contains(t)) || hide();
      },
      true,
    ));
  for (let ev of ['scroll', 'pointerdown', 'keydown', 'blur']) window.addEventListener(ev, hide, true);
}
