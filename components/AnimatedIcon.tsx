import { useEffect, useRef, type ForwardRefExoticComponent, type RefAttributes, type HTMLAttributes } from "react";
import { ArchiveIcon } from "./icons/archive";
import { AttachFileIcon } from "./icons/attach-file";
import { BellIcon } from "./icons/bell";
import { CalendarDaysIcon } from "./icons/calendar-days";
import { ChartColumnIncreasingIcon } from "./icons/chart-column-increasing";
import { ClockIcon } from "./icons/clock";
import { FileTextIcon } from "./icons/file-text";
import { HourglassIcon } from "./icons/hourglass";
import { Maximize2Icon } from "./icons/maximize-2";
import { MessageSquareIcon } from "./icons/message-square";
import { PlusIcon } from "./icons/plus";
import { SendIcon } from "./icons/send";
import { SlidersHorizontalIcon } from "./icons/sliders-horizontal";
import { UsersIcon } from "./icons/users";
import { XIcon } from "./icons/x";
import { MessageSquareMoreIcon } from "./icons/message-square-more";
import { ShieldCheckIcon } from "./icons/shield-check";
import { HistoryIcon } from "./icons/history";
import { UserPlusIcon } from "./icons/user-plus";
import { CircleCheckIcon } from "./icons/circle-check";
import { ClipboardCheckIcon } from "./icons/clipboard-check";
import { WorkflowIcon } from "./icons/workflow";
import { AlertCircleWiggleIcon, InfoCircleIcon, AlertCircleIcon, PauseCircleIcon, PencilIcon, BuildingIcon, TrashIcon, WizardStartIcon, WizardFormIcon, WizardResetIcon } from "./icons/custom";

type Handle = { startAnimation: () => void; stopAnimation: () => void };
type IconComp = ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & { size?: number } & RefAttributes<Handle>>;

const ICONS = {
  briefs: FileTextIcon, team: UsersIcon, users: UsersIcon, calendar: CalendarDaysIcon, archive: ArchiveIcon,
  stats: ChartColumnIncreasingIcon, settings: SlidersHorizontalIcon, plus: PlusIcon, bell: BellIcon,
  expand: Maximize2Icon, clock: ClockIcon, chat: MessageSquareIcon, hourglass: HourglassIcon,
  x: XIcon, send: SendIcon, attach: AttachFileIcon, info: AlertCircleWiggleIcon, "chat-more": MessageSquareMoreIcon,
  shield: ShieldCheckIcon, history: HistoryIcon, "user-plus": UserPlusIcon, "circle-check": CircleCheckIcon,
  "clipboard-check": ClipboardCheckIcon, workflow: WorkflowIcon, "info-circle": InfoCircleIcon,
  "alert-circle": AlertCircleIcon, "pause-circle": PauseCircleIcon, pencil: PencilIcon, building: BuildingIcon, trash: TrashIcon, "wz-start": WizardStartIcon, "wz-form": WizardFormIcon, "wz-reset": WizardResetIcon,
} as unknown as Record<string, IconComp>;

export type AnimatedIconName = "chat-more" | "users" | "shield" | "history" | "user-plus" | "circle-check" | "clipboard-check" | "workflow" | "info-circle" | "alert-circle" | "pause-circle" | "pencil" | "building" | "trash" | "wz-start" | "wz-form" | "wz-reset" | "briefs" | "team" | "calendar" | "archive" | "stats" | "settings" | "plus" | "bell" | "expand" | "clock" | "chat" | "hourglass" | "x" | "send" | "attach" | "info";

const STATIC = new Set(["x"]);

// Ambient motion: every few seconds, at a random interval, one visible icon on screen plays its animation once.
let ambientStarted = false;
function startAmbient() {
  if (ambientStarted || typeof window === "undefined") return;
  ambientStarted = true;
  // demo: ambient icon motion plays regardless of the OS reduced-motion setting
  let last: Element | null = null;
  const tick = () => {
    window.setTimeout(() => {
      if (!document.hidden) {
        const vw = window.innerWidth, vh = window.innerHeight;
        const modalOpen = !!document.querySelector("[role=dialog]:not(.app-title-tip)");
        const pool = [...document.querySelectorAll(".anim-icon")].filter((el) => {
          if (el === last || /anim-icon-x\b/.test(el.className)) return false;
          if (modalOpen && !el.closest("[role=dialog]")) return false;
          const r = el.getBoundingClientRect();
          if (r.width < 8 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return false;
          const host = el.closest("button,a,[role=button]");
          return !(host && host.matches(":hover,:focus-within"));
        });
        // Messages come first: unread chat icons and the rail bells (when they have a count) are picked most of the time.
        const isMsg = (el: Element) => /anim-icon-chat-more\b/.test(el.className) || (!!el.closest(".v2-bell,.v2-rail-assistant-icon") && !!el.closest(".v2-bell,.v2-rail-assistant-icon")?.querySelector("i"));
        const msgs = pool.filter(isMsg);
        const from = msgs.length && Math.random() < 0.75 ? msgs : pool;
        if (from.length) { last = from[Math.floor(Math.random() * from.length)]; last.dispatchEvent(new Event("anim-idle-play")); }
      }
      tick();
    }, 3500 + Math.random() * 5500);
  };
  tick();
}

/** Animated (lucide-animated) icon that plays when its nearest button/link is hovered or focused. */
export function AnimatedIcon({ name, className = "", dot = false, size, stroke, loop }: { name: AnimatedIconName; className?: string; dot?: boolean; size?: number; stroke?: number; loop?: number }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const icon = useRef<Handle>(null);
  useEffect(() => {
    // `loop` (ms): play continuously instead of on hover.
    if (!loop) return;
    icon.current?.startAnimation();
    const t = window.setInterval(() => icon.current?.startAnimation(), loop);
    return () => window.clearInterval(t);
  }, [loop]);
  useEffect(() => { startAmbient(); }, []);
  useEffect(() => {
    const el = wrap.current;
    // Close (X) icons stay still on purpose.
    if (!el || loop || STATIC.has(name)) return;
    const host = (el.closest("button,a,[role=button],[role=tab],[role=menuitem],label,.brief-deadline,.anim-host") as HTMLElement | null) || el;
    const start = () => icon.current?.startAnimation();
    const stop = () => icon.current?.stopAnimation();
    host.addEventListener("mouseenter", start);
    host.addEventListener("mouseleave", stop);
    host.addEventListener("focusin", start);
    host.addEventListener("focusout", stop);
    // Idle play: the ambient scheduler asks one icon at a time to play once.
    let idleT = 0;
    const idle = () => { start(); window.clearTimeout(idleT); idleT = window.setTimeout(() => { if (!host.matches(":hover,:focus-within")) stop(); }, 1600); };
    el.addEventListener("anim-idle-play", idle);
    return () => {
      el.removeEventListener("anim-idle-play", idle);
      window.clearTimeout(idleT);
      host.removeEventListener("mouseenter", start);
      host.removeEventListener("mouseleave", stop);
      host.removeEventListener("focusin", start);
      host.removeEventListener("focusout", stop);
    };
  }, [loop, name]);
  const Comp = ICONS[name];
  return (
    <span ref={wrap} className={"pastel-icon anim-icon anim-icon-" + name + (className ? " " + className : "")} aria-hidden="true" style={{ ...(size ? { width: size, height: size } : {}), ...(stroke ? { ["--anim-stroke" as string]: stroke } : {}) }}>
      <Comp ref={icon} size={24} />
      {dot && <i className="anim-icon-dot" />}
    </span>
  );
}
