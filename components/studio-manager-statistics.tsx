// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { dayKey, demoAnalytics, initializeAnalytics } from '@/lib/analytics';
import { managementTeam, studioManagerStatistics } from '@/lib/manager-statistics';
import {
  StatisticsWorkspace,
  ExportButtons,
  statHours,
  MetricPanel,
  DailyActivityChart,
  RoundsChart,
  HorizontalChart,
  PersonalHoursChart,
  shareLabel,
  statNumber,
  InsightRail,
} from '@/components/statistics-shared';
import { MenuSelect } from '@/components/menu-select';
import { DateField } from '@/components/date-field';
import { DEPTS, memberBriefs, helper_60 } from '@/lib/briefly';
import { ManagerStatisticsPerson } from '@/components/manager-statistics-person';
import { durationBands } from '@/lib/statistics-distributions';

export const topics_3 = [
  ['overview', 'תמונת מצב'],
  ['response', 'זמני תגובה'],
  ['clients', 'לקוחות וסבבים'],
  ['comparison', 'השוואת בעלי התפקיד'],
];

export const kindNames_3 = {
  approval: 'תגובה לבקשות אישור',
  message: 'מענה להודעות אישיות',
};

export const since = (days) => {
  let t = new Date();
  return (t.setDate(t.getDate() - days + 1), dayKey(t));
};

