// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { dayKey, demoAnalytics, initializeAnalytics, ACCOUNT_RESPONSE_NOTE } from '@/lib/analytics';
import { managementTeam, managerStatistics } from '@/lib/manager-statistics';
import {
  statHours,
  HorizontalChart,
  StatisticsWorkspace,
  ExportButtons,
  MetricPanel,
  DailyActivityChart,
  RoundsChart,
  statNumber,
  shareLabel,
  InsightRail,
} from '@/components/statistics-shared';
import { STAGES, DEPTS } from '@/lib/briefly';
import { durationBands } from '@/lib/statistics-distributions';
import { MenuSelect } from '@/components/menu-select';
import { DateField } from '@/components/date-field';
import { ManagerStatisticsPerson } from '@/components/manager-statistics-person';
import { WorkflowProcess } from '@/components/workflow-process';

export const topics_2 = [
  ['overview', 'תמונת מצב'],
  ['process', 'תהליך ועיכובים'],
  ['response', 'זמני תגובה'],
  ['clients', 'לקוחות וסבבים'],
  ['comparison', 'השוואת עובדות'],
];

export const kindNames_2 = {
  traffic: 'מקבלת בריף עד החלטת הטראפיק',
  wrapup: 'מסיום הצוותים עד מסירה לניהול הלקוח',
  account: 'ממסירת הטראפיק עד סגירה או סבב נוסף',
  message: 'מענה להודעות אישיות',
};

export const dayBefore = (now, days) => {
  let n = new Date(now);
  return (n.setDate(n.getDate() - days), dayKey(n));
};

