// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export const helper_13 = (e, t, n, r = false) => ({
  id: e,
  name: t,
  role: n,
  manager: r,
});

export const managementValue = [
  {
    id: 'management',
    name: 'הנהלה',
    groups: [
      [helper_13('office-ceo', 'גדעון אלמוג', 'מנכ"ל', true)],
      [
        helper_13('office-deputy-1', 'רונית שחם', 'משנה למנכ"ל', true),
        helper_13('office-deputy-2', 'אסף קורן', 'משנה למנכ"ל', true),
      ],
      [
        helper_13('office-vp-creative', 'יואב מנור', 'סמנכ"ל קריאייטיב', true),
        helper_13('office-manager', 'אורית בן חיים', 'מנהלת משרד', true),
      ],
      [
        helper_13('office-assistant-1', 'שירן אזולאי', 'עוזרת הנהלה'),
        helper_13('office-assistant-2', 'הדס נחמיאס', 'עוזרת הנהלה'),
      ],
    ],
  },
  {
    id: 'creative',
    name: 'קריאייטיב',
    groups: [
      [
        helper_13('creative-director-1', 'אורי לביא', 'מנהל קריאייטיב', true),
        helper_13('creative-director-2', 'תמר רונן', 'מנהלת קריאייטיב', true),
        helper_13('creative-director-3', 'עידו ברק', 'מנהל קריאייטיב', true),
        helper_13('creative-director-4', 'נועה שחר', 'מנהלת קריאייטיב', true),
      ],
      [
        helper_13('yaniv', 'יניב אשואל', 'ארט'),
        helper_13('dana', 'דנה אבידר', 'ארט'),
        helper_13('roni', 'רוני משולם', 'ארט'),
        helper_13('art-demo-4', 'איתי שפירא', 'ארט'),
        helper_13('art-demo-5', 'ליה רז', 'ארט'),
      ],
      [
        helper_13('daniel', 'דניאל גולן', 'קופי'),
        helper_13('shani', 'שני לביא', 'קופי'),
        helper_13('copy-demo-3', 'עומר בן דוד', 'קופי'),
        helper_13('copy-demo-4', 'מאיה הדר', 'קופי'),
        helper_13('copy-demo-5', 'אלון שחר', 'קופי'),
      ],
    ],
  },
  {
    id: 'social',
    name: 'סושיאל',
    groups: [
      [
        helper_13('social-manager', 'דניאל מורג', 'מנהל סושיאל', true),
        helper_13('social-1', 'הילה מזרחי', 'יוצרת תוכן'),
        helper_13('social-2', 'אביב כהן', 'יוצר תוכן'),
        helper_13('social-3', 'נוי פרידמן', 'יוצרת תוכן'),
        helper_13('social-4', 'עמית סלע', 'יוצר תוכן'),
        helper_13('social-5', 'ליאור דהן', 'יוצרת תוכן'),
      ],
    ],
  },
  {
    id: 'traffic',
    name: 'טראפיק',
    groups: [
      [
        helper_13('trafficManager', 'מיכל רז', 'מנהלת טראפיק', true),
        helper_13('traffic', 'מאיה רוזן', 'טראפיק'),
        helper_13('traffic2', 'דנה לוין', 'טראפיק'),
      ],
    ],
  },
  {
    id: 'accounts',
    name: 'תקציבאות',
    groups: [
      [
        helper_13('manager', 'יעל כהן', 'מנהלת לקוחות', true),
        helper_13('account', 'רעות ברק', 'תקציבאית'),
        helper_13('account2', 'נועה לוי', 'תקציבאית'),
      ],
      [
        helper_13('manager2', 'קרן שגיא', 'מנהלת לקוחות', true),
        helper_13('account3', 'גיא נחום', 'תקציבאי'),
        helper_13('account4', 'ענבל רוזנטל', 'תקציבאית'),
      ],
    ],
  },
  {
    id: 'studio-ai',
    name: 'סטודיו AI',
    groups: [
      [helper_13('studio-ai-manager', 'אלה פיינמן', 'מנהלת סטודיו AI', true)],
      [
        helper_13('digital-ai-demo', 'אייל שחר', 'יוצר AI'),
        helper_13('digital-ai-second', 'רועי ארבל', 'יוצר AI'),
      ],
      [helper_13('motion-demo', 'עומר דגן', 'וידאו'), helper_13('motion-second', 'שירה פלג', 'וידאו')],
    ],
  },
  {
    id: 'studio',
    name: 'סטודיו',
    groups: [
      [helper_13('studio-manager-demo', 'מיכל שפירא', 'מנהלת הסטודיו', true)],
      [
        helper_13('itay', 'איתי רוזן', 'ביצועיסט'),
        helper_13('studio-second', 'תמר הדר', 'ביצועיסט'),
        helper_13('michal', 'מיכל הדר', 'ביצועיסט'),
        helper_13('photoshop-second', 'אלון כרמי', 'ביצועיסט'),
      ],
      [
        helper_13('digital-1', 'עדי שלום', 'דיגיטל'),
        helper_13('digital-2', 'רון אלמוג', 'דיגיטל'),
        helper_13('digital-3', 'מורן ביטון', 'דיגיטל'),
      ],
    ],
  },
  {
    id: 'strategy',
    name: 'אסטרטגיה',
    groups: [
      [
        helper_13('office-vp-strategy', 'לימור גל', 'סמנכ"לית אסטרטגיה', true),
        helper_13('office-planner-1', 'עדי ברגר', 'פלנרית'),
        helper_13('office-planner-2', 'תמר וולך', 'פלנרית'),
      ],
    ],
  },
  {
    id: 'production',
    name: 'הפקה',
    groups: [
      [
        helper_13('office-production-manager', 'סיגל אורן', 'מנהלת הפקה', true),
        helper_13('office-producer-1', 'נטע פרץ', 'מפיקה'),
        helper_13('office-producer-2', 'שקד לביא', 'מפיקה'),
        helper_13('office-producer-3', 'יובל חן', 'מפיקה'),
        helper_13('office-producer-4', 'אלמה דוד', 'מפיקה'),
      ],
    ],
  },
  {
    id: 'hr',
    name: 'משאבי אנוש',
    groups: [
      [
        helper_13('office-hr-manager', 'אילנה כספי', 'מנהלת משאבי אנוש', true),
        helper_13('office-hr-coordinator', 'ליאת שושן', 'רכזת גיוס ומשאבי אנוש'),
      ],
    ],
  },
];

