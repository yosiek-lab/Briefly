// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { helper_55, CvFileIconView_2, CvFileIconView, helper_43, briefTraffic } from '@/lib/briefly';
import { NbwBackdropView } from '@/app/page';
import { PLAN_DAYS, memberQueue, memberPlanDate } from '@/lib/work-planning';

export const first = (name) => (name || '').split('#')[0];

export const pad = (e) => String(e).padStart(2, '0');

export const helper_96 = (e) => e.replace(/AI/g, 'AI‏');

export function helper_97(e) {
  if (!e) return '—';
  let t = new Date(e);
  return isNaN(t.getTime())
    ? '—'
    : `${t.getDate()}.${t.getMonth() + 1}.${String(t.getFullYear()).slice(2)} · ${pad(t.getHours())}:${pad(t.getMinutes())}`;
}

export const helper_98 = (e) => {
  let t = new Date(e || '');
  return isNaN(t.getTime()) ? '' : `${t.getDate()}.${t.getMonth() + 1}`;
};

export const helper_99 = (e) => {
  let t = new Date(e || '');
  return isNaN(t.getTime()) ? '' : `${pad(t.getHours())}:${pad(t.getMinutes())}`;
};

export const helper_100 = (e, t, n) => e.roleLabels?.[t] || e.roleLabels?.[first(t)] || helper_55(n, t);

export function helper_101(e, t) {
  if (t === 'קופה מהירה') return 'קופה מהירה';
  if (t === 'תיקוני סבב') return 'תיקונים פנימיים';
  if (e === 1) return 'חדש';
  let n = (t || '').trim();
  return !n || n === 'בריף חדש' ? 'המשך עבודה' : n.replace(/^סבב\s+/, '');
}

export function helper_102(e) {
  return [...Object.values(e.partMaterials || {}), e.materials || '']
    .join('\n')
    .split('\n')
    .map((e) => e.trim())
    .filter(Boolean)
    .filter((e, t, n) => n.indexOf(e) === t);
}

export const helper_103 = (e) => /^https?:\/\//.test(e);

export const helper_104 = (e) => /\.[a-z0-9]{2,4}$/i.test(e.split(/[?#]/)[0]);

export const fileName = (e) => {
  if (helper_103(e) && !helper_104(e)) return e.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  try {
    return decodeURIComponent(e.split(/[?#]/)[0].split('/').pop() || e);
  } catch {
    return e;
  }
};

export function WnFilesView({ items }) {
  return (
    <div className="wn-files">
      {items.map((e, t) => {
        let n = (
          <>
            {helper_103(e) && !helper_104(e) ? <CvFileIconView_2 /> : <CvFileIconView name={fileName(e)} />}
            <span dir="auto">{fileName(e)}</span>
          </>
        );
        return helper_103(e) ? (
          <a key={t} className="wn-file" href={e} target="_blank" rel="noreferrer" title={fileName(e)}>
            {n}
          </a>
        ) : (
          <span key={t} className="wn-file" title={e}>
            {n}
          </span>
        );
      })}
    </div>
  );
}

export const value_38 = ['jpg', 'pdf', 'psd', 'png', 'ai', 'mp4'];

export function helper_105(e, t = 3) {
  let n = 0;
  for (let t of e) n = (n * 31 + t.charCodeAt(0)) >>> 0;
  let r = [
      'Main_banner',
      'Client_deck',
      'Story_1080x1920',
      'Feed_post',
      'Print_ad',
      'Short_video',
      'Billboard',
      'Landing_page',
    ],
    i = 2 + (n % Math.max(1, t - 1));
  return Array.from(
    {
      length: i,
    },
    (e, t) =>
      `${r[(n + t * 3) % r.length]}_v${1 + ((n >> (t + 2)) % 3)}.${value_38[(n + t * 5) % value_38.length]}`,
  );
}

export function WnFilesView_2({ items }) {
  return (
    <div className="wn-files fb-sample-files">
      {items.map((e) => (
        <span key={e} className="wn-file" title={e}>
          <CvFileIconView name={e} />
          <span dir="ltr">{e}</span>
        </span>
      ))}
    </div>
  );
}

export const FILE_TYPES = {
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  gif: 'gif',
  svg: 'svg',
  pdf: 'pdf',
  doc: 'doc',
  docx: 'doc',
  xls: 'xls',
  xlsx: 'xls',
  csv: 'csv',
  ppt: 'ppt',
  pptx: 'ppt',
  zip: 'zip',
  rar: 'rar',
  psd: 'psd',
  ai: 'ai',
  mp4: 'mp4',
  mov: 'mov',
  txt: 'txt',
  html: 'txt',
};

export const DAYS_2 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const helper_149 = (e) => {
  let t = new Date(e.slice(0, 10) + 'T12:00');
  return `${DAYS_2[t.getDay()]} · ${t.getDate()}.${t.getMonth() + 1}`;
};

export const helper_150 = (e, t) => !!e.deadline && !!t && t.slice(0, 10) > e.deadline.slice(0, 10);

export function RecoveredView({ brief, day, onOther, onContinue }) {
  return (
    <NbwBackdropView
      title="היום שבחרת אחרי מועד ההגשה"
      width={403}
      label="היום שבחרת אחרי מועד ההגשה"
      text={`מועד ההגשה של הבריף: ${helper_43(brief.deadline)}.\nהיום שבחרת: ${helper_149(day)}.`}
      onClose={onOther}
      actions={[
        {
          label: 'בחירת יום אחר',
          primary: true,
          onClick: onOther,
        },
        {
          label: 'המשך בכל זאת',
          onClick: onContinue,
        },
      ]}
    />
  );
}

export function helper_151(e, t, n) {
  let r = [],
    i = t.members.map((e) => e.id);
  for (let a of i)
    for (let i of PLAN_DAYS) {
      let o = memberQueue(e, a, i).map((e) => e.id),
        s = memberQueue(t, a, i);
      s.forEach((e, t) => {
        let i = o.indexOf(e.id);
        if (i < 0 || t <= i || briefTraffic(e) === n) return;
        let c = new Set(o.slice(0, i)),
          l = s.slice(0, t).find((e) => !c.has(e.id));
        r.push({
          briefId: e.id,
          memberId: a,
          date: memberPlanDate(e, a),
          from: i + 1,
          to: t + 1,
          causeId: l?.id,
        });
      });
    }
  return r;
}

export const value_64 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function helper_152(e) {
  let t = new Date((e || '').slice(0, 10) + 'T12:00:00');
  return `יום ${value_64[t.getDay()]}, ${t.getDate()}.${t.getMonth() + 1}`;
}
