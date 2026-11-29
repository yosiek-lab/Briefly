// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useMemo, useState, useRef, useEffect } from 'react';

export const MONTHS = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

export const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

export const TIMES = Array.from(
  {
    length: 21,
  },
  (_, t) => {
    let m = 480 + t * 30;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + (m % 60 ? '30' : '00');
  },
);

export const pad_2 = (e) => String(e).padStart(2, '0');

export const ymd = (e) => `${e.getFullYear()}-${pad_2(e.getMonth() + 1)}-${pad_2(e.getDate())}`;

export const sameDay = (e, b) =>
  e.getFullYear() === b.getFullYear() && e.getMonth() === b.getMonth() && e.getDate() === b.getDate();

export function DeadlinePicker({
  value: e,
  onChange: onChange,
  onClose: onClose,
  dateOnly = false,
  anyDay = false,
  label: a,
  extra: extra,
  reset: reset,
  marks,
  min,
}) {
  let u = useMemo(() => {
      let e = new Date();
      return (e.setHours(0, 0, 0, 0), e);
    }, []),
    picked = e ? new Date(dateOnly && /^\d{4}-\d{2}-\d{2}$/.test(e) ? e + 'T12:00' : e) : null,
    [month, setMonth] = useState(() => {
      let e = picked && !isNaN(+picked) ? picked : u;
      return new Date(e.getFullYear(), e.getMonth(), 1);
    }),
    [day, setDay] = useState(
      picked && !isNaN(+picked) ? new Date(picked.getFullYear(), picked.getMonth(), picked.getDate()) : null,
    ),
    [time, setTime] = useState(
      picked && !isNaN(+picked) ? pad_2(picked.getHours()) + ':' + pad_2(picked.getMinutes()) : '16:00',
    ),
    ref = useRef(null),
    timesRef = useRef(null);
  (useEffect(() => {
    let down = (e) => {
        !ref.current?.contains(e.target) &&
          !e.target.closest?.('.bw-deadline, .dp-trigger, .naw-cal-btn, .apl-pick') &&
          onClose();
      },
      key = (e) => {
        e.key === 'Escape' && (e.stopPropagation(), onClose());
      };
    return (
      document.addEventListener('mousedown', down),
      document.addEventListener('keydown', key, true),
      () => {
        (document.removeEventListener('mousedown', down), document.removeEventListener('keydown', key, true));
      }
    );
  }, [onClose]),
    useEffect(() => {
      let e = timesRef.current?.querySelector('[aria-pressed=true]');
      e &&
        timesRef.current &&
        (timesRef.current.scrollTop = e.offsetTop - timesRef.current.clientHeight / 2 + e.clientHeight / 2);
    }, []));
  let cells = useMemo(() => {
      let e = new Date(month),
        start = new Date(e);
      return (
        start.setDate(1 - e.getDay()),
        Array.from(
          {
            length: 42,
          },
          (_, n) => {
            let r = new Date(start);
            return (r.setDate(start.getDate() + n), r);
          },
        )
      );
    }, [month]),
    rows = cells.slice(35).every((e) => e.getMonth() !== month.getMonth()) ? cells.slice(0, 35) : cells,
    blocked = min ? min.slice(0, 10) : '',
    w = min ? min.slice(11, 16) : '',
    T = (e) =>
      (!!blocked && ymd(e) < blocked) || (!anyDay && (e < u || e.getDay() === 5 || e.getDay() === 6)),
    E = (e) => !!day && !!blocked && ymd(day) === blocked && e < w,
    commit = (e, i) => {
      e &&
        (dateOnly
          ? (onChange(ymd(e)), onClose())
          : onChange(ymd(e) + 'T' + (blocked && ymd(e) === blocked && i < w ? w : i)));
    },
    canPrev =
      (anyDay || new Date(month.getFullYear(), month.getMonth(), 0) >= u) &&
      (!blocked || ymd(new Date(month.getFullYear(), month.getMonth(), 0)) >= blocked),
    shift = (e) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + e, 1));
  return (
    <div
      ref={ref}
      className={'bw-dp' + (dateOnly ? ' is-date-only' : '')}
      role="dialog"
      aria-label={a || (dateOnly ? 'בחירת תאריך' : 'בחירת מועד הגשה')}
    >
      <div className="bw-dp-cal">
        <header className="bw-dp-head">
          <button
            type="button"
            className="bw-dp-nav"
            aria-label="החודש הקודם"
            disabled={!canPrev}
            onClick={() => shift(-1)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5L10.5 8L6 12.5" />
            </svg>
          </button>
          <strong>
            {MONTHS[month.getMonth()]} {month.getFullYear()}
          </strong>
          <button type="button" className="bw-dp-nav" aria-label="החודש הבא" onClick={() => shift(1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3.5L5.5 8L10 12.5" />
            </svg>
          </button>
        </header>
        <div className="bw-dp-grid" role="grid">
          {DAYS.map((e, t) => (
            <span key={e} className={'bw-dp-dow' + (t > 4 ? ' is-weekend' : '')}>
              {e}
            </span>
          ))}
          {rows.map((e) => {
            let out = e.getMonth() !== month.getMonth(),
              off = T(e),
              r = !!day && sameDay(e, day),
              isToday = sameDay(e, u);
            return (
              <button
                key={+e}
                type="button"
                disabled={off}
                aria-pressed={r}
                className={
                  'bw-dp-day' +
                  (out ? ' is-out' : '') +
                  (isToday ? ' is-today' : '') +
                  (r ? ' is-on' : '') +
                  (marks && !off ? (marks(ymd(e)) ? ' has-briefs' : ' is-empty') : '')
                }
                aria-label={
                  marks && !off
                    ? `${e.getDate()}, ${marks(ymd(e)) ? marks(ymd(e)) + ' בריפים' : 'אין בריפים'}`
                    : void 0
                }
                onClick={() => {
                  (setDay(e), commit(e, time));
                }}
              >
                {e.getDate()}
              </button>
            );
          })}
        </div>
        <footer className="bw-dp-foot">
          {reset ? (
            <button
              type="button"
              onClick={() => {
                (reset.onClick(), onClose());
              }}
            >
              {reset.label}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                let e = new Date(u);
                for (; T(e);) e.setDate(e.getDate() + 1);
                (setMonth(new Date(e.getFullYear(), e.getMonth(), 1)), setDay(e), commit(e, time));
              }}
            >
              היום
            </button>
          )}
          {extra && (
            <button
              type="button"
              className="bw-dp-extra"
              onClick={() => {
                (extra.onClick(), onClose());
              }}
            >
              {extra.label}
            </button>
          )}
          {!anyDay && <span>שישי ושבת לא זמינים</span>}
        </footer>
      </div>
      {!dateOnly && (
        <div className="bw-dp-times" ref={timesRef} aria-label="שעה">
          {TIMES.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={e === time}
              disabled={E(e)}
              className={'bw-dp-time' + (e === time ? ' is-on' : '')}
              onClick={() => {
                (setTime(e), commit(day, e), day && onClose());
              }}
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
