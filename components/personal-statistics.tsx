// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, TriangleAlert, Lightbulb } from 'lucide-react';
import { dayKey, demoAnalytics, initializeAnalytics } from '@/lib/analytics';
import { personalStatistics } from '@/lib/personal-statistics';
import {
  statHours,
  statNumber,
  StatisticsWorkspace,
  ExportButtons,
  MetricPanel,
  DailyActivityChart,
  RoundsChart,
  PersonalHoursChart,
  HorizontalChart,
  InsightRail,
  value_90,
} from '@/components/statistics-shared';
import { DEPTS } from '@/lib/briefly';
import { personalStatsSetting, tabHidden } from '@/lib/personal-stats-settings';
import { MenuSelect } from '@/components/menu-select';
import { DateField } from '@/components/date-field';
import { BomCountView } from '@/lib/brief-focus';
import { WorkflowProcess } from '@/components/workflow-process';
import { helper_178, snapshotValue } from '@/components/workflow-form-catalog';
import { StatsBriefLinkView, StatsBriefLayerView } from '@/app/page';
import { helper_176 } from '@/lib/assistant-notice-rules';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const periodNames = {
  day: 'יום',
  week: 'שבוע',
  month: 'חודש',
  year: 'שנה',
  custom: 'מותאמת',
};

export const kindNames = {
  traffic: 'מקבלת בריף עד אישורו',
  wrapup: 'מסיום הצוותים עד סגירת הטראפיק',
  account: 'ממסירת הבריף עד סגירה או סבב נוסף',
  approval: 'מקבלת תוצרים עד אישור או החזרה',
  message: 'מענה להודעות אישיות בצ׳אט',
};

export const topics = [
  {
    id: 'overview',
    label: 'תמונת מצב',
  },
  {
    id: 'process',
    label: 'תהליך ועיכובים',
  },
  {
    id: 'response',
    label: 'זמני תגובה',
  },
  {
    id: 'clients',
    label: 'לקוחות וסבבים',
  },
  {
    id: 'comparison',
    label: 'השוואה לתפקיד',
  },
];

export function PersonalStatistics({ data: data, viewer: viewer }) {
  let [topNavHost, setTopNavHost] = useState(null);
  useEffect(() => {
    setTopNavHost(document.getElementById('personal-stats-topnav'));
  }, []);
  let [tab, setTab] = useState('overview'),
    [period, setPeriod] = useState('month'),
    [range, setRange] = useState(null),
    [source] = useState('demo'),
    [clock, setClock] = useState(() => Date.now()),
    [client, setClient] = useState('all'),
    [department, setDepartment] = useState('all'),
    [focus, setFocus] = useState('all');
  (useEffect(() => {
    let e = window.setInterval(() => setClock(Date.now()), 6e4);
    return () => window.clearInterval(e);
  }, []),
    useEffect(() => {
      (setClient('all'), setFocus('all'), setDepartment('all'));
    }, [viewer]));
  let b = dayKey(clock),
    store = useMemo(
      () =>
        source === 'demo'
          ? demoAnalytics(data, new Date(b + 'T12:00:00'))
          : initializeAnalytics(data).analytics,
      [data, source, b],
    ),
    rangeSel = period === 'custom' && range ? range : void 0,
    C = useMemo(
      () =>
        personalStatistics(
          data,
          store,
          viewer,
          period,
          source,
          clock,
          rangeSel
            ? {
                ...rangeSel,
              }
            : {},
        ),
      [data, store, viewer, period, source, clock, rangeSel?.from, rangeSel?.to],
    ),
    report = useMemo(
      () =>
        client === 'all' && department === 'all' && focus === 'all'
          ? C
          : personalStatistics(data, store, viewer, period, source, clock, {
              client: client,
              department: department,
              focus: focus,
              ...(rangeSel || {}),
            }),
      [
        C,
        data,
        store,
        viewer,
        period,
        source,
        clock,
        client,
        department,
        focus,
        rangeSel?.from,
        rangeSel?.to,
      ],
    ),
    traffic = ['traffic', 'trafficManager'].includes(report.roleKey),
    account = ['account', 'accountManager'].includes(report.roleKey),
    processRole = traffic ? 'traffic' : account ? 'account' : null,
    kinds = traffic
      ? ['traffic', 'wrapup', 'message']
      : account
        ? ['account', 'message']
        : report.roleKey === 'admin'
          ? ['message']
          : ['approval', 'message'],
    A = (e, t) => (t ? (Math.round((e / t) * 1e3) / 10).toLocaleString('he-IL') + '%' : '—'),
    rows = report.briefRows,
    life = rows
      .filter((e) => !e.partial && e.lifeHours !== null)
      .sort((e, t) => t.lifeHours - e.lifeHours)
      .slice(0, 10),
    metrics = kinds.map((kind) => {
      let found = report.responseKinds.find((t) => t.kind === kind);
      return {
        kind: kind,
        label: kindNames[kind],
        value: found?.mean ?? null,
        count: found?.count || 0,
        pending: found?.pending || 0,
      };
    }),
    trafficResponseMetrics = [
      {
        label: 'מכניסת בריף ועד טיפול',
        value: report.process?.totals.trafficDecisionMean ?? null,
        count: report.process?.totals.trafficDecisions || 0,
        note: 'עד אישור או החזרה להשלמות',
      },
      {
        label: 'מסיום הצוותים עד סגירת הטראפיק',
        value: metrics.find((m) => m.kind === 'wrapup')?.value ?? null,
        count: metrics.find((m) => m.kind === 'wrapup')?.count || 0,
        note: 'עד מסירת הבריף לניהול הלקוח',
      },
      {
        label: 'מענה להודעות אישיות בצ׳אט',
        value: metrics.find((m) => m.kind === 'message')?.value ?? null,
        count: metrics.find((m) => m.kind === 'message')?.count || 0,
        note: 'רק פניות אישיות שטופלו',
      },
      {
        label: 'מחזור חיים ממוצע · עד סגירה ושליחה לניהול הלקוח',
        value: report.process?.totals.trafficDeliveryMean ?? null,
        count: report.process?.totals.trafficDeliveries || 0,
        note: 'מהקבלה הראשונה בטראפיק עד הסגירה והשליחה האחרונה לניהול הלקוח, כולל המתנות וסבבים. כל בריף נספר פעם אחת.',
      },
    ],
    topResponses = (kind) => {
      let matching = report.responses.filter(
        (t) => t.kind === kind && (kind !== 'traffic' || t.decision === 'approved'),
      );
      return [...new Set(matching.map((e) => e.briefId))]
        .map((e) => matching.filter((t) => t.briefId === e).sort((e, t) => t.hours - e.hours)[0])
        .sort((e, t) => t.hours - e.hours)
        .slice(0, 5)
        .map((e) => ({
          label: e.client + ' · ' + e.title,
          value: e.hours,
        }));
    },
    insightItems = [];
  if (tab === 'response') {
    let slow = [...metrics].filter((m) => m.value !== null).sort((e, t) => t.value - e.value)[0];
    (slow &&
      insightItems.push({
        kind: 'suggestion',
        title: 'נקודת זמן לבדיקה',
        text:
          slow.label +
          ': ממוצע של ' +
          statHours(slow.value) +
          ' ב-' +
          slow.count +
          ' מקרים. כדאי להתחיל מחמשת הבריפים הארוכים ולבדוק מה עיכב את המענה.',
      }),
      insightItems.push(
        ...report.insights.filter((e) => /מענה|תגובה|פניות|זמינות|אישור|סגירת/.test(e.title)),
      ));
  } else if (tab === 'clients') {
    let top = report.clients.filter((e) => e.followups).sort((e, t) => t.followups - e.followups)[0];
    (top &&
      insightItems.push({
        kind: 'suggestion',
        title: 'סבבי המשך אצל ' + top.name,
        text:
          top.followups +
          ' מתוך ' +
          top.briefs +
          ' בריפים עברו לסבב נוסף בתקופה. כדאי לרכז הערות ואישורים לפני סבב ביצוע נוסף.',
      }),
      life[0] &&
        insightItems.push({
          kind: 'attention',
          title: 'בריף שנמצא זמן רב בתהליך',
          text:
            life[0].title +
            ' · ' +
            life[0].client +
            ': ' +
            statNumber(life[0].lifeHours / 24) +
            ' ימים מפתיחה ' +
            (life[0].open ? 'ועד נקודת החיתוך.' : 'ועד הסגירה.') +
            ' משך זה כולל המתנות וסבבים, ואינו זמן העבודה שלך.',
        }),
      insightItems.push(...report.insights.filter((e) => /סבב|לקוח|ריכוז/.test(e.title))));
  } else
    tab === 'comparison'
      ? insightItems.push(...report.insights.filter((e) => e.kind === 'praise' || /מגמה/.test(e.title)))
      : tab === 'overview' && insightItems.push(...report.insights);
  !insightItems.length &&
    tab !== 'process' &&
    insightItems.push({
      kind: 'praise',
      title: 'אין חריגות בחיתוך הזה',
      text: rows.length
        ? 'ב-' + rows.length + ' הבריפים שבחיתוך לא נמצאו עיכובים, המתנות או סבבים חריגים.'
        : 'אין מספיק נתונים בחיתוך הנבחר כדי להסיק מסקנות.',
    });
  let comparisonMetrics = [
      ...metrics.map((m) => ({
        label: m.kind === 'message' ? 'זמן ממוצע למענה בצ׳אט' : 'ממוצע ' + m.label,
        own: m.value,
        peer: report.peerResponses.find((p) => p.kind === m.kind)?.mean ?? null,
        prior: report.prior?.responseKinds.find((p) => p.kind === m.kind)?.mean ?? null,
        format: statHours,
      })),
      {
        label: 'שיעור בריפים שעברו לסבב נוסף',
        own: report.followupRate,
        peer: report.comparison.followupRate,
        prior: report.prior?.followupRate ?? null,
        format: (v) => Math.round(v * 100) + '%',
      },
      ...(report.hasWorkSessions
        ? [
            {
              label: 'ממוצע שעות אישיות לבריף',
              own: report.avgHours,
              peer: report.comparison.hoursPerBrief,
              prior: report.prior?.avgHours ?? null,
              format: statHours,
            },
          ]
        : []),
    ],
    priorPeriodLabel = report.prior
      ? report.prior.from.split('-').reverse().join('.') +
        ' - ' +
        report.prior.to.split('-').reverse().join('.')
      : null,
    exportRows = () => [
      ['Briefly · הנתונים האישיים של ' + report.name],
      ['תפקיד', report.role],
      ['מקור', source === 'demo' ? 'נתוני המחשה פיקטיביים' : 'תיעוד בדמו'],
      ['מתאריך', report.from, 'עד תאריך', report.to],
      ['לקוח', client, 'סוג', department, 'התמקדות', focus],
      [],
      ['מדד', 'ממוצע בשעות', 'מקרים שהושלמו', 'ממתינים'],
      ...metrics.map((m) => [m.label, m.value, m.count, m.pending]),
      ...(traffic
        ? [
            ['מדדי טיפול בטראפיק', 'ממוצע בשעות', 'מקרים שהושלמו'],
            ...trafficResponseMetrics.map((m) => [m.label, m.value, m.count]),
          ]
        : []),
      ['שמירת סיכום מרגע סיום אישי', report.summaryMean, report.summaryCount],
      [],
      [
        'בריף',
        'לקוח',
        'שם',
        'סוג',
        'שעות עבודה אישיות בתקופה',
        'סבב נוכחי',
        'משך חיים בשעות',
        'תיעוד חלקי',
        'פתוח',
        'איחר',
        'הוחזר להשלמות',
        'עבר לסבב נוסף בתקופה',
      ],
      ...rows.map((e) => [
        e.id,
        e.client,
        e.title,
        DEPTS[e.department] || e.department,
        e.hours,
        e.finalRound,
        e.lifeHours,
        e.partial ? 'כן' : 'לא',
        e.open ? 'כן' : 'לא',
        e.late ? 'כן' : 'לא',
        e.returned ? 'כן' : 'לא',
        e.followup ? 'כן' : 'לא',
      ]),
      [],
      ['תאריך', 'נכנסו לעבודה', 'נסגרו', 'חצו את מועד ההגשה', 'הוקפאו'],
      ...report.daily.map((e) => [e.date, e.entered, e.closed, e.late, e.frozen]),
      [],
      ['סוג מענה', 'בריף', 'לקוח', 'שם', 'התחלה', 'סיום', 'שעות'],
      ...report.responses.map((e) => [
        kindNames[e.kind],
        e.briefId,
        e.client,
        e.title,
        e.start,
        e.end,
        e.hours,
      ]),
      [],
      ['השוואה לתפקיד ולתקופה המקבילה הקודמת'],
      ['תקופה קודמת', report.prior?.from || '', report.prior?.to || ''],
      ['מדד', 'הממוצע שלי', 'ממוצע בתפקיד', 'תקופה מקבילה קודמת'],
      ...comparisonMetrics.map((m) => [
        m.label,
        m.own === null ? '—' : m.format(m.own),
        m.peer === null ? '—' : m.format(m.peer),
        m.prior === null ? '—' : m.format(m.prior),
      ]),
      [],
      ['תהליך בבריפים שבאחריותי'],
      ['בריף', 'לקוח', 'השלמות', 'הקפאות', 'איחורים', 'סבבי המשך'],
      ...(report.process?.rows || []).map((e) => [
        e.title,
        e.client,
        e.returned,
        e.frozen,
        e.late,
        e.followups,
      ]),
      [],
      ['מסקנות והצעות'],
      ...report.insights.map((e) => [e.title, e.text]),
    ],
    hiddenEls = personalStatsSetting(data.organization, report.roleKey).hidden;
  useEffect(() => {
    if (tabHidden(hiddenEls, tab)) {
      let e = topics.find((e) => !tabHidden(hiddenEls, e.id));
      e && setTab(e.id);
    }
  }, [hiddenEls.join(','), tab]);
  let kpiResponse = !!processRole || report.roleKey === 'creativeDirector',
    meanMetric = metrics[0],
    message = metrics.find((m) => m.kind === 'message');
  return (
    <StatisticsWorkspace
      className={
        'personal-statistics' +
        (hiddenEls.includes('insights') || tabHidden(hiddenEls, 'insights') ? ' no-insights' : '')
      }
    >
      <style>
        {hiddenEls
          .filter((h) => !h.startsWith('tab:'))
          .map((h) => '.personal-statistics [data-stat-el="' + h + '"]{display:none!important}')
          .join('')}
      </style>
      <div className="statistics-top">
        <div className="personal-head">
          <h1>המספרים שלי</h1>
          <div className="personal-filter-row">
            <label>
              תקופה:
              <MenuSelect
                value={period}
                onChange={(e) => {
                  let v = e.target.value;
                  (v === 'custom' &&
                    !range &&
                    setRange({
                      from: report.from,
                      to: report.to,
                    }),
                    setPeriod(v));
                }}
              >
                {Object.keys(periodNames).map((p) => (
                  <option key={p} value={p}>
                    {periodNames[p]}
                  </option>
                ))}
              </MenuSelect>
            </label>
            <label>
              מתאריך:
              <DateField
                value={report.from}
                onChange={(e) => {
                  (setRange({
                    from: e.target.value,
                    to: range?.to || report.to,
                  }),
                    setPeriod('custom'));
                }}
              />
            </label>
            <label>
              עד תאריך:
              <DateField
                value={report.to}
                onChange={(e) => {
                  (setRange({
                    from: range?.from || report.from,
                    to: e.target.value,
                  }),
                    setPeriod('custom'));
                }}
              />
            </label>
            <BomCountView
              data={data}
              label="לקוח"
              clientsOnly
              clients={[...new Set([...(client === 'all' ? [] : [client]), ...C.clients.map((e) => e.name)])]}
              value={
                client === 'all'
                  ? {
                      kind: 'all',
                    }
                  : {
                      kind: 'client',
                      name: client,
                    }
              }
              onChange={(e) => setClient(e.kind === 'client' ? e.name : 'all')}
            />
            <label>
              סוג הבריף:
              <MenuSelect value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option value="all">כולם</option>
                {Object.entries(DEPTS)
                  .filter(([key]) => key !== 'combined')
                  .map(([key, t]) => (
                    <option key={key} value={key}>
                      {t}
                    </option>
                  ))}
              </MenuSelect>
            </label>
          </div>
        </div>
        <div className="personal-subhead">
          <p className="stats-note">
            הנתונים שלך בלבד · הזמנים כוללים המתנות, לילות וסופי שבוע, ואינם שעות עבודה פעילות.
          </p>
          <div className="personal-head-actions">
            <div className="personal-filter-row is-inline">
              <label>
                התמקדות:
                <MenuSelect value={focus} onChange={(e) => setFocus(e.target.value)}>
                  <option value="all">כל הבריפים</option>
                  <option value="late">בריפים שאיחרו</option>
                  <option value="returned">הוחזרו להשלמות</option>
                  <option value="followup">סבבים נוספים</option>
                  <option value="frozen">הוקפאו בתקופה</option>
                </MenuSelect>
              </label>
            </div>
            <ExportButtons rows={exportRows} title={'Briefly - ' + report.name + ' - ' + report.to} />
          </div>
        </div>
        {topNavHost
          ? createPortal(
              <>
                {topics
                  .filter((e) => !tabHidden(hiddenEls, e.id))
                  .filter((e) => e.id !== 'process' || processRole)
                  .map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      className={'fd-folder-pill mn-page-pill' + (tab === e.id ? ' is-active' : '')}
                      aria-current={tab === e.id ? 'page' : void 0}
                      onClick={() => setTab(e.id)}
                    >
                      <span className="fd-folder-label">{e.label}</span>
                    </button>
                  ))}
              </>,
              topNavHost,
            )
          : null}
      </div>
      <div key={tab} className="statistics-scroll">
        {tab === 'overview' && (
          <section className="personal-kpis" aria-label="סיכום אישי" data-stat-el="kpis">
            <article>
              <span>{kpiResponse ? meanMetric.label : 'זמן העבודה שלי'}</span>
              <strong>{statHours(kpiResponse ? meanMetric.value : report.hours)}</strong>
              <small>
                {kpiResponse
                  ? 'ממוצע · ' + (meanMetric.count === 1 ? 'מקרה אחד' : meanMetric.count + ' מקרים')
                  : 'שעות בסטטוס עבודה · ' + report.activeDays + ' ימים פעילים'}
              </small>
            </article>
            <article>
              <span>בריפים בחיתוך הנבחר</span>
              <strong>{rows.length}</strong>
              <small>{processRole ? 'בריפים באחריותי' : 'בריפים עם פעילות אישית'}</small>
            </article>
            <article>
              <span>עברו לסבב נוסף</span>
              <strong>{report.followups}</strong>
              <small>
                {rows.length
                  ? Math.round((report.followupRate || 0) * 100) + '% מהבריפים בחיתוך'
                  : 'אין מדידות בתקופה'}
              </small>
            </article>
            <article>
              <span>ממוצע מענה בצ׳אט</span>
              <strong>{statHours(message?.value ?? null)}</strong>
              <small>
                {message?.count || 0}
                {' מענים · '}
                {message?.pending || 0}
                {' ממתינים'}
              </small>
            </article>
          </section>
        )}
        {tab === 'overview' && (
          <div className="personal-chart-grid">
            <MetricPanel wide el="daily" title="מה קרה בכל יום?" note="בריפים שבהם טיפלת או שנמצאים באחריותך">
              <DailyActivityChart rows={report.daily} />
            </MetricPanel>
            <MetricPanel
              el="rounds"
              title="כמה סבבים עברו הבריפים?"
              note="הסבב שאליו הגיע כל בריף עד סוף התקופה"
            >
              <RoundsChart rounds={rows.map((e) => e.finalRound)} />
            </MetricPanel>
            <MetricPanel
              el="time"
              title={report.hasWorkSessions ? 'זמן העבודה שלי לאורך זמן' : 'ממוצעי התגובה שלי'}
              note={
                report.hasWorkSessions
                  ? 'שעות בסטטוס עבודה; ייתכן גם זמן ללא פעילות בפועל'
                  : 'זמן קלנדרי · רק פעולות שהושלמו'
              }
            >
              {report.hasWorkSessions ? (
                <PersonalHoursChart rows={report.trend} />
              ) : (
                <HorizontalChart
                  items={metrics.map((m) => ({
                    label: m.label,
                    value: m.value,
                    detail: m.count + ' מקרים שהושלמו',
                  }))}
                  format={statHours}
                />
              )}
            </MetricPanel>
          </div>
        )}
        {tab === 'process' && processRole && (
          <WorkflowProcess rows={report.process?.rows || []} perspective={processRole} />
        )}
        {tab === 'response' && traffic && (
          <section
            className="personal-kpis traffic-response-kpis"
            aria-label="ממוצעי זמני הטיפול בטראפיק"
            data-stat-el="responseKpis"
          >
            {trafficResponseMetrics.map((metric) => (
              <article key={metric.label} title={metric.note}>
                <span>{metric.label}</span>
                <strong>{statHours(metric.value)}</strong>
                <small>
                  {'ממוצע · '}
                  {metric.count} {metric === trafficResponseMetrics[3] ? 'בריפים' : 'מקרים'}
                </small>
              </article>
            ))}
          </section>
        )}
        {tab === 'response' && (
          <div className="personal-chart-grid">
            {!traffic && (
              <MetricPanel
                wide
                el="responseAvg"
                title="ממוצע זמני התגובה"
                note="סכום הזמנים חלקי מספר הפעולות שהושלמו. כולל לילות וסופי שבוע."
              >
                <HorizontalChart
                  items={metrics.map((m) => ({
                    label: m.label,
                    value: m.value,
                    detail: m.count + ' מקרים · ' + m.pending + ' ממתינים',
                  }))}
                  format={statHours}
                />
                {report.hasWorkSessions && (
                  <div className="personal-summary-metric">
                    <span>ממוצע זמן מילוי סיכום מרגע הסיום שלי</span>
                    <strong>{statHours(report.summaryMean)}</strong>
                    <small>
                      {report.summaryCount}
                      {' סיכומים עם שני זמני מדידה'}
                    </small>
                  </div>
                )}
              </MetricPanel>
            )}
            {kinds
              .filter((e) => e !== 'message')
              .map((e) => (
                <MetricPanel
                  key={e}
                  el="slowest"
                  title={
                    e === 'traffic'
                      ? '5 הבריפים עם זמן האישור הארוך ביותר'
                      : e === 'wrapup'
                        ? '5 הבריפים עם זמן הסגירה הארוך ביותר'
                        : '5 הבריפים עם זמן הטיפול הארוך ביותר'
                  }
                  note={kindNames[e] + ' · המקרה הארוך ביותר בכל בריף'}
                >
                  <HorizontalChart items={topResponses(e)} format={statHours} />
                </MetricPanel>
              ))}
            <MetricPanel
              el="slowChat"
              title="5 הבריפים עם זמני המענה הארוכים בצ׳אט"
              note="הודעות אישיות שדרשו ממך מענה · רק תגובות שהושלמו"
            >
              <HorizontalChart items={topResponses('message')} format={statHours} />
            </MetricPanel>
          </div>
        )}
        {tab === 'clients' && (
          <div className="personal-chart-grid">
            <MetricPanel el="roundsDist" title="התפלגות הסבבים" note="כל בריף מופיע פעם אחת לפי הסבב האחרון">
              <RoundsChart rounds={rows.map((e) => e.finalRound)} />
            </MetricPanel>
            <MetricPanel el="followups" title="סבבי המשך לפי לקוח" note="בריפים שהמשיכו לסבב נוסף בתקופה">
              <HorizontalChart
                items={report.clients.map((e) => ({
                  label: e.name,
                  value: e.followups,
                  detail: e.briefs + ' בריפים בחיתוך',
                  valueLabel: e.followups + ' בריפים · ' + A(e.followups, e.briefs),
                }))}
              />
            </MetricPanel>
            <MetricPanel
              el="longest"
              title="10 הבריפים שנמצאים בתהליך הכי הרבה זמן"
              note="מיצירה ועד סגירה, או עד סוף התקופה לבריף פתוח. כולל המתנות וכל סבבי ההמשך; מוצג בימים."
            >
              <HorizontalChart
                items={life.map((e) => ({
                  label: e.client + ' · ' + e.title,
                  value: e.lifeHours / 24,
                  detail: 'סבב ' + e.finalRound + ' · ' + (e.open ? 'עדיין פתוח' : 'נסגר'),
                }))}
                format={(v) => statNumber(v) + ' ימים'}
              />
              <p className="stats-note">בריפים ללא מועד יצירה מתועד אינם נכללים בדירוג.</p>
            </MetricPanel>
            <MetricPanel
              el="byClient"
              title={report.hasWorkSessions ? 'איפה השקעתי זמן?' : 'התפלגות הבריפים לפי לקוח'}
            >
              <HorizontalChart
                items={report.clients.map((e) => ({
                  label: e.name,
                  value: e.hours ?? e.briefs,
                  detail: report.hasWorkSessions ? e.briefs + ' בריפים' : void 0,
                  valueLabel: report.hasWorkSessions
                    ? statHours(e.hours ?? 0) + ' · ' + A(e.hours ?? 0, report.hours || 0)
                    : e.briefs + ' בריפים · ' + A(e.briefs, rows.length),
                }))}
                format={report.hasWorkSessions ? statHours : statNumber}
              />
            </MetricPanel>
            <MetricPanel el="types" title="סוגי הבריפים שלי">
              <HorizontalChart
                items={Object.entries(DEPTS)
                  .filter(([e]) => e !== 'combined')
                  .map(([e, t]) => {
                    let v = rows.filter((t) => t.department === e).length;
                    return {
                      label: t,
                      value: v,
                      valueLabel: v + ' בריפים · ' + A(v, rows.length),
                    };
                  })}
              />
            </MetricPanel>
          </div>
        )}
        {tab === 'comparison' && (
          <>
            <div className="personal-chart-grid">
              {comparisonMetrics.map((m) => (
                <MetricPanel
                  key={m.label}
                  el="benchmark"
                  title={m.label}
                  note="הממוצע שלי מול התפקיד והתקופה הקודמת"
                >
                  <div className="metric-legend">
                    <span>
                      <i
                        style={{
                          background: '#8EA5F3',
                        }}
                      />
                      הממוצע שלי
                    </span>
                    <span>
                      <i
                        style={{
                          background: '#6CC493',
                        }}
                      />
                      ממוצע בתפקיד
                    </span>
                    <span>
                      <i
                        style={{
                          background: '#8B7CF6',
                        }}
                      />
                      תקופה מקבילה קודמת
                    </span>
                  </div>
                  <HorizontalChart
                    items={[
                      {
                        label: 'הממוצע שלי',
                        value: m.own,
                        color: '#8EA5F3',
                      },
                      {
                        label: 'ממוצע בתפקיד',
                        value: m.peer,
                        color: '#6CC493',
                      },
                      {
                        label: 'תקופה מקבילה קודמת',
                        value: m.prior,
                        color: '#8B7CF6',
                      },
                    ]}
                    format={m.format}
                  />
                </MetricPanel>
              ))}
            </div>
            {!report.comparison.available && (
              <p className="personal-private">אין מספיק עמיתים עם מדידות להצגת ממוצע אנונימי בחיתוך הזה.</p>
            )}
            <p className="stats-note comparison-note">
              {'אותם מסננים לכל ההשוואות. ' +
                (priorPeriodLabel
                  ? 'התקופה המקבילה הקודמת: ' + priorPeriodLabel + '.'
                  : 'אין תיעוד מלא לתקופה המקבילה הקודמת.')}
              {
                ' התקופה הקודמת מציגה את הנתונים האישיים שלך באותו חיתוך. מקף מציין שאין מדידה זמינה. לממוצע בתפקיד נדרשים לפחות שלושה עמיתים נוספים, עם לפחות חמישה בריפים מתועדים לכל אחד. ממוצע העמיתים הוא ממוצע המדדים האישיים שלהם. שעות מעטות אינן מעידות לבדן על איכות או יעילות.'
              }
            </p>
          </>
        )}
        <p className="personal-footnote">
          {source === 'demo'
            ? 'התרחיש והמספרים מומצאים להמחשה.'
            : 'התיעוד החל ב-' + new Date(report.since).toLocaleDateString('he-IL') + '.'}
          {
            ' זמני תהליך אינם שעות עבודה. השיוך הארגוני הוא לפי האחראי הנוכחי. ייצוא PDF פותח דוח להדפסה ולשמירה כקובץ.'
          }
        </p>
      </div>
      <InsightRail>
        {insightItems.slice(0, 6).map((item, t) => (
          <article key={tab + t} className={'personal-insight ' + item.kind}>
            {item.kind === 'praise' ? (
              __jsx(Sparkles, {})
            ) : item.kind === 'attention' ? (
              <TriangleAlert />
            ) : (
              <Lightbulb />
            )}
            <div>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </div>
          </article>
        ))}
        {tab === 'comparison' && (
          <article className="personal-insight suggestion">
            <div>
              <strong>איך קוראים את ההשוואה?</strong>
              <p>
                השוו עבודה דומה ושימו לב לגודל המדגם. פער בממוצע הוא נקודת פתיחה לבדיקה; הוא אינו מסביר לבדו
                מה גרם לו.
              </p>
            </div>
          </article>
        )}
      </InsightRail>
    </StatisticsWorkspace>
  );
}

