// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { helper_3 } from '@/lib/actions-catalog';

export const has = (e, ...words) => words.some((t) => e.includes(t));

export const OVERRIDES = {
  4833: {
    dept: 'סושיאל',
    action: 'תוצרי סושיאל',
    rtm: true,
  },
  4871: {
    dept: 'סושיאל',
    action: 'התאמת תוכן',
  },
  4874: {
    dept: 'סושיאל',
    action: 'תוצרי סושיאל',
    rtm: true,
  },
  4872: {
    dept: 'סושיאל',
    action: 'תוצרי סושיאל',
    rtm: true,
  },
  4853: {
    rtm: true,
  },
  4862: {
    rtm: true,
  },
  4857: {
    dept: 'סטודיו AI',
    action: 'תמונות AI',
    rtm: true,
  },
  4913: {
    dept: 'סטודיו',
    action: 'תיקונים',
    quickFix: true,
  },
  4880: {
    dept: 'סטודיו',
    action: 'תיקונים',
    quickFix: true,
  },
  4911: {
    dept: 'סטודיו',
    action: 'תיקונים',
    quickFix: true,
  },
  4906: {
    dept: 'סטודיו',
    action: 'תיקונים',
    quickFix: true,
  },
  4898: {
    dept: 'סטודיו',
    action: 'תיקונים',
    quickFix: true,
  },
  4325: {
    dept: 'סושיאל',
    action: 'תוצרי סושיאל',
  },
  4841: {
    dept: 'סטודיו',
    action: 'פריסות',
  },
  4329: {
    dept: 'סושיאל',
    action: 'גאנט',
  },
};

export function derive(b) {
  let t = b.title,
    roles = b.roles || [];
  return (roles.includes('דיגיטל · AI') && roles.length === 1) ||
    (roles.includes('מושיין') && roles.length === 1)
    ? {
        dept: 'סטודיו AI',
        action: has(t, 'סרטון')
          ? 'סרטי AI'
          : has(t, 'מונפש', 'פתיח')
            ? 'אנימציה'
            : has(t, 'תזמון')
              ? 'עריכת וידאו'
              : has(t, 'התאמות', 'סביבת')
                ? 'הדמיות AI'
                : 'תמונות AI',
      }
    : b.department === 'studio'
      ? {
          dept: 'סטודיו',
          action:
            roles.includes('טיפול תמונה') || has(t, 'ריטוש', 'צריבות', 'צילום')
              ? 'טיפול תמונה'
              : has(t, 'שילוט', 'קטלוג')
                ? 'סגירות לדפוס'
                : has(t, 'עמוד', 'דיוור', 'דיגיטל')
                  ? 'נכסים לדיגיטל'
                  : (has(t, 'סטוריז'), 'פריסות'),
        }
      : has(t, 'סושיאל', 'סטורי')
        ? {
            dept: 'סושיאל',
            action: 'תוצרי סושיאל',
          }
        : {
            dept: 'קריאייטיב',
            action: has(t, 'קונספט')
              ? 'קונספטים'
              : has(t, 'שפה חזותית', 'כיוון עיצובי')
                ? 'שפה חזותית'
                : has(t, 'מסרים', 'קופי', 'תוכן')
                  ? 'קופי'
                  : has(t, 'דיוור')
                    ? 'עיצוב דיגיטל'
                    : has(t, 'מודע', 'מאסטר')
                      ? 'מאסטרים'
                      : has(t, 'התאמות')
                        ? 'על בסיס קיים'
                        : has(t, 'קמפיין', 'השקת', 'מהלך')
                          ? 'קונספטים'
                          : roles.length === 1 && roles[0] === 'קופירייטרים'
                            ? 'קופי'
                            : 'שפה חזותית',
          };
}

export function rowMeta(b) {
  let t = b.rowDept
    ? {
        dept: b.rowDept,
        action: (b.actions || []).join(' ו') || derive(b).action,
        rtm: b.rtm,
        quickFix: b.quickFix,
      }
    : {
        ...derive(b),
        ...OVERRIDES[b.id],
        ...(b.quickFix
          ? {
              quickFix: true,
            }
          : {}),
      };
  return {
    ...t,
    label: helper_3(t.dept, b.studioKind || (t.quickFix ? 'סקיצות' : 'ביצוע')),
  };
}

export const LINK_GROUPS = [
  [4869, 4841, 4325],
  [4867, 4872],
  [4868, 4878],
  [4323, 4897],
  [4330, 4849],
];

export function helper_6(e, t) {
  let n = LINK_GROUPS.find((t) => t.includes(e.id));
  if (n) return n;
  if (!e.linkGroup || !t) return [];
  let r = t
    .filter((t) => t.linkGroup === e.linkGroup)
    .map((e) => e.id)
    .sort((e, t) => e - t);
  return r.length > 1 ? r : [];
}

export function helper_7(e, t) {
  let n = rowMeta(e),
    r = t.filter((t) => t.id !== e.id && rowMeta(t).dept === n.dept && rowMeta(t).action === n.action).length,
    i = (e.deliverables || '').split('\n').filter((e) => e.trim()).length || 1,
    a = Math.max(1, Math.min(6, Math.round(i / 2) + +(n.dept === 'קריאייטיב')));
  return `${a}-${a + 1} ימי עבודה · דומה ל-${Math.max(2, r)} בריפים`;
}
