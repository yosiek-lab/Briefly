// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { Children, isValidElement, useRef, useState, useLayoutEffect, useEffect } from 'react';
import { createPortal } from 'react-dom';

export function readOptions(children, group) {
  let out = [];
  return (
    Children.forEach(children, (child) => {
      if (!isValidElement(child)) return;
      let r = child;
      if (r.type === 'optgroup') {
        out.push(...readOptions(r.props.children, r.props.label));
        return;
      }
      if (r.type === 'option') {
        if (r.props.hidden || (r.props.disabled && String(r.props.value ?? '') === '')) return;
        let v = r.props.value ?? (typeof r.props.children == 'string' ? r.props.children : '');
        out.push({
          value: String(v),
          label: r.props.children,
          disabled: r.props.disabled,
          group: group,
        });
        return;
      }
      r.props && r.props.children !== void 0 && out.push(...readOptions(r.props.children, group));
    }),
    out
  );
}

export function setNativeValue(sel, v) {
  (Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set?.call(sel, v),
    sel.dispatchEvent(
      new Event('change', {
        bubbles: true,
      }),
    ));
}

export function MenuSelect(props) {
  let { children: children, onMouseDown: onMouseDown, onKeyDown: onKeyDown, ...rest } = props,
    ref = useRef(null),
    menuRef = useRef(null),
    [open, setOpen] = useState(false),
    [pos, setPos] = useState({}),
    [host, setHost] = useState(null),
    options = readOptions(children),
    place = () => {
      let sel = ref.current;
      if (!sel) return;
      let container = sel.closest('[data-slot=dialog-content],[role=dialog]') || document.body;
      setHost(container);
      let n = sel.getBoundingClientRect(),
        r =
          container === document.body
            ? {
                top: 0,
                left: 0,
              }
            : container.getBoundingClientRect(),
        fixed = container === document.body,
        below = window.innerHeight - n.bottom,
        up = below < 220 && n.top > below,
        max = Math.max(160, Math.min(320, (up ? n.top : below) - 16));
      setPos({
        position: fixed ? 'fixed' : 'absolute',
        right: 'auto',
        top: up ? 'auto' : n.bottom - r.top + 6 + (fixed ? 0 : container.scrollTop),
        bottom: up
          ? fixed
            ? window.innerHeight - n.top + 6
            : r.top + container.clientHeight - n.top + 6
          : void 0,
        left: n.left - r.left + (fixed ? 0 : container.scrollLeft),
        minWidth: n.width,
        maxHeight: max,
      });
    };
  (useLayoutEffect(() => {
    open && place();
  }, [open]),
    useEffect(() => {
      if (!open) return;
      let down = (e) => {
          let t = e.target;
          !menuRef.current?.contains(t) && !ref.current?.contains(t) && setOpen(false);
        },
        key = (e) => {
          e.key === 'Escape' && (e.stopPropagation(), setOpen(false), ref.current?.focus());
        },
        move = (e) => {
          (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) ||
            setOpen(false);
        };
      return (
        document.addEventListener('mousedown', down, true),
        document.addEventListener('keydown', key, true),
        window.addEventListener('resize', move),
        window.addEventListener('scroll', move, true),
        requestAnimationFrame(() =>
          menuRef.current?.querySelector('[aria-selected=true],[role=option]')?.scrollIntoView({
            block: 'nearest',
          }),
        ),
        () => {
          (document.removeEventListener('mousedown', down, true),
            document.removeEventListener('keydown', key, true),
            window.removeEventListener('resize', move),
            window.removeEventListener('scroll', move, true));
        }
      );
    }, [open]));
  let [pill, setPill] = useState(false),
    leaveT = useRef(0),
    y = useRef(0),
    b = useRef('ms-' + Math.random().toString(36).slice(2));
  (useLayoutEffect(() => {
    let sel = ref.current;
    if (!sel) return;
    let isPill = !sel.closest(
      '[role=dialog],[data-slot=dialog-content],form,.modal-scroll,.pastel-brief-form,.admin-modal',
    );
    if ((setPill(isPill), !isPill)) return;
    let size = () => {
      let t = document.createElement('canvas').getContext('2d');
      if (!t) return;
      let n = window.getComputedStyle(sel);
      t.font = `600 ${n.fontSize} ${n.fontFamily}`;
      let r = Math.max(
        0,
        ...Array.from(sel.options)
          .filter((e) => !e.hidden)
          .map((e) => t.measureText(e.text).width),
      );
      r &&
        (sel.style.width = Math.ceil(r + parseFloat(n.paddingLeft) + parseFloat(n.paddingRight) + 6) + 'px');
    };
    (size(), document.fonts?.ready.then(size));
  }, [options.map((e) => String(e.value)).join('|')]),
    useEffect(() => {
      if (!pill) return;
      let sel = ref.current,
        t = sel?.closest('label') || sel?.parentElement;
      if (!t) return;
      let enter = (e) => {
          (e.pointerType !== 'mouse' && e.pointerType !== 'pen') ||
            (window.clearTimeout(leaveT.current),
            window.clearTimeout(y.current),
            (y.current = window.setTimeout(() => {
              (window.dispatchEvent(
                new CustomEvent('v2-hover-open', {
                  detail: b.current,
                }),
              ),
                setOpen(true));
            }, 120)));
        },
        leave = (e) => {
          (e.pointerType !== 'mouse' && e.pointerType !== 'pen') ||
            (window.clearTimeout(y.current),
            (leaveT.current = window.setTimeout(() => {
              menuRef.current?.matches(':hover') || setOpen(false);
            }, 400)));
        },
        other = (e) => {
          e.detail !== b.current && setOpen(false);
        };
      return (
        t.addEventListener('pointerenter', enter),
        t.addEventListener('pointerleave', leave),
        window.addEventListener('v2-hover-open', other),
        () => {
          (t.removeEventListener('pointerenter', enter),
            t.removeEventListener('pointerleave', leave),
            window.removeEventListener('v2-hover-open', other));
        }
      );
    }, [pill]));
  let current = String(props.value ?? ref.current?.value ?? ''),
    choose = (v) => {
      setOpen(false);
      let sel = ref.current;
      (sel && sel.value !== v && setNativeValue(sel, v), sel?.focus());
    },
    lastGroup;
  return (
    <>
      <select
        ref={ref}
        {...rest}
        data-menu-open={open || void 0}
        onMouseDown={(t) => {
          (onMouseDown?.(t),
            !(t.button !== 0 || props.disabled) &&
              (t.preventDefault(), ref.current?.focus(), setOpen((e) => !e)));
        }}
        onKeyDown={(e) => {
          (onKeyDown?.(e),
            ([' ', 'Enter'].includes(e.key) || (e.altKey && e.key === 'ArrowDown') || e.key === 'F4') &&
              (e.preventDefault(), setOpen(true)));
        }}
      >
        {children}
      </select>
      {open &&
        host &&
        createPortal(
          <div
            ref={menuRef}
            className={
              'menu-select-menu pill-select-menu' +
              (rest['data-menu-class'] ? ' ' + String(rest['data-menu-class']) : '')
            }
            role="listbox"
            dir="rtl"
            style={pos}
            onPointerEnter={() => window.clearTimeout(leaveT.current)}
            onPointerLeave={(e) => {
              pill &&
                (e.pointerType === 'mouse' || e.pointerType === 'pen') &&
                (leaveT.current = window.setTimeout(() => setOpen(false), 400));
            }}
          >
            <ul>
              {options.map((e, t) => {
                let head = e.group && e.group !== lastGroup;
                return (
                  (lastGroup = e.group),
                  (
                    <li key={e.value + '|' + t}>
                      {head && <small className="menu-select-group">{e.group}</small>}
                      <button
                        type="button"
                        role="option"
                        aria-selected={e.value === current}
                        disabled={e.disabled}
                        onClick={() => choose(e.value)}
                      >
                        {e.label}
                      </button>
                    </li>
                  )
                );
              })}
            </ul>
          </div>,
          host,
        )}
    </>
  );
}