export const value_144 =
  'M11.5226 6.06451C11.5226 9.07892 9.07892 11.5226 6.06451 11.5226C3.0501 11.5226 0.606445 9.07892 0.606445 6.06451C0.606445 3.0501 3.0501 0.606445 6.06451 0.606445C9.07892 0.606445 11.5226 3.0501 11.5226 6.06451Z';

export function MnInsightIconGlyph({ kind, className = 'mn-insight-icon' }) {
  return (
    <svg
      className={className}
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={value_144} strokeWidth="0.758065" />
      {kind === 'alert' ? (
        <>
          <path d="M6.06543 3.88086V6.06409" strokeWidth="1.1371" />
          <path d="M6.06543 8.24707H6.07075" strokeWidth="1.1371" />
        </>
      ) : kind === 'positive' ? (
        <path d="M3.66455 6.16436L5.36455 7.86436L8.56455 4.46436" />
      ) : (
        <>
          <path
            d="M6.88282 7.68945H5.25684V8.90808L5.6642 9.31544H6.47546L6.88282 8.90808V7.68945Z"
            strokeWidth="0.748907"
            strokeMiterlimit="10"
          />
          <path
            d="M6.88214 7.68992C6.88214 7.31018 7.0582 6.9477 7.36545 6.71985C7.89708 6.32285 8.23885 5.6911 8.23885 4.97995C8.23885 3.7924 7.25497 2.83269 6.06742 2.81543C4.88332 2.82924 3.896 3.78895 3.896 4.97995C3.896 5.69455 4.24121 6.3263 4.77285 6.71985C5.08009 6.9477 5.25615 7.30673 5.25615 7.68992"
            strokeWidth="0.748907"
            strokeMiterlimit="10"
          />
        </>
      )}
    </svg>
  );
}

export const helper_305 = (e) =>
  e.map(([e, t, n]) => ({
    label: e,
    stat: t,
    red: n === 1 || void 0,
    bold: n === 2 || void 0,
  }));

export const value_145 = ['04/26', '05/26', '06/26', '07/26', '08/26', '09/26'];

export const helper_306 = (e, t = []) =>
  e.map((e, n) => ({
    label: value_145[n],
    value: e,
    red: t.includes(n) || void 0,
  }));

export const listFn = (e, t, n, r = 'doc') => ({
  kind: 'list',
  title: e,
  subtitle: t,
  icon: r,
  rows: n,
});

export const chartFn = (e, t, n, r, i = 'doc') => ({
  kind: 'chart',
  title: e,
  subtitle: t,
  icon: i,
  bars: n,
  avg: r,
});

export const value_146 = {
  label: 'תקופה:',
  value: 'רבעון 3',
  options: ['רבעון 3', '6 חודשים'],
};

export const value_147 = {
  label: 'תקופה:',
  value: '6 חודשים',
  options: ['רבעון 3', '6 חודשים'],
};

export const value_148 = ['קריאייטיב', 'סושיאל', 'סטודיו', 'סטודיו AI'];

export const helper_307 = (e, t = false) =>
  value_148.map((n, r) => ({
    label: n,
    stat: e[r],
    bold: r === 0 || void 0,
    red: (t && r === 0) || void 0,
  }));

export const insightValue = {
  title: 'מחלקות · כל המחלקות',
  subtitle: 'רבעון 3 · 01.07-30.09 · השוואה לרבעון 2',
  pills: [value_146],
  tiles: [
    {
      value: '312',
      label: 'בריפים שנסגרו',
      sub: '+18 מרבעון קודם',
    },
    {
      value: '87%',
      label: 'עמידה במועדי הגשה',
      sub: '+4% מרבעון קודם',
    },
    {
      value: '2.4',
      label: 'סבבים לבריף · ממוצע',
      sub: 'ללא שינוי מרבעון קודם',
    },
    {
      value: '14%',
      label: 'הוחזרו להשלמה',
      sub: '+3% מרבעון קודם',
    },
    {
      value: '71%',
      label: 'הארכות שהתבקשו מראש',
      sub: '24 מתוך 34 הארכות',
    },
  ],
  chain: {
    title: 'שרשרת הבריף',
    subtitle: 'כל חוליה עם הסימנים שלה · חציון ברבעון · אדום = חריג מהרבעון הקודם',
    links: [
      {
        role: 'תקציבאיות',
        meta: 'הוחזרו להשלמה',
        value: '14%',
        foot: 'בזק 58%',
        footRed: true,
      },
      {
        role: 'טראפיק',
        meta: 'משליחה עד שיבוץ',
        value: '3.1',
        unit: 'שעות',
        foot: '62% מההחזרות עברו בסבב 1-2',
      },
      {
        role: 'קריאייטיב',
        meta: 'ממוצע לבריף',
        value: '2.6',
        unit: 'סבבים',
        foot: '16% מהבריפים עברו 4 סבבים ומעלה',
      },
      {
        role: 'סטודיו',
        meta: 'חציון ביצוע',
        value: '1.4',
        unit: 'ימים',
        foot: '09 עצירות "חסר מידע"',
      },
      {
        role: 'תקציבאיות',
        meta: 'תיקוני לקוח',
        value: '31%',
        unit: 'מהבריפים',
        foot: '9% בחשיבה מחדש · דנונה 52%',
        footRed: true,
      },
    ],
  },
  railSubtitle: 'קריאייטיב · רבעון 3',
  insights: [
    {
      kind: 'insight',
      title: 'קריאייטיב · אוגוסט עמוס במיוחד',
      text: 'עומס של 122% מול הקיבולת, ובאותו חודש העמידה במועדי הגשה ירדה ל-80%.',
    },
    {
      kind: 'insight',
      title: 'תיקוני מאשרים · 24% מהבריפים',
      text: 'כמעט רבע מהבריפים הוחזרו לפני התקציבאות, מול 12%-15% בשאר מחלקות הביצוע. כדאי לבדוק אם הכיוון ברור לפני תחילת העבודה.',
      link: 'לפירוט',
    },
    {
      kind: 'insight',
      title: "מענה בצ'אט · 1:50 שעות",
      text: 'הארוך מבין מחלקות הביצוע, כמעט פי 2 מהממוצע. בעיקר בשבועות העמוסים של אוגוסט.',
    },
    {
      kind: 'insight',
      title: '4+ סבבים · 16% מהבריפים',
      text: 'מול 7%-10% בשאר המחלקות. רוב המקרים בקמפיינים ובמיתוג.',
    },
    {
      kind: 'achievement',
      title: 'קריאייטיב · יותר בריפים נסגרו',
      text: '140 בריפים נסגרו ברבעון 3, עלייה של 15% מרבעון 2, עם אותו מספר אנשים.',
    },
  ],
};

export const helper_308 = (e) => ({
  title: 'פירוט מחלקה · קריאייטיב',
  subtitle: '4 מנהלי קריאייטיב · 5 ארטים · 5 קופירייטרים · 140 בריפים ברבעון',
  pills: [
    {
      label: 'מחלקה:',
      value: 'קריאייטיב',
      options: ['קריאייטיב'],
    },
    {
      label: 'השוואה:',
      value: e,
      options: ['מחלקות דומות', 'לפי חודשים'],
    },
  ],
});

export const infoValue = {
  ...insightValue,
  section: helper_308('מחלקות דומות'),
  rows: [
    [
      listFn('בריפים', 'מספר הבריפים שנסגרו', helper_307(['140', '62', '98', '22']), 'none'),
      listFn(
        'עמידה במועדי הגשה',
        '% מהבריפים שעמדו במועד ההגשה',
        helper_307(['84%', '89%', '93%', '91%'], true),
        'none',
      ),
      listFn('ממוצע סבבים', 'סבבים לבריף · ממוצע', helper_307(['2.6', '2.3', '2.2', '2.0']), 'none'),
      listFn(
        'עומס מול קיבולת',
        '% מהקיבולת · ממוצע שבועי',
        helper_307(['108%', '92%', '96%', '70%'], true),
        'info',
      ),
    ],
    [
      listFn(
        "מענה בצ'אט",
        'שעות · ממוצע מענה להודעות אישיות',
        helper_307(['1:50 שעות', '0:50 שעות', '1:05 שעות', '0:40 שעות'], true),
        'none',
      ),
      listFn('בריפים ב-4+ סבבים', '% מהבריפים שנסגרו', helper_307(['16%', '10%', '7%', '8%'], true)),
      listFn(
        'תיקוני מאשרים',
        '% מהבריפים שהוחזרו לפני התקציבאות',
        helper_307(['24%', '15%', '12%', '10%'], true),
        'none',
      ),
      listFn(
        'זמן עבודה ממוצע לבריף',
        'שעות עבודה בפועל · ממוצע לבריף',
        helper_307(['7.2 שעות', '3.1 שעות', '4.4 שעות', '2.6 שעות']),
      ),
    ],
  ],
};

export const infoValue_2 = {
  ...insightValue,
  section: helper_308('לפי חודשים'),
  rows: [
    [
      chartFn(
        'בריפים',
        'מספר הבריפים שנסגרו',
        helper_306(['41', '43', '38', '44', '48', '48']),
        void 0,
        'none',
      ),
      chartFn(
        'עמידה במועדי הגשה',
        '% מהבריפים שעמדו במועד ההגשה',
        helper_306(['82%', '84%', '83%', '86%', '80%', '86%'], [4]),
        void 0,
        'none',
      ),
      chartFn(
        'ממוצע סבבים',
        'סבבים לבריף · ממוצע',
        helper_306(['2.6', '2.5', '2.4', '2.5', '2.8', '2.5']),
        void 0,
        'none',
      ),
      chartFn(
        'עומס מול קיבולת',
        '% מהקיבולת · ממוצע שבועי',
        helper_306(['90%', '95%', '98%', '96%', '122%', '106%'], [4]),
        void 0,
        'info',
      ),
    ],
    [
      chartFn(
        "מענה בצ'אט",
        'שעות · ממוצע מענה להודעות אישיות',
        helper_306(['1:20', '1:25', '1:30', '1:35', '2:10', '1:45'], [4]),
        void 0,
        'none',
      ),
      chartFn(
        'בריפים ב-4+ סבבים',
        '% מהבריפים שנסגרו',
        helper_306(['12%', '11%', '12%', '14%', '20%', '14%'], [4]),
      ),
      chartFn(
        'תיקוני מאשרים',
        '% מהבריפים שהוחזרו לפני התקציבאות',
        helper_306(['18%', '17%', '19%', '22%', '28%', '22%'], [4]),
        void 0,
        'none',
      ),
      chartFn(
        'זמן עבודה ממוצע לבריף',
        'שעות עבודה בפועל · ממוצע לבריף',
        helper_306(['6.8', '6.9', '7.0', '7.1', '8.4', '7.3']),
      ),
    ],
  ],
};

export const value_149 = ['יניב אשואל', 'דנה אבידר', 'איתי שפירא', 'ליה רז', 'רוני משולם'];

export const helper_309 = (e, t = true) =>
  value_149.map((n, r) => ({
    label: n,
    stat: e[r],
    red: (t && r === 0) || void 0,
  }));

export const helper_310 = (e, t) => [
  t,
  {
    label: 'קבוצה:',
    value: 'קריאייטיב · ארט',
    options: ['קריאייטיב · ארט'],
  },
  {
    label: 'אדם:',
    value: e,
    options: ['כולם', ...value_149],
  },
];

