import type {CSSProperties, MouseEvent, ReactNode} from 'react';
import {mixed} from './MixedText';
// The app's own animated icons, so the row keeps the original hover / idle animations.
import {AnimatedIcon, type AnimatedIconName} from '@/components/AnimatedIcon';
import {Avatar, type AvatarImage} from './Avatar';
import {BriefDocIcon, ChevronDownIcon, DotIcon, LinkRowIcon, NextStepIcon, QuickFixRowIcon, RtmIcon, SummaryMissingIcon, SwapIcon, SwapRowIcon, TaskRowIcon} from './icons';

export type BriefRowStatus = 'working' | 'done' | 'waiting' | 'draft' | 'quickfix';

/** Row icons (Figma booleans). The Figma set first, then app states Figma has no boolean for (kept so no action is lost). */
export type BriefRowIconName =
  | 'chat' | 'transfer' | 'pencil' | 'hourglass' | 'summary' | 'summary-missing' | 'task' | 'approve' | 'alert'
  | 'pause' | 'assign' | 'missing' | 'delete' | 'next' | 'link';

/** Figma order (Brief row 3866:1153), from the deadline outward: time icon, chat, pencil, summary, summary missing, task,
 *  approve, hourglass, alert, next step, transfer, link; then app states Figma has no boolean for. */
const ICON_ORDER: BriefRowIconName[] = ['chat', 'pencil', 'summary', 'summary-missing', 'task', 'approve', 'hourglass', 'alert', 'next', 'transfer', 'link', 'pause', 'assign', 'missing', 'delete'];

export interface BriefRowIcon {
  name: BriefRowIconName;
  /** Hover label (slides open next to the icon) and accessible name. */
  label: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Chat: a message is waiting (chat-more icon, looping). */
  unread?: boolean;
  /** accent = red (returned / destructive). */
  tone?: 'accent';
  /** The icon opened a popover (aria-expanded). */
  expanded?: boolean;
  /** Hide the sliding hover label (e.g. while its popover is open). */
  noLabel?: boolean;
}

export interface BriefRowOwner { name: string; image?: AvatarImage | null }

export interface BriefRowProps {
  /** Row fill: working blue, done green, waiting gray (draft uses the waiting gray). */
  status: BriefRowStatus;
  /** Position in the list, shown as "1." (RTL, so the dot sits left of the digit). */
  index: number;
  client: string;
  title: string;
  /** Deadline split like the app: day word ("היום", "מחר", "12.10") and time ("14:00"). */
  deadline: {day: string; time: string; title?: string};
  expanded?: boolean;
  onToggle?: () => void;
  /** Figma boolean "Owner · shared dashboard": the brief's traffic owner, before the number. Shared dashboards only. */
  owner?: BriefRowOwner;
  /** Row icons; rendered in the Figma order whatever the array order. */
  icons?: BriefRowIcon[];
  /** "department · action" after the title (Figma naming "נושא · מחלקה · פעולה"). */
  meta?: string;
  /** Figma INSTANCE_SWAP "Time icon": clock (default), RTM circle, or the quick-fix zap. */
  timeIcon?: 'clock' | 'rtm' | 'quick';
  /** Extra control after the icons (team member's status menu). */
  extra?: ReactNode;
  /** Shorthands for the three original booleans (Pencil / Hourglass / Chat). */
  pencil?: {label: string; onClick?: () => void};
  hourglass?: {label: string; onClick?: () => void};
  chat?: {label: string; unread?: boolean; onClick?: () => void};
  onOpen?: () => void;
  /** Accessible name of the brief name button (defaults to client · title). */
  openLabel?: string;
  /** Content of the expanded drawer (usually <BriefDrawer>). */
  children?: ReactNode;
}

const ANIMATED: Partial<Record<BriefRowIconName, AnimatedIconName>> = {
  pencil: 'pencil', hourglass: 'hourglass', summary: 'clipboard-check', approve: 'circle-check', alert: 'alert-circle',
  pause: 'pause-circle', assign: 'user-plus', missing: 'user-plus', delete: 'trash',
};

function IconGlyph({icon}: {icon: BriefRowIcon}) {
  if (icon.name === 'chat') return <AnimatedIcon key={icon.unread ? 'chat-more' : 'chat'} name={icon.unread ? 'chat-more' : 'chat'} className="bv2-anim" loop={icon.unread ? 1700 : undefined}/>;
  if (icon.name === 'transfer') return <SwapRowIcon/>;
  if (icon.name === 'summary-missing') return <SummaryMissingIcon/>;
  if (icon.name === 'task') return <TaskRowIcon/>;
  if (icon.name === 'link') return <LinkRowIcon/>;
  if (icon.name === 'next') return <NextStepIcon/>;
  return <AnimatedIcon key={icon.name} name={ANIMATED[icon.name]!} className="bv2-anim"/>;
}

