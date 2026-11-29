// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { flushSync } from 'react-dom';
import { pageFn } from '@/app/page';

export function enableMotionAfterLoad() {
  typeof window > 'u' ||
    (window.setTimeout(() => document.documentElement.classList.add('motion-ready'), 1200),
    document.addEventListener(
      'pointermove',
      (event) => {
        let target = event.target?.closest?.('.motion-fill');
        if (!target) return;
        let n = target.getBoundingClientRect();
        (target.style.setProperty('--fill-x', event.clientX - n.left + 'px'),
          target.style.setProperty('--fill-y', event.clientY - n.top + 'px'));
      },
      {
        passive: true,
      },
    ));
}

export const PILL_BARS = '.design-top-tabs, .admin-stats-top-tabs, .personal-view-tabs, .calendar-top-tabs';

export const PILL_SELECTED =
  ':scope>:is(button,[data-slot=tabs-trigger]):is(.selected,[aria-pressed=true],[data-state=active],[aria-selected=true])';

export function placePills() {
  (document.querySelectorAll('.pill-slider').forEach((e) => {
    let bar = e.parentElement;
    (!bar || !bar.matches(PILL_BARS)) && (bar?.classList.remove('has-pill-slider'), e.remove());
  }),
    document.querySelectorAll(PILL_BARS).forEach((bar) => {
      if (bar.querySelector(':scope .admin-stats-top-tabs, :scope>.design-top-tabs')) {
        (bar.querySelector(':scope>.pill-slider')?.remove(), bar.classList.remove('has-pill-slider'));
        return;
      }
      if (bar === pressedBar && performance.now() - lastPillPress < PILL_MS + 250) return;
      let pill = bar.querySelector(':scope>.pill-slider'),
        sel = bar.querySelector(PILL_SELECTED);
      if (!sel) {
        pill && (pill.style.opacity = '0');
        return;
      }
      pill ||
        ((pill = document.createElement('span')),
        (pill.className = 'pill-slider'),
        pill.setAttribute('aria-hidden', 'true'),
        bar.insertBefore(pill, bar.firstChild),
        bar.classList.add('has-pill-slider'),
        (pill.style.transition = 'none'));
      let b = bar.getBoundingClientRect(),
        i = sel.getBoundingClientRect();
      ((pill.style.opacity = '1'),
        (pill.style.width = i.width + 'px'),
        (pill.style.height = i.height + 'px'),
        (pill.style.transform = `translate(${i.left - b.left + bar.scrollLeft - bar.clientLeft}px,${i.top - b.top - bar.clientTop}px)`),
        pill.style.transition === 'none' &&
          requestAnimationFrame(() => {
            pill.style.transition = '';
          }));
    }));
}

export let lastPillPress = -1e9;

export let pressedBar = null;

export const PILL_MS = 380;

export let replayingPill = false;

export function delayPillClicks() {
  document.addEventListener(
    'click',
    (e) => {
      if (replayingPill || !(e.target instanceof Element)) return;
      let btn = e.target.closest('button'),
        bar = btn?.parentElement;
      if (
        !btn ||
        !bar ||
        !bar.matches(PILL_BARS) ||
        !bar.classList.contains('has-pill-slider') ||
        btn.matches('[aria-pressed=true],[aria-current=page],.selected')
      )
        return;
      let wait = PILL_MS - (performance.now() - lastPillPress);
      wait <= 0 ||
        (e.stopPropagation(),
        e.preventDefault(),
        window.setTimeout(() => {
          replayingPill = true;
          try {
            btn.click();
          } finally {
            replayingPill = false;
          }
          queueMicrotask(() => fadeAfterTab(bar));
        }, wait));
    },
    true,
  );
}

export function fadeAfterTab(e) {
  e.matches('.design-top-tabs:not(.calendar-top-tabs)') || pageFn('view');
}

export function movePillTo(btn) {
  lastPillPress = performance.now();
  let bar = btn.parentElement;
  pressedBar = bar;
  let pill = bar?.querySelector(':scope>.pill-slider');
  if (!bar || !pill) return;
  let b = bar.getBoundingClientRect(),
    i = btn.getBoundingClientRect(),
    p = pill.getBoundingClientRect(),
    o = `translate(${i.left - b.left + bar.scrollLeft - bar.clientLeft}px,${i.top - b.top - bar.clientTop}px)`,
    s = `translate(${p.left - b.left + bar.scrollLeft - bar.clientLeft}px,${p.top - b.top - bar.clientTop}px)`;
  (pill.getAnimations().forEach((e) => e.cancel()),
    (pill.style.transition = 'none'),
    (pill.style.width = i.width + 'px'),
    (pill.style.transform = o),
    !(Math.abs(p.left - i.left) < 1 && Math.abs(p.width - i.width) < 1) &&
      (pill.animate(
        [
          {
            transform: s,
            width: p.width + 'px',
          },
          {
            transform: o,
            width: i.width + 'px',
          },
        ],
        {
          duration: PILL_MS,
          easing: 'cubic-bezier(.22,1,.36,1)',
        },
      ),
      inkFollowsPill(bar, btn)));
}