export const infoValue_3 = {
  title: 'אנשים · קריאייטיב · ארט',
  subtitle: 'רבעון 3 · 01.07-30.09 · 5 ארטים · השוואה לממוצע הקבוצה',
  pills: helper_310('כולם', value_146),
  tiles: [
    {
      value: '5',
      label: 'אנשים בקבוצה',
      sub: '1 בחופשה חלק מהרבעון',
    },
    {
      value: '4.6',
      label: 'שיבוצים פעילים לאדם',
      sub: 'ממוצע שבועי · יעד 5',
    },
    {
      value: '88%',
      label: 'עמידה במועדי הגשה',
      sub: '+2% מרבעון קודם',
    },
    {
      value: '2.6',
      label: 'ממוצע סבבים',
      sub: 'לבריף · ללא שינוי',
    },
    {
      value: '1:24',
      label: "מענה בצ'אט",
      sub: 'שעות · ממוצע הקבוצה',
    },
  ],
  rows: [
    [
      listFn('שיבוצים שנסגרו', 'מספר השיבוצים שהסתיימו', helper_309(['38', '33', '29', '27', '14'], false)),
      listFn(
        'עמידה במועדי הגשה',
        '% מהשיבוצים שעמדו במועד ההגשה',
        helper_309(['81%', '88%', '90%', '92%', '89%']),
      ),
      listFn('ממוצע סבבים', 'סבבים לבריף · ממוצע', helper_309(['3.1', '2.5', '2.3', '2.4', '2.2'])),
      listFn(
        'עומס מול קיבולת',
        '% מהיעד · שיבוצים פעילים בשבוע',
        helper_309(['128%', '104%', '96%', '92%', '60%']),
        'info',
      ),
    ],
    [
      listFn(
        "מענה בצ'אט",
        'שעות · ממוצע מענה להודעות אישיות',
        helper_309(['2:10', '1:20', '1:05', '0:55', '1:30']),
      ),
      listFn(
        'זמן מתן אישור',
        'שעות · ממוצע מקבלת עבודה לאישור',
        helper_309(['3:40', '2:10', '1:50', '2:00', '2:30']),
      ),
      listFn(
        'זמן עבודה ממוצע לבריף',
        'שעות עבודה בפועל · ממוצע לבריף',
        helper_309(['7.8', '6.9', '6.4', '7.0', '6.1'], false),
      ),
      listFn(
        'סיכומים שנשלחו בזמן',
        '% מהעבודות שהסתיימו עם סיכום מיד',
        helper_309(['72%', '91%', '95%', '88%', '90%']),
      ),
    ],
  ],
  railSubtitle: 'ארטים · רבעון 3',
  insights: [
    {
      kind: 'insight',
      title: 'יניב אשואל · עומס מעל היעד',
      text: '128% מהיעד לאורך הרבעון. באותה תקופה העמידה במועדי הגשה שלו ירדה ל-81% וזמן מתן האישור התארך. כדאי לבדוק חלוקה מחדש של שיבוצים.',
    },
    {
      kind: 'insight',
      title: 'יניב אשואל · סיכומים שלא נשלחו',
      text: '28% מהעבודות שסיים נשארו בלי הודעת סיכום מיד, מול 9% בממוצע הארטים. כנראה בגלל העומס.',
    },
    {
      kind: 'insight',
      title: 'רוני משולם · חלק מהרבעון בחופשה',
      text: '14 שיבוצים בלבד. המספרים שלה מחושבים רק על הימים שעבדה, ולכן העומס שלה נמוך.',
    },
    {
      kind: 'insight',
      title: 'ליה רז · עמידה גבוהה בדדליינים',
      text: "92% עמידה, הגבוה בקבוצה, עם מענה מהיר בצ'אט (0:55 שעות).",
    },
    {
      kind: 'achievement',
      title: 'דנה אבידר · יציבה לאורך הרבעון',
      text: 'עומס של 104% ועדיין 88% עמידה במועדי הגשה ו-91% סיכומים בזמן.',
    },
  ],
};

export const infoValue_4 = {
  title: 'אנשים · יניב אשואל',
  subtitle: 'ארט · קריאייטיב · 6 חודשים אחרונים · קו מקווקו = ממוצע הארטים',
  pills: helper_310('יניב אשואל', value_147),
  tiles: [
    {
      value: '38',
      label: 'שיבוצים שנסגרו',
      sub: 'ברבעון 3 · ממוצע הארטים 28',
    },
    {
      value: '128%',
      label: 'עומס מול קיבולת',
      sub: 'מהיעד · ממוצע הארטים 96%',
    },
    {
      value: '81%',
      label: 'עמידה במועדי הגשה',
      sub: 'ממוצע הארטים 88%',
    },
    {
      value: '3.1',
      label: 'ממוצע סבבים',
      sub: 'ממוצע הארטים 2.5',
    },
    {
      value: '2:10',
      label: "מענה בצ'אט",
      sub: 'שעות · ממוצע הארטים 1:24',
    },
  ],
  rows: [
    [
      chartFn(
        'שיבוצים שנסגרו',
        'מספר השיבוצים שהסתיימו',
        helper_306(['12', '13', '11', '13', '12', '13']),
        '9.5',
      ),
      chartFn(
        'עמידה במועדי הגשה',
        '% מהשיבוצים שעמדו במועד ההגשה',
        helper_306(['86%', '85%', '84%', '83%', '76%', '84%'], [4]),
        '86%',
      ),
      chartFn(
        'ממוצע סבבים',
        'סבבים לבריף · ממוצע',
        helper_306(['2.6', '2.7', '2.8', '2.9', '3.4', '3.0'], [4]),
        '2.5',
      ),
      chartFn(
        'עומס מול קיבולת',
        '% מהיעד · שיבוצים פעילים בשבוע',
        helper_306(['104%', '108%', '112%', '118%', '142%', '124%'], [4, 5]),
        '95%',
        'info',
      ),
    ],
    [
      chartFn(
        "מענה בצ'אט",
        'שעות · ממוצע מענה להודעות אישיות',
        helper_306(['1:20', '1:30', '1:35', '1:50', '2:45', '1:55'], [4]),
        '1:25',
      ),
      chartFn(
        'זמן מתן אישור',
        'שעות · ממוצע מקבלת עבודה לאישור',
        helper_306(['2:20', '2:30', '2:40', '3:10', '4:20', '3:30'], [4, 5]),
        '2:26',
      ),
      chartFn(
        'זמן עבודה ממוצע לבריף',
        'שעות עבודה בפועל · ממוצע לבריף',
        helper_306(['7.2', '7.4', '7.5', '7.6', '8.4', '7.4']),
        '6.8',
      ),
      chartFn(
        'סיכומים שנשלחו בזמן',
        '% מהעבודות שהסתיימו עם סיכום מיד',
        helper_306(['88%', '85%', '82%', '78%', '62%', '76%'], [4]),
        '88%',
      ),
    ],
    [
      listFn(
        'בריפים לפי פעולה',
        '5 הפעולות העיקריות · מספר בריפים · ממוצע סבבים',
        helper_305([
          ['עיצוב מאסטרים וסקיצות', '18 בריפים · 2.4 סבבים'],
          ['פיתוח קונספטים ומהלכים', '12 בריפים · 3.6 סבבים'],
          ['עיצוב חדש על בסיס קיים', '9 בריפים · 2.1 סבבים'],
          ['פיתוח שפה חזותית ומיתוג', '6 בריפים · 4.8 סבבים', 1],
          ['עיצוב לדיגיטל', '5 בריפים · 2.6 סבבים'],
        ]),
      ),
      listFn(
        'בריפים לפי לקוח',
        'מספר בריפים · ממוצע סבבים',
        helper_305([
          ['בזק', '12 בריפים · 3.4 סבבים'],
          ['לומינה', '10 בריפים · 2.6 סבבים'],
          ['נובה מרקט', '9 בריפים · 2.4 סבבים'],
          ['דנונה', '8 בריפים · 3.2 סבבים'],
          ['כלל', '7 בריפים · 2.5 סבבים'],
        ]),
      ),
    ],
    [
      listFn(
        '5 הבריפים הארוכים',
        'ימים מהשיבוץ ועד הסגירה',
        helper_305([
          ['בזק · שילוט לסניפים', '18 ימים · 5 סבבים', 1],
          ['דנונה · יוגורט חלבון', '15 ימים · 4 סבבים'],
          ['לומינה · תאורה לבית', '12 ימים · 4 סבבים'],
          ['נובה מרקט · קולקציית החורף', '11 ימים · 3 סבבים'],
          ['בזק · מהלך סיבים לבית', '10 ימים · 3 סבבים'],
        ]),
      ),
      listFn(
        'התפלגות סבבים',
        '% מהבריפים · מול ממוצע הארטים',
        helper_305([
          ['סבב 1', '22% · ארטים 34%'],
          ['2-3 סבבים', '46% · ארטים 48%'],
          ['4 סבבים', '18% · ארטים 12%'],
          ['5+ סבבים', '14% · ארטים 6%', 1],
        ]),
      ),
    ],
  ],
  railSubtitle: 'יניב אשואל · 6 חודשים',
  insights: [
    {
      kind: 'insight',
      title: 'אוגוסט · עומס של 142%',
      text: 'החודש העמוס ביותר. באותו חודש העמידה במועדי הגשה ירדה ל-76%, וזמן מתן האישור עלה ל-4:20 שעות.',
    },
    {
      kind: 'insight',
      title: 'העומס לא ירד אחרי אוגוסט',
      text: '124% בספטמבר, מעל היעד כבר 6 חודשים ברציפות. כדאי לבדוק חלוקה מחדש של שיבוצים.',
    },
    {
      kind: 'insight',
      title: 'סיכומים שנשלחו בזמן · ירידה',
      text: 'מ-88% באפריל ל-62% באוגוסט. ככל שהעומס עלה, יותר עבודות נשארו בלי הודעת סיכום.',
    },
    {
      kind: 'insight',
      title: 'זמן עבודה לבריף · יציב',
      text: '7.2-7.6 שעות ברוב החודשים, קרוב לממוצע. הבעיה היא כמות השיבוצים ולא קצב העבודה.',
    },
    {
      kind: 'achievement',
      title: 'הכי הרבה שיבוצים שנסגרו',
      text: '38 שיבוצים ברבעון 3, מול 28 בממוצע הארטים.',
    },
  ],
};

export const helper_311 = (e, t) => [
  t,
  {
    label: 'צוות:',
    value: 'כל הצוותים',
    options: ['כל הצוותים'],
  },
  {
    label: 'לקוח:',
    value: e,
    options: ['כולם', 'בזק'],
  },
];

export const insightValue_2 = {
  title: 'לקוחות · כל הלקוחות',
  subtitle: 'רבעון 3 · 01.07-30.09 · 15 לקוחות · 5 המובילים בהיקף · השוואה לממוצע הלקוחות',
  pills: helper_311('כולם', value_146),
  tiles: [
    {
      value: '15',
      label: 'לקוחות פעילים',
      sub: '93 בריפים פעילים',
    },
    {
      value: '9.5',
      label: 'בריפים שנסגרו ללקוח',
      sub: 'ממוצע · 142 בריפים שנסגרו',
    },
    {
      value: '84%',
      label: 'עמידה במועדי הגשה',
      sub: '-2% מרבעון קודם',
    },
    {
      value: '2.7',
      label: 'ממוצע סבבים',
      sub: 'לבריף · +0.2 מרבעון קודם',
    },
    {
      value: '04',
      label: 'בריפים מוקפאים כרגע',
      sub: 'הכי ותיק: 9 ימים · בזק',
    },
  ],
  rows: [
    [
      listFn(
        'בריפים שנסגרו',
        'מספר הבריפים שנסגרו',
        helper_305([
          ['בזק', '24'],
          ['דנונה', '19'],
          ['לומינה', '16'],
          ['נובה מרקט', '14'],
          ['כלל', '12'],
        ]),
      ),
      listFn(
        'עמידה במועדי הגשה',
        '% מהבריפים שעמדו במועד ההגשה · 5 הנמוכים',
        helper_305([
          ['בזק', '78%', 1],
          ['PayBox', '80%'],
          ['נובה מרקט', '83%'],
          ['מילקי', '84%'],
          ['דנונה', '86%'],
        ]),
      ),
      listFn(
        'ממוצע סבבים',
        'סבבים לבריף · ממוצע',
        helper_305([
          ['כלל', '4.3', 1],
          ['בזק', '3.4'],
          ['מילקי', '3.3'],
          ['דנונה', '3.2'],
          ['yes', '3.0'],
        ]),
      ),
      listFn(
        'בריפים שהוקפאו',
        '% מהבריפים שהוקפאו ברבעון',
        helper_305([
          ['בזק', '12%', 1],
          ['דנונה', '9%'],
          ['לומינה', '7%'],
          ['כלל', '5%'],
          ['פלאפון', '4%'],
        ]),
      ),
    ],
    [
      listFn(
        'הוחזרו להשלמה',
        '% מהבריפים שהוחזרו לתקציבאות',
        helper_305([
          ['דנונה', '24%', 1],
          ['ORA', '18%'],
          ['נובה מרקט', '16%'],
          ['בזק', '12%'],
          ["תפוצ'יפס", '11%'],
        ]),
      ),
      listFn(
        'זמן עבודה ממוצע לבריף',
        'שעות עבודה בפועל · ממוצע לבריף',
        helper_305([
          ['כלל', '11.6', 1],
          ['בזק', '9.4'],
          ['ORA', '8.8'],
          ['מילקי', '8.1'],
          ['דנונה', '7.1'],
        ]),
      ),
      listFn(
        'הארכות מועד',
        '% מהבריפים שקיבלו הארכה',
        helper_305([
          ['בזק', '22%', 1],
          ['PayBox', '19%', 1],
          ['נובה מרקט', '14%'],
          ['דנונה', '12%'],
          ['yes', '11%'],
        ]),
      ),
      listFn(
        'בריפים שנעצרו',
        'מספר הבריפים שנעצרו ברבעון',
        helper_305([
          ['פלאפון', '3', 1],
          ['yes', '2'],
          ['דנונה', '2'],
          ['כלל', '1'],
          ['מילקי', '1'],
        ]),
      ),
    ],
  ],
  railSubtitle: 'כל הלקוחות · רבעון 3',
  insights: [
    {
      kind: 'insight',
      title: 'כלל · הרבה סבבים ושעות',
      text: '4.3 סבבים בממוצע ו-28% מהבריפים עברו 4 סבבים ומעלה. גם זמן העבודה לבריף הגבוה ביותר, 11.6 שעות. כדאי לבדוק את איכות הבריפים בכניסה.',
    },
    {
      kind: 'insight',
      title: 'דנונה · הוחזרו להשלמה',
      text: '24% מהבריפים הוחזרו לתקציבאות להשלמת מידע, מול 14% בממוצע. כדאי לחזק את שלב הבדיקה לפני השיבוץ.',
    },
    {
      kind: 'insight',
      title: 'בזק · הכי הרבה הקפאות',
      text: '12% מהבריפים של בזק הוקפאו ברבעון, פי 2 מממוצע הלקוחות. הבריף הוותיק בהקפאה כרגע מחכה 9 ימים לבדיקת תקציב.',
    },
    {
      kind: 'insight',
      title: 'בזק · הארכות ודדליינים',
      text: 'הלקוח הגדול ביותר (24 בריפים), עם 22% הארכות ו-78% עמידה במועדי הגשה, הנמוכה בקבוצה.',
    },
    {
      kind: 'achievement',
      title: 'לומינה · תהליך חלק',
      text: '2.6 סבבים, 88% עמידה במועדי הגשה ואף בריף שנעצר ברבעון.',
    },
  ],
};

export const insightValue_3 = {
  title: 'לקוחות · בזק',
  subtitle: 'בזק · 6 חודשים אחרונים · קו מקווקו = ממוצע הלקוחות',
  pills: helper_311('בזק', value_147),
  tiles: [
    {
      value: '24',
      label: 'בריפים שנסגרו',
      sub: 'ברבעון 3 · ממוצע הלקוחות 9.5',
    },
    {
      value: '22%',
      label: 'הארכות מועד',
      sub: 'ממוצע הלקוחות 12%',
    },
    {
      value: '78%',
      label: 'עמידה במועדי הגשה',
      sub: 'ממוצע הלקוחות 84%',
    },
    {
      value: '3.4',
      label: 'ממוצע סבבים',
      sub: 'ממוצע הלקוחות 2.7',
    },
    {
      value: '01',
      label: 'בריפים מוקפאים כרגע',
      sub: 'בהקפאה 9 ימים · בדיקת תקציב',
    },
  ],
  rows: [
    [
      chartFn('בריפים שנסגרו', 'מספר הבריפים שנסגרו', helper_306(['6', '7', '8', '7', '8', '9']), '2.8'),
      chartFn(
        'עמידה במועדי הגשה',
        '% מהבריפים שעמדו במועד ההגשה',
        helper_306(['81%', '84%', '80%', '82%', '76%', '72%'], [5]),
        '71%',
      ),
      chartFn(
        'ממוצע סבבים',
        'סבבים לבריף · ממוצע',
        helper_306(['3.2', '2.9', '3.0', '3.1', '3.6', '4.1'], [5]),
        '2.5',
      ),
      chartFn(
        'בריפים בסבב 4+',
        '% מהבריפים שעברו 4 סבבים ומעלה',
        helper_306(['16%', '10%', '14%', '12%', '20%', '24%'], [4, 5]),
        '11.3%',
      ),
    ],
    [
      chartFn(
        'הוחזרו להשלמה',
        '% מהבריפים שהוחזרו לתקציבאות',
        helper_306(['12%', '13%', '11%', '10%', '12%', '14%']),
        '12.3%',
      ),
      chartFn(
        'זמן עבודה ממוצע לבריף',
        'שעות עבודה בפועל · ממוצע לבריף',
        helper_306(['8.4', '8.2', '8.6', '8.0', '9.9', '10.8'], [5]),
        '6.8',
      ),
      chartFn(
        'הארכות מועד',
        '% מהבריפים שקיבלו הארכה',
        helper_306(['15%', '14%', '17%', '16%', '24%', '28%'], [4, 5]),
        '11.4%',
      ),
      chartFn(
        'בריפים שהוקפאו',
        '% מהבריפים שהוקפאו בחודש',
        helper_306(['4%', '0%', '12%', '4%', '4%', '8%'], [2]),
        '6%',
      ),
    ],
    [
      listFn(
        'בריפים לפי נושא',
        '5 הנושאים העיקריים · מספר בריפים · ממוצע סבבים',
        helper_305([
          ['קמפיין', '14 בריפים · 3.8 סבבים'],
          ['סושיאל', '12 בריפים · 2.4 סבבים'],
          ['אלמנטים בודדים', '9 בריפים · 1.9 סבבים'],
          ['BTL', '6 בריפים · 3.1 סבבים'],
          ['דיגיטל ואינטראקטיב', '4 בריפים · 4.5 סבבים', 1],
        ]),
      ),
      listFn(
        'בריפים לפי מחלקה',
        'מספר בריפים · ממוצע סבבים',
        helper_305([
          ['קריאייטיב', '18 בריפים · 3.6 סבבים'],
          ['סושיאל', '12 בריפים · 2.4 סבבים'],
          ['סטודיו', '11 בריפים · 1.8 סבבים'],
          ['סטודיו AI', '4 בריפים · 2.9 סבבים'],
        ]),
      ),
    ],
    [
      listFn(
        '5 הבריפים הארוכים',
        'ימים מהשיבוץ ועד הסגירה',
        helper_305([
          ['שילוט לסניפים · קריאייטיב', '18 ימים · 5 סבבים', 1],
          ['מהלך סיבים לבית · קריאייטיב', '15 ימים · 4 סבבים'],
          ['קמפיין 5G · סושיאל', '13 ימים · 4 סבבים'],
          ['חוברת מבצעים · סטודיו', '11 ימים · 3 סבבים'],
          ['באנרים לאתר · סטודיו', '9 ימים · 2 סבבים'],
        ]),
      ),
      listFn(
        'התפלגות סבבים',
        '% מהבריפים · מול ממוצע הלקוחות',
        helper_305([
          ['סבב 1', '18% · לקוחות 30%'],
          ['2-3 סבבים', '46% · לקוחות 50%'],
          ['4 סבבים', '20% · לקוחות 12%'],
          ['5+ סבבים', '16% · לקוחות 8%', 1],
        ]),
      ),
    ],
    [
      listFn(
        '5 בעלי התפקיד על הלקוח',
        'מספר בריפים שעבדו עליהם',
        helper_305([
          ['יניב אשואל · ארט', '12 בריפים'],
          ['הילה מזרחי · יוצרת תוכן', '9 בריפים'],
          ['דנה אבידר · ארט', '8 בריפים'],
          ['איתי שפירא · ארט', '6 בריפים'],
          ['רוני משולם · ארט', '4 בריפים'],
        ]),
      ),
      listFn(
        '5 הבריפים עם הכי הרבה סבבים',
        'סבבים · ימים מהשיבוץ ועד הסגירה',
        helper_305([
          ['שילוט לסניפים · קריאייטיב', '5 סבבים · 18 ימים', 1],
          ['מיניסייט מבצע חורף · קריאייטיב', '5 סבבים · 12 ימים', 1],
          ['מהלך סיבים לבית · קריאייטיב', '4 סבבים · 15 ימים'],
          ['קמפיין 5G · סושיאל', '4 סבבים · 13 ימים'],
          ['פליירים לסניפים · סטודיו', '4 סבבים · 7 ימים'],
        ]),
      ),
    ],
  ],
  railSubtitle: 'בזק · 6 חודשים',
  insights: [
    {
      kind: 'insight',
      title: 'ספטמבר · ירידה בעמידה במועדי הגשה',
      text: '72% עמידה, הנמוך בחצי השנה. באותו חודש 28% מהבריפים קיבלו הארכה ו-24% עברו 4 סבבים ומעלה.',
    },
    {
      kind: 'insight',
      title: 'הסבבים עולים מאז יולי',
      text: 'מ-3.1 ביולי ל-4.1 בספטמבר. רוב הסבבים הנוספים בבריפי קריאייטיב (3.6 בממוצע). כדאי לבדוק את הבריפים בכניסה.',
    },
    {
      kind: 'insight',
      title: 'דיגיטל ואינטראקטיב · הרבה סבבים',
      text: '4 בריפים בלבד, אבל 4.5 סבבים בממוצע, פי 1.7 מממוצע הלקוחות.',
    },
    {
      kind: 'insight',
      title: 'יוני · 12% הקפאות',
      text: 'החודש עם הכי הרבה בריפים שהוקפאו, בעיקר בדיקות תקציב. כרגע בריף אחד בהקפאה, 9 ימים.',
    },
    {
      kind: 'achievement',
      title: 'הלקוח הפעיל ביותר',
      text: '24 בריפים נסגרו ברבעון 3, מול 9.5 בממוצע הלקוחות.',
    },
  ],
};