/** One icon in its ink-wide slot (data-icon sets the slot width; see v2.css "Row icon slots"). */
function RowIcon({icon}: {icon: BriefRowIcon}) {
  return (
    <button type="button" className="bv2-row-icon" data-icon={icon.name} data-tone={icon.tone} aria-label={icon.label}
      aria-expanded={icon.expanded} aria-haspopup={icon.expanded === undefined ? undefined : 'menu'} data-unread={icon.unread ? '' : undefined}
      data-no-label={icon.noLabel ? '' : undefined}
      onClick={e => { e.stopPropagation(); icon.onClick?.(e); }}>
      <span className="bv2-row-slot"><IconGlyph icon={icon}/></span>
      <span className="bv2-row-label" aria-hidden><span className="bv2-text-card-body-chat">{icon.label}</span></span>
    </button>
  );
}

const TIME_LABEL = {clock: 'מועד הגשה', rtm: 'זמן אמת', quick: 'קופה קטנה'} as const;

export function BriefRow({status, index, client, title, deadline, expanded = false, onToggle, owner, icons = [], pencil, hourglass, chat, onOpen, openLabel, meta, timeIcon = 'clock', extra, children}: BriefRowProps) {
  const all: BriefRowIcon[] = [...icons];
  if (chat) all.push({name: 'chat', label: chat.label, unread: chat.unread, onClick: chat.onClick});
  if (pencil) all.push({name: 'pencil', ...pencil});
  if (hourglass) all.push({name: 'hourglass', ...hourglass});
  const ordered = all.map((icon, i) => ({icon, i})).sort((a, b) => ICON_ORDER.indexOf(a.icon.name) - ICON_ORDER.indexOf(b.icon.name) || a.i - b.i).map(x => x.icon);
  return (
    <article className="bv2-row" data-status={status} data-expanded={expanded ? '' : undefined}>
      <div className="bv2-row-head">{/* Only the title opens the brief (Yosi, 25.10): a stray click elsewhere on the row does nothing. */}
        <div className="bv2-row-brief">
          {owner && <span className="bv2-row-owner"><Avatar name={owner.name} image={owner.image} size="row"/></span>}
          {/* The hidden "00." sizes the column from the font that actually renders it, so every row's column is the
              same width (titles aligned) and the number never overflows into the title, even with a fallback font. */}
          <span className="bv2-row-number bv2-text-row-text" dir="rtl"><span className="bv2-row-number-sizer" aria-hidden>00.</span><span className="bv2-row-number-text">{index}.</span></span>
          <button type="button" className="bv2-row-name bv2-text-row-text" aria-label={openLabel ?? `${client} · ${title}`} onClick={e => { e.stopPropagation(); onOpen?.(); }}>
            <span dir="auto">{mixed(client)}</span>
            <DotIcon/>
            {/* Figma: one dot after the client, then "title · department · action" as one line. */}
            <span dir="auto" className="bv2-row-title">{mixed(meta ? `${title} · ${meta}` : title)}</span>
          </button>
        </div>
        <div className="bv2-row-left">
          <button type="button" className="bv2-row-chevron" aria-expanded={expanded} aria-label={expanded ? 'סגירת פרטי הבריף' : 'פתיחת פרטי הבריף'}
            onClick={e => { e.stopPropagation(); onToggle?.(); }}><ChevronDownIcon/></button>
          <div className="bv2-row-deadline-group">
            <span className="bv2-row-deadline" title={deadline.title}><span><span className={/\d/.test(deadline.day) ? 'bv2-row-day bv2-row-day-date' : 'bv2-row-day'}>{deadline.day}{deadline.time ? ', ' : ''}</span><span className="bv2-row-time">{deadline.time}</span></span></span>
            <div className="bv2-row-icons">
              <span className={'bv2-row-icon' + (timeIcon === 'clock' ? ' anim-host' : '')} data-icon={timeIcon === 'clock' ? 'clock' : timeIcon}  aria-label={TIME_LABEL[timeIcon]}><span className="bv2-row-slot">{timeIcon === 'rtm' ? <RtmIcon/> : timeIcon === 'quick' ? <QuickFixRowIcon/> : <AnimatedIcon name="clock" className="bv2-anim"/>}</span><span className="bv2-row-label" aria-hidden><span className="bv2-text-card-body-chat">{TIME_LABEL[timeIcon]}</span></span></span>
              {(() => {
                // The extra control (member's task menu) sits in the Task slot of the Figma order.
                const at = ordered.findIndex(icon => ICON_ORDER.indexOf(icon.name) > ICON_ORDER.indexOf('task'));
                const cut = at < 0 ? ordered.length : at;
                return <>{ordered.slice(0, cut).map((icon, i) => <RowIcon key={icon.name + i} icon={icon}/>)}{extra}{ordered.slice(cut).map((icon, i) => <RowIcon key={icon.name + 'b' + i} icon={icon}/>)}</>;
              })()}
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
  const col = (items: DrawerDetail[]) => <div>{items.map((d, i) => <p key={d.label + i} className="bv2-trim" dir="auto">{d.label ? <>{d.label}: {d.value}</> : d.value}</p>)}</div>;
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
