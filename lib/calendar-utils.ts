// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export const addDays = (e, t) => new Date(e.getFullYear(), e.getMonth(), e.getDate() + t);

export const weekStart = (e) => addDays(e, -e.getDay());

export const dayKey_2 = (e) => `${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`;

export const value_132 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const pad_4 = (e) => String(e).padStart(2, '0');

export const shortDayMonth = (e) => `${e.getDate()}.${e.getMonth() + 1}`;

export const timeOf = (e) => `${pad_4(e.getHours())}:${pad_4(e.getMinutes())}`;

export const parseDay = (e) => {
  let [y, m, r] = e.slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, r || 1);
};

export function absenceDays(e, t) {
  let out = new Set();
  if (!e.from) return out;
  let r = parseDay(e.from),
    i = e.to ? parseDay(e.to) : t > r ? t : r;
  for (let e = r; e <= i; e = addDays(e, 1)) out.add(dayKey_2(e));
  return out;
}

export const absenceClass = (e) =>
  e === 'חופשה' ? 'vacation' : e === 'מחלה' ? 'sick' : e === 'יום צילום' ? 'shoot' : 'away';

export const dayNames = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const pad_5 = (e) => String(e).padStart(2, '0');

export const fullDate = (e) =>
  `${pad_5(e.getDate())}.${pad_5(e.getMonth() + 1)}.${String(e.getFullYear()).slice(-2)}`;
