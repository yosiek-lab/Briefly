// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatedIcon } from '@/components/AnimatedIcon';
import {
  SwapRowIcon,
  SummaryMissingIcon,
  Glyph_4,
  Glyph_3,
  Glyph_2,
  CircleGlyph,
  TaskRowIcon,
  LinkRowIcon,
  Glyph_5,
  BriefDocIcon,
  NonScalingStrokeGlyph,
  Glyph_7,
  NextStepIcon,
  RectGlyph,
  DotIcon,
  Glyph,
  RtmIcon,
  Glyph_6,
  SwapIcon,
} from '@/components/v2/icons';
import { PersonMenu, FitName } from '@/components/v2/PersonMenu';
import { Avatar } from '@/components/v2/Avatar';
import { mixed } from '@/components/v2/MixedText';
import { Info } from '@/components/assign-wizard-v2';
import { ChevronDownV2 } from '@/components/wizard-tools-v2';

export const helper_112 = (e = '#666666') => ({
  stroke: e,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export const Glyph_11 = ({ size = 13, color }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M12.4286 7.54325C7.46214 7.54325 3.06643 11.3682 1.5 16.0432C4.65714 13.6997 8.48214 12.4004 12.4286 12.4004V16.0432L18.5 9.97182L12.4286 3.90039V7.54325Z"
      strokeWidth="1.13839"
      {...helper_112(color)}
    />
  </svg>
);

export const Glyph_12 = ({ size = 20, color }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M14.6 11V8.2C14.6 5.66 12.54 3.6 10 3.6C7.46 3.6 5.4 5.66 5.4 8.2V11L3.8 13.6H16.2L14.6 11Z"
      strokeWidth="1.5"
      {...helper_112(color)}
    />
    <path
      d="M8.4 16.2C8.7 16.8 9.3 17.2 10 17.2C10.7 17.2 11.3 16.8 11.6 16.2"
      strokeWidth="1.5"
      {...helper_112(color)}
    />
  </svg>
);

export const Glyph_13 = ({ size = 20, color }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M14.5998 10.9996V8.19961C14.5998 5.65961 12.5398 3.59961 9.9998 3.59961C8.8298 3.59961 7.7598 4.03961 6.9498 4.75961M5.3998 7.59961V10.9996L3.7998 13.5996H13.5998"
      strokeWidth="1.5"
      {...helper_112(color)}
    />
    <path
      d="M8.40039 16.2002C8.70039 16.8002 9.30039 17.2002 10.0004 17.2002C10.7004 17.2002 11.3004 16.8002 11.6004 16.2002"
      strokeWidth="1.5"
      {...helper_112(color)}
    />
    <path d="M3.5 3.5L16.5 16.5" strokeWidth="1.5" {...helper_112(color)} />
  </svg>
);

export const CircleGlyph_2 = ({ size = 20, color = '#666666' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="7.4" cy="10" r=".9" fill={color} />
    <circle cx="10" cy="10" r=".9" fill={color} />
    <circle cx="12.6" cy="10" r=".9" fill={color} />
  </svg>
);

export const Glyph_14 = ({ size = 18, color }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <g strokeWidth="1.22727" {...helper_112(color)}>
      <path d="M12 15.75V14.25C12 13.4543 11.6839 12.6913 11.1213 12.1287C10.5587 11.5661 9.79562 11.25 8.99997 11.25H4.49999C3.70434 11.25 2.94128 11.5661 2.37868 12.1287C1.81607 12.6913 1.5 13.4543 1.5 14.25V15.75" />
      <path d="M6.74999 8.24998C8.40684 8.24998 9.74998 6.90684 9.74998 5.24999C9.74998 3.59314 8.40684 2.25 6.74999 2.25C5.09314 2.25 3.75 3.59314 3.75 5.24999C3.75 6.90684 5.09314 8.24998 6.74999 8.24998Z" />
      <path d="M16.5 15.7501V14.2501C16.4995 13.5854 16.2783 12.9397 15.871 12.4144C15.4638 11.889 14.8936 11.5138 14.25 11.3477" />
      <path d="M12 2.34766C12.6453 2.51288 13.2173 2.88818 13.6257 3.41439C14.0342 3.94059 14.2559 4.58777 14.2559 5.2539C14.2559 5.92002 14.0342 6.5672 13.6257 7.09341C13.2173 7.61961 12.6453 7.99491 12 8.16014" />
    </g>
  </svg>
);

export const Glyph_15 = () => (
  <svg width="24" height="27" viewBox="0 0 24 27" fill="none" aria-hidden="true">
    <path
      d="M14.3158 8.97266L5.67578 17.6127M5.67578 8.97266L14.3158 17.6127"
      strokeWidth="1.5"
      {...helper_112()}
    />
  </svg>
);

export const Glyph_16 = ({ up = false }) => (
  <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d={up ? 'M5.3 12.1L10 7.4l4.7 4.7' : 'M5.3 7.9L10 12.6l4.7-4.7'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Glyph_17 = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="none" aria-hidden="true">
    <path d="M2.4 2.4l5.2 5.2M7.6 2.4l-5.2 5.2" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Glyph_18 = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    style={{
      margin: (13 - size) / 2,
    }}
    viewBox="0 0 14 14"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M12.35 3.97a1.65 1.65 0 0 0-2.33-2.33L2.24 9.44a1.13 1.13 0 0 0-.29.48l-.78 2.54a.29.29 0 0 0 .37.36l2.54-.77a1.13 1.13 0 0 0 .48-.29z"
      strokeWidth="1.2"
      {...helper_112()}
    />
    <path d="M8.74 2.92l2.33 2.33" strokeWidth="1.2" {...helper_112()} />
  </svg>
);

export const Glyph_19 = ({ size = 13, color = '#e85356' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 22 22"
    fill="none"
    aria-hidden="true"
    strokeWidth="1.6"
    stroke={color}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2.7 5.4h16.2" />
    <path d="M7.2 5.4V3.6c0-.48.19-.94.53-1.27.34-.34.8-.53 1.27-.53h3.6c.48 0 .94.19 1.27.53.34.34.53.8.53 1.27v1.8" />
    <path d="M17.1 5.4V18c0 .48-.19.94-.53 1.27-.34.34-.8.53-1.27.53h-9c-.48 0-.94-.19-1.27-.53-.34-.34-.53-.8-.53-1.27V5.4" />
    <path d="M9 9.9v5.4M12.6 9.9v5.4" />
  </svg>
);

export const Glyph_20 = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M6.75 1.0625H13.25L18.9375 6.75V13.25L13.25 18.9375H6.75L1.0625 13.25V6.75L6.75 1.0625Z"
      strokeWidth="1.5"
      {...helper_112()}
    />
    <path d="M6.2085 10H13.2085" strokeWidth="1.5" {...helper_112()} />
  </svg>
);

export const Glyph_21 = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
      strokeWidth="1.5"
      {...helper_112()}
    />
    <path
      d="M15.7084 6.35498L8.28906 13.7743M8.28906 6.35498L15.7084 13.7743"
      strokeWidth="1.5"
      {...helper_112()}
    />
  </svg>
);

export const Glyph_22 = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
    <g strokeWidth="1.5" {...helper_112()}>
      <path d="M9.65971 4.56844C11.7562 4.3186 13.8768 4.76178 15.6977 5.83028C17.5186 6.89879 18.9398 8.53391 19.7442 10.4859C19.8192 10.688 19.8192 10.9103 19.7442 11.1123C19.4135 11.9142 18.9763 12.668 18.4446 13.3533" />
      <path d="M12.6756 12.7421C12.1664 13.2339 11.4844 13.5061 10.7764 13.4999C10.0685 13.4938 9.3913 13.2098 8.8907 12.7092C8.39009 12.2086 8.10614 11.5314 8.09999 10.8235C8.09383 10.1156 8.36598 9.43354 8.85781 8.92432" />
      <path d="M15.7311 15.7489C14.5372 16.4561 13.2052 16.8982 11.8254 17.0453C10.4456 17.1923 9.05036 17.0408 7.73427 16.6011C6.41818 16.1614 5.21207 15.4437 4.19779 14.4968C3.18351 13.5499 2.38478 12.3958 1.8558 11.113C1.78079 10.9109 1.78079 10.6887 1.8558 10.4866C2.65377 8.55148 4.05781 6.92733 5.8572 5.85791" />
      <path d="M1.8 1.80029L19.8 19.8003" />
    </g>
  </svg>
);

export const Glyph_23 = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <g strokeWidth="1.5" {...helper_112()}>
      <path d="M1 10C3.5 5.5 6.5 3.5 10 3.5C13.5 3.5 16.5 5.5 19 10C16.5 14.5 13.5 16.5 10 16.5C6.5 16.5 3.5 14.5 1 10Z" />
      <path d="M7 10C7 8.343 8.343 7 10 7C11.657 7 13 8.343 13 10C13 11.657 11.657 13 10 13C8.343 13 7 11.657 7 10Z" />
    </g>
  </svg>
);

export const value_41 =
  'chat.chat-closed.figma.folder.brief.what.task.pencil.delete.assign.stop.close.pause.summary.next.mail.share.shared.join.transfer.approve.receipt.receipt-missing.hourglass.alert.summary-missing.summary-write.missing.link'.split(
    '.',
  );

export function helper_113(e) {
  let t = e.map((e) => e.split(' ')[0]);
  return t.length < 2 ? t[0] || '' : t.slice(0, -1).join(', ') + ' ו' + t[t.length - 1];
}

export function Bv2RowCheckView({ checked, onToggle, label: n }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={n}
      className="bv2-row-check"
      data-checked={checked ? '' : void 0}
      onClick={(e) => {
        (e.stopPropagation(), onToggle());
      }}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <rect width="12" height="12" rx="2.5" fill={checked ? '#e85356' : '#c9c9c9'} />
      </svg>
    </button>
  );
}

