import {useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {Avatar, type AvatarImage} from './Avatar';
import {ChatIcon, ChevronCardIcon, CloseIcon} from './icons';

export type MessageCardState = 'collapsed' | 'open' | 'thread-closed' | 'thread-open' | 'system' | 'private';
export type SystemTone = 'blue' | 'green' | 'gray';

export interface MessageAuthor { name: string; image?: AvatarImage | null }

export interface CardMessage {
  /** Omit for system messages ("הודעת מערכת"). */
  from?: MessageAuthor;
  at: Date;
  body?: ReactNode;
}

export interface MessageCardProps {
  state: MessageCardState;
  /** Colour of a system card. */
  tone?: SystemTone;
  /** The latest message (header, body). */
  message: CardMessage;
  /** Thread open: the earlier message shown above the divider. */
  earlier?: CardMessage;
  /** Brief title, e.g. "נובה מרקט · קולקציית החורף". Figma boolean "Title". */
  title?: ReactNode;
  /** Thin #666 outline. Off by default (no-outline direction). */
  outline?: boolean;
  replyPlaceholder?: string;
  onToggle?: () => void;
  onClose?: () => void;
  onSend?: (text: string) => void;
  onHandled?: () => void;
  onOpenChat?: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** "d.m · hh:mm" */
export const formatCardTime = (d: Date) => `${d.getDate()}.${d.getMonth() + 1} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;

function Header({message}: {message: CardMessage}) {
  const label = message.from ? `מאת ${message.from.name}` : 'הודעת מערכת';
  return (
    <div className="bv2-card-header">
      {message.from && <Avatar name={message.from.name} image={message.from.image} size="sm"/>}
      <span className="bv2-text-card-header" dir="rtl">{label} · {formatCardTime(message.at)}</span>
    </div>
  );
}

/** Reply field: a textarea that grows with its content (field-sizing where supported, scrollHeight elsewhere). */
function ReplyField({placeholder, value, onChange}: {placeholder: string; value: string; onChange: (v: string) => void}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports?.('field-sizing', 'content')) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [value]);
  return <textarea ref={ref} className="bv2-reply bv2-text-field-placeholder" rows={1} dir="rtl" aria-label="תשובה" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}/>;
}

function ReplyForm({placeholder, onSend, onHandled, onOpenChat}: {placeholder: string; onSend?: (t: string) => void; onHandled?: () => void; onOpenChat?: () => void}) {
  const [text, setText] = useState('');
  return (
    <form className="bv2-card-form" onSubmit={e => { e.preventDefault(); if (text.trim()) { onSend?.(text.trim()); setText(''); } }}>
      <ReplyField placeholder={placeholder} value={text} onChange={setText}/>
      <div className="bv2-card-buttons">
        <button type="button" className="bv2-open-chat bv2-text-button-label" onClick={onOpenChat}><ChatIcon/>פתיחה בצ’אט</button>
        <span className="bv2-spacer"/>
        <button type="button" className="bv2-btn bv2-text-button-label" data-kind="handled" onClick={onHandled}>טופל</button>
        <button type="submit" className="bv2-btn bv2-text-button-label" data-kind="send" disabled={!text.trim()}>שלח/י</button>
      </div>
    </form>
  );
}

const TONE: Record<MessageCardState, string> = {collapsed: 'collapsed', open: 'open', 'thread-closed': 'open', 'thread-open': 'open', system: 'system', private: 'private'};

export function MessageCard(props: MessageCardProps) {
  const {state, tone = 'blue', message, earlier, title, outline = false, replyPlaceholder = 'כתבו הודעה…', onToggle, onClose, onSend, onHandled, onOpenChat} = props;
  const isSystem = state === 'system';
  const isThread = state === 'thread-closed' || state === 'thread-open';
  const showBody = state === 'open' || state === 'thread-open' || isSystem;
  const showReply = state === 'open' || state === 'thread-open';
  const showChevron = !isSystem;
  const showClose = !isThread;
  const expanded = state === 'open' || state === 'thread-open';
  const titleEl = title != null && <p className="bv2-text-card-title bv2-trim" dir="auto">{title}</p>;
  const first = state === 'thread-open' && earlier ? earlier : message;

  const card = (
    <article className="bv2-card" data-tone={isSystem ? `system-${tone}` : TONE[state]} data-outline={outline ? '' : undefined} aria-expanded={showChevron ? expanded : undefined}>
      <Header message={first}/>
      {showBody ? (
        <div className="bv2-card-content">
          {titleEl}
          {first.body != null && <p className="bv2-text-card-body bv2-trim" dir="auto">{first.body}</p>}
        </div>
      ) : titleEl}
      {state === 'thread-open' && earlier && <>
        <div className="bv2-card-divider" role="separator"/>
        <Header message={message}/>
        {message.body != null && <p className="bv2-text-card-body bv2-trim" dir="auto">{message.body}</p>}
      </>}
      {showReply && <ReplyForm placeholder={replyPlaceholder} onSend={onSend} onHandled={onHandled} onOpenChat={onOpenChat}/>}
      <div className="bv2-card-actions">
        {showChevron && <button type="button" className="bv2-icon-btn" aria-label={expanded ? 'צמצום' : 'הרחבה'} onClick={onToggle}><ChevronCardIcon/></button>}
        {showClose && <button type="button" className="bv2-icon-btn" aria-label="סגירה" onClick={onClose}><CloseIcon/></button>}
      </div>
    </article>
  );
  if (state !== 'thread-closed') return card;
  return <div className="bv2-thread" data-outline={outline ? '' : undefined}>{card}</div>;
}