export const helper_14 = (e) => e.groups.flat();

export const value_6 = managementValue.flatMap(helper_14);

export const helper_15 = (e) => e.replace(/^מנהל(ת)? /, 'מ. ').replace(/^עוזרת הנהלה$/, 'ע. הנהלה');

export const value_7 = {
  'office-ceo': [4, 0],
  'office-deputy-1': [4, 1],
  'office-deputy-2': [4, 2],
  'office-vp-creative': [4, 3],
  'office-manager': [4, 4],
  'office-assistant-1': [4, 5],
  'office-assistant-2': [4, 6],
  'office-vp-strategy': [4, 7],
  'office-planner-1': [4, 8],
  'office-planner-2': [4, 9],
  'office-production-manager': [4, 10],
  'office-producer-1': [4, 11],
  'office-producer-2': [4, 12],
  'office-producer-3': [4, 13],
  'office-producer-4': [4, 14],
  'office-hr-manager': [4, 15],
  'office-hr-coordinator': [3, 13],
};

export const value_8 = new Set(
  'רונית שחם.אורית בן חיים.שירן אזולאי.הדס נחמיאס.תמר רונן.נועה שחר.דנה אבידר.ליה רז.שני לביא.מאיה הדר.הילה מזרחי.נוי פרידמן.ליאור דהן.מיכל רז.מאיה רוזן.דנה לוין.יעל כהן.רעות ברק.נועה לוי.קרן שגיא.ענבל רוזנטל.אלה פיינמן.שירה פלג.מיכל שפירא.תמר הדר.מיכל הדר.עדי שלום.מורן ביטון.לימור גל.עדי ברגר.תמר וולך.סיגל אורן.נטע פרץ.שקד לביא.יובל חן.אלמה דוד.אילנה כספי.ליאת שושן'.split(
    '.',
  ),
);