export const ANIMATED = {
  pencil: 'pencil',
  hourglass: 'hourglass',
  summary: 'clipboard-check',
  approve: 'circle-check',
  alert: 'alert-circle',
  pause: 'pause-circle',
  assign: 'user-plus',
  join: 'user-plus',
  missing: 'user-plus',
  delete: 'trash',
};

export function Bv2AnimView({ icon }) {
  return icon.name === 'chat' ? (
    <AnimatedIcon
      key={icon.unread ? 'chat-more' : 'chat'}
      name={icon.unread ? 'chat-more' : 'chat'}
      className="bv2-anim"
      loop={icon.unread ? 1700 : void 0}
    />
  ) : icon.name === 'transfer' ? (
    <SwapRowIcon />
  ) : icon.name === 'summary-missing' ? (
    <SummaryMissingIcon />
  ) : icon.name === 'summary-write' ? (
    <Glyph_4 />
  ) : icon.name === 'what' ? (
    <Glyph_3 />
  ) : icon.name === 'assign' || icon.name === 'share' || icon.name === 'join' ? (
    <Glyph_2 />
  ) : icon.name === 'shared' ? (
    <Glyph_14 size={20} />
  ) : icon.name === 'missing' ? (
    <CircleGlyph />
  ) : icon.name === 'task' ? (
    <TaskRowIcon />
  ) : icon.name === 'link' ? (
    <LinkRowIcon />
  ) : icon.name === 'figma' ? (
    <Glyph_5 />
  ) : icon.name === 'close' ? (
    <BriefDocIcon />
  ) : icon.name === 'folder' ? (
    <NonScalingStrokeGlyph width={20} height={17.6} />
  ) : icon.name === 'brief' ? (
    <Glyph_7 />
  ) : icon.name === 'next' ? (
    <NextStepIcon />
  ) : icon.name === 'mail' ? (
    <RectGlyph />
  ) : icon.name === 'chat-closed' ? (
    <Glyph_21 size={22} />
  ) : icon.name === 'stop' ? (
    <Glyph_20 />
  ) : icon.name === 'receipt' ? (
    <Glyph_23 />
  ) : icon.name === 'receipt-missing' ? (
    <Glyph_22 size={20} />
  ) : (
    <AnimatedIcon key={icon.name} name={ANIMATED[icon.name]} className="bv2-anim" />
  );
}