export const insightValue_4 = {
  title: 'תהליך וזמנים · כל הבריפים',
  subtitle: 'רבעון 3 · 01.07-30.09 · 142 בריפים שנסגרו · 5 החריגים בכל מדד',
  pills: [
    value_146,
    {
      label: 'מחלקה:',
      value: 'כל המחלקות',
      options: ['כל המחלקות'],
    },
  ],
  tiles: [
    {
      value: '5.6',
      label: 'זמן ממוצע לבריף',
      sub: 'ימים · מכניסה ועד סגירה',
    },
    {
      value: '34%',
      label: 'זמן עבודה בפועל',
      sub: 'מזמן הבריף · השאר המתנה',
    },
    {
      value: '38%',
      label: 'בריפים שנתקעו',
      sub: 'לפחות פעם אחת בתהליך',
    },
    {
      value: '28%',
      label: 'נתקעו באישור',
      sub: 'השלב הבעייתי ביותר',
    },
    {
      value: '84%',
      label: 'עמידה במועדי הגשה',
      sub: '-2% מרבעון קודם',
    },
  ],
  chain: {
    title: 'שרשרת הבריף',
    subtitle: '% מהבריפים שנתקעו בכל שלב · נתקע = פי 2 מהזמן הרגיל של השלב',
    links: [
      {
        role: 'תקציבאות',
        meta: 'מפתיחה עד שליחה',
        value: '9%',
        unit: 'נתקעו',
        foot: 'עיכוב ממוצע 0.6 ימים',
      },
      {
        role: 'טראפיק',
        meta: 'משליחה עד שיבוץ',
        value: '17%',
        unit: 'נתקעו',
        foot: 'עיכוב ממוצע 7 שעות',
      },
      {
        role: 'ביצוע',
        meta: 'זמן עבודה בפועל',
        value: '14%',
        unit: 'נתקעו',
        foot: 'עיכוב ממוצע 5 שעות',
      },
      {
        role: 'אישור',
        meta: 'מקבלת עבודה לאישור',
        value: '28%',
        unit: 'נתקעו',
        foot: 'עיכוב ממוצע 6 שעות',
        red: true,
        footRed: true,
      },
      {
        role: 'תקציבאות',
        meta: 'תיקוני לקוח',
        value: '31%',
        unit: 'מהבריפים',
        foot: '9% בחשיבה מחדש',
      },
    ],
  },
  railSubtitle: 'כל הבריפים · רבעון 3',
  insights: [
    {
      kind: 'insight',
      title: 'אישור · צוואר הבקבוק הקבוע',
      text: '28% מהבריפים נתקעו באישור, עם עיכוב ממוצע של 6 שעות. רוב העיכוב אצל מנהל הקריאייטיב (4:10 שעות). כדאי לשקול מאשר נוסף.',
    },
    {
      kind: 'insight',
      title: 'חזרה לתיקונים · הסיבה השנייה',
      text: '22% מהעיכובים נובעים מסבבים נוספים, בעיקר בקריאייטיב: 46% מהבריפים שם חזרו לסבב נוסף.',
    },
    {
      kind: 'insight',
      title: 'המעבר מקריאייטיב לסטודיו',
      text: '6.4 שעות בממוצע בין סיום הקריאייטיב לתחילת הסטודיו, המעבר האיטי במשרד. כדאי להגדיר העברה מסודרת.',
    },
    {
      kind: 'insight',
      title: 'מיתוג · נתקע הכי הרבה',
      text: '41% מבריפי המיתוג נתקעו לפחות פעם אחת, בעיקר באישור ובסבבים.',
    },
    {
      kind: 'achievement',
      title: 'החזרות נתפסות מוקדם',
      text: '46% מההחזרות להשלמה קורות כבר בבדיקת הטראפיק, לפני שהושקעה עבודה.',
    },
  ],
};

export const value_150 = ['אנשים', 'מחלקות ותפקידים'];

export const value_151 = {
  ...insightValue_4,
  section: {
    title: 'איפה בריפים נתקעים',
    subtitle: '6 סיבות · 38% מהבריפים נתקעו לפחות פעם אחת ברבעון',
    toggle: value_150,
  },
  rows: [
    [
      listFn(
        'למה בריפים נתקעים',
        '% מסך העיכובים',
        helper_305([
          ['אישורים', '28%', 1],
          ['חזרה לתיקונים', '22%'],
          ['שיבוצים', '17%'],
          ['מעבר בין מחלקות', '14%'],
          ['החזרה להשלמות', '11%'],
          ['זמני תגובה', '8%'],
        ]),
      ),
      listFn(
        'תקיעות · לפי נושא',
        '% מהבריפים שנתקעו · 5 הגבוהים',
        helper_305([
          ['מיתוג', '41%', 1],
          ['קמפיין', '33%'],
          ['מכרזים ופיתוח עסקי', '29%'],
          ['וידאו ואודיו', '24%'],
          ['דיגיטל ואינטראקטיב', '21%'],
        ]),
      ),
      listFn(
        'מעבר בין מחלקות',
        'שעות · מסיום שלב ועד תחילת הבא',
        helper_305([
          ['קריאייטיב ← סטודיו', '6.4', 1],
          ['קריאייטיב ← סטודיו AI', '5.1'],
          ['סושיאל ← סטודיו', '3.2'],
          ['סטודיו ← סושיאל', '2.0'],
        ]),
        'none',
      ),
      listFn(
        'החזרה להשלמות · לפי שלב',
        '% מההחזרות',
        helper_305([
          ['בבדיקת טראפיק', '46%'],
          ['לפני שיבוץ', '22%'],
          ['בזמן העבודה', '18%'],
          ['באישור', '14%'],
        ]),
      ),
    ],
    [
      listFn(
        'אישורים · לפי תפקיד',
        'שעות · מקבלת עבודה לאישור',
        helper_305([
          ['מנהל קריאייטיב', '4:10', 1],
          ['מנהלת סושיאל', '3:20'],
          ['מנהל סטודיו', '2:10'],
          ['ניהול תקציבאות', '1:40'],
        ]),
      ),
      listFn(
        'זמני תגובה · לפי תפקיד',
        "שעות · מענה ממוצע בצ'אט",
        helper_305([
          ['מנהל קריאייטיב', '3:10', 1],
          ['קופי', '2:20'],
          ['ארט', '2:00'],
          ['יוצרי תוכן', '1:20'],
          ['סטודיו', '0:50'],
        ]),
      ),
      listFn(
        'חזרה לתיקונים · לפי מחלקה',
        '% מהבריפים שחזרו לסבב נוסף',
        helper_305([
          ['קריאייטיב', '46%'],
          ['סטודיו AI', '38%'],
          ['סושיאל', '31%'],
          ['סטודיו', '18%'],
        ]),
      ),
      listFn(
        'קופה מהירה · לפי מחלקה',
        'קופות שנפתחו · שעות עד סגירה',
        helper_305([
          ['סטודיו', '38 · 2.4'],
          ['סטודיו AI', '14 · 3.1'],
          ['קריאייטיב', '9 · 4.6', 1],
          ['סושיאל', '7 · 1.8'],
        ]),
      ),
    ],
  ],
};

export const value_152 = {
  ...insightValue_4,
  section: {
    title: 'איפה בריפים נתקעים',
    subtitle: '5 האנשים החריגים בכל מדד · אדום = פי 1.5 מממוצע התפקיד',
    toggle: value_150,
  },
  rows: [
    [
      listFn(
        "זמני תגובה ארוכים בצ'אט",
        'שעות · מענה ממוצע',
        helper_305([
          ['יניב אשואל · ארט', '2:10', 1],
          ['גיא נחום · תקציבאי', '1:55'],
          ['איתי שפירא · ארט', '1:40'],
          ['הילה מזרחי · יוצרת תוכן', '1:35'],
          ['רעות ברק · תקציבאית', '1:30'],
        ]),
      ),
      listFn(
        'עיכובים באישורים',
        'שעות · מקבלת עבודה ועד אישור',
        helper_305([
          ['יעל כהן · ראש צוות', '4:10', 1],
          ['קרן שגיא · ראש צוות', '3:20'],
          ['ענבל רוזנטל · תקציבאית', '2:50'],
          ['נועה לוי · תקציבאית', '2:20'],
          ['גיא נחום · תקציבאי', '2:00'],
        ]),
      ),
      listFn(
        'החזרות לתיקונים',
        '% מהעבודות שהחזירו לתיקונים',
        helper_305([
          ['קרן שגיא · ראש צוות', '38%', 1],
          ['נועה לוי · תקציבאית', '31%'],
          ['רעות ברק · תקציבאית', '28%'],
          ['ענבל רוזנטל · תקציבאית', '24%'],
          ['גיא נחום · תקציבאי', '21%'],
        ]),
        'none',
      ),
      listFn(
        'טיפול ארוך בקופה מהירה',
        'שעות · מפתיחה ועד סגירה',
        helper_305([
          ['תמר הדר · סטודיו', '4.1', 1],
          ['עדי שלום · דיגיטל', '2.9'],
          ['אלון כרמי · סטודיו', '2.6'],
          ['מורן ביטון · דיגיטל', '2.4'],
          ['איתי רוזן · סטודיו', '2.2'],
        ]),
      ),
    ],
    [
      listFn(
        'החזרות להשלמות',
        '% מהבריפים שהוחזרו להשלמה',
        helper_305([
          ['גיא נחום · תקציבאי', '26%', 1],
          ['רעות ברק · תקציבאית', '19%'],
          ['ענבל רוזנטל · תקציבאית', '17%'],
          ['נועה לוי · תקציבאית', '15%'],
          ['קרן שגיא · ראש צוות', '12%'],
        ]),
      ),
      listFn(
        'תיקונים פנימיים',
        '% מהעבודות שחזרו לתיקון מהמאשרים',
        helper_305([
          ['דנה אבידר · ארט', '28%', 1],
          ['הילה מזרחי · יוצרת תוכן', '22%'],
          ['איתי שפירא · ארט', '19%'],
          ['ליה רז · ארט', '15%'],
          ['רוני משולם · ארט', '12%'],
        ]),
      ),
      listFn(
        'התחלת עבודה',
        'שעות · משיבוץ ועד התחלה',
        helper_305([
          ['איתי שפירא · ארט', '6.1', 1],
          ['הילה מזרחי · יוצרת תוכן', '4.4'],
          ['דנה אבידר · ארט', '3.9'],
          ['רוני משולם · ארט', '3.6'],
          ['ליה רז · ארט', '3.1'],
        ]),
      ),
      listFn(
        'עיכובים בסגירה וסיכומים',
        'שעות · מסיום עבודה ועד סיכום או סגירה',
        helper_305([
          ['יניב אשואל · ארט', '5.2', 1],
          ['מאיה רוזן · טראפיק', '4.4', 1],
          ['איתי שפירא · ארט', '3.1'],
          ['דנה לוין · טראפיק', '2.9'],
          ['הילה מזרחי · יוצרת תוכן', '2.8'],
        ]),
      ),
    ],
  ],
};

export const sectionValue = {
  מחלקות: {
    states: [infoValue, infoValue_2],
    switchBy: {
      where: 'section',
      index: 1,
    },
  },
  אנשים: {
    states: [infoValue_3, infoValue_4],
    switchBy: {
      where: 'header',
      index: 2,
    },
  },
  לקוחות: {
    states: [insightValue_2, insightValue_3],
    switchBy: {
      where: 'header',
      index: 2,
    },
  },
  'תהליך וזמנים': {
    states: [value_151, value_152],
    switchBy: {
      where: 'section',
      index: -1,
    },
  },
};

export function helper_312(e) {
  let t = 1779033703 ^ e.length;
  for (let n = 0; n < e.length; n++)
    ((t = Math.imul(t ^ e.charCodeAt(n), 3432918353)), (t = (t << 13) | (t >>> 19)));
  return () => (
    (t = Math.imul(t ^ (t >>> 16), 2246822507)),
    (t = Math.imul(t ^ (t >>> 13), 3266489909)),
    (t ^= t >>> 16),
    (t >>> 0) / 4294967296
  );
}

export const helper_313 = (e) => Math.round(e * 10) / 10;

export const helper_314 = (e) => `${Math.floor(e / 60)}:${String(Math.round(e % 60)).padStart(2, '0')}`;

export const helper_315 = (e) => helper_313(e).toFixed(1);

export const value_153 = ['04/26', '05/26', '06/26', '07/26', '08/26', '09/26'];

export const listFn_2 = (e, t, n, r = 'doc') => ({
  kind: 'list',
  title: e,
  subtitle: t,
  icon: r,
  rows: n,
});

export const chartFn_2 = (e, t, n, r, i = 'doc') => ({
  kind: 'chart',
  title: e,
  subtitle: t,
  icon: i,
  bars: n,
  avg: r,
});

export const value_154 = ['רבעון 3', '6 חודשים'];

export const helper_316 = (e) => ({
  label: 'תקופה:',
  value: e,
  options: value_154,
});

export function helper_317(e, t, n = 0.07, r = 0) {
  let i = helper_312(e);
  return value_153.map((e, a) => t * (1 + (i() - 0.5) * 2 * n + (a === 4 ? r : 0)));
}

export const helper_318 = (e, t) => (t === 'רבעון 3' ? e.slice(3) : e);

export const value_155 = new Set([
  'דנה אבידר',
  'ליה רז',
  'רוני משולם',
  'שני לביא',
  'מאיה הדר',
  'תמר רונן',
  'נועה שחר',
  'הילה מזרחי',
  'נוי פרידמן',
  'מיכל הדר',
  'תמר הדר',
  'עדי שלום',
  'מורן ביטון',
  'שירה פלג',
]);

export const value_156 = [
  {
    label: 'קריאייטיב · ארט',
    plural: 'ארטים',
    role: () => 'ארט',
    members: ['יניב אשואל', 'דנה אבידר', 'איתי שפירא', 'ליה רז', 'רוני משולם'],
    designed: [
      {
        closed: 38,
        dl: 81,
        rounds: 3.1,
        load: 128,
        chat: 130,
        appr: 220,
        work: 7.8,
        sum: 72,
      },
      {
        closed: 33,
        dl: 88,
        rounds: 2.5,
        load: 104,
        chat: 80,
        appr: 130,
        work: 6.9,
        sum: 91,
      },
      {
        closed: 29,
        dl: 90,
        rounds: 2.3,
        load: 96,
        chat: 65,
        appr: 110,
        work: 6.4,
        sum: 95,
      },
      {
        closed: 27,
        dl: 92,
        rounds: 2.4,
        load: 92,
        chat: 55,
        appr: 120,
        work: 7,
        sum: 88,
      },
      {
        closed: 14,
        dl: 89,
        rounds: 2.2,
        load: 60,
        chat: 90,
        appr: 150,
        work: 6.1,
        sum: 90,
      },
    ],
    actions: [
      'עיצוב מאסטרים וסקיצות',
      'פיתוח קונספטים ומהלכים',
      'עיצוב חדש על בסיס קיים',
      'פיתוח שפה חזותית ומיתוג',
      'עיצוב לדיגיטל',
    ],
  },
  {
    label: 'קריאייטיב · קופי',
    plural: 'קופירייטרים',
    role: () => 'קופי',
    members: ['דניאל גולן', 'שני לביא', 'עומר בן דוד', 'מאיה הדר', 'אלון שחר'],
    base: {
      closed: 30,
      dl: 88,
      rounds: 2.4,
      load: 98,
      chat: 70,
      appr: 120,
      work: 4.2,
      sum: 90,
    },
    actions: [
      'קופי למודעות',
      'פיתוח קונספטים ומהלכים',
      'תסריטים לוידאו ורדיו',
      'שמות וסלוגנים',
      'טקסטים לדיגיטל',
    ],
  },
  {
    label: 'קריאייטיב · מ. קריאייטיב',
    plural: 'מנהלי הקריאייטיב',
    role: (e) => (value_155.has(e) ? 'מנהלת קריאייטיב' : 'מנהל קריאייטיב'),
    members: ['אורי לביא', 'תמר רונן', 'עידו ברק', 'נועה שחר'],
    base: {
      closed: 21,
      dl: 90,
      rounds: 1.9,
      load: 96,
      chat: 150,
      appr: 210,
      work: 3,
      sum: 92,
    },
    actions: [
      'פיתוח קונספטים ומהלכים',
      'אישור קריאייטיב',
      'פיתוח שפה חזותית ומיתוג',
      'מכרזים ופיתוח עסקי',
      'השקות',
    ],
  },
  {
    label: 'סושיאל · יוצרי תוכן',
    plural: 'יוצרי התוכן',
    role: (e) => (value_155.has(e) ? 'יוצרת תוכן' : 'יוצר תוכן'),
    members: ['הילה מזרחי', 'אביב כהן', 'נוי פרידמן', 'עמית סלע', 'ליאור דהן'],
    base: {
      closed: 34,
      dl: 90,
      rounds: 2.3,
      load: 96,
      chat: 60,
      appr: 100,
      work: 3.1,
      sum: 89,
    },
    actions: ['פוסטים שוטפים', 'רילס וסרטונים קצרים', 'סטוריז', 'קמפיין ממומן', 'תגובה בזמן אמת'],
  },
  {
    label: 'סטודיו · ביצוע',
    plural: 'אנשי הביצוע',
    role: () => 'ביצוע',
    members: ['איתי רוזן', 'מיכל הדר', 'תמר הדר', 'אלון כרמי'],
    base: {
      closed: 46,
      dl: 93,
      rounds: 1.6,
      load: 100,
      chat: 50,
      appr: 80,
      work: 4.4,
      sum: 94,
    },
    actions: ['עימוד והכנה לדפוס', 'התאמות גדלים', 'שילוט', 'חוברות וקטלוגים', 'אריזות'],
  },
  {
    label: 'סטודיו · דיגיטל',
    plural: 'אנשי הדיגיטל',
    role: () => 'דיגיטל',
    members: ['עדי שלום', 'רון אלמוג', 'מורן ביטון'],
    base: {
      closed: 40,
      dl: 91,
      rounds: 1.9,
      load: 98,
      chat: 55,
      appr: 90,
      work: 3.8,
      sum: 92,
    },
    actions: ['באנרים', 'דפי נחיתה', 'אנימציה', 'ניוזלטרים', 'התאמות לרשתות'],
  },
  {
    label: 'סטודיו AI',
    plural: 'אנשי סטודיו AI',
    role: (e) => (['עומר דגן', 'שירה פלג'].includes(e) ? 'וידאו' : value_155.has(e) ? 'יוצרת AI' : 'יוצר AI'),
    members: ['אייל שחר', 'רועי ארבל', 'עומר דגן', 'שירה פלג'],
    base: {
      closed: 22,
      dl: 91,
      rounds: 2,
      load: 82,
      chat: 45,
      appr: 90,
      work: 2.6,
      sum: 93,
    },
    actions: ['וידאו AI', 'הדמיות מוצר', 'וריאציות לקמפיין', 'אנימציה', 'סאונד וקריינות'],
  },
];

export function helper_319(e) {
  if (e.designed) return e.designed;
  let t = e.base;
  return e.members.map((e, n) => {
    let r = helper_312('pm' + e),
      i = (e, t) => e * (1 + (r() - 0.5) * 2 * t),
      a = n === 0 ? 0.18 : 0;
    return {
      closed: Math.round(i(t.closed, 0.25) * (1 + a)),
      dl: Math.round(Math.min(97, i(t.dl, 0.04) - a * 30)),
      rounds: helper_313(i(t.rounds, 0.15) + a * 2),
      load: Math.round(i(t.load, 0.12) * (1 + a * 1.4)),
      chat: Math.round(i(t.chat, 0.3) * (1 + a)),
      appr: Math.round(i(t.appr, 0.25) * (1 + a)),
      work: helper_313(i(t.work, 0.12)),
      sum: Math.round(Math.min(98, i(t.sum, 0.05) - a * 60)),
    };
  });
}

export const helper_320 = (e, t) => e.reduce((e, n) => e + n[t], 0) / e.length;

export const value_157 = [
  'בזק',
  'דנונה',
  'לומינה',
  'נובה מרקט',
  'כלל',
  'פלאפון',
  'דיסקונט',
  'פרונטו קפה',
  'לוגיטק פתרונות',
  "תפוצ'יפס",
  'מילקי',
  'ORA',
  'PayBox',
  'yes',
  'אדלר חומסקי',
];

