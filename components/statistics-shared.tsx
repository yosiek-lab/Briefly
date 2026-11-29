// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { createContext, useState, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileText } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  LabelList,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { downloadExcel, printReport } from '@/lib/statistics-export';
import SingleOpenDetails from '@/components/single-open-details';
import { MenuSelect } from '@/components/menu-select';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const Target = createContext(null);

export const value_90 = 'תובנות והתראות מהנתונים · ';

export function StatisticsWorkspace({
  children,
  className = '',
  insightTitle = 'מה הנתונים מספרים?',
  insightSubtitle = 'תובנות לפי הנושא והסינון שלך',
}) {
  let [target, setTarget] = useState(null);
  return (
    <Target.Provider value={target}>
      <div className={'statistics-workspace ' + className}>
        <section className="statistics-data">{children}</section>
        <aside className="statistics-insight-rail" aria-label="תובנות והמלצות">
          <header className="statistics-insight-heading">
            <div className="statistics-insight-heading-text">
              <h2>{insightTitle}</h2>
              <p>{insightSubtitle}</p>
            </div>
          </header>
          <div className="statistics-insight-scroll" ref={setTarget} />
        </aside>
      </div>
    </Target.Provider>
  );
}

export function InsightRail({ children: children }) {
  let target = useContext(Target);
  return target ? createPortal(children, target) : null;
}

export function ExportButtons({ rows: rows, title: t = 'נתוני Briefly' }) {
  let get = () => (typeof rows == 'function' ? rows() : rows);
  return (
    <div className="statistics-export" aria-label="ייצוא נתונים">
      <button type="button" onClick={() => downloadExcel(get(), t)}>
        <Download size={14} />
        {' Excel'}
      </button>
      <button type="button" title="פתיחת דוח להדפסה או שמירה כ-PDF" onClick={() => printReport(get(), t)}>
        {__jsx(FileText, {
          size: 14,
        })}
        {' PDF'}
      </button>
    </div>
  );
}

export function TableExport({ children, label: t = 'פירוט הנתונים' }) {
  return (
    <SingleOpenDetails className="statistics-table-details">
      <summary>{t}</summary>
      <div className="statistics-table-content">{children}</div>
    </SingleOpenDetails>
  );
}

export const statNumber = (v) =>
  v.toLocaleString('he-IL', {
    maximumFractionDigits: 1,
  });

export const statHours = (v) =>
  v === null ? '—' : v < 1 ? `${Math.round(v * 60)} דק׳` : `${statNumber(v)} שע׳`;

export function MetricPanel({
  title: e,
  note: note,
  children: children,
  wide = false,
  className = '',
  el: a,
}) {
  return (
    <section className={'metric-panel ' + (wide ? 'wide ' : '') + className} data-stat-el={a}>
      <header>
        <h3>{e}</h3>
        {note && <p>{note}</p>}
      </header>
      {children}
    </section>
  );
}

export const sharePct = (e, t) => (t ? (Math.round((e / t) * 1e3) / 10).toLocaleString('he-IL') + '%' : '—');

export const shareLabel = (e, t, unit = 'בריפים') =>
  e.toLocaleString('he-IL') + ' ' + unit + ' · ' + sharePct(e, t);

export function HorizontalChart({
  items: items,
  format: t = statNumber,
  compact = false,
  average: average,
  averageLabel = 'ממוצע',
  averageFormat: averageFormat,
  of: o,
  unit: unit,
}) {
  let max = Math.max(1, ...items.map((e) => e.value || 0), average || 0),
    total = o === 'sum' ? items.reduce((e, t) => e + (t.value || 0), 0) : o;
  return items.length ? (
    <div className={'metric-horizontal' + (compact ? ' stats-brief-bars' : '')}>
      {items.map((e, n) => (
        <div key={e.label + n} className="metric-horizontal-row">
          <div>
            <strong>{e.label}</strong>
            {e.detail && <small>{e.detail}</small>}
          </div>
          <span className="metric-track">
            <i
              style={{
                width: ((e.value || 0) / max) * 100 + '%',
                background: e.color || '#8B7CF6',
              }}
            />
            {average != null && (
              <span
                className="metric-avg-mark"
                style={{
                  insetInlineStart: (average / max) * 100 + '%',
                }}
              />
            )}
          </span>
          <b>
            {e.valueLabel ??
              (e.value === null ? '—' : total === void 0 ? t(e.value) : shareLabel(e.value, total, unit))}
          </b>
        </div>
      ))}
      {average != null && (
        <p className="metric-columns-legend">
          <i />
          {averageLabel}
          {': '}
          {(averageFormat || t)(average)}
        </p>
      )}
    </div>
  ) : (
    <p className="stats-empty">אין מדידות לפי הבחירה הזו.</p>
  );
}