export const pauseValue = [
  'pause',
  'stop',
  'chat',
  'chat-closed',
  'figma',
  'folder',
  'link',
  'summary',
  'brief',
];

export function RowIcon({ icon: icon, inert = false, drop = false }) {
  let r = drop ? '' : void 0;
  return icon.empty ? (
    <span
      className="bv2-row-icon"
      data-icon={icon.name}
      data-narrow-drop={r}
      aria-hidden="true"
      style={{
        visibility: 'hidden',
      }}
    >
      <span className="bv2-row-slot" />
    </span>
  ) : inert ? (
    <span
      className="bv2-row-icon"
      data-icon={icon.name}
      data-narrow-drop={r}
      data-tone={icon.tone}
      data-inert=""
      aria-label={icon.label}
      aria-disabled="true"
    >
      <span className="bv2-row-slot">
        <Bv2AnimView icon={icon} />
      </span>
    </span>
  ) : (
    <button
      type="button"
      className="bv2-row-icon"
      data-icon={icon.name}
      data-narrow-drop={r}
      data-tone={icon.tone}
      aria-label={icon.label}
      aria-expanded={icon.expanded}
      aria-haspopup={icon.expanded === void 0 ? void 0 : 'menu'}
      data-unread={icon.unread ? '' : void 0}
      data-no-label={icon.noLabel ? '' : void 0}
      data-icontip={icon.noLabel || icon.empty ? '' : (icon.tip ?? icon.label)}
      onClick={(t) => {
        (t.stopPropagation(), icon.onClick?.(t));
      }}
    >
      <span className="bv2-row-slot">
        <Bv2AnimView icon={icon} />
      </span>
    </button>
  );
}

export let value_42 = null;