export const KEEP = '.design-tab-count,.v2-nav-notification,[class*=count]';

export function inkFollowsPill(bar, target) {
  bar.querySelectorAll('[data-ink]').forEach((e) => {
    (e.removeAttribute('data-ink'), e.style.removeProperty('color'), e.style.removeProperty('transition'));
  });
  let tabs = [...bar.children].filter(
      (e) => e instanceof HTMLElement && e.matches('button,[data-slot=tabs-trigger]'),
    ),
    r = tabs.find((e) =>
      e.matches('.selected,[aria-pressed=true],[data-state=active],[aria-selected=true],[aria-current=page]'),
    ),
    off = tabs.find((e) => e !== r && e !== target) || tabs.find((e) => e !== r);
  if (!r || !off || r === target) return;
  let parts = (e) => [e, ...e.querySelectorAll('*')].filter((e) => !e.matches(KEEP) && !e.closest(KEEP)),
    onColor = parts(r).map((e) => getComputedStyle(e).color),
    offColor = parts(off).map((e) => getComputedStyle(e).color),
    set = (e, t) =>
      parts(e).forEach((e, n) => {
        let r = t[Math.min(n, t.length - 1)];
        (e.setAttribute('data-ink', ''),
          e.style.setProperty('transition', `color ${PILL_MS}ms cubic-bezier(.22,1,.36,1)`, 'important'),
          e.style.setProperty('color', r, 'important'));
      });
  (set(target, onColor),
    set(r, offColor),
    window.setTimeout(
      () =>
        bar.querySelectorAll('[data-ink]').forEach((e) => {
          (e.removeAttribute('data-ink'),
            e.style.removeProperty('color'),
            e.style.removeProperty('transition'));
        }),
      PILL_MS + 160,
    ));
}

export function enableSlidingPills() {
  if (typeof window > 'u') return;
  document.addEventListener(
    'pointerdown',
    (e) => {
      let btn = e.target?.closest?.('button,[data-slot=tabs-trigger]');
      btn && btn.parentElement?.matches(PILL_BARS) && !btn.matches(':disabled') && movePillTo(btn);
    },
    true,
  );
  let queued = false,
    schedule = () => {
      queued ||
        ((queued = true),
        requestAnimationFrame(() => {
          ((queued = false), placePills());
        }));
    };
  (new MutationObserver(schedule).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'aria-pressed', 'data-state', 'aria-selected'],
  }),
    window.addEventListener('resize', schedule),
    schedule(),
    delayPillClicks());
}

export const ROW_OPEN = 720;

export const ROW_CLOSE = 480;

export const MSG_OPEN = 640;

export const MSG_CLOSE = 520;

export const OPEN_EASE = 'cubic-bezier(.25,.75,.2,1)';

export const SETTLE = 'cubic-bezier(.55,0,.25,1)';

export const GLIDE = 'cubic-bezier(.33,0,.15,1)';

export const closedStore = new Map();

export const keyOf = (b) =>
  b.dataset.messageId ? 'm:' + b.dataset.messageId : b.dataset.briefId ? 'b:' + b.dataset.briefId : '';

export const visible = (e) => e.getClientRects().length > 0;

export const partsOf = (box) => [...box.children].filter(visible);

export const relTop = (e, box) => e.getBoundingClientRect().top - box.getBoundingClientRect().top;

export function snapshot(box) {
  let inner = new Map();
  return (
    partsOf(box).forEach((n) => inner.set(n, relTop(n, box))),
    {
      h: box.getBoundingClientRect().height,
      inner: inner,
      tops: [...inner.values()],
    }
  );
}

export function closedOf(box) {
  let v = closedStore.get(keyOf(box));
  if (!v) return;
  let now = partsOf(box);
  if (now.some((e) => v.inner.has(e))) return v;
  let inner = new Map();
  return (
    now.forEach((e, n) => {
      n < v.tops.length && inner.set(e, v.tops[n]);
    }),
    {
      ...v,
      inner: inner,
    }
  );
}

export const scopeOf = (box) => box.closest('.brief-list, .inbox-scroll, .inbox, main, aside');

export function contain(box, t) {
  let n = scopeOf(box);
  n &&
    (n.classList.add('motion-contain'),
    window.setTimeout(() => n.classList.remove('motion-contain'), t + 80));
}

export function grow(box, t, n, r, easing, fill = 'none', delay = 0) {
  ((box.style.overflow = 'hidden'), box.setAttribute('data-clip', ''));
  let s = box.animate(
    [
      {
        height: t + 'px',
      },
      {
        height: n + 'px',
      },
    ],
    {
      duration: r,
      easing: easing,
      fill: fill,
      delay: delay,
    },
  );
  return (
    s.addEventListener('finish', () => {
      fill === 'none' && ((box.style.overflow = ''), box.removeAttribute('data-clip'));
    }),
    s.addEventListener('cancel', () => {
      ((box.style.overflow = ''), box.removeAttribute('data-clip'));
    }),
    s
  );
}