export const activitySeries = [
  {
    key: 'entered',
    name: 'נכנסו לעבודה',
    color: '#8B7CF6',
  },
  {
    key: 'closed',
    name: 'נסגרו',
    color: '#A8DDBE',
  },
  {
    key: 'late',
    name: 'חצו את מועד ההגשה',
    color: '#F7B9F1',
  },
  {
    key: 'frozen',
    name: 'הוקפאו',
    color: '#C9CDD6',
  },
];

export const SHARE_COLOR = '#8B7CF6';

export const COUNT_COLOR = '#F7B9F1';

export const barLabel = (kind) => (props) => {
  let { x: n, y: y, width: width, value: a } = props;
  if (!Number(a)) return null;
  let share = kind === 'share';
  return (
    <text
      x={share ? n : n + width}
      y={y - 4}
      textAnchor={share ? 'start' : 'end'}
      fontSize={10}
      fill={share ? '#5B6FB8' : '#4D4A4A'}
    >
      {share ? a + '%' : a}
    </text>
  );
};

export function DailyActivityChart({ rows: rows }) {
  let [metric, setMetric] = useState(activitySeries[0].key),
    series = activitySeries.find((e) => e.key === metric) || activitySeries[0],
    data = rows.map((e) => {
      let t = Number(e[series.key]) || 0;
      return {
        ...e,
        count: t,
        share: e.open ? Math.round((t / e.open) * 100) : 0,
      };
    });
  return (
    <>
      <div className="daily-metric-head">
        <div className="personal-filter-row daily-metric-pill">
          <label>
            הצג:
            <MenuSelect value={metric} onChange={(e) => setMetric(e.target.value)}>
              {activitySeries.map((e) => (
                <option key={e.key} value={e.key}>
                  {'בריפים ש' + e.name}
                </option>
              ))}
            </MenuSelect>
          </label>
        </div>
      </div>
      <div className="metric-legend daily-metric-legend">
        <span>
          <i
            style={{
              background: COUNT_COLOR,
            }}
          />
          מספר בריפים
        </span>
        <span>
          <i
            style={{
              background: SHARE_COLOR,
            }}
          />
          אחוז מהבריפים שבטיפול באותו יום
        </span>
      </div>
      {rows.length ? (
        <div className="daily-chart-scroll" dir="ltr">
          <div
            style={{
              width: '100%',
              minWidth: Math.max(530, rows.length * 34 + 70),
              height: 235,
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              {__jsxs(BarChart, {
                accessibilityLayer: true,
                data: data,
                barSize: 9,
                barGap: 2,
                margin: {
                  top: 18,
                  right: 4,
                  left: 0,
                  bottom: 6,
                },
                children: [
                  <CartesianGrid vertical={false} stroke="#e8edf1" />,
                  <XAxis
                    reversed
                    dataKey="date"
                    type="category"
                    scale="band"
                    interval={0}
                    tickFormatter={(e) => e.slice(8) + '.' + e.slice(5, 7)}
                    tick={{
                      textAnchor: 'middle',
                    }}
                    tickMargin={10}
                    tickLine={{
                      stroke: '#cbd3dc',
                    }}
                    tickSize={4}
                    axisLine={false}
                    fontSize={11}
                  />,
                  __jsx(YAxis, {
                    yAxisId: 'count',
                    orientation: 'right',
                    allowDecimals: false,
                    width: 28,
                    tickLine: false,
                    axisLine: false,
                    fontSize: 11,
                  }),
                  __jsx(YAxis, {
                    yAxisId: 'share',
                    orientation: 'left',
                    domain: [0, 100],
                    ticks: [0, 25, 50, 75, 100],
                    tickFormatter: (v) => v + '%',
                    width: 38,
                    tickLine: false,
                    axisLine: false,
                    fontSize: 11,
                  }),
                  <Bar
                    yAxisId="count"
                    dataKey="count"
                    name="count"
                    fill={COUNT_COLOR}
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={false}
                  >
                    <LabelList dataKey="count" content={barLabel('count')} />
                  </Bar>,
                  <Bar
                    yAxisId="share"
                    dataKey="share"
                    name="share"
                    fill={SHARE_COLOR}
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={false}
                  >
                    <LabelList dataKey="share" content={barLabel('share')} />
                  </Bar>,
                ],
              })}
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <p className="stats-empty">אין פעילות בתקופה.</p>
      )}
      <p className="stats-note">
        {series.key === 'late'
          ? 'הבריפים שחצו את מועד ההגשה בכל יום. איחור נרשם ביום חציית מועד ההגשה, פעם אחת לסבב.'
          : series.key === 'entered'
            ? 'הבריפים שנכנסו לעבודה בכל יום.'
            : series.key === 'closed'
              ? 'הבריפים שנסגרו בכל יום.'
              : 'הבריפים שהוקפאו בכל יום.'}
        {' האחוז מחושב מתוך כל הבריפים שהיו בטיפול באותו יום. בטווח ארוך ניתן לגלול לרוחב.'}
      </p>
    </>
  );
}

export function RoundsChart({ rounds: rounds, large = false }) {
  let n = ['#CBC4FB', '#F7B9F1', '#8B7CF6', '#C9E8D2'],
    data = [1, 2, 3, 4].map((t, r) => ({
      name: t === 4 ? 'סבב 4 ומעלה' : 'סבב ' + t,
      value: rounds.filter((e) => (t === 4 ? e >= 4 : e === t)).length,
      color: n[r],
    }));
  return rounds.length ? (
    <div className={'metric-donut' + (large ? ' metric-donut-large' : '')}>
      <div>
        <ResponsiveContainer width="100%" height={large ? 280 : 195}>
          {__jsx(PieChart, {
            accessibilityLayer: true,
            children: __jsx(Pie, {
              data: data,
              dataKey: 'value',
              nameKey: 'name',
              innerRadius: large ? '62%' : 60,
              outerRadius: large ? '90%' : 86,
              stroke: 'none',
              strokeWidth: 0,
              isAnimationActive: false,
              children: data.map((e) =>
                __jsx(
                  Cell,
                  {
                    fill: e.color,
                  },
                  e.name,
                ),
              ),
            }),
          })}
        </ResponsiveContainer>
        <span>
          <b>{rounds.length}</b>
          <small>בריפים</small>
        </span>
      </div>
      <div className="metric-donut-legend">
        {data.map((t) => (
          <div key={t.name}>
            <i
              style={{
                background: t.color,
              }}
            />
            <span>{t.name}</span>
            <b className="metric-donut-value">
              {'· '}
              {t.value}
              {' בריפים · '}
              {Math.round((t.value / rounds.length) * 100)}%
            </b>
          </div>
        ))}
      </div>
    </div>
  ) : (
    <p className="stats-empty">אין בריפים בחיתוך הנבחר.</p>
  );
}

export function PersonalHoursChart({ rows: rows }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      {__jsxs(LineChart, {
        data: rows,
        accessibilityLayer: true,
        margin: {
          left: 0,
          right: 15,
          top: 15,
          bottom: 5,
        },
        children: [
          <CartesianGrid vertical={false} stroke="#e8edf1" />,
          <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={24} fontSize={11} />,
          __jsx(YAxis, {
            width: 30,
            tickLine: false,
            axisLine: false,
            fontSize: 11,
          }),
          __jsx(Line, {
            dataKey: 'hours',
            type: 'monotone',
            stroke: '#8B7CF6',
            strokeWidth: 2,
            dot: false,
            isAnimationActive: false,
          }),
        ],
      })}
    </ResponsiveContainer>
  );
}
