// @ts-nocheck
// ⋯ menu in the header of every popup and wizard (Figma 9879:139877, approved 26.11).
// Only X and ⋯ stay in a popup header; every other tool moves into this text menu.
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';

export function MoreGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="3" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="13" cy="8" r="1.25" />
    </svg>
  );
}

/** items: [{label, onClick(anchor), disabled?, on?, line?, danger?}] — falsy entries are skipped.
 *  line: a divider above the item (Figma Menu "Line"); danger: destructive red item. */
export function PopupMore({items, className = 'nbw-tool', label = 'פעולות נוספות', alert = false, align = 'left'}) {
  const list = (items || []).filter(Boolean);
  const btn = useRef(null);
  const menu = useRef(null);
  const [pos, setPos] = useState(null);
  const open = !!pos;
  const place = () => {
    const r = btn.current?.getBoundingClientRect();
    if (r) setPos({top: Math.round(r.bottom + 8), left: Math.round(r.left - 4)});
  };
  useLayoutEffect(() => {
    if (!open || !menu.current) return;
    const m = menu.current.getBoundingClientRect();
    const maxLeft = window.innerWidth - m.width - 8;
    if (m.left > maxLeft) setPos((p) => ({...p, left: Math.max(8, maxLeft)}));
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (menu.current?.contains(e.target) || btn.current?.contains(e.target)) return;
      setPos(null);
    };
    const key = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setPos(null);
      }
    };
    const away = () => setPos(null);
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('resize', away);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', away);
    };
  }, [open]);
  if (!list.length) return null;
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={className + ' pm-more' + (alert ? ' is-alert' : '')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        title={label}
        onClick={() => (open ? setPos(null) : place())}
      >
        <MoreGlyph />
      </button>
      {open &&
        createPortal(
          <div ref={menu} className="pm-menu" role="menu" dir="rtl" lang="he" style={{top: pos.top, left: pos.left}}>
            {list.map((it) => [
              it.line && <span key={it.label + '-line'} className="pm-line" role="separator" />,
              <button
                key={it.label}
                type="button"
                role="menuitem"
                className={'pm-item' + (it.on ? ' is-on' : '') + (it.danger ? ' is-danger' : '')}
                disabled={it.disabled}
                onClick={() => {
                  const anchor = btn.current;
                  setPos(null);
                  it.onClick?.(anchor);
                }}
              >
                {it.label}
              </button>,
            ])}
          </div>,
          document.body,
        )}
    </>
  );
}

/** A fake event for handlers that read the clicked element (share menus anchor to it). */
export const anchorEvent = (el) => ({
  currentTarget: el,
  target: el,
  stopPropagation() {},
  preventDefault() {},
  nativeEvent: {},
});
