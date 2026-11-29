// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useRef, useState, useLayoutEffect, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { UserAvatar } from '@/components/user-avatar';
import { StatsBriefLinkView, StatsBriefLayerView } from '@/app/page';
import { helper_396, activeFn_10 } from '@/components/brief-configuration';
import { BrieflyProviderView, RecoveredView_5, value_99 } from '@/components/workflow-form-catalog';
import { AstMainView, MnInsightIconGlyph } from '@/components/personal-statistics';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { Glyph_2 } from '@/components/v2/icons';
import { TooltipProvider } from '@/components/ui/tooltip';
import { WizardToolsV2 } from '@/components/wizard-tools-v2';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const Doc = ({ className = 'nbw-chev' }) => (
  <svg
    className={className}
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M1.5 4.75l6.5 6.5 6.5-6.5" />
  </svg>
);

export const helper_138 = (e) => (e.match(/\.([a-z0-9]{2,5})$/i)?.[1] || '').toLowerCase();

export const helper_139 = (e) => /^(jpe?g|png|gif|svg|webp)$/.test(helper_138(e));

export function MpScrollWrapView({ className, maxHeight, children, grow: r = false }) {
  let i = useRef(null),
    [a, o] = useState(null),
    s = () => {
      let e = i.current;
      if (!e) return;
      let { scrollHeight, clientHeight, scrollTop } = e,
        a =
          scrollHeight <= clientHeight + 1
            ? null
            : (() => {
                let e = Math.round(Math.max(40, (clientHeight * clientHeight) / scrollHeight));
                return {
                  height: e,
                  top: Math.round(((clientHeight - e) * scrollTop) / (scrollHeight - clientHeight)),
                };
              })();
      o((e) => (e?.top === a?.top && e?.height === a?.height ? e : a));
    };
  return (
    useLayoutEffect(s),
    useEffect(() => {
      let e = i.current;
      if (!e) return;
      let t = new ResizeObserver(s);
      t.observe(e);
      for (let n of Array.from(e.children)) t.observe(n);
      return () => t.disconnect();
    }, []),
    (
      <div className={'mp-scroll-wrap' + (r ? ' is-grow' : '')}>
        <div className="mp-clip">
          <div
            ref={i}
            className={'mp-scroll ' + (className || '')}
            style={{
              maxHeight: maxHeight,
            }}
            onScroll={s}
          >
            {children}
          </div>
        </div>
        {a && (
          <span
            className="mp-bar"
            style={{
              top: a.top,
              height: a.height,
            }}
            onPointerDown={(e) => {
              let t = i.current;
              if (!t || !a) return;
              e.preventDefault();
              let n = e.clientY,
                r = t.scrollTop,
                o = (t.scrollHeight - t.clientHeight) / (t.clientHeight - a.height),
                s = (e) => {
                  t.scrollTop = r + (e.clientY - n) * o;
                },
                c = () => {
                  (window.removeEventListener('pointermove', s), window.removeEventListener('pointerup', c));
                };
              (window.addEventListener('pointermove', s), window.addEventListener('pointerup', c));
            }}
            aria-hidden="true"
          />
        )}
      </div>
    )
  );
}

export function MpCheckView({ on: e, label: t, onToggle }) {
  return (
    <button
      type="button"
      className={'mp-check' + (e ? ' is-on' : '')}
      role="checkbox"
      aria-checked={e}
      aria-label={t}
      onClick={(e) => {
        (e.stopPropagation(), onToggle());
      }}
    />
  );
}

export function Mark({ name: name }) {
  let t = helper_138(name);
  return (
    <span className="mp-fname" dir="ltr">
      <span className="mp-fname-base">{t ? name.slice(0, -(t.length + 1)) : name}</span>
      {t && <span className="mp-fname-ext">.{t}</span>}
    </span>
  );
}

export function Panel_2({ title: e, sub: sub, children: children }) {
  return (
    <header className="adm2-head">
      <div className="adm2-title">
        <h1 title={e}>{e}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="adm2-tools v2-filters">{children}</div>
    </header>
  );
}

export const ai_3 = (e) => e.replace(/AI/g, 'AI‏');

export const STATS_PAGES = ['תמונת מצב', 'מחלקות', 'אנשים', 'לקוחות', 'תהליך וזמנים', 'הצעות מחיר ותחשיבים'];