export function rememberClosed(box) {
  if (box) {
    let t = keyOf(box);
    t && closedStore.set(t, snapshot(box));
  }
}

export function smoothToggle(boxes, update, closing = false) {
  let els = [...new Set(boxes.filter((e) => !!e && typeof e.animate == 'function'))];
  if (!els.length) {
    update();
    return;
  }
  if (closing) {
    collapse(els[0], () => flushSync(update));
    return;
  }
  let [main, ...rest] = els,
    other = rest.find((e) => closedStore.has(keyOf(e)));
  if (other) {
    collapse(other, () => expand(main, update, true));
    return;
  }
  expand(main, update, false);
}

export function expand(box, update, afterFold) {
  let msg = !!box.dataset.messageId,
    i = msg ? MSG_OPEN : ROW_OPEN,
    ease = msg ? GLIDE : OPEN_EASE,
    before = snapshot(box);
  (flushSync(update),
    afterFold &&
      document.querySelectorAll('[data-folding]').forEach((e) => {
        (e.getAnimations().forEach((e) => e.cancel()),
          e.removeAttribute('data-folding'),
          (e.style.height = ''),
          (e.style.overflow = ''),
          e.removeAttribute('data-clip'));
      }));
  let h1 = box.getBoundingClientRect().height;
  if (h1 <= before.h + 1) return;
  (closedStore.set(keyOf(box), before), contain(box, i + 200));
  let anims = [grow(box, before.h, h1, i, ease)];
  (partsOf(box).forEach((t) => {
    let was = before.inner.get(t);
    if (was !== void 0) {
      let r = was - relTop(t, box);
      Math.abs(r) > 0.5 &&
        anims.push(
          t.animate(
            [
              {
                transform: `translateY(${r}px)`,
              },
              {
                transform: 'none',
              },
            ],
            {
              duration: i,
              easing: ease,
              fill: 'backwards',
            },
          ),
        );
    } else
      anims.push(
        msg
          ? t.animate(
              [
                {
                  opacity: 0,
                  transform: 'translateY(-14px)',
                },
                {
                  opacity: 1,
                  transform: 'none',
                },
              ],
              {
                duration: Math.round(i * 0.85),
                delay: Math.round(i * 0.08),
                easing: 'cubic-bezier(.2,.7,.2,1)',
                fill: 'backwards',
              },
            )
          : t.animate(
              [
                {
                  opacity: 0,
                  transform: 'translateY(-6px)',
                },
                {
                  opacity: 1,
                  transform: 'none',
                },
              ],
              {
                duration: Math.round(i * 0.5),
                delay: Math.round(i * 0.42),
                easing: 'cubic-bezier(.2,.7,.2,1)',
                fill: 'backwards',
              },
            ),
      );
  }),
    anims.forEach((e) => e.pause()),
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        anims.forEach((e) => {
          e.playState === 'paused' && e.play();
        }),
      ),
    ));
}

export function collapse(box, then) {
  let msg = !!box.dataset.messageId,
    r = msg ? MSG_CLOSE : ROW_CLOSE,
    ease = msg ? GLIDE : SETTLE,
    saved = closedOf(box),
    h = box.getBoundingClientRect().height;
  if (!saved || saved.h >= h - 1) {
    (closedStore.delete(keyOf(box)), then());
    return;
  }
  (contain(box, r), box.setAttribute('data-folding', ''));
  let lead = msg ? 0 : Math.round(r * 0.3),
    anims = [grow(box, h, saved.h, r, ease, 'both', lead)];
  (partsOf(box).forEach((t) => {
    let was = saved.inner.get(t);
    if (was !== void 0) {
      let n = was - relTop(t, box);
      Math.abs(n) > 0.5 &&
        anims.push(
          t.animate(
            [
              {
                transform: 'none',
              },
              {
                transform: `translateY(${n}px)`,
              },
            ],
            {
              duration: r,
              delay: lead,
              easing: ease,
              fill: 'both',
            },
          ),
        );
    } else
      anims.push(
        t.animate(
          [
            {
              opacity: 1,
              transform: 'none',
            },
            {
              opacity: 0,
              transform: msg ? 'translateY(-14px)' : 'translateY(-6px)',
            },
          ],
          {
            duration: Math.round(msg ? r * 0.7 : r * 0.4),
            easing: 'cubic-bezier(.4,0,.6,1)',
            fill: 'forwards',
          },
        ),
      );
  }),
    anims[0].addEventListener('finish', () => {
      (closedStore.delete(keyOf(box)),
        then(),
        box.hasAttribute('data-folding') &&
          (box.removeAttribute('data-folding'),
          anims.forEach((e) => e.cancel()),
          (box.style.height = ''),
          (box.style.overflow = ''),
          box.removeAttribute('data-clip')));
    }));
}
