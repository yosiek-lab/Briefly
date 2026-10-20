import type {CSSProperties, ReactNode} from 'react';
// The app's own animated icons, so the row keeps the original hover / idle animations.
import {AnimatedIcon, type AnimatedIconName} from '@/components/AnimatedIcon';
import {Avatar, type AvatarImage} from './Avatar';
import {BriefDocIcon, ChevronDownIcon, DotIcon, SwapIcon} from './icons';

export type BriefRowStatus = 'working' | 'done' | 'waiting';

export interface BriefRowProps {
  /** Row fill: working blue, done green, waiting gray. */
  status: BriefRowStatus;
  /** Position in the list, shown as "1." (RTL, so the dot sits left of the digit). */
  index: number;
  client: string;
  title: string;
  /** Deadline split like the app: day word ("היום", "מחר", "12.10") and time ("14:00"). */
  deadline: {day: string; time: string};
  expanded?: boolean;
  onToggle?: () => void;
  /** Optional row icons (Figma booleans Pencil / Hourglass / Chat). */
  pencil?: {label: string; onClick?: () => void};
  hourglass?: {label: string; onClick?: () => void};
  chat?: {label: string; unread?: boolean; onClick?: () => void};
  onOpen?: () => void;
  /** Content of the expanded drawer (usually <BriefDrawer>). */
  children?: ReactNode;
}

function RowIcon({name, label, unread, onClick, loop}: {name: AnimatedIconName; label: string; unread?: boolean; onClick?: () => void; loop?: number}) {
  return (
    <button type="button" className="bv2-row-icon" aria-label={label} data-unread={unread ? '' : undefined} onClick={e => { e.stopPropagation(); onClick?.(); }}>
      <AnimatedIcon key={name} name={name} className="bv2-anim" loop={loop}/>
      <span className="bv2-row-label" aria-hidden><span className="bv2-text-card-body-chat">{label}</span></span>
    </button>
  );
}

export function BriefRow({status, index, client, title, deadline, expanded = false, onToggle, pencil, hourglass, chat, onOpen, children}: BriefRowProps) {
  return (
    <article className="bv2-row" data-status={status} data-expanded={expanded ? '' : undefined}>
      <div className="bv2-row-head" onClick={onOpen}>
        <div className="bv2-row-brief">
          <span className="bv2-row-number bv2-text-row-text" dir="rtl">{index}.</span>
          <span className="bv2-row-name bv2-text-row-text">
            <span dir="auto">{client}</span>
            <DotIcon/>
            <span dir="auto">{title}</span>
          </span>
        </div>
        <div className="bv2-row-left">
          <button type="button" className="bv2-row-chevron" aria-expanded={expanded} aria-label={expanded ? 'סגירת פרטי הבריף' : 'פתיחת פרטי הבריף'}
            onClick={e => { e.stopPropagation(); onToggle?.(); }}><ChevronDownIcon/></button>
          <div className="bv2-row-deadline-group">
            <span className="bv2-row-deadline"><span><span className="bv2-row-day">{deadline.day}, </span><span className="bv2-row-time">{deadline.time}</span></span></span>
            <div className="bv2-row-icons">
              <span className="bv2-row-icon anim-host" aria-hidden><AnimatedIcon name="clock" className="bv2-anim"/></span>
              {pencil && <RowIcon name="pencil" {...pencil}/>}
              {hourglass && <RowIcon name="hourglass" {...hourglass}/>}
              {chat && <RowIcon name={chat.unread ? 'chat-more' : 'chat'} label={chat.label} unread={chat.unread} onClick={chat.onClick} loop={chat.unread ? 1700 : undefined}/>}
            </div>
          </div>
        </div>
      </div>
      {expanded && children}
    </article>
  );
}

/* ---------- Drawer (expanded row) ---------- */

export interface DrawerPerson { name: string; role: string; image?: AvatarImage | null }

export function BriefDrawer({children}: {children: ReactNode}) {
  return <div className="bv2-drawer">{children}</div>;
}

export interface AccountDrawerCardProps {
  person: DrawerPerson;
  details: {label: string; value: ReactNode}[];
  onOpenBrief?: () => void;
}

export function AccountDrawerCard({person, details, onOpenBrief}: AccountDrawerCardProps) {
  return (
    <section className="bv2-drawer-card">
      <div className="bv2-drawer-head">
        <span className="bv2-drawer-person">
          <Avatar name={person.name} image={person.image} size="sm"/>
          <span className="bv2-text-card-body">{person.name}, {person.role}</span>
        </span>
        <button type="button" className="bv2-drawer-slot" aria-label="מעבר לבריף" onClick={onOpenBrief}><BriefDocIcon/></button>
      </div>
      <div className="bv2-drawer-details bv2-text-update-body">
        {details.map(d => <p key={d.label} className="bv2-trim" dir="auto">{d.label}: {d.value}</p>)}
      </div>
    </section>
  );
}

export interface TeamDrawerCardProps {
  person: DrawerPerson;
  status: BriefRowStatus;
  statusLabel: string;
  /** 0..1 */
  progress: number;
  assignedAt?: string;
  startedAt?: string;
  finishedAt?: string;
  onSwap?: () => void;
}

export function TeamDrawerCard({person, status, statusLabel, progress, assignedAt, startedAt, finishedAt, onSwap}: TeamDrawerCardProps) {
  return (
    <section className="bv2-drawer-card" data-status={status} style={{'--bv2-row-bg': `var(--v2-color-row-${status})`} as CSSProperties}>
      <div className="bv2-drawer-head">
        <span className="bv2-drawer-person">
          <Avatar name={person.name} image={person.image} size="sm"/>
          <span className="bv2-text-card-body">{person.name}, {person.role}</span>
        </span>
        <button type="button" className="bv2-drawer-slot" aria-label="החלפת איש צוות" onClick={onSwap}><SwapIcon/></button>
      </div>
      <div className="bv2-status-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={statusLabel}
        style={{'--bv2-progress': `${progress * 100}%`} as CSSProperties}>
        <i><span className="bv2-text-card-body-chat">{statusLabel}</span></i>
      </div>
      <div className="bv2-drawer-dates bv2-text-panel-subtitle">
        <span className="bv2-trim">{assignedAt ? `שיבוץ: ${assignedAt}` : ''}</span>
        <span className="bv2-trim">{startedAt ? `התחלה: ${startedAt}` : ''}</span>
        <span className="bv2-trim">{finishedAt ? `סיום: ${finishedAt}` : '​'}</span>
      </div>
    </section>
  );
}
