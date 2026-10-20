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
export interface DrawerDetail { label: string; value: ReactNode }

/** Fixed 3-column grid. Put the AccountDrawerCard first: in RTL it lands in the right column, team cards follow. */
export function BriefDrawer({children}: {children: ReactNode}) {
  return <div className="bv2-drawer">{children}</div>;
}

function DrawerHead({person, extra, slot}: {person: DrawerPerson; extra?: ReactNode; slot: ReactNode}) {
  return (
    <div className="bv2-drawer-head">
      <span className="bv2-drawer-person">
        <Avatar name={person.name} image={person.image} size="sm"/>
        <span className="bv2-text-card-body">{person.name}, {person.role}{extra}</span>
      </span>
      {slot}
    </div>
  );
}

export interface AccountDrawerCardProps {
  person: DrawerPerson;
  /** Right column, e.g. מס בריף / סוג / סבב. */
  details: DrawerDetail[];
  /** Left column, e.g. טראפיק, then the notes as running text. */
  aside: DrawerDetail[];
  onOpenBrief?: () => void;
}

export function AccountDrawerCard({person, details, aside, onOpenBrief}: AccountDrawerCardProps) {
  const col = (items: DrawerDetail[]) => <div>{items.map(d => <p key={d.label} className="bv2-trim" dir="auto">{d.label}: {d.value}</p>)}</div>;
  return (
    <section className="bv2-drawer-card">
      <DrawerHead person={person} slot={
        <button type="button" className="bv2-drawer-slot" aria-label="מעבר לבריף" onClick={onOpenBrief}>
          <BriefDocIcon/><span className="bv2-row-label" aria-hidden><span className="bv2-text-card-body-chat">מעבר לבריף</span></span>
        </button>}/>
      <div className="bv2-drawer-details bv2-text-drawer-detail">{col(details)}{col(aside)}</div>
    </section>
  );
}

/** Team-member status (thirds model). Approver statuses apply to a team member with Approver on. */
export type TeamStatus = 'waiting' | 'working' | 'done' | 'approval-empty' | 'approval-pending' | 'approval-revisions' | 'approved';

const STATUS: Record<TeamStatus, {thirds: 0 | 1 | 2 | 3; label: string}> = {
  waiting: {thirds: 1, label: 'ממתין'},
  working: {thirds: 2, label: 'בעבודה'},
  done: {thirds: 3, label: 'הסתיים'},
  'approval-empty': {thirds: 0, label: ''},
  'approval-pending': {thirds: 1, label: 'ממתין'},
  'approval-revisions': {thirds: 2, label: 'בתיקונים'},
  approved: {thirds: 3, label: 'מאושר'},
};

export interface StatusBarProps {
  status: TeamStatus;
  /** Overrides the default label of the status. */
  label?: string;
  /** Compact = label 12 (narrow team cards). */
  compact?: boolean;
}

/** Track of three equal thirds; the fill covers whole thirds from the right, the label sits in the third at its tip. */
export function StatusBar({status, label, compact = false}: StatusBarProps) {
  const {thirds, label: fallback} = STATUS[status];
  const text = label ?? fallback;
  return (
    <div className="bv2-status-bar" data-status={status} role="img" aria-label={text || 'טרם נשלח לאישור'}
      style={{'--bv2-thirds': thirds, '--bv2-label-third': Math.max(thirds, 1)} as CSSProperties}>
      {thirds > 0 && <i/>}
      {text && <span className={compact ? 'bv2-text-status-label-compact' : 'bv2-text-card-body'}>{text}</span>}
    </div>
  );
}

export interface TeamDrawerCardProps {
  person: DrawerPerson;
  status: TeamStatus;
  statusLabel?: string;
  /** Approver on: " · לאישור" after the name, and the approver statuses. */
  approver?: boolean;
  compact?: boolean;
  /** Regular statuses: שיבוץ (right third), התחלה (middle), סיום (left). */
  assignedAt?: string;
  startedAt?: string;
  finishedAt?: string;
  /** Approver statuses: "נשלח" (pending: right third, revisions: middle) or "אושר" (approved: left third). */
  sentAt?: string;
  approvedAt?: string;
  onSwap?: () => void;
}

export function TeamDrawerCard({person, status, statusLabel, approver = false, compact = false, assignedAt, startedAt, finishedAt, sentAt, approvedAt, onSwap}: TeamDrawerCardProps) {
  const dates: [string, string, string] = ['', '', ''];
  if (status.startsWith('approval') || status === 'approved') {
    if (status === 'approval-pending' && sentAt) dates[0] = `נשלח: ${sentAt}`;
    if (status === 'approval-revisions' && sentAt) dates[1] = `נשלח: ${sentAt}`;
    if (status === 'approved' && approvedAt) dates[2] = `אושר: ${approvedAt}`;
  } else {
    if (assignedAt) dates[0] = `שיבוץ: ${assignedAt}`;
    if (startedAt && status !== 'waiting') dates[1] = `התחלה: ${startedAt}`;
    if (finishedAt && status === 'done') dates[2] = `סיום: ${finishedAt}`;
  }
  return (
    <section className="bv2-drawer-card">
      <DrawerHead person={person} extra={approver ? ' · לאישור' : undefined}
        slot={<button type="button" className="bv2-drawer-slot" aria-label="החלפת איש צוות" onClick={onSwap}><SwapIcon/></button>}/>
      <div className="bv2-drawer-status">
        <StatusBar status={status} label={statusLabel} compact={compact}/>
        {/* An empty line keeps the height when there are no dates. */}
        <div className="bv2-drawer-dates bv2-text-card-header">{dates.map((d, i) => <span key={i} className="bv2-trim">{d || '​'}</span>)}</div>
      </div>
    </section>
  );
}
