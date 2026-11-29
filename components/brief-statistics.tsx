// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { PieChart, Pie, Cell, AreaChart, CartesianGrid, XAxis, YAxis, Area } from 'recharts';
import { useMemo, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  SlidersHorizontal,
  ArrowLeft,
  Building2,
  GitBranch,
  Clock3,
  Users,
  Search,
  Info,
  XIcon,
} from 'lucide-react';
import {
  dayKey,
  aggregateTrend,
  demoAnalytics,
  initializeAnalytics,
  buildAnalytics,
  analyzeResponses,
  RESPONSE_KINDS,
  PHASES,
  ACCOUNT_RESPONSE_NOTE,
  profileAnalytics,
  distribution,
} from '@/lib/analytics';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import {
  shareLabel,
  TableExport,
  StatisticsWorkspace,
  ExportButtons,
  DailyActivityChart,
  InsightRail,
} from '@/components/statistics-shared';
import { ChartContainer } from '@/components/ui/chart';
import { copyValue_3 } from '@/components/pill-select';
import {
  briefTraffic,
  briefAccount,
  displayBriefNumber,
  DEPTS,
  isFemaleName,
  value_16,
  ORG_ROLES,
} from '@/lib/briefly';
import { collectOfficeProcess } from '@/lib/personal-process';
import { dailyActivity } from '@/lib/statistics-metrics';
import { MenuSelect } from '@/components/menu-select';
import { DateField } from '@/components/date-field';
import { BomCountView } from '@/lib/brief-focus';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import SingleOpenDetails from '@/components/single-open-details';
import { Input } from '@/components/ui/input';
import { WorkflowProcess } from '@/components/workflow-process';
import { ResponseOutliers, LifecyclePanels } from '@/components/statistics-lifecycle';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { interpretStatsQuery } from '@/lib/statistics-query';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { UserAvatar } from '@/components/user-avatar';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const num = (e, t = 1) =>
  e.toLocaleString('he-IL', {
    maximumFractionDigits: t,
  });

export const pct = (e) => (e === null ? '—' : Math.round(e * 100) + '%');

export const hours = (e) => (e > 0 && e < 0.1 ? '<0.1' : num(e));

export const elapsed = (e) =>
  e < 1 ? (e > 0 && e * 60 < 1 ? 'פחות מדקה' : Math.round(e * 60) + ' דקות') : num(e) + ' שעות';

export const date = (v) =>
  new Date(v).toLocaleDateString('he-IL', {
    day: 'numeric',
    month: 'numeric',
  });

export const shiftDay = (e, now = new Date()) => {
  let n = new Date(now);
  return (n.setDate(n.getDate() + e), dayKey(n));
};

export const headings = [
  ['overview', 'תמונת מצב'],
  ['individual', 'פרטני'],
  ['clients', 'לקוחות וסבבים'],
  ['people', 'אנשים ותפוקה'],
  ['process', 'תהליך ועיכובים'],
  ['response', 'זמני תגובה'],
  ['briefs', 'משאבים לבריף'],
  ['trends', 'מגמות'],
];

export const colors_2 = [
  '#8B7CF6',
  '#A8DDBE',
  '#aac5f8',
  '#2e2e2e',
  '#ffd477',
  '#8B7CF6',
  '#f39cb7',
  '#86caca',
];

export const title = (e) => e.brief.client + ' · ' + e.brief.title;

export function Panel({ title: e, note: note, children: children, wide = false, className = '' }) {
  return (
    <section className={'stats-panel ' + (wide ? 'stats-wide ' : '') + className}>
      <header>
        <h3>{e}</h3>
        {note && <p>{note}</p>}
      </header>
      {children}
    </section>
  );
}

export function Empty({ text = 'אין נתונים לפי הבחירה הזו.' }) {
  return <p className="stats-empty">{text}</p>;
}

