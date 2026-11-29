// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { summarizeProcess } from '@/lib/personal-process';
import { processEventMetrics } from '@/lib/process-events';
import { InsightRail, HorizontalChart } from '@/components/statistics-shared';
import StatisticBars from '@/components/statistic-bars';

export const format = (e) =>
  e === null
    ? '—'
    : e < 1
      ? `${Math.round(e * 60)} דק׳`
      : `${e.toLocaleString('he-IL', {
          maximumFractionDigits: 1,
        })} שע׳`;

export const casesLabel = (e) => (e === 1 ? 'מקרה אחד' : e + ' מקרים');

export function WorkflowProcess({
  rows: rows,
  perspective: perspective,
  selectedClient = 'all',
  onClient,
  previousRows: previousRows,
  audience = 'personal',
}) {
  let o = selectedClient === 'all' ? rows : rows.filter((e) => e.client === selectedClient),
    totals = summarizeProcess(o),
    eventMetrics = processEventMetrics(o),
    clients = [...new Set(rows.map((e) => e.client))]
      .map((name) => ({
        name: name,
        ...summarizeProcess(rows.filter((e) => e.client === name)),
      }))
      .sort(
        (e, b) =>
          b.returned + b.frozen + b.late + b.followups - (e.returned + e.frozen + e.late + e.followups) ||
          b.briefs - e.briefs,
      ),
    steps =
      perspective === 'account'
        ? [
            {
              label: 'השלמות לאחר החזרה',
              value: totals.returnResubmittedMean,
              note: 'מהחזרה עד שליחה מחדש לטראפיק',
            },
            {
              label: 'המשך טיפול אחרי מסירה',
              value: totals.accountHandlingMean,
              note: 'עד סגירה או פתיחת סבב נוסף · עשוי לכלול המתנה ללקוח',
            },
            {
              label: 'מענה אישי בצ׳אט',
              value: totals.chatMean,
              note: 'מפנייה שמצריכה מענה עד סימון המענה',
            },
          ]
        : [
            {
              label: 'החלטה על בריף שהתקבל',
              value: totals.trafficDecisionMean,
              note: 'משליחה לטראפיק עד אישור או החזרה',
            },
            {
              label: 'אישור וכניסה לעבודה',
              value: totals.trafficApprovedMean,
              note: 'מקבלת הבריף עד אישור ושיבוץ',
            },
            {
              label: 'מסיום הצוות עד מסירה',
              value: totals.wrapupMean,
              note: 'כולל סיכום והעברה לתקציבאות',
            },
            {
              label: 'מהסיכום האחרון עד מסירה',
              value: totals.afterSummaryMean,
              note: 'רק אם זמני שמירת הסיכומים תועדו',
            },
            ...(perspective === 'office'
              ? [
                  {
                    label: 'השלמות לאחר החזרה',
                    value: totals.returnResubmittedMean,
                    note: 'מהחזרה עד שליחה מחדש לטראפיק',
                  },
                  {
                    label: 'טיפול אצל התקציבאות אחרי מסירה',
                    value: totals.accountHandlingMean,
                    note: 'עד סגירה או סבב נוסף · עשוי לכלול המתנה ללקוח',
                  },
                ]
              : []),
            {
              label: 'מענה אישי בצ׳אט',
              value: totals.chatMean,
              note: 'מפנייה שמצריכה מענה עד סימון המענה',
            },
          ],
    measured = steps.filter((e) => e.value !== null).sort((e, b) => b.value - e.value),
    lateRate = totals.completed ? totals.late / totals.completed : null,
    mostReturns = [...clients]
      .filter((e) => e.briefs >= 5)
      .sort((e, b) => b.returned / b.briefs - e.returned / e.briefs)[0],
    insights = [];
  (measured.length &&
    insights.push({
      kind: 'suggestion',
      title: 'נקודת מעבר לבדיקה: ' + measured[0].label,
      text:
        'ממוצע של ' +
        format(measured[0].value) +
        '. כדאי לבדוק מדגם בריפים ולזהות אם הזמן נובע מהמתנה לאישור, לתלות בצוות אחר או למידע חסר. המדדים אינם שלבים מצטברים.',
    }),
    lateRate !== null &&
      totals.completed >= 5 &&
      insights.push({
        kind: lateRate <= 0.1 ? 'praise' : 'attention',
        title: Math.round((1 - lateRate) * 100) + '% מהסבבים נמסרו בזמן',
        text:
          lateRate <= 0.1
            ? 'עמידה טובה במועדי המסירה בתקופה שנבחרה. כדאי לשמר את אופן התיאום שעבד כאן.'
            : totals.late +
              ' מתוך ' +
              totals.completed +
              ' סבבים נמסרו אחרי המועד. מומלץ לבדוק מתי נוצר העיכוב לפני שמייחסים אותו לאדם או לצוות.',
      }),
    mostReturns?.returned &&
      insights.push({
        kind: 'suggestion',
        title: 'השלמות אצל ' + mostReturns.name,
        text:
          mostReturns.returned +
          ' החזרות להשלמות ב-' +
          mostReturns.briefs +
          ' בריפים. כדאי לזהות אילו פרטים חסרו ולחזק אותם בטופס פתיחת הבריף.',
      }),
    totals.overdueOpen &&
      insights.push({
        kind: 'attention',
        title: totals.overdueOpen + ' בריפים פתוחים אחרי המועד',
        text: 'כדאי לעבור עליהם, לברר מה חוסם התקדמות ולקבוע אחריות ומועד להמשך.',
      }),
    totals.returnResubmittedMean !== null &&
      totals.returnResubmittedMean <= 0.25 &&
      o.flatMap((e) => e.returnResubmitted).length >= 5 &&
      insights.push({
        kind: 'praise',
        title: 'השלמות חוזרות במהירות לטיפול',
        text:
          'ממוצע של ' +
          format(totals.returnResubmittedMean) +
          ' מהחזרת הבריף עד שליחה מחדש. זו נקודת חוזק בתהליך בתקופה שנבחרה.',
      }));
  let prior = previousRows
    ? summarizeProcess(
        selectedClient === 'all' ? previousRows : previousRows.filter((e) => e.client === selectedClient),
      )
    : void 0;
  if (prior && prior.completed >= 5 && totals.completed >= 5) {
    let delta = prior.late / prior.completed - totals.late / totals.completed;
    Math.abs(delta) >= 0.01 &&
      insights.push({
        kind: delta > 0 ? 'praise' : 'attention',
        title: delta > 0 ? 'שיפור בעמידה בזמנים' : 'עלייה בשיעור האיחורים',
        text:
          'שיעור המסירות באיחור ' +
          (delta > 0 ? 'ירד' : 'עלה') +
          ' ב-' +
          Math.round(Math.abs(delta) * 100) +
          ' נקודות אחוז לעומת התקופה הקודמת באותו אורך ובאותם חיתוכים.',
      });
  }
  return (
    <section className="workflow-process" dir="rtl">
      <header>
        <h2>
          {perspective === 'office'
            ? 'נקודות מעבר ועיכובים בתהליך'
            : audience === 'team'
              ? 'תהליך הטיפול במחלקה'
              : 'מסלול הבריפים שבאחריותי'}
        </h2>
        <p>
          {perspective === 'office'
            ? 'תמונת מצב משרדית לפי החיתוכים שנבחרו'
            : audience === 'team'
              ? 'מדדי התהליך בבריפים שבאחריות עובדות המחלקה, לפי התקופה שנבחרה'
              : 'מדדי תהליך בבריפים שבאחריותך, לפי התקופה שנבחרה'}
          {selectedClient === 'all' ? '' : ' · ' + selectedClient}
        </p>
      </header>
      <div className="workflow-types">
        <div>
          <strong>{totals.creative}</strong>
          <span>קריאייטיב</span>
        </div>
        <div>
          <strong>{totals.studio}</strong>
          <span>סטודיו</span>
        </div>
        <div>
          <strong>{totals.returned}</strong>
          <span>החזרות להשלמות</span>
        </div>
        <div>
          <strong>{totals.frozen}</strong>
          <span>הקפאות</span>
        </div>
        <div>
          <strong>{totals.late}</strong>
          <span>סבבים שנמסרו באיחור</span>
        </div>
        <div>
          <strong>{totals.overdueOpen}</strong>
          <span>בריפים פתוחים אחרי המועד</span>
        </div>
        <div>
          <strong>{totals.followups}</strong>
          <span>סבבי המשך שנפתחו</span>
        </div>
      </div>
      {totals.pendingReturns + totals.pendingTraffic + totals.pendingWrapup + totals.pendingAccount > 0 && (
        <div className="workflow-queue">
          <strong>ממתינים בנקודת החיתוך:</strong>
          <span>
            {totals.pendingReturns}
            {' להשלמות'}
          </span>
          <span>
            {totals.pendingTraffic}
            {' להחלטת טראפיק'}
          </span>
          <span>
            {totals.pendingWrapup}
            {' לסיכום ומסירה'}
          </span>
          <span>
            {totals.pendingAccount}
            {' להמשך טיפול אצל התקציבאית'}
          </span>
        </div>
      )}
      <InsightRail>
        <div className="workflow-insights">
          {insights.map((item) => (
            <article key={item.title} className={'personal-insight ' + item.kind}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </InsightRail>
      <div className="workflow-columns workflow-three">
        <section className="workflow-chart">
          <h3>אירועים בתהליך</h3>
          <p className="workflow-chart-sub">
            {'מתוך '}
            {o.length.toLocaleString('he-IL')}
            {' בריפים'}
          </p>
          <StatisticBars items={eventMetrics} maxValue={100} />
          <p className="workflow-caveat">
            {'הבסיס הוא '}
            {o.length}
            {
              ' בריפים ייחודיים. כל פס מלא מייצג 100% מהם; בריף נספר פעם אחת בכל מדד, אך עשוי להופיע בכמה מדדים. מספר מקרי הטיפול להלן סופר פעולות חוזרות באותם בריפים ולכן יכול להיות גדול ממספר הבריפים.'
            }
          </p>
        </section>
        <div className="workflow-clients">
          <h3>סבבי המשך לפי לקוח</h3>
          <HorizontalChart
            of="sum"
            unit="סבבים"
            items={clients.map((e) => ({
              label: e.name,
              value: e.followups,
              detail: e.briefs + ' בריפים · ' + e.returned + ' החזרות · ' + e.late + ' איחורים',
            }))}
          />
        </div>
        <div className="workflow-timings">
          <h3>ממוצע הזמן בין השלבים</h3>
          <StatisticBars
            items={steps.map((step) => ({
              label: step.label,
              value: step.value,
              detail:
                step.note +
                ' · ' +
                casesLabel(
                  {
                    'החלטה על בריף שהתקבל': o.flatMap((e) => e.trafficDecisions).length,
                    'אישור וכניסה לעבודה': o.flatMap((e) => e.trafficApproved).length,
                    'מסיום הצוות עד מסירה': o.flatMap((e) => e.wrapup).length,
                    'מהסיכום האחרון עד מסירה': o.flatMap((e) => e.afterSummary).length,
                    'השלמות לאחר החזרה': o.flatMap((e) => e.returnResubmitted).length,
                    'המשך טיפול אחרי מסירה': o.flatMap((e) => e.accountHandling).length,
                    'טיפול אצל התקציבאות אחרי מסירה': o.flatMap((e) => e.accountHandling).length,
                    'מענה אישי בצ׳אט': o.flatMap((e) => e.chatReplies).length,
                  }[step.label] || 0,
                ),
            }))}
            format={format}
          />
          <p>הזמנים הם ממוצע קלנדרי של פעולות שתועדו והושלמו בתקופה. ״—״ מציין שאין מדידה זמינה.</p>
        </div>
      </div>
      <p className="workflow-caveat">
        שיוך הבריף נעשה לפי האחראי הנוכחי. איחור, הקפאה או סבב נוסף אינם מוכיחים מי גרם להם. סוג הבריף מחושב
        לפי הגדרתו במערכת.
      </p>
    </section>
  );
}
