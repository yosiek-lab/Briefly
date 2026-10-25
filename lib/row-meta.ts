// Presentation model for the brief rows (Figma, Oct 2026): "client • title • department · action",
// RTM / quick-fix marks and linked briefs that share one brief number.
// Demo only: derived from the existing seed (title, roles, department) so the stored state stays untouched.
import type {Brief} from './briefly';

export type RowDept = 'קריאייטיב' | 'סושיאל' | 'סטודיו' | 'סטודיו AI';
export interface RowMeta {dept: RowDept; action: string; rtm?: boolean; quickFix?: boolean}

const has = (s: string, ...words: string[]) => words.some(w => s.includes(w));

/** Explicit demo picks, so every new element shows up on the first screens. */
const OVERRIDES: Record<number, Partial<RowMeta>> = {
  4833: {dept: 'סושיאל', action: 'תוצרי סושיאל', rtm: true},
  4871: {dept: 'סושיאל', action: 'התאמת תוכן'},
  4874: {dept: 'סושיאל', action: 'תוצרי סושיאל', rtm: true},
  4872: {dept: 'סושיאל', action: 'תוצרי סושיאל', rtm: true},
  4853: {rtm: true},
  4862: {rtm: true},
  4857: {dept: 'סטודיו AI', action: 'תמונות AI', rtm: true},
  4913: {dept: 'סטודיו', action: 'תיקונים', quickFix: true},
  4880: {dept: 'סטודיו', action: 'תיקונים', quickFix: true},
  4911: {dept: 'סטודיו', action: 'תיקונים', quickFix: true},
  // Demo: quick-fix requests waiting for traffic approval and assignment (the "קופה קטנה" folder).
  4906: {dept: 'סטודיו', action: 'תיקונים', quickFix: true},
  4898: {dept: 'סטודיו', action: 'תיקונים', quickFix: true},
  4325: {dept: 'סושיאל', action: 'תוצרי סושיאל'},
  4841: {dept: 'סטודיו', action: 'פריסות'},
  4329: {dept: 'סושיאל', action: 'גאנט'},
};

function derive(b: Brief): RowMeta {
  const t = b.title, roles = b.roles || [];
  if (roles.includes('דיגיטל · AI') && roles.length === 1 || roles.includes('מושיין') && roles.length === 1) {
    const action = has(t, 'סרטון') ? 'סרטי AI' : has(t, 'מונפש', 'פתיח') ? 'אנימציה' : has(t, 'תזמון') ? 'עריכת וידאו'
      : has(t, 'התאמות', 'סביבת') ? 'הדמיות AI' : 'תמונות AI';
    return {dept: 'סטודיו AI', action};
  }
  if (b.department === 'studio') {
    const action = roles.includes('טיפול תמונה') || has(t, 'ריטוש', 'צריבות', 'צילום') ? 'טיפול תמונה'
      : has(t, 'שילוט', 'קטלוג') ? 'סגירות לדפוס' : has(t, 'עמוד', 'דיוור', 'דיגיטל') ? 'נכסים לדיגיטל'
      : has(t, 'סטוריז') ? 'פריסות' : 'פריסות';
    return {dept: 'סטודיו', action};
  }
  if (has(t, 'סושיאל', 'סטורי')) return {dept: 'סושיאל', action: 'תוצרי סושיאל'};
  const action = has(t, 'קונספט') ? 'קונספטים' : has(t, 'שפה חזותית', 'כיוון עיצובי') ? 'שפה חזותית'
    : has(t, 'מסרים', 'קופי', 'תוכן') ? 'קופי' : has(t, 'דיוור') ? 'עיצוב דיגיטל' : has(t, 'מודע', 'מאסטר') ? 'מאסטרים'
    : has(t, 'התאמות') ? 'על בסיס קיים' : has(t, 'קמפיין', 'השקת', 'מהלך') ? 'קונספטים'
    : roles.length === 1 && roles[0] === 'קופירייטרים' ? 'קופי' : 'שפה חזותית';
  return {dept: 'קריאייטיב', action};
}

export function rowMeta(b: Brief): RowMeta {
  // Briefs opened in the new wizard carry their own department and actions.
  if (b.rowDept) return {dept: b.rowDept, action: (b.actions || []).join(' ו') || derive(b).action, rtm: b.rtm, quickFix: b.quickFix};
  return {...derive(b), ...OVERRIDES[b.id], ...(b.quickFix ? {quickFix: true} : {})};
}

/** Briefs opened under one brief number (Figma "Link"): each group shares the first brief's number. */
const LINK_GROUPS: number[][] = [
  [4869, 4841, 4325],   // נובה מרקט · סוף השבוע: creative, studio fixes, concept
  [4867, 4872],         // דיסקונט · סוף השבוע + story version (social)
  [4868, 4878],         // פלאפון · המועדון + newsletter version
  [4323, 4897],         // בזק · סיבים לבית + neighborhood ads
  [4330, 4849],         // נובה מרקט · קולקציית החורף + retouch
];

export function linkedIds(b: Brief): number[] {
  return LINK_GROUPS.find(g => g.includes(b.id)) || [];
}