export function StatsTable({ headers: headers, children }) {
  return (
    <div className="stats-table">
      <Table>
        <TableHeader>
          <TableRow>
            {headers.map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

export function Bars({
  items: items,
  suffix = '',
  onSelect: onSelect,
  maxValue: maxValue,
  formatValue: fv,
  compact = false,
  of: o,
  unit: unit,
}) {
  let max = maxValue || Math.max(1, ...items.map((e) => e.value || 0)),
    total = o === 'sum' ? items.reduce((e, t) => e + (t.value || 0), 0) : o,
    formatValue = total === void 0 ? fv : (v) => shareLabel(v, total, unit);
  return items.length ? (
    <div className={'stats-bars' + (compact ? ' stats-brief-bars' : '')}>
      {items.map((item, r) => (
        <button
          key={item.id}
          type="button"
          disabled={!onSelect}
          onClick={() => onSelect?.(item.id)}
          aria-label={
            item.label +
            ': ' +
            (item.value === null
              ? 'לא תועד'
              : formatValue
                ? formatValue(item.value)
                : num(item.value) + suffix) +
            (item.detail ? ' · ' + item.detail : '')
          }
        >
          <span className="stats-bar-label">
            <span>{item.label}</span>
            {item.detail && <small>{item.detail}</small>}
          </span>
          <span className="stats-bar-track" aria-hidden="true">
            <span
              style={{
                width: (100 * (item.value || 0)) / max + '%',
                background: item.color || colors_2[0],
              }}
            />
          </span>
          <b>
            {item.valueLabel ??
              (item.value === null ? '—' : formatValue ? formatValue(item.value) : num(item.value) + suffix)}
          </b>
        </button>
      ))}
    </div>
  ) : (
    <Empty />
  );
}

export function DataDetails({ children, label: t = 'פירוט הנתונים בטבלה' }) {
  return <TableExport label={t}>{children}</TableExport>;
}

export function CompareChart({ items: items, series: series, suffix = ' שעות', onSelect: onSelect }) {
  let max = Math.max(1, ...items.flatMap((item) => item.values.map((v) => v || 0)));
  return items.length ? (
    <div className="stats-group-chart">
      <div className="stats-legend">
        {series.map((e) => (
          <span key={e.label}>
            <i
              style={{
                background: e.color,
              }}
            />
            {e.label}
          </span>
        ))}
      </div>
      {items.map((item) => (
        <div key={item.id} className="stats-group-row">
          <button disabled={!onSelect} onClick={() => onSelect?.(item.id)}>
            <strong>{item.label}</strong>
            <small>{item.detail}</small>
          </button>
          <div>
            {series.map((t, r) => (
              <div
                key={t.label}
                className="stats-group-bar"
                aria-label={
                  item.label +
                  ' · ' +
                  t.label +
                  ': ' +
                  (item.values[r] === null ? 'לא תועד' : num(item.values[r]) + suffix)
                }
              >
                <span className="stats-bar-track" aria-hidden="true">
                  <span
                    style={{
                      width: (100 * (item.values[r] || 0)) / max + '%',
                      background: t.color,
                    }}
                  />
                </span>
                <b>{item.values[r] === null ? '—' : num(item.values[r]) + suffix}</b>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  ) : (
    <Empty />
  );
}

export function Ring({ items: items, center: center, caption: caption }) {
  return items.reduce((e, t) => e + t.value, 0) ? (
    <div className="stats-ring">
      <div className="stats-ring-visual">
        <ChartContainer
          config={{
            value: {
              label: caption,
            },
          }}
          className="stats-ring-chart"
        >
          {__jsx(PieChart, {
            accessibilityLayer: true,
            children: __jsx(Pie, {
              data: items,
              dataKey: 'value',
              nameKey: 'label',
              innerRadius: '68%',
              outerRadius: '95%',
              startAngle: 90,
              endAngle: -270,
              stroke: 'white',
              strokeWidth: 3,
              isAnimationActive: false,
              children: items.map((item) =>
                __jsx(
                  Cell,
                  {
                    fill: item.color,
                  },
                  item.label,
                ),
              ),
            }),
          })}
        </ChartContainer>
        <div>
          <strong>{center}</strong>
          <span>{caption}</span>
        </div>
      </div>
      <div className="stats-ring-legend">
        {items.map((item) => (
          <div key={item.label}>
            <i
              style={{
                background: item.color,
              }}
            />
            <span>{item.label}</span>
            <b>{num(item.value)}</b>
          </div>
        ))}
      </div>
    </div>
  ) : (
    <Empty text="אין עדיין נתונים מדידים לחלוקה הזו." />
  );
}

export function SparkChart({ rows: rows, metric: metric, group = 'day' }) {
  let items = aggregateTrend(rows, group),
    i = metric === 'hours' ? 'שעות בסטטוס עבודה' : metric === 'delivered' ? 'סבבים שנמסרו' : 'החזרות להשלמות';
  return items.length ? (
    <ChartContainer
      className="stats-chart"
      config={{
        [metric]: {
          label: i,
          color: metric === 'returns' ? '#F7B9F1' : '#8B7CF6',
        },
      }}
    >
      {__jsxs(AreaChart, {
        accessibilityLayer: true,
        data: items,
        margin: {
          left: 0,
          right: 14,
          top: 10,
          bottom: 0,
        },
        children: [
          <CartesianGrid vertical={false} stroke="#e5ecef" />,
          <XAxis
            dataKey="date"
            tickFormatter={(v) =>
              group === 'month' ? v.slice(5) + '/' + v.slice(0, 4) : date(v + 'T12:00:00')
            }
            minTickGap={25}
            tickLine={false}
            axisLine={false}
          />,
          __jsx(YAxis, {
            width: 40,
            tickLine: false,
            axisLine: false,
            allowDecimals: metric === 'hours',
          }),
          __jsx(Area, {
            isAnimationActive: false,
            type: 'monotone',
            dataKey: metric,
            stroke: metric === 'returns' ? '#F7B9F1' : '#8B7CF6',
            fill: metric === 'returns' ? '#ffecf1' : '#d9e9ff',
            strokeWidth: 2,
          }),
        ],
      })}
    </ChartContainer>
  ) : (
    <Empty />
  );
}

export function clientFn_2(e, t) {
  if (e.client !== 'all')
    return {
      kind: 'client',
      name: e.client,
    };
  if (e.profession) {
    let t = copyValue_3.find((t) => (t.roles || []).join('|') === e.profession);
    if (t)
      return {
        kind: 'group',
        group: t.key,
      };
  }
  let n =
    e.member === 'all'
      ? e.account === 'all'
        ? void 0
        : t?.users.find((t) => t.id === e.account)
      : t?.users.find((t) => t.memberId === e.member);
  return n
    ? {
        kind: 'person',
        id: n.id,
      }
    : {
        kind: 'all',
      };
}

export function BriefStatistics({
  data: sourceData,
  initialPerson: initialPerson,
  managerScope: managerScope,
}) {
  let scopeKey = managerScope?.briefIds.join(',') || '',
    data = useMemo(
      () =>
        managerScope
          ? {
              ...sourceData,
              briefs: sourceData.briefs.filter((b) => managerScope.briefIds.includes(b.id)),
            }
          : sourceData,
      [sourceData, scopeKey],
    ),
    withinScope = (b) =>
      !managerScope ||
      managerScope.trafficIds?.includes(briefTraffic(b)) ||
      managerScope.accountIds?.includes(briefAccount(b)) ||
      managerScope.memberIds?.some((t) => Object.values(b.assignees).includes(t)) ||
      false,
    [topNavHost, setTopNavHost] = useState(null),
    [profileControlsHost, setProfileControlsHost] = useState(null),
    [profileHeadingHost, setProfileHeadingHost] = useState(null),
    [profileExportHost, setProfileExportHost] = useState(null),
    [questionResultsHost, setQuestionResultsHost] = useState(null);
  useEffect(() => {
    setTopNavHost(
      document.getElementById(managerScope ? 'personal-stats-topnav' : 'admin-statistics-topnav'),
    );
  }, [!!managerScope]);
  let [mode, setMode] = useState('demo'),
    [pane, setPane] = useState(initialPerson ? 'individual' : 'overview'),
    [period, setPeriod] = useState(initialPerson ? 'all' : '30'),
    [clock, setClock] = useState(Date.now()),
    [extra, setExtra] = useState(false),
    [detail, setDetail] = useState(null),
    [role, setRole] = useState('ארט'),
    [personMetric, setPersonMetric] = useState('averageHours'),
    [group, setGroup] = useState('day'),
    [query, setQuery] = useState(''),
    [briefSort, setBriefSort] = useState('hours'),
    [briefFocus, setBriefFocus] = useState('all'),
    [selectedDay, setSelectedDay] = useState(shiftDay(-1)),
    [selectedMonth, setSelectedMonth] = useState(dayKey(Date.now()).slice(0, 7)),
    [oe, setF] = useState({
      from: initialPerson ? '' : shiftDay(-29),
      to: dayKey(Date.now()),
      client: 'all',
      department: 'all',
      team: 'all',
      member: 'all',
      traffic: 'all',
      account: 'all',
    });
  useEffect(() => {
    let e = setInterval(() => setClock(Date.now()), 6e4);
    return () => clearInterval(e);
  }, []);
  let calendarDay = dayKey(clock),
    store = useMemo(() => {
      let full =
        mode === 'demo'
          ? demoAnalytics(sourceData, new Date(calendarDay + 'T12:00:00'))
          : initializeAnalytics(data).analytics;
      return managerScope && full.demoBriefs
        ? {
            ...full,
            demoBriefs: full.demoBriefs.filter(withinScope),
          }
        : full;
    }, [
      data,
      sourceData,
      mode,
      calendarDay,
      scopeKey,
      managerScope?.trafficIds?.join(','),
      managerScope?.accountIds?.join(','),
      managerScope?.memberIds?.join(','),
    ]),
    result = useMemo(() => buildAnalytics(data, store, oe, clock), [data, store, oe, clock]),
    { rows: rows, totals: totals, people: people, clients: clients, phases: phases } = result,
    allClientResult = useMemo(
      () =>
        oe.client === 'all'
          ? result
          : buildAnalytics(
              data,
              store,
              {
                ...oe,
                client: 'all',
              },
              clock,
            ),
      [data, store, oe, clock, result],
    ),
    set = (key, t) =>
      setF((old) => ({
        ...old,
        [key]: t,
      })),
    org = data.organization,
    allClients = [...new Set(data.briefs.map((b) => b.client).filter(Boolean))].sort((e, b) =>
      e.localeCompare(b, 'he'),
    ),
    selectPeriod = (e) => {
      setPeriod(e);
      let now = new Date(clock),
        n = dayKey(now),
        r = '',
        i = n;
      if (e === '7' || e === '30' || e === '90' || e === '365') r = shiftDay(1 - Number(e), now);
      else if (e === 'today') r = n;
      else if (e === 'month') r = n.slice(0, 7) + '-01';
      else if (e === 'previous')
        ((i = dayKey(new Date(now.getFullYear(), now.getMonth(), 0))), (r = i.slice(0, 7) + '-01'));
      else if (e === 'custom') return;
      setF((old) => ({
        ...old,
        from: r,
        to: i,
      }));
    },
    drill = (focus) => {
      (setBriefFocus(focus), setPane('briefs'));
    },
    rolePeople = people.filter((p) => p.role === role),
    metricLabel =
      personMetric === 'averageHours'
        ? 'שעות לבריף'
        : personMetric === 'briefsPerDay'
          ? 'בריפים ליום עם פעילות'
          : 'סבבים לבריף',
    filteredRows = rows
      .filter(
        (e) =>
          (title(e) + ' ' + displayBriefNumber(e.brief)).includes(query) &&
          (briefFocus === 'all' ||
            (briefFocus === 'late' && (e.overdue || e.lateFinishes.length)) ||
            (briefFocus === 'returned' && e.returns > 0) ||
            (briefFocus === 'followup' && e.state.round > 1) ||
            (briefFocus === 'frozen' && e.phaseHours.frozen > 0) ||
            (briefFocus === 'missing' && !e.slices.length)),
      )
      .sort((e, b) =>
        briefSort === 'rounds'
          ? b.state.round - e.state.round
          : briefSort === 'returns'
            ? b.returns - e.returns
            : b.hours - e.hours,
      ),
    responseOverview = analyzeResponses(result),
    officeProcess = useMemo(
      () => collectOfficeProcess(data, store, result, oe.from, oe.to, clock),
      [data, store, result, oe.from, oe.to, clock],
    ),
    roleOptions = [...new Set(data.members.map((m) => m.role))],
    periodLength =
      oe.from && oe.to
        ? Math.round((Date.parse(oe.to + 'T12:00:00') - Date.parse(oe.from + 'T12:00:00')) / 864e5) + 1
        : 0,
    previousEnd = new Date(result.start - 1),
    previousStart = new Date(result.start);
  previousStart.setDate(previousStart.getDate() - periodLength);
  let previous =
      oe.from && periodLength > 0
        ? buildAnalytics(
            data,
            store,
            {
              ...oe,
              from: dayKey(previousStart),
              to: dayKey(previousEnd),
            },
            clock,
          )
        : null,
    comparisonCovered = !!previous && Date.parse(store.since) <= previousStart.getTime(),
    previousProcess =
      previous && comparisonCovered
        ? collectOfficeProcess(data, store, previous, dayKey(previousStart), dayKey(previousEnd), clock)
        : void 0,
    longWait = [...phases].filter((p) => p.phase !== 'execution').sort((e, b) => b.hours - e.hours)[0],
    bigClient = [...clients].sort((e, b) => b.hours - e.hours)[0],
    followupShare = totals.hours ? totals.roundHours / totals.hours : 0;
  return (
    <StatisticsWorkspace>
      <div className={'brief-statistics' + (pane === 'individual' ? ' stats-individual-layout' : '')}>
        <div className="admin-section-title stats-title">
          <h2>{managerScope ? 'מבט כללי · ' + managerScope.label : 'סטטיסטיקות ותובנות'}</h2>
          <div className="stats-title-actions">
            <button
              type="button"
              className="stats-mode-toggle"
              title="החלפה בין נתוני המחשה לתיעוד הפעולות בדמו"
              onClick={() => setMode(mode === 'demo' ? 'recorded' : 'demo')}
            >
              {mode === 'demo' ? 'נתוני המחשה' : 'תיעוד בדמו'}
            </button>
            {pane === 'individual' ? (
              <div className="stats-profile-export-host" ref={setProfileExportHost} />
            ) : (
              <ExportButtons
                rows={() => {
                  let intro = [
                      ['Briefly · ' + (mode === 'demo' ? 'נתוני המחשה פיקטיביים' : 'תיעוד הפעולות בדמו')],
                      ['תקופה', oe.from || 'תחילת התיעוד', oe.to],
                      ['לקוח', oe.client],
                      ['סוג', oe.department],
                      ['צוות', oe.team],
                      ['בעל תפקיד', oe.member],
                      [],
                    ],
                    table;
                  return (
                    (table =
                      pane === 'people'
                        ? [
                            [
                              'שם',
                              'מקצוע',
                              'בריפים עם זמן מתועד',
                              'שעות',
                              'ממוצע שעות לבריף',
                              'ממוצע בריפים ליום פעיל',
                              'ימים עם פעילות',
                              'ממוצע סבבים בבריפים',
                              'שעות בסבבי המשך',
                            ],
                            ...rolePeople.map((p) => [
                              p.name,
                              p.role,
                              p.briefs,
                              p.hours,
                              p.averageHours,
                              p.briefsPerDay,
                              p.activeDays,
                              p.averageRounds,
                              p.followupHours,
                            ]),
                          ]
                        : pane === 'clients'
                          ? [
                              [
                                'לקוח',
                                'בריפים',
                                'שעות',
                                'ממוצע סבבים',
                                'סבב 1',
                                'סבב 2',
                                'סבב 3 ומעלה',
                                'בריפים שאיחרו',
                                'בריפים שהוחזרו',
                              ],
                              ...clients.map((e) => [
                                e.name,
                                e.count,
                                e.hours,
                                e.rounds,
                                e.one,
                                e.two,
                                e.three,
                                e.late,
                                e.returned,
                              ]),
                            ]
                          : pane === 'trends'
                            ? [
                                ['תקופה', 'שעות', 'סבבים שנמסרו', 'החזרות להשלמות'],
                                ...aggregateTrend(result.trend, group).map((e) => [
                                  e.date,
                                  e.hours,
                                  e.delivered,
                                  e.returns,
                                ]),
                              ]
                            : pane === 'response'
                              ? [
                                  [
                                    'סוג טיפול',
                                    'אחראי',
                                    'מקרים שהסתיימו',
                                    'ממוצע שעות',
                                    'חציון שעות',
                                    'אחוזון 90',
                                    'עדיין ממתינים',
                                  ],
                                  ...responseOverview.groups.map((g) => [
                                    RESPONSE_KINDS[g.kind],
                                    g.name,
                                    g.stats.count,
                                    g.stats.mean,
                                    g.stats.median,
                                    g.stats.p90,
                                    g.pending,
                                  ]),
                                ]
                              : pane === 'process'
                                ? [
                                    ['שלב', 'שעות שהייה מצטברות', 'בריפים', 'ממוצע שעות שהייה לבריף'],
                                    ...phases.map((p) => [p.label, p.hours, p.count, p.average]),
                                  ]
                                : [
                                    [
                                      'מספר בריף',
                                      'לקוח',
                                      'בריף',
                                      'סוג',
                                      'סבב',
                                      'שעות',
                                      'שעות בסבבי המשך',
                                      'החזרות להשלמות',
                                      'איחר',
                                      'שינויי מועד',
                                    ],
                                    ...filteredRows.map((e) => [
                                      displayBriefNumber(e.brief),
                                      e.brief.client,
                                      e.brief.title,
                                      DEPTS[e.brief.department],
                                      e.state.round,
                                      e.hours,
                                      e.roundHours,
                                      e.returns,
                                      e.overdue || e.lateFinishes.length ? 'כן' : 'לא',
                                      e.deadlineChanges,
                                    ]),
                                  ]),
                    [
                      ...intro,
                      ...table,
                      [],
                      ['פירוט כל הבריפים בחיתוך'],
                      ['מספר בריף', 'לקוח', 'שם', 'סבב', 'שעות צוות', 'השלמות', 'הקפאות', 'איחר'],
                      ...rows.map((e) => [
                        displayBriefNumber(e.brief),
                        e.brief.client,
                        e.brief.title,
                        e.state.round,
                        e.hours,
                        e.returns,
                        e.freezeCount,
                        e.overdue || e.lateFinishes.length ? 'כן' : 'לא',
                      ]),
                      [],
                      ['אירועים בכל יום'],
                      ['תאריך', 'נכנסו לעבודה', 'נסגרו', 'חצו את מועד ההגשה', 'הוקפאו'],
                      ...dailyActivity(rows, result.start, result.end).map((e) => [
                        e.date,
                        e.entered,
                        e.closed,
                        e.late,
                        e.frozen,
                      ]),
                    ]
                  );
                }}
                title={'Briefly - ' + pane + ' - ' + dayKey(clock)}
              />
            )}
          </div>
        </div>
        {pane === 'individual' && (
          <div className="stats-individual-tools">
            <div ref={setProfileControlsHost} />
            {!initialPerson && (
              <AskStatistics
                data={data}
                store={store}
                clock={clock}
                mode={mode}
                resultsHost={questionResultsHost}
                compact
              />
            )}
          </div>
        )}
        <div className="stats-profile-filter-row">
          {pane === 'individual' && (
            <div className="stats-profile-heading-host" ref={setProfileHeadingHost} />
          )}
          <div className="stats-filter-surface">
            <div className="stats-filters">
              <label>
                תקופה
                <MenuSelect value={period} onChange={(e) => selectPeriod(e.target.value)}>
                  <option value="today">היום</option>
                  <option value="7">7 ימים אחרונים</option>
                  <option value="30">30 ימים אחרונים</option>
                  <option value="90">90 ימים אחרונים</option>
                  <option value="365">שנה</option>
                  <option value="month">החודש</option>
                  <option value="previous">החודש הקודם</option>
                  <option value="all">כל התיעוד</option>
                  <option value="custom">טווח מותאם</option>
                </MenuSelect>
              </label>
              <label>
                מתאריך
                <DateField
                  value={oe.from}
                  onChange={(e) => {
                    (setPeriod('custom'), set('from', e.target.value));
                  }}
                />
              </label>
              <label>
                עד תאריך
                <DateField
                  value={oe.to}
                  onChange={(e) => {
                    (setPeriod('custom'), set('to', e.target.value));
                  }}
                />
              </label>
              {pane !== 'individual' && (
                <BomCountView
                  data={data}
                  label="נתונים של"
                  clients={allClients}
                  value={clientFn_2(oe, data.organization)}
                  onChange={(e) =>
                    setF((t) => ({
                      ...t,
                      client: e.kind === 'client' ? e.name : 'all',
                      member: 'all',
                      account: 'all',
                      profession: void 0,
                      ...(e.kind === 'person'
                        ? (() => {
                            let t = data.organization?.users.find((t) => t.id === e.id);
                            return t?.memberId
                              ? {
                                  member: t.memberId,
                                }
                              : {
                                  account: e.id,
                                };
                          })()
                        : e.kind === 'group'
                          ? {
                              profession: (copyValue_3.find((t) => t.key === e.group)?.roles || []).join('|'),
                            }
                          : {}),
                    }))
                  }
                />
              )}
              <label>
                סוג בריף
                <MenuSelect value={oe.department} onChange={(e) => set('department', e.target.value)}>
                  <option value="all">כל הסוגים</option>
                  {Object.entries(DEPTS)
                    .filter(([e]) => e !== 'combined')
                    .map(([e, v]) => (
                      <option key={e} value={e}>
                        {v}
                      </option>
                    ))}
                </MenuSelect>
              </label>
              {pane !== 'individual' && (
                <button
                  className={'btn stats-more ' + (extra ? 'dark' : '')}
                  onClick={() => setExtra(!extra)}
                  aria-expanded={extra}
                >
                  <SlidersHorizontal size={16} />
                  {' חיתוכים נוספים'}
                </button>
              )}
            </div>
            {extra && pane !== 'individual' && (
              <div className="stats-filters stats-extra">
                <label>
                  צוות ביצוע
                  <MenuSelect
                    value={oe.team}
                    onChange={(e) => {
                      setF((old) => ({
                        ...old,
                        team: e.target.value,
                        member: 'all',
                      }));
                    }}
                  >
                    <option value="all">כל צוותי הביצוע</option>
                    {org.teams
                      .filter((e) => ['creative', 'studio'].includes(e.kind))
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                  </MenuSelect>
                </label>
                <label>
                  בעל תפקיד
                  <MenuSelect value={oe.member} onChange={(e) => set('member', e.target.value)}>
                    <option value="all">כל הצוות</option>
                    {data.members
                      .filter(
                        (m) =>
                          oe.team === 'all' ||
                          org.users.some((t) => t.memberId === m.id && t.teamId === oe.team),
                      )
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                          {' · '}
                          {m.role}
                        </option>
                      ))}
                  </MenuSelect>
                </label>
                <label>
                  טראפיקית אחראית
                  <MenuSelect value={oe.traffic} onChange={(e) => set('traffic', e.target.value)}>
                    <option value="all">כל הטראפיקיות</option>
                    {org.users
                      .filter((e) => e.role === 'traffic')
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                  </MenuSelect>
                </label>
                <label>
                  באחריות התקציבאות
                  <MenuSelect value={oe.account} onChange={(e) => set('account', e.target.value)}>
                    <option value="all">כל אנשי ניהול הלקוח</option>
                    {org.users
                      .filter((e) => e.role === 'account')
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                  </MenuSelect>
                </label>
              </div>
            )}
            <div className="stats-filter-summary" hidden={pane === 'individual'}>
              <span>
                {rows.length}
                {' בריפים בטיפול או בפעילות בתקופה'}
                {oe.client === 'all' ? '' : ' · ' + oe.client}
                {oe.member === 'all'
                  ? ''
                  : ' · ' + (data.members.find((m) => m.id === oe.member)?.name || '')}
              </span>
              <button
                onClick={() => {
                  (setF((old) => ({
                    ...old,
                    client: 'all',
                    department: 'all',
                    team: 'all',
                    member: 'all',
                    traffic: 'all',
                    account: 'all',
                  })),
                    setBriefFocus('all'),
                    setQuery(''));
                }}
              >
                ניקוי חיתוכים
              </button>
            </div>
          </div>
        </div>
        {!result.valid && (
          <p className="admin-error" role="alert">
            תאריך ההתחלה צריך להיות מוקדם מתאריך הסיום או זהה לו.
          </p>
        )}
        <Tabs className="statistics-tabs-body" value={pane} onValueChange={setPane} dir="rtl">
          {topNavHost ? (
            createPortal(
              managerScope ? (
                <>
                  {headings
                    .filter(([e]) => !initialPerson || e === 'individual')
                    .map(([e, t]) => (
                      <button
                        key={e}
                        type="button"
                        className={'fd-folder-pill mn-page-pill' + (pane === e ? ' is-active' : '')}
                        aria-current={pane === e ? 'page' : void 0}
                        onClick={() => setPane(e)}
                      >
                        <span className="fd-folder-label">{t}</span>
                      </button>
                    ))}
                </>
              ) : (
                <TabsList className="stats-tabs admin-stats-top-tabs">
                  {headings
                    .filter(([e]) => !initialPerson || e === 'individual')
                    .map(([e, t]) => (
                      <TabsTrigger key={e} value={e}>
                        {t}
                      </TabsTrigger>
                    ))}
                </TabsList>
              ),
              topNavHost,
            )
          ) : (
            <TabsList className="stats-tabs">
              {headings
                .filter(([e]) => !initialPerson || e === 'individual')
                .map(([e, t]) => (
                  <TabsTrigger key={e} value={e}>
                    {t}
                  </TabsTrigger>
                ))}
            </TabsList>
          )}
          <div key={pane} className="statistics-scroll">
            {pane === 'individual' && (
              <div className="stats-question-results-host" ref={setQuestionResultsHost} />
            )}{' '}
            {pane !== 'individual' && !initialPerson && (
              <SingleOpenDetails className="statistics-question">
                <summary>שאלה ממוקדת על הנתונים</summary>
                <AskStatistics data={data} store={store} clock={clock} mode={mode} />
              </SingleOpenDetails>
            )}
            <TabsContent value="overview">
              <Panel title="מה קרה בכל יום?" note="בריפים שנכנסו לעבודה, נסגרו, חצו את מועד ההגשה או הוקפאו">
                <DailyActivityChart rows={dailyActivity(rows, result.start, result.end)} />
              </Panel>
              <div className="stats-kpis">
                {[
                  {
                    label: 'בריפים בתקופה',
                    value: num(totals.briefs),
                    note: 'כולל עבודה שהמשיכה מתקופה קודמת',
                    click: () => drill('all'),
                  },
                  {
                    label: 'שעות בסטטוס עבודה',
                    value: hours(totals.hours),
                    note: 'זמן צוות מצטבר · אינדיקציה לביצוע',
                    click: () => setPane('people'),
                  },
                  {
                    label: 'סבבים שנמסרו',
                    value: num(totals.delivered),
                    note: totals.closed + ' בריפים נסגרו סופית בתקופה',
                    click: () => setPane('process'),
                  },
                  {
                    label: 'עמידה במועד המסירה',
                    value: pct(totals.onTime),
                    note: totals.measurable + ' סבבים עם מועד מתועד',
                    click: () => setPane('process'),
                  },
                  {
                    label: 'בריפים שאיחרו',
                    value: num(totals.late),
                    note: totals.overdue + ' מתוכם עדיין בטיפול בסוף התקופה',
                    click: () => drill('late'),
                  },
                  {
                    label: 'בריפים שהוחזרו להשלמות',
                    value: num(totals.returned),
                    note: totals.returns + ' החזרות בסך הכול בתקופה',
                    click: () => drill('returned'),
                  },
                ].map((e) => (
                  <button key={e.label} onClick={e.click}>
                    <span>{e.label}</span>
                    <strong>{e.value}</strong>
                    <small>{e.note}</small>
                    <ArrowLeft size={16} />
                  </button>
                ))}
              </div>
              <InsightRail>
                <div className="stats-insights">
                  <h3>כיוונים לבדיקה</h3>
                  <div>
                    {bigClient && bigClient.hours > 0 && (
                      <button
                        onClick={() => {
                          (set('client', bigClient.name), setPane('clients'));
                        }}
                      >
                        {__jsx(Building2, {
                          size: 21,
                        })}
                        <strong>
                          {bigClient.name}
                          {' מרכז '}
                          {pct(bigClient.hours / (totals.hours || 1))}
                          {' מהשעות'}
                        </strong>
                        <p>
                          {num(bigClient.hours)}
                          {' שעות ב-'}
                          {bigClient.count}
                          {' בריפים. בדקו את סוגי העבודה ואת סבבי ההמשך.'}
                        </p>
                        <span>
                          {'לניתוח הלקוח '}
                          <ArrowLeft size={14} />
                        </span>
                      </button>
                    )}
                    {totals.roundHours > 0 && (
                      <button onClick={() => drill('followup')}>
                        <GitBranch size={21} />
                        <strong>
                          {pct(followupShare)}
                          {' מהשעות בסבבי המשך'}
                        </strong>
                        <p>אפשר לבדוק היכן הסבבים מתרכזים ואילו בריפים דורשים עבודה חוזרת.</p>
                        <span>
                          {'לבריפים עם סבבי המשך '}
                          <ArrowLeft size={14} />
                        </span>
                      </button>
                    )}
                    {longWait?.hours > 0 && (
                      <button onClick={() => setPane('process')}>
                        <Clock3 size={21} />
                        <strong>
                          {'השהייה הארוכה ביותר: '}
                          {longWait.label}
                        </strong>
                        <p>
                          {num(longWait.hours / 24)}
                          {' ימי שהייה מצטברים ב-'}
                          {longWait.count}
                          {' בריפים. זהו זמן קלנדרי, ולא שעות עובד.'}
                        </p>
                        <span>
                          {'לבחינת התהליך '}
                          <ArrowLeft size={14} />
                        </span>
                      </button>
                    )}
                  </div>
                  {!rows.length && <Empty />}
                </div>
              </InsightRail>
              <div className="stats-grid">
                <Panel title="איפה מתרכזת העבודה?" note="מספר בריפים לפי לקוח · לחיצה מסננת את כל העמוד">
                  <Bars
                    compact
                    of="sum"
                    items={clients.map((e) => ({
                      id: e.name,
                      label: e.name,
                      value: e.count,
                      detail: num(e.hours) + ' שעות',
                    }))}
                    onSelect={(e) => {
                      (set('client', e), setPane('clients'));
                    }}
                  />
                </Panel>
                <Panel title="קצב העבודה לאורך התקופה" note="שעות בסטטוס עבודה לפי יום">
                  <SparkChart rows={result.trend} metric="hours" />
                </Panel>
                <Panel
                  title="השוואה לתקופה הקודמת"
                  note="אותו מספר ימים קלנדריים. היום הנוכחי, אם נבחר, נמדד עד עכשיו."
                >
                  <div className="stats-period-charts">
                    {[
                      {
                        label: 'שעות צוות',
                        a: totals.hours,
                        b: previous?.totals.hours,
                        unit: ' שעות',
                      },
                      {
                        label: 'סבבים שנמסרו',
                        a: totals.delivered,
                        b: previous?.totals.delivered,
                        unit: '',
                      },
                      {
                        label: 'החזרות להשלמות',
                        a: totals.returns,
                        b: previous?.totals.returns,
                        unit: '',
                      },
                    ].map((v) => (
                      <div key={v.label}>
                        <h4>{v.label}</h4>
                        <Bars
                          items={[
                            {
                              id: 'now',
                              label: 'התקופה הנבחרת',
                              value: v.a,
                              color: '#8B7CF6',
                            },
                            {
                              id: 'previous',
                              label: 'התקופה הקודמת',
                              value: comparisonCovered ? v.b || 0 : null,
                              color: '#a5becd',
                            },
                          ]}
                          suffix={v.unit}
                        />
                      </div>
                    ))}
                  </div>
                  {!comparisonCovered && (
                    <p className="stats-note">אין תקופה קודמת מלאה בתיעוד; הערכים החסרים אינם אפס.</p>
                  )}
                </Panel>
                <Panel title="בריפים שצרכו הכי הרבה זמן" note="סך שעות הצוות בתקופה · לחיצה פותחת פירוט">
                  <Bars
                    compact
                    items={[...rows]
                      .sort((e, b) => b.hours - e.hours)
                      .filter((e) => e.hours > 0)
                      .slice(0, 5)
                      .map((e) => ({
                        id: String(e.brief.id),
                        label: title(e),
                        value: e.hours,
                        detail: 'סבב ' + e.state.round,
                      }))}
                    suffix=" שעות"
                    onSelect={(e) => setDetail(Number(e))}
                  />
                </Panel>
              </div>
            </TabsContent>
            <TabsContent value="individual">
              <IndividualStatistics
                initialPerson={initialPerson}
                data={data}
                store={store}
                filters={oe}
                clock={clock}
                mode={mode}
                controlsHost={profileControlsHost}
                headingHost={profileHeadingHost}
                exportHost={profileExportHost}
              />
            </TabsContent>
            <TabsContent value="clients">
              <ClientExplorer result={allClientResult} clients={allClients} onBrief={setDetail} />
              <div className="stats-grid">
                <Panel title="משאבי עבודה לפי לקוח" note="שעות צוות מצטברות, בהתאם לחיתוכים">
                  <Bars
                    items={[...clients]
                      .sort((e, b) => b.hours - e.hours)
                      .map((e) => ({
                        id: e.name,
                        label: e.name,
                        value: e.hours,
                        detail: e.count + ' בריפים · ' + num(e.rounds) + ' סבבים בממוצע',
                      }))}
                    suffix=" שעות"
                    onSelect={(e) => set('client', e)}
                  />
                </Panel>
                <Panel
                  title="התפלגות הסבבים בכל לקוח"
                  note="סבב הבריף בסוף התקופה. בריף אחד מופיע בקבוצה אחת בלבד."
                >
                  <div className="stats-legend">
                    <span>
                      <i
                        style={{
                          background: '#aac5f8',
                        }}
                      />
                      סבב 1
                    </span>
                    <span>
                      <i
                        style={{
                          background: '#A8DDBE',
                        }}
                      />
                      סבב 2
                    </span>
                    <span>
                      <i
                        style={{
                          background: '#2e2e2e',
                        }}
                      />
                      סבב 3 ומעלה
                    </span>
                  </div>
                  <div className="stats-round-bars">
                    {clients.map((e) => (
                      <button
                        key={e.name}
                        onClick={() => set('client', e.name)}
                        aria-label={
                          e.name +
                          ': ' +
                          e.one +
                          ' בסבב ראשון, ' +
                          e.two +
                          ' בשני, ' +
                          e.three +
                          ' בשלישי ומעלה'
                        }
                      >
                        <strong>{e.name}</strong>
                        <span>
                          {[
                            {
                              n: e.one,
                              color: '#aac5f8',
                            },
                            {
                              n: e.two,
                              color: '#A8DDBE',
                            },
                            {
                              n: e.three,
                              color: '#2e2e2e',
                            },
                          ]
                            .filter((e) => e.n)
                            .map((v, n) => (
                              <b
                                key={n}
                                style={{
                                  width: (100 * v.n) / e.count + '%',
                                  background: v.color,
                                  color: v.color === '#2e2e2e' ? 'white' : '#2e2e2e',
                                }}
                              >
                                {v.n}
                              </b>
                            ))}
                        </span>
                        <small>{e.count}</small>
                      </button>
                    ))}
                  </div>
                  {!clients.length && <Empty />}
                </Panel>
                <Panel title="פירוט השוואת הלקוחות" wide>
                  <DataDetails>
                    <StatsTable
                      headers={[
                        'לקוח',
                        'בריפים',
                        'שעות',
                        'שעות לבריף עם תיעוד',
                        'סבבים בממוצע',
                        'בריפים שאיחרו',
                        'הוחזרו להשלמות',
                      ]}
                    >
                      {clients.map((e) => (
                        <TableRow key={e.name}>
                          <TableCell>
                            <button className="text-link" onClick={() => set('client', e.name)}>
                              {e.name}
                            </button>
                          </TableCell>
                          <TableCell>{e.count}</TableCell>
                          <TableCell>{hours(e.hours)}</TableCell>
                          <TableCell>
                            {rows.some((t) => t.brief.client === e.name && t.slices.length)
                              ? num(
                                  e.hours /
                                    rows.filter((t) => t.brief.client === e.name && t.slices.length).length,
                                )
                              : '—'}
                          </TableCell>
                          <TableCell>{num(e.rounds)}</TableCell>
                          <TableCell>{e.late}</TableCell>
                          <TableCell>{e.returned}</TableCell>
                        </TableRow>
                      ))}
                    </StatsTable>
                  </DataDetails>
                  <p className="stats-note">
                    לקוח עם יותר שעות עשוי להזמין יותר עבודה או עבודה מורכבת יותר. אפשר לסנן לפי סוג בריף
                    ולפתוח את הבריפים כדי להבין את ההבדל.
                  </p>
                </Panel>
              </div>
            </TabsContent>
            <TabsContent value="people">
              <div className="stats-subcontrols">
                <label>
                  השוואה באותו מקצוע
                  <MenuSelect value={role} onChange={(e) => setRole(e.target.value)}>
                    {roleOptions.map((e) => (
                      <option key={e}>{e}</option>
                    ))}
                  </MenuSelect>
                </label>
                <label>
                  מדד להשוואה
                  <MenuSelect value={personMetric} onChange={(e) => setPersonMetric(e.target.value)}>
                    <option value="averageHours">זמן ממוצע לבריף</option>
                    <option value="briefsPerDay">בריפים ליום עם פעילות</option>
                    <option value="averageRounds">סבבים בבריפים שטופלו</option>
                  </MenuSelect>
                </label>
                <p>אותו מקצוע, אותה תקופה ואותם חיתוכים. מספרי המדגם מופיעים לצד כל עובד.</p>
              </div>
              <div className="stats-grid">
                <Panel
                  title={metricLabel + ' · ' + role}
                  note="המספר מתאר דפוס פעילות. ריבוי סבבים אינו מייחס את סיבת התיקון לעובד."
                >
                  <Bars
                    items={rolePeople
                      .filter((p) => p.briefs)
                      .map((p) => ({
                        id: p.id,
                        label: p.name,
                        value: p[personMetric],
                        detail: p.briefs + ' בריפים · ' + p.activeDays + ' ימים עם פעילות',
                      }))}
                    onSelect={(e) => {
                      (set('member', e), drill('all'));
                    }}
                  />
                </Panel>
                <Panel title="איך לקרוא את ההשוואה?">
                  <div className="stats-reading">
                    <Users size={28} />
                    <h4>בדקו את התמהיל לצד הקצב</h4>
                    <p>
                      השוו אותו סוג בריף, לקוחות דומים ומספר דומה של סבבים. עובד שמטפל בבריפים מורכבים יכול
                      לצבור יותר שעות גם כשהעבודה שלו מצוינת.
                    </p>
                    <p>
                      <strong>בריפים ליום עם פעילות:</strong>
                      {' כמה בריפים שונים טופלו בממוצע ביום שבו תועד זמן עבודה. טיפול אינו בהכרח סיום.'}
                    </p>
                    <p>
                      <strong>סבבים לבריף:</strong>
                      {' מספר הסבב שאליו הגיעו הבריפים שבהם העובד השתתף, ולא מספר התיקונים שנגרמו בגללו.'}
                    </p>
                  </div>
                </Panel>
                <Panel
                  title="אנשים ותפוקה"
                  wide
                  note="שעות הן אינדיקציה מסטטוס העבודה. חציון מציג את הבריף האמצעי ואינו מושפע באותה מידה מבריף חריג."
                >
                  <CompareChart
                    items={rolePeople.map((p) => ({
                      id: p.id,
                      label: p.name,
                      detail: p.briefs + ' בריפים',
                      values: [p.hours - p.followupHours, p.followupHours],
                    }))}
                    series={[
                      {
                        label: 'שעות בסבב הראשון',
                        color: '#8B7CF6',
                      },
                      {
                        label: 'שעות בסבבי המשך',
                        color: '#9bc966',
                      },
                    ]}
                    onSelect={(e) => {
                      (set('member', e), drill('all'));
                    }}
                  />
                  <DataDetails>
                    <StatsTable
                      headers={[
                        'בעל תפקיד',
                        'בריפים',
                        'שעות',
                        'ממוצע שעות לבריף',
                        'חציון שעות לבריף',
                        'בריפים ליום פעיל',
                        'ימי פעילות',
                        'סבבים לבריף',
                        'שעות בסבבי המשך',
                      ]}
                    >
                      {rolePeople.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>
                            <button
                              className="text-link"
                              onClick={() => {
                                (set('member', p.id), drill('all'));
                              }}
                            >
                              {p.name}
                            </button>
                            {p.briefs < 3 && (
                              <small className="stats-small-sample">
                                {'מדגם קטן · '}
                                {p.briefs}
                                {' בריפים'}
                              </small>
                            )}
                          </TableCell>
                          <TableCell>{p.briefs}</TableCell>
                          <TableCell>{hours(p.hours)}</TableCell>
                          <TableCell>{p.briefs ? num(p.averageHours) : '—'}</TableCell>
                          <TableCell>{p.briefs ? num(p.medianHours) : '—'}</TableCell>
                          <TableCell>{p.activeDays ? num(p.briefsPerDay) : '—'}</TableCell>
                          <TableCell>{p.activeDays}</TableCell>
                          <TableCell>{p.briefs ? num(p.averageRounds) : '—'}</TableCell>
                          <TableCell>
                            {hours(p.followupHours)}{' '}
                            <small>({pct(p.hours ? p.followupHours / p.hours : null)})</small>
                          </TableCell>
                        </TableRow>
                      ))}
                    </StatsTable>
                  </DataDetails>
                  {!rolePeople.length && <Empty />}
                </Panel>
                <Panel title="זמן עבודה יומי וחודשי" wide>
                  <div className="stats-subcontrols">
                    <label>
                      יום לבדיקה
                      <DateField value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} />
                    </label>
                    <label>
                      חודש לבדיקה
                      <Input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                      />
                    </label>
                    <p>המספרים מוגבלים לטווח התאריכים שנבחר למעלה.</p>
                  </div>
                  <div className="stats-mini-grid">
                    <div>
                      <h4>
                        {'שעות ביום הנבחר · '}
                        {date(selectedDay + 'T12:00:00')}
                      </h4>
                      <Bars
                        items={rolePeople.map((p) => ({
                          id: p.id,
                          label: p.name,
                          value: p.daily[selectedDay] || 0,
                        }))}
                        suffix=" שעות"
                      />
                    </div>
                    <div>
                      <h4>
                        {'שעות בחודש הנבחר · '}
                        <bdi>{selectedMonth}</bdi>
                      </h4>
                      <Bars
                        items={rolePeople.map((p) => ({
                          id: p.id,
                          label: p.name,
                          value: p.monthly[selectedMonth] || 0,
                        }))}
                        suffix=" שעות"
                      />
                    </div>
                  </div>
                  <DataDetails>
                    <StatsTable
                      headers={[
                        'בעל תפקיד',
                        'שעות ביום הנבחר',
                        'בריפים ביום הנבחר',
                        'שעות בחודש הנבחר',
                        'בריפים בחודש הנבחר',
                      ]}
                    >
                      {rolePeople.map((p) => {
                        let mine = rows.flatMap((e) => e.slices).filter((t) => t.memberId === p.id);
                        return (
                          <TableRow key={p.id}>
                            <TableCell>{p.name}</TableCell>
                            <TableCell>{hours(p.daily[selectedDay] || 0)}</TableCell>
                            <TableCell>
                              {new Set(mine.filter((e) => e.day === selectedDay).map((e) => e.briefId)).size}
                            </TableCell>
                            <TableCell>{hours(p.monthly[selectedMonth] || 0)}</TableCell>
                            <TableCell>
                              {
                                new Set(
                                  mine.filter((e) => e.day.startsWith(selectedMonth)).map((e) => e.briefId),
                                ).size
                              }
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </StatsTable>
                  </DataDetails>
                </Panel>
                <Panel
                  title="לקוח × בעלי תפקיד: היכן מצטברים הסבבים?"
                  wide
                  note="בכל תא: ממוצע סבבים בבריפים שהעובד טיפל בהם ומספר הבריפים במדגם. לחיצה פותחת את הבריפים."
                >
                  <StatsTable headers={['לקוח', ...rolePeople.map((p) => p.name)]}>
                    {clients.map((e) => (
                      <TableRow key={e.name}>
                        <TableCell>
                          <strong>{e.name}</strong>
                        </TableCell>
                        {rolePeople.map((p) => {
                          let items = rows.filter(
                              (n) => n.brief.client === e.name && n.slices.some((e) => e.memberId === p.id),
                            ),
                            avg = items.length
                              ? items.reduce((e, t) => e + t.state.round, 0) / items.length
                              : 0;
                          return (
                            <TableCell key={p.id}>
                              {items.length ? (
                                <button
                                  className="stats-matrix-cell"
                                  style={{
                                    background: avg >= 3 ? '#d4e6a0' : avg >= 2 ? '#eaf3ce' : '#f1f5fa',
                                  }}
                                  onClick={() => {
                                    (setF((old) => ({
                                      ...old,
                                      client: e.name,
                                      member: p.id,
                                    })),
                                      drill('all'));
                                  }}
                                >
                                  <strong>
                                    {num(avg)}
                                    {' סבבים'}
                                  </strong>
                                  <small>
                                    {items.length}
                                    {' בריפים'}
                                  </small>
                                </button>
                              ) : (
                                '—'
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </StatsTable>
                </Panel>
              </div>
            </TabsContent>
            <TabsContent value="process">
              <WorkflowProcess
                rows={officeProcess}
                previousRows={previousProcess}
                perspective="office"
                selectedClient={oe.client}
                onClient={(e) => set('client', e)}
              />
              <div className="stats-grid">
                <Panel
                  title="מחזור חיים של בריף"
                  wide
                  note="מהיצירה ועד הסגירה הסופית אצל התקציבאות. רק בריפים עם התחלה וסיום מתועדים נכנסים לממוצע."
                >
                  <div className="stats-lifecycle">
                    <div>
                      <strong>
                        {responseOverview.lifecycleStats.count
                          ? num(responseOverview.lifecycleStats.mean / 24)
                          : '—'}
                      </strong>
                      <span>ימים בממוצע</span>
                    </div>
                    <div>
                      <strong>
                        {responseOverview.lifecycleStats.count
                          ? num(responseOverview.lifecycleStats.median / 24)
                          : '—'}
                      </strong>
                      <span>חציון ימים</span>
                    </div>
                    <div>
                      <strong>{responseOverview.lifecycleStats.count}</strong>
                      <span>בריפים שנסגרו עם תיעוד מלא</span>
                    </div>
                    <div>
                      <strong>{rows.filter((e) => e.state.stage !== 'closed').length}</strong>
                      <span>בריפים שעדיין פתוחים · אינם בממוצע</span>
                    </div>
                  </div>
                  <div className="stats-chart-section">
                    <h4>ימים בממוצע עד סגירה · לפי לקוח</h4>
                    <Bars
                      items={clients.map((e) => {
                        let t = analyzeResponses({
                          ...result,
                          rows: rows.filter((t) => t.brief.client === e.name),
                        }).lifecycleStats;
                        return {
                          id: e.name,
                          label: e.name,
                          value: t.count ? t.mean / 24 : null,
                          detail: t.count + ' בריפים שנסגרו עם תיעוד מלא',
                        };
                      })}
                      suffix=" ימים"
                    />
                  </div>
                </Panel>
                <Panel
                  title="באילו שלבים הבריפים שוהים?"
                  note="שעות קלנדריות מצטברות בחלון שנבחר. עבודה על כמה בריפים במקביל נספרת בכל בריף."
                >
                  <Bars
                    items={phases.map((p) => ({
                      id: p.phase,
                      label: p.label,
                      value: p.hours / 24,
                      detail: p.count + ' בריפים · ' + num(p.average) + ' שעות בממוצע לבריף',
                    }))}
                    suffix=" ימים"
                  />
                </Panel>
                <Panel className="stats-deadline-panel" title="עמידה בזמנים">
                  <Ring
                    items={[
                      {
                        label: 'נמסרו בזמן',
                        value: totals.measurable - totals.lateFinishes,
                        color: '#a6cf67',
                      },
                      {
                        label: 'נמסרו באיחור',
                        value: totals.lateFinishes,
                        color: '#F7B9F1',
                      },
                    ]}
                    center={pct(totals.onTime)}
                    caption="מסירה בזמן"
                  />
                  <div className="stats-process-facts stats-deadline-facts">
                    <button onClick={() => drill('late')}>
                      <span>בריפים שעדיין באיחור</span>
                      <b>{totals.overdue}</b>
                    </button>
                    <div>
                      <span>סבבים שאיחרו ביחס למועד הראשון שתועד</span>
                      <b>{totals.originalLate}</b>
                    </div>
                    <div>
                      <span>שינויי מועד בתקופה</span>
                      <b>{rows.reduce((e, t) => e + t.deadlineChanges, 0)}</b>
                    </div>
                  </div>
                  <p className="stats-note">
                    מסירה היא סיכום הביצוע והעברתו מהטראפיק לניהול הלקוח. המועד הראשי הוא המועד שהיה בתוקף בעת
                    המסירה; שינוי מועד אינו מוחק את התיעוד הקודם.
                  </p>
                </Panel>
                <Panel title="השלמות, סבבי המשך והקפאות">
                  <Bars
                    of={rows.length}
                    items={[
                      {
                        id: 'returned',
                        label: 'בריפים שהוחזרו להשלמות',
                        value: totals.returned,
                        color: '#F7B9F1',
                      },
                      {
                        id: 'followup',
                        label: 'בריפים בסבב שני ומעלה',
                        value: rows.filter((e) => e.state.round > 1).length,
                        color: '#8B7CF6',
                      },
                      {
                        id: 'frozen',
                        label: 'בריפים ששהו בהקפאה',
                        value: rows.filter((e) => e.phaseHours.frozen > 0).length,
                        color: '#a5becd',
                      },
                    ]}
                    onSelect={drill}
                  />
                  <Ring
                    items={[
                      {
                        label: 'שעות בסבב ראשון',
                        value: totals.hours - totals.roundHours,
                        color: '#8B7CF6',
                      },
                      {
                        label: 'שעות בסבבי המשך',
                        value: totals.roundHours,
                        color: '#acd36f',
                      },
                    ]}
                    center={pct(totals.hours ? totals.roundHours / totals.hours : null)}
                    caption="בסבבי המשך"
                  />
                  <DataDetails label="פירוט הסבבים וההשלמות">
                    <div className="stats-process-facts">
                      <button onClick={() => drill('returned')}>
                        <span>בריפים שהוחזרו להשלמות</span>
                        <b>{totals.returned}</b>
                      </button>
                      <div>
                        <span>מספר החזרות כולל</span>
                        <b>{totals.returns}</b>
                      </div>
                      <button onClick={() => drill('followup')}>
                        <span>בריפים שהגיעו לסבב שני ומעלה</span>
                        <b>{rows.filter((e) => e.state.round > 1).length}</b>
                      </button>
                      <div>
                        <span>שעות בסבבי המשך</span>
                        <b>{hours(totals.roundHours)}</b>
                      </div>
                      <button onClick={() => drill('frozen')}>
                        <span>בריפים ששהו בהקפאה בתקופה</span>
                        <b>{rows.filter((e) => e.phaseHours.frozen > 0).length}</b>
                      </button>
                    </div>
                  </DataDetails>
                  <p className="stats-note">
                    החזרה להשלמות היא השלמת הבריף לפני אישורו או השלמת עדכון. סבב המשך הוא שלב נוסף בביצוע;
                    אלו שני מדדים נפרדים.
                  </p>
                </Panel>
                <Panel title="משך השהייה בכל שלב">
                  <Bars
                    items={phases.map((p) => ({
                      id: p.phase,
                      label: p.label,
                      value: p.average,
                      detail: p.count + ' בריפים',
                    }))}
                    suffix=" שעות"
                  />
                  <p className="stats-note">ממוצע שעות שהייה לבריף בכל שלב.</p>
                  <DataDetails>
                    <StatsTable headers={['שלב', 'בריפים', 'שעות מצטברות', 'ממוצע לבריף']}>
                      {phases.map((p) => (
                        <TableRow key={p.phase}>
                          <TableCell>{p.label}</TableCell>
                          <TableCell>{p.count}</TableCell>
                          <TableCell>{num(p.hours)}</TableCell>
                          <TableCell>
                            {num(p.average)}
                            {' שעות'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </StatsTable>
                  </DataDetails>
                </Panel>
              </div>
            </TabsContent>
            <TabsContent value="response">
              <ResponseOutliers result={result} />
              <ResponseStatistics result={result} data={data} onBrief={setDetail} />
            </TabsContent>
            <TabsContent value="briefs">
              <div className="stats-subcontrols">
                <label className="stats-query">
                  {__jsx(Search, {
                    size: 16,
                  })}
                  <Input
                    aria-label="חיפוש בנתוני בריפים"
                    placeholder="לקוח, שם או מספר בריף"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <label>
                  התמקדות
                  <MenuSelect value={briefFocus} onChange={(e) => setBriefFocus(e.target.value)}>
                    <option value="all">כל הבריפים</option>
                    <option value="late">בריפים שאיחרו</option>
                    <option value="returned">הוחזרו להשלמות</option>
                    <option value="followup">סבבי המשך</option>
                    <option value="frozen">שהו בהקפאה</option>
                    <option value="missing">ללא זמן מתועד</option>
                  </MenuSelect>
                </label>
                <label>
                  סידור
                  <MenuSelect value={briefSort} onChange={(e) => setBriefSort(e.target.value)}>
                    <option value="hours">הכי הרבה זמן עבודה</option>
                    <option value="rounds">הכי הרבה סבבים</option>
                    <option value="returns">הכי הרבה החזרות</option>
                  </MenuSelect>
                </label>
              </div>
              <LifecyclePanels
                result={{
                  ...result,
                  rows: filteredRows,
                }}
              />
              <Panel
                title={'משאבים לבריף · ' + filteredRows.length}
                note="עשרת הבריפים הבולטים לפי הסידור שנבחר. לחיצה פותחת את הזמן של כל בעלי התפקיד, הסבבים ורצף הטיפול."
              >
                <Bars
                  compact
                  items={filteredRows.slice(0, 10).map((e) => ({
                    id: String(e.brief.id),
                    label: title(e),
                    value:
                      briefSort === 'rounds'
                        ? e.state.round
                        : briefSort === 'returns'
                          ? e.returns
                          : e.slices.length
                            ? e.hours
                            : null,
                    detail: 'סבב ' + e.state.round,
                  }))}
                  suffix={briefSort === 'hours' ? ' שעות' : briefSort === 'rounds' ? ' סבבים' : ' החזרות'}
                  onSelect={(e) => setDetail(Number(e))}
                />
                {!filteredRows.length && <Empty />}
              </Panel>
            </TabsContent>
            <TabsContent value="trends">
              <Panel title="תנועת בריפים יומית">
                <DailyActivityChart rows={dailyActivity(rows, result.start, result.end)} />
              </Panel>
              <div className="stats-subcontrols">
                <label>
                  רזולוציה
                  <MenuSelect value={group} onChange={(e) => setGroup(e.target.value)}>
                    <option value="day">לפי יום</option>
                    <option value="month">לפי חודש</option>
                  </MenuSelect>
                </label>
                <p>מגמות באותה תקופה ובאותם לקוחות, צוותים וסוגי בריף שנבחרו למעלה.</p>
              </div>
              <div className="stats-grid">
                <Panel title="שעות עבודה">
                  <SparkChart rows={result.trend} metric="hours" group={group} />
                </Panel>
                <Panel title="סבבים שנמסרו">
                  <SparkChart rows={result.trend} metric="delivered" group={group} />
                </Panel>
                <Panel title="החזרות להשלמות">
                  <SparkChart rows={result.trend} metric="returns" group={group} />
                </Panel>
                <Panel title="נתוני המגמה">
                  <DataDetails label="נתוני המגמה">
                    <StatsTable headers={['תקופה', 'שעות', 'סבבים שנמסרו', 'החזרות']}>
                      {aggregateTrend(result.trend, group).map((e) => (
                        <TableRow key={e.date}>
                          <TableCell>
                            <bdi>
                              {group === 'day'
                                ? date(e.date + 'T12:00:00')
                                : e.date.slice(5) + '/' + e.date.slice(0, 4)}
                            </bdi>
                          </TableCell>
                          <TableCell>{hours(e.hours)}</TableCell>
                          <TableCell>{e.delivered}</TableCell>
                          <TableCell>{e.returns}</TableCell>
                        </TableRow>
                      ))}
                    </StatsTable>
                  </DataDetails>
                </Panel>
              </div>
            </TabsContent>
          </div>
        </Tabs>
        {pane !== 'individual' && (
          <StatisticsAdvice result={result} pane={pane} role={role} onBrief={setDetail} onPane={setPane} />
        )}{' '}
        {detail !== null && allClientResult.rows.find((e) => e.brief.id === detail) && (
          <BriefStatsDetail
            row={allClientResult.rows.find((e) => e.brief.id === detail)}
            mode={mode}
            start={result.start}
            end={result.end}
            onClose={() => setDetail(null)}
          />
        )}
      </div>
    </StatisticsWorkspace>
  );
}

export function BriefStatsDetail({ row, mode: mode, onClose: onClose }) {
  let people = [...new Set(row.slices.map((e) => e.memberId))],
    rounds = [...new Set(row.slices.map((e) => e.round))].sort((e, b) => e - b);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="stats-detail" dir="rtl">
        <DialogTitle>{title(row)}</DialogTitle>
        <DialogDescription>
          {'ניתוח סטטיסטי · '}
          {DEPTS[row.brief.department]}
          {' · '}
          {mode === 'demo' ? 'נתוני המחשה פיקטיביים' : 'תיעוד בדמו'}
        </DialogDescription>
        <div className="stats-detail-scroll">
          <div className="stats-detail-kpis">
            <div>
              <strong>{hours(row.hours)}</strong>
              <span>שעות צוות בתקופה</span>
            </div>
            <div>
              <strong>{hours(row.roundHours)}</strong>
              <span>שעות בסבבי המשך</span>
            </div>
            <div>
              <strong>{row.returns}</strong>
              <span>החזרות להשלמות</span>
            </div>
          </div>
          <h3>חלוקת זמן לפי בעל תפקיד</h3>
          <Bars
            items={people.map((t) => {
              let mine = row.slices.filter((e) => e.memberId === t);
              return {
                id: t,
                label: mine[0].name,
                value: mine.reduce((e, t) => e + t.hours, 0),
                detail: [...new Set(mine.flatMap((e) => e.roles))].join(' · '),
              };
            })}
            suffix=" שעות"
          />
          <h3>חלוקת הזמן בין הסבבים</h3>
          <Bars
            items={rounds.map((round) => ({
              id: String(round),
              label: 'סבב ' + round,
              value: row.slices.filter((e) => e.round === round).reduce((sum, t) => sum + t.hours, 0),
            }))}
            suffix=" שעות"
          />
          <h3>שהייה בשלבי התהליך</h3>
          <Bars
            items={Object.entries(row.phaseHours)
              .filter(([, e]) => e > 0)
              .map(([e, t]) => ({
                id: e,
                label: PHASES[e],
                value: t,
              }))}
            suffix=" שעות"
          />
          <p className="stats-note">זמני השהייה קלנדריים ואינם שעות עבודה פעילות.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ResponseStatistics({ result: result, data: data, onBrief }) {
  let [kind, setKind] = useState('all'),
    [person, setPerson] = useState('all'),
    [threshold, setThreshold] = useState(24),
    [statistic, setStatistic] = useState('mean'),
    all = analyzeResponses(result),
    analysis = analyzeResponses(result, kind, person, threshold),
    options = [
      ...new Map(
        all.groups.map((g) => [
          g.personId,
          {
            id: g.personId,
            name: g.name,
          },
        ]),
      ).values(),
    ],
    kinds = Object.entries(RESPONSE_KINDS).map(([t, n]) => ({
      id: t,
      label: n,
      value: analyzeResponses(result, t),
    })),
    accounts = data.organization.users
      .filter((e) => e.role === 'account')
      .map((t) => {
        let items = result.rows.filter((e) => (e.brief.accountId || 'account') === t.id),
          requests = all.completed.filter(
            (e) => e.kind === 'traffic' && (e.brief.accountId || 'account') === t.id,
          ),
          returned = requests.filter((e) => e.decision === 'returned');
        return {
          id: t.id,
          name: t.name,
          briefs: items.length,
          returned: items.filter((e) => e.returns).length,
          returns: items.reduce((e, t) => e + t.returns, 0),
          reviewed: requests.length,
          rate: requests.length ? returned.length / requests.length : null,
        };
      })
      .filter((e) => e.briefs);
  return (
    <>
      <div className="stats-response-cards">
        {kinds.map((e) => (
          <button
            key={e.id}
            onClick={() => {
              (setKind(e.id), setPerson('all'));
            }}
            aria-pressed={kind === e.id}
          >
            <span>{e.label}</span>
            <strong>{e.value.stats.count ? elapsed(e.value.stats[statistic]) : '—'}</strong>
            <p>
              {statistic === 'mean' ? 'ממוצע' : statistic === 'median' ? 'חציון' : 'אחוזון 90'}
              {' · '}
              {e.value.stats.count}
              {' מקרים שטופלו · '}
              {e.value.pending.length}
              {' ממתינים'}
            </p>
          </button>
        ))}
      </div>
      <div className="stats-subcontrols">
        <label>
          שלב לבדיקה
          <MenuSelect
            value={kind}
            onChange={(e) => {
              (setKind(e.target.value), setPerson('all'));
            }}
          >
            <option value="all">כל השלבים</option>
            {Object.entries(RESPONSE_KINDS).map(([e, t]) => (
              <option key={e} value={e}>
                {t}
              </option>
            ))}
          </MenuSelect>
        </label>
        <label>
          בעל תפקיד
          <MenuSelect value={person} onChange={(e) => setPerson(e.target.value)}>
            <option value="all">כל בעלי התפקידים</option>
            {options.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </MenuSelect>
        </label>
        <label>
          סף להמתנה שכדאי לבדוק
          <MenuSelect value={threshold} onChange={(e) => setThreshold(Number(e.target.value))}>
            {[4, 8, 24, 48, 72].map((e) => (
              <option key={e} value={e}>
                {e}
                {' שעות'}
              </option>
            ))}
          </MenuSelect>
        </label>
        <p>סף לצורך הניתוח בלבד. אינו מועד הגשה או התחייבות לזמן תגובה.</p>
      </div>
      <div className="stats-grid">
        <Panel
          title="זמני טיפול לפי בעל תפקיד"
          wide
          note="זמן שחלף עד פעולה, כולל המתנה. רק מקרים שהסתיימו בתקופה עם התחלה ידועה; מקרים פתוחים מוצגים בנפרד."
        >
          <div className="stats-statistic-picker" role="group" aria-label="מדד זמני הטיפול">
            {[
              {
                key: 'mean',
                label: 'ממוצע',
              },
              {
                key: 'median',
                label: 'חציון',
              },
              {
                key: 'p90',
                label: 'אחוזון 90',
              },
            ].map((item) => (
              <button
                key={item.key}
                aria-pressed={statistic === item.key}
                onClick={() => setStatistic(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="stats-metric-explanation">
            {statistic === 'mean'
              ? 'סך זמני הטיפול חלקי מספר המקרים שטופלו. מקרים חריגים יכולים להעלות את הממוצע.'
              : statistic === 'median'
                ? 'זמן הטיפול האמצעי: מחצית מהמקרים טופלו בזמן קצר יותר ומחצית בזמן ארוך יותר.'
                : 'הזמן שעד אליו הסתיימו 90% מהמקרים שטופלו; עוזר לזהות גם את המקרים האיטיים יותר.'}
          </p>
          <Bars
            items={analysis.groups
              .filter((g) => g.stats.count)
              .map((g) => ({
                id: g.key,
                label: g.name,
                detail:
                  RESPONSE_KINDS[g.kind] +
                  ' · ' +
                  (g.stats.count === 1 ? 'מקרה אחד' : g.stats.count + ' מקרים'),
                value: g.stats[statistic],
                color: statistic === 'mean' ? '#8B7CF6' : statistic === 'median' ? '#9cc768' : '#b494d3',
              }))}
            formatValue={elapsed}
            onSelect={(e) => {
              let g = analysis.groups.find((t) => t.key === e);
              (setPerson(g.personId), setKind(g.kind));
            }}
          />
          <DataDetails>
            <StatsTable
              headers={[
                'סוג טיפול',
                'אחראי',
                'טופלו',
                'ממוצע שעות',
                'חציון שעות',
                'אחוזון 90 שעות',
                'ממתינים',
                'ההמתנה הארוכה שעות',
              ]}
            >
              {analysis.groups.map((g) => (
                <TableRow key={g.key}>
                  <TableCell>{RESPONSE_KINDS[g.kind]}</TableCell>
                  <TableCell>
                    <button
                      className="text-link"
                      onClick={() => {
                        (setPerson(g.personId), setKind(g.kind));
                      }}
                    >
                      {g.name}
                    </button>
                    <small>{g.role}</small>
                  </TableCell>
                  <TableCell>
                    {g.stats.count}
                    {g.stats.count > 0 && g.stats.count < 3 && (
                      <small className="stats-small-sample">מדגם קטן</small>
                    )}
                  </TableCell>
                  <TableCell>{g.stats.count ? num(g.stats.mean) : '—'}</TableCell>
                  <TableCell>{g.stats.count ? num(g.stats.median) : '—'}</TableCell>
                  <TableCell>{g.stats.count ? num(g.stats.p90) : '—'}</TableCell>
                  <TableCell>{g.pending}</TableCell>
                  <TableCell>{g.pending ? num(g.oldest) : '—'}</TableCell>
                </TableRow>
              ))}
            </StatsTable>
          </DataDetails>
          {!analysis.groups.length && <Empty />}
          <p className="stats-note">
            אחוזון 90: תשעה מכל עשרה מקרים הסתיימו בתוך הזמן הזה או פחות. הזמנים קלנדריים, כולל לילות וסופי
            שבוע. משך טיפול יכול לכלול המתנה ללקוח או לגורם נוסף.
          </p>
          <p className="stats-note">{ACCOUNT_RESPONSE_NOTE}</p>
        </Panel>
        <Panel
          title={'המתנות שחורגות מ-' + threshold + ' שעות'}
          wide
          note="מספר בקשות פתוחות שחורגות מהסף, לפי סוג טיפול"
        >
          <Bars
            items={Object.entries(RESPONSE_KINDS).map(([e, t]) => ({
              id: e,
              label: t,
              value: analysis.late.filter((t) => t.kind === e).length,
              valueLabel: shareLabel(
                analysis.late.filter((t) => t.kind === e).length,
                analysis.pending.length,
                'בקשות',
              ),
              detail: 'מתוך ' + analysis.pending.length + ' בקשות פתוחות',
            }))}
          />
          <p className="stats-note">
            {analysis.late.length}
            {' בקשות חורגות מתוך '}
            {analysis.pending.length}
            {' פתוחות.'}
          </p>
        </Panel>
        <Panel
          title="החזרות להשלמות לפי תקציבאות"
          wide
          note="אינדיקציה לבדיקת הבהירות והשלמות של הבריפים, ולהדרכה ממוקדת במידת הצורך."
        >
          <div className="stats-mini-grid">
            <div>
              <h4>בריפים שהוחזרו להשלמות</h4>
              <Bars
                items={accounts.map((e) => ({
                  id: e.id,
                  label: e.name,
                  value: e.returned,
                  valueLabel: shareLabel(e.returned, e.briefs),
                  detail: e.briefs + ' בריפים בתקופה',
                }))}
              />
            </div>
            <div>
              <h4>אחוז ההחזרות מתוך החלטות הטראפיק</h4>
              <Bars
                items={accounts.map((e) => ({
                  id: e.id,
                  label: e.name,
                  value: e.rate === null ? null : e.rate * 100,
                  detail: e.reviewed + ' בקשות שנבדקו',
                }))}
                suffix="%"
                maxValue={100}
              />
            </div>
          </div>
          <DataDetails>
            <StatsTable
              headers={[
                'תקציבאי',
                'בריפים בתקופה',
                'בריפים שהוחזרו',
                'החזרות בסך הכול',
                'בקשות שנבדקו ע״י טראפיק',
                'מתוכן הוחזרו',
              ]}
            >
              {accounts.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{e.name}</TableCell>
                  <TableCell>{e.briefs}</TableCell>
                  <TableCell>{e.returned}</TableCell>
                  <TableCell>{e.returns}</TableCell>
                  <TableCell>{e.reviewed}</TableCell>
                  <TableCell>{pct(e.rate)}</TableCell>
                </TableRow>
              ))}
            </StatsTable>
          </DataDetails>
          <p className="stats-note">
            אחוז ההחזרות מחושב מתוך בקשות שהתקבלה לגביהן החלטת טראפיק בתקופה, כולל הגשות חוזרות. האחריות מוצגת
            לפי ניהול הלקוח הנוכחי; החזרה יכולה לנבוע גם מחומר או מהנחיה שחסרו אצל הלקוח.
          </p>
        </Panel>
        <Panel title="מה בדיוק מפעיל ועוצר את המדידה?" wide>
          <div className="stats-response-definitions">
            {[
              ['טראפיק', 'שליחת בריף או עדכון לאישור', 'אישור או החזרה להשלמות'],
              ['תקציבאית', 'קבלת סיכום ביצוע מהטראפיק', 'סגירה סופית או פתיחת סבב המשך'],
              ['גורם מאשר', 'שליחת תוצרים לבדיקה', 'אישור או החזרה לתיקונים'],
              ['סיכום ומסירה', 'כל אנשי הביצוע מסמנים סיום', 'הטראפיק מסכמת ומעבירה לניהול הלקוח'],
              ['הודעה אישית', 'שליחת הודעה להתייחסות לנמען', 'תשובה מקושרת או סימון ״טופל״ בידי הנמען'],
            ].map(([e, start, end]) => (
              <div key={e}>
                <strong>{e}</strong>
                <span>{start}</span>
                <ArrowLeft size={16} />
                <span>{end}</span>
              </div>
            ))}
          </div>
          <p className="stats-note">
            {
              'תיעוד חי של אישור תוצרים מבוסס על טופס האישור הקיים בסטודיו. בתרחיש ההמחשה מופיעים גם מאשרים נוספים. הודעות לכל הצ׳אט, הודעות מערכת וסיכומי סבבים אינם בקשות אישיות. ביטול או העברת אחריות אינם נחשבים לתגובה. '
            }
            {analysis.unknown > 0 ? analysis.unknown + ' מקרים עם התחלה חסרה הושמטו מממוצעי התגובה.' : ''}
          </p>
        </Panel>
      </div>
    </>
  );
}

export function StatisticsAdvice({
  result: result,
  pane: pane,
  role: role,
  onBrief: onBrief,
  onPane: onPane,
}) {
  let { rows: rows, clients: clients, people: people, totals: totals } = result;
  if (!rows.length) return null;
  let tips = [];
  totals.measurable >= 5 &&
    totals.onTime !== null &&
    totals.onTime >= 0.9 &&
    tips.push({
      title: 'נקודת חוזק · עמידה במועדים',
      finding: `${pct(totals.onTime)} מתוך ${totals.measurable} סבבים נמסרו בזמן בחיתוך הזה.`,
      action: 'כדאי לשמר את התיאום ואת ריכוז האישורים שאפשרו את המסירות בזמן.',
    });
  let largest = [...rows].filter((e) => e.hours > 0).sort((e, b) => b.hours - e.hours)[0],
    rounds = [...people]
      .filter((p) => p.role === role && p.briefs >= 3)
      .sort((e, b) => b.averageRounds - e.averageRounds)[0],
    topClient = [...clients].sort((e, b) => b.rounds - e.rounds)[0],
    slow = [...analyzeResponses(result).groups]
      .filter((g) => g.stats.count >= 3)
      .sort((e, b) => b.stats.mean - e.stats.mean)[0];
  return (
    pane === 'people' &&
      rounds &&
      tips.push({
        title: 'סבבים רבים יותר - שאלה לבדיקה',
        finding: `בבריפים שבהם ${isFemaleName(rounds.name) ? 'השתתפה' : 'השתתף'} ${rounds.name} נצפו ${num(rounds.averageRounds)} סבבים בממוצע, על בסיס ${rounds.briefs} בריפים.`,
        action:
          'בדקו את מטריצת הלקוח ובעל התפקיד: האם הדפוס מרוכז בלקוח אחד? השוו גם סוג בריף ותוצרים לפני החלטה על ליווי או שינוי שיבוץ.',
        button: 'לבדיקת הבריפים',
        click: () => onPane('briefs'),
      }),
    pane === 'clients' &&
      topClient &&
      tips.push({
        title: 'בדיקת תהליך העבודה מול הלקוח',
        finding: `${topClient.name}: ממוצע של ${num(topClient.rounds)} סבבים ב-${topClient.count} בריפים, עם ${num(topClient.hours)} שעות צוות.`,
        action:
          'כדאי לבדוק אם כיוון, היקף התוצרים וזהות המאשר אצל הלקוח נסגרים בתחילת העבודה, ואם ההערות מגיעות באופן מרוכז.',
      }),
    ['process', 'response'].includes(pane) &&
      slow &&
      tips.push({
        title: 'המתנה ממושכת שכדאי להבין',
        finding: `${RESPONSE_KINDS[slow.kind]} אצל ${slow.name}: ממוצע של ${num(slow.stats.mean)} שעות מתוך ${slow.stats.count === 1 ? 'מקרה אחד' : slow.stats.count + ' מקרים'} שטופלו. ${slow.pending} עדיין ממתינים.`,
        action:
          'בדקו אם הבקשות מגיעות עם כל החומרים, אם קיים עומס נקודתי ואם אפשר לקבוע חלונות אישור או גיבוי בעת היעדרות.',
        button: 'לזמני התגובה',
        click: () => onPane('response'),
      }),
    ['briefs', 'overview'].includes(pane) &&
      largest &&
      tips.push({
        title: 'בריף שכדאי לפרק לגורמים',
        finding: `${title(largest)} מרכז ${num(largest.hours)} שעות צוות בתקופה, מתוכן ${num(largest.roundHours)} בסבבי המשך.`,
        action:
          'פתחו את הפירוט והשוו לבריפים דומים. בדקו אם ההשקעה נובעת מהיקף העבודה, מסבבים נוספים או מהמתנה בין בעלי תפקידים.',
        button: 'לפירוט הבריף',
        click: () => onBrief(largest.brief.id),
      }),
    pane === 'trends' &&
      tips.push({
        title: 'בדיקת שינוי בתהליך לאורך זמן',
        finding: `בתקופה שנבחרה נמסרו ${totals.delivered} סבבים ונרשמו ${totals.returns} החזרות להשלמות.`,
        action:
          'אחרי שינוי בתבנית הבריף, בשיבוץ או בנוהל האישורים, השוו חלונות זמן דומים ואת אותו תמהיל לקוחות. ירידה במשך הטיפול לצד תפוקה יציבה תהיה אינדיקציה לשיפור.',
      }),
    tips.length ||
      tips.push({
        title: 'מתחילים מבדיקה ממוקדת',
        finding: `הבחירה כוללת ${rows.length} בריפים ו-${num(totals.hours)} שעות.`,
        action:
          'בחרו לקוח או מקצוע ובדקו יחד שעות, מספר סבבים וזמני המתנה. מדגם קטן משמש נקודת פתיחה לשיחה, ולא מסקנה על בעל תפקיד.',
      }),
    (
      <InsightRail>
        <section className="stats-advice">
          <header>
            <Info size={21} />
            <div>
              <h3>מה אפשר ללמוד מכאן?</h3>
              <p>ממצאים מהבחירה הנוכחית והצעות לבדיקה. הסיבה לדפוס דורשת בדיקה בבריפים.</p>
            </div>
          </header>
          <div>
            {tips.map((e) => (
              <article key={e.title}>
                <h4>{e.title}</h4>
                <p>{e.finding}</p>
                <div>
                  <strong>הצעה לשיפור או לבדיקה</strong>
                  <p>{e.action}</p>
                </div>
                {e.button && (
                  <button className="text-link" onClick={e.click}>
                    {e.button} <ArrowLeft size={14} />
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      </InsightRail>
    )
  );
}

export function ClientExplorer({ result: result, clients: clients, onBrief }) {
  let ranked = [...result.clients].sort((e, b) => b.count - e.count).map((e) => e.name),
    [client, setClient] = useState(ranked[0] || clients[0] || ''),
    [compare, setCompare] = useState(ranked.slice(0, 3)),
    [metric, setMetric] = useState(3),
    select = (e, name) =>
      setCompare((old) =>
        Array.from(
          {
            length: 3,
          },
          (_, i) => (i === e ? name : old[i] || ''),
        ),
      ),
    values = (name) => {
      let rows = result.rows.filter((e) => e.brief.client === name),
        timeRows = rows.filter((e) => e.slices.length),
        response = analyzeResponses({
          ...result,
          rows: rows,
        }),
        finishes = rows.flatMap((e) => e.finishes).filter((e) => Number.isFinite(Date.parse(e.deadline)));
      return {
        rows: rows,
        timeRows: timeRows,
        hours: rows.reduce((e, t) => e + t.hours, 0),
        followup: rows.reduce((e, t) => e + t.roundHours, 0),
        rounds: rows.length ? rows.reduce((e, t) => e + t.state.round, 0) / rows.length : 0,
        returns: rows.filter((e) => e.returns).length,
        late: rows.filter((e) => e.overdue || e.lateFinishes.length).length,
        onTime: finishes.length
          ? finishes.filter((e) => Date.parse(e.at) <= Date.parse(e.deadline)).length / finishes.length
          : null,
        lifecycle: response.lifecycleStats,
        wait: rows.reduce(
          (e, t) =>
            e + t.phaseHours.traffic + t.phaseHours.returned + t.phaseHours.approval + t.phaseHours.account,
          0,
        ),
      };
    },
    v = values(client),
    comparison = [...new Set(compare.filter(Boolean))].map((name) => ({
      name: name,
      ...values(name),
    }));
  new Set(v.timeRows.map((e) => e.brief.id)).size;
  let metrics = [
      {
        label: 'בריפים בתקופה',
        unit: '',
        value: (e) => e.rows.length,
      },
      {
        label: 'שעות צוות מצטברות',
        unit: ' שעות',
        value: (e) => (e.timeRows.length ? e.hours : null),
      },
      {
        label: 'בריפים עם תיעוד שעות',
        unit: '',
        value: (e) => e.timeRows.length,
      },
      {
        label: 'ממוצע שעות לבריף עם תיעוד',
        unit: ' שעות',
        value: (e) => (e.timeRows.length ? e.hours / e.timeRows.length : null),
      },
      {
        label: 'ממוצע סבבים לבריף',
        unit: '',
        value: (e) => (e.rows.length ? e.rounds : null),
      },
      {
        label: 'חלק הזמן בסבבי המשך',
        unit: '%',
        value: (e) => (e.hours ? (e.followup / e.hours) * 100 : null),
      },
      {
        label: 'עמידה במועד מסירת סבב',
        unit: '%',
        value: (e) => (e.onTime === null ? null : e.onTime * 100),
      },
      {
        label: 'בריפים שהוחזרו להשלמות',
        unit: '',
        value: (e) => e.returns,
      },
      {
        label: 'בריפים שאיחרו',
        unit: '',
        value: (e) => e.late,
      },
      {
        label: 'ממוצע ימים מיצירה לסגירה',
        unit: ' ימים',
        value: (e) => (e.lifecycle.count ? e.lifecycle.mean / 24 : null),
      },
      {
        label: 'שעות שהייה באישור / השלמות / תקציבאות',
        unit: ' שעות',
        value: (e) => (e.rows.length ? e.wait : null),
      },
    ],
    clientColors = ['#8B7CF6', '#9acb65', '#b799d5'],
    plot = (m) => (
      <Bars
        items={comparison.map((t, n) => ({
          id: t.name,
          label: t.name,
          value: m.value(t),
          color: clientColors[n],
          detail:
            metric === 9
              ? t.lifecycle.count + ' בריפים עם תיעוד מלא'
              : t.rows.length + ' בריפים · ' + t.timeRows.length + ' עם תיעוד שעות',
        }))}
        suffix={m.unit}
        maxValue={m.unit === '%' ? 100 : void 0}
        onSelect={(name) => {
          setClient(name);
        }}
      />
    );
  return (
    <div className="stats-client-explorer">
      <section className="stats-client-card">
        <header>
          <div>
            <span className="stats-eyebrow">מבט על לקוח</span>
            <h3>{client || 'בחירת לקוח'}</h3>
          </div>
          <label>
            החלפת לקוח
            <MenuSelect
              aria-label="לקוח בכרטיס הניתוח"
              value={client}
              onChange={(e) => {
                setClient(e.target.value);
              }}
            >
              {clients.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </MenuSelect>
          </label>
        </header>
        <p className="stats-note">התקופה וחיתוכי הצוות וסוג הבריף נשמרים. בחירת הלקוח בכרטיס עצמאית.</p>
        <div className="stats-client-kpis">
          <div>
            <strong>{v.rows.length}</strong>
            <span>בריפים בתקופה</span>
          </div>
          <div>
            <strong>{hours(v.hours)}</strong>
            <span>שעות צוות</span>
          </div>
          <div>
            <strong>{v.rows.length ? num(v.rounds) : '—'}</strong>
            <span>סבבים בממוצע</span>
          </div>
          <div>
            <strong>{pct(v.onTime)}</strong>
            <span>מסירה בזמן</span>
          </div>
        </div>
        <div className="stats-client-detail-grid">
          <div>
            <h4>סבב הבריפים</h4>
            <Bars
              of="sum"
              items={[1, 2, 3].map((e) => ({
                id: String(e),
                label: e === 3 ? 'סבב 3 ומעלה' : 'סבב ' + e,
                value: v.rows.filter((t) => (e === 3 ? t.state.round >= 3 : t.state.round === e)).length,
              }))}
            />
          </div>
          <div>
            <h4>חלוקת השעות בצוות</h4>
            <Bars
              items={[...new Set(v.rows.flatMap((e) => e.slices.map((e) => e.memberId)))].map((e) => {
                let slices = v.rows.flatMap((e) => e.slices).filter((t) => t.memberId === e);
                return {
                  id: e,
                  label: slices[0].name,
                  value: slices.reduce((e, t) => e + t.hours, 0),
                };
              })}
              suffix=" שעות"
            />
          </div>
        </div>
        <div className="stats-client-finding">
          <strong>נקודת בדיקה ללקוח</strong>
          <p>
            {v.rows.length
              ? `${v.returns} בריפים הוחזרו להשלמות; ${pct(v.hours ? v.followup / v.hours : null)} מהשעות הושקעו בסבבי המשך. `
              : 'אין בריפים ללקוח בטווח ובחיתוכים שנבחרו. '}
            {v.rows.length
              ? 'אם הדפוס חוזר, כדאי לבחון את בהירות ההנחיות, ריכוז ההערות והאישור על הכיוון לפני הרחבת הביצוע.'
              : ''}
          </p>
        </div>
      </section>
      <Panel
        title="השוואת לקוחות זה לצד זה"
        note="עד שלושה לקוחות באותה תקופה ובאותם חיתוכים. אפשר להחליף כל לקוח בנפרד."
      >
        <div className="stats-compare-selects">
          {[0, 1, 2].map((e) => (
            <label key={e}>
              {'לקוח '}
              {e + 1}
              <MenuSelect
                aria-label={'לקוח להשוואה ' + (e + 1)}
                value={compare[e] || ''}
                onChange={(t) => select(e, t.target.value)}
              >
                <option value="">ללא לקוח</option>
                {clients.map((t) => (
                  <option key={t} disabled={compare.some((name, r) => r !== e && name === t)}>
                    {t}
                  </option>
                ))}
              </MenuSelect>
            </label>
          ))}
        </div>
        <div className="stats-subcontrols">
          <label>
            מדד להשוואת לקוחות
            <MenuSelect value={metric} onChange={(e) => setMetric(Number(e.target.value))}>
              {metrics.map((m, t) => (
                <option key={m.label} value={t}>
                  {m.label}
                </option>
              ))}
            </MenuSelect>
          </label>
        </div>
        <div className="stats-client-main-chart">
          <h4>{metrics[metric].label}</h4>
          {plot(metrics[metric])}
        </div>
        <div className="stats-client-mini-charts">
          {[0, 4, 6]
            .filter((e) => e !== metric)
            .map((e) => (
              <div key={e}>
                <h4>{metrics[e].label}</h4>
                {plot(metrics[e])}
              </div>
            ))}
        </div>
        <DataDetails label="כל מדדי ההשוואה בטבלה">
          <StatsTable headers={['מדד', ...comparison.map((e) => e.name)]}>
            {metrics.map((m) => (
              <TableRow key={m.label}>
                <TableCell>{m.label}</TableCell>
                {comparison.map((t) => (
                  <TableCell key={t.name}>{m.value(t) === null ? '—' : num(m.value(t)) + m.unit}</TableCell>
                ))}
              </TableRow>
            ))}
          </StatsTable>
        </DataDetails>
        <p className="stats-note">
          כדי לבחון צריכת משאבים, התחילו משעות לבריף ותמהיל הסבבים ולא רק מסך השעות. השוואה הוגנת דורשת גם
          היקף תוצרים ומורכבות; אלה עדיין אינם מדדים מובנים בדמו.
        </p>
      </Panel>
    </div>
  );
}

export function AskStatistics({
  data: data,
  store: store,
  clock: clock,
  mode: mode,
  resultsHost: resultsHost,
  compact = false,
}) {
  let [text, setText] = useState(''),
    [query, setQuery] = useState(null),
    [queryGroup, setQueryGroup] = useState(null),
    [show, setShow] = useState(false),
    [detail, setDetail] = useState(null),
    answer = query?.ok ? buildAnalytics(data, store, query.filters, clock) : null,
    v = query?.ok
      ? {
          briefs: 'מספר בריפים',
          hours: 'שעות עבודה',
          rounds: 'ממוצע סבבים לבריף',
          returns: 'בריפים שהוחזרו',
          late: 'בריפים שאיחרו',
        }[query.metric]
      : '',
    y = (rows) =>
      query?.ok
        ? query.metric === 'hours'
          ? rows.reduce((e, t) => e + t.hours, 0)
          : query.metric === 'rounds'
            ? rows.reduce((e, t) => e + t.state.round, 0) / (rows.length || 1)
            : query.metric === 'returns'
              ? rows.filter((e) => e.returns).length
              : query.metric === 'late'
                ? rows.filter((e) => e.overdue || e.lateFinishes.length).length
                : rows.length
        : 0,
    table = [];
  if (
    query?.ok &&
    answer &&
    (query.group === 'client' &&
      (table = [...new Set(answer.rows.map((e) => e.brief.client))].map((name) => {
        let briefs = answer.rows.filter((t) => t.brief.client === name);
        return {
          name: name,
          value: y(briefs),
          briefs: briefs,
        };
      })),
    query.group === 'brief' &&
      (table = Object.entries(DEPTS)
        .filter(([e]) => e !== 'combined')
        .map(([e, name]) => {
          let briefs = answer.rows.filter((t) => t.brief.department === e);
          return {
            name: name,
            value: y(briefs),
            briefs: briefs,
          };
        })),
    query.group === 'person' &&
      (table = answer.people
        .filter((p) => p.briefs)
        .map((p) => ({
          name: p.name,
          value: query.metric === 'hours' ? p.hours : query.metric === 'rounds' ? p.averageRounds : p.briefs,
          briefs: answer.rows.filter((t) => t.slices.some((t) => t.memberId === p.id)),
        }))),
    query.group === 'day' || query.group === 'month')
  ) {
    let slices = answer.rows.flatMap((e) => e.slices);
    table = [...new Set(slices.map((e) => (query.group === 'month' ? e.day.slice(0, 7) : e.day)))].map(
      (key) => {
        let mine = slices.filter((e) => (query.group === 'month' ? e.day.startsWith(key) : e.day === key)),
          ids = new Set(mine.map((e) => e.briefId));
        return {
          name: query.group === 'month' ? key : date(key + 'T12:00:00'),
          value: query.metric === 'hours' ? mine.reduce((e, t) => e + t.hours, 0) : ids.size,
          briefs: answer.rows.filter((e) => ids.has(e.brief.id)),
        };
      },
    );
  }
  let examples = [
      'פילוח הבריפים שיניב אשואל עבד עליהם בחודש האחרון לפי לקוחות',
      'שעות עבודה לפי בעלי תפקיד בחודש האחרון',
      'בריפים שהוחזרו להשלמות לפי לקוחות בחודש האחרון',
    ],
    queryResult = (
      <>
        {query && !query.ok && (
          <p className="stats-query-error" role="status">
            {query.message}
          </p>
        )}
        {query?.ok && answer && (
          <div className="stats-query-answer">
            <header>
              <div>
                <h4>
                  {v}
                  {' · '}
                  {query.group === 'client'
                    ? 'לפי לקוח'
                    : query.group === 'person'
                      ? 'לפי בעל תפקיד'
                      : query.group === 'day'
                        ? 'לפי יום'
                        : query.group === 'month'
                          ? 'לפי חודש'
                          : 'לפי סוג בריף'}
                </h4>
                <p>{query.description.join(' · ')}</p>
                <small>
                  {query.filters.from ? date(query.filters.from + 'T12:00:00') : 'תחילת התיעוד'}
                  {' עד '}
                  {date(query.filters.to + 'T12:00:00')}
                  {' · '}
                  {mode === 'demo' ? 'נתוני המחשה' : 'תיעוד הפעולות בדמו'}
                </small>
              </div>
              <button onClick={() => setQuery(null)}>סגירת התוצאה</button>
            </header>
            <Bars
              items={table.map((item, t) => ({
                id: String(t),
                label: item.name,
                value: item.value,
                detail: item.briefs.length + ' בריפים בחיתוך',
              }))}
              suffix={query.metric === 'hours' ? ' שעות' : ''}
            />
            {!table.length && (
              <Empty text="לא נמצא תיעוד מתאים לתקופה ולאדם או ללקוח שזוהו. אפשר לשנות את הבקשה." />
            )}
            <p className="stats-note">
              השאלה מפוענחת לפי התקופה והשיוכים שמוצגים כאן, בנפרד מפילטרי העמוד. בריף שטופל בידי כמה אנשים או
              בכמה ימים עשוי להופיע בכמה שורות.
            </p>
          </div>
        )}
      </>
    );
  return (
    <section className={'stats-ask' + (compact ? ' stats-ask-compact' : '')}>
      <header>
        <h3>
          {__jsx(Search, {
            size: 19,
          })}
          {' שאל את הנתונים'}
        </h3>
        <button onClick={() => setShow(!show)} aria-expanded={show}>
          {show ? 'סגירת הדוגמאות' : 'דוגמאות לבקשות'}
        </button>
      </header>
      <form
        onSubmit={(t) => {
          (t.preventDefault(),
            setQueryGroup(null),
            setShow(false),
            setQuery(interpretStatsQuery(text, data, new Date(clock))),
            resultsHost &&
              resultsHost.parentElement?.scrollTo({
                top: 0,
              }));
        }}
      >
        <Input
          aria-label="בקשה לניתוח נתונים"
          placeholder="למשל: הבריפים שיניב אשואל עבד עליהם בחודש האחרון, לפי לקוחות"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn dark" disabled={!text.trim()}>
          {'הצגת הפילוח '}
          <ArrowLeft size={15} />
        </button>
      </form>
      {show && (
        <div className="stats-ask-examples">
          {examples.map((example) => (
            <button key={example} onClick={() => setText(example)}>
              {example}
            </button>
          ))}
          <p>
            בדמו: זיהוי בקשות מובנות לכמויות, שעות וסבבים, לפי לקוח, בעל תפקיד, יום או חודש. ללא חיבור לשירות
            AI.
          </p>
        </div>
      )}
      {resultsHost ? createPortal(queryResult, resultsHost) : queryResult}
      {detail !== null && answer?.rows.find((e) => e.brief.id === detail) && (
        <BriefStatsDetail
          row={answer.rows.find((e) => e.brief.id === detail)}
          start={answer.start}
          end={answer.end}
          mode={mode}
          onClose={() => setDetail(null)}
        />
      )}
    </section>
  );
}

export function ProfileTimeline({ rows: rows, label: t, unit: unit }) {
  return rows.length ? (
    <ChartContainer
      className="stats-chart"
      config={{
        value: {
          label: t,
          color: '#8B7CF6',
        },
      }}
    >
      {__jsxs(AreaChart, {
        accessibilityLayer: true,
        data: rows,
        margin: {
          left: 0,
          right: 12,
          top: 12,
          bottom: 0,
        },
        children: [
          <CartesianGrid vertical={false} stroke="#e5ecef" />,
          <XAxis
            dataKey="date"
            tickFormatter={(v) => (v.length === 7 ? v.slice(5) + '/' + v.slice(0, 4) : date(v + 'T12:00:00'))}
            minTickGap={25}
            tickLine={false}
            axisLine={false}
          />,
          __jsx(YAxis, {
            width: 38,
            tickLine: false,
            axisLine: false,
            allowDecimals: unit !== '',
          }),
          __jsx(Area, {
            isAnimationActive: false,
            type: 'monotone',
            dataKey: 'value',
            fill: '#e1edfe',
            stroke: '#8B7CF6',
            strokeWidth: 2,
          }),
        ],
      })}
    </ChartContainer>
  ) : (
    <Empty />
  );
}

export function IndividualStatistics({
  data: data,
  store: store,
  filters: n,
  clock: clock,
  mode: mode,
  initialPerson: initialPerson,
  controlsHost: controlsHost,
  headingHost: headingHost,
  exportHost: exportHost,
}) {
  let [kind, setKind] = useState('person'),
    [person, setPerson] = useState(initialPerson || 'art'),
    [client, setClient] = useState('דנונה'),
    [clientLogoAsset, setClientLogoAsset] = useState('danone.png'),
    [group, setGroup] = useState('day'),
    [peerMetric, setPeerMetric] = useState('averageHours'),
    [responseMetric, setResponseMetric] = useState('mean'),
    [detail, setDetail] = useState(null),
    [focus, setFocus] = useState('all'),
    [pickerOpen, setPickerOpen] = useState(false),
    [pickerOffset, setPickerOffset] = useState({
      x: 0,
      y: 0,
    }),
    pickerDrag = useRef(null),
    movePicker = (event) => {
      let drag = pickerDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      let panel = event.currentTarget.closest('[data-slot="popover-content"]');
      if (!panel) return;
      let rect = panel.getBoundingClientRect(),
        dx = Math.max(12 - rect.left, Math.min(window.innerWidth - 12 - rect.right, event.clientX - drag.x)),
        dy = Math.max(12 - rect.top, Math.min(window.innerHeight - 12 - rect.bottom, event.clientY - drag.y));
      (setPickerOffset((offset) => ({
        x: offset.x + dx,
        y: offset.y + dy,
      })),
        (pickerDrag.current = {
          ...drag,
          x: drag.x + dx,
          y: drag.y + dy,
        }));
    },
    stopPickerDrag = (event) => {
      pickerDrag.current?.pointerId === event.pointerId &&
        ((pickerDrag.current = null),
        event.currentTarget.hasPointerCapture(event.pointerId) &&
          event.currentTarget.releasePointerCapture(event.pointerId));
    },
    {
      base: P,
      result: result,
      responses: responses,
      user: user,
      personal: personal,
    } = useMemo(
      () =>
        profileAnalytics(
          data,
          store,
          {
            ...n,
            focus: focus,
          },
          {
            kind: kind,
            id: kind === 'person' ? person : client,
          },
          clock,
        ),
      [data, store, n, focus, kind, person, client, clock],
    ),
    { rows: rows, totals: totals } = result,
    executor = kind === 'person' && !!user?.memberId && user.role !== 'studioManager',
    name = kind === 'client' ? client : user?.name || 'בחרו בעל תפקיד',
    role =
      kind === 'client'
        ? 'לקוח'
        : (user?.job && (value_16[user.job] || user.job)) || ORG_ROLES[user?.role || 'art'],
    timed = rows.filter((e) => e.slices.length),
    se = distribution(timed.map((e) => e.hours)),
    rounds = distribution(timed.map((e) => e.state.round)),
    users = data.organization.users.filter((e) => e.role !== 'admin'),
    clients = [
      ...new Set([
        ...data.organization.clients.filter((e) => e.active).map((e) => e.name),
        ...data.briefs.map((b) => b.client),
      ]),
    ].sort((e, b) => e.localeCompare(b, 'he')),
    peers = P.people.filter((p) => p.role === personal?.role && p.briefs > 0),
    peerMedian = distribution(peers.filter((p) => p.id !== user?.memberId).map((p) => p.averageHours)),
    byClient = result.clients
      .map((e) => ({
        ...e,
        timed: rows.filter((t) => t.brief.client === e.name && t.slices.length).length,
      }))
      .sort((e, b) => b.hours - e.hours),
    largest = byClient[0],
    selectedRows = rows
      .filter(
        (e) =>
          focus === 'all' ||
          (focus === 'late' && (e.overdue || e.lateFinishes.length)) ||
          (focus === 'returned' && e.returns > 0) ||
          (focus === 'followup' && e.state.round > 1),
      )
      .sort((e, b) => b.hours - e.hours),
    timelineMap = new Map();
  for (let day of result.trend) {
    let key = group === 'month' ? day.date.slice(0, 7) : day.date;
    timelineMap.has(key) ||
      timelineMap.set(key, {
        date: key,
        value: 0,
        briefs: new Set(),
      });
  }
  for (let e of rows)
    for (let t of e.slices) {
      let key = group === 'month' ? t.day.slice(0, 7) : t.day,
        bucket = timelineMap.get(key) || {
          date: key,
          value: 0,
          briefs: new Set(),
        };
      ((bucket.value += t.hours), bucket.briefs.add(e.brief.id), timelineMap.set(key, bucket));
    }
  let timeline = [...timelineMap.values()].sort((e, b) => e.date.localeCompare(b.date)),
    relevantResponseKinds =
      user && ['traffic', 'trafficManager'].includes(user.role)
        ? ['traffic', 'wrapup', 'message']
        : user && ['account', 'accountManager'].includes(user.role)
          ? ['account', 'message']
          : ['approval', 'message'],
    perKind = Object.entries(RESPONSE_KINDS)
      .filter(([e]) => kind === 'client' || relevantResponseKinds.includes(e))
      .map(([e, t]) => {
        let stats = distribution(responses.completed.filter((t) => t.kind === e).map((e) => e.hours));
        return {
          id: e,
          label: t,
          stats: mode === 'demo' && !stats.count ? illustrativeStats(String(user?.id || name) + e, e) : stats,
          pending: responses.pending.filter((t) => t.kind === e).length,
        };
      }),
    ve = analyzeResponses(result).lifecycleStats,
    exportProfile = () => [
      ['Briefly · ניתוח פרטני', name, role],
      ['מקור', mode === 'demo' ? 'נתוני המחשה פיקטיביים' : 'תיעוד הפעולות בדמו'],
      ['תקופה', n.from, n.to],
      ['התמקדות', focus],
      [],
      ['מספר בריף', 'לקוח', 'שם הבריף', 'סבב', 'שעות בתקופה', 'שעות בסבבי המשך', 'החזרות להשלמות', 'איחר'],
      ...selectedRows.map((e) => [
        displayBriefNumber(e.brief),
        e.brief.client,
        e.brief.title,
        e.state.round,
        e.hours,
        e.roundHours,
        e.returns,
        e.overdue || e.lateFinishes.length ? 'כן' : 'לא',
      ]),
    ],
    metricNames = {
      averageHours: 'ממוצע שעות לבריף',
      medianHours: 'חציון שעות לבריף',
      briefsPerDay: 'בריפים ליום עם פעילות',
      averageRounds: 'סבבים בבריפים שטופלו',
      hours: 'סך שעות בתקופה',
    },
    peerItems = executor
      ? peers.map((p) => ({
          id: p.id,
          label: p.name,
          value: p[peerMetric],
          color: p.id === user?.memberId ? '#8B7CF6' : '#b9cbd7',
          detail: p.briefs + ' בריפים · ' + p.activeDays + ' ימי פעילות',
        }))
      : kind === 'client'
        ? P.clients.map((e) => {
            let t = P.rows.filter((t) => t.brief.client === e.name && t.slices.length).length;
            return {
              id: e.name,
              label: e.name,
              value:
                peerMetric === 'averageRounds'
                  ? e.rounds
                  : peerMetric === 'hours'
                    ? e.hours
                    : t
                      ? e.hours / t
                      : null,
              color: e.name === client ? '#8B7CF6' : '#b9cbd7',
              detail: e.count + ' בריפים · ' + t + ' עם תיעוד שעות',
            };
          })
        : [],
    scopeText = executor
      ? 'זמן עבודה אישי'
      : kind === 'client'
        ? 'זמן הצוות שהושקע בלקוח'
        : 'זמן הצוות בבריפים שבאחריות',
    changePerson = (e) => {
      (setPerson(e), setFocus('all'), setDetail(null), setPeerMetric('averageHours'));
    },
    groups = [
      {
        name: 'טראפיק',
        roles: ['trafficManager', 'traffic'],
      },
      {
        name: 'תקציבאיות',
        roles: ['accountManager', 'account'],
      },
      {
        name: 'קריאייטיב',
        roles: ['art', 'copy', 'creativeDirector'],
      },
      {
        name: 'סטודיו',
        roles: ['studioManager', 'studio'],
      },
    ]
      .map((e) => ({
        name: e.name,
        users: users
          .filter((t) => e.roles.includes(t.role))
          .sort((t, b) => e.roles.indexOf(t.role) - e.roles.indexOf(b.role)),
      }))
      .filter((e) => e.users.length),
    clientLogos = CLIENT_LOGOS,
    logoChoices = [
      {
        client: 'בזק',
        file: 'bezeq.png',
      },
      {
        client: 'נובה מרקט',
        file: 'nova-market-light.png',
        variant: 'לוגו בהיר',
      },
      {
        client: 'פרונטו קפה',
        file: 'pronto-cafe.png',
        variant: 'לוגו צהוב',
      },
      {
        client: 'לוגיטק פתרונות',
        file: 'logitech.png',
      },
      {
        client: 'דנונה',
        file: 'danone.png',
      },
      {
        client: 'נובה מרקט',
        file: 'nova-market.png',
        variant: 'לוגו כהה',
      },
      {
        client: 'לומינה',
        file: 'lumina.png',
      },
      {
        client: 'פרונטו קפה',
        file: 'pronto-cafe-plain.png',
        variant: 'לוגו לבן',
      },
      {
        client: 'פלאפון',
        file: 'pelephone.png',
      },
      {
        client: 'דיסקונט',
        file: 'discount.png',
      },
      ...clients
        .filter((e) => !clientLogos[e])
        .map((e) => ({
          client: e,
          file: '',
        })),
    ].filter((choice) => clients.includes(choice.client)),
    clientBadge = (e, asset = clientLogos[e]) => (
      <span className="stats-client-logo" aria-hidden="true">
        {asset ? <img src={'./client-logos/' + asset} alt="" /> : <span>{e.slice(0, 2)}</span>}
      </span>
    ),
    profileAvatar =
      kind === 'client' ? (
        <span className="stats-profile-avatar stats-profile-client-logo">
          {clientBadge(client, clientLogoAsset || clientLogos[client])}
        </span>
      ) : (
        <UserAvatar id={person} name={name} className="stats-profile-avatar" />
      ),
    profilePicker = (
      <Popover
        open={pickerOpen}
        onOpenChange={(open) => {
          (setPickerOpen(open),
            (pickerDrag.current = null),
            setPickerOffset({
              x: 0,
              y: 0,
            }));
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            className="stats-profile-avatar-trigger"
            aria-label={(kind === 'person' ? 'בחירת בעל תפקיד' : 'בחירת לקוח') + ' · ' + name}
          >
            {profileAvatar}
          </button>
        </PopoverTrigger>
        <PopoverContent
          className={'stats-person-picker ' + (kind === 'client' ? 'stats-client-picker' : '')}
          align="start"
          side={kind === 'person' ? 'left' : 'bottom'}
          sideOffset={kind === 'person' ? 36 : 10}
          alignOffset={kind === 'person' ? -68 : 0}
          collisionPadding={12}
          dir="rtl"
          style={{
            translate: `${pickerOffset.x}px ${pickerOffset.y}px`,
          }}
        >
          <div
            className="stats-person-picker-head"
            onPointerDown={(event) => {
              event.target.closest('button') ||
                ((pickerDrag.current = {
                  pointerId: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                }),
                event.currentTarget.setPointerCapture(event.pointerId),
                event.preventDefault());
            }}
            onPointerMove={movePicker}
            onPointerUp={stopPickerDrag}
            onPointerCancel={stopPickerDrag}
          >
            <h2>{kind === 'person' ? 'בחירת בעל תפקיד לניתוח פרטני' : 'בחירת לקוח לניתוח פרטני'}</h2>
            <button
              type="button"
              className="stats-person-picker-close"
              aria-label="סגירת חלון הבחירה"
              onClick={() => setPickerOpen(false)}
            >
              {__jsx(XIcon, {
                size: 18,
              })}
            </button>
          </div>
          <div className="stats-person-picker-list">
            {kind === 'person' ? (
              <>
                {groups.map((e) => (
                  <section key={e.name}>
                    <h3>{e.name}</h3>
                    <div>
                      {e.users.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          className={person === e.id ? 'selected' : ''}
                          onClick={() => {
                            (changePerson(e.id), setPickerOpen(false));
                          }}
                        >
                          <UserAvatar id={e.id} name={e.name} />
                          <span>
                            <strong>{e.name}</strong>
                            <small>
                              {(e.job && (value_16[e.job] || e.job)) || ORG_ROLES[e.role]}
                              {e.active ? '' : ' · לא פעיל'}
                            </small>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </>
            ) : (
              <section className="stats-client-picker-grid">
                <div>
                  {logoChoices.map((choice) => (
                    <button
                      key={choice.client + choice.file}
                      type="button"
                      title={choice.client}
                      aria-label={
                        'בחירת לקוח ' +
                        choice.client +
                        ('variant' in choice && choice.variant ? ' - ' + choice.variant : '')
                      }
                      aria-pressed={client === choice.client && clientLogoAsset === choice.file}
                      className={
                        client === choice.client && clientLogoAsset === choice.file ? 'selected' : ''
                      }
                      onClick={() => {
                        (setClient(choice.client),
                          setClientLogoAsset(choice.file),
                          setFocus('all'),
                          setPickerOpen(false));
                      }}
                    >
                      {clientBadge(choice.client, choice.file)}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </PopoverContent>
      </Popover>
    ),
    profileControls = (
      <div className="stats-profile-controls">
        <div
          hidden={!!initialPerson}
          className="stats-statistic-picker"
          role="group"
          aria-label="סוג ניתוח פרטני"
        >
          <button
            aria-pressed={kind === 'person'}
            onClick={() => {
              (setKind('person'), setFocus('all'), setPeerMetric('averageHours'));
            }}
          >
            בעל תפקיד
          </button>
          <button
            aria-pressed={kind === 'client'}
            onClick={() => {
              (setKind('client'), setFocus('all'), setPeerMetric('averageHours'));
            }}
          >
            לקוח
          </button>
        </div>
        <label>
          התמקדות בפרופיל
          <MenuSelect value={focus} onChange={(e) => setFocus(e.target.value)}>
            <option value="all">כל הבריפים</option>
            <option value="late">בריפים שאיחרו</option>
            <option value="returned">הוחזרו להשלמות</option>
            <option value="followup">סבבי המשך</option>
          </MenuSelect>
        </label>
        <p>
          {'הניתוח משתמש בתקופה ובסוג הבריף שנבחרו. '}
          {initialPerson
            ? 'הנתונים מוצגים עבור בעל התפקיד שנבחר בארכיון.'
            : 'לחיצה על התמונה פותחת את בחירת בעל התפקיד או הלקוח.'}
        </p>
      </div>
    ),
    profileHeading = (
      <header className="stats-profile-heading">
        {initialPerson ? profileAvatar : profilePicker}
        <div className="stats-profile-identity">
          <div>
            <span className="stats-eyebrow">
              {'מבט פרטני · '}
              {role}
            </span>
            <h3>{name}</h3>
          </div>
          <p>
            {scopeText}
            {' · '}
            {n.from ? date(n.from + 'T12:00:00') : 'תחילת התיעוד'}–{date(n.to + 'T12:00:00')}
          </p>
        </div>
      </header>
    ),
    profileExport = <ExportButtons rows={exportProfile} title={'Briefly - ' + name} />;
  return (
    <div className="stats-profile">
      {controlsHost ? createPortal(profileControls, controlsHost) : profileControls}
      {headingHost ? createPortal(profileHeading, headingHost) : profileHeading}
      {exportHost ? createPortal(profileExport, exportHost) : profileExport}
      <div className="stats-kpis">
        {[
          {
            label: executor ? 'בריפים עם עבודה מתועדת' : 'בריפים בטיפול בתקופה',
            value: String(executor ? timed.length : rows.length),
            note: executor ? rows.length + ' בריפים קשורים בתקופה' : timed.length + ' עם תיעוד שעות',
          },
          {
            label: executor ? 'שעות עבודה אישיות' : 'שעות צוות מצטברות',
            value: hours(totals.hours),
            note: executor ? 'זמן בסטטוס עבודה' : 'זמן ביצוע של בעלי התפקיד בבריפים',
          },
          {
            label: 'ממוצע שעות לבריף',
            value: se.count ? num(se.mean) : '—',
            note: se.count + ' בריפים עם תיעוד זמן',
          },
          {
            label: executor ? 'בריפים ליום עם פעילות' : 'ימים בממוצע עד סגירה',
            value: executor
              ? personal?.activeDays
                ? num(personal.briefsPerDay)
                : '—'
              : ve.count
                ? num(ve.mean / 24)
                : '—',
            note: executor
              ? (personal?.activeDays || 0) + ' ימים עם עבודה מתועדת'
              : ve.count + ' בריפים שנסגרו עם תיעוד מלא',
          },
          {
            label: 'חציון שעות לבריף',
            value: se.count ? num(se.median) : '—',
            note: 'זמן הבריף האמצעי במדגם',
          },
          {
            label: 'סבבים בממוצע לבריף',
            value: executor
              ? rounds.count
                ? num(rounds.mean)
                : '—'
              : rows.length
                ? num(totals.rounds)
                : '—',
            note: executor ? 'הסבב שאליו הגיעו הבריפים שבהם עבד' : 'סבב הבריפים בסוף התקופה',
          },
        ].map((e) => (
          <div key={e.label} className="stats-profile-kpi">
            <span>{e.label}</span>
            <strong>{e.value}</strong>
            <small>{e.note}</small>
          </div>
        ))}
      </div>
      <InsightRail>
        <section className="stats-advice stats-profile-advice">
          <header>
            <Info size={21} />
            <div>
              <h3>
                {'מה אפשר ללמוד על '}
                {name}?
              </h3>
              <p>ממצאים מתוך הניתוח הפרטני והצעות לבדיקה.</p>
            </div>
          </header>
          <div>
            <article>
              <h4>{executor ? 'היכן מתרכזת העבודה' : 'תמהיל המשאבים'}</h4>
              <p>
                {executor && largest && totals.hours
                  ? `${largest.name} מרכז ${pct(largest.hours / totals.hours)} מהשעות: ${num(largest.hours)} שעות ב-${largest.timed} בריפים עם תיעוד.`
                  : `${timed.length} בריפים עם זמן מתועד, מתוך ${rows.length} בריפים בתקופה. ${num(totals.hours)} שעות צוות הצטברו בהם.`}
              </p>
              <div>
                <strong>כיוון לבדיקה</strong>
                <p>פתחו את הבריפים שצרכו הכי הרבה זמן ובדקו אם ההשקעה תואמת את היקף התוצרים והמורכבות.</p>
              </div>
            </article>
            <article>
              <h4>היקף העבודה בסבבי המשך</h4>
              <p>
                {pct(totals.hours ? totals.roundHours / totals.hours : null)}
                {' מהשעות היו בסבב שני ומעלה · '}
                {num(totals.roundHours)}
                {' שעות.'}
              </p>
              <div>
                <strong>כיוון לבדיקה</strong>
                <p>
                  בדקו אם הכיוון אושר לפני הרחבת הביצוע ואם ההערות מגיעות מרוכזות. מספר הסבבים לבדו אינו מראה
                  מי גרם לתיקונים.
                </p>
              </div>
            </article>
            <article>
              <h4>{executor ? 'השוואה לעמיתים באותו מקצוע' : 'המתנות לאורך הדרך'}</h4>
              <p>
                {executor
                  ? peerMedian.count && se.count
                    ? `${name}: ${num(se.mean)} שעות לבריף. חציון הממוצעים של ${peerMedian.count} עמיתים במקצוע: ${num(peerMedian.median)} שעות לבריף.`
                    : 'אין כרגע מדגם מספיק להשוואה בין עמיתים בתקופה הזו.'
                  : `${responses.stats.count} בקשות טופלו; ${responses.pending.length} עדיין ממתינות. חציון הטיפול: ${responses.stats.count ? num(responses.stats.median) + ' שעות' : 'טרם תועד'}.`}
              </p>
              <div>
                <strong>כיוון לבדיקה</strong>
                <p>
                  {executor
                    ? 'השוו לקוחות, סוגי בריף ומספר סבבים דומים. עומס ומורכבות משפיעים על הזמן, ולכן אין כאן דירוג איכות.'
                    : 'בדקו באיזה שלב ההמתנה מתרכזת והאם חלוקת אחריות או חלונות אישור קבועים יכולים לקצר אותה.'}
                </p>
              </div>
            </article>
          </div>
        </section>
      </InsightRail>
      <LifecyclePanels
        result={{
          ...result,
          rows: selectedRows,
        }}
      />
      <ResponseOutliers
        result={{
          ...result,
          rows: selectedRows,
        }}
        person={kind === 'person' ? person : 'all'}
      />
      <div className="stats-grid">
        <Panel
          title={kind === 'client' ? 'מי עבד על הלקוח?' : 'חלוקת העבודה לפי לקוח'}
          note={executor ? 'חלוקת השעות האישיות לפי לקוח' : 'שעות ביצוע של הצוות בתקופה'}
        >
          <Bars
            items={
              kind === 'client'
                ? result.people
                    .filter((p) => p.briefs)
                    .map((p) => ({
                      id: p.id,
                      label: p.name,
                      value: p.hours,
                      detail: p.role + ' · ' + p.briefs + ' בריפים',
                    }))
                : byClient.map((e) => ({
                    id: e.name,
                    label: e.name,
                    value: e.hours,
                    detail: e.timed + ' בריפים עם תיעוד שעות',
                  }))
            }
            suffix=" שעות"
            onSelect={
              initialPerson
                ? void 0
                : (e) => {
                    if (kind === 'client') {
                      let t = users.find((t) => t.memberId === e);
                      t && (setKind('person'), changePerson(t.id));
                    } else (setKind('client'), setClient(e), setPeerMetric('averageHours'));
                  }
            }
          />
        </Panel>
        <Panel
          title={kind === 'client' ? 'בריפים לפי סוג עבודה' : 'מספר בריפים לפי לקוח'}
          note={executor ? 'בריפים עם עבודה אישית מתועדת בתקופה' : 'כל בריף נספר פעם אחת בכל קבוצה'}
        >
          <Bars
            of="sum"
            items={
              kind === 'client'
                ? Object.entries(DEPTS).map(([e, t]) => ({
                    id: e,
                    label: t,
                    value: rows.filter((t) => t.brief.department === e).length,
                  }))
                : byClient.map((e) => ({
                    id: e.name,
                    label: e.name,
                    value: executor ? e.timed : e.count,
                  }))
            }
          />
        </Panel>
        <Panel title="דפוס העבודה לאורך הזמן" wide>
          <div className="stats-subcontrols">
            <label>
              קצב הזמן בניתוח הפרטני
              <MenuSelect value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="day">יומי</option>
                <option value="month">חודשי</option>
              </MenuSelect>
            </label>
            <p>
              {executor
                ? 'זמן אישי ובריפים שונים עם עבודה מתועדת'
                : 'שעות צוות ובריפים שונים שבהם תועדה עבודה'}
              {' בכל '}
              {group === 'day' ? 'יום' : 'חודש'}.
            </p>
          </div>
          <div className="stats-mini-grid">
            <div>
              <h4>{executor ? 'שעות עבודה אישיות' : 'שעות צוות'}</h4>
              <ProfileTimeline
                rows={timeline.map((e) => ({
                  date: e.date,
                  value: e.value,
                }))}
                label="שעות עבודה"
                unit=" שעות"
              />
            </div>
            <div>
              <h4>בריפים שטופלו</h4>
              <ProfileTimeline
                rows={timeline.map((e) => ({
                  date: e.date,
                  value: e.briefs.size,
                }))}
                label="בריפים עם עבודה מתועדת"
                unit=""
              />
            </div>
          </div>
          <DataDetails>
            <StatsTable headers={['תקופה', 'שעות', 'בריפים עם עבודה מתועדת']}>
              {timeline.map((e) => (
                <TableRow key={e.date}>
                  <TableCell>
                    <bdi>{e.date}</bdi>
                  </TableCell>
                  <TableCell>{hours(e.value)}</TableCell>
                  <TableCell>{e.briefs.size}</TableCell>
                </TableRow>
              ))}
            </StatsTable>
          </DataDetails>
        </Panel>
        {(executor || kind === 'client') && (
          <Panel
            title={executor ? 'בהשוואה לאנשי ' + role : 'בהשוואה ליתר הלקוחות'}
            note="הבחירה הנוכחית מסומנת בכחול. ההשוואה משתמשת באותה תקופה ובאותו סוג בריף."
          >
            <div className="stats-subcontrols">
              <label>
                מדד להשוואה פרטנית
                <MenuSelect value={peerMetric} onChange={(e) => setPeerMetric(e.target.value)}>
                  {Object.entries(metricNames)
                    .filter(([e]) => executor || ['averageHours', 'averageRounds', 'hours'].includes(e))
                    .map(([e, t]) => (
                      <option key={e} value={e}>
                        {t}
                      </option>
                    ))}
                </MenuSelect>
              </label>
              <p>מספר הבריפים במדגם מופיע ליד כל שם. מדגם קטן הוא נקודת פתיחה לבדיקה.</p>
            </div>
            <Bars
              items={peerItems.sort((e, b) => (b.value || 0) - (e.value || 0))}
              suffix={['averageHours', 'medianHours', 'hours'].includes(peerMetric) ? ' שעות' : ''}
            />
          </Panel>
        )}
        <Panel className="stats-ring-panel" title="כמה מהעבודה הייתה בסבבי המשך?">
          <Ring
            items={[
              {
                label: 'שעות בסבב הראשון',
                value: totals.hours - totals.roundHours,
                color: '#8B7CF6',
              },
              {
                label: 'שעות בסבבי המשך',
                value: totals.roundHours,
                color: '#a7d16e',
              },
            ]}
            center={pct(totals.hours ? totals.roundHours / totals.hours : null)}
            caption="בסבבי המשך"
          />
        </Panel>
        <Panel
          title="לאיזה סבב הגיעו הבריפים?"
          note={executor ? 'בריפים שבהם תועדה עבודה אישית בתקופה' : 'מצב הבריפים בסוף התקופה'}
        >
          <Bars
            of="sum"
            items={[1, 2, 3, 4].map((e) => ({
              id: String(e),
              label: e === 4 ? 'סבב 4 ומעלה' : 'סבב ' + e,
              value: (executor ? timed : rows).filter((t) =>
                e === 4 ? t.state.round >= e : t.state.round === e,
              ).length,
            }))}
          />
          <p className="stats-note">המדד מתאר את מסלול הבריף כולו; אינו מייחס את סיבת הסבבים לאדם מסוים.</p>
        </Panel>
        <Panel
          title="זמני תגובה, אישורים והודעות"
          wide={!(executor || kind === 'client')}
          note={
            kind === 'person'
              ? 'בקשות אישיות. זמני הטיפול קלנדריים, כולל לילות וסופי שבוע.'
              : 'זמני הטיפול של בעלי התפקידים בבריפים של הלקוח'
          }
        >
          <div className="stats-statistic-picker" role="group" aria-label="מדד תגובה פרטני">
            {[
              {
                key: 'mean',
                label: 'ממוצע',
              },
              {
                key: 'median',
                label: 'חציון',
              },
              {
                key: 'p90',
                label: 'אחוזון 90',
              },
            ].map((e) => (
              <button
                key={e.key}
                aria-pressed={responseMetric === e.key}
                onClick={() => setResponseMetric(e.key)}
              >
                {e.label}
              </button>
            ))}
          </div>
          <Bars
            items={perKind.map((e) => ({
              id: e.id,
              label: e.label,
              value: e.stats.count ? e.stats[responseMetric] : null,
              detail: e.stats.count + ' מקרים שטופלו · ' + e.pending + ' ממתינים',
            }))}
            formatValue={elapsed}
          />
          <div className="stats-chart-section">
            <h4>בקשות ממתינות לפי סוג טיפול</h4>
            <Bars
              of="sum"
              unit="בקשות"
              items={perKind.map((e) => ({
                id: e.id,
                label: e.label,
                value: e.pending,
              }))}
            />
          </div>
          <p className="stats-note">
            מוצגות בקשות אישיות עם נמען ותחילת מדידה ידועים. הודעות מערכת והודעות כלליות אינן נכללות. — מציין
            שאין מדידה מספקת.
          </p>
          {(kind === 'client' ||
            user?.role === 'account' ||
            perKind.some((e) => e.id === 'account' && (e.stats.count || e.pending))) && (
            <p className="stats-note">
              המשך הטיפול נמדד ממסירת הטראפיק ועד סגירה או פתיחת סבב נוסף. הוא עשוי לכלול המתנה ללקוח, ואינו
              מודד זמן עבודה פעיל של ניהול הלקוח.
            </p>
          )}
        </Panel>
        <Panel
          title="זמנים והשלמות בבריפים הקשורים"
          note={
            executor
              ? 'תוצאות הבריפים שבהם השתתף או שובץ בעל התפקיד, התלויות בכלל המעורבים.'
              : 'תוצאות התהליך בבריפים שבניתוח'
          }
        >
          <Bars
            of={rows.length}
            items={[
              {
                id: 'late',
                label: 'בריפים שאיחרו',
                value: totals.late,
                color: '#F7B9F1',
              },
              {
                id: 'returned',
                label: 'בריפים שהוחזרו להשלמות',
                value: totals.returned,
                color: '#ecae66',
              },
              {
                id: 'followup',
                label: 'בריפים בסבב שני ומעלה',
                value: rows.filter((e) => e.state.round > 1).length,
                color: '#8B7CF6',
              },
            ]}
            onSelect={setFocus}
          />
          <div className="stats-profile-caption">
            <span>
              {'עמידה במועד המסירה '}
              <strong>{pct(totals.onTime)}</strong>
            </span>
            <span>
              {'יצירה עד סגירה '}
              <strong>{ve.count ? num(ve.mean / 24) + ' ימים' : '—'}</strong>
            </span>
          </div>
          <p className="stats-note">
            {totals.measurable}
            {' סבבים עם מועד מסירה ידוע · '}
            {ve.count}
            {' בריפים סגורים עם תיעוד מלא למחזור החיים.'}
          </p>
        </Panel>
        <Panel
          title="היכן הבריפים ממתינים?"
          note="זמן קלנדרי מצטבר בשלבי התהליך, והוא נפרד משעות הביצוע האישיות."
        >
          <Bars
            items={result.phases
              .filter((p) => p.phase !== 'execution')
              .map((p) => ({
                id: p.phase,
                label: p.label,
                value: p.hours / 24,
                detail: p.count + ' בריפים',
              }))}
            suffix=" ימים"
          />
        </Panel>
        <Panel title="בריפים לפי זמן העבודה" wide note={scopeText + ' · לחיצה על בריף פותחת את פרטי המדידה.'}>
          <div className="stats-subcontrols">
            <p>
              {selectedRows.length}
              {' בריפים · הגרף מציג את עשרת הבולטים לפי זמן.'}
            </p>
          </div>
          <Bars
            compact
            items={selectedRows.slice(0, 10).map((e) => ({
              id: String(e.brief.id),
              label: title(e),
              value: e.slices.length ? e.hours : null,
              detail: 'סבב ' + e.state.round,
            }))}
            suffix=" שעות"
            onSelect={(e) => setDetail(Number(e))}
          />
        </Panel>
      </div>
      {detail !== null && P.rows.find((e) => e.brief.id === detail) && (
        <BriefStatsDetail
          row={P.rows.find((e) => e.brief.id === detail)}
          mode={mode}
          start={P.start}
          end={P.end}
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  );
}

export function illustrativeStats(e, kind) {
  let h = 2166136261;
  for (let t of e) h = Math.imul(h ^ t.charCodeAt(0), 16777619);
  let r = ((h >>> 0) % 1e3) / 1e3,
    i =
      {
        traffic: 0.55,
        wrapup: 1.1,
        message: 1.6,
        account: 2.4,
        approval: 1.3,
      }[kind] ?? 1.2,
    a = Math.round(i * (0.8 + r * 0.45) * 10) / 10;
  return {
    count: 14 + Math.round(r * 30),
    mean: a,
    median: Math.round(a * 0.85 * 10) / 10,
    p90: Math.round(a * 2.1 * 10) / 10,
  };
}
