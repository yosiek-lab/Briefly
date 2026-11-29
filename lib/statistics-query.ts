// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { dayKey } from '@/lib/analytics';

export function interpretStatsQuery(input, t, now = new Date()) {
  let r = input
      .trim()
      .replace(/[?״"׳']/g, '')
      .replace(/\s+/g, ' '),
    fail = (message) => ({
      ok: false,
      message: message,
    });
  if (!r) return fail('כתבו מה תרצו לבדוק.');
  if (/למה|מדוע|סיב(?:ה|ות)|רווח|עלו(?:ת|יות)|שכר|משכורת|יעיל|איכות|הכי טוב|הכי גרוע|מחק|סיסמ/.test(r))
    return fail(
      'הדמו יכול לפלח כמויות, שעות, סבבים, איחורים והשלמות. סיבות, איכות ועלויות דורשות מידע נוסף שאינו מתועד.',
    );
  if (!/בריפ|שעות|זמן עבודה|סבב|השלמות|איחור/.test(r))
    return fail(
      'הבקשה עדיין אינה נתמכת בדמו. נסו למשל: ״פילוח הבריפים שיניב אשואל עבד עליהם בחודש האחרון לפי לקוחות״.',
    );
  if (/סיימ|נסגר|נמסר|הוקפ|ממתינ|אושר|המתנ|תגובה|אישור|הכי|ממוצע|חציון/.test(r))
    return fail(
      'הניסוח הזה עדיין אינו נתמך בתיבה. מדדי סיום, ממוצעים וזמני תגובה זמינים בלשוניות הניתוח שמתחתיה.',
    );
  if (/\d{1,4}[./-]\d{1,2}|ינואר|פברואר|מרץ|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר/.test(r))
    return fail(
      'לתאריכים מפורשים השתמשו בפילטרי התאריך בעמוד. בתיבה אפשר לבקש היום, השבוע, החודש, החודש הקודם או מספר ימים אחרונים.',
    );
  let normalize = (text) => text.replace(/[?״"׳']/g, ''),
    matchedMembers = t.members.filter(
      (m) =>
        r.includes(normalize(m.name)) ||
        r
          .split(' ')
          .some((t) =>
            [m.name.split(' ')[0], 'ש' + m.name.split(' ')[0], 'ל' + m.name.split(' ')[0]].includes(t),
          ),
    );
  if (matchedMembers.length > 1)
    return fail(
      'זוהו כמה בעלי תפקיד. בדמו אפשר לבקש אדם אחד בכל שאלה, או להשוות באותו מקצוע במסך ״אנשים ותפוקה״.',
    );
  let member = matchedMembers[0],
    clients = [...new Set(t.briefs.map((b) => b.client).filter(Boolean))].filter((e) =>
      r.includes(normalize(e)),
    );
  if (clients.length > 1)
    return fail(
      'להשוואת כמה לקוחות השתמשו בכרטיס ההשוואה במסך ״לקוחות וסבבים״. בתיבה אפשר לבחור לקוח אחד או את כלל הלקוחות.',
    );
  if (
    /בריפים? (?:ש[א-ת]+|של [א-ת]+)|(?:שעות|העבודה) של [א-ת]+|לקוח [א-ת]+/.test(r) &&
    !/בריפים? ש(?:הוחזרו|נסגרו|איחרו|נמסרו|טופלו|בוצעו)|של (?:כל|הצוות|הלקוחות|הבריפים)/.test(r) &&
    !member &&
    !clients.length
  )
    return fail('לא זוהה שם של בעל תפקיד או לקוח מתוך הדמו. כתבו את השם המלא כפי שמופיע במערכת.');
  let l = dayKey(now),
    fromDate = new Date(now);
  fromDate.setDate(fromDate.getDate() - 29);
  let d = dayKey(fromDate),
    until = l,
    period = '30 הימים האחרונים';
  if (/היום/.test(r)) ((d = l), (period = 'היום'));
  else if (/אתמול/.test(r))
    (fromDate.setTime(now.getTime()),
      fromDate.setDate(fromDate.getDate() - 1),
      (d = until = dayKey(fromDate)),
      (period = 'אתמול'));
  else if (/החודש הקודם|חודש שעבר/.test(r))
    ((until = dayKey(new Date(now.getFullYear(), now.getMonth(), 0))),
      (d = until.slice(0, 7) + '-01'),
      (period = 'החודש הקודם'));
  else if (/החודש/.test(r) && !/האחרון/.test(r)) ((d = l.slice(0, 7) + '-01'), (period = 'החודש'));
  else if (/השבוע/.test(r)) {
    let e = new Date(now);
    (e.setDate(e.getDate() - e.getDay()), (d = dayKey(e)), (period = 'השבוע'));
  } else if (/שבוע האחרון/.test(r)) {
    let e = new Date(now);
    (e.setDate(e.getDate() - 6), (d = dayKey(e)), (period = '7 הימים האחרונים'));
  } else /כל התקופה|כל התיעוד/.test(r) && ((d = ''), (period = 'כל התיעוד'));
  let days = r.match(/(\d+) (?:הימים|ימים) (?:האחרונים|אחרונים)/);
  if (days) {
    let e = Number(days[1]);
    if (e < 1 || e > 365) return fail('בחרו תקופה בין יום אחד לשנה.');
    let t = new Date(now);
    (t.setDate(t.getDate() - e + 1), (d = dayKey(t)), (period = e + ' הימים האחרונים'));
  }
  if (/השנה|שנה האחרונה/.test(r))
    return fail('לניתוח שנתי בחרו טווח תאריכים בפילטרים. התיבה תומכת כעת בימים, שבוע וחודש.');
  let group = /לפי לקוח/.test(r)
    ? 'client'
    : /לפי (?:איש|אנשי|עובד|בעל|בעלי)|כל (?:איש צוות|בעל תפקיד|עובד)/.test(r)
      ? 'person'
      : /לפי יום|יומי/.test(r)
        ? 'day'
        : /לפי חודש|חודשי/.test(r)
          ? 'month'
          : 'brief';
  if (/לפי/.test(r) && group === 'brief' && !/לפי בריף|לפי בריפים/.test(r))
    return fail('החלוקה הנתמכת היא לפי לקוח, בעל תפקיד, יום, חודש או בריף.');
  let metric = /השלמות|הוחזר/.test(r)
    ? 'returns'
    : /איחור|איחרו|דדליין|דד ליין|מועד הגשה|מועד ההגשה/.test(r)
      ? 'late'
      : /סבב/.test(r)
        ? 'rounds'
        : /שעות|זמן עבודה/.test(r)
          ? 'hours'
          : 'briefs';
  if ((group === 'day' || group === 'month') && metric !== 'hours' && metric !== 'briefs')
    return fail('הפילוח היומי והחודשי בתיבה תומך כרגע בשעות עבודה או בכמות בריפים עם עבודה מתועדת.');
  if (group === 'person' && ['returns', 'late'].includes(metric))
    return fail('החזרות ואיחורים נמדדים ברמת הבריף. זמני טיפול של בעלי תפקיד זמינים במסך ״זמני תגובה״.');
  let profession =
      !member && /ארטים|אנשי ארט/.test(r)
        ? 'ארט'
        : !member && /אנשי קופירייטרים/.test(r)
          ? 'קופירייטרים'
          : void 0,
    workedOnly =
      !!member ||
      !!profession ||
      /עבד|טיפל/.test(r) ||
      metric === 'hours' ||
      group === 'person' ||
      group === 'day' ||
      group === 'month';
  return {
    ok: true,
    filters: {
      from: d,
      to: until,
      client: clients[0] || 'all',
      department: 'all',
      team: 'all',
      member: member?.id || 'all',
      traffic: 'all',
      account: 'all',
      workedOnly: workedOnly,
      profession: profession,
    },
    group: group,
    metric: metric,
    description: [
      member?.name || profession || 'כל הצוות',
      clients[0] || 'כל הלקוחות',
      period,
      workedOnly ? 'רק בריפים עם עבודה מתועדת בתקופה' : 'בריפים בטיפול או בפעילות בתקופה',
    ],
  };
}