export const Ico = ({ children }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

export const MnDetailView_2 = () => (
  <svg
    className="mn-detail"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2.75" y="1.25" width="10.5" height="13.5" rx="1.5" />
    <path d="M5 5h6M5 8h6M5 11h3.75" />
  </svg>
);

export const Person = ({ c: e }) => (
  <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden>
    <circle cx="10" cy="6.5" r="3.5" fill={e} />
    <path d="M3 18c.5-4 3.4-6 7-6s6.5 2 7 6z" fill={e} />
  </svg>
);

export const Legend = () => (
  <div className="ast-legend">
    <span>
      <i className="w" />
      בהמתנה
    </span>
    <span>
      <i className="b" />
      בעבודה
    </span>
    <span>
      <i className="g" />
      הסתיימו
    </span>
  </div>
);

export function Bar({ v: v, total: total, max: max }) {
  let [g, b, a] = v,
    o = (e) => `${(e / max) * 100}%`;
  return (
    <div className="ast-bar" role="img" aria-label={`${a} בהמתנה, ${b} בעבודה, ${g} הסתיימו`}>
      {a > 0 && (
        <span
          className="w"
          style={{
            width: o(a),
          }}
        >
          {a}
        </span>
      )}
      {b > 0 && (
        <span
          className="b"
          style={{
            width: o(b),
          }}
        >
          {b}
        </span>
      )}
      {g > 0 && (
        <span
          className="g"
          style={{
            width: o(g),
          }}
        >
          {g}
        </span>
      )}
      <span
        className="rest"
        style={{
          width: o(Math.max(0, max - total)),
        }}
      />
    </div>
  );
}

export function AstPanelView({ title: e, sub, legend, children, className = '', onDoc, noDoc }) {
  return (
    <section className={'ast-panel ' + className}>
      <header>
        <div>
          <h3>{ai_3(e)}</h3>
          {sub && <p>{sub}</p>}
        </div>
        <div className="ast-panel-tools">
          {legend}
          {noDoc || !onDoc ? null : <AdpDocView onClick={onDoc} />}
        </div>
      </header>
      {children}
    </section>
  );
}

export const AstEmptyView = ({ text }) => (
  <div className="ast-empty" role="status">
    <svg width="40" height="40" viewBox="1 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M19.3193 7.5363C23.5122 7.03662 27.7534 7.92297 31.3953 10.06C35.0372 12.197 37.8795 15.4672 39.4883 19.3713C39.6383 19.7754 39.6383 20.22 39.4883 20.6241C38.8268 22.2279 37.9526 23.7354 36.8891 25.1061"
        stroke="#666"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.3516 23.8836C24.3332 24.8673 22.9691 25.4116 21.5533 25.3993C20.1374 25.387 18.783 24.8191 17.7818 23.8179C16.7806 22.8167 16.2127 21.4623 16.2004 20.0464C16.1881 18.6305 16.7324 17.2665 17.716 16.248"
        stroke="#666"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31.4617 29.8972C29.074 31.3116 26.41 32.1959 23.6504 32.4899C20.8908 32.784 18.1003 32.4811 15.4681 31.6016C12.8359 30.7222 10.4237 29.2868 8.39512 27.393C6.36656 25.4991 4.7691 23.1911 3.71114 20.6254C3.56113 20.2213 3.56113 19.7768 3.71114 19.3726C5.30708 15.5024 8.11515 12.2541 11.7139 10.1152"
        stroke="#666"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.59961 2L39.5996 38"
        stroke="#666"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <p>{text}</p>
  </div>
);

export const AdpDocView = ({ onClick }) => (
  <button type="button" className="adp-doc" aria-label="לפירוט" onClick={onClick}>
    <MnDetailView_2 />
  </button>
);

export const bezeqValue = {
  בזק: 'bezeq',
  דנונה: 'danone',
  פלאפון: 'pelephone',
  דיסקונט: 'discount',
  לומינה: 'lumina',
  כלל: 'clal',
  מילקי: 'milky',
  'נובה מרקט': 'nova-market',
  ORA: 'ora',
  PayBox: 'paybox',
  yes: 'yes',
  'פרונטו קפה': 'pronto-cafe',
  "תפוצ'יפס": 'tapuchips',
  'לוג׳יטק': 'logitech',
  "לוג'יטק פתרונות": 'logitech',
  'אדלר חומסקי': 'adler-chomsky',
};

export const AstMarkView = ({ name }) => (
  <span className={'ast-mark' + (bezeqValue[name] ? ' has-logo' : '')}>
    {bezeqValue[name] ? <img src={'./client-logos/' + bezeqValue[name] + '.png'} alt="" /> : name.slice(0, 1)}
  </span>
);

export const TOP = [
  {
    n: '93',
    l: 'בריפים פעילים',
    pop: 1,
  },
  {
    n: '54',
    l: 'בריפים בעבודה',
  },
  {
    n: '23',
    l: 'בריפים בהמתנה',
  },
  {
    n: '16',
    l: 'בריפים שהסתיימו',
  },
  {
    n: '02',
    l: 'בריפים שנעצרו',
    s: 'הסיבה הנפוצה: הלקוח ביטל',
    pop: 8,
  },
  {
    n: '03',
    l: 'בריפים באיחור',
    s: 'מתוכם 02 מאתמול',
  },
];

export const value_202 = [
  ['קבלה', 'מבריף לאישור', '54', 'דק׳', 'היעד: עד 60 דק׳', false],
  ['שיבוץ', 'מאישור לשיבוץ', '40', 'דק׳', 'היעד: עד 60 דק׳', false],
  ['התחלה', 'משיבוץ לתחילת עבודה', '02', 'שעות', 'סטודיו: 4.1 שעות', true],
  ['עבודה', 'זמן עבודה לבריף', '1.5', 'ימים', 'ללא שינוי מאתמול', false],
  ['אישור', 'מסיום עד אישור', '05', 'שעות', 'דנונה: 9 שעות', true],
];

export const value_203 = ['קריאייטיב', 'סושיאל', 'סטודיו', 'סטודיו AI'];

export const value_204 = [
  ['פעילים', '', '36', 'מתוך 42 עובדים'],
  ['בחופש', '', '02', '1 בסושיאל · 1 בסטודיו'],
  ['במחלה', '', '02', '1 בסטודיו · 1 בתקציבאות'],
  ['לא זמינים', 'מחוץ למשרד כל היום', '02', '1 בקריאייטיב · 1 בסטודיו AI'],
];

export const KIND = {
  alert: 'התראה',
  insight: 'תובנה',
  good: 'חיובי',
};

export const helper_397 = (e) =>
  e.split(/(\d+)/).map((e, t) =>
    t % 2 ? (
      <span key={t} className="dg">
        {e}
      </span>
    ) : (
      e
    ),
  );

export const Glyph_87 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CircleGlyph_12 = () => (
  <svg
    width="20"
    height="20"
    viewBox="0.8 0.8 20 20"
    fill="none"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <circle cx="10.8" cy="10.8" r="9" />
    <path d="M10.8 10.8V5.4M10.8 10.8h3.6" />
  </svg>
);

export const Glyph_88 = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M10.93 1 2.83 11.8h6.3L8.23 19l8.1-10.8h-6.3z" />
  </svg>
);

export const AdpPillView = ({ k: e, v }) => (
  <span className="adp-pill">
    {e}
    {': '}
    <b>{v}</b>
  </span>
);

export const AdpLegendView = () => (
  <div className="adp-legend">
    <span>
      <i className="w" />
      בהמתנה
    </span>
    <span>
      <i className="b" />
      בעבודה
    </span>
    <span>
      <i className="g" />
      הסתיימו
    </span>
  </div>
);

export const value_205 = [
  ['מאיה רוזן · 1', [['פלאפון · מודעת עיתון · הלקוח ביטל', 'רעות ברק', '05.11']]],
  ['דנה לוין · 1', [['yes · סרטון השקה · הלקוח ביטל', 'ענבל רוזנטל', '04.11']]],
];

export const value_206 = [
  ['מקבלת בריף עד אישור', '58 דק׳', '49 דק׳', '55 דק׳', '47 דק׳', '54 דק׳', '-6'],
  ['מאישור עד סגירת הטראפיק', '44 דק׳', '36 דק׳', '41 דק׳', '33 דק׳', '40 דק׳', '-3'],
  ['משליחה עד תחילת עבודה', '!2.5 שע׳', '1.5 שע׳', '2 שע׳', '1.5 שע׳', '2 שע׳', '+10'],
  ['זמן עבודה ממוצע על בריף', '!2 ימים', '1 יום', '1.5 ימים', '1 יום', '1.5 ימים', '-4'],
  ['מסיום הצוות עד אישור', '6 שע׳', '4 שע׳', '5 שע׳', '4 שע׳', '5 שע׳', '+15'],
  ["מענה להודעות בצ'אט", '22 דק׳', '15 דק׳', '24 דק׳', '18 דק׳', '20 דק׳', '-9'],
];

export const value_207 = [
  [
    'בחופשה · 2',
    '#8ea5f3',
    'v',
    [
      ['נוי פרידמן · יוצרת תוכן · סושיאל', 'עד 05.11'],
      ['מיכל הדר · ביצוע · סטודיו', 'עד 03.11'],
    ],
  ],
  [
    'במחלה · 2',
    '#f3c4cf',
    's',
    [
      ['תמר הדר · ביצוע · סטודיו', 'היום'],
      ['נועה לוי · תקציבאית · צוות לקוחות', 'עד 03.11'],
    ],
  ],
  [
    'לא זמינים · 2',
    '#7d7d7d',
    'n',
    [
      ['ליה רז · ארט · קריאייטיב', 'יום צילום · היום'],
      [ai_3('רועי ארבל · יוצר AI · סטודיו AI'), 'השתלמות · היום'],
    ],
  ],
];