export function ManagerStatistics({ data: data, managerId: managerId, initialPerson = 'all' }) {
  let [clock, setClock] = useState(Date.now),
    [mode, setMode] = useState('demo'),
    [tab, setTab] = useState(initialPerson === 'all' ? 'overview' : 'individual'),
    [person, setPerson] = useState(initialPerson),
    [period, setPeriod] = useState('30'),
    [client, setClient] = useState('all'),
    [department, setDepartment] = useState('all'),
    [v, setFrom] = useState(() => dayBefore(Date.now(), 29)),
    [b, setTo] = useState(() => dayKey(Date.now())),
    [host, setHost] = useState(null);
  (useEffect(() => {
    setHost(document.getElementById('personal-stats-topnav'));
    let timer = setInterval(() => setClock(Date.now()), 6e4);
    return () => clearInterval(timer);
  }, []),
    useEffect(() => {
      (setPerson(initialPerson),
        setTab(initialPerson === 'all' ? 'overview' : 'individual'),
        setClient('all'));
    }, [managerId, initialPerson]));
  let team = managementTeam(data, managerId),
    traffic = team.kind === 'traffic',
    E = traffic ? 'הטראפיק' : 'ניהול הלקוח',
    calendarDay = dayKey(clock),
    store = useMemo(
      () =>
        mode === 'demo'
          ? demoAnalytics(data, new Date(calendarDay + 'T12:00:00'))
          : initializeAnalytics(data).analytics,
      [data, mode, calendarDay],
    ),
    A = {
      from: v,
      to: b,
      client: client,
      department: department,
      team: 'all',
      member: 'all',
      traffic: 'all',
      account: 'all',
    },
    selectedPerson = team.people.some((e) => e.id === person) ? person : team.people[0]?.id || '',
    report = useMemo(
      () =>
        managerStatistics(data, store, managerId, A, clock, tab === 'individual' ? selectedPerson : 'all'),
      [data, store, managerId, v, b, client, department, clock, tab, selectedPerson],
    ),
    clientChoices = useMemo(
      () =>
        managerStatistics(
          data,
          store,
          managerId,
          {
            ...A,
            client: 'all',
          },
          clock,
        ).clients,
      [data, store, managerId, v, b, department, clock],
    ),
    picked = team.people.find((e) => e.id === selectedPerson),
    primary = report.metrics.find((m) => m.kind === (traffic ? 'traffic' : 'account')),
    message = report.metrics.find((m) => m.kind === 'message'),
    responseHighlights = traffic
      ? [
          {
            label: 'מכניסת בריף ועד טיפול',
            value: report.process.totals.trafficDecisionMean,
            count: report.process.totals.trafficDecisions,
          },
          {
            label: 'מסיום הצוותים עד סגירת הטראפיק',
            value: report.process.totals.wrapupMean,
            count: report.metrics.find((m) => m.kind === 'wrapup')?.stats.count || 0,
          },
          {
            label: 'מענה להודעות אישיות בצ׳אט',
            value: message?.stats.count ? message.stats.mean : null,
            count: message?.stats.count || 0,
          },
          {
            label: 'מחזור חיים ממוצע · עד מסירה לניהול הלקוח',
            value: report.process.totals.trafficDeliveryMean,
            count: report.process.totals.trafficDeliveries,
          },
        ]
      : [
          {
            label: 'השלמות לאחר החזרה',
            value: report.process.totals.returnResubmittedMean,
            count: report.process.rows.flatMap((e) => e.returnResubmitted).length,
          },
          {
            label: 'המשך טיפול אחרי מסירה',
            value: report.process.totals.accountHandlingMean,
            count: primary?.stats.count || 0,
          },
          {
            label: 'מענה להודעות אישיות בצ׳אט',
            value: message?.stats.count ? message.stats.mean : null,
            count: message?.stats.count || 0,
          },
        ],
    range = (e) => {
      (setPeriod(e),
        e !== 'custom' &&
          (setFrom(e === 'all' ? '' : dayBefore(clock, Number(e) - 1)), setTo(dayKey(clock))));
    },
    teamInsights = [];
  {
    let rows = report.comparison,
      t = (e, t) => (t ? Math.round((e / t) * 100) : 0);
    report.oldest !== null &&
      report.oldest >= 8 &&
      teamInsights.push({
        kind: 'attention',
        title: 'בקשה פתוחה ממתינה ' + statHours(report.oldest),
        text: 'זו הבקשה הוותיקה ביותר בצוות. כדאי לבדוק מה מעכב אותה ומי יכולה לטפל בה עכשיו.',
      });
    let open = rows.reduce((e, p) => e + p.open, 0);
    if (rows.length > 1 && open) {
      let top = [...rows].sort((e, t) => t.open - e.open)[0],
        low = [...rows].sort((e, t) => e.open - t.open)[0],
        avg = open / rows.length;
      top.open > avg * 1.2
        ? teamInsights.push({
            kind: 'suggestion',
            title: 'העומס לא מתחלק שווה',
            text:
              top.user.name +
              ' מחזיקה ' +
              top.open +
              ' בריפים פתוחים, ' +
              t(top.open, open) +
              '% מהצוות, מול ' +
              low.open +
              ' אצל ' +
              low.user.name +
              '. כדאי לשקול העברה של חלק מהבריפים.',
            action: 'comparison',
            actionLabel: 'להשוואת העובדות',
          })
        : teamInsights.push({
            kind: 'praise',
            title: 'העומס מאוזן בצוות',
            text:
              'הבריפים הפתוחים מתחלקים באופן דומה: ' +
              rows.map((p) => p.user.name.split(' ')[0] + ' ' + p.open).join(', ') +
              '.',
          });
    }
    let pend = [...rows].sort((e, t) => t.pending - e.pending)[0];
    pend &&
      pend.pending >= 2 &&
      pend.pending >= rows.reduce((e, p) => e + p.pending, 0) * 0.6 &&
      teamInsights.push({
        kind: 'attention',
        title: 'רוב הבקשות הממתינות אצל ' + pend.user.name.split(' ')[0],
        text: pend.pending + ' בקשות ממתינות לטיפולה. כדאי לבדוק אם אפשר לפנות לה זמן או להעביר חלק מהבקשות.',
      });
    for (let metric of report.metrics) {
      let vals = rows
        .map((p) => ({
          p: p,
          m: p.metrics.find((m) => m.kind === metric.kind),
        }))
        .filter((e) => e.m && e.m.stats.count >= 5);
      if (vals.length < 2) continue;
      let avg = vals.reduce((e, t) => e + t.m.stats.mean, 0) / vals.length,
        slow = vals.sort((e, t) => t.m.stats.mean - e.m.stats.mean)[0];
      slow.m.stats.mean > avg * 1.25 &&
        teamInsights.push({
          kind: 'suggestion',
          title: 'זמן ארוך מהממוצע אצל ' + slow.p.user.name.split(' ')[0],
          text:
            kindNames_2[metric.kind] +
            ': ' +
            statHours(slow.m.stats.mean) +
            ' בממוצע, מול ' +
            statHours(avg) +
            ' בצוות. כדאי לבדוק אילו בריפים מאריכים את הזמן.',
        });
    }
    teamInsights.length ||
      teamInsights.push({
        kind: 'praise',
        title: 'אין חריגות בצוות',
        text: 'בחיתוך הנבחר אין עומס חריג, המתנות ארוכות או זמני טיפול חריגים.',
      });
  }
  let re = (e) => {
      (setTab(e), e === 'individual' && !selectedPerson && setPerson(team.people[0]?.id || ''));
    },
    exportRows = () => [
      ['Briefly · ' + E, mode === 'demo' ? 'נתוני המחשה פיקטיביים' : 'תיעוד הפעולות בדמו'],
      ['מתאריך', v || 'תחילת התיעוד', 'עד תאריך', b],
      ['בחירה', tab === 'individual' ? picked?.name || 'אין עובדות' : 'כל הצוות'],
      ['עובדת', 'בריפים בחיתוך', 'בריפים פתוחים', 'טיפולים שהושלמו', 'בקשות ממתינות'],
      ...report.comparison
        .filter((p) => tab !== 'individual' || p.user.id === selectedPerson)
        .map((p) => [p.user.name, p.briefs, p.open, p.handled, p.pending]),
      [],
      ['סוג טיפול', 'מקרים שהושלמו', 'ממוצע שעות', 'חציון שעות', 'אחוזון 90 בשעות', 'ממתינים'],
      ...report.metrics.map((m) => [
        kindNames_2[m.kind] || m.kind,
        m.stats.count,
        m.stats.count ? m.stats.mean : '',
        m.stats.count ? m.stats.median : '',
        m.stats.count ? m.stats.p90 : '',
        m.pending,
      ]),
      [],
      ['מדדי תהליך', 'ממוצע שעות', 'מקרים'],
      ...responseHighlights.map((m) => [m.label, m.value ?? '', m.count]),
      [],
      ['מצב בריף', 'מספר בריפים'],
      ...statusDistribution.map((item) => [item.label, item.value]),
      [],
      ['טווח המתנה', 'מספר בקשות'],
      ...waitingDistribution.map((item) => [item.label, item.value]),
      [],
      ['הזמנים קלנדריים, כוללים המתנות ואינם שעות עבודה פעילות.'],
    ],
    nav = (
      <div className="personal-view-tabs" role="group" aria-label={'נתוני צוות ' + E}>
        {topics_2.map(([e, t]) => (
          <button key={e} type="button" aria-pressed={tab === e} onClick={() => re(e)}>
            {t}
          </button>
        ))}
      </div>
    ),
    statusDistribution = Object.entries(STAGES)
      .map(([e, t]) => ({
        label: t,
        value: report.rows.filter((t) => t.state.stage === e).length,
      }))
      .filter((item) => item.value),
    waitingDistribution = durationBands(report.responses.pending.map((e) => e.hours)),
    pendingCharts = (
      <div className="stats-mini-grid">
        <div>
          <h4>בקשות ממתינות לפי סוג טיפול</h4>
          <HorizontalChart
            of="sum"
            unit="בקשות"
            items={report.metrics.map((m) => ({
              label: kindNames_2[m.kind],
              value: m.pending,
            }))}
          />
        </div>
        <div>
          <h4>התפלגות משך ההמתנה</h4>
          <HorizontalChart of="sum" unit="בקשות" items={waitingDistribution} />
        </div>
      </div>
    );
  return (
    <StatisticsWorkspace className="personal-statistics manager-statistics">
      <div className="statistics-top">
        <div className="personal-head">
          <h1>
            {'מבט כללי · '}
            {E}
          </h1>
          <div className="personal-filter-row">
            <label>
              תקופה:
              <MenuSelect value={period} onChange={(e) => range(e.target.value)}>
                {[
                  ['1', 'היום'],
                  ['7', '7 ימים אחרונים'],
                  ['30', '30 הימים האחרונים'],
                  ['90', '90 ימים אחרונים'],
                  ['365', 'שנה'],
                  ['all', 'כל התיעוד'],
                  ['custom', 'טווח מותאם'],
                ].map(([e, t]) => (
                  <option key={e} value={e}>
                    {t}
                  </option>
                ))}
              </MenuSelect>
            </label>
            <label>
              מתאריך:
              <DateField
                value={v}
                onChange={(e) => {
                  (setFrom(e.target.value), setPeriod('custom'));
                }}
              />
            </label>
            <label>
              עד תאריך:
              <DateField
                value={b}
                onChange={(e) => {
                  (setTo(e.target.value), setPeriod('custom'));
                }}
              />
            </label>
            <label>
              לקוח:
              <MenuSelect value={client} onChange={(e) => setClient(e.target.value)}>
                <option value="all">כולם</option>
                {clientChoices.map((e) => (
                  <option key={e.name}>{e.name}</option>
                ))}
              </MenuSelect>
            </label>
            <label>
              סוג הבריף:
              <MenuSelect value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option value="all">כולם</option>
                {Object.entries(DEPTS)
                  .filter(([e]) => e !== 'combined')
                  .map(([e, t]) => (
                    <option key={e} value={e}>
                      {t}
                    </option>
                  ))}
              </MenuSelect>
            </label>
          </div>
        </div>
        <div className="personal-subhead">
          <p className="stats-note">
            {'נתוני הטיפול של '}
            {team.people.map((e) => e.name).join(' ו') || 'הצוות שלך'}
            {' בלבד · הזמנים כוללים המתנות, לילות וסופי שבוע, ואינם שעות עבודה פעילות.'}
          </p>
          <div className="personal-head-actions">
            <button
              type="button"
              className="stats-mode-toggle"
              title="החלפה בין נתוני המחשה לתיעוד הפעולות בדמו"
              onClick={() => setMode(mode === 'demo' ? 'recorded' : 'demo')}
            >
              {mode === 'demo' ? 'נתוני המחשה' : 'תיעוד בדמו'}
            </button>
            <ExportButtons rows={exportRows} title={'Briefly - ' + E + ' - ' + b} />
          </div>
        </div>
        {host
          ? createPortal(
              <>
                {topics_2.map(([e, t]) => (
                  <button
                    key={e}
                    type="button"
                    className={'fd-folder-pill mn-page-pill' + (tab === e ? ' is-active' : '')}
                    aria-current={tab === e ? 'page' : void 0}
                    onClick={() => re(e)}
                  >
                    <span className="fd-folder-label">{t}</span>
                  </button>
                ))}
              </>,
              host,
            )
          : nav}
      </div>
      <div key={tab} className="statistics-scroll">
        {!report.valid && (
          <p role="alert" className="stats-empty">
            יש לבחור טווח תאריכים תקין.
          </p>
        )}
        {!team.people.length && <p className="stats-empty">לא הוגדרו עובדות בצוות שבאחריותך.</p>}
        {tab === 'individual' && (
          <ManagerStatisticsPerson
            people={team.people}
            selectedId={selectedPerson}
            onSelect={setPerson}
            role={traffic ? 'טראפיק' : 'תקציבאית'}
          />
        )}
        {['overview', 'individual'].includes(tab) && (
          <>
            <section className="personal-kpis" aria-label="סיכום פעילות המחלקה">
              {[
                [
                  traffic ? 'מכניסת בריף ועד טיפול' : 'המשך טיפול אחרי מסירה',
                  statHours(primary?.stats.count ? primary.stats.mean : null),
                  (primary?.stats.count || 0) + ' מקרים שנמדדו',
                ],
                ['בריפים בחיתוך הנבחר', report.briefCount, report.open + ' מתוכם פתוחים'],
                [
                  'עברו לסבב נוסף',
                  report.followups,
                  report.briefCount
                    ? Math.round((report.followups / report.briefCount) * 100) + '% מהבריפים בחיתוך'
                    : 'אין מדידות בתקופה',
                ],
                [
                  'ממוצע מענה בצ׳אט',
                  statHours(message?.stats.count ? message.stats.mean : null),
                  (message?.stats.count || 0) + ' מענים · ' + (message?.pending || 0) + ' ממתינים',
                ],
              ].map(([e, t, note]) => (
                <article key={e}>
                  <span>{e}</span>
                  <strong>{t}</strong>
                  <small>{note}</small>
                </article>
              ))}
            </section>
            <div className="personal-chart-grid">
              <MetricPanel wide title="מה קרה בכל יום?" note="בריפים באחריות העובדות שבחיתוך הנבחר">
                <DailyActivityChart rows={report.daily} />
              </MetricPanel>
              <MetricPanel title="כמה סבבים עברו הבריפים?" note="כל בריף נספר פעם אחת לפי הסבב בסוף התקופה">
                <RoundsChart rounds={report.rows.map((e) => e.state.round)} />
              </MetricPanel>
              <MetricPanel
                title="ממוצעי התגובה במחלקה"
                note="אותם מדדי טיפול כמו בסטטיסטיקה האישית; הממוצע מחושב מכל המקרים יחד"
              >
                <HorizontalChart
                  items={report.metrics.map((m) => ({
                    label: kindNames_2[m.kind],
                    value: m.stats.count ? m.stats.mean : null,
                    detail: m.stats.count + ' מקרים שהושלמו',
                  }))}
                  format={statHours}
                />
              </MetricPanel>
              <MetricPanel title="טיפולים שהושלמו לפי סוג">
                <HorizontalChart
                  of="sum"
                  unit="טיפולים"
                  items={report.metrics.map((m) => ({
                    label: kindNames_2[m.kind],
                    value: m.stats.count,
                    detail: m.pending + ' בקשות ממתינות',
                  }))}
                />
              </MetricPanel>
              <MetricPanel title={traffic ? 'החלטות הטראפיק' : 'המשך הטיפול מול הלקוח'}>
                {traffic ? (
                  <HorizontalChart
                    of="sum"
                    unit="החלטות"
                    items={[
                      {
                        label: 'בריפים ועדכונים שאושרו',
                        value: report.approved,
                      },
                      {
                        label: 'החזרות להשלמות',
                        value: report.returned,
                      },
                    ]}
                  />
                ) : (
                  <>
                    <HorizontalChart
                      items={report.metrics
                        .filter((m) => m.kind === 'account')
                        .map((m) => ({
                          label: 'נסגרו או עברו לסבב נוסף',
                          value: m.stats.count,
                          detail: m.pending + ' ממתינים להמשך טיפול',
                        }))}
                    />
                    <p className="stats-note">
                      המשך הטיפול נמדד ממסירת הטראפיק ועד סגירה או פתיחת סבב נוסף. הוא עשוי לכלול המתנה ללקוח,
                      ואינו מודד זמן עבודה פעיל של ניהול הלקוח.
                    </p>
                  </>
                )}
              </MetricPanel>
              <MetricPanel
                wide
                title="התפלגות הבריפים לפי מצב"
                note="כל בריף נספר פעם אחת לפי מצבו בסוף התקופה שנבחרה"
              >
                <HorizontalChart of={report.briefCount} items={statusDistribution} />
              </MetricPanel>
              <MetricPanel wide title="ממתינים לטיפול במחלקה" note="בקשות שמופנות לעובדות הצוות בלבד">
                {pendingCharts}
              </MetricPanel>
            </div>
          </>
        )}
        {tab === 'process' && (
          <WorkflowProcess
            rows={report.process.rows}
            perspective={traffic ? 'traffic' : 'account'}
            audience="team"
          />
        )}
        {tab === 'comparison' &&
          (() => {
            let rows = report.comparison,
              t = (p, kind) => {
                let m = p.metrics.find((e) => e.kind === kind);
                return m && m.stats.count ? m.stats.mean : null;
              },
              box = (t, note, r, fmt0) => {
                let vals = rows.map(r).filter((e) => e !== null),
                  avg = vals.length ? vals.reduce((e, t) => e + t, 0) / vals.length : null,
                  total = vals.reduce((e, t) => e + t, 0),
                  share = !fmt0 && total > 0,
                  fmt = (e) =>
                    (fmt0 || statNumber)(e) +
                    (share ? ' · ' + statNumber(Math.round((e / total) * 1e3) / 10) + '%' : '');
                return (
                  <MetricPanel key={t} title={t} note={note}>
                    <HorizontalChart
                      items={[
                        ...rows.map((p) => ({
                          label: p.user.name,
                          value: r(p),
                          detail: p.briefs + ' בריפים בחיתוך',
                        })),
                      ]}
                      format={fmt}
                      average={avg}
                      averageLabel="ממוצע הצוות"
                      averageFormat={fmt0 || statNumber}
                    />
                  </MetricPanel>
                );
              };
            return (
              <div className="personal-chart-grid team-compare-grid">
                {box('בריפים פתוחים', 'בריפים פתוחים בחיתוך שנבחר', (p) => p.open)}
                {box('טיפולים שהושלמו', 'כולל מענה להודעות אישיות', (p) => p.handled)}
                {box('בקשות ממתינות', 'בקשות פתוחות שממתינות לטיפול', (p) => p.pending)}
                {report.metrics.map((metric) =>
                  box(
                    {
                      traffic: 'מקבלת בריף\nעד החלטת הטראפיק',
                      wrapup: 'מסיום הצוותים\nעד מסירה לניהול הלקוח',
                    }[metric.kind] || kindNames_2[metric.kind],
                    'ממוצע זמן הטיפול · באותה תקופה ובאותו חיתוך',
                    (p) => t(p, metric.kind),
                    statHours,
                  ),
                )}
              </div>
            );
          })()}
        {tab === 'response' && (
          <section className="personal-kpis traffic-response-kpis">
            {responseHighlights.map((m) => (
              <article key={m.label}>
                <span>{m.label}</span>
                <strong>{statHours(m.value)}</strong>
                <small>
                  {'ממוצע · '}
                  {m.count}
                  {' מקרים'}
                </small>
              </article>
            ))}
          </section>
        )}
        {tab === 'response' && (
          <div className="personal-chart-grid">
            {report.metrics.map((m) => (
              <MetricPanel
                key={m.kind}
                title={kindNames_2[m.kind]}
                note={m.stats.count + ' מקרים שהושלמו · ' + m.pending + ' ממתינים'}
              >
                <HorizontalChart
                  items={[
                    {
                      label: 'ממוצע',
                      value: m.stats.count ? m.stats.mean : null,
                    },
                    {
                      label: 'חציון',
                      value: m.stats.count ? m.stats.median : null,
                    },
                    {
                      label: 'אחוזון 90',
                      value: m.stats.count ? m.stats.p90 : null,
                    },
                  ]}
                  format={statHours}
                />
              </MetricPanel>
            ))}
            <MetricPanel wide title="ניתוח ההמתנות במחלקה">
              {pendingCharts}
            </MetricPanel>
          </div>
        )}
        {tab === 'clients' && (
          <div className="personal-chart-grid">
            <MetricPanel title="התפלגות הסבבים">
              <RoundsChart rounds={report.rows.map((e) => e.state.round)} />
            </MetricPanel>
            <MetricPanel title="סבבי המשך לפי לקוח">
              <HorizontalChart
                items={report.clients.map((e) => ({
                  label: e.name,
                  value: e.followups,
                  valueLabel: shareLabel(e.followups, e.briefs),
                  detail: 'מתוך ' + e.briefs + ' בריפים בחיתוך',
                }))}
              />
            </MetricPanel>
            <MetricPanel title="בריפים באחריות הצוות לפי לקוח">
              <HorizontalChart
                of="sum"
                items={report.clients.map((e) => ({
                  label: e.name,
                  value: e.briefs,
                  detail: e.pending + ' בקשות ממתינות',
                }))}
              />
            </MetricPanel>
            <MetricPanel title="טיפולים שהושלמו לפי לקוח">
              <HorizontalChart
                of="sum"
                unit="טיפולים"
                items={report.clients.map((e) => ({
                  label: e.name,
                  value: e.handled,
                }))}
              />
            </MetricPanel>
          </div>
        )}
        <p className="stats-note">
          {mode === 'demo' ? 'נתוני המחשה פיקטיביים. ' : ''}— מציין שאין מדידה מלאה. מדידות שתחילתן אינה ידועה
          אינן נכללות בממוצעים.{traffic ? '' : ' ' + ACCOUNT_RESPONSE_NOTE}
        </p>
      </div>
      {tab !== 'process' && (
        <InsightRail>
          <div className="manager-insights">
            {teamInsights.map((e, t) => (
              <article key={t} className={'personal-insight ' + e.kind}>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
                {e.action && (
                  <button type="button" className="btn" onClick={() => re(e.action)}>
                    {e.actionLabel}
                  </button>
                )}
              </article>
            ))}
          </div>
        </InsightRail>
      )}
    </StatisticsWorkspace>
  );
}
