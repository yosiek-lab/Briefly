"use client";
// Admin statistics, Figma K2 "תמונת מצב · היום" (approved by Yosi, 25.10). Demo numbers as in the approved design.
// The stats sub-pages live in the side menu (Figma decision); pages not redesigned yet open the existing statistics.
import {useState, type ReactNode} from 'react';
import UserAvatar from '@/components/user-avatar';

const ai = (s: string) => s.replace(/AI/g, 'AI‏');
type Tri = [number, number, number]; // done, working, waiting

const NAV: {id: string; label: string; icon: ReactNode}[] = [
  {id: 'overview', label: 'צוותים', icon: <path d="M4 5h5v5H4zM15 14h5v5h-5zM9 7.5h3.5a2 2 0 0 1 2 2V14"/>},
  {id: 'users', label: 'אנשים', icon: <><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.8 5.5-4.8s4.9 1.8 5.5 4.8M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.6c1.6.6 2.7 2.2 3 4.4"/></>},
  {id: 'clients', label: 'לקוחות וניתוב', icon: <><rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 7.5h1.5M13.5 7.5H15M9 11h1.5M13.5 11H15M9 14.5h1.5M13.5 14.5H15M10.5 20.5v-3h3v3"/></>},
  {id: 'forms', label: 'טפסים וסוגי בריפים', icon: <><path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M9 10h6M9 13.5h6M9 17h4"/></>},
  {id: 'permissions', label: 'הרשאות', icon: <><path d="M12 3.5l7 2.5v5.5c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/></>},
  {id: 'statistics', label: 'סטטיסטיקות', icon: <><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M8.5 16v-4M12 16V8M15.5 16v-6"/></>},
];
const NAV2: {id: string; label: string; icon: ReactNode}[] = [
  {id: 'archive', label: 'ארכיון אנשי צוות', icon: <><rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5 8.5v10.5h14V8.5M10 12.5h4"/></>},
  {id: 'audit', label: 'יומן פעילות', icon: <><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9M12 8v4.2l2.8 1.6"/></>},
];
export const STATS_PAGES = ['תמונת מצב', 'צוותים', 'אנשים', 'לקוחות', 'תהליך וזמנים'];

const Ico = ({children}: {children: ReactNode}) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>;
const Doc = () => <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M5 2.5h7l3 3v12H5z"/><path d="M7.5 8h5M7.5 11h5M7.5 14h3"/></svg>;
const Person = ({c}: {c: string}) => <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="6.5" r="3.5" fill={c}/><path d="M3 18c.5-4 3.4-6 7-6s6.5 2 7 6z" fill={c}/></svg>;
const Legend = () => <div className="ast-legend"><span><i className="w"/>בהמתנה</span><span><i className="b"/>בעבודה</span><span><i className="g"/>הסתיימו</span></div>;

function Bar({v, total, max}: {v: Tri; total: number; max: number}) {
  const [g, b, w] = v; const pct = (n: number) => `${(n / max) * 100}%`;
  return <div className="ast-bar" role="img" aria-label={`${w} בהמתנה, ${b} בעבודה, ${g} הסתיימו`}>
    <span className="w" style={{width: pct(w)}}>{w}</span><span className="b" style={{width: pct(b)}}>{b}</span><span className="g" style={{width: pct(g)}}>{g}</span>
    <span className="rest" style={{width: pct(Math.max(0, max - total))}}/>
  </div>;
}
function Panel({title, sub, legend, children, className = ''}: {title: string; sub?: string; legend?: ReactNode; children: ReactNode; className?: string}) {
  return <section className={'ast-panel ' + className}><header><div><h3>{ai(title)}</h3>{sub && <p>{sub}</p>}</div><div className="ast-panel-tools">{legend}<Doc/></div></header>{children}</section>;
}
const Mark = ({name}: {name: string}) => <span className="ast-mark">{name.slice(0, 1)}</span>;

/* ---------- K2 data (approved design) ---------- */
const TOP: {n: string; l: string; s?: string; tone: 'dark' | 'blue' | 'gray' | 'green' | 'red' | 'line'}[] = [
  {n: '93', l: 'בריפים פעילים', tone: 'dark'}, {n: '54', l: 'בריפים בעבודה', tone: 'blue'}, {n: '23', l: 'בריפים בהמתנה', tone: 'gray'},
  {n: '16', l: 'בריפים שהסתיימו', tone: 'green'}, {n: '03', l: 'בריפים באיחור', s: 'מתוכם 02 מאתמול', tone: 'red'},
];
const WAIT: {n: string; l: string; s?: string; h?: number}[] = [
  {n: '23', l: 'ממתינים לפעולה'}, {n: '08', l: 'ממתינים לאישור', s: 'זמן ממוצע: 5 שעות', h: 30}, {n: '06', l: 'ממתינים לשיבוץ', s: 'זמן ממוצע: 1.5 שעות', h: 22},
  {n: '05', l: 'ממתינים לסגירה', s: 'זמן ממוצע: 3 שעות', h: 18}, {n: '04', l: 'ממתינים לטראפיק', s: 'זמן ממוצע: 3 שעות', h: 14},
];
const LOAD: {l: string; s: string; v: Tri; t: number; p: string}[] = [
  {l: 'קריאייטיב', s: '14 אנשים · 3.2 בריפים לאדם', v: [5, 28, 12], t: 45, p: '45%'},
  {l: 'סושיאל', s: '6 אנשים · 3.0 בריפים לאדם', v: [3, 11, 4], t: 18, p: '18%'},
  {l: 'סטודיו', s: '9 אנשים · 3.4 בריפים לאדם', v: [4, 18, 9], t: 31, p: '31%'},
  {l: 'סטודיו AI', s: '3 אנשים · 2.3 בריפים לאדם', v: [1, 4, 2], t: 7, p: '7%'},
];
const STAFF: {l: string; s: string; v: [string, string, string, string]}[] = [
  {l: 'צוות סטודיו AI', s: 'מנהלת הסטודיו · 2 יוצרים · עורך וידאו', v: ['03', '00', '00', '01']},
  {l: 'צוות קריאייטיב', s: '4 מנהלי קריאייטיב · 5 ארטים · 5 קופירייטרים', v: ['13', '00', '00', '01']},
  {l: 'צוות תקציבאיות', s: '2 מנהלות לקוחות · 4 תקציבאיות', v: ['05', '00', '01', '00']},
  {l: 'צוות סושיאל', s: 'מנהל סושיאל · 5 יוצרי תוכן', v: ['05', '01', '00', '00']},
  {l: 'צוות טראפיק', s: 'מנהלת טראפיק · 2 טראפיק', v: ['03', '00', '00', '00']},
  {l: 'צוות סטודיו', s: 'מנהלת סטודיו · 8 אנשי סטודיו', v: ['07', '01', '01', '00']},
];
const CLIENTS: {l: string; v: Tri; t: number; p: string}[] = [
  {l: 'בזק', v: [3, 9, 4], t: 16, p: '17%'}, {l: 'שטראוס', v: [2, 9, 3], t: 14, p: '15%'}, {l: 'פלאפון', v: [2, 8, 3], t: 13, p: '14%'},
  {l: 'דיסקונט', v: [2, 6, 3], t: 11, p: '12%'}, {l: 'לומינה', v: [2, 7, 2], t: 11, p: '12%'},
];
const PEOPLE: {name: string; role: string; v: Tri; t: number; p: string}[] = [
  {name: 'יניב אשואל', role: 'ארט', v: [1, 6, 2], t: 9, p: '10%'}, {name: 'שני לביא', role: 'קופי', v: [1, 5, 2], t: 8, p: '9%'},
  {name: 'דנה אבידר', role: 'ארט', v: [1, 5, 1], t: 7, p: '8%'}, {name: 'איתי רוזן', role: 'ביצוע', v: [1, 4, 2], t: 7, p: '8%'},
  {name: 'נועה כהן', role: 'יוצרת תוכן', v: [1, 4, 1], t: 6, p: '6%'},
];
const DEADLINES: {client: string; title: string; dept: string; when: string; late: boolean; chips: [string, 'g' | 'b' | 'w'][]}[] = [
  {client: 'בזק', title: 'שילוט לסניפים', dept: 'סטודיו', when: 'באיחור, 20.10', late: true, chips: [['איתי רוזן, ביצוע', 'g'], ['דניאלה ז. · לאישור', 'b']]},
  {client: 'שטראוס', title: 'קפה קר', dept: 'סושיאל', when: 'באיחור, 21.10', late: true, chips: [['נועה כהן, יוצרת תוכן', 'g'], ['רון אלקיים, יוצר תוכן', 'b'], ['דניאל מ. · לאישור', 'w']]},
  {client: 'דיסקונט', title: 'מסלול חיסכון', dept: 'קריאייטיב', when: 'באיחור, 20.10', late: true, chips: [['דנה אבידר, ארט', 'g'], ['שני לביא, קופי', 'b']]},
  {client: 'פלאפון', title: 'סדרות רשתות', dept: 'סטודיו AI', when: 'היום, 13:00', late: false, chips: [['נוי אלמוג, יוצרת AI', 'g'], ['אלון כרמי, עורך וידאו', 'b'], ['אלה פ. · לאישור', 'w']]},
  {client: 'לומינה', title: 'השקת קולקציה', dept: 'קריאייטיב', when: 'היום, 16:00', late: false, chips: [['עדי פרץ, קופי', 'b'], ['ליאת ג. · לאישור', 'w']]},
];
const TIMES: [string, string, string][] = [
  ['54', 'דקות', 'מקבלת בריף\nעד אישור'], ['1.5', 'ימים', 'זמן עבודה\nממוצע על בריף'], ['40', 'דקות', 'מאישור עד\nסגירת הטראפיק'],
  ['02', 'שעות', 'משליחת בריף\nעד תחילת עבודה'], ['20', 'דקות', 'מענה להודעות\nאישיות בצ׳אט'], ['05', 'שעות', 'מסיום הצוות\nעד אישור'],
];
const INSIGHTS: {kind: 'alert' | 'insight' | 'good'; title: string; text: string; src: string; link?: string}[] = [
  {kind: 'alert', title: 'בזק · חזר לסבב תיקונים רביעי', text: 'שים לב: הבריף \'ערכת שילוט לסניפים\' חזר לסבב 4 של תיקונים.', src: 'מקור: נתוני היום', link: 'לפתיחת הבריף'},
  {kind: 'alert', title: 'בזק · 4 קופות קטנות היום', text: 'כל ארבע על "מודעת זכייה". אולי שווה לפתוח בריף מסודר במקום תיקונים חוזרים.', src: 'מקור: קופה קטנה · היום', link: 'לבריף'},
  {kind: 'alert', title: 'דיסקונט · בריף באיחור', text: 'הבריף \'מסע הטבות לחורף\' באיחור של יומיים.', src: 'מקור: נתוני היום', link: 'לפתיחת הבריף'},
  {kind: 'insight', title: 'העומס לא מתחלק שווה', text: 'יניב אשואל עם 9 בריפים, ממוצע הצוות 4.6.', src: 'מקור: נתוני היום', link: 'להשוואת הצוות'},
  {kind: 'insight', title: 'אישור הוא השלב האיטי היום', text: '5 שעות בממוצע מסיום הצוות עד אישור.', src: 'מקור: זמני תגובה · היום', link: 'לזמני התגובה'},
  {kind: 'good', title: 'צוות הסטודיו מקדים', text: 'צוות הסטודיו סגר 4 בריפים לפני הזמן.', src: 'מקור: נתוני היום'},
  {kind: 'insight', title: 'פלאפון · RTM היום', text: 'בריף סושיאל לתגובה בזמן אמת יוצא היום ב-16:00. הבריף המקושר בסטודיו כבר משובץ.', src: 'מקור: נתוני היום', link: 'לפתיחת הבריף'},
];
const KIND = {alert: 'התראה', insight: 'תובנה', good: 'חיובי'};

function Snapshot({personId}: {personId: (name: string) => string | undefined}) {
  const now = new Date();
  const days = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const stamp = `יום ${days[now.getDay()]}, ${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()} · נכון ל-${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return <>
    <header className="ast-head"><h2>תמונת מצב · היום</h2><p>{stamp}</p></header>
    <div className="ast-kpis">
      {TOP.map(k => <div key={k.l} className={'ast-kpi t-' + k.tone}><Doc/><b>{k.n}</b><span>{k.l}</span>{k.s && <small>{k.s}</small>}<i/></div>)}
      {WAIT.map((k, i) => <div key={k.l} className={'ast-kpi ' + (i === 0 ? 't-dark' : 't-wait')} style={{'--h': (k.h || 0) + 'px'} as React.CSSProperties}><Doc/><b>{k.n}</b><span>{k.l}</span>{k.s && <small>{k.s}</small>}<i/></div>)}
    </div>
    <div className="ast-row">
      <Panel title="מצבת כוח אדם" sub="42 אנשים בצוות · 37 פעילים היום" legend={<div className="ast-legend"><span><Person c="#6cc493"/>פעילים</span><span><Person c="#8ea5f3"/>בחופש</span><span><Person c="#f3c4cf"/>מחלה</span><span><Person c="#7d7d7d"/>לא זמין</span></div>}>
        <div className="ast-staff">{STAFF.map(s => <div key={s.l}><p><strong>{ai(s.l)}</strong> <small>{ai(s.s)}</small></p><div>{s.v.map((n, i) => <span key={i}><Person c={['#6cc493', '#8ea5f3', '#f3c4cf', '#7d7d7d'][i]}/><b>{n}</b></span>)}</div></div>)}</div>
      </Panel>
      <Panel title="עומס בריפים" sub="בריפים פעילים לפי סוג · 101 בריפים" legend={<Legend/>}>
        <div className="ast-list">{LOAD.map(r => <div key={r.l} className="ast-load"><p><strong>{ai(r.l)}</strong> <small>{r.s}</small></p><div className="ast-line"><Bar v={r.v} total={r.t} max={45}/><em>{r.t} בריפים · {r.p}</em></div></div>)}</div>
      </Panel>
    </div>
    <div className="ast-row">
      <Panel title="5 הלקוחות הכי פעילים" sub="בריפים פתוחים כרגע · 65 מתוך 93 · התפלגות לפי סטטוס" legend={<Legend/>}>
        <div className="ast-list">{CLIENTS.map(c => <div key={c.l} className="ast-line ast-who"><span className="ast-name"><Mark name={c.l}/>{c.l}</span><Bar v={c.v} total={c.t} max={16}/><em>{c.t} בריפים · {c.p}</em></div>)}</div>
      </Panel>
      <Panel title="5 אנשי הצוות העמוסים" sub="בריפים פתוחים כרגע · 37 בריפים · התפלגות לפי סטטוס" legend={<Legend/>}>
        <div className="ast-list">{PEOPLE.map(c => { const id = personId(c.name); return <div key={c.name} className="ast-line ast-who"><span className="ast-name ast-person"><UserAvatar id={id || c.name} name={c.name}/>{c.name}, {c.role}</span><Bar v={c.v} total={c.t} max={9}/><em>{c.t} בריפים · {c.p}</em></div>; })}</div>
      </Panel>
    </div>
    <div className="ast-row ast-row-b">
      <Panel title="5 הבריפים עם הדדליין הקרוב" sub="30 בריפים להיום · 3 בריפים באיחור" legend={<Legend/>}>
        <div className="ast-list">{DEADLINES.map(d => <div key={d.title} className="ast-dl"><span className="ast-name"><Mark name={d.client}/>{ai(`${d.client} · ${d.title} · ${d.dept}`)}</span>
          <span className="ast-chips">{d.chips.map(([t, k]) => <i key={t} className={k}>{ai(t)}</i>)}</span><em className={d.late ? 'late' : ''}>{d.when}</em></div>)}</div>
      </Panel>
      <Panel title="ממוצע זמני תגובה" sub="ממוצעים של היום" className="ast-times-panel">
        <div className="ast-times">{TIMES.map(([n, u, l]) => <div key={l}><b>{n}<small>{u}</small></b><span>{l}</span></div>)}</div>
      </Panel>
    </div>
  </>;
}

export default function AdminStatsV2({me, people, onNavigate, fallback}: {me: {id: string; name: string; role: string}; people: {id: string; name: string}[]; onNavigate: (id: string) => void; fallback: ReactNode}) {
  const [page, setPage] = useState('תמונת מצב');
  const [railOpen, setRailOpen] = useState(true);
  const personId = (name: string) => people.find(p => p.name === name)?.id;
  return <div className="ast-app" dir="rtl" lang="he">
    <aside className="ast-side">
      <div className="ast-profile"><UserAvatar id={me.id} name={me.name}/><strong>בוקר טוב, {me.name.split(' ')[0]}</strong><small>{me.name} · {me.role}</small></div>
      <nav>
        {NAV.map(n => <Fragment2 key={n.id}>
          <button type="button" className={'ast-nav' + (n.id === 'statistics' ? ' on' : '')} onClick={() => n.id !== 'statistics' && onNavigate(n.id)}><Ico>{n.icon}</Ico><span>{n.label}</span></button>
          {n.id === 'statistics' && <div className="ast-pills">{STATS_PAGES.map(p => <button key={p} type="button" className={p === page ? 'on' : ''} onClick={() => setPage(p)}>{p}</button>)}</div>}
        </Fragment2>)}
        <hr/>
        {NAV2.map(n => <button key={n.id} type="button" className="ast-nav" onClick={() => onNavigate(n.id)}><Ico>{n.icon}</Ico><span>{n.label}</span></button>)}
        <hr/>
        <button type="button" className="ast-nav" onClick={() => onNavigate('settings')}><Ico><path d="M4 7h10M18 7h2M4 17h4M12 17h8M4 12h6M14 12h6"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/><circle cx="12" cy="12" r="2"/></Ico><span>הגדרות אישיות</span></button>
      </nav>
      <img className="ast-logo" src="/design-icons/briefly-red.svg" alt="Briefly"/>
    </aside>
    <main className="ast-main">{page === 'תמונת מצב' ? <Snapshot personId={personId}/> : <><header className="ast-head"><h2>{page}</h2><p>העמוד בעיצוב החדש בדרך. בינתיים מוצגים הנתונים המלאים.</p></header><div className="ast-fallback">{fallback}</div></>}</main>
    {page === 'תמונת מצב' && <aside className={'ast-rail' + (railOpen ? '' : ' closed')}>
      <header><div><h3>מה הנתונים מספרים</h3><p>תובנות והתראות מהנתונים של היום</p></div><button type="button" aria-label={railOpen ? 'צמצום' : 'הרחבה'} onClick={() => setRailOpen(v => !v)}><Ico><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M8.5 16v-4M12 16V8M15.5 16v-6"/></Ico></button></header>
      <div className="ast-rail-list">{INSIGHTS.map(x => <article key={x.title} className={'ast-ins k-' + x.kind}><small className="ast-kind"><i/>{KIND[x.kind]}</small><strong>{ai(x.title)}</strong><p>{ai(x.text)}</p><footer><span>{x.src}</span>{x.link && <button type="button">{x.link}</button>}</footer></article>)}</div>
    </aside>}
  </div>;
}
function Fragment2({children}: {children: ReactNode}) { return <>{children}</>; }
