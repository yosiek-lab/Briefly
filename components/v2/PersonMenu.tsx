import {useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode} from 'react';
import {mixed} from './MixedText';
import {Avatar, type AvatarImage} from './Avatar';
import {CountCircle} from './CountCircle';

// Menu (Figma 4023:5580) for people: the traffic filter ("Type=Filter · Traffic", 4141:13752) and the
// brief transfer picker (4125:13134). White, r8, 0.5 outline, padding 4; Menu items Kind=Avatar (30 high, 22 lead).

/** Long names: the full name if it fits, else "דניאלה ז." (first name + first letter of the surname), else an ellipsis. */
export function shortName(name: string) {
  const words = name.trim().split(/\s+/);
  return words.length > 1 ? `${words[0]} ${Array.from(words[words.length - 1])[0]}.` : name;
}

/** Renders the full name, and the short form when the full one does not fit its box (CSS ellipsis after that).
 *  A hidden copy of the full text measures it, so the choice follows the box width. */
export function FitName({name, suffix = '', className}: {name: string; suffix?: string; className?: string}) {
  const box = useRef<HTMLSpanElement>(null), probe = useRef<HTMLSpanElement>(null);
  const [short, setShort] = useState(false);
  useLayoutEffect(() => {
    const el = box.current, full = probe.current; if (!el || !full) return;
    const check = () => setShort(full.getBoundingClientRect().width > el.getBoundingClientRect().width + 0.5);
    check();
    const ro = new ResizeObserver(check); ro.observe(el);
    return () => ro.disconnect();
  }, [name, suffix]);
  return (
    <span ref={box} className={'bv2-fit-name' + (className ? ' ' + className : '')} dir="auto" title={short ? name : undefined}>
      {(short ? shortName(name) : name) + suffix}
      <span ref={probe} className="bv2-fit-probe" aria-hidden>{name + suffix}</span>
    </span>
  );
}

export interface PersonMenuItem {
  value: string;
  /** Full name (or "כולן"). */
  label: string;
  /** Kind=Avatar lead; omit for a text-only row ("כולן"). */
  person?: {image?: AvatarImage | null};
  /** Count circle at the left: gray on rest rows, white on the hover / selected row. */
  count?: number;
  /** Selected row (Hover state). */
  selected?: boolean;
  /** Not selectable (gray text, faded avatar), e.g. the brief's current owner. */
  disabled?: boolean;
  /** Text after the name, e.g. " · כרגע". */
  suffix?: string;
  /** Hairline divider after this row. */
  divider?: boolean;
  onSelect?: () => void;
}

export interface PersonMenuProps {
  items: PersonMenuItem[];
  /** Title row ("להעביר את הבריף ל:"), with the 3px Title gap below it. */
  title?: ReactNode;
  label: string;
  /** Figma widths: 168 for both the filter menu and the transfer picker. */
  className?: string;
  style?: CSSProperties;
  /** Focus the first selectable row on open (keyboard / pre-highlighted choice). */
  autoFocus?: boolean;
  onClose?: () => void;
}

export function PersonMenu({items, title, label, className, style, autoFocus, onClose}: PersonMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (autoFocus) ref.current?.querySelector<HTMLButtonElement>('[role=menuitem]:not([aria-disabled=true])')?.focus({preventScroll: true});
  }, [autoFocus]);
  const move = (dir: number) => {
    const list = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]:not([aria-disabled=true])') || []);
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    list[(i + dir + list.length) % list.length]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose?.(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
  };
  return (
    <div ref={ref} className={'bv2-menu' + (className ? ' ' + className : '')} style={style} role="menu" aria-label={label} dir="rtl" onKeyDown={onKey}>
      {title && <><div className="bv2-menu-title bv2-text-card-body-chat">{mixed(title)}</div><div className="bv2-menu-title-gap" aria-hidden/></>}
      {items.map(item => (
        <div key={item.value} className="bv2-menu-entry">
          <button type="button" role="menuitem" className="bv2-menu-item" data-kind={item.person ? 'avatar' : 'text'}
            aria-current={item.selected ? 'true' : undefined} aria-disabled={item.disabled ? 'true' : undefined}
            data-selected={item.selected ? '' : undefined} tabIndex={item.disabled ? -1 : 0}
            onClick={() => { if (!item.disabled) item.onSelect?.(); }}>
            {item.person && <span className="bv2-menu-lead"><Avatar name={item.label} image={item.person.image} size="sm"/></span>}
            <FitName name={item.label} suffix={item.suffix} className="bv2-menu-label bv2-text-card-body-chat"/>
            {item.count !== undefined && <CountCircle count={item.count}/>}
          </button>
          {item.divider && <div className="bv2-menu-divider" aria-hidden/>}
        </div>
      ))}
    </div>
  );
}
