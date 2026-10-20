import type {ReactNode} from 'react';
import {CloseIcon} from './icons';
import {formatCardTime} from './MessageCard';

export type UpdateCardType = 'done' | 'urgent' | 'done-light';

export interface UpdateCardProps {
  /** done: green 90%, urgent: pink, done-light: light green. */
  type: UpdateCardType;
  at: Date;
  title: ReactNode;
  body: ReactNode;
  outline?: boolean;
  onClose?: () => void;
}

export function UpdateCard({type, at, title, body, outline = false, onClose}: UpdateCardProps) {
  return (
    <article className="bv2-update" data-type={type} data-outline={outline ? '' : undefined}>
      <div className="bv2-update-header"><span className="bv2-text-update-header">{formatCardTime(at)}</span></div>
      <div className="bv2-card-content">
        <p className="bv2-text-update-title bv2-trim" dir="auto">{title}</p>
        <p className="bv2-text-update-body bv2-trim" dir="auto">{body}</p>
      </div>
      <div className="bv2-card-actions">
        <button type="button" className="bv2-icon-btn" aria-label="סגירה" onClick={onClose}><CloseIcon/></button>
      </div>
    </article>
  );
}
