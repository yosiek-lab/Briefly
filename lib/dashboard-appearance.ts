// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export const okAlpha = (v) => v === void 0 || (typeof v == 'number' && v >= 0.4 && v <= 1);

export const PASTEL_APPEARANCE = {
  type: 'image',
  value: 'pastel',
  whiteControls: false,
};

export const value_15 = PASTEL_APPEARANCE;

export function configuredUserAppearance(e) {
  let choice = {
    traffic2: ['2476603063', false],
    trafficManager: ['drive-14', false],
    manager: ['drive-34', false],
    art: ['drive-11', false],
    admin: ['1802945407', false],
  }[e];
  return choice
    ? {
        type: 'image',
        value: choice[0],
        whiteControls: choice[1],
      }
    : void 0;
}

export function defaultUserAppearance(e, role) {
  if (e || role) return PASTEL_APPEARANCE;
  let configured = configuredUserAppearance(e);
  if (configured) return configured;
  let backgrounds = {
      traffic: ['229287943', false],
      account: ['2261327067', false],
      account2: ['1802945407', false],
      copy: ['1324280777', false],
    },
    pool = [
      ['drive-34', false],
      ['drive-20', false],
      ['drive-38', false],
      ['drive-28', false],
      ['drive-40', false],
      ['drive-13', false],
    ],
    hash = [...e].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0),
    [o, whiteControls] =
      backgrounds[e] || (role === 'studioManager' ? ['drive-44', false] : pool[hash % pool.length]);
  return reviewedDashboardAppearance({
    type: 'image',
    value: o,
    whiteControls: whiteControls,
  });
}

export function reviewedDashboardAppearance(appearance) {
  let choice =
    appearance.type === 'image'
      ? {
          229287943: ['229287943', false],
          '2500946363': ['2053051844', false],
          1876990786: ['445462984', false],
          1324280777: ['177492161', false],
          '2261327067': ['2261327067', false],
          1802945407: ['1802945407', false],
          'drive-09': ['drive-09', false],
          'drive-03': ['drive-03', false],
          'drive-10': ['drive-10', false],
          'drive-34': ['drive-48', false],
          'drive-20': ['drive-43', false],
          'drive-38': ['2476603063', false],
          'drive-28': ['drive-30', false],
          'drive-40': ['drive-40', false],
          'drive-13': ['drive-32', false],
          'drive-44': ['drive-17', false],
        }[appearance.value]
      : void 0;
  return choice
    ? {
        type: 'image',
        value: choice[0],
        whiteControls: choice[1],
      }
    : appearance;
}