export function Bv2RowMoreView({ items, icons = [] }) {
  let [n, r] = useState(null),
    i = n !== null,
    a = (e) => {
      if (!(typeof e == 'function' ? e(i) : e)) {
        r(null);
        return;
      }
      let t = s.current?.getBoundingClientRect();
      t &&
        ((value_42 = t),
        r({
          left: Math.round(t.left - 6),
          top: Math.round(t.bottom + 6),
        }));
    },
    o = useRef(null),
    s = useRef(null),
    c = useRef(null);
  useEffect(() => {
    if (!i) return;
    let e = (e) => {
        let t = e.target;
        !o.current?.contains(t) && !c.current?.contains(t) && r(null);
      },
      t = () => r(null);
    return (
      document.addEventListener('pointerdown', e, true),
      window.addEventListener('scroll', t, true),
      window.addEventListener('resize', t),
      () => {
        (document.removeEventListener('pointerdown', e, true),
          window.removeEventListener('scroll', t, true),
          window.removeEventListener('resize', t));
      }
    );
  }, [i]);
  let l = (() => {
    if (!i) return [];
    let n = o.current?.closest('.bv2-row'),
      r = (
        n
          ? [...n.querySelectorAll('.bv2-row-head button.bv2-row-icon')]
              .filter((e) => e.getAttribute('aria-label') && !e.disabled && e.offsetParent !== null)
              .sort((e, t) => t.getBoundingClientRect().right - e.getBoundingClientRect().right)
          : []
      ).map((e) => ({
        label: (e.getAttribute('aria-label') || '').trim(),
        onSelect: () => {
          let t = e.getBoundingClientRect(),
            n = {
              bubbles: true,
              cancelable: true,
              view: window,
              clientX: t.left + t.width / 2,
              clientY: t.top + t.height / 2,
            };
          try {
            window.dispatchEvent(new PointerEvent('pointerdown', n));
          } catch {}
          e.dispatchEvent(
            new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window,
              clientX: t.left + t.width / 2,
              clientY: t.top + t.height / 2,
            }),
          );
        },
      })),
      a = [],
      s = r.flatMap((e) => {
        let n = icons.find((t) => t.label === e.label && t.split?.length);
        return n
          ? (a.push(
              ...n.split
                .filter((e) => e.danger)
                .map((e) => ({
                  label: e.label,
                  danger: true,
                  onSelect: e.run,
                })),
            ),
            n.split
              .filter((e) => !e.danger)
              .map((e) => ({
                label: e.label,
                onSelect: e.run,
              })))
          : [e];
      }),
      c = new Set([...s, ...a].map((e) => e.label).concat(r.map((e) => e.label))),
      l = {
        'הקפאה או עצירה': ['הקפאת בריף', 'עצירת בריף'],
        'בקשת הקפאה או עצירה': ['בקשת הקפאה', 'בקשת עצירה'],
        'בריף מוקפא · ביטול הקפאה': ['החזרה לעבודה'],
      };
    for (let e of [...c]) for (let t of l[e] || []) c.add(t);
    let u = items
        .filter((e) => !c.has(e.label))
        .map((e) => ({
          ...e,
          divider: false,
        })),
      d = u.filter((e) => !e.danger),
      f = [...u.filter((e) => e.danger), ...a],
      p = [],
      m = (e) => {
        e.length &&
          (p.length &&
            (p[p.length - 1] = {
              ...p[p.length - 1],
              divider: true,
            }),
          p.push(...e));
      };
    return (m(s), m(d), m(f), p);
  })();
  return (
    <span ref={o} className="bv2-row-more" onClick={(e) => e.stopPropagation()}>
      <button
        ref={s}
        type="button"
        className="bv2-row-more-btn"
        aria-label="עוד פעולות"
        aria-haspopup="menu"
        aria-expanded={i}
        data-icontip={i ? void 0 : 'עוד'}
        onClick={() => a((e) => !e)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="4.55" cy="10" r="1.75" fill="currentColor" />
          <circle cx="10.55" cy="10" r="1.75" fill="currentColor" />
          <circle cx="16.55" cy="10" r="1.75" fill="currentColor" />
        </svg>
      </button>
      {n &&
        createPortal(
          <div
            ref={c}
            className="bv2 bv2-row-more-layer"
            dir="rtl"
            lang="he"
            style={{
              left: n.left,
              top: n.top,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <PersonMenu
              className="bv2-row-more-menu"
              label="עוד פעולות"
              autoFocus
              onClose={() => a(false)}
              items={l.map((e, t) => ({
                value: String(t),
                label: e.label,
                danger: e.danger,
                divider: e.divider,
                onSelect: () => {
                  (a(false), e.onSelect());
                },
              }))}
            />
          </div>,
          document.body,
        )}
    </span>
  );
}

export const TIME_LABEL = {
  clock: 'מועד הגשה',
  rtm: 'זמן אמת',
  quick: 'קופה מהירה',
};

export function BriefRow({
  status: status,
  index: index,
  client: client,
  title: r,
  deadline: deadline,
  expanded = false,
  onToggle: onToggle,
  owner: owner,
  icons = [],
  pencil: pencil,
  hourglass: hourglass,
  chat: chat,
  onOpen: onOpen,
  openLabel: openLabel,
  meta: meta,
  timeIcon = 'clock',
  pastDeadline,
  extra: extra,
  statusPill,
  children: children,
  noChevron = false,
  onRowClick,
  frozen,
  hollow,
  check,
  owners,
  more,
}) {
  let all = [...icons];
  (chat &&
    all.push({
      name: 'chat',
      label: chat.label,
      unread: chat.unread,
      onClick: chat.onClick,
    }),
    pencil &&
      all.push({
        name: 'pencil',
        ...pencil,
      }),
    hourglass &&
      all.push({
        name: 'hourglass',
        ...hourglass,
      }));
  let ICON_ORDER = (e) => value_41.indexOf(e),
    ordered = all
      .map((icon, t) => ({
        icon: icon,
        i: t,
      }))
      .sort((e, b) => ICON_ORDER(e.icon.name) - ICON_ORDER(b.icon.name) || e.i - b.i)
      .map((e) => e.icon),
    j = ordered.filter((e) => !e.empty).length + +!!extra,
    M = new Set(ordered.filter((e) => !e.empty).slice(0, Math.max(0, j - 4))),
    N = (e) => !!frozen && !e.live && !pauseValue.includes(e.name) && !(e.name === 'pencil' && frozen.pencil),
    ee = useRef(null);
  return (
    useLayoutEffect(() => {
      let e = ee.current;
      if (!e) return;
      let t = () => {
        let t = e.querySelector(':scope > .bv2-row-head'),
          n = t?.querySelector(':scope > .bv2-row-left');
        if (!t || !n) return;
        let r = getComputedStyle(t),
          i = getComputedStyle(n),
          a = [...n.children],
          o =
            a.reduce((e, t) => e + t.getBoundingClientRect().width, 0) +
            Math.max(0, a.length - 1) * (parseFloat(i.columnGap) || 0),
          s = n.querySelector('.bv2-row-icons'),
          c = (s && parseFloat(getComputedStyle(s).columnGap)) || 0;
        (n.querySelectorAll('.bv2-row-icons > [data-narrow-drop]').forEach((e) => {
          let t = e.getBoundingClientRect().width;
          t && (o -= t + c);
        }),
          e.style.setProperty(
            '--bv2-row-min',
            Math.ceil(o + (parseFloat(r.paddingLeft) || 0) + (parseFloat(r.paddingRight) || 0)) + 'px',
          ));
      };
      (t(), document.fonts?.ready.then(t).catch(() => {}));
    }, [
      ordered.map((e) => e.name).join() +
        '|' +
        deadline.day +
        deadline.time +
        timeIcon +
        !!more?.length +
        !!statusPill +
        !!extra +
        noChevron,
    ]),
    (
      <article
        ref={ee}
        className="bv2-row"
        data-status={status}
        data-expanded={expanded ? '' : void 0}
        data-clickable={onRowClick ? '' : void 0}
        data-frozen={frozen ? '' : void 0}
        data-hollow={hollow ? '' : void 0}
        data-icontip={frozen ? 'הבריף מוקפא' : void 0}
        data-icontip-at={frozen ? 'pointer' : void 0}
        onClick={onRowClick}
      >
        <div className="bv2-row-head">
          <div className="bv2-row-brief">
            {owner && (
              <span className="bv2-row-owner">
                <Avatar name={owner.name} image={owner.image} size="row" />
              </span>
            )}
            {!owner && owners && owners.length > 0 && (
              <span
                className="bv2-row-owner bv2-row-owners"
                data-icontip={helper_113(owners.map((e) => e.name))}
                aria-label={owners.map((e) => e.name).join(', ')}
              >
                {owners.slice(0, 2).map((e, t) => (
                  <Avatar key={e.name + t} name={e.name} image={e.image} size="row" />
                ))}
                {owners.length > 2 && (
                  <span className="bv2-row-owners-more">{'‎+' + (owners.length - 2)}</span>
                )}
              </span>
            )}
            <span className="bv2-row-number bv2-text-row-text" dir="rtl">
              <span className="bv2-row-number-sizer" aria-hidden>
                00.
              </span>
              {check ? (
                <span className="bv2-row-number-text">
                  <Bv2RowCheckView
                    checked={check.checked}
                    onToggle={check.onToggle}
                    label={(check.checked ? 'ביטול הסימון של ' : 'סימון ') + client + ' · ' + r}
                  />
                </span>
              ) : (
                <span className="bv2-row-number-text">{index}.</span>
              )}
            </span>
            <button
              type="button"
              className="bv2-row-name bv2-text-row-text"
              aria-label={openLabel ?? `${client} · ${r}`}
              onClick={(e) => {
                (e.stopPropagation(), onOpen?.());
              }}
            >
              {client && (
                <>
                  <span dir="auto">{mixed(client)}</span>
                  <DotIcon />
                </>
              )}
              <span dir="rtl" className="bv2-row-title">
                {mixed(meta ? `${r} · ${meta}` : r)}
              </span>
            </button>
          </div>
          <div className="bv2-row-left">
            {!noChevron && (
              <button
                type="button"
                className="bv2-row-chevron"
                aria-expanded={expanded}
                aria-label={expanded ? 'סגירת פרטי הבריף' : 'פתיחת פרטי הבריף'}
                onClick={(e) => {
                  (e.stopPropagation(), onToggle?.());
                }}
              >
                <Glyph />
              </button>
            )}
            {more && more.length > 0 && <Bv2RowMoreView items={more} icons={ordered} />}
            <div className="bv2-row-deadline-group">
              {statusPill}
              <span className="bv2-row-deadline" title={deadline.title}>
                <span>
                  <span className={/\d/.test(deadline.day) ? 'bv2-row-day bv2-row-day-date' : 'bv2-row-day'}>
                    {deadline.day}
                    {deadline.time ? ' · ' : ''}
                  </span>
                  <span className="bv2-row-time">{deadline.time}</span>
                </span>
              </span>
              <div className="bv2-row-icons">
                <span
                  className={
                    'bv2-row-icon' +
                    (timeIcon === 'clock' ? ' anim-host' : '') +
                    (pastDeadline ? ' is-past-deadline' : '')
                  }
                  data-icon={timeIcon === 'clock' ? 'clock' : timeIcon}
                  aria-label={pastDeadline ? 'שובץ אחרי מועד ההגשה' : TIME_LABEL[timeIcon]}
                  data-icontip={pastDeadline ? 'שובץ אחרי מועד ההגשה' : TIME_LABEL[timeIcon]}
                >
                  <span className="bv2-row-slot">
                    {timeIcon === 'rtm' ? (
                      <RtmIcon />
                    ) : timeIcon === 'quick' ? (
                      <Glyph_6 />
                    ) : (
                      <AnimatedIcon name="clock" className="bv2-anim" />
                    )}
                  </span>
                </span>
                {(() => {
                  let e = ordered.findIndex((icon) => value_41.indexOf(icon.name) > value_41.indexOf('task')),
                    cut = e < 0 ? ordered.length : e;
                  return (
                    <>
                      {ordered.slice(0, cut).map((icon, t) => (
                        <RowIcon key={icon.name + t} icon={icon} inert={N(icon)} drop={M.has(icon)} />
                      ))}
                      {extra}
                      {ordered.slice(cut).map((icon, t) => (
                        <RowIcon key={icon.name + 'b' + t} icon={icon} drop={M.has(icon)} inert={N(icon)} />
                      ))}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
        {expanded && children}
      </article>
    )
  );
}

export function BriefDrawer({ children, quick = false }) {
  return (
    <div className="bv2-drawer" data-quick={quick ? '' : void 0}>
      {children}
    </div>
  );
}

export function DrawerHead({ person: person, extra: extra, slot: slot }) {
  return (
    <div className="bv2-drawer-head">
      <span className="bv2-drawer-person">
        <Avatar name={person.name} image={person.image} size="sm" />
        {typeof extra == 'string' || extra == null ? (
          <FitName
            name={person.name}
            suffix={`, ${person.role}${extra ?? ''}`}
            shortSuffix={` · ${person.role}${extra ?? ''}`}
            className="bv2-text-card-body"
          />
        ) : (
          <span className="bv2-text-card-body">
            {person.name}
            {', '}
            {person.role}
            {extra}
          </span>
        )}
      </span>
      {slot}
    </div>
  );
}

export function Bv2DrawerHeadView({ people, slot }) {
  let n = people.length > 2 ? [people[0]] : people;
  return (
    <div className="bv2-drawer-head">
      <span
        className="bv2-drawer-person bv2-drawer-shared"
        data-icontip={people.length > 2 ? people.map((e) => e.name).join(' · ') : void 0}
      >
        <span className="bv2-drawer-avatars">
          {people.slice(0, 2).map((e, t) => (
            <Avatar key={e.name + t} name={e.name} image={e.image} size="sm" />
          ))}
        </span>
        <span className="bv2-text-card-body bv2-drawer-names">
          {n.map((e, t) => (
            <span key={e.name + t} className="bv2-drawer-name">
              {t > 0 && <span className="bv2-drawer-sep">·</span>}
              {e.lead && <Bv2StarView />}
              {e.name}
            </span>
          ))}
          {people.length > 2 && <span className="bv2-drawer-more">{' ‎+' + (people.length - 1)}</span>}
        </span>
      </span>
      {slot}
    </div>
  );
}

export function Bv2StarView({ filled = true }) {
  return (
    <svg
      className="bv2-star"
      data-filled={filled ? '' : void 0}
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
    >
      <path
        d="M6 1.1 7.5 4.2l3.4.5-2.5 2.4.6 3.4L6 8.9l-3 1.6.6-3.4L1.1 4.7l3.4-.5Z"
        fill={filled ? '#E85356' : 'none'}
        stroke={filled ? '#E85356' : '#B3B3B3'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AccountDrawerCard({
  person,
  details: details,
  aside: aside,
  onOpenBrief: onOpenBrief,
  note,
  people,
}) {
  let col = (items, t) => {
      let n = items.currentTarget;
      n.title = n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1 ? t : '';
    },
    s = (items) => (
      <div>
        {items.map((e, t) => (
          <p
            key={e.label + t}
            className="bv2-trim bv2-detail-line"
            dir="auto"
            onMouseEnter={(t) =>
              col(
                t,
                typeof e.value == 'string'
                  ? e.label
                    ? `${e.label}: ${e.value}`
                    : e.value
                  : t.currentTarget.textContent || '',
              )
            }
          >
            {e.label ? (
              <>
                <span className="bv2-detail-label">{e.label}:</span> {e.value}
              </>
            ) : (
              e.value
            )}
          </p>
        ))}
      </div>
    );
  return (
    <section className="bv2-drawer-card">
      {(() => {
        let t = (
          <button
            type="button"
            className="bv2-drawer-slot"
            aria-label="טופס הבריף"
            data-icontip="טופס הבריף"
            onClick={onOpenBrief}
          >
            <Glyph_7 />
          </button>
        );
        return people && people.length > 1 ? (
          <Bv2DrawerHeadView people={people} slot={t} />
        ) : (
          <DrawerHead person={person} slot={t} />
        );
      })()}
      {note ? (
        <div className="bv2-drawer-note bv2-text-drawer-detail">
          <p dir="auto">
            <span className="bv2-note-label">{note.label}:</span> {note.text}
          </p>
        </div>
      ) : (
        <div className="bv2-drawer-details bv2-text-drawer-detail">
          {s(details)}
          {s(aside)}
        </div>
      )}
    </section>
  );
}

export const STATUS = {
  waiting: {
    thirds: 1,
    label: 'בהמתנה',
  },
  working: {
    thirds: 2,
    label: 'בעבודה',
  },
  done: {
    thirds: 3,
    label: 'הסתיים',
  },
  'approval-empty': {
    thirds: 0,
    label: '',
  },
  'approval-pending': {
    thirds: 1,
    label: 'בהמתנה',
  },
  'approval-revisions': {
    thirds: 2,
    label: 'בתיקונים',
  },
  approved: {
    thirds: 3,
    label: 'מאושר',
  },
};

export function StatusBar({ status: status, label: t, compact = false, moves, quick = false }) {
  if (quick) {
    let t = status === 'done',
      i = moves?.find((e) => e.label === 'הסתיים' && e.onClick && !e.still),
      a = compact ? 'bv2-text-status-label-compact' : 'bv2-text-card-body';
    return (
      <div
        className="bv2-status-bar is-quick"
        data-quick={t ? 'done' : 'revisions'}
        role="img"
        aria-label={t ? 'הסתיים' : 'בתיקונים'}
      >
        <i />
        <span className={'bv2-q-half is-rev ' + a}>בתיקונים</span>
        {i ? (
          <button
            type="button"
            className={'bv2-status-move bv2-q-half is-done ' + a}
            data-tone="done"
            onClick={(e) => {
              (e.stopPropagation(), i.onClick?.());
            }}
          >
            הסתיים
          </button>
        ) : (
          <span className={'bv2-q-half is-done ' + a}>הסתיים</span>
        )}
      </div>
    );
  }
  let { thirds: thirds, label: fallback } = STATUS[status],
    text = t ?? fallback;
  return (
    <div
      className="bv2-status-bar"
      data-status={quick && status !== 'done' ? 'approval-revisions' : status}
      role="img"
      aria-label={text || 'טרם נשלח לאישור'}
      style={{
        '--bv2-thirds': thirds,
        '--bv2-label-third': Math.max(thirds, 1),
      }}
    >
      {thirds > 0 && <i />}
      {text && (
        <span className={compact ? 'bv2-text-status-label-compact' : 'bv2-text-card-body'}>{text}</span>
      )}
      {moves?.map((e) =>
        e.still ? (
          <span
            key={e.third}
            className={
              'bv2-status-move is-still' +
              (e.third < thirds ? ' is-past' : '') +
              ' ' +
              (compact ? 'bv2-text-status-label-compact' : 'bv2-text-card-body')
            }
            style={{
              gridColumn: e.third,
            }}
          >
            {e.label}
          </span>
        ) : (
          <button
            key={e.third}
            type="button"
            className={
              'bv2-status-move' +
              (e.third < thirds ? ' is-past' : '') +
              ' ' +
              (compact ? 'bv2-text-status-label-compact' : 'bv2-text-card-body')
            }
            data-tone={e.tone}
            style={{
              gridColumn: e.third,
            }}
            onClick={(t) => {
              (t.stopPropagation(), e.onClick?.());
            }}
          >
            {e.label}
          </button>
        ),
      )}
    </div>
  );
}

export function Bv2DrawerCardView({ role, onAssign }) {
  return (
    <section className="bv2-drawer-card is-unassigned">
      <div className="bv2-drawer-head">
        <span className="bv2-drawer-person">
          <span className="bv2-empty-avatar" aria-hidden="true" />
          <span className="bv2-text-card-body bv2-unassigned-name">
            {'טרם שובץ '}
            {role}
          </span>
        </span>
        <span className="bv2-drawer-tools">
          {onAssign && (
            <button
              type="button"
              className="bv2-drawer-slot"
              aria-label={'שיבוץ ' + role}
              data-icontip="שיבוץ לתפקיד"
              onClick={onAssign}
            >
              <Glyph_2 width={20} height={20} />
            </button>
          )}
        </span>
      </div>
      <div className="bv2-drawer-status">
        <StatusBar status="approval-empty" />
        <div className="bv2-drawer-dates bv2-text-card-header">
          <span className="bv2-trim">​</span>
          <span className="bv2-trim">​</span>
          <span className="bv2-trim">​</span>
        </div>
      </div>
    </section>
  );
}

export function TeamDrawerCard({
  person,
  status: status,
  statusLabel: statusLabel,
  approver = false,
  compact = false,
  assignedAt: assignedAt,
  startedAt: startedAt,
  finishedAt: finishedAt,
  sentAt: sentAt,
  approvedAt: approvedAt,
  onSwap: onSwap,
  onAdd,
  onRemove,
  moves,
  quick: dates,
  summary,
  receipt,
  approverLines,
}) {
  let v = ['', '', ''];
  return (
    status.startsWith('approval') || status === 'approved'
      ? (status === 'approval-pending' && sentAt && (v[0] = `נשלח: ${sentAt}`),
        status === 'approval-revisions' && sentAt && (v[1] = `נשלח: ${sentAt}`),
        status === 'approved' && approvedAt && (v[2] = `אושר: ${approvedAt}`))
      : dates
        ? (assignedAt && (v[0] = `שיבוץ: ${assignedAt}`),
          finishedAt && status === 'done' && (v[1] = `סיום: ${finishedAt}`))
        : (assignedAt && (v[0] = `שיבוץ: ${assignedAt}`),
          startedAt && status !== 'waiting' && (v[1] = `התחלה: ${startedAt}`),
          finishedAt && status === 'done' && (v[2] = `סיום: ${finishedAt}`)),
    (
      <section className="bv2-drawer-card">
        <DrawerHead
          person={person}
          extra={approver ? ' · לאישור' : void 0}
          slot={
            <span className="bv2-drawer-tools">
              {receipt && (
                <button
                  type="button"
                  className="bv2-drawer-slot"
                  aria-label="חסר אישור קבלה · שליחת תזכורת"
                  data-icontip="חסר אישור קבלה · לחיצה שולחת תזכורת"
                  onClick={receipt.onClick}
                >
                  <Glyph_22 size={20} />
                </button>
              )}
              {onRemove && (
                <button
                  type="button"
                  className="bv2-drawer-slot"
                  aria-label="הסרת בעל התפקיד מהבריף"
                  data-icontip="הסרה"
                  onClick={onRemove}
                >
                  <Info />
                </button>
              )}
              {onAdd && (
                <button
                  type="button"
                  className="bv2-drawer-slot"
                  aria-label="הוספת בעלי תפקיד למשימה"
                  data-icontip="הוספת בעלי תפקיד"
                  onClick={onAdd}
                >
                  <Glyph_2 width={20} height={20} />
                </button>
              )}
              {onSwap ? (
                <button type="button" className="bv2-drawer-slot" aria-label="החלפת שיבוץ" onClick={onSwap}>
                  <SwapIcon />
                </button>
              ) : summary ? (
                summary.onClick ? (
                  <button
                    type="button"
                    className="bv2-drawer-slot"
                    aria-label={summary.kind === 'sent' ? 'הודעת סיום' : 'חסרה הודעת סיום'}
                    data-icontip={summary.kind === 'sent' ? 'הודעת סיום' : 'חסרה הודעת סיום'}
                    onClick={summary.onClick}
                  >
                    {summary.kind === 'sent' ? (
                      <ChevronDownV2 width={20} height={20} />
                    ) : (
                      <SummaryMissingIcon />
                    )}
                  </button>
                ) : (
                  <span
                    className="bv2-drawer-slot"
                    data-icontip="חסרה הודעת סיום"
                    aria-label="חסרה הודעת סיום"
                  >
                    <SummaryMissingIcon />
                  </span>
                )
              ) : (
                <span
                  className="bv2-drawer-slot"
                  aria-hidden="true"
                  style={{
                    visibility: 'hidden',
                  }}
                />
              )}
            </span>
          }
        />
        <div className="bv2-drawer-status">
          <StatusBar status={status} label={statusLabel} compact={compact} moves={moves} quick={dates} />
          <div className={'bv2-drawer-dates bv2-text-card-header' + (dates ? ' is-quick' : '')}>
            {(dates ? v.slice(0, 2) : v).map((e, t) => (
              <span key={t} className="bv2-trim">
                {e || '​'}
              </span>
            ))}
          </div>
        </div>
        {approverLines && (
          <div className="bv2-drawer-approvers">
            {(approverLines.length
              ? approverLines
              : [
                  {
                    text: 'לא נדרש גורם מאשר',
                  },
                ]
            ).map((e, t) => (
              <p key={t} className="bv2-approver-line bv2-text-card-header">
                {e.image && (
                  <span className="bv2-approver-pic">
                    <Avatar name={e.name || ''} image={e.image} size="sm" />
                  </span>
                )}
                <span className="bv2-trim">{e.text}</span>
              </p>
            ))}
          </div>
        )}
      </section>
    )
  );
}