export const value_158 = {
  בזק: ['שילוט לסניפים', 'מהלך סיבים לבית', 'קמפיין 5G', 'באנרים לאתר', 'חוברת מבצעים'],
  דנונה: ['יוגורט חלבון', 'משקה יוגורט', 'אריזת חורף', 'פוסטים לחג'],
  לומינה: ['תאורה לבית', 'קטלוג אביב', 'השקת קולקציה'],
  'נובה מרקט': ['קולקציית החורף', 'מבצעי סוף השבוע', 'מועדון לקוחות'],
  כלל: ['השקת Clal Pay', 'דוח שנתי', 'סרטון מוצר'],
  פלאפון: ['השקת אייפון', 'מודעת השקה', 'סדרות רשתות'],
  דיסקונט: ['מסלול חיסכון', 'קמפיין משכנתאות', 'מבצע חורף'],
  'פרונטו קפה': ['תפריט חורף', 'מבצע קיץ'],
  'לוגיטק פתרונות': ['שילוט חנויות', 'השקת מקלדת'],
  "תפוצ'יפס": ['טעם חדש', 'אריזה מיוחדת'],
  מילקי: ['תחרות חורף', 'סדרת סטוריז'],
  ORA: ['השקת מותג', 'קטלוג'],
  PayBox: ['אנימציית מוצר', 'קמפיין העברות'],
  yes: ['סרטון השקה', 'פרומו סדרה'],
  'אדלר חומסקי': ['מצגת מכרז', 'שפה חזותית'],
};

export const helper_321 = (e, t) => {
  let n = t || value_157[Math.floor(e() * 8)],
    r = value_158[n];
  return {
    c: n,
    t: r[Math.floor(e() * r.length)],
  };
};

export const helper_322 = (e) => e.split(' ')[0];

export function closedFn_6(e) {
  let t = value_156.find((t) => t.label === e.group) || value_156[0],
    n = e.period,
    r = t.members.includes(e.person) ? e.person : 'כולם',
    i = [
      helper_316(n),
      {
        label: 'קבוצה:',
        value: t.label,
        options: value_156.map((e) => e.label),
      },
      {
        label: 'אדם:',
        value: r,
        options: ['כולם', ...t.members],
      },
    ],
    a = helper_319(t),
    o = (e) => helper_320(a, e),
    s = n === '6 חודשים',
    c = s ? 2 : 1,
    l = s ? '6 חודשים אחרונים · 04-09/26' : 'רבעון 3 · 01.07-30.09';
  if (r === 'כולם') {
    if (t === value_156[0] && !s)
      return {
        ...sectionValue.אנשים.states[0],
        pills: i,
      };
    let e = t.members.map((e, t) => ({
        n: e,
        p: a[t],
      })),
      n = (t, n, r) =>
        e.map(({ n: e, p: i }) => ({
          label: e,
          stat: n(t === 'closed' ? Math.round(i[t] * c * (s ? 0.96 : 1)) : i[t]),
          red: r?.(i[t]) || void 0,
        })),
      r = e.slice().sort((e, t) => t.p.load - e.p.load)[0],
      u = e.slice().sort((e, t) => t.p.dl - e.p.dl)[0],
      d = e.slice().sort((e, t) => t.p.closed - e.p.closed)[0];
    return {
      title: 'אנשים · ' + t.label,
      subtitle: `${l} · ${t.members.length} ${t.plural} · השוואה לממוצע הקבוצה`,
      pills: i,
      tiles: [
        {
          value: String(t.members.length),
          label: 'אנשים בקבוצה',
          sub: t.label,
        },
        {
          value: helper_315((o('load') / 100) * 4.8),
          label: 'שיבוצים פעילים לאדם',
          sub: 'ממוצע שבועי · יעד 5',
        },
        {
          value: Math.round(o('dl')) + '%',
          label: 'עמידה במועדי הגשה',
          sub: s ? 'ממוצע 6 חודשים' : '+1% מרבעון קודם',
        },
        {
          value: helper_315(o('rounds')),
          label: 'ממוצע סבבים',
          sub: 'לבריף · ללא שינוי',
        },
        {
          value: helper_314(o('chat')),
          label: "מענה בצ'אט",
          sub: 'שעות · ממוצע הקבוצה',
        },
      ],
      rows: [
        [
          listFn_2('שיבוצים שנסגרו', 'מספר השיבוצים שהסתיימו', n('closed', String)),
          listFn_2(
            'עמידה במועדי הגשה',
            '% מהשיבוצים שעמדו במועד ההגשה',
            n(
              'dl',
              (e) => e + '%',
              (e) => e < o('dl') - 4,
            ),
          ),
          listFn_2(
            'ממוצע סבבים',
            'סבבים לבריף · ממוצע',
            n('rounds', helper_315, (e) => e > o('rounds') + 0.4),
          ),
          listFn_2(
            'עומס מול קיבולת',
            '% מהיעד · שיבוצים פעילים בשבוע',
            n(
              'load',
              (e) => e + '%',
              (e) => e > 115,
            ),
            'info',
          ),
        ],
        [
          listFn_2(
            "מענה בצ'אט",
            'שעות · ממוצע מענה להודעות אישיות',
            n('chat', helper_314, (e) => e > o('chat') * 1.35),
          ),
          listFn_2(
            'זמן מתן אישור',
            'שעות · ממוצע מקבלת עבודה לאישור',
            n('appr', helper_314, (e) => e > o('appr') * 1.35),
          ),
          listFn_2('זמן עבודה ממוצע לבריף', 'שעות עבודה בפועל · ממוצע לבריף', n('work', helper_315)),
          listFn_2(
            'סיכומים שנשלחו בזמן',
            '% מהעבודות שהסתיימו עם סיכום מיד',
            n(
              'sum',
              (e) => e + '%',
              (e) => e < o('sum') - 10,
            ),
          ),
        ],
      ],
      railSubtitle: `${t.plural} · ${s ? '6 חודשים' : 'רבעון 3'}`,
      insights: [
        ...(r.p.load > 110
          ? [
              {
                kind: 'insight',
                title: `${r.n} · עומס מעל היעד`,
                text: `${r.p.load}% מהיעד. באותה תקופה העמידה במועדי הגשה ${r.p.dl < o('dl') ? 'ירדה ל-' + r.p.dl + '%' : 'נשארה ' + r.p.dl + '%'}. כדאי לבדוק חלוקה מחדש של שיבוצים.`,
              },
            ]
          : []),
        {
          kind: 'insight',
          title: `ממוצע ה${t.plural} · ${Math.round(o('dl'))}% עמידה`,
          text: `${helper_315(o('rounds'))} סבבים לבריף בממוצע ומענה של ${helper_314(o('chat'))} שעות בצ'אט.`,
        },
        {
          kind: 'insight',
          title: `${u.n} · עמידה גבוהה בדדליינים`,
          text: `${u.p.dl}% עמידה, הגבוה בקבוצה, עם מענה של ${helper_314(u.p.chat)} שעות בצ'אט.`,
        },
        {
          kind: 'achievement',
          title: `${d.n} · הכי הרבה שיבוצים`,
          text: `${Math.round(d.p.closed * c)} שיבוצים נסגרו, מול ${Math.round(o('closed') * c)} בממוצע ה${t.plural}.`,
        },
      ],
    };
  }
  if (r === 'יניב אשואל') {
    let e = sectionValue.אנשים.states[1];
    return {
      ...e,
      pills: i,
      subtitle: s ? e.subtitle : e.subtitle.replace('6 חודשים אחרונים', 'רבעון 3 · 07-09/26'),
      rows: e.rows.map((e, t) =>
        t < 2
          ? e.map((e) =>
              e.kind === 'chart'
                ? {
                    ...e,
                    bars: helper_318(e.bars, n),
                  }
                : e,
            )
          : e,
      ),
    };
  }
  let u = a[t.members.indexOf(r)],
    d = helper_312('l4b' + r),
    f = u.load > 110,
    p = (e, t, i, a, s, c = 1, l = 'doc') => {
      let d = helper_317(r + i, u[i] * c, 0.07, f && i !== 'dl' && i !== 'sum' ? 0.14 : f ? -0.1 : 0),
        p = d.reduce((e, t) => e + t, 0) / 6,
        m = i !== 'dl' && i !== 'sum',
        h = (e) => (m ? e > p * 1.05 : e < p * 0.97);
      return chartFn_2(
        e,
        t,
        helper_318(
          d.map((e, t) => ({
            label: value_153[t],
            value: a(
              i === 'closed' ? Math.round(e) : i === 'rounds' || i === 'work' ? helper_313(e) : Math.round(e),
            ),
            red: (s?.(e) && h(e)) || void 0,
          })),
          n,
        ),
        a(
          i === 'closed'
            ? helper_313(o(i) * c)
            : i === 'rounds' || i === 'work'
              ? helper_313(o(i))
              : Math.round(o(i)),
        ),
        l,
      );
    },
    m = value_157
      .slice(0, 9)
      .sort(() => d() - 0.5)
      .slice(0, 5),
    h = [12, 10, 8, 7, 5].map((e) => Math.max(2, Math.round(((e * u.closed) / 38) * 1.6))),
    g = [0, 1, 2, 3, 4].map((e) => {
      let t = helper_321(d, m[e % 5]);
      return [
        `${t.c} · ${t.t}`,
        `${18 - e * 2 - Math.floor(d() * 2)} ימים · ${Math.max(2, 5 - Math.floor(e / 1.5))} סבבים`,
        e === 0 && f ? 1 : 0,
      ];
    }),
    _ = Math.round(30 - (u.rounds - 2) * 12),
    v = Math.round(8 + (u.rounds - 2) * 8),
    y = Math.max(2, Math.round(4 + (u.rounds - 2) * 7)),
    b = helper_322(r),
    x = helper_317(r + 'dl', u.dl, 0.07, f ? -0.1 : 0);
  return {
    title: 'אנשים · ' + r,
    subtitle: `${t.role(r)} · ${t.label.split(' · ')[0]} · ${s ? '6 חודשים אחרונים' : 'רבעון 3 · 07-09/26'} · קו מקווקו = ממוצע ה${t.plural}`,
    pills: i,
    tiles: [
      {
        value: String(u.closed),
        label: 'שיבוצים שנסגרו',
        sub: `ברבעון 3 · ממוצע ה${t.plural} ${Math.round(o('closed'))}`,
      },
      {
        value: u.load + '%',
        label: 'עומס מול קיבולת',
        sub: `מהיעד · ממוצע ה${t.plural} ${Math.round(o('load'))}%`,
      },
      {
        value: u.dl + '%',
        label: 'עמידה במועדי הגשה',
        sub: `ממוצע ה${t.plural} ${Math.round(o('dl'))}%`,
      },
      {
        value: helper_315(u.rounds),
        label: 'ממוצע סבבים',
        sub: `ממוצע ה${t.plural} ${helper_315(o('rounds'))}`,
      },
      {
        value: helper_314(u.chat),
        label: "מענה בצ'אט",
        sub: `שעות · ממוצע ה${t.plural} ${helper_314(o('chat'))}`,
      },
    ],
    rows: [
      [
        p('שיבוצים שנסגרו', 'מספר השיבוצים שהסתיימו', 'closed', String, void 0, 1 / 3),
        p(
          'עמידה במועדי הגשה',
          '% מהשיבוצים שעמדו במועד ההגשה',
          'dl',
          (e) => e + '%',
          (e) => e < o('dl') - 4,
        ),
        p(
          'ממוצע סבבים',
          'סבבים לבריף · ממוצע',
          'rounds',
          (e) => helper_313(e).toFixed(1),
          (e) => e > o('rounds') + 0.5,
        ),
        p(
          'עומס מול קיבולת',
          '% מהיעד · שיבוצים פעילים בשבוע',
          'load',
          (e) => e + '%',
          (e) => e > 115,
          1,
          'info',
        ),
      ],
      [
        p("מענה בצ'אט", 'שעות · ממוצע מענה להודעות אישיות', 'chat', helper_314, (e) => e > o('chat') * 1.4),
        p('זמן מתן אישור', 'שעות · ממוצע מקבלת עבודה לאישור', 'appr', helper_314, (e) => e > o('appr') * 1.4),
        p('זמן עבודה ממוצע לבריף', 'שעות עבודה בפועל · ממוצע לבריף', 'work', (e) => helper_313(e).toFixed(1)),
        p(
          'סיכומים שנשלחו בזמן',
          '% מהעבודות שהסתיימו עם סיכום מיד',
          'sum',
          (e) => e + '%',
          (e) => e < o('sum') - 10,
        ),
      ],
      [
        listFn_2(
          'בריפים לפי פעולה',
          '5 הפעולות העיקריות · מספר בריפים · ממוצע סבבים',
          t.actions.map((e, t) => ({
            label: e,
            stat: `${h[t]} בריפים · ${helper_315(u.rounds * (1 + (d() - 0.5) * 0.5))} סבבים`,
          })),
        ),
        listFn_2(
          'בריפים לפי לקוח',
          'מספר בריפים · ממוצע סבבים',
          m.map((e, t) => ({
            label: e,
            stat: `${h[t]} בריפים · ${helper_315(u.rounds * (1 + (d() - 0.5) * 0.4))} סבבים`,
          })),
        ),
      ],
      [
        listFn_2(
          '5 הבריפים הארוכים',
          'ימים מהשיבוץ ועד הסגירה',
          g.map(([e, t, n]) => ({
            label: e,
            stat: t,
            red: !!n || void 0,
          })),
        ),
        listFn_2('התפלגות סבבים', `% מהבריפים · מול ממוצע ה${t.plural}`, [
          {
            label: 'סבב 1',
            stat: `${_}% · ${t.plural} ${Math.round(30 - (o('rounds') - 2) * 12)}%`,
          },
          {
            label: '2-3 סבבים',
            stat: `${100 - _ - v - y}% · ${t.plural} 48%`,
          },
          {
            label: '4 סבבים',
            stat: `${v}% · ${t.plural} ${Math.round(8 + (o('rounds') - 2) * 8)}%`,
          },
          {
            label: '5+ סבבים',
            stat: `${y}% · ${t.plural} ${Math.max(2, Math.round(4 + (o('rounds') - 2) * 7))}%`,
            red: y > 10 || void 0,
          },
        ]),
      ],
    ],
    railSubtitle: `${r} · ${s ? '6 חודשים' : 'רבעון 3'}`,
    insights: [
      ...(f
        ? [
            {
              kind: 'insight',
              title: `אוגוסט · עומס של ${Math.round(u.load * 1.14)}%`,
              text: `החודש העמוס ביותר. באותו חודש העמידה במועדי הגשה ירדה ל-${Math.round(x[4])}%.`,
            },
            {
              kind: 'insight',
              title: 'העומס מעל היעד',
              text: `${u.load}% בממוצע, מול ${Math.round(o('load'))}% בממוצע ה${t.plural}. כדאי לבדוק חלוקה מחדש של שיבוצים.`,
            },
          ]
        : []),
      {
        kind: 'insight',
        title: `עמידה במועדי הגשה · ${u.dl}%`,
        text:
          u.dl >= o('dl')
            ? `מעל ממוצע ה${t.plural} (${Math.round(o('dl'))}%), יציב לאורך התקופה.`
            : `מתחת לממוצע ה${t.plural} (${Math.round(o('dl'))}%). רוב העיכובים בבריפים עם 4 סבבים ומעלה.`,
      },
      {
        kind: 'insight',
        title: `זמן עבודה לבריף · ${helper_315(u.work)} שעות`,
        text: `ממוצע ה${t.plural} ${helper_315(o('work'))} שעות. ${Math.abs(u.work - o('work')) < 0.6 ? 'קרוב לממוצע.' : u.work > o('work') ? 'מעט ארוך מהממוצע, בעיקר בבריפים חדשים.' : 'מהיר מהממוצע.'}`,
      },
      u.closed >= o('closed')
        ? {
            kind: 'achievement',
            title: 'מעל הממוצע בשיבוצים שנסגרו',
            text: `${u.closed} שיבוצים ברבעון 3, מול ${Math.round(o('closed'))} בממוצע ה${t.plural}.`,
          }
        : {
            kind: 'achievement',
            title: `${b} · סיכומים בזמן`,
            text: `${u.sum}% מהעבודות שהסתיימו נשלחו עם סיכום מיד.`,
          },
    ],
  };
}

export const value_159 = {
  בזק: {
    closed: 24,
    dl: 78,
    rounds: 3.4,
    r4: 18,
    ret: 12,
    work: 9.4,
    ext: 22,
    froz: 12,
    stop: 0,
  },
  דנונה: {
    closed: 19,
    dl: 86,
    rounds: 3.2,
    r4: 14,
    ret: 24,
    work: 7.1,
    ext: 12,
    froz: 9,
    stop: 2,
  },
  לומינה: {
    closed: 16,
    dl: 88,
    rounds: 2.6,
    r4: 8,
    ret: 9,
    work: 6.2,
    ext: 8,
    froz: 7,
    stop: 0,
  },
  'נובה מרקט': {
    closed: 14,
    dl: 83,
    rounds: 2.4,
    r4: 6,
    ret: 16,
    work: 5.8,
    ext: 14,
    froz: 2,
    stop: 0,
  },
  כלל: {
    closed: 12,
    dl: 87,
    rounds: 4.3,
    r4: 28,
    ret: 8,
    work: 11.6,
    ext: 9,
    froz: 5,
    stop: 1,
  },
  פלאפון: {
    closed: 11,
    dl: 89,
    rounds: 2.7,
    r4: 9,
    ret: 10,
    work: 6.4,
    ext: 10,
    froz: 4,
    stop: 3,
  },
  דיסקונט: {
    closed: 10,
    dl: 90,
    rounds: 2.5,
    r4: 7,
    ret: 7,
    work: 6.6,
    ext: 6,
    froz: 3,
    stop: 0,
  },
  'פרונטו קפה': {
    closed: 6,
    dl: 92,
    rounds: 2.1,
    r4: 4,
    ret: 6,
    work: 4.2,
    ext: 5,
    froz: 0,
    stop: 0,
  },
  'לוגיטק פתרונות': {
    closed: 5,
    dl: 91,
    rounds: 2.3,
    r4: 5,
    ret: 8,
    work: 5.1,
    ext: 7,
    froz: 0,
    stop: 0,
  },
  "תפוצ'יפס": {
    closed: 5,
    dl: 88,
    rounds: 2.4,
    r4: 6,
    ret: 11,
    work: 4.8,
    ext: 8,
    froz: 3,
    stop: 0,
  },
  מילקי: {
    closed: 5,
    dl: 84,
    rounds: 3.3,
    r4: 17,
    ret: 9,
    work: 8.1,
    ext: 10,
    froz: 2,
    stop: 1,
  },
  ORA: {
    closed: 4,
    dl: 87,
    rounds: 2.9,
    r4: 12,
    ret: 18,
    work: 8.8,
    ext: 9,
    froz: 0,
    stop: 0,
  },
  PayBox: {
    closed: 4,
    dl: 80,
    rounds: 2.8,
    r4: 10,
    ret: 10,
    work: 6.9,
    ext: 19,
    froz: 3,
    stop: 0,
  },
  yes: {
    closed: 4,
    dl: 87,
    rounds: 3,
    r4: 12,
    ret: 7,
    work: 6,
    ext: 11,
    froz: 0,
    stop: 2,
  },
  'אדלר חומסקי': {
    closed: 3,
    dl: 93,
    rounds: 2.2,
    r4: 3,
    ret: 5,
    work: 5.5,
    ext: 4,
    froz: 0,
    stop: 0,
  },
};

export const value_160 = {
  בזק: [9, 'בדיקת תקציב'],
  לומינה: [4, 'חומרים מהלקוח'],
  דנונה: [3, 'שינוי כיוון'],
  כלל: [1, 'אישור משפטי'],
};

export const value_161 = {
  'צוות לקוחות · יעל': [
    'נובה מרקט',
    'לומינה',
    'דיסקונט',
    'פרונטו קפה',
    'בזק',
    'דנונה',
    'פלאפון',
    'לוגיטק פתרונות',
  ],
  'צוות לקוחות · קרן': ["תפוצ'יפס", 'מילקי', 'ORA', 'PayBox', 'yes', 'כלל', 'אדלר חומסקי'],
};

export const value_162 = ['קמפיין', 'סושיאל', 'אלמנטים בודדים', 'BTL', 'דיגיטל ואינטראקטיב'];

export const value_163 = ['קריאייטיב', 'סושיאל', 'סטודיו', 'סטודיו AI'];

export const value_164 = [
  'יניב אשואל · ארט',
  'הילה מזרחי · יוצרת תוכן',
  'דנה אבידר · ארט',
  'שני לביא · קופי',
  'איתי רוזן · ביצוע',
  'אביב כהן · יוצר תוכן',
  'עדי שלום · דיגיטל',
  'אייל שחר · יוצר AI',
  'ליה רז · ארט',
  'דניאל גולן · קופי',
];

