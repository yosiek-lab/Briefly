// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { lifecycle } from '@/lib/statistics-metrics';
import {
  MetricPanel,
  RoundsChart,
  HorizontalChart,
  statNumber,
  statHours,
} from '@/components/statistics-shared';
import { analyzeResponses } from '@/lib/analytics';

export function LifecyclePanels({ result: result }) {
  let lives = result.rows
    .map((t) => ({
      r: t,
      ...lifecycle(t, result.end),
    }))
    .filter((v) => !v.partial && v.hours !== null)
    .sort((e, b) => b.hours - e.hours)
    .slice(0, 10);
  return (
    <div className="personal-chart-grid">
      <MetricPanel
        className="lifecycle-round-panel"
        title="התפלגות מספר הסבבים"
        note="כל בריף מופיע פעם אחת, לפי הסבב שאליו הגיע עד סוף התקופה"
      >
        <RoundsChart rounds={result.rows.map((e) => e.state.round)} large />
      </MetricPanel>
      <MetricPanel
        title="10 הבריפים עם משך התהליך הארוך ביותר"
        note="ימים מיצירת הבריף עד סגירה, או עד סוף התקופה אם הוא פתוח. כולל המתנות וכל הסבבים."
      >
        <HorizontalChart
          compact
          items={lives.map(({ r: e, hours: t, open: open }) => ({
            label: e.brief.client + ' · ' + e.brief.title,
            value: t / 24,
            detail: 'סבב ' + e.state.round + ' · ' + (open ? 'עדיין פתוח' : 'נסגר'),
          }))}
          format={(v) => statNumber(v) + ' ימים'}
        />
        <p className="stats-note">הדירוג כולל רק בריפים עם מועד יצירה ידוע. משך התהליך אינו שעות העבודה.</p>
      </MetricPanel>
    </div>
  );
}

export function ResponseOutliers({ result: result, person = 'all' }) {
  let responses = analyzeResponses(result, 'all', person).completed;
  return (
    <div className="personal-chart-grid">
      {[
        {
          kind: 'traffic',
          title: '5 הבריפים עם זמן האישור הארוך ביותר',
          note: 'מקבלת הבריף בטראפיק ועד אישורו. החזרות להשלמות אינן נחשבות לאישור.',
        },
        {
          kind: 'wrapup',
          title: '5 הבריפים עם זמן הסגירה הארוך ביותר',
          note: 'מרגע שכל בעלי התפקיד סיימו עד לסיכום ולמסירה בטראפיק.',
        },
        ...(person === 'all'
          ? []
          : [
              {
                kind: 'account',
                title: '5 הבריפים עם זמן הטיפול הארוך ביותר',
                note: 'ממסירת הטראפיק ועד סגירה או סבב נוסף אצל התקציבאות.',
              },
              {
                kind: 'approval',
                title: '5 הבריפים עם זמן אישור התוצרים הארוך ביותר',
                note: 'מקבלת התוצרים ועד החלטת האישור או החזרה לתיקונים.',
              },
              {
                kind: 'message',
                title: '5 הבריפים עם זמן המענה הארוך ביותר בצ׳אט',
                note: 'הודעות אישיות שדרשו מענה.',
              },
            ]),
      ]
        .filter((g) => person === 'all' || responses.some((t) => t.kind === g.kind))
        .map((g) => {
          let items = responses.filter(
              (t) => t.kind === g.kind && (g.kind !== 'traffic' || t.decision === 'approved'),
            ),
            r = [...new Set(items.map((e) => e.briefId))]
              .map((e) => items.filter((t) => t.briefId === e).sort((e, b) => b.hours - e.hours)[0])
              .sort((e, b) => b.hours - e.hours)
              .slice(0, 5);
          return (
            <MetricPanel key={g.kind} title={g.title} note={g.note + ' המקרה הארוך ביותר בכל בריף.'}>
              <HorizontalChart
                compact
                items={r.map((e) => ({
                  label: e.brief.client + ' · ' + e.brief.title,
                  value: e.hours,
                  detail: e.name,
                }))}
                format={statHours}
              />
            </MetricPanel>
          );
        })}
    </div>
  );
}