export const helper_16 = (e) => value_8.has(e) || /@/.test(e);

export const PALETTE = ['#b5d4ff', '#d2f477', '#e1c9ee', '#f5d3b5', '#d4bff7', '#ffd5a5', '#f5bbc9'];

export const PERSON_COLORS = {
  traffic: '#d2f477',
  traffic2: '#b5d4ff',
  trafficManager: '#e1c9ee',
  account: '#b5d4ff',
  account2: '#f5d3b5',
  manager: '#e1c9ee',
  art: '#d4bff7',
  copy: '#ffd5a5',
  admin: '#d2f477',
};

export function userInitials(name) {
  let words = name.trim().split(/\s+/).filter(Boolean),
    n = (word) =>
      Array.from(word.normalize('NFD').replace(/\p{M}/gu, '')).find((char) => /\p{L}/u.test(char)) || '';
  return words.length ? n(words[0]) + (words.length > 1 ? n(words[1]) : '') : '';
}

export function userColor(e) {
  if (PERSON_COLORS[e]) return PERSON_COLORS[e];
  let hash = 0;
  for (let char of e) hash = (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export let photos = {};

export function installProfilePhotos(users) {
  photos = Object.fromEntries(
    users
      .filter((e) => !e.photoRemoved)
      .map((e) => [
        e.id,
        e.photo
          ? {
              src: e.photo,
              portrait: e.demoPortrait,
            }
          : demoProfilePhoto(e.id),
      ]),
  );
}

export function profilePhoto(e) {
  return photos[e];
}

export const DEMO_PORTRAITS = {
  traffic: 0,
  account: 1,
  account2: 2,
  manager: 3,
  traffic2: 4,
  trafficManager: 5,
  'member-studio-manager-demo': 6,
  'member-dana': 7,
  art: 8,
  copy: 9,
  'member-itay': 10,
  'member-motion-demo': 11,
  'member-digital-ai-demo': 12,
  'member-art-demo-4': 13,
  'member-copy-demo-3': 14,
  'member-creative-director-1': 15,
};

export const value_9 = './staff/portraits.webp';

export const value_10 = './staff/portraits-2.webp';

export const EXTRA_DEMO_PORTRAITS = {
  'member-roni': 17,
  'member-shani': 18,
  'member-michal': 16,
  'member-art-demo-5': 21,
  'member-copy-demo-4': 23,
  'member-copy-demo-5': 22,
  'member-creative-director-2': 24,
  'member-creative-director-3': 25,
  'member-creative-director-4': 26,
  'member-studio-second': 28,
  'member-photoshop-second': 27,
  'member-motion-second': 30,
  'member-digital-ai-second': 29,
  admin: 31,
};

export const value_11 = './staff/portraits-3.webp';

export const value_12 = {
  'member-social-manager': 0,
  'member-social-1': 1,
  'member-social-2': 2,
  'member-social-3': 3,
  'member-social-4': 4,
  'member-social-5': 5,
  'member-digital-1': 6,
  'member-digital-2': 7,
  'member-digital-3': 8,
  'member-studio-ai-manager': 9,
  manager2: 10,
  account3: 11,
  account4: 12,
};

export const value_13 = './staff/portraits-4.webp';

export function demoProfilePhoto(e) {
  let t = value_7[e];
  if (t)
    return {
      src: t[0] === 4 ? value_13 : value_11,
      portrait: t[1],
    };
  let n = value_12[e];
  if (n !== void 0)
    return {
      src: value_11,
      portrait: n,
    };
  let r = DEMO_PORTRAITS[e];
  if (r !== void 0)
    return {
      src: value_9,
      portrait: r,
    };
  let second = EXTRA_DEMO_PORTRAITS[e];
  return {
    src: value_10,
    portrait:
      (second === void 0
        ? 16 + ([...e].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 0) % 16)
        : second) - 16,
  };
}

export const value_14 = 0.4;
