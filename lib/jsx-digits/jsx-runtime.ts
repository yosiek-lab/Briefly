// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from 'react/jsx-runtime';

const HEBREW = /[֐-׿]/;

const NUMBER_TOKEN = /(\+?\d+(?:[.,:/x-]\d+)*(?:\.[A-Za-z][A-Za-z0-9]{1,4})?%?)/;

const DIGITS = /(\d+(?:[.,:/]\d+)*)/;

const SKIP_TAGS = new Set([
  'option',
  'optgroup',
  'title',
  'textarea',
  'style',
  'script',
  'text',
  'tspan',
  'input',
  'select',
  'code',
  'pre',
]);

function ltrSpan(e, t) {
  let n = e.split(DIGITS);
  return n.length === 1
    ? _jsx(
        'span',
        {
          className: 'bv2-ltr',
          children: e,
        },
        t,
      )
    : _jsx(
        'span',
        {
          className: 'bv2-ltr',
          children: n.map((e, n) =>
            n % 2
              ? _jsx(
                  'span',
                  {
                    className: 'bv2-num',
                    children: e,
                  },
                  t + '.' + n,
                )
              : e,
          ),
        },
        t,
      );
}

function splitDigits(e, t, n = false) {
  return (!n && !HEBREW.test(e)) || !/\d/.test(e)
    ? e
    : e
        .split(NUMBER_TOKEN)
        .map((e, n) => (n % 2 ? ltrSpan(e, t + n) : e))
        .filter((e) => e !== '');
}

function withDigits(e, t) {
  if (
    typeof e != 'string' ||
    SKIP_TAGS.has(e) ||
    !t ||
    t.children == null ||
    t['data-nodigits'] !== void 0 ||
    (typeof t.className == 'string' && /\bbv2-(num|ltr)\b/.test(t.className))
  )
    return t;
  let n = t.children;
  if (typeof n == 'string') {
    let e = splitDigits(n, 'd');
    return e === n
      ? t
      : {
          ...t,
          children: e,
        };
  }
  if (Array.isArray(n)) {
    if (!n.some((e) => typeof e == 'string' && HEBREW.test(e))) return t;
    let e = [];
    for (let t of n) {
      let n = typeof t == 'string' || typeof t == 'number',
        r = e.length - 1;
      n && r >= 0 && typeof e[r] == 'string' ? (e[r] = e[r] + String(t)) : e.push(n ? String(t) : t);
    }
    let r = e.length !== n.length,
      i = e.map((e, t) => {
        if (typeof e == 'string') {
          let n = splitDigits(e, 'd' + t + '_', true);
          return (n !== e && (r = true), n);
        }
        return e;
      });
    return r
      ? {
          ...t,
          children: i,
        }
      : t;
  }
  return t;
}

export const Fragment = _Fragment;

export function jsx(e, t, n) {
  return _jsx(e, withDigits(e, t), n);
}

export function jsxs(e, t, n) {
  return _jsxs(e, withDigits(e, t), n);
}
