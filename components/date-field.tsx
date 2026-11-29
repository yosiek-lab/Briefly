// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect } from 'react';
import { CalendarV2 } from '@/components/wizard-tools-v2';
import { DeadlinePicker } from '@/components/deadline-picker';

export function DateField({
  className = '',
  value: t,
  onChange: onChange,
  readOnly: readOnly,
  disabled: disabled,
  emptyText: emptyText,
  clearLabel: clearLabel,
  prefix: prefix,
  autoOpen,
  onPopClose,
  shortYear,
  ...props
}) {
  let p = typeof t == 'string' ? t : '',
    [open, setOpen] = useState(!!autoOpen);
  useEffect(() => {
    autoOpen && setOpen(true);
  }, [autoOpen]);
  let shown = /^\d{4}-\d{2}-\d{2}$/.test(p)
      ? shortYear
        ? `${p.slice(8, 10)}.${p.slice(5, 7)}.${p.slice(2, 4)}`
        : `${Number(p.slice(8, 10))}.${Number(p.slice(5, 7))}.${p.slice(0, 4)}`
      : (emptyText ?? 'בחירת תאריך'),
    pick = (next) => {
      onChange?.({
        target: {
          value: next,
        },
        currentTarget: {
          value: next,
        },
      });
    },
    locked = readOnly || disabled;
  return (
    <span className={'date-field dp-field ' + className} data-empty={!p || void 0} data-open={open || void 0}>
      <button
        type="button"
        className="dp-trigger"
        aria-label={props['aria-label'] || 'בחירת תאריך'}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={locked}
        onClick={() => setOpen((e) => !e)}
      >
        <span className="date-field-text">
          {prefix && <span className="date-field-prefix">{prefix} </span>}
          {shown}
        </span>
        <span className="date-field-icon">
          <CalendarV2 />
        </span>
      </button>
      {open && !locked && (
        <span className="dp-pop" onClick={(e) => e.preventDefault()}>
          <DeadlinePicker
            dateOnly
            anyDay
            value={p}
            onChange={pick}
            onClose={() => {
              (setOpen(false), onPopClose?.());
            }}
            extra={
              clearLabel
                ? {
                    label: clearLabel,
                    onClick: () => pick(''),
                  }
                : void 0
            }
          />
        </span>
      )}
    </span>
  );
}