export function AdpTrackView({ v, unit }) {
  let [n, r, i] = v;
  return (
    <div className="adp-track" role="img" aria-label={`${i} בהמתנה, ${r} בעבודה, ${n} הסתיימו`}>
      <div className="adp-fill">
        {i > 0 && (
          <span
            className="w"
            style={{
              width: i * unit,
            }}
          >
            {i}
          </span>
        )}
        {r > 0 && (
          <span
            className="b"
            style={{
              width: r * unit,
            }}
          >
            {r}
          </span>
        )}
        {n > 0 && (
          <span
            className="g"
            style={{
              width: n * unit,
            }}
          >
            {n}
          </span>
        )}
      </div>
    </div>
  );
}

export const AdpStatView = ({ n: e }) => (
  <span className={'adp-stat' + (e >= 7 ? ' hi' : '')}>
    <span className="dg">{e}</span>
    {' בריפים'}
  </span>
);

export const AdpPillWrapView = ({ dept, onDept }) => {
  let [n, r] = useState(false);
  return (
    <span className="adp-pill-wrap">
      <button type="button" className="adp-pill is-btn" aria-expanded={n} onClick={() => r((e) => !e)}>
        {'מחלקה: '}
        <b>{ai_3(dept)}</b>
      </button>
      {n && (
        <span className="adp-menu" role="menu">
          {value_203.map((n) => (
            <button
              key={n}
              type="button"
              role="menuitem"
              className={n === dept ? 'on' : ''}
              onClick={() => {
                (onDept(n), r(false));
              }}
            >
              {ai_3(n)}
            </button>
          ))}
        </span>
      )}
    </span>
  );
};

