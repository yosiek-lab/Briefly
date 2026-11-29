// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useRef, useState, useLayoutEffect } from 'react';
import { mixed } from '@/components/v2/MixedText';
import { Avatar } from '@/components/v2/Avatar';
import { CountCircle } from '@/components/v2/CountCircle';

export function shortName(name) {
  let words = name.trim().split(/\s+/);
  return words.length > 1 ? `${words[0]} ${Array.from(words[words.length - 1])[0]}.` : name;
}

export function FitName({ name: name, suffix = '', shortSuffix, className: className }) {
  let box = useRef(null),
    probe = useRef(null),
    [short, setShort] = useState(false);
  return (
    useLayoutEffect(() => {
      let e = box.current,
        full = probe.current;
      if (!e || !full) return;
      let check = () => setShort(full.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.5);
      check();
      let r = new ResizeObserver(check);
      return (r.observe(e), () => r.disconnect());
    }, [name, suffix, shortSuffix]),
    (
      <span
        ref={box}
        className={'bv2-fit-name' + (className ? ' ' + className : '')}
        dir="auto"
        title={short ? name : void 0}
      >
        {short ? shortName(name) + (shortSuffix ?? suffix) : name + suffix}
        <span ref={probe} className="bv2-fit-probe" aria-hidden>
          {name + suffix}
        </span>
      </span>
    )
  );
}

export function PersonMenu({
  items: items,
  title: t,
  label: n,
  className: className,
  style,
  autoFocus: autoFocus,
  onClose: onClose,
}) {
  let ref = useRef(null);
  useLayoutEffect(() => {
    autoFocus &&
      ref.current?.querySelector('[role=menuitem]:not([aria-disabled=true])')?.focus({
        preventScroll: true,
      });
  }, [autoFocus]);
  let move = (dir) => {
    let list = Array.from(ref.current?.querySelectorAll('[role=menuitem]:not([aria-disabled=true])') || []);
    list[(list.indexOf(document.activeElement) + dir + list.length) % list.length]?.focus();
  };
  return (
    <div
      ref={ref}
      className={'bv2-menu' + (className ? ' ' + className : '')}
      style={style}
      role="menu"
      aria-label={n}
      dir="rtl"
      onKeyDown={(e) => {
        e.key === 'Escape'
          ? (e.stopPropagation(), onClose?.())
          : (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
            (e.preventDefault(), move(e.key === 'ArrowDown' ? 1 : -1));
      }}
    >
      {t && (
        <>
          <div className="bv2-menu-title bv2-text-card-body-chat">{mixed(t)}</div>
          <div className="bv2-menu-title-gap" aria-hidden />
        </>
      )}
      {items.map((item) => (
        <div key={item.value} className="bv2-menu-entry">
          <button
            type="button"
            role="menuitem"
            className="bv2-menu-item"
            data-kind={item.person ? 'avatar' : 'text'}
            data-danger={item.danger ? '' : void 0}
            aria-current={item.selected ? 'true' : void 0}
            aria-disabled={item.disabled ? 'true' : void 0}
            data-selected={item.selected ? '' : void 0}
            tabIndex={item.disabled ? -1 : 0}
            onClick={() => {
              item.disabled || item.onSelect?.();
            }}
          >
            {item.person && (
              <span className="bv2-menu-lead">
                <Avatar name={item.label} image={item.person.image} size="sm" />
              </span>
            )}
            <FitName
              name={item.label}
              suffix={item.suffix}
              className="bv2-menu-label bv2-text-card-body-chat"
            />
            {item.count !== void 0 && <CountCircle count={item.count} />}
          </button>
          {item.divider && <div className="bv2-menu-divider" aria-hidden />}
        </div>
      ))}
    </div>
  );
}
