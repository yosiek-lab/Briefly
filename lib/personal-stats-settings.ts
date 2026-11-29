// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export const SRC =
  'נתוני התקופה והמסננים שנבחרו. בריף נספר פעם אחת בספירת הבריפים; מדדי זמן כוללים רק מדידות מתועדות.';

[
  {
    id: 'overview',
    label: 'תמונת מצב',
    elements: [
      {
        id: 'kpis',
        label: 'סרגל מבט כללי',
        what: 'ארבעה מדדי סיכום בראש תמונת המצב: זמן טיפול ממוצע, מספר בריפים, בריפים בסבב נוסף וממוצע מענה בצ׳אט.',
        source: SRC,
        preview: 'kpis',
      },
      {
        id: 'daily',
        label: 'מה קרה בכל יום?',
        what: 'בכל יום: כמה בריפים נכנסו לעבודה, נסגרו, חצו את מועד ההגשה או הוקפאו.',
        source: SRC,
        preview: 'chart',
      },
      {
        id: 'rounds',
        label: 'כמה סבבים עברו הבריפים?',
        what: 'כמה מהבריפים הסתיימו בסבב הראשון וכמה עברו סבבי המשך.',
        source: SRC,
        preview: 'bars',
      },
      {
        id: 'time',
        label: 'זמן העבודה וממוצעי התגובה',
        what: 'שעות העבודה האישיות לאורך התקופה, או ממוצעי התגובה כשאין תיעוד שעות.',
        source: SRC,
        preview: 'chart',
      },
    ],
  },
  {
    id: 'process',
    label: 'תהליך ועיכובים',
    elements: [
      {
        id: 'flow',
        label: 'תרשים התהליך והעיכובים',
        what: 'השלבים שעבר כל בריף, כמה זמן נמשך כל שלב, והיכן נוצרו עיכובים.',
        source: SRC,
        preview: 'flow',
      },
    ],
  },
  {
    id: 'response',
    label: 'זמני תגובה',
    elements: [
      {
        id: 'responseKpis',
        label: 'ממוצעי זמני הטיפול',
        what: 'ממוצע הזמן מקבלת בריף ועד הטיפול בו, לכל סוג טיפול של התפקיד.',
        source: SRC,
        preview: 'kpis',
      },
      {
        id: 'responseAvg',
        label: 'ממוצע זמני התגובה',
        what: 'השוואה בין סוגי התגובה: אישור, סגירה ומענה בצ׳אט.',
        source: SRC,
        preview: 'bars',
      },
      {
        id: 'slowest',
        label: 'הבריפים עם זמני הטיפול הארוכים',
        what: 'חמשת הבריפים שהטיפול בהם נמשך הכי הרבה זמן.',
        source: SRC,
        preview: 'list',
      },
      {
        id: 'slowChat',
        label: 'הבריפים עם זמני המענה הארוכים בצ׳אט',
        what: 'חמשת הבריפים שבהם המענה להודעות אישיות נמשך הכי הרבה זמן.',
        source: SRC,
        preview: 'list',
      },
    ],
  },
  {
    id: 'clients',
    label: 'לקוחות וסבבים',
    elements: [
      {
        id: 'roundsDist',
        label: 'התפלגות הסבבים',
        what: 'כל בריף מופיע פעם אחת לפי מספר הסבבים שעבר.',
        source: SRC,
        preview: 'bars',
      },
      {
        id: 'followups',
        label: 'סבבי המשך לפי לקוח',
        what: 'אצל אילו לקוחות הבריפים עוברים יותר סבבי המשך.',
        source: SRC,
        preview: 'bars',
      },
      {
        id: 'longest',
        label: '10 הבריפים שנמצאים בתהליך הכי הרבה זמן',
        what: 'הבריפים הפתוחים הוותיקים ביותר, מהכניסה לעבודה ועד היום.',
        source: SRC,
        preview: 'list',
      },
      {
        id: 'byClient',
        label: 'התפלגות הבריפים לפי לקוח',
        what: 'איפה הושקע הזמן, או כמה בריפים היו לכל לקוח.',
        source: SRC,
        preview: 'bars',
      },
      {
        id: 'types',
        label: 'סוגי הבריפים שלי',
        what: 'חלוקת הבריפים לפי סוג: קריאייטיב, סטודיו ומשולב.',
        source: SRC,
        preview: 'bars',
      },
    ],
  },
  {
    id: 'comparison',
    label: 'השוואות',
    elements: [
      {
        id: 'benchmark',
        label: 'הממוצע שלי מול התפקיד והתקופה הקודמת',
        what: 'הממוצע האישי מול ממוצע אנונימי של בעלי אותו תפקיד ומול התקופה המקבילה הקודמת.',
        source: SRC,
        preview: 'bars',
      },
    ],
  },
  {
    id: 'insights',
    label: 'תובנות',
    elements: [
      {
        id: 'insights',
        label: 'פאנל התובנות',
        what: 'הערות קצרות לצד הנתונים: נקודות לבדיקה, מגמות ומחמאות.',
        source: 'נגזר מהנתונים המוצגים בלשונית הפתוחה.',
        preview: 'insights',
      },
    ],
  },
].flatMap((e) => e.elements);

export function personalStatsSetting(org, role) {
  let n = org?.personalStats?.[role];
  return {
    off: !!n?.off,
    hidden: [...(n?.hidden || [])],
  };
}

export function tabHidden(hidden, tab) {
  return hidden.includes('tab:' + tab);
}