export function StudioManagerStatistics({ data: data, managerId: managerId, initialPerson = 'all' }) {
  let [clock, setClock] = useState(Date.now),
    [mode, setMode] = useState('demo'),
    [tab, setTab] = useState(initialPerson === 'all' ? 'overview' : 'individual'),
    [person, setPerson] = useState(initialPerson),
    [period, setPeriod] = useState('30'),
    [m, setFrom] = useState(() => since(30)),
    [g, setTo] = useState(() => dayKey(Date.now())),
    [client, setClient] = useState('all'),
    [department, setDepartment] = useState('all'),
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
    }, [initialPerson, managerId]));
  let team = managementTeam(data, managerId),
    selectedPerson = team.people.some((e) => e.id === person) ? person : team.people[0]?.id || '',
    picked = team.people.find((e) => e.id === selectedPerson),
    D = dayKey(clock),
    store = useMemo(
      () =>
        mode === 'demo'
          ? demoAnalytics(data, new Date(D + 'T12:00:00'))
          : initializeAnalytics(data).analytics,
      [data, mode, D],
    ),
    A = {
      from: m,
      to: g,
      client: client,
      department: department,
      member: 'all',
      team: 'all',
      traffic: 'all',
      account: 'all',
    },
    report = useMemo(
      () =>
        studioManagerStatistics(
          data,
          store,
          managerId,
          A,
          clock,
          tab === 'individual' ? selectedPerson : 'all',
        ),
      [data, store, managerId, m, g, client, department, clock, tab, selectedPerson],
    ),
    choices = useMemo(
      () =>
        studioManagerStatistics(
          data,
          store,
          managerId,
          {
            ...A,
            client: 'all',
          },
          clock,
        ).result.clients,
      [data, store, managerId, m, g, department, clock],
    ),
    { result: result, responses: responses } = report,
    message = report.kinds.find((e) => e.kind === 'message'),
    timed = result.rows.filter((e) => e.slices.length),
    followups = timed.filter((e) => e.slices.some((e) => e.round > 1)).length,
    nav = (
      <div className="personal-view-tabs" role="group" aria-label="נושאי סטטיסטיקה בסטודיו">
        {topics_3.map(([e, t]) => (
          <button key={e} type="button" aria-pressed={tab === e} onClick={() => setTab(e)}>
            {t}
          </button>
        ))}
      </div>
    );
  return (
    <StatisticsWorkspace className="personal-statistics manager-statistics">
      <div className="statistics-top">
        <div className="personal-head">
          <h1>
            {tab === 'comparison'
              ? 'השוואת בעלי התפקיד · סטודיו'
              : tab === 'overview'
                ? 'תמונת מצב · צוות הסטודיו'
                : 'המספרים של הסטודיו'}
          </h1>
          <div className="personal-head-actions">
            <button
              type="button"
              className="stats-mode-toggle"
              title="החלפה בין נתוני המחשה לתיעוד הפעולות בדמו"
              onClick={() => setMode(mode === 'demo' ? 'recorded' : 'demo')}
            >
              {mode === 'demo' ? 'נתוני המחשה' : 'תיעוד בדמו'}
            </button>
            <ExportButtons
              rows={() => [
                ['Briefly · סטטיסטיקות הסטודיו', mode === 'demo' ? 'נתוני המחשה פיקטיביים' : 'תיעוד בדמו'],
                ['מתאריך', m, 'עד תאריך', g],
                ['בחירה', tab === 'individual' ? picked?.name || 'אין בעלי תפקיד' : 'כל הסטודיו'],
                ['בריפים עם עבודה מתועדת', report.timed],
                ['שעות ביצוע', result.totals.hours],
                ['ממוצע שעות לבריף', report.durations.count ? report.durations.mean : ''],
                ['חציון שעות לבריף', report.durations.count ? report.durations.median : ''],
                [],
                ['שם', 'תחום', 'שעות', 'בריפים', 'ממוצע שעות לבריף', 'בריפים ליום פעיל'],
                ...report.comparison
                  .filter((p) => tab !== 'individual' || p.user.id === selectedPerson)
                  .map((p) => [
                    p.user.name,
                    p.user.job || 'סטודיו',
                    p.metric?.hours ?? 0,
                    p.metric?.briefs ?? 0,
                    p.metric?.averageHours ?? '',
                    p.metric?.briefsPerDay ?? '',
                  ]),
                [],
                ['סוג תגובה', 'ממוצע שעות', 'מקרים', 'ממתינים'],
                ...report.kinds.map((e) => [
                  kindNames_3[e.kind],
                  e.stats.count ? e.stats.mean : '',
                  e.stats.count,
                  e.pending,
                ]),
                [],
                ['לקוח', 'בריפים', 'שעות ביצוע'],
                ...result.clients.map((e) => [e.name, e.count, e.hours]),
              ]}
              title={'Briefly - סטודיו - ' + g}
            />
          </div>
        </div>
        <div className="personal-filter-row">
          <label>
            תקופה
            <MenuSelect
              value={period}
              onChange={(e) => {
                let t = e.target.value;
                (setPeriod(t), t !== 'custom' && (setFrom(t === 'all' ? '' : since(Number(t))), setTo(D)));
              }}
            >
              {[
                ['1', 'היום'],
                ['7', '7 ימים אחרונים'],
                ['30', '30 ימים אחרונים'],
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
            מתאריך
            <DateField
              value={m}
              onChange={(e) => {
                (setFrom(e.target.value), setPeriod('custom'));
              }}
            />
          </label>
          <label>
            עד תאריך
            <DateField
              value={g}
              onChange={(e) => {
                (setTo(e.target.value), setPeriod('custom'));
              }}
            />
          </label>
          <label>
            לקוח
            <MenuSelect value={client} onChange={(e) => setClient(e.target.value)}>
              <option value="all">כל לקוחות הסטודיו</option>
              {choices.map((e) => (
                <option key={e.name}>{e.name}</option>
              ))}
            </MenuSelect>
          </label>
          <label>
            סוג בריף
            <MenuSelect value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="all">כל הסוגים</option>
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
        <p className="stats-note">
          אותם מדדים כמו בסטטיסטיקה האישית, עבור אנשי הסטודיו שבאחריותך בלבד. שעות הביצוע מחושבות מהעבודה
          המתועדת שלהם.
        </p>
        {host
          ? createPortal(
              <>
                {topics_3.map(([e, t]) => (
                  <button
                    key={e}
                    type="button"
                    className={'fd-folder-pill mn-page-pill' + (tab === e ? ' is-active' : '')}
                    aria-current={tab === e ? 'page' : void 0}
                    onClick={() => setTab(e)}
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
        {!result.valid && (
          <p className="stats-empty" role="alert">
            יש לבחור טווח תאריכים תקין.
          </p>
        )}
        {!report.people.length && <p className="stats-empty">לא הוגדרו אנשי סטודיו בצוות שבאחריותך.</p>}
        {tab === 'individual' && (
          <ManagerStatisticsPerson
            people={report.people}
            selectedId={selectedPerson}
            onSelect={setPerson}
            role="סטודיו"
          />
        )}
        {['overview', 'individual'].includes(tab) && (
          <>
            <section className="personal-kpis">
              {[
                ['זמן העבודה בסטודיו', statHours(result.totals.hours), 'שעות בסטטוס עבודה'],
                ['בריפים עם עבודה מתועדת', report.timed, 'כל בריף נספר פעם אחת'],
                ['עבודה בסבבי המשך', followups, 'בריפים עם עבודה בסבב שני ומעלה'],
                [
                  'ממוצע מענה בצ׳אט',
                  statHours(message?.stats.count ? message.stats.mean : null),
                  (message?.stats.count || 0) + ' מענים מתועדים',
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
              <MetricPanel wide title="מה קרה בכל יום?" note="אירועים בבריפים של אנשי הסטודיו שבחיתוך">
                <DailyActivityChart rows={report.daily} />
              </MetricPanel>
              <MetricPanel title="כמה סבבים עברו הבריפים?">
                <RoundsChart rounds={timed.map((e) => e.state.round)} />
              </MetricPanel>
              {tab === 'overview' && (
                <>
                  <MetricPanel title="שעות עבודה לפי בעלי תפקיד" note="שעות בסטטוס עבודה בתקופה שנבחרה">
                    <HorizontalChart
                      items={report.comparison
                        .map((p) => ({
                          label: p.user.name,
                          value: p.metric?.hours ?? 0,
                          detail: p.user.job || 'סטודיו',
                        }))
                        .sort((e, b) => b.value - e.value)}
                      format={statHours}
                    />
                  </MetricPanel>
                  <MetricPanel
                    title="בריפים פעילים לפי בעלי תפקיד"
                    note="בריפים פתוחים כרגע ברשימות של בעלי התפקיד"
                  >
                    <HorizontalChart
                      items={report.comparison
                        .map((p) => ({
                          label: p.user.name,
                          value: p.user.memberId ? memberBriefs(data, p.user.memberId).length : 0,
                          detail: p.user.job || 'סטודיו',
                        }))
                        .sort((e, b) => b.value - e.value)}
                    />
                  </MetricPanel>
                </>
              )}
              <MetricPanel title="זמן העבודה לאורך התקופה">
                <PersonalHoursChart
                  rows={result.trend.map((e) => ({
                    label: e.date,
                    hours: e.hours,
                  }))}
                />
              </MetricPanel>
              <MetricPanel title="שעות ביצוע לבריף">
                <HorizontalChart
                  items={[
                    {
                      label: 'ממוצע',
                      value: report.durations.count ? report.durations.mean : null,
                    },
                    {
                      label: 'חציון',
                      value: report.durations.count ? report.durations.median : null,
                    },
                    {
                      label: 'אחוזון 90',
                      value: report.durations.count ? report.durations.p90 : null,
                    },
                  ]}
                  format={statHours}
                />
              </MetricPanel>
              <MetricPanel title="מענה ואישורים">
                <HorizontalChart
                  items={report.kinds.map((e) => ({
                    label: kindNames_3[e.kind],
                    value: e.stats.count ? e.stats.mean : null,
                    detail: e.stats.count + ' מקרים · ' + e.pending + ' ממתינים',
                  }))}
                  format={statHours}
                />
              </MetricPanel>
            </div>
          </>
        )}
        {tab === 'response' && (
          <div className="personal-chart-grid">
            {report.kinds.map((e) => (
              <MetricPanel key={e.kind} title={kindNames_3[e.kind]} note={e.stats.count + ' מקרים שהושלמו'}>
                <HorizontalChart
                  items={[
                    {
                      label: 'ממוצע',
                      value: e.stats.count ? e.stats.mean : null,
                    },
                    {
                      label: 'חציון',
                      value: e.stats.count ? e.stats.median : null,
                    },
                    {
                      label: 'אחוזון 90',
                      value: e.stats.count ? e.stats.p90 : null,
                    },
                  ]}
                  format={statHours}
                />
              </MetricPanel>
            ))}
            <MetricPanel title="בקשות ממתינות לפי סוג">
              <HorizontalChart
                of="sum"
                unit="בקשות"
                items={report.kinds.map((e) => ({
                  label: kindNames_3[e.kind],
                  value: e.pending,
                }))}
              />
            </MetricPanel>
            <MetricPanel title="התפלגות משך ההמתנה">
              <HorizontalChart
                of="sum"
                unit="בקשות"
                items={durationBands(responses.pending.map((e) => e.hours))}
              />
            </MetricPanel>
          </div>
        )}
        {tab === 'clients' && (
          <div className="personal-chart-grid">
            <MetricPanel title="התפלגות הסבבים">
              <RoundsChart rounds={timed.map((e) => e.state.round)} />
            </MetricPanel>
            <MetricPanel title="סבבי המשך לפי לקוח">
              <HorizontalChart
                items={result.clients.map((e) => {
                  let v = timed.filter(
                    (t) => t.brief.client === e.name && t.slices.some((e) => e.round > 1),
                  ).length;
                  return {
                    label: e.name,
                    value: v,
                    valueLabel: shareLabel(v, e.count),
                    detail: 'מתוך ' + e.count + ' בריפים בחיתוך',
                  };
                })}
              />
            </MetricPanel>
            <MetricPanel title="איפה הושקע זמן העבודה?">
              <HorizontalChart
                items={result.clients.map((e) => ({
                  label: e.name,
                  value: e.hours,
                  detail: e.count + ' בריפים',
                }))}
                format={statHours}
              />
            </MetricPanel>
            <MetricPanel title="סוגי הבריפים">
              <HorizontalChart
                of={result.rows.length}
                items={Object.entries(DEPTS)
                  .filter(([e]) => e !== 'combined')
                  .map(([e, t]) => ({
                    label: t,
                    value: result.rows.filter((t) => t.brief.department === e).length,
                  }))}
              />
            </MetricPanel>
          </div>
        )}
        {tab === 'comparison' &&
          (() => {
            let people = report.comparison.map((p) => ({
                p: p,
                active: p.user.memberId ? memberBriefs(data, p.user.memberId).length : 0,
                hours: p.metric?.hours ?? 0,
                briefs: p.metric?.briefs ?? 0,
                avg: p.metric?.briefs ? p.metric.averageHours : null,
                perDay: p.metric?.activeDays ? p.metric.briefsPerDay : null,
              })),
              box = (e, note, r, fmt0) => {
                let vals = people.map((e) => e[r]).filter((e) => e !== null),
                  o = vals.length ? vals.reduce((e, b) => e + b, 0) / vals.length : null,
                  total = vals.reduce((e, b) => e + b, 0),
                  share = ['active', 'hours', 'briefs'].includes(r) && total > 0,
                  fmt = (e) =>
                    (fmt0 || statNumber)(e) +
                    (share ? ' · ' + statNumber(Math.round((e / total) * 1e3) / 10) + '%' : '');
                return (
                  <MetricPanel key={r} title={e} note={note}>
                    <HorizontalChart
                      items={[
                        ...people.map((e) => ({
                          label: e.p.user.name,
                          value: e[r],
                          detail: e.p.user.job || 'סטודיו',
                        })),
                      ]}
                      format={fmt}
                      average={o}
                      averageLabel="ממוצע הסטודיו"
                      averageFormat={fmt0 || statNumber}
                    />
                  </MetricPanel>
                );
              };
            return (
              <div className="personal-chart-grid team-compare-grid">
                {box('בריפים פעילים', 'בריפים פתוחים כרגע ברשימות של בעלי התפקיד', 'active')}
                {box('שעות ביצוע', 'שעות בסטטוס עבודה בתקופה · בשעות', 'hours')}
                {box('בריפים בתקופה', 'בריפים עם עבודה מתועדת', 'briefs')}
                {box('שעות לבריף', 'ממוצע בשעות · יש להשוות תחומי עבודה ומורכבות דומים', 'avg')}
                {box('בריפים ליום פעיל', 'בריפים שטופלו בכל יום עם פעילות', 'perDay')}
              </div>
            );
          })()}
        <p className="stats-note">
          {mode === 'demo' ? 'נתוני המחשה פיקטיביים. ' : ''}זמני מענה הם קלנדריים וכוללים המתנה; הם נפרדים
          משעות הביצוע. — מציין שאין מדידה.
        </p>
      </div>
      <InsightRail>
        <div className="manager-insights">
          {(() => {
            let out = [],
              rows = report.comparison.map((p) => ({
                p: p,
                active: p.user.memberId ? memberBriefs(data, p.user.memberId).length : 0,
                avg: p.metric?.briefs ? p.metric.averageHours : null,
                job: p.user.job || 'סטודיו',
              }));
            responses.late.length &&
              out.push({
                kind: 'attention',
                title: responses.late.length + ' בקשות ממתינות מעל 24 שעות',
                text:
                  'מתוך ' +
                  responses.pending.length +
                  ' בקשות אישיות פתוחות. כדאי לבדוק מי צריך לטפל בהן ולהזכיר.',
              });
            let total = rows.reduce((e, t) => e + t.active, 0),
              i = rows.length ? total / rows.length : 0,
              top = [...rows].sort((e, b) => b.active - e.active)[0];
            if (top && i && top.active > i * 1.4) {
              let peer = rows
                .filter((e) => e.job === top.job && e !== top)
                .sort((e, b) => e.active - b.active)[0];
              out.push({
                kind: 'suggestion',
                title: 'העומס לא מתחלק שווה',
                text:
                  'ל' +
                  top.p.user.name +
                  ' ' +
                  top.active +
                  ' בריפים פעילים, פי ' +
                  Math.round((top.active / i) * 10) / 10 +
                  ' מממוצע הסטודיו (' +
                  statNumber(i) +
                  ').' +
                  (peer
                    ? ' כדאי לבדוק העברה של חלק מהעבודה ל' + peer.p.user.name + ' (' + peer.active + ').'
                    : ''),
                action: true,
              });
            }
            for (let job of [...new Set(rows.map((e) => e.job))]) {
              let r = rows.filter((t) => t.job === job && t.avg !== null);
              if (r.length < 2) continue;
              let [i, b] = [...r].sort((e, y) => y.avg - e.avg);
              i.avg > b.avg * 1.3 &&
                out.push({
                  kind: 'suggestion',
                  title: 'שעות לבריף ב' + job,
                  text: helper_60(
                    i.p.user.name +
                      ' משקיע/ה ' +
                      statHours(i.avg) +
                      ' לבריף, מול ' +
                      statHours(b.avg) +
                      ' אצל ' +
                      b.p.user.name +
                      '. כדאי לבדוק אם הבריפים שלו/ה מורכבים יותר או שיש מה לייעל.',
                    i.p.user.name,
                  ),
                });
            }
            return (
              timed.length &&
                followups / timed.length > 0.5 &&
                out.push({
                  kind: 'suggestion',
                  title: Math.round((followups / timed.length) * 100) + '% מהבריפים עברו לסבבי המשך',
                  text: 'כדאי לבדוק בלשונית "לקוחות וסבבים" אצל אילו לקוחות זה קורה, ואם ההערות חוזרות על עצמן.',
                }),
              out.length ||
                out.push({
                  kind: 'praise',
                  title: 'אין חריגות בסטודיו',
                  text: 'בחיתוך הנבחר אין עומס חריג, המתנות ארוכות או פערים בשעות לבריף.',
                }),
              out.map((e, t) => (
                <article key={t} className={'personal-insight ' + e.kind}>
                  <h3>{e.title}</h3>
                  <p>{e.text}</p>
                  {e.action && (
                    <button className="btn" onClick={() => setTab('comparison')}>
                      להשוואת אנשי הסטודיו
                    </button>
                  )}
                </article>
              ))
            );
          })()}
        </div>
      </InsightRail>
    </StatisticsWorkspace>
  );
}
