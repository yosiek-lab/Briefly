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
import { BadgeAlertIcon } from "./icons/badge-alert";
import { MessageSquareMoreIcon } from "./icons/message-square-more";
import { ShieldCheckIcon } from "./icons/shield-check";
import { HistoryIcon } from "./icons/history";
import { UserPlusIcon } from "./icons/user-plus";
import { CircleCheckIcon } from "./icons/circle-check";
import { ClipboardCheckIcon } from "./icons/clipboard-check";
import { WorkflowIcon } from "./icons/workflow";
import { InfoCircleIcon, AlertCircleIcon, PauseCircleIcon, PencilIcon, BuildingIcon } from "./icons/custom";

type Handle = { startAnimation: () => void; stopAnimation: () => void };
type IconComp = ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & { size?: number } & RefAttributes<Handle>>;

const ICONS = {
  briefs: FileTextIcon, team: UsersIcon, users: UsersIcon, calendar: CalendarDaysIcon, archive: ArchiveIcon,
  stats: ChartColumnIncreasingIcon, settings: SlidersHorizontalIcon, plus: PlusIcon, bell: BellIcon,
  expand: Maximize2Icon, clock: ClockIcon, chat: MessageSquareIcon, hourglass: HourglassIcon,
  x: XIcon, send: SendIcon, attach: AttachFileIcon, info: BadgeAlertIcon, "chat-more": MessageSquareMoreIcon,
  shield: ShieldCheckIcon, history: HistoryIcon, "user-plus": UserPlusIcon, "circle-check": CircleCheckIcon,
  "clipboard-check": ClipboardCheckIcon, workflow: WorkflowIcon, "info-circle": InfoCircleIcon,
  "alert-circle": AlertCircleIcon, "pause-circle": PauseCircleIcon, pencil: PencilIcon, building: BuildingIcon,
} as unknown as Record<string, IconComp>;

export type AnimatedIconName = "chat-more" | "users" | "shield" | "history" | "user-plus" | "circle-check" | "clipboard-check" | "workflow" | "info-circle" | "alert-circle" | "pause-circle" | "pencil" | "building" | "briefs" | "team" | "calendar" | "archive" | "stats" | "settings" | "plus" | "bell" | "expand" | "clock" | "chat" | "hourglass" | "x" | "send" | "attach" | "info";

const STATIC = new Set(["x"]);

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
    return () => {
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