export function stopFn_4(e) {
  let t = e.team in value_161 ? e.team : 'כל הצוותים',
    n = t === 'כל הצוותים' ? value_157 : value_161[t],
    r = n.includes(e.client) ? e.client : 'כולם',
    i = e.period,
    a = i === '6 חודשים',
    o = a ? 2 : 1,
    s = [
      helper_316(i),
      {
        label: 'צוות:',
        value: t,
        options: ['כל הצוותים', ...Object.keys(value_161)],
      },
      {
        label: 'לקוח:',
        value: r,
        options: ['כולם', ...n],
      },
    ],
    c = value_157.map((e) => value_159[e]),
    l = (e) => c.reduce((t, n) => t + n[e], 0) / c.length,
    u = a ? '6 חודשים אחרונים · 04-09/26' : 'רבעון 3 · 01.07-30.09';
  if (r === 'כולם') {
    if (t === 'כל הצוותים' && !a)
      return {
        ...sectionValue.לקוחות.states[0],
        pills: s,
      };
    let e = (e, t, r = false, i) =>
        n
          .map((t) => ({
            n: t,
            v: value_159[t][e],
          }))
          .filter((t) => (e !== 'stop' && e !== 'froz') || t.v > 0)
          .sort((e, t) => (r ? e.v - t.v : t.v - e.v))
          .slice(0, 5)
          .map(({ n, v: r }) => ({
            label: n,
            stat: t(e === 'closed' || e === 'stop' ? Math.round(r * o) : r),
            red: i?.(r) || void 0,
          })),
      r = n.reduce((e, t) => e + value_159[t].closed, 0) * o,
      i = n.filter((e) => value_160[e]),
      c = i.sort((e, t) => value_160[t][0] - value_160[e][0])[0],
      l = n.slice().sort((e, t) => value_159[e].dl - value_159[t].dl)[0],
      d = n.slice().sort((e, t) => value_159[t].closed - value_159[e].closed)[0],
      f = n
        .slice()
        .sort(
          (e, t) => value_159[e].rounds - value_159[e].dl / 40 - (value_159[t].rounds - value_159[t].dl / 40),
        )[0];
    return {
      title: 'לקוחות · ' + (t === 'כל הצוותים' ? 'כל הלקוחות' : t),
      subtitle: `${u} · ${n.length} לקוחות · 5 המובילים בהיקף · השוואה לממוצע הלקוחות`,
      pills: s,
      tiles: [
        {
          value: String(n.length),
          label: 'לקוחות פעילים',
          sub: t === 'כל הצוותים' ? '93 בריפים פעילים' : t.replace('צוות לקוחות · ', 'הצוות של '),
        },
        {
          value: helper_315(r / n.length),
          label: 'בריפים שנסגרו ללקוח',
          sub: `ממוצע · ${r} בריפים שנסגרו`,
        },
        {
          value: Math.round(n.reduce((e, t) => e + value_159[t].dl, 0) / n.length) + '%',
          label: 'עמידה במועדי הגשה',
          sub: a ? 'ממוצע 6 חודשים' : '-2% מרבעון קודם',
        },
        {
          value: helper_315(n.reduce((e, t) => e + value_159[t].rounds, 0) / n.length),
          label: 'ממוצע סבבים',
          sub: 'לבריף · +0.2 מרבעון קודם',
        },
        {
          value: String(i.length).padStart(2, '0'),
          label: 'בריפים מוקפאים כרגע',
          sub: c ? `הכי ותיק: ${value_160[c][0]} ימים · ${c}` : 'אין בריפים בהקפאה',
        },
      ],
      rows: [
        [
          listFn_2('בריפים שנסגרו', 'מספר הבריפים שנסגרו', e('closed', String)),
          listFn_2(
            'עמידה במועדי הגשה',
            '% מהבריפים שעמדו במועד ההגשה · 5 הנמוכים',
            e(
              'dl',
              (e) => e + '%',
              true,
              (e) => e < 82,
            ),
          ),
          listFn_2(
            'ממוצע סבבים',
            'סבבים לבריף · ממוצע',
            e('rounds', helper_315, false, (e) => e > 4),
          ),
          listFn_2(
            'בריפים שהוקפאו',
            `% מהבריפים שהוקפאו ב${a ? '6 חודשים' : 'רבעון'}`,
            e(
              'froz',
              (e) => e + '%',
              false,
              (e) => e >= 10,
            ),
          ),
        ],
        [
          listFn_2(
            'הוחזרו להשלמה',
            '% מהבריפים שהוחזרו לתקציבאות',
            e(
              'ret',
              (e) => e + '%',
              false,
              (e) => e >= 20,
            ),
          ),
          listFn_2(
            'זמן עבודה ממוצע לבריף',
            'שעות עבודה בפועל · ממוצע לבריף',
            e('work', helper_315, false, (e) => e > 10),
          ),
          listFn_2(
            'הארכות מועד',
            '% מהבריפים שקיבלו הארכה',
            e(
              'ext',
              (e) => e + '%',
              false,
              (e) => e >= 19,
            ),
          ),
          listFn_2(
            'בריפים שנעצרו',
            `מספר הבריפים שנעצרו ב${a ? '6 חודשים' : 'רבעון'}`,
            e('stop', String, false, (e) => e >= 3),
          ),
        ],
      ],
      railSubtitle: `${t === 'כל הצוותים' ? 'כל הלקוחות' : t} · ${a ? '6 חודשים' : 'רבעון 3'}`,
      insights: [
        {
          kind: 'insight',
          title: `${l} · עמידה במועדי הגשה`,
          text: `${value_159[l].dl}% עמידה, הנמוכה בקבוצה, עם ${value_159[l].ext}% הארכות מועד.`,
        },
        ...(c
          ? [
              {
                kind: 'insight',
                title: `${c} · בהקפאה ${value_160[c][0]} ימים`,
                text: `הבריף הוותיק בהקפאה כרגע מחכה ל${value_160[c][1]}.`,
              },
            ]
          : []),
        {
          kind: 'insight',
          title: `${d} · הלקוח הפעיל ביותר`,
          text: `${value_159[d].closed * o} בריפים נסגרו, ${helper_315(value_159[d].rounds)} סבבים בממוצע.`,
        },
        {
          kind: 'achievement',
          title: `${f} · תהליך חלק`,
          text: `${helper_315(value_159[f].rounds)} סבבים ו-${value_159[f].dl}% עמידה במועדי הגשה.`,
        },
      ],
    };
  }
  if (r === 'בזק') {
    let e = sectionValue.לקוחות.states[1];
    return {
      ...e,
      pills: s,
      subtitle: a ? e.subtitle : e.subtitle.replace('6 חודשים אחרונים', 'רבעון 3 · 07-09/26'),
      rows: e.rows.map((e, t) =>
        t < 2
          ? e.map((e) =>
              e.kind === 'chart'
                ? {
                    ...e,
                    bars: helper_318(e.bars, i),
                  }
                : e,
            )
          : e,
      ),
    };
  }
  let d = value_159[r],
    f = helper_312('l5b' + r),
    p = value_160[r],
    m = (e, t, n, a, o, s, c = 1) => {
      let l = helper_317(r + n, d[n] * c, n === 'froz' || n === 'stop' ? 0.5 : 0.08),
        u = l.reduce((e, t) => e + t, 0) / 6,
        f = n !== 'dl',
        p = (e) => (f ? e > u * 1.05 : e < u * 0.97);
      return chartFn_2(
        e,
        t,
        helper_318(
          l.map((e, t) => ({
            label: value_153[t],
            value: a(
              n === 'closed'
                ? Math.max(0, Math.round(e))
                : n === 'rounds' || n === 'work'
                  ? helper_313(e)
                  : Math.max(0, Math.round(e)),
            ),
            red: (s?.(e) && p(e)) || void 0,
          })),
          i,
        ),
        o,
      );
    },
    h = d.closed * 2,
    g = [0.3, 0.25, 0.2, 0.15, 0.1].map((e) => Math.max(1, Math.round(h * e))),
    _ = value_158[r],
    v = [0.4, 0.25, 0.25, 0.1].map((e) => Math.round(h * e)),
    y = [0, 1, 2, 3, 4].map((e) => ({
      label: `${_[e % _.length]}${e >= _.length ? ' · גרסה ' + (e - _.length + 2) : ''} · ${value_163[e % 3]}`,
      stat: `${Math.max(4, Math.round(16 - e * 2.5 + (d.rounds - 2.7) * 3))} ימים · ${Math.max(2, Math.round(d.rounds + 1.4 - e * 0.5))} סבבים`,
      red: (e === 0 && d.rounds > 3) || void 0,
    })),
    b = Math.round(30 - (d.rounds - 2.7) * 12),
    x = Math.round(12 + (d.rounds - 2.7) * 8),
    S = Math.max(2, Math.round(8 + (d.rounds - 2.7) * 8)),
    C = value_164
      .slice()
      .sort(() => f() - 0.5)
      .slice(0, 5);
  return {
    title: 'לקוחות · ' + r,
    subtitle: `${r} · ${a ? '6 חודשים אחרונים' : 'רבעון 3 · 07-09/26'} · קו מקווקו = ממוצע הלקוחות`,
    pills: s,
    tiles: [
      {
        value: String(d.closed),
        label: 'בריפים שנסגרו',
        sub: `ברבעון 3 · ממוצע הלקוחות ${helper_315(l('closed'))}`,
      },
      {
        value: d.ext + '%',
        label: 'הארכות מועד',
        sub: 'ממוצע הלקוחות 12%',
      },
      {
        value: d.dl + '%',
        label: 'עמידה במועדי הגשה',
        sub: 'ממוצע הלקוחות 84%',
      },
      {
        value: helper_315(d.rounds),
        label: 'ממוצע סבבים',
        sub: 'ממוצע הלקוחות 2.7',
      },
      {
        value: p ? '01' : '00',
        label: 'בריפים מוקפאים כרגע',
        sub: p ? `בהקפאה ${p[0]} ימים · ${p[1]}` : 'אין בריפים בהקפאה',
      },
    ],
    rows: [
      [
        m('בריפים שנסגרו', 'מספר הבריפים שנסגרו', 'closed', String, '3.2', void 0, 1 / 3),
        m(
          'עמידה במועדי הגשה',
          '% מהבריפים שעמדו במועד ההגשה',
          'dl',
          (e) => e + '%',
          '84%',
          (e) => e < 80,
        ),
        m(
          'ממוצע סבבים',
          'סבבים לבריף · ממוצע',
          'rounds',
          (e) => helper_313(e).toFixed(1),
          '2.7',
          (e) => e > 3.6,
        ),
        m(
          'בריפים בסבב 4+',
          '% מהבריפים שעברו 4 סבבים ומעלה',
          'r4',
          (e) => e + '%',
          '11.3%',
          (e) => e > 18,
        ),
      ],
      [
        m(
          'הוחזרו להשלמה',
          '% מהבריפים שהוחזרו לתקציבאות',
          'ret',
          (e) => e + '%',
          '12.3%',
          (e) => e > 20,
        ),
        m(
          'זמן עבודה ממוצע לבריף',
          'שעות עבודה בפועל · ממוצע לבריף',
          'work',
          (e) => helper_313(e).toFixed(1),
          '6.8',
          (e) => e > 10,
        ),
        m(
          'הארכות מועד',
          '% מהבריפים שקיבלו הארכה',
          'ext',
          (e) => e + '%',
          '11.4%',
          (e) => e > 20,
        ),
        m(
          'בריפים שהוקפאו',
          '% מהבריפים שהוקפאו בחודש',
          'froz',
          (e) => e + '%',
          '6%',
          (e) => e >= 10,
        ),
      ],
      [
        listFn_2(
          'בריפים לפי נושא',
          '5 הנושאים העיקריים · מספר בריפים · ממוצע סבבים',
          value_162.map((e, t) => ({
            label: e,
            stat: `${g[t]} בריפים · ${helper_315(d.rounds * (1 + (f() - 0.5) * 0.5))} סבבים`,
          })),
        ),
        listFn_2(
          'בריפים לפי מחלקה',
          'מספר בריפים · ממוצע סבבים',
          value_163.map((e, t) => ({
            label: e,
            stat: `${v[t]} בריפים · ${helper_315(d.rounds * (1 + (f() - 0.5) * 0.4))} סבבים`,
          })),
        ),
      ],
      [
        listFn_2('5 הבריפים הארוכים', 'ימים מהשיבוץ ועד הסגירה', y),
        listFn_2('התפלגות סבבים', '% מהבריפים · מול ממוצע הלקוחות', [
          {
            label: 'סבב 1',
            stat: `${b}% · לקוחות 30%`,
          },
          {
            label: '2-3 סבבים',
            stat: `${100 - b - x - S}% · לקוחות 50%`,
          },
          {
            label: '4 סבבים',
            stat: `${x}% · לקוחות 12%`,
          },
          {
            label: '5+ סבבים',
            stat: `${S}% · לקוחות 8%`,
            red: S > 10 || void 0,
          },
        ]),
      ],
      [
        listFn_2(
          '5 בעלי התפקיד על הלקוח',
          'מספר בריפים שעבדו עליהם',
          C.map((e, t) => ({
            label: e,
            stat: `${Math.max(1, Math.round(h * [0.5, 0.4, 0.3, 0.25, 0.15][t]))} בריפים`,
          })),
        ),
        listFn_2(
          '5 הבריפים עם הכי הרבה סבבים',
          'סבבים · ימים מהשיבוץ ועד הסגירה',
          y
            .map((e) => ({
              ...e,
              stat: e.stat.split(' · ').reverse().join(' · '),
            }))
            .sort((e, t) => parseInt(t.stat) - parseInt(e.stat)),
        ),
      ],
    ],
    railSubtitle: `${r} · ${a ? '6 חודשים' : 'רבעון 3'}`,
    insights: [
      {
        kind: 'insight',
        title: `עמידה במועדי הגשה · ${d.dl}%`,
        text: d.dl < 84 ? `מתחת לממוצע הלקוחות (84%), עם ${d.ext}% הארכות מועד.` : 'מעל ממוצע הלקוחות (84%).',
      },
      {
        kind: 'insight',
        title: `${helper_315(d.rounds)} סבבים לבריף`,
        text:
          d.rounds > 2.7
            ? `מעל ממוצע הלקוחות (2.7). ${d.r4}% מהבריפים עברו 4 סבבים ומעלה. כדאי לבדוק את הבריפים בכניסה.`
            : 'מתחת לממוצע הלקוחות (2.7). רוב הבריפים נסגרים בסבב 1-3.',
      },
      ...(p
        ? [
            {
              kind: 'insight',
              title: `בריף בהקפאה · ${p[0]} ימים`,
              text: `מחכה ל${p[1]}.`,
            },
          ]
        : d.stop
          ? [
              {
                kind: 'insight',
                title: `${d.stop} בריפים נעצרו`,
                text: 'הסיבה הנפוצה: הלקוח ביטל.',
              },
            ]
          : []),
      d.ret >= 15
        ? {
            kind: 'insight',
            title: `הוחזרו להשלמה · ${d.ret}%`,
            text: 'מעל ממוצע הלקוחות (12%). כדאי לחזק את שלב הבדיקה לפני השיבוץ.',
          }
        : {
            kind: 'achievement',
            title: 'מעט החזרות להשלמה',
            text: `${d.ret}% מהבריפים הוחזרו להשלמה, מתחת לממוצע הלקוחות (12%).`,
          },
    ],
  };
}

export const value_165 = ['קריאייטיב', 'סושיאל', 'סטודיו', 'סטודיו AI'];

export const value_166 = {
  קריאייטיב: '4 מנהלי קריאייטיב · 5 ארטים · 5 קופירייטרים · 140 בריפים ברבעון',
  סושיאל: 'מנהל סושיאל · 5 יוצרי תוכן · 62 בריפים ברבעון',
  סטודיו: 'מנהלת הסטודיו · 4 ביצוע · 3 דיגיטל · 98 בריפים ברבעון',
  'סטודיו AI': 'מנהלת סטודיו AI · 2 יוצרי AI · 2 וידאו · 22 בריפים ברבעון',
};

export const value_167 = {
  'קריאייטיב מול סושיאל': ['קריאייטיב', 'סושיאל'],
  'סטודיו מול סטודיו AI': ['סטודיו', 'סטודיו AI'],
  'צוות תקציבאות (2)': ['צוות יעל', 'צוות קרן'],
};

export function listFn_3(e) {
  let t = sectionValue.מחלקות,
    n = value_165.includes(e.dept) ? e.dept : 'קריאייטיב',
    r = e.mode === 'השוואה',
    i = e.period === '6 חודשים',
    a = t.states[+!r],
    o = value_165.indexOf(n),
    s = [helper_316(e.period)],
    c = value_167[e.compare] ? e.compare : 'קריאייטיב מול סושיאל',
    [l, u] = value_167[c],
    d = c === 'סטודיו מול סטודיו AI',
    f = e.kind === 'סקיצות' ? 'סקיצות' : 'ביצוע',
    p = r
      ? {
          ...a.section,
          title: 'השוואה · ' + (c.startsWith('צוות') ? 'צוותי תקציבאות' : l + ' מול ' + u),
          subtitle: d
            ? `בריפי ${f} בלבד · סוג בריף מופיע בסטודיו ובסטודיו AI`
            : c.startsWith('צוות')
              ? 'צוות לקוחות · יעל מול צוות לקוחות · קרן · כל הבריפים של הלקוחות שלהם'
              : value_166[l].replace(/ · \d+ בריפים ברבעון/, '') + ' · מול ' + u,
          pills: [
            {
              label: 'תצוגה:',
              value: 'השוואה',
              options: ['לפי תקופה', 'השוואה'],
            },
            {
              label: 'השוואה:',
              value: c,
              options: Object.keys(value_167),
            },
            ...(d
              ? [
                  {
                    label: 'סוג בריף:',
                    value: f,
                    options: ['ביצוע', 'סקיצות'],
                  },
                ]
              : []),
          ],
        }
      : {
          ...a.section,
          title: 'פירוט מחלקה · ' + n,
          subtitle: value_166[n],
          pills: [
            {
              label: 'תצוגה:',
              value: 'לפי תקופה',
              options: ['לפי תקופה', 'השוואה'],
            },
            {
              label: 'מחלקה:',
              value: n,
              options: value_165,
            },
          ],
        },
    m = i
      ? a.subtitle.replace(
          'רבעון 3 · 01.07-30.09 · השוואה לרבעון 2',
          '6 חודשים אחרונים · 04-09/26 · השוואה לחצי השנה הקודמת',
        )
      : a.subtitle,
    h = t.states[0].rows,
    g = a.rows;
  if (r) {
    let e = helper_312('l3' + c + f),
      t = (e, t) =>
        e.replace(/\d+:\d\d|\d+(\.\d+)?/, (e) => {
          if (e.includes(':')) {
            let [n, r] = e.split(':').map(Number);
            return helper_314((n * 60 + r) * t);
          }
          let n = parseFloat(e) * t;
          return e.includes('.') ? helper_315(n) : String(Math.max(1, Math.round(n)));
        });
    g = h.map((n) =>
      n.map((n) => {
        if (n.kind !== 'list') return n;
        let r = (r, i) => {
            let a = n.rows.find((e) => e.label === i) || n.rows[0],
              o = c.startsWith('צוות') ? 0.85 + e() * 0.3 : d && f === 'סקיצות' ? 0.75 + e() * 0.15 : 1;
            return {
              label: r,
              stat: o === 1 ? a.stat : t(a.stat, o),
            };
          },
          i = c.startsWith('צוות') ? [r(l, 'קריאייטיב'), r(u, 'סושיאל')] : [r(l, l), r(u, u)],
          a = (e) => {
            let t = e.stat.match(/\d+:\d\d|\d+(\.\d+)?/);
            return t
              ? t[0].includes(':')
                ? t[0].split(':')[0] * 60 + +t[0].split(':')[1]
                : parseFloat(t[0])
              : 0;
          },
          o = /עמידה/.test(n.title) ? (a(i[0]) <= a(i[1]) ? 0 : 1) : a(i[0]) >= a(i[1]) ? 0 : 1;
        return {
          ...n,
          rows: i.map((e, t) => ({
            ...e,
            red: (t === o && n.rows.some((e) => e.red)) || void 0,
          })),
        };
      }),
    );
  } else
    n !== 'קריאייטיב' &&
      (g = h.map((e) =>
        e.map((e) => {
          if (e.kind !== 'list') return e;
          let t = e.rows[o].stat,
            r = parseFloat(t.replace(':', '.')),
            i = t.includes(':'),
            a = helper_317(n + e.title, r, 0.08);
          return chartFn_2(
            e.title,
            e.subtitle,
            a.map((n, r) => ({
              label: value_153[r],
              value: i
                ? helper_314(n * 60)
                : t.endsWith('%')
                  ? Math.round(n) + '%'
                  : e.title === 'בריפים'
                    ? String(Math.round(n / 3))
                    : helper_315(n),
            })),
            void 0,
            e.icon,
          );
        }),
      ));
  if (n === 'קריאייטיב' && !r)
    return {
      ...a,
      pills: s,
      subtitle: m,
      section: p,
      rows: g,
    };
  let _ = h.flat().filter((e) => e.kind === 'list'),
    v = r ? (c.startsWith('צוות') ? 'קריאייטיב' : l) : n,
    y = value_165.indexOf(v),
    b = (e) => _.find((t) => t.title === e).rows[y].stat,
    x = r
      ? [
          {
            kind: 'insight',
            title: `${l} מול ${u} · עמידה במועדי הגשה`,
            text: `${
              g
                .flat()
                .find((e) => e.kind === 'list' && e.title === 'עמידה במועדי הגשה')
                ?.rows.map((e) => e.label + ' ' + e.stat)
                .join(' מול ') || ''
            }. כדאי לבדוק מה שונה בתכנון.`,
          },
          {
            kind: 'insight',
            title: 'ממוצע סבבים',
            text: `${
              g
                .flat()
                .find((e) => e.kind === 'list' && e.title === 'ממוצע סבבים')
                ?.rows.map((e) => e.label + ' ' + e.stat)
                .join(' · ') || ''
            }. ההשוואה בתוך אותו סוג עבודה.`,
          },
          {
            kind: 'achievement',
            title: `${v} · ${b('בריפים')} בריפים נסגרו`,
            text: `זמן עבודה ממוצע לבריף: ${b('זמן עבודה ממוצע לבריף')}.`,
          },
        ]
      : [
          {
            kind: 'insight',
            title: `${n} · עמידה במועדי הגשה ${b('עמידה במועדי הגשה')}`,
            text: `מול ${_.find((e) => e.title === 'עמידה במועדי הגשה').rows[0].stat} בקריאייטיב. ${b('ממוצע סבבים')} סבבים לבריף בממוצע.`,
          },
          {
            kind: 'insight',
            title: `תיקוני מאשרים · ${b('תיקוני מאשרים')}`,
            text: 'מהבריפים הוחזרו לפני התקציבאית.',
          },
          {
            kind: 'insight',
            title: `עומס מול קיבולת · ${b('עומס מול קיבולת')}`,
            text: `ממוצע שבועי ברבעון. מענה בצ'אט: ${b("מענה בצ'אט")}.`,
          },
          {
            kind: 'achievement',
            title: `${n} · ${b('בריפים')} בריפים נסגרו`,
            text: `זמן עבודה ממוצע לבריף: ${b('זמן עבודה ממוצע לבריף')}.`,
          },
        ];
  return {
    ...a,
    pills: s,
    subtitle: m,
    section: p,
    rows: g,
    railSubtitle: `${r ? l + ' מול ' + u : n} · ${i ? '6 חודשים' : 'רבעון 3'}`,
    insights: x,
  };
}

