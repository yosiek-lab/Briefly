// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { motion } from 'motion/react';
import { useRef, useEffect } from 'react';
import { FileTextIcon as FILE_TEXT } from '@/components/icons/file-text';
import { UsersIcon } from '@/components/icons/users';
import { CalendarDaysIcon } from '@/components/icons/calendar-days';
import { ArchiveIcon } from '@/components/icons/archive';
import { ChartColumnIncreasingIcon } from '@/components/icons/chart-column-increasing';
import { SlidersHorizontalIcon } from '@/components/icons/sliders-horizontal';
import { PlusIcon } from '@/components/icons/plus';
import { BellIcon } from '@/components/icons/bell';
import { Maximize2Icon } from '@/components/icons/maximize-2';
import { ClockIcon } from '@/components/icons/clock';
import { MessageSquareIcon } from '@/components/icons/message-square';
import { HourglassIcon } from '@/components/icons/hourglass';
import { XIcon } from '@/components/icons/x';
import { SendIcon } from '@/components/icons/send';
import { AttachFileIcon } from '@/components/icons/attach-file';
import {
  AlertCircleWiggleIcon,
  InfoCircleIcon,
  AlertCircleIcon,
  PauseCircleIcon,
  PencilIcon,
  BuildingIcon,
  TrashIcon,
  WizardStartIcon,
  WizardFormIcon,
  make,
  G,
  SPIN,
} from '@/components/icons/custom';
import { MessageSquareMoreIcon } from '@/components/icons/message-square-more';
import { ShieldCheckIcon } from '@/components/icons/shield-check';
import { HistoryIcon } from '@/components/icons/history';
import { UserPlusIcon } from '@/components/icons/user-plus';
import { CircleCheckIcon } from '@/components/icons/circle-check';
import { ClipboardCheckIcon } from '@/components/icons/clipboard-check';
import { WorkflowIcon } from '@/components/icons/workflow';

export const ICONS = {
  briefs: FILE_TEXT,
  team: UsersIcon,
  users: UsersIcon,
  calendar: CalendarDaysIcon,
  archive: ArchiveIcon,
  stats: ChartColumnIncreasingIcon,
  settings: SlidersHorizontalIcon,
  plus: PlusIcon,
  bell: BellIcon,
  expand: Maximize2Icon,
  clock: ClockIcon,
  chat: MessageSquareIcon,
  hourglass: HourglassIcon,
  x: XIcon,
  send: SendIcon,
  attach: AttachFileIcon,
  info: AlertCircleWiggleIcon,
  'chat-more': MessageSquareMoreIcon,
  shield: ShieldCheckIcon,
  history: HistoryIcon,
  'user-plus': UserPlusIcon,
  'circle-check': CircleCheckIcon,
  'clipboard-check': ClipboardCheckIcon,
  workflow: WorkflowIcon,
  'info-circle': InfoCircleIcon,
  'alert-circle': AlertCircleIcon,
  'pause-circle': PauseCircleIcon,
  pencil: PencilIcon,
  building: BuildingIcon,
  trash: TrashIcon,
  'wz-start': WizardStartIcon,
  'wz-form': WizardFormIcon,
  'wz-reset': make('WizardResetIcon', (e) => (
    <g transform={G(-214.5)} strokeWidth={5.6}>
      <motion.g
        animate={e}
        variants={SPIN}
        style={{
          originX: '50%',
          originY: '50%',
          transformBox: 'fill-box',
        }}
      >
        <path d="M291.9 39.7C291.9 40.3 291.9 40.9 291.9 41.5C291.9 61.7 275.6 78 255.5 78C235.3 78 219 61.7 219 41.5C219 21.4 235.3 5.1 255.5 5.1C268.9 5.1 280.6 12.3 287 23.1" />
        <path d="M287.5 4V23.1C287.5 23.2 287.3 23.4 287.2 23.4H268.1" />
      </motion.g>
    </g>
  )),
};

export const STATIC = new Set(['x']);

export let ambientStarted = false;

export function startAmbient() {
  if (ambientStarted || typeof window > 'u') return;
  ambientStarted = true;
  let last = null,
    tick = () => {
      window.setTimeout(
        () => {
          if (!document.hidden) {
            let vw = window.innerWidth,
              vh = window.innerHeight,
              modalOpen = !!document.querySelector('[role=dialog]:not(.app-title-tip)'),
              pool = [...document.querySelectorAll('.anim-icon')].filter((i) => {
                if (
                  i === last ||
                  /anim-icon-x\b/.test(i.className) ||
                  (modalOpen && !i.closest('[role=dialog]'))
                )
                  return false;
                let a = i.getBoundingClientRect();
                if (a.width < 8 || a.bottom < 0 || a.top > vh || a.right < 0 || a.left > vw) return false;
                let host = i.closest('button,a,[role=button]');
                return !(host && host.matches(':hover,:focus-within'));
              }),
              msgs = pool.filter(
                (e) =>
                  /anim-icon-chat-more\b/.test(e.className) ||
                  (!!e.closest('.v2-bell,.v2-rail-assistant-icon') &&
                    !!e.closest('.v2-bell,.v2-rail-assistant-icon')?.querySelector('i')),
              ),
              o = msgs.length && Math.random() < 0.75 ? msgs : pool;
            o.length &&
              ((last = o[Math.floor(Math.random() * o.length)]),
              last.dispatchEvent(new Event('anim-idle-play')));
          }
          tick();
        },
        3500 + Math.random() * 5500,
      );
    };
  tick();
}

export function AnimatedIcon({
  name: name,
  className = '',
  dot = false,
  size: size,
  stroke: stroke,
  loop: loop,
}) {
  let wrap = useRef(null),
    icon = useRef(null);
  (useEffect(() => {
    if (!loop) return;
    icon.current?.startAnimation();
    let e = window.setInterval(() => icon.current?.startAnimation(), loop);
    return () => window.clearInterval(e);
  }, [loop]),
    useEffect(() => {
      startAmbient();
    }, []),
    useEffect(() => {
      let t = wrap.current;
      if (!t || loop || STATIC.has(name)) return;
      let host =
          t.closest('button,a,[role=button],[role=tab],[role=menuitem],label,.brief-deadline,.anim-host') ||
          t,
        start = () => icon.current?.startAnimation(),
        stop = () => icon.current?.stopAnimation();
      (host.addEventListener('mouseenter', start),
        host.addEventListener('mouseleave', stop),
        host.addEventListener('focusin', start),
        host.addEventListener('focusout', stop));
      let idleT = 0,
        idle = () => {
          (start(),
            window.clearTimeout(idleT),
            (idleT = window.setTimeout(() => {
              host.matches(':hover,:focus-within') || stop();
            }, 1600)));
        };
      return (
        t.addEventListener('anim-idle-play', idle),
        () => {
          (t.removeEventListener('anim-idle-play', idle),
            window.clearTimeout(idleT),
            host.removeEventListener('mouseenter', start),
            host.removeEventListener('mouseleave', stop),
            host.removeEventListener('focusin', start),
            host.removeEventListener('focusout', stop));
        }
      );
    }, [loop, name]));
  let Comp = ICONS[name];
  return (
    <span
      ref={wrap}
      className={'pastel-icon anim-icon anim-icon-' + name + (className ? ' ' + className : '')}
      aria-hidden="true"
      style={{
        ...(size
          ? {
              width: size,
              height: size,
            }
          : {}),
        ...(stroke
          ? {
              '--anim-stroke': stroke,
            }
          : {}),
      }}
    >
      <Comp ref={icon} size={24} />
      {dot && <i className="anim-icon-dot" />}
    </span>
  );
}