export const BACKGROUND_IMAGES = [
  {
    id: 'pastel',
    name: 'פסטל',
  },
  {
    id: '1817219624',
    name: 'מסע במדבר',
  },
  {
    id: '2500946363',
    name: 'כחול רך',
  },
  {
    id: '2053051844',
    name: 'נצנוץ סגלגל',
  },
  {
    id: '2323560821',
    name: 'שמש כתומה',
  },
  {
    id: '1876990786',
    name: 'אור זהוב',
  },
  {
    id: '2476603063',
    name: 'אורות צבעוניים',
  },
  {
    id: '2403567167',
    name: 'טיח בהיר',
  },
  {
    id: '2261327067',
    name: 'צללי דקלים',
  },
  {
    id: '229287943',
    name: 'אור פסטלי',
  },
  {
    id: '445462984',
    name: 'נייר טבעי',
  },
  {
    id: '2097085765',
    name: 'שדה ירוק',
  },
  {
    id: '1802945407',
    name: 'מעבר צבעים',
  },
  {
    id: '1725540040',
    name: 'דוגמה עדינה',
  },
  {
    id: '1324280777',
    name: 'טיילת בים',
  },
  {
    id: '1514465483',
    name: 'עולם דמיוני',
  },
  {
    id: '1937766742',
    name: 'ירוק זוהר',
  },
  {
    id: '177492161',
    name: 'דיונות חול',
  },
  {
    id: 'drive-01',
    name: 'הדפס נמר',
  },
  {
    id: 'drive-02',
    name: 'צורות צבע',
  },
  {
    id: 'drive-03',
    name: 'עלי טורקיז',
  },
  {
    id: 'drive-04',
    name: 'כוכב רחוק',
  },
  {
    id: 'drive-05',
    name: 'כחול גאומטרי',
  },
  {
    id: 'drive-06',
    name: 'צבעי נייר',
  },
  {
    id: 'drive-07',
    name: 'עץ כהה',
  },
  {
    id: 'drive-08',
    name: 'אור צבעוני',
  },
  {
    id: 'drive-09',
    name: 'גלים סגולים',
  },
  {
    id: 'drive-10',
    name: 'גלי פסטל',
  },
  {
    id: 'drive-11',
    name: 'צבעים מטושטשים',
  },
  {
    id: 'drive-12',
    name: 'שכבות צבע',
  },
  {
    id: 'drive-13',
    name: 'תנועה כחולה',
  },
  {
    id: 'drive-14',
    name: 'אור רך',
  },
  {
    id: 'drive-15',
    name: 'אדום גאומטרי',
  },
  {
    id: 'drive-16',
    name: 'ערפילית צבעונית',
  },
  {
    id: 'drive-17',
    name: 'מסע בין כוכבים',
  },
  {
    id: 'drive-18',
    name: 'שביל החלב',
  },
  {
    id: 'drive-19',
    name: 'ירוק מרקמי',
  },
  {
    id: 'drive-20',
    name: 'אור בין עלים',
  },
  {
    id: 'drive-21',
    name: 'ענף ירוק',
  },
  {
    id: 'drive-22',
    name: 'נקודות אור',
  },
  {
    id: 'drive-23',
    name: 'ערפילית סגולה',
  },
  {
    id: 'drive-24',
    name: 'אצטדיון',
  },
  {
    id: 'drive-25',
    name: 'מהירות צבעונית',
  },
  {
    id: 'drive-26',
    name: 'פרחי שדה',
  },
  {
    id: 'drive-27',
    name: 'זריחה במדבר',
  },
  {
    id: 'drive-28',
    name: 'זוהר קוטבי',
  },
  {
    id: 'drive-29',
    name: 'כתום בתנועה',
  },
  {
    id: 'drive-30',
    name: 'שכבות כחולות',
  },
  {
    id: 'drive-31',
    name: 'מרקם חם',
  },
  {
    id: 'drive-32',
    name: 'ירח כחול',
  },
  {
    id: 'drive-33',
    name: 'אנרגיה סגולה',
  },
  {
    id: 'drive-34',
    name: 'צורות פסטל',
  },
  {
    id: 'drive-35',
    name: 'מטאלי חם',
  },
  {
    id: 'drive-36',
    name: 'נייר צבעוני',
  },
  {
    id: 'drive-37',
    name: 'פרחים גרפיים',
  },
  {
    id: 'drive-38',
    name: 'חוף ורוד',
  },
  {
    id: 'drive-39',
    name: 'שקיעה בים',
  },
  {
    id: 'drive-40',
    name: 'הילה פסטלית',
  },
  {
    id: 'drive-41',
    name: 'כוכבים מרוככים',
  },
  {
    id: 'drive-42',
    name: 'זכוכית צבעונית',
  },
  {
    id: 'drive-43',
    name: 'גלים ירוקים',
  },
  {
    id: 'drive-44',
    name: 'אופק סגול',
  },
  {
    id: 'drive-45',
    name: 'מריחה צבעונית',
  },
  {
    id: 'drive-46',
    name: 'מעבר כחול ורוד',
  },
  {
    id: 'drive-47',
    name: 'אור ניאון',
  },
  {
    id: 'drive-48',
    name: 'רכות צבעונית',
  },
  {
    id: 'drive-49',
    name: 'אור בתנועה',
  },
];

export const APPEARANCE_COLORS = [
  '#e9ecfd',
  '#f3f4f9',
  '#eff5ed',
  '#dfe9f2',
  '#f0e1d6',
  '#d9c9ed',
  '#28343a',
  '#17362f',
  '#142f48',
  '#452e47',
];

export function appearanceImage(e) {
  return BACKGROUND_IMAGES.some((image) => image.id === e) ? `./backgrounds/${e}.webp` : e;
}

export function validAppearance(e) {
  return (
    e &&
    typeof e.whiteControls == 'boolean' &&
    okAlpha(e.panelAlpha) &&
    okAlpha(e.railAlpha) &&
    ((e.type === 'color' && /^#[0-9a-fA-F]{6}$/.test(e.value)) ||
      (e.type === 'image' &&
        (BACKGROUND_IMAGES.some((image) => image.id === e.value) ||
          (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(e.value) && e.value.length < 14e5))))
  );
}