export function listFn_4(e, t) {
  let n = sectionValue['תהליך וזמנים'].states[t],
    r = value_165.includes(e.dept) ? e.dept : 'כל המחלקות',
    i = e.period === '6 חודשים',
    a = [
      helper_316(e.period),
      {
        label: 'מחלקה:',
        value: r,
        options: ['כל המחלקות', ...value_165],
      },
    ],
    o = (i ? n.subtitle.replace('רבעון 3 · 01.07-30.09', '6 חודשים אחרונים · 04-09/26') : n.subtitle).replace(
      '142 בריפים',
      r === 'כל המחלקות'
        ? i
          ? '281 בריפים'
          : '142 בריפים'
        : `${
            {
              קריאייטיב: 140,
              סושיאל: 62,
              סטודיו: 98,
              'סטודיו AI': 22,
            }[r] * (i ? 2 : 1)
          } בריפים`,
    );
  if (r === 'כל המחלקות')
    return {
      ...n,
      pills: a,
      subtitle: o,
    };
  let s = helper_312('l6' + r),
    c = 1 + (s() - 0.5) * 0.5,
    l = (e) =>
      e.replace(/\d+:\d\d|\d+(\.\d+)?/g, (t) => {
        let n = (1 + (s() - 0.5) * 0.4) * (e.includes('%') ? c : 1);
        if (t.includes(':')) {
          let [e, r] = t.split(':').map(Number);
          return helper_314((e * 60 + r) * n);
        }
        let r = parseFloat(t) * n;
        return t.includes('.') ? helper_315(r) : String(Math.max(1, Math.round(r)));
      }),
    u = (e) => {
      let t = e.match(/\d+:\d\d|\d+(\.\d+)?/);
      if (!t) return 0;
      if (t[0].includes(':')) {
        let [e, n] = t[0].split(':').map(Number);
        return e * 60 + n;
      }
      return parseFloat(t[0]);
    },
    d = (e, t) =>
      e
        .slice()
        .sort((e, t) => u(t.stat) - u(e.stat))
        .map((e, n) => ({
          ...e,
          red: (t && n === 0) || void 0,
        })),
    f = {
      קריאייטיב: [
        'יניב אשואל · ארט',
        'שני לביא · קופי',
        'דנה אבידר · ארט',
        'דניאל גולן · קופי',
        'איתי שפירא · ארט',
      ],
      סושיאל: [
        'הילה מזרחי · יוצרת תוכן',
        'אביב כהן · יוצר תוכן',
        'נוי פרידמן · יוצרת תוכן',
        'עמית סלע · יוצר תוכן',
        'ליאור דהן · יוצר תוכן',
      ],
      סטודיו: [
        'תמר הדר · סטודיו',
        'עדי שלום · דיגיטל',
        'אלון כרמי · סטודיו',
        'מורן ביטון · דיגיטל',
        'איתי רוזן · סטודיו',
      ],
      'סטודיו AI': ['אייל שחר · יוצר AI', 'רועי ארבל · יוצר AI', 'עומר דגן · וידאו', 'שירה פלג · וידאו'],
    },
    p = (e) => /תקציבאי|ראש צוות|טראפיק/.test(e),
    m = n.rows.map((e) =>
      e.map((e) => {
        if (e.kind !== 'list') return e;
        if (t === 1 && e.rows.some((e) => e.label.includes(' · ')) && !e.rows.every((e) => p(e.label))) {
          let t = f[r];
          return {
            ...e,
            rows: d(
              t.map((t, n) => ({
                label: t,
                stat: l(e.rows[Math.min(n, e.rows.length - 1)].stat),
              })),
              !!e.rows[0].red,
            ),
          };
        }
        let n = e.rows.every((t, n) => n === 0 || u(t.stat) <= u(e.rows[n - 1].stat)),
          i = e.rows.map((e) => ({
            ...e,
            stat: l(e.stat),
          }));
        return {
          ...e,
          rows: n ? d(i, !!e.rows[0].red) : i,
        };
      }),
    );
  return {
    ...n,
    pills: a,
    subtitle: o,
    chain: n.chain && {
      ...n.chain,
      links: n.chain.links.map((e) => ({
        ...e,
        value: l(e.value),
        foot: l(e.foot),
      })),
    },
    tiles: n.tiles.map((e) => ({
      ...e,
      value: l(e.value),
    })),
    rows: m,
    railSubtitle: `${r} · ${i ? '6 חודשים' : 'רבעון 3'}`,
  };
}

export const value_168 = {
  מחלקות: {
    period: 'רבעון 3',
    dept: 'קריאייטיב',
    mode: 'לפי תקופה',
    compare: 'קריאייטיב מול סושיאל',
    kind: 'ביצוע',
  },
  אנשים: {
    period: 'רבעון 3',
    group: 'קריאייטיב · ארט',
    person: 'כולם',
  },
  לקוחות: {
    period: 'רבעון 3',
    team: 'כל הצוותים',
    client: 'כולם',
  },
  'תהליך וזמנים': {
    period: 'רבעון 3',
    dept: 'כל המחלקות',
    view: 'מחלקות ותפקידים',
  },
};

export function helper_323(e, t) {
  return e === 'מחלקות'
    ? listFn_3(t)
    : e === 'אנשים'
      ? closedFn_6(t)
      : e === 'לקוחות'
        ? stopFn_4(t)
        : listFn_4(t, +(t.view === 'אנשים'));
}

export function periodFn(e, t, n, r) {
  let i = {
    'תקופה:': 'period',
    'קבוצה:': 'group',
    'אדם:': 'person',
    'צוות:': 'team',
    'לקוח:': 'client',
    'מחלקה:': 'dept',
    'השוואה:': 'compare',
    'תצוגה:': 'mode',
    'סוג בריף:': 'kind',
  }[n];
  if (!i) return t;
  let a = {
    ...t,
    [i]: r,
  };
  return (
    i === 'group' && (a.person = 'כולם'),
    i === 'team' && (a.client = 'כולם'),
    i === 'person' && (a.period = r === 'כולם' ? 'רבעון 3' : '6 חודשים'),
    i === 'client' && (a.period = r === 'כולם' ? 'רבעון 3' : '6 חודשים'),
    a
  );
}

export const value_169 = /^\d+(?:[.:]\d+)?%?(?: (?:שעות|ימים|בריפים|סבבים))?$/;

export const helper_324 = (e) => e.split(' · ')[0].trim();

export const helper_325 = (e) => e.split(' · ').slice(1).join(' · ').trim();

export const helper_326 = (e) => e.replace(/ (?:בריפים|סבבים)$/, '');

export const helper_327 = (e) => /הבריפים (?:הארוכים|עם)/.test(e);

export const helper_328 = (e) => {
  let t = e.match(/\d+:\d\d|\d+(\.\d+)?/);
  if (!t) return 0;
  if (t[0].includes(':')) {
    let [e, n] = t[0].split(':').map(Number);
    return e * 60 + n;
  }
  return parseFloat(t[0]);
};

export const timeFn = (e) =>
  e.includes('%') ? '%' : e.includes(':') ? 'time' : /\.\d/.test(e) ? 'dec' : 'int';

export const timeFn_2 = (e, t) =>
  e === '%'
    ? Math.round(t) + '%'
    : e === 'time'
      ? helper_314(Math.max(0, t))
      : e === 'dec'
        ? helper_315(t)
        : String(Math.round(t));

export const helper_329 = (e) => /עמידה|סיכומים|שנסגרו|^בריפים$/.test(e);

export function listFn_5(e) {
  return e.kind === 'list'
    ? e.rows.length > 0 && e.rows.every((e) => value_169.test(helper_324(e.stat)))
    : e.bars.length > 0 && e.bars.every((e) => value_169.test(e.value.trim()));
}

export const value_170 = {
  קריאייטיב: 140,
  סושיאל: 62,
  סטודיו: 98,
  'סטודיו AI': 22,
};

export function helper_330(e, t, n) {
  if (value_170[t]) return value_170[t];
  if (value_159[t]) return value_159[t].closed;
  let r = t.split(' · ')[0];
  for (let e of value_156) {
    let t = e.members.indexOf(r);
    if (t >= 0) return helper_319(e)[t].closed;
  }
  return 20 + Math.round(n() * 100);
}

export const helper_331 = (e) => (e <= 1 ? 'יום' : e === 2 ? 'יומיים' : e + ' ימים');

export function helper_332(e, t) {
  return `${helper_321(t, value_159[e] ? e : void 0).t} · ${helper_331(1 + Math.floor(t() * 5))}`;
}

export const helper_333 = (e, t, n) =>
  helper_327(t)
    ? 'בריף'
    : e === 'מחלקות'
      ? 'מחלקה'
      : e === 'לקוחות'
        ? 'לקוח'
        : e === 'אנשים'
          ? 'אדם'
          : /לפי (\S+)/.test(t)
            ? t.match(/לפי (\S+)/)[1]
            : /למה/.test(t)
              ? 'סיבה'
              : /מעבר/.test(t)
                ? 'מעבר'
                : n.includes(' · ')
                  ? 'אדם'
                  : 'שורה';

export function tileFn(e, t, n) {
  if (!value_169.test(n.value.trim())) return null;
  let r = t.rows.flat().find((e) => e.title === n.label && listFn_5(e));
  if (r) return r;
  let i = helper_312('tile' + e + t.title + n.label),
    a = helper_328(n.value),
    o = timeFn(n.value),
    s = n.value.trim().match(/ (שעות|ימים|בריפים|סבבים)$/)?.[0] || '',
    c = t.rows.flat().find((e) => e.kind === 'list'),
    l = e === 'מחלקות' || e === 'תהליך וזמנים' || !c ? value_165 : c.rows.map((e) => e.label).slice(0, 5),
    u;
  if (o === 'int' && a <= 40) {
    u = l.map(() => 0);
    for (let e = 0; e < a; e++) u[Math.floor(i() * i() * l.length)]++;
  } else u = l.map(() => a * (1 + (i() - 0.5) * 0.5));
  let d = !helper_329(n.label),
    f = u.indexOf(d ? Math.max(...u) : Math.min(...u)),
    p = l
      .map((e, t) => ({
        label: e,
        stat: (o === 'int' ? String(Math.round(u[t])) : timeFn_2(o, u[t])) + s,
        red: t === f && u.length > 1,
      }))
      .sort((e, t) =>
        d ? helper_328(t.stat) - helper_328(e.stat) : helper_328(e.stat) - helper_328(t.stat),
      ),
    m = l === value_165 ? 'לפי מחלקה' : e === 'לקוחות' ? 'לפי לקוח' : 'לפי אדם';
  return {
    kind: 'list',
    title: n.label,
    subtitle: m,
    rows: p,
  };
}

export function listFn_6(e, t, n, r) {
  let i = helper_312('mp' + e + JSON.stringify(t) + r.title),
    a = !helper_329(r.title),
    o = t.period === '6 חודשים',
    s = t.period || 'רבעון 3';
  if (r.kind === 'list' && helper_327(r.title)) {
    let e = helper_324(r.rows[0].stat).split(' ')[1] || '',
      t = helper_325(r.rows[0].stat).split(' ')[1] || '',
      n = r.rows.map((e) => helper_328(helper_324(e.stat))),
      a = Math.max(1, Math.round(Math.min(...n) * (0.55 + i() * 0.15))),
      o = r.rows.map((e, t) => {
        let r = n[t] - a,
          o = 3 + Math.floor(i() * 25),
          s = 7 + Math.floor(i() * 3);
        return {
          name: e.label,
          cur: String(n[t]),
          curRed: e.red,
          cmp: String(a),
          change: String(Math.abs(r)),
          up: r > 0,
          bad: r > 0,
          flat: r === 0,
          base: String(helper_328(helper_325(e.stat))),
          outlier: `${String(o).padStart(2, '0')}.${String(s).padStart(2, '0')}`,
        };
      }),
      c = n.reduce((e, t) => e + t, 0) / n.length,
      l = r.rows.reduce((e, t) => e + helper_328(helper_325(t.stat)), 0) / r.rows.length,
      u = c - a;
    return {
      title: r.title + ' · פירוט',
      sub: 'מול ממוצע הבריפים בתקופה · אדום = מעל הממוצע',
      period: s,
      cols: ['בריף', e, 'ממוצע', 'פער', t, 'נסגר'],
      briefRows: true,
      rows: o,
      total: {
        name: 'ממוצע ' + r.rows.length + ' הבריפים',
        cur: helper_315(c),
        cmp: String(a),
        change: helper_315(Math.abs(u)),
        up: u > 0,
        bad: u > 0,
        flat: false,
        base: helper_315(l),
        outlier: '',
      },
    };
  }
  if (r.kind === 'list') {
    let t = timeFn(helper_324(r.rows[0].stat)),
      n = r.rows.map((n) => {
        let r = helper_328(helper_324(n.stat)),
          s = Math.max(1, Math.round(helper_330(e, n.label, i) * (o ? 2 : 1))),
          c =
            t === '%'
              ? Math.round((i() - 0.5) * 10)
              : t === 'int' && r <= 40
                ? Math.round((i() - 0.5) * 2.6)
                : r * (i() - 0.5) * 0.2;
        (n.red && c > 0 !== a && (c = -c),
          n.red &&
            Math.abs(c) < (t === '%' ? 2 : r * 0.05) &&
            (c = a ? (t === '%' ? 3 : r * 0.08) : -(t === '%' ? 3 : r * 0.08)));
        let l = r - c,
          u = r > l,
          d = timeFn_2(t, Math.abs(r - l)) === timeFn_2(t, 0);
        return {
          name: n.label,
          cur: helper_326(helper_324(n.stat)),
          curRed: n.red,
          cmp: timeFn_2(t, l),
          change: timeFn_2(t, Math.abs(r - l)),
          up: u,
          bad: !d && u === a,
          flat: d,
          base: t === '%' ? `${r > 0 ? Math.max(1, Math.round((s * r) / 100)) : 0}/${s}` : String(s),
          outlier: helper_332(n.label, i),
        };
      }),
      c =
        t === 'int' && !/ימים|סבבים|שעות/.test(helper_324(r.rows[0].stat))
          ? (e) => e.reduce((e, t) => e + t, 0)
          : (e) => e.reduce((e, t) => e + t, 0) / e.length,
      l = c(r.rows.map((e) => helper_328(helper_324(e.stat)))),
      u = c(n.map((e) => helper_328(e.cmp))),
      d = n.reduce((e, t) => e + parseInt(t.base.split('/').pop()), 0),
      f = n.reduce((e, t) => e + (t.base.includes('/') ? parseInt(t.base) : 0), 0),
      p = e === 'מחלקות' ? 'כל המחלקות' : e === 'לקוחות' ? 'כל הלקוחות' : e === 'אנשים' ? 'כל הקבוצה' : 'הכל',
      m = l > u,
      h = timeFn_2(t, Math.abs(l - u)) === timeFn_2(t, 0);
    return {
      title: r.title + ' · פירוט',
      sub: `${r.subtitle} · ${o ? '6 חודשים מול חצי שנה קודמת' : 'רבעון 3 מול רבעון 2'} · אדום = ${a ? 'עלייה' : 'ירידה'}`,
      period: s,
      cols: [
        helper_333(e, r.title, r.rows[0].label),
        o ? '6 חודשים' : 'רבעון 3',
        o ? 'קודם' : 'רבעון 2',
        'שינוי',
        'בסיס',
        /הוקפאו|ארוכ/.test(r.title) ? 'הכי ארוך' : 'הכי חריג',
      ],
      briefRows: false,
      outLinks: true,
      rows: n,
      total: {
        name: p,
        cur: timeFn_2(t, l),
        cmp: timeFn_2(t, u),
        change: timeFn_2(t, Math.abs(l - u)),
        up: m,
        bad: !h && m === a,
        flat: h,
        base: t === '%' ? `${f}/${d}` : String(d),
        outlier: '',
      },
    };
  }
  let c = timeFn(r.bars[0].value),
    l = r.avg ? helper_328(r.avg) : r.bars.reduce((e, t) => e + helper_328(t.value), 0) / r.bars.length,
    u = n.title.split(' · ').slice(1).join(' · ') || n.title,
    d =
      e === 'אנשים' ? n.subtitle.match(/ממוצע ה(\S+)/)?.[1] || 'ממוצע' : e === 'לקוחות' ? 'הלקוחות' : 'ממוצע',
    f = Math.max(3, Math.round(helper_330(e, u, i) / 3)),
    p = r.bars
      .slice()
      .reverse()
      .map((t) => {
        let n = helper_328(t.value),
          r = n - l,
          o = timeFn_2(c, Math.abs(r)) === timeFn_2(c, 0),
          s = Math.max(1, Math.round(f * (1 + (i() - 0.5) * 0.3)));
        return {
          name: t.label,
          cur: t.value,
          curRed: t.red,
          cmp: timeFn_2(c, l),
          change: timeFn_2(c, Math.abs(r)),
          up: r > 0,
          bad: !o && r > 0 === a,
          flat: o,
          base: c === '%' ? `${n > 0 ? Math.max(1, Math.round((s * n) / 100)) : 0}/${s}` : String(s),
          outlier: t.red || i() > 0.3 ? helper_332(e === 'לקוחות' ? u : '', i) : '—',
        };
      }),
    m = r.bars.reduce((e, t) => e + helper_328(t.value), 0) / r.bars.length,
    h = m - l,
    g = timeFn_2(c, Math.abs(h)) === timeFn_2(c, 0),
    _ = p.reduce((e, t) => e + parseInt(t.base.split('/').pop()), 0),
    v = p.reduce((e, t) => e + (t.base.includes('/') ? parseInt(t.base) : 0), 0),
    y = !r.bars.some((e) => e.label.includes('/'));
  return {
    title: r.title + ' · פירוט',
    sub: `${u} · ${y ? 'לפי יום' : 'לפי חודש'} · אדום = ${a ? 'מעל' : 'מתחת'} לממוצע`,
    period: s,
    cols: [y ? 'יום' : 'חודש', helper_322(u), d, 'פער', 'בסיס', 'הבריף שהשפיע'],
    rows: p,
    outLinks: true,
    total: {
      name: y ? 'השבוע' : r.bars.length === 3 ? '3 חודשים' : '6 חודשים',
      cur: timeFn_2(c, m),
      cmp: timeFn_2(c, l),
      change: timeFn_2(c, Math.abs(h)),
      up: h > 0,
      bad: !g && h > 0 === a,
      flat: g,
      base: c === '%' ? `${v}/${_}` : String(_),
      outlier: '',
    },
  };
}