export function AdpGroupView({ which, onClose, personId, dept = 'קריאייטיב', rawDept, snap }) {
  let [o, s] = useState(dept);
  useEffect(() => {
    let e = (e) => {
      e.key === 'Escape' && !document.querySelector('.stats-brief-layer') && onClose();
    };
    return (window.addEventListener('keydown', e), () => window.removeEventListener('keydown', e));
  }, [onClose]);
  let c = (e) => {
      let t = e.split(' · ')[0].replace(/‏/g, '');
      return <UserAvatar id={personId(t) || t} name={t} />;
    },
    l = '',
    u = '',
    d = null,
    p = null,
    m = '',
    h = '';
  if (which === 1) {
    let e = snap.load[o].v.reduce((e, t) => e + t, 0);
    ((l = 'בריפים פעילים · פירוט'),
      (u = helper_397(`${ai_3(o)} · ${e} בריפים פעילים`)),
      (d = <AdpPillWrapView dept={o} onDept={s} />));
    let t = snap.byDay[o];
    (t.length || (h = `אין בריפים פעילים ב${o}`),
      (m = 'p1' + (t.reduce((e, [, t]) => e + t.length, 0) > 10 ? ' scroll' : '')),
      (p = t.map(([e, t]) => (
        <div key={e} className="adp-group">
          <h4>
            <span>{helper_397(e)}</span>
          </h4>
          {t.map(({ tone: e, name, when, id: r }, i) => (
            <div key={r} className={'adp-brief t-' + e}>
              <span className="adp-num">{i + 1}.</span>
              <StatsBriefLinkView id={r} label={name} className="adp-name">
                {ai_3(name)}
              </StatsBriefLinkView>
              <span className="adp-icons">{__jsx(e === 'q' ? Glyph_88 : CircleGlyph_12, {})}</span>
              <span className="adp-when">{e === 'q' ? when : helper_397(when)}</span>
            </div>
          ))}
        </div>
      ))));
  } else if (which === 2)
    ((l = 'ממתינים לפעולה · פירוט'),
      (u = helper_397(
        `ממתינים לשיבוץ · ${snap.wait.assign} בריפים · זמן המתנה ממוצע ${helper_396(snap.wait.assignAvg)}`,
      )),
      (d = <AdpPillView k="סוג" v="לשיבוץ" />),
      (m = 'p2'),
      snap.waiting.length || (h = 'אין בריפים שממתינים לשיבוץ'),
      (p = snap.waiting.map(([e, t]) => (
        <div key={e} className="adp-group">
          <h4>
            <span>{helper_397(e)}</span>
          </h4>
          {t.map(({ id: e, name, due: n, what, time, late }, o) => (
            <div key={e} className="adp-brief t-w tall">
              <span className="adp-num">{o + 1}.</span>
              <StatsBriefLinkView id={e} label={name} className="adp-name">
                {name}
              </StatsBriefLinkView>
              <span className="adp-due">
                {'· '}
                {helper_397(n)}
              </span>
              <span className="adp-wait">
                <span>{what}</span>
                <span dir="ltr" className={late ? 'late' : ''}>
                  {helper_397(time)}
                  {' שעות'}
                </span>
              </span>
            </div>
          ))}
        </div>
      ))));
  else if (which === 3) {
    let e = snap.load[o],
      t = snap.people[o].map((e) => [e.l, e.v[0], e.v[1], e.v[2]]),
      n = Math.min(31, Math.floor(300 / Math.max(1, ...t.map(([, e, t, n]) => e + t + n))));
    ((l = 'בריפים פעילים · לפי אנשים'),
      (u = helper_397(
        `${ai_3(o)} · ${e.people} אנשים · ${e.v.reduce((e, t) => e + t, 0)} בריפים · ממוצע ${e.per} לאדם`,
      )),
      (d = <AdpPillWrapView dept={o} onDept={s} />),
      (m = 'p3'),
      t.length || (h = `אין בריפים פתוחים לאנשי ${o}`),
      (p = (
        <>
          <div className="adp-legend-row">
            <AdpLegendView />
          </div>
          {t.map(([e, t, r, i]) => (
            <div key={e} className="adp-row">
              <span className="adp-logo">{c(e)}</span>
              <span className="adp-who">{e}</span>
              <AdpTrackView v={[t, r, i]} unit={n} />
              <AdpStatView n={t + r + i} />
            </div>
          ))}
        </>
      )));
  } else if (which === 4) {
    let e = snap.clients.all,
      t = e.reduce((e, t) => e + t.v[0] + t.v[1] + t.v[2], 0),
      n = Math.min(20, Math.floor(300 / Math.max(1, ...e.map((e) => e.v[0] + e.v[1] + e.v[2]))));
    ((l = 'בריפים פעילים · לפי לקוחות'),
      (u = helper_397(
        `כל המחלקות · ${e.length} לקוחות · ${t} בריפים · ממוצע ${e.length ? (t / e.length).toFixed(1) : 0} ללקוח`,
      )),
      (d = <AdpLegendView />),
      (m = 'p4' + (e.length > 10 ? ' scroll' : '')),
      e.length || (h = 'אין בריפים פתוחים ללקוחות'),
      (p = e.map(({ l: e, v: [t, r, i] }) => (
        <div key={e} className="adp-row">
          <span className="adp-logo">
            <AstMarkView name={e} />
          </span>
          <span className="adp-who c">{e}</span>
          <AdpTrackView v={[t, r, i]} unit={n} />
          <AdpStatView n={t + r + i} />
        </div>
      ))));
  } else if (which === 5) {
    ((l = 'זמני תגובה · לפי מחלקה'), (u = 'ממוצעים של היום'), (m = 'p5'));
    let e = (e) => <span className={e.startsWith('!') ? 'late' : ''}>{helper_397(e.replace('!', ''))}</span>;
    p = (
      <>
        <div className="adp-trow head">
          <span className="st">שלב</span>
          <span>קריאייטיב</span>
          <span>סושיאל</span>
          <span>סטודיו</span>
          <span>{ai_3('סטודיו AI')}</span>
          <span>ממוצע</span>
          <span className="tr">מול שבוע שעבר</span>
        </div>
        {value_206.map(([t, n, r, i, a, o, s]) => (
          <div key={t} className="adp-trow">
            <span className="st">{t}</span>
            {e(n)}
            {e(r)}
            {e(i)}
            {e(a)}
            <span className="avg">{helper_397(o)}</span>
            <span className={'tr ' + (s[0] === '+' ? 'up' : 'down')} dir="ltr">
              <svg width="9" height="8" viewBox="0 0 9 8" aria-hidden="true">
                <path d={s[0] === '+' ? 'M4.5 0 9 8H0z' : 'M0 0h9L4.5 8z'} fill="currentColor" />
              </svg>{' '}
              {helper_397(s.slice(1))}%
            </span>
          </div>
        ))}
      </>
    );
  } else if (which === 7 || which === 8) {
    let t = which === 7,
      n = t
        ? snap.frozen
        : value_205.map(([e, t]) => [
            e,
            t.map(([e, t, n]) => ({
              name: e,
              who: t,
              when: n,
            })),
          ]),
      r = n.reduce((e, [, t]) => e + t.length, 0);
    ((l = t ? 'בריפים מוקפאים · פירוט' : 'בריפים שנעצרו · פירוט'),
      (u = helper_397(
        t
          ? r
            ? `${r} בריפים · ממוין לפי ימים בהקפאה · הכי ותיק: ${helper_399(snap.wait.frozenOldest)}`
            : '0 בריפים'
          : `${r} בריפים · ממוין לפי תאריך העצירה · הסיבה הנפוצה: הלקוח ביטל`,
      )),
      (d = <AdpPillView k="טראפיק" v="כולם" />),
      (m = 'p7'),
      r || (h = t ? 'אין בריפים מוקפאים' : 'אין בריפים שנעצרו'));
    let i = 0;
    p = n.map(([e, n]) => (
      <div key={e} className="adp-group">
        <h4>
          <span>{helper_397(e)}</span>
        </h4>
        {n.map(({ id: e, name, who, when }) => (
          <div key={name} className="adp-brief t-w tall">
            <span className="adp-num">{++i}.</span>
            <StatsBriefLinkView id={e} label={name} className="adp-name">
              {name}
            </StatsBriefLinkView>
            <span className="adp-wait">
              <span>
                {t ? 'הקפיאה' : 'עצרה'}
                {': '}
                {who}
              </span>
              <span>{helper_397(when)}</span>
            </span>
          </div>
        ))}
      </div>
    ));
  } else if (which === 10) {
    let e = snap.quick,
      t = e.filter((e) => !e.open).length,
      n = new Set(e.map((e) => e.client)).size;
    ((l = 'קופות מהירות · פירוט'),
      (u = helper_397(`${e.length} קופות מהירות היום · ${t} נסגרו · ${n} לקוחות · הפתוחות קודם`)),
      (m = 'p5 p10' + (e.length > 9 ? ' scroll' : '')),
      e.length || (h = 'אין קופות מהירות פתוחות, ולא נסגרו קופות היום'),
      (p = (
        <>
          <div className="adp-trow head">
            <span className="n">מס׳ בריף</span>
            <span className="c">לקוח</span>
            <span className="t">נושא</span>
            <span className="a">תקציבאי</span>
            <span className="a">עבדו על זה</span>
            <span className="d">סגירת הבריף</span>
          </div>
          {e.map((e) => (
            <div key={e.id + e.closed} className="adp-trow">
              <span className="n">{helper_397(e.num)}</span>
              <span className="c">{e.client}</span>
              <StatsBriefLinkView id={e.id} label={e.topic} className="t">
                {e.topic}
              </StatsBriefLinkView>
              <span className="a">{e.account}</span>
              <span className="a">{e.worker}</span>
              <span className="d" dir={e.open ? void 0 : 'ltr'}>
                {e.open ? e.closed : helper_397(e.closed)}
              </span>
            </div>
          ))}
        </>
      )));
  } else if (which === 11) {
    let e = snap.closed.rows,
      t = e.reduce(
        (e, t) => ({
          active: e.active + t.active,
          closed: e.closed + t.closed,
          summary: e.summary + t.summary,
          approval: e.approval + t.approval,
          closing: e.closing + t.closing,
        }),
        {
          active: 0,
          closed: 0,
          summary: 0,
          approval: 0,
          closing: 0,
        },
      );
    ((l = 'בריפים שנסגרו היום · לפי מחלקה'),
      (u = helper_397(`${t.closed} נסגרו מתוך ${t.active} בריפים שהיו פעילים היום`)),
      (m = 'p5 p11'));
    let n = (e, t, n, r) => (
      <div key={e} className={'adp-trow' + (r ? ' total' : '')}>
        <span className="st">{ai_3(t)}</span>
        {[n.active, n.closed, n.summary, n.approval, n.closing].map((e, t) => (
          <span key={t}>{helper_397(String(e))}</span>
        ))}
      </div>
    );
    p = (
      <>
        <div className="adp-trow head">
          <span className="st">מחלקה</span>
          <span>פעילים היום</span>
          <span>נסגרו היום</span>
          <span>מחכים לסיכום</span>
          <span>מחכים לאישור</span>
          <span>מחכים לסגירה</span>
        </div>
        {e.map((e) => n(e.dept, e.dept, e))}
        {n('total', 'סה״כ', t, true)}
      </>
    );
  } else if (which === 9) {
    let e = snap.deadlines.filter((e) => !rawDept || e.dept === rawDept),
      t = [
        ['באיחור', e.filter((e) => e.late)],
        ['היום', e.filter((e) => !e.late && (e.when.startsWith('היום') || e.tone === 'q'))],
        ['מחר', e.filter((e) => e.when.startsWith('מחר'))],
        ['בהמשך', e.filter((e) => !e.late && e.tone !== 'q' && !/^(היום|מחר)/.test(e.when))],
      ];
    ((l = 'הבריפים עם מועד ההגשה הקרוב · פירוט'),
      (u = helper_397(
        `${rawDept ? ai_3(rawDept) : 'כל המחלקות'} · ${e.length} בריפים · ממוין לפי מועד ההגשה`,
      )),
      (m = 'p1' + (e.length > 10 ? ' scroll' : '')),
      e.length || (h = 'אין בריפים פעילים עם מועד הגשה'));
    let n = 0;
    p = t
      .filter(([, e]) => e.length)
      .map(([e, t]) => (
        <div key={e} className="adp-group">
          <h4>
            <span>
              {e}
              {' · '}
              {t.length}
            </span>
          </h4>
          {t.map(({ id: e, name, dept: r, when, late, tone: o }) => (
            <div key={e} className={'adp-brief t-' + o}>
              <span className="adp-num">{++n}.</span>
              <StatsBriefLinkView id={e} label={name} className="adp-name">
                {ai_3(name + ' · ' + r)}
              </StatsBriefLinkView>
              <span className="adp-icons">{__jsx(o === 'q' ? Glyph_88 : CircleGlyph_12, {})}</span>
              <span className={'adp-when' + (late ? ' late' : '')}>
                {o === 'q' ? when : helper_397(when)}
              </span>
            </div>
          ))}
        </div>
      ));
  } else
    ((l = 'מצבת כוח אדם · היעדרויות'),
      (u = helper_397('42 אנשים בצוות · 36 פעילים · 6 לא זמינים היום')),
      (m = 'p6'),
      (p = value_207.map(([e, t, n, r]) => (
        <div key={e} className="adp-group g6">
          <h4>
            <Person c={t} />
            <span>{helper_397(e)}</span>
          </h4>
          {r.map(([e, t]) => (
            <div key={e} className={'adp-person k-' + n}>
              <span className="adp-logo lg">{c(e)}</span>
              <span className="adp-who">{e}</span>
              <span className="adp-when">{helper_397(t)}</span>
            </div>
          ))}
        </div>
      ))));
  return (
    <div
      className="adp-backdrop"
      onMouseDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div className={'adp ' + m} role="dialog" aria-modal="true" aria-label={l} dir="rtl">
        <header className="adp-head">
          <div className="adp-title">
            <h2>{l}</h2>
            <p>{u}</p>
          </div>
          <span className="adp-spacer" />
          {d && <div className="adp-actions">{d}</div>}
          <button type="button" className="adp-x" aria-label="סגירה" onClick={onClose}>
            <Glyph_87 />
          </button>
        </header>
        <div className="adp-body">{h ? <AstEmptyView text={h} /> : p}</div>
      </div>
    </div>
  );
}