export const helper_334 = (e) => e.replace(/AI(?!‏)/g, 'AI‏');

export function MnDetailView({ onClick } = {}) {
  let t = (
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
  return onClick ? (
    <button type="button" className="asp-doc-btn" aria-label="לפירוט" onClick={onClick}>
      {t}
    </button>
  ) : (
    t
  );
}

export const value_171 = {
  'עומס מול קיבולת':
    'שיבוצים פעילים בשבוע מול הקיבולת השבועית שהוגדרה · 100% = עומס מלא, מעל 100% = עומס יתר',
};

export function AspInfoBtnView({ tip }) {
  return (
    <span className="asp-info-btn" role="img" aria-label={tip} data-icontip={tip} data-icontip-long="">
      <svg className="mn-detail asp-info" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.75" fill="#e4e4e4" />
        <path d="M8 7.1v4" stroke="#888" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="8" cy="4.9" r=".75" fill="#888" />
      </svg>
    </span>
  );
}

export function PositiveView({ good }) {
  return <MnInsightIconGlyph kind={good ? 'positive' : 'insight'} />;
}

export function MnBoxHeadView({ title: e, subtitle, icon = 'doc', onDoc }) {
  return (
    <header className="mn-box-head">
      <div className="mn-box-titles">
        <h3 className="mn-trim">{helper_334(e)}</h3>
        <p className="mn-trim">{helper_334(subtitle)}</p>
      </div>
      {(icon === 'info' || onDoc) && (
        <span className="asp-head-icons">
          {icon === 'info' && <AspInfoBtnView tip={value_171[e] || subtitle} />}
          {onDoc && <MnDetailView onClick={onDoc} />}
        </span>
      )}
    </header>
  );
}

export function MnBoxView({ box, onDoc }) {
  let n = box.rows.map((e) => helper_178(e.stat)),
    r = Math.max(...n, 0) || 1;
  return (
    <section className="mn-box mn-list-box asp-list-box">
      <MnBoxHeadView title={box.title} subtitle={box.subtitle} icon={box.icon} onDoc={onDoc} />
      <div className="mn-list asp-list">
        {box.rows.map((e, t) => (
          <div
            key={e.label}
            className={'mn-list-row' + (e.red ? ' is-red' : '') + (e.bold ? ' is-bold' : '')}
          >
            <span className="mn-list-label mn-trim">{helper_334(e.label)}</span>
            <span className="mn-track" aria-hidden="true">
              <i
                style={{
                  width: `calc((100% - 4px) * ${n[t] / r})`,
                }}
              />
            </span>
            <span
              className="mn-list-stat mn-trim"
              data-nodigits=""
              dir={/[\u0590-\u05FF]/.test(e.stat) ? void 0 : 'ltr'}
            >
              {e.stat}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export const value_172 = 64;

export function MnBoxView_2({ box, onDoc }) {
  let n = box.bars.map((e) => helper_178(e.value)),
    r = box.avg ? helper_178(box.avg) : 0,
    i = value_172 / (Math.max(...n, r, 0) || 1);
  return (
    <section className={'mn-box mn-chart-box asp-chart-box' + (box.avg ? ' has-avg' : '')}>
      <MnBoxHeadView title={box.title} subtitle={box.subtitle} icon={box.icon} onDoc={onDoc} />
      <div
        className="mn-chart asp-chart"
        style={{
          '--mn-avg': (r * i).toFixed(1) + 'px',
        }}
      >
        {box.bars.map((e, t) => (
          <div key={e.label} className={'mn-col' + (e.red ? ' is-red' : '')}>
            <div className="mn-bar-area">
              <span className="mn-bar-value">{e.value}</span>
              <i
                className="mn-bar"
                style={{
                  height: (n[t] * i).toFixed(1) + 'px',
                }}
              />
            </div>
            <span className="mn-col-label">{e.label}</span>
          </div>
        ))}
        {r > 0 && <i className="mn-avg" aria-hidden="true" />}
      </div>
    </section>
  );
}

export const ListView = ({ box, onDoc }) =>
  box.kind === 'list' ? <MnBoxView box={box} onDoc={onDoc} /> : <MnBoxView_2 box={box} onDoc={onDoc} />;

export const Glyph_79 = ({ up }) => (
  <svg width="9" height="8" viewBox="0 0 9 8" aria-hidden="true">
    <path d={up ? 'M4.5 0 9 8H0z' : 'M0 0h9L4.5 8z'} fill="currentColor" />
  </svg>
);

export function AmpRowView({ d: e, onClose }) {
  let n = (() => {
    try {
      let t = document.createElement('canvas').getContext('2d');
      return (
        (t.font = '500 14px Polin, Arial, sans-serif'),
        Math.max(
          96,
          Math.ceil(
            Math.max(...[...e.rows, ...(e.total ? [e.total] : [])].map((e) => t.measureText(e.name).width)),
          ) +
            6 +
            8,
        )
      );
    } catch {
      return 96;
    }
  })();
  useEffect(() => {
    let e = (e) => {
      e.key === 'Escape' &&
        !document.querySelector('.stats-brief-layer') &&
        ![...document.querySelectorAll('.nbw-backdrop')].some((e) => e.getClientRects().length) &&
        onClose();
    };
    return (window.addEventListener('keydown', e), () => window.removeEventListener('keydown', e));
  }, [onClose]);
  let r = (t, n = false) => (
    <div key={t.name} className={'amp-row' + (n ? ' is-total' : '')}>
      <span className="amp-name">
        {e.briefRows && !n ? (
          <StatsBriefLinkView label={t.name}>{helper_334(t.name)}</StatsBriefLinkView>
        ) : (
          helper_334(t.name)
        )}
      </span>
      <span className={'amp-cur' + (t.curRed ? ' is-red' : '')}>{t.cur}</span>
      <span className="amp-cmp">{t.cmp}</span>
      <span className={'amp-chg' + (t.flat ? '' : t.bad ? ' is-bad' : ' is-good')}>
        {!t.flat && <Glyph_79 up={t.up} />}
        {t.change}
      </span>
      <span className="amp-base">{t.base}</span>
      <span className="amp-out">
        {e.outLinks && t.outlier && t.outlier !== '—' ? (
          <StatsBriefLinkView label={t.outlier}>{helper_334(t.outlier)}</StatsBriefLinkView>
        ) : (
          helper_334(t.outlier)
        )}
      </span>
    </div>
  );
  return createPortal(
    <div
      className="adp-backdrop amp-backdrop"
      onMouseDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div className="adp amp" role="dialog" aria-modal="true" aria-label={e.title} dir="rtl">
        <header className="adp-head">
          <div className="adp-title">
            <h2>{helper_334(e.title)}</h2>
            <p>{helper_334(e.sub)}</p>
          </div>
          <span className="adp-spacer" />
          <div className="adp-actions">
            <span className="adp-pill">
              {'תקופה: '}
              <b>{e.period}</b>
            </span>
          </div>
          <button type="button" className="adp-x" aria-label="סגירה" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div
          className="amp-body"
          style={{
            '--amp-name': n + 'px',
          }}
        >
          <div className="amp-row amp-head">
            {e.cols.map((e, t) => (
              <span
                key={t}
                className={['amp-name', 'amp-cur', 'amp-cmp', 'amp-chg', 'amp-base', 'amp-out'][t]}
              >
                {helper_334(e)}
              </span>
            ))}
          </div>
          {e.rows.map((e) => r(e))}
          {e.total && r(e.total, true)}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function AspPillWrapView({ pill, onPick, enabled }) {
  let [r, i] = useState(false),
    a = useRef(null);
  useEffect(() => {
    if (!r) return;
    let e = (e) => {
      a.current?.contains(e.target) || i(false);
    };
    return (document.addEventListener('mousedown', e), () => document.removeEventListener('mousedown', e));
  }, [r]);
  let o = !!onPick;
  return (
    <div className="asp-pill-wrap" ref={a}>
      <button
        type="button"
        className={'mn-period-pill asp-pill' + (o ? ' is-live' : '')}
        aria-haspopup={o ? 'listbox' : void 0}
        aria-expanded={o ? r : void 0}
        aria-disabled={o ? void 0 : true}
        onClick={() => o && i((e) => !e)}
      >
        {pill.label} <b>{pill.value}</b>
      </button>
      {r && (
        <div className="asp-menu" role="listbox">
          {(pill.options || [pill.value]).map((r) => {
            let a = !enabled || enabled(r);
            return (
              <button
                key={r}
                type="button"
                role="option"
                aria-selected={r === pill.value}
                disabled={!a}
                className={r === pill.value ? 'is-on' : ''}
                onClick={() => {
                  (i(false), a && onPick?.(r));
                }}
              >
                {r}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AstMainView({ page }) {
  let t = sectionValue[page],
    [n, r] = useState(value_168[page] || {});
  useEffect(() => r(value_168[page] || {}), [page]);
  let i = useRef(null),
    a = JSON.stringify(n);
  useEffect(() => {
    i.current?.scrollTo({
      top: 0,
    });
  }, [page]);
  let [o, s] = useState(null);
  if ((helper_176(), useEffect(() => s(null), [page, a]), !t)) return null;
  let c = helper_323(page, n),
    l = page === 'תהליך וזמנים' ? +(n.view === 'אנשים') : 0,
    u = (t, n) => (
      <AspPillWrapView
        key={n.label}
        pill={n}
        onPick={(n.options?.length || 0) > 1 ? (t) => r((r) => periodFn(page, r, n.label, t)) : void 0}
      />
    );
  return (
    <>
      {o && <AmpRowView d={listFn_6(page, n, c, o)} onClose={() => s(null)} />}
      <main className="ast-main asp-main my-numbers" data-asp-page={page} data-asp-state={a}>
        <header className="mn-head asp-head">
          <div className="mn-title">
            <h1 className="mn-trim">{c.title}</h1>
            <p className="mn-trim">{c.subtitle}</p>
          </div>
          <div className="asp-pills">{c.pills.map((e) => u('header', e))}</div>
        </header>
        <div className="mn-divider" aria-hidden="true" />
        <div className="mn-scroll asp-scroll" ref={i}>
          <div className="mn-tiles">
            {c.tiles.map((t, n) => (
              <div key={t.label} className={'mn-tile' + (n === 0 ? ' is-dark' : '')}>
                <div className="mn-tile-top">
                  <b className="mn-tile-value mn-trim">{t.value}</b>
                  {n > 0 &&
                    (() => {
                      let n = tileFn(page, c, t);
                      return n ? <MnDetailView onClick={() => s(n)} /> : null;
                    })()}
                </div>
                <span className="mn-tile-label mn-trim">{helper_334(t.label)}</span>
                <small className="mn-tile-sub mn-trim">{helper_334(t.sub)}</small>
              </div>
            ))}
          </div>
          {c.chain && (
            <section className="asp-chain">
              <header className="mn-box-head">
                <div className="mn-box-titles">
                  <h3 className="mn-trim">{c.chain.title}</h3>
                  <p className="mn-trim">{c.chain.subtitle}</p>
                </div>
              </header>
              <div className="asp-links">
                {c.chain.links.map((e, t) => (
                  <div key={t + e.role + e.meta} className="asp-link">
                    <p className="asp-link-role">
                      <strong>{e.role}</strong>{' '}
                      <span>
                        {'· '}
                        {e.meta}
                      </span>
                    </p>
                    <p className="asp-link-value">
                      <b className={e.red ? 'is-red' : ''}>{e.value}</b>
                      {e.unit && <span>{e.unit}</span>}
                    </p>
                    <p className={'asp-link-foot' + (e.footRed ? ' is-red' : '')}>{e.foot}</p>
                    {t < c.chain.links.length - 1 && (
                      <i className="asp-link-arrow" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path
                            d="M10 3.5 5.5 8l4.5 4.5"
                            stroke="#999"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </i>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
          {c.section && (
            <header className="asp-section-head">
              <div className="asp-section-titles">
                <h2>{c.section.title}</h2>
                <p>{c.section.subtitle}</p>
              </div>
              {c.section.pills && (
                <div className="asp-pills">{c.section.pills.map((e) => u('section', e))}</div>
              )}
              {c.section.toggle && (
                <div className="asp-toggle" role="radiogroup">
                  {c.section.toggle.map((e, t) => {
                    let n = +(t === 0) === l;
                    return (
                      <button
                        key={e}
                        type="button"
                        role="radio"
                        aria-checked={n}
                        className={n ? 'is-on' : ''}
                        onClick={() =>
                          r((t) => ({
                            ...t,
                            view: e,
                          }))
                        }
                      >
                        {e}
                      </button>
                    );
                  })}
                </div>
              )}
            </header>
          )}
          {c.rows.map((e, t) => (
            <div
              key={a + '-' + t}
              className={'mn-row mn-row-' + e.length + (e[0]?.kind === 'chart' ? ' asp-row-charts' : '')}
            >
              {e.map((e) => {
                let t = listFn_5(e);
                return (
                  <ListView
                    key={e.title}
                    box={
                      t && e.icon === 'none'
                        ? {
                            ...e,
                            icon: 'doc',
                          }
                        : e
                    }
                    onDoc={t ? () => s(e) : void 0}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </main>
      <aside className="asp-rail my-numbers" aria-label="תובנות">
        <header className="asp-rail-head">
          <div className="asp-rail-titles">
            <h2>מה הנתונים מספרים?</h2>
            <p>{value_90 + c.railSubtitle}</p>
          </div>
        </header>
        <div className="asp-rail-scroll">
          {c.insights.map((t) => (
            <article
              key={page + a + t.title}
              className={'mn-insight' + (t.kind === 'achievement' ? ' is-good' : '')}
            >
              <header>
                <PositiveView good={t.kind === 'achievement'} />
                <span className="mn-trim">{t.kind === 'achievement' ? 'הישג' : 'תובנה'}</span>
              </header>
              <strong className="mn-trim">{helper_334(t.title)}</strong>
              <p className="mn-trim">{helper_334(t.text)}</p>
              {t.link && (
                <button type="button" className="asp-insight-link">
                  {t.link}
                </button>
              )}
            </article>
          ))}
        </div>
      </aside>
    </>
  );
}

export const helper_335 = (e) => e.replace(/AI(?!\u200F)/g, 'AI‏');

export const helper_336 = (e) => helper_335(e);

export function PositiveView_2({ good }) {
  return <MnInsightIconGlyph kind={good ? 'positive' : 'insight'} />;
}

export function MnBoxHeadView_2({ title: e, subtitle, onDoc }) {
  return (
    <header className="mn-box-head">
      <div className="mn-box-titles">
        <h3 className="mn-trim">{helper_336(e)}</h3>
        <p className="mn-trim">{helper_336(subtitle)}</p>
      </div>
      {onDoc && <MnDetailView onClick={onDoc} />}
    </header>
  );
}

export function MnBoxView_3({ box, onDoc }) {
  let n = box.rows.map((e) => helper_178(e.stat)),
    r = Math.max(...n, 0) || 1,
    i = {
      '--mn-stat-w': box.statWidth ? box.statWidth + 'px' : 'max-content',
    };
  return (
    <section className="mn-box mn-list-box">
      <MnBoxHeadView_2 title={box.title} subtitle={box.subtitle} onDoc={onDoc} />
      <div className="mn-list" style={i}>
        {box.rows.map((e, t) => (
          <div key={e.label} className="mn-list-row">
            <span className="mn-list-label mn-trim">{helper_336(e.label)}</span>
            <span className="mn-track" aria-hidden="true">
              <i
                style={{
                  width: `calc((100% - 28px) * ${n[t] / r})`,
                }}
              />
            </span>
            <span className="mn-list-stat mn-trim">{helper_336(e.stat)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export const value_173 = {
  days: {
    bar: 30,
  },
  months: {
    bar: 64,
  },
};

export function MnBoxView_4({ box, onDoc }) {
  let n = box.bars.map((e) => helper_178(e.value)),
    r = Math.max(...n, 0) || 1,
    i = value_173[box.variant].bar / r,
    a = box.variant === 'days' ? n.filter((e) => e > 0) : n,
    o = a.length ? a.reduce((e, t) => e + t, 0) / a.length : 0;
  return (
    <section className={'mn-box mn-chart-box mn-chart-' + box.variant}>
      <MnBoxHeadView_2 title={box.title} subtitle={box.subtitle} onDoc={onDoc} />
      <div
        className="mn-chart"
        style={{
          '--mn-avg': (o * i).toFixed(1) + 'px',
        }}
      >
        {box.bars.map((e, t) => (
          <div key={e.label} className={'mn-col' + (n[t] ? '' : ' is-empty')}>
            <div className="mn-bar-area">
              {n[t] > 0 && (
                <>
                  <span className="mn-bar-value">{e.value}</span>
                  <i
                    className="mn-bar"
                    style={{
                      height: (n[t] * i).toFixed(1) + 'px',
                    }}
                  />
                </>
              )}
            </div>
            <span className="mn-col-label">{e.label}</span>
          </div>
        ))}
        {o > 0 && <i className="mn-avg" aria-hidden="true" />}
      </div>
    </section>
  );
}

export const ListView_2 = ({ box, onDoc }) =>
  box.kind === 'list' ? <MnBoxView_3 box={box} onDoc={onDoc} /> : <MnBoxView_4 box={box} onDoc={onDoc} />;

export function FdFolderPillView({ spec, name, roleLabel: n, data }) {
  let [i, a] = useState('snapshot'),
    [o, s] = useState(null);
  useEffect(() => s(null), [i]);
  let [c, l] = useState(null);
  useEffect(() => {
    l(document.getElementById('personal-stats-topnav'));
  }, []);
  let u = spec[i],
    d = {
      title: 'המספרים שלי · ' + name,
      subtitle: '',
      tiles: u.tiles,
      rows: u.rows,
      pills: [],
      insights: [],
      railSubtitle: '',
    },
    p = {
      period: i === 'snapshot' ? 'רבעון 3' : '6 חודשים',
    },
    m = (e) => (listFn_5(e) ? () => s(e) : void 0),
    h = (
      <>
        {snapshotValue.map((e) => (
          <button
            key={e.id}
            type="button"
            className={'fd-folder-pill mn-page-pill' + (i === e.id ? ' is-active' : '')}
            data-mn-page={e.id}
            aria-current={i === e.id ? 'page' : void 0}
            onClick={() => a(e.id)}
          >
            <span className="fd-folder-label">{e.label}</span>
          </button>
        ))}
      </>
    );
  return (
    <StatsBriefLayerView data={data}>
      {o && <AmpRowView d={listFn_6('אנשים', p, d, o)} onClose={() => s(null)} />}
      <StatisticsWorkspace
        className={'my-numbers mn-' + i}
        insightTitle="מה הנתונים מספרים?"
        insightSubtitle={value_90 + u.railSubtitle}
      >
        {c && createPortal(h, c)}
        <header className="mn-head">
          <div className="mn-title">
            <h1 className="mn-trim">{u.title}</h1>
            <p className="mn-trim">
              {name}
              {' · '}
              {n}
              {' · '}
              {u.period}
            </p>
          </div>
          {u.pill && (
            <span className="mn-period-pill">
              {u.pill.label} <b>{u.pill.value}</b>
            </span>
          )}
        </header>
        <div className="mn-divider" aria-hidden="true" />
        <div key={i} className="mn-scroll">
          <div className="mn-tiles">
            {u.tiles.map((e, t) => (
              <div key={e.label} className={'mn-tile' + (t === 0 ? ' is-dark' : '')}>
                <div className="mn-tile-top">
                  <b className="mn-tile-value mn-trim">{e.value}</b>
                  {t > 0 &&
                    (() => {
                      let t = tileFn('אנשים', d, e);
                      return t ? <MnDetailView onClick={() => s(t)} /> : null;
                    })()}
                </div>
                <span className="mn-tile-label mn-trim">{helper_336(e.label)}</span>
                <small className="mn-tile-sub mn-trim">{helper_336(e.sub)}</small>
              </div>
            ))}
          </div>
          {u.rows.map((e, t) => (
            <div key={t} className={'mn-row mn-row-' + e.length}>
              {e.map((e) => (
                <ListView_2 key={e.title} box={e} onDoc={m(e)} />
              ))}
            </div>
          ))}
        </div>
        <InsightRail>
          {u.insights.map((e) => (
            <article
              key={i + e.title}
              className={'mn-insight' + (e.kind === 'achievement' ? ' is-good' : '')}
            >
              <header>
                <PositiveView_2 good={e.kind === 'achievement'} />
                <span className="mn-trim">{e.kind === 'achievement' ? 'הישג' : 'תובנה'}</span>
              </header>
              <strong className="mn-trim">{helper_336(e.title)}</strong>
              <p className="mn-trim">{helper_336(e.text)}</p>
            </article>
          ))}
        </InsightRail>
      </StatisticsWorkspace>
    </StatsBriefLayerView>
  );
}