export function Ast2BrowView({ name, v, max }) {
  let [r, i, a] = v,
    o = r + i + a;
  return (
    <div className="ast2-brow">
      <span className="ast2-bname">
        <span>{ai_3(name)}</span>
      </span>
      <Bar v={v} total={o} max={max} />
      <span className="ast2-bnum">{o}</span>
    </div>
  );
}

export const helper_398 = (e) => String(e).padStart(2, '0');

export const helper_399 = (e) => (e === 0 ? 'היום' : e === 1 ? 'יום אחד' : `${e} ימים`);

export const helper_400 = (e, t) => (e ? 'זמן ממוצע: ' + helper_396(t) : 'אין כרגע');

export function AstHeadView({ personId, snap, pop, setPop }) {
  let i = new Date(),
    { top, wait } = snap,
    s = [
      {
        n: helper_398(top.active),
        l: 'בריפים פעילים',
        pop: 1,
      },
      {
        n: helper_398(top.working),
        l: 'בריפים בעבודה',
      },
      {
        n: helper_398(top.waiting),
        l: 'בריפים בהמתנה',
      },
      {
        n: helper_398(snap.closed.today),
        l: 'בריפים שנסגרו',
        s: `מתוך ${snap.closed.activeToday} שהיו פעילים היום`,
        pop: 11,
      },
      TOP[4],
      {
        n: helper_398(top.late),
        l: 'בריפים באיחור',
        s: top.late ? `מתוכם ${helper_398(top.lateYesterday)} מאתמול` : 'אין איחורים',
      },
    ],
    c = [
      {
        n: helper_398(wait.all),
        l: 'ממתינים לפעולה',
        pop: 2,
      },
      {
        n: helper_398(wait.assign),
        l: 'ממתינים לשיבוץ',
        s: helper_400(wait.assign, wait.assignAvg),
      },
      {
        n: helper_398(wait.summary),
        l: 'ממתינים לסיכום',
        s: helper_400(wait.summary, wait.summaryAvg),
      },
      {
        n: helper_398(wait.approval),
        l: 'ממתינים לאישור',
        s: helper_400(wait.approval, wait.approvalAvg),
      },
      {
        n: helper_398(wait.closing),
        l: 'ממתינים לסגירה',
        s: helper_400(wait.closing, wait.closingAvg),
      },
      {
        n: helper_398(wait.frozen),
        l: 'בריפים מוקפאים',
        s: wait.frozen ? 'הכי ותיק: ' + helper_399(wait.frozenOldest) : 'אין כרגע',
        pop: 7,
      },
    ],
    l = snap.load,
    u = snap.todayBy,
    d = `יום ${['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][i.getDay()]}, ${String(i.getDate()).padStart(2, '0')}.${String(i.getMonth() + 1).padStart(2, '0')}.${i.getFullYear()} · נכון ל-${String(i.getHours()).padStart(2, '0')}:${String(i.getMinutes()).padStart(2, '0')}`,
    p = (e, t) =>
      setPop({
        n: e,
        dept: t,
      }),
    [m, h] = useState('all'),
    [g, _] = useState(false),
    v = snap.clients[m].slice(0, 5),
    y = snap.people[m].slice(0, 5),
    b = snap.deadlines.filter((e) => m === 'all' || e.dept === m).slice(0, 5),
    x = (e) => e.reduce((e, t) => e + t.v[0] + t.v[1] + t.v[2], 0),
    S = m === 'all' ? top.active : l[m].v.reduce((e, t) => e + t, 0),
    C = m === 'all' ? snap.available : l[m].people,
    w = (e) => Math.max(1, ...e.map((e) => e.v[0] + e.v[1] + e.v[2]));
  return (
    <>
      {pop.n > 0 && (
        <AdpGroupView
          which={pop.n}
          dept={pop.dept}
          rawDept={pop.dept}
          onClose={() => p(0)}
          personId={personId}
          snap={snap}
        />
      )}
      <header className="ast-head ast-head-fixed">
        <h2>תמונת מצב · היום</h2>
        <p>{d}</p>
      </header>
      <div className="ast-main-scroll">
        <div className="my-numbers ast-snap-tiles">
          {[s, c].map((e, t) => (
            <div key={t} className="mn-tiles">
              {e.map((e, n) => (
                <div
                  key={e.l}
                  className={
                    'mn-tile' +
                    (n === 0 ? ' is-dark' : '') +
                    (t === 0 && n === 5 && top.late ? ' is-alert' : '')
                  }
                >
                  <div className="mn-tile-top">
                    <b className="mn-tile-value mn-trim">{e.n}</b>
                    {e.pop ? <AdpDocView onClick={() => p(e.pop)} /> : null}
                  </div>
                  <span className="mn-tile-label mn-trim">{e.l}</span>
                  {e.s && <small className="mn-tile-sub mn-trim">{e.s}</small>}
                </div>
              ))}
            </div>
          ))}
        </div>
        <AstPanelView
          onDoc={() => p(5)}
          title="שרשרת הבריף"
          sub="זמני תגובה לכל שלב היום · אדום = מעל היעד"
          className="ast2-wide"
        >
          <div className="ast2-chain">
            {value_202.map(([e, t, n, r, i, a], o) => (
              <div key={e} className="ast2-link">
                <p>
                  <b>{e}</b>
                  {' · '}
                  {t}
                </p>
                <div className="ast2-num">
                  <strong>{n}</strong>
                  <small>{r}</small>
                </div>
                <em className={a ? 'over' : ''}>{i}</em>
                {o < value_202.length - 1 && (
                  <span className="ast2-chev" aria-hidden>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M10 3.5 5.5 8l4.5 4.5"
                        stroke="#999"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>
        </AstPanelView>
        <div className="ast2-depts">
          {value_203.map((e) => {
            let t = l[e],
              n = t.v.reduce((e, t) => e + t, 0);
            return (
              <AstPanelView
                key={e}
                onDoc={() => p(1, e)}
                title={'עומס בריפים · ' + e}
                sub={`${t.people} אנשים · ${t.per} בריפים לאדם`}
              >
                <div className="ast2-load">
                  {[
                    ['בהמתנה', 'w', t.v[0]],
                    ['בעבודה', 'b', t.v[1]],
                    ['הסתיימו', 'g', t.v[2]],
                  ].map(([e, t, r]) => (
                    <div key={e}>
                      <span className="ast2-ll">{e}</span>
                      <span className="ast2-track">
                        <i
                          className={t}
                          style={{
                            width: `${(r / n) * 100}%`,
                          }}
                        />
                      </span>
                      <span className="ast2-lv">{r}</span>
                    </div>
                  ))}
                </div>
              </AstPanelView>
            );
          })}
        </div>
        <div className="ast2-sec">
          <div className="ast2-sec-title">
            <h3>
              {'פירוט · '}
              {m === 'all' ? 'כל המחלקות' : ai_3(m)}
            </h3>
            <p>
              {m === 'all' ? '4 מחלקות · ' : ''}
              {C}
              {' אנשים זמינים · '}
              {S}
              {' בריפים פעילים'}
            </p>
          </div>
          <div className="ast2-filters">
            <Legend />
            <span className="adp-pill-wrap">
              <button type="button" className="ast2-pill" aria-expanded={g} onClick={() => _((e) => !e)}>
                {'מחלקה: '}
                {m === 'all' ? 'כל המחלקות' : ai_3(m)}
              </button>
              {g && (
                <span className="adp-menu" role="menu">
                  {['all', ...value_203].map((e) => (
                    <button
                      key={e}
                      type="button"
                      role="menuitem"
                      className={e === m ? 'on' : ''}
                      onClick={() => {
                        (h(e), _(false));
                      }}
                    >
                      {e === 'all' ? 'כל המחלקות' : ai_3(e)}
                    </button>
                  ))}
                </span>
              )}
            </span>
          </div>
        </div>
        <div className="ast2-trio">
          <AstPanelView
            onDoc={() => p(9, m === 'all' ? void 0 : m)}
            title={b.length ? `${b.length} הבריפים עם מועד ההגשה הקרוב` : 'הבריפים עם מועד ההגשה הקרוב'}
            sub={`${u[m][0]} בריפים היום · ${u[m][1]} בריפים באיחור`}
          >
            {b.length ? null : <AstEmptyView text="אין בריפים פעילים עם מועד הגשה" />}
            <div className="ast2-dl">
              {b.map(({ id: e, name, dept, when, late, tone: a }) => (
                <div key={e} className={'ast2-dlrow t-' + a}>
                  <StatsBriefLinkView id={e} label={name} className="ast2-dlname">
                    {ai_3(`${name} · ${dept}`)}
                  </StatsBriefLinkView>
                  <span className={'ast2-dlwhen' + (late ? ' late' : '')}>{when}</span>
                </div>
              ))}
            </div>
          </AstPanelView>
          <AstPanelView
            onDoc={() => p(3, m === 'all' ? void 0 : m)}
            title={y.length ? `${y.length} בעלי התפקיד העמוסים` : 'בעלי התפקיד העמוסים'}
            sub={`בריפים פתוחים כרגע · ${x(y)} בריפים · התפלגות לפי סטטוס`}
          >
            {y.length ? null : <AstEmptyView text="אין בריפים פתוחים לבעלי התפקיד" />}
            <div className="ast2-bars">
              {y.map((e) => (
                <Ast2BrowView key={e.l} name={e.l} v={e.v} max={w(y)} />
              ))}
            </div>
          </AstPanelView>
          <AstPanelView
            onDoc={() => p(4)}
            title={v.length ? `${v.length} הלקוחות הכי פעילים` : 'הלקוחות הכי פעילים'}
            sub={`בריפים פתוחים כרגע · ${x(v)} מתוך ${S} · לפי סטטוס`}
          >
            {v.length ? null : <AstEmptyView text="אין בריפים פתוחים ללקוחות" />}
            <div className="ast2-bars">
              {v.map((e) => (
                <Ast2BrowView key={e.l} name={e.l} v={e.v} max={w(v)} />
              ))}
            </div>
          </AstPanelView>
        </div>
        <AstPanelView
          onDoc={() => p(6)}
          title="מצבת כוח אדם"
          sub="42 אנשים בצוות · 36 פעילים היום"
          className="ast2-wide"
        >
          <div className="ast2-staff">
            {value_204.map(([e, t, n, r]) => (
              <div key={e} className="ast2-link">
                <p>
                  <b>{e}</b>
                  {t && (
                    <>
                      {' · '}
                      {t}
                    </>
                  )}
                </p>
                <div className="ast2-num sm">
                  <strong>{n}</strong>
                  <small>אנשים</small>
                </div>
                <em>{ai_3(r)}</em>
              </div>
            ))}
          </div>
        </AstPanelView>
      </div>
    </>
  );
}

export function FdSideFoldersView({ org, data, appearance, nav, anim, me, people, onNavigate, fallback }) {
  let [l, u] = useState('תמונת מצב'),
    [d, p] = useState(true),
    m = (e) => people.find((t) => t.name === e)?.id,
    h = useMemo(() => (data ? activeFn_10(data) : null), [data]),
    [g, _] = useState({
      n: 0,
    });
  return (
    <BrieflyProviderView
      org={org}
      appearance={appearance}
      current="statistics"
      nav={nav}
      anim={anim}
      onNavigate={onNavigate}
      sub={
        <div className="fd-side-folders fd-side-stats adm2-stats-pills">
          {STATS_PAGES.map((e) => (
            <button
              key={e}
              type="button"
              className={'fd-folder-pill mn-page-pill' + (e === l ? ' is-active' : '')}
              aria-current={e === l ? 'page' : void 0}
              onClick={() => u(e)}
            >
              <span className="fd-folder-label">{e}</span>
            </button>
          ))}
        </div>
      }
      className="is-ast-view"
    >
      <StatsBriefLayerView data={data}>
        <div className={'ast-app ast-embedded' + (l === 'תמונת מצב' ? '' : ' asp-on')} dir="rtl" lang="he">
          {l === 'תמונת מצב' ? (
            <main className="ast-main">
              {h ? <AstHeadView personId={m} snap={h} pop={g} setPop={_} /> : null}
            </main>
          ) : l === 'הצעות מחיר ותחשיבים' ? (
            <main
              className="ast-main asp-main my-numbers"
              style={{
                gridColumn: '1 / -1',
              }}
            >
              <header className="mn-head asp-head">
                <div className="mn-title">
                  <h1 className="mn-trim">הצעות מחיר ותחשיבים</h1>
                  <p className="mn-trim">הנתונים יופיעו כשתהליך הצעות המחיר ייכנס לדמו</p>
                </div>
              </header>
              <div className="mn-divider" aria-hidden="true" />
            </main>
          ) : (
            <AstMainView page={l} />
          )}
          {l === 'תמונת מצב' && (
            <aside className={'ast-rail' + (d ? '' : ' closed')}>
              <header>
                <div>
                  <h3>מה הנתונים מספרים?</h3>
                  <p>{'תובנות והתראות מהנתונים · '}היום</p>
                </div>
                <button type="button" aria-label={d ? 'צמצום' : 'הרחבה'} onClick={() => p((e) => !e)}>
                  <Ico>
                    <rect x="4" y="4" width="16" height="16" rx="1.5" />
                    <path d="M8.5 16v-4M12 16V8M15.5 16v-6" />
                  </Ico>
                </button>
              </header>
              <div className="ast-rail-list">
                {h && !h.insights.length && (
                  <AstEmptyView text="אין כרגע תובנות או התראות מהנתונים של היום" />
                )}
                {(h?.insights || []).map((e) => (
                  <article key={e.title} className={'ast-ins k-' + e.kind}>
                    <small className="ast-kind">
                      <MnInsightIconGlyph
                        className="ast-kind-icon"
                        kind={e.kind === 'good' ? 'positive' : e.kind}
                      />
                      {KIND[e.kind]}
                    </small>
                    <strong>{ai_3(e.title)}</strong>
                    <p>{ai_3(e.text)}</p>
                    <footer>
                      <span>{e.src}</span>
                      {e.link &&
                        (e.brief ? (
                          <StatsBriefLinkView id={e.brief} label={e.title} className="ast-ins-link">
                            {e.link}
                          </StatsBriefLinkView>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              e.pop &&
                              _({
                                n: e.pop,
                                dept: e.dept,
                              })
                            }
                          >
                            {e.link}
                          </button>
                        ))}
                    </footer>
                  </article>
                ))}
              </div>
            </aside>
          )}
        </div>
      </StatsBriefLayerView>
    </BrieflyProviderView>
  );
}

export const Adm2TlogoView = ({ name, size = 28 }) => {
  let n = CLIENT_LOGOS[name];
  return (
    <span
      className="adm2-tlogo"
      style={{
        width: size,
        height: size,
      }}
      aria-hidden="true"
    >
      {n ? <img src={'./client-logos/' + n} alt="" /> : <span>{name.slice(0, 2)}</span>}
    </span>
  );
};

export const Glyph_89 = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M2 2l6 6M8 2 2 8" stroke="#666" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const accountManagerFn_2 = (e) =>
  e.role === 'accountManager'
    ? 'מנהלת לקוחות'
    : /ה$|ית$/.test(e.name.split(' ')[0]) || ['רעות', 'נועה', 'ענבל'].includes(e.name.split(' ')[0])
      ? 'תקציבאית'
      : 'תקציבאי';

export function Adm2View_5({ data, onEdit, onAdd }) {
  let r = data.organization,
    i = r.teams.filter((e) => e.kind === 'account'),
    a = (e) => {
      let t = r.users.find((t) => t.id === e.managerId);
      return [
        ...(t ? [t] : []),
        ...r.users
          .filter((t) => t.active && t.role === 'account' && t.teamId === e.id)
          .sort((e, t) => e.id.localeCompare(t.id)),
      ];
    },
    o = (e) => r.clients.filter((t) => t.active && (t.shared || t.teamId === e.id)),
    s = i.reduce((e, t) => e + a(t).length, 0),
    c = r.clients.filter((e) => e.active && (e.shared || i.some((t) => t.id === e.teamId))).length;
  return (
    <div className="adm2 adm2-teams-page" dir="rtl" lang="he">
      <Panel_2
        title={'צוותים · תקציבאות · ' + i.length}
        sub={`${s} אנשים · ${c} לקוחות · כל לקוח משויך לצוות אחד, והבריפים שלו מגיעים לצוות · ${r.clients
          .filter((e) => e.active && e.shared)
          .map((e) => e.name)
          .join(', ')} משותף לכל הצוותים`}
      >
        <button type="button" className="adm2-add adm2-add-red" onClick={onAdd}>
          + הוספת צוות
        </button>
      </Panel_2>
      <div className="adm2-scroll">
        <div className="adm2-tgrid">
          {i.map((e) => {
            let n = a(e),
              i = o(e),
              s = r.users.find((t) => t.id === e.managerId);
            return (
              <section key={e.id} className="adm2-tcard" aria-label={e.name}>
                <header className="adm2-thead">
                  <div className="adm2-ttitle">
                    <h2>{e.name}</h2>
                    <p>
                      {'מנהלת: '}
                      {s?.name || 'טרם הוגדרה'}
                      {' · '}
                      {n.length}
                      {' אנשים'}
                    </p>
                  </div>
                  <span className="adm2-ticons">
                    <RecoveredView_5 label="הוספת תקציבאית">
                      <button
                        type="button"
                        className="adm2-ticon"
                        aria-label={'הוספת תקציבאית ל' + e.name}
                        onClick={() => onEdit(e)}
                      >
                        <Glyph_2 width={20} height={20} />
                      </button>
                    </RecoveredView_5>
                    <RecoveredView_5 label="עריכת צוות">
                      <button
                        type="button"
                        className="adm2-ticon"
                        aria-label={'עריכת ' + e.name}
                        onClick={() => onEdit(e)}
                      >
                        {value_99.pencil}
                      </button>
                    </RecoveredView_5>
                  </span>
                </header>
                <div className="adm2-tpeople">
                  {n.map((t) => (
                    <div key={t.id} className="adm2-tperson">
                      <span className="adm2-tname">
                        <UserAvatar id={t.id} name={t.name} className="adm2-tavatar" />
                        <strong className={t.id === e.managerId ? 'is-manager' : ''}>{t.name}</strong>
                      </span>
                      <small>{accountManagerFn_2(t)}</small>
                    </div>
                  ))}
                </div>
                <div className="adm2-tclients">
                  <div className="adm2-tclients-head">
                    <strong>
                      {'לקוחות · '}
                      {i.length}
                    </strong>
                    <button type="button" className="adm2-tlink" onClick={() => onEdit(e)}>
                      + שיוך לקוח
                    </button>
                  </div>
                  <div className="adm2-tlogos">
                    {i.slice(0, 9).map((e) => (
                      <RecoveredView_5 key={e.id} label={e.shared ? e.name + ' · משותף לכל הצוותים' : e.name}>
                        <span className="adm2-tlogo-wrap">
                          <Adm2TlogoView name={e.name} />
                        </span>
                      </RecoveredView_5>
                    ))}
                    {i.length > 9 && <span className="adm2-tmore">+{i.length - 9}</span>}
                  </div>
                </div>
              </section>
            );
          })}
          <button type="button" className="adm2-tcard adm2-tadd" onClick={onAdd}>
            + הוספת צוות
          </button>
        </div>
      </div>
    </div>
  );
}

export function NbwBackdropView_9({ data, team, onClose, onSave, onDelete, onTransferClient }) {
  let o = data.organization,
    s = o.teams.some((e) => e.id === team.id),
    [c, l] = useState(team.name),
    [u, d] = useState(team.managerId),
    [p, m] = useState(() =>
      o.users
        .filter((e) => e.active && e.role === 'account' && e.teamId === team.id)
        .sort((e, t) => e.id.localeCompare(t.id))
        .map((e) => e.id),
    ),
    [h, g] = useState([]),
    [_, v] = useState(''),
    [y, b] = useState(''),
    x = [
      ...o.clients.filter((e) => e.active && !e.shared && e.teamId === team.id),
      ...o.clients.filter((e) => h.includes(e.id)),
    ],
    S = o.users.filter((e) => e.active && e.role === 'accountManager'),
    C = o.users.filter((e) => e.active && e.role === 'account' && !p.includes(e.id)),
    w = o.clients.filter((e) => e.active && !e.shared && e.teamId !== team.id && !h.includes(e.id)),
    T = (e) => o.teams.find((t) => t.id === e)?.name || 'ללא צוות',
    E = +!!u + p.length,
    D = !p.length && !x.length,
    O = (e) => o.users.find((t) => t.id === e),
    A = (
      <TooltipProvider delayDuration={200}>
        <div
          className="nbw-backdrop nhv"
          dir="rtl"
          lang="he"
          onPointerDown={(e) => {
            e.target === e.currentTarget && onClose();
          }}
        >
          <div
            className="nbw-card nhv-card tdl-card pm-m"
            role="dialog"
            aria-modal="true"
            aria-label={s ? 'עריכת צוות' : 'הוספת צוות'}
          >
            <WizardToolsV2 onClose={onClose} />
            <header className="nbw-head">
              <div className="nbw-head-text">
                <h2>{s ? 'עריכת צוות · ' + team.name : 'הוספת צוות · תקציבאות'}</h2>
                <p>
                  {'תקציבאות · '}
                  {E}
                  {' אנשים · '}
                  {x.length}
                  {' לקוחות'}
                </p>
              </div>
            </header>
            <div className="tdl-body">
              <div className="tdl-row">
                <label className="tdl-field">
                  <span>שם הצוות</span>
                  <input
                    value={c}
                    placeholder="למשל: צוות לקוחות · יעל"
                    onChange={(e) => l(e.target.value)}
                  />
                </label>
                <div className="tdl-field">
                  <span>מנהל הצוות</span>
                  <button type="button" className="tdl-select" onClick={() => v(_ === 'mgr' ? '' : 'mgr')}>
                    {O(u)?.name || 'בחירת מנהל הצוות'}
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                      <path
                        d="M3 4.5 6 7.5l3-3"
                        fill="none"
                        stroke="#666"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  {_ === 'mgr' && (
                    <div className="tdl-menu">
                      {S.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => {
                            (d(e.id), v(''));
                          }}
                        >
                          <UserAvatar id={e.id} name={e.name} className="tdl-av" />
                          {e.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <section className="tdl-sec">
                <h3>
                  {'תקציבאים · '}
                  {p.length}
                </h3>
                <div className="tdl-chips">
                  {p.map((e) => (
                    <span key={e} className="tdl-chip">
                      <UserAvatar id={e} name={O(e)?.name || ''} className="tdl-av" />
                      {O(e)?.name}
                      <button
                        type="button"
                        aria-label={'הסרת ' + O(e)?.name}
                        onClick={() => m((t) => t.filter((t) => t !== e))}
                      >
                        <Glyph_89 />
                      </button>
                    </span>
                  ))}
                  <span className="tdl-add-wrap">
                    <button
                      type="button"
                      className="tdl-chip tdl-add"
                      onClick={() => v(_ === 'acc' ? '' : 'acc')}
                    >
                      + הוספה לתקציבאות
                    </button>
                    {_ === 'acc' && (
                      <div className="tdl-menu">
                        {C.length ? (
                          C.map((e) => (
                            <button
                              key={e.id}
                              type="button"
                              onClick={() => {
                                (m((t) => [...t, e.id]), v(''));
                              }}
                            >
                              <UserAvatar id={e.id} name={e.name} className="tdl-av" />
                              {e.name}
                              <small>{T(e.teamId)}</small>
                            </button>
                          ))
                        ) : (
                          <p>אין עוד בעלי תפקיד בתקציבאות</p>
                        )}
                      </div>
                    )}
                  </span>
                </div>
              </section>
              <section className="tdl-sec">
                <h3>
                  {'לקוחות · '}
                  {x.length}
                </h3>
                <div className="tdl-chips">
                  {x.map((e) => {
                    let t = h.includes(e.id);
                    return (
                      <span key={e.id} className={'tdl-chip' + (t ? ' is-new' : '')}>
                        <Adm2TlogoView name={e.name} size={24} />
                        {e.name}
                        <RecoveredView_5 label={t ? 'הסרה' : 'העברה לצוות אחר'}>
                          <button
                            type="button"
                            aria-label={(t ? 'הסרת ' : 'העברת ') + e.name}
                            onClick={() => (t ? g((t) => t.filter((t) => t !== e.id)) : onTransferClient(e))}
                          >
                            <Glyph_89 />
                          </button>
                        </RecoveredView_5>
                      </span>
                    );
                  })}
                  <span className="tdl-add-wrap">
                    <button
                      type="button"
                      className="tdl-chip tdl-add"
                      onClick={() => v(_ === 'cli' ? '' : 'cli')}
                    >
                      + שיוך לקוח
                    </button>
                    {_ === 'cli' && (
                      <div className="tdl-menu">
                        {w.length ? (
                          w.map((e) => (
                            <button
                              key={e.id}
                              type="button"
                              onClick={() => {
                                (g((t) => [...t, e.id]), v(''));
                              }}
                            >
                              <Adm2TlogoView name={e.name} size={24} />
                              {e.name}
                              <small>{T(e.teamId)}</small>
                            </button>
                          ))
                        ) : (
                          <p>אין לקוחות בצוותים אחרים</p>
                        )}
                      </div>
                    )}
                  </span>
                </div>
              </section>
              {y && (
                <p className="tdl-error" role="alert">
                  {y}
                </p>
              )}
            </div>
            <div className="nbw-actions tdl-actions">
              <button
                type="button"
                className="nbw-btn nbw-primary"
                onClick={() => {
                  if ((b(''), !c.trim())) return b('יש להזין שם לצוות.');
                  if (!u) return b('יש לבחור מי ינהל את הצוות.');
                  if (!p.length) return b('צריך לצרף לצוות לפחות שיוך אחד לתקציבאות.');
                  let e = onSave({
                    team: {
                      ...team,
                      name: c,
                      managerId: u,
                    },
                    accountIds: p,
                    addClients: h,
                  });
                  typeof e == 'string' && b(e);
                }}
              >
                {s ? 'שמירת השינויים' : 'יצירת הצוות'}
              </button>
              <button type="button" className="nbw-btn nbw-dark" onClick={onClose}>
                ביטול
              </button>
              {s && (
                <span className="tdl-delete-wrap">
                  {D ? (
                    <button
                      type="button"
                      className="tdl-delete"
                      onClick={() => {
                        let e = onDelete(team.id);
                        typeof e == 'string' && b(e);
                      }}
                    >
                      מחיקת צוות
                    </button>
                  ) : (
                    <RecoveredView_5 label="אפשר למחוק רק צוות בלי אנשים ולקוחות">
                      <span className="tdl-delete is-off" aria-disabled="true">
                        מחיקת צוות
                      </span>
                    </RecoveredView_5>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>
      </TooltipProvider>
    );
  return typeof document < 'u' ? createPortal(A, document.body) : A;
}
