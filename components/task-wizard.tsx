'use client';
// Briefly · "Receiving a brief" wizard (Figma: כרטיס משימה · תרחישים). One card, screen after screen.
// Scenarios: new brief (round 1), revisions round (round 2), many rounds (round ≥3 + round history),
// a brief someone else worked on in the previous round, combined brief, "you also approve",
// deadline tomorrow / today / passed, and the single "brief was updated" screen.
import {WizardTools} from './wizard-tools';
import {useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import type {Brief, Member, MemberCompletion} from '@/lib/briefly';
import {addressesAsFemale, isFemaleName} from '@/lib/briefly';
import {AnimatedIcon} from '@/components/AnimatedIcon';

type Btn = {label: string; main?: boolean; act: () => void};
type Screen = {key: string; kind: 'open' | 'mid' | 'end' | 'bye'; icon: string; k: string; p: string; two?: boolean; box?: ReactNode; buttons: Btn[]; dot?: boolean};

const first = (name: string) => (name || '').trim().split(' ')[0];
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const pad = (n: number) => String(n).padStart(2, '0');
const FILE_TYPES: Record<string, string> = {ai: 'ai', avi: 'avi', css: 'css', csv: 'csv', doc: 'doc', docx: 'doc', gif: 'gif', jpg: 'jpg', jpeg: 'jpg', mov: 'mov', mp3: 'mp3', mp4: 'mp4', pdf: 'pdf', png: 'png', ppt: 'ppt', pptx: 'ppt', psd: 'psd', rar: 'rar', svg: 'svg', txt: 'txt', wav: 'wav', xls: 'xls', xlsx: 'xls', zip: 'zip'};

/** Box text: paragraphs split by blank lines, **bold** labels. */
function Rich({text}: {text: string}) {
  return <>{text.split(/\n{2,}/).map((para, i) => <p key={i}>{para.split('\n').map((line, j) => <span key={j}>{j > 0 && <br/>}{line.split(/(\*\*[^*]+\*\*)/).map((part, k) => part.startsWith('**') ? <strong key={k}>{part.slice(2, -2)}</strong> : <span key={k}>{part}</span>)}</span>)}</p>)}</>;
}
function fileName(link: string) {
  const l = link.trim();
  if (/figma\.com/i.test(l)) return 'קובץ Figma';
  try { const u = new URL(l, 'https://x.demo'); const seg = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || ''); return seg || l; } catch { return l; }
}
function Files({links}: {links: string[]}) {
  if (!links.length) return null;
  return <div className="tw-files">{links.map((l, i) => {const name = fileName(l); const ext = (name.match(/\.([a-z0-9]{2,4})$/i)?.[1] || '').toLowerCase(); const t = FILE_TYPES[ext];
    return <a key={i} className="tw-file" href={/^https?:/.test(l) ? l : undefined} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}><img src={t ? '/file-icons/' + t + '.svg' : '/summary-icons/file-link.svg'} alt="" aria-hidden="true"/><bdi>{name}</bdi></a>;})}</div>;
}
function Dots({current, total}: {current: number; total: number}) {
  return <div className="tw-dots" aria-label={`שלב ${current} מתוך ${total}`}>{Array.from({length: total}, (_, i) => <span key={i} className={i + 1 === current ? 'is-on' : ''}>{i + 1}</span>)}</div>;
}

export type TaskWizardProps = {
  brief: Brief; role: string; memberId: string; members: Member[];
  accountName: string; trafficName: string; pending: boolean; status: 'waiting' | 'working' | 'done';
  mode?: 'task' | 'update'; roleLabel: (r: string) => string; now?: Date;
  onClose: () => void; onAck: () => void; onAckStart: () => void; onStart: () => void; onChat: () => void; onRead?: () => void; onForm?: () => void;
};

export default function TaskWizard(props: TaskWizardProps) {
  const {brief: b, role, memberId, members, accountName, trafficName, pending, status, mode = 'task', roleLabel, onClose, onAck, onAckStart, onStart, onChat, onRead, onForm} = props;
  const now = props.now || new Date();
  const me = members.find(m => m.id === memberId);
  const myName = first(me?.name || '');
  const she = addressesAsFemale(me?.name || '', memberId);
  const g = (m: string, f: string) => she ? f : m;
  const accFirst = first(accountName), trFirst = first(trafficName);
  const accShe = isFemaleName(accountName), trShe = isFemaleName(trafficName);
  const nameOf = (id?: string) => members.find(m => m.id === id)?.name || '';

  // ---------- time of day: greeting + opening / farewell art ----------
  const hour = now.getHours();
  const ALTS: [string, string][] = [['היי ' + myName + ',', 'balloon'], [myName + ', כיף לראות אותך.', 'glasses'], ['אהלן ' + myName + ',', 'confetti'], ['שלום טוב ' + myName + ',', 'cupcake']];
  const greet: [string, string] = hour < 12 ? ['בוקר טוב, ' + myName + '.', 'sun'] : hour >= 18 ? ['ערב מקסים, ' + myName + '.', 'night'] : ALTS[(b.id + now.getDate()) % ALTS.length];
  const byeOptions: [string, string][] = [['trophy', 'שיהיה בהצלחה.'], ['kite', 'שיהיה בהצלחה.'], ['dinosaur', 'שיהיה בהצלחה.']];
  if (greet[1] !== 'sun' && hour < 17) byeOptions.push(['sun', 'המשך יום נעים.']);
  if (greet[1] !== 'night' && hour >= 17) byeOptions.push(['night', 'שיהיה ערב טוב.']);
  const bye = byeOptions[(b.id + b.round) % byeOptions.length];

  // ---------- deadline ----------
  const due = new Date(b.deadline);
  const validDue = !isNaN(due.getTime());
  const dayDiff = validDue ? Math.round((new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5) : 99;
  const time = validDue ? `${pad(due.getHours())}:${pad(due.getMinutes())}` : '';
  const passed = validDue && due.getTime() < now.getTime();
  const urgency: 'passed' | 'today' | 'tomorrow' | null = passed ? 'passed' : dayDiff === 0 ? 'today' : dayDiff === 1 ? 'tomorrow' : null;
  const dueText = validDue ? `**ליום ${DAYS[due.getDay()]}${dayDiff > 1 && dayDiff < 7 ? ' הקרוב' : ''}, ${due.getDate()}.${due.getMonth() + 1}, בשעה: ${time}**` : (b.deadline || 'טרם נקבע');

  // ---------- previous rounds ----------
  const history = [...(b.completionHistory || [])].filter(c => c.round < b.round).sort((x, y) => y.round - x.round);
  const prevRound = history.find(c => c.round === b.round - 1);
  const prevMine: MemberCompletion | undefined = prevRound?.memberSummaries?.find(s => s.role === role);
  const prevBy = prevMine?.memberId;
  const newcomer = b.round > 1 && !!prevBy && prevBy !== memberId;
  const prevName = newcomer ? (prevMine?.name || nameOf(prevBy)) : '';
  const prevShe = isFemaleName(prevName);
  const gp = (m: string, f: string) => prevShe ? f : m;

  // ---------- team ----------
  const others = b.roles.filter(r => r !== role && b.assignees[r]).map(r => `${roleLabel(r)}: ${nameOf(b.assignees[r])}`);
  const coworkers = b.roles.filter(r => r !== role && b.assignees[r]).map(r => `${nameOf(b.assignees[r])} (${roleLabel(r)})`);
  const approvers = Object.entries(b.approverAssignments || {}).filter(([, id]) => id).map(([r, id]) => `${roleLabel(r)}: ${id === memberId ? (me?.name || '') + ' (' + g('אתה', 'את') + ')' : nameOf(id)}`);
  const iApprove = Object.entries(b.approverAssignments || {}).some(([, id]) => id === memberId) && b.roles.some(r => b.assignees[r] && b.assignees[r] !== memberId);
  const approveWhat = b.roles.filter(r => b.assignees[r] && b.assignees[r] !== memberId).map(roleLabel).join(' וה');
  const combined = b.department === 'combined';
  const changes = b.approvedUpdate?.changes || [];
  const changesText = changes.map(c => `**${c.label}:** ${c.after}\nבמקום: ${c.before}`).join('\n\n');
  const links = (b.materials || '').split('\n').map(s => s.trim()).filter(Boolean);
  const myTask = b.roleTasks?.[role] || b.background;
  const feedback = b.feedback || b.revision?.feedback || 'הלקוח בחר בכיוון שהוצג בסבב הקודם וביקש לחדד אותו: להבליט את המסר המרכזי, להגדיל את המחיר במודעה הראשית ולהתאים את הגרסאות לכל הפורמטים.';

  const [showHistory, setShowHistory] = useState(false);
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const closing = useRef<number | null>(null);
  useEffect(() => () => {if (closing.current) window.clearTimeout(closing.current);}, []);

  const screens: Screen[] = useMemo(() => {
    const S: Screen[] = [];
    const go = (key: string) => () => {const i = S.findIndex(s => s.key === key); if (i >= 0) {setDir(i > idxRef.current ? 1 : -1); setIdx(i);}};
    const next = () => {setDir(1); setIdx(i => Math.min(i + 1, S.length - 1));};
    const prev = () => {setDir(-1); setIdx(i => Math.max(i - 1, 0));};
    const finish = (fn?: () => void) => () => {fn?.(); go('bye')(); closing.current = window.setTimeout(onClose, 1900);};

    if (mode === 'update') {
      S.push({key: 'update', kind: 'mid', icon: 'preview', two: true, k: 'אלה השינויים שנעשו בבריף.', p: `${g('תקרא ותחליט', 'תקראי ותחליטי')} איך להתקדם מכאן`,
        box: <Rich text={changesText || `**הרקע:** ${b.background}\n\n**ההנחיות אליך:** ${myTask}\n\n**תוצרים נדרשים:** ${b.deliverables}`}/>,
        buttons: [{label: 'אפשר לצאת', main: true, act: () => {onRead?.(); onClose();}}, {label: 'לעבור לצ׳אט', act: onChat}]});
      return S;
    }

    // 1 · opening
    let k: string, p: string, icon = greet[1];
    if (b.round > 1) {
      k = `${greet[0]} הבריף של ${b.client} ${newcomer ? g('עובר אליך', 'עובר אלייך') : 'חזר'}.`;
      p = b.round >= 3 ? `זה כבר סבב מס׳ ${b.round} של “${b.title}”. שנעבור?` : `הבריף הוא: “${b.title}”. שנעבור עליו?`;
    } else {
      k = pending ? `${greet[0]} קיבלת בריף חדש של ${b.client} מ${accountName}.` : `${greet[0]} הנה הבריף של ${b.client}: “${b.title}”.`;
      p = `שנעבור עליו ביחד לפני ש${g('תתחיל', 'תתחילי')}?`;
    }
    if (urgency === 'tomorrow') {p = `${g('שים', 'שימי')} לב, צריך להגיש מחר ב-${time}!`; icon = 'calendar';}
    if (urgency === 'today') {p = `${g('שים', 'שימי')} לב, זה להיום, עד ${time}!`; icon = 'hourglass';}
    if (urgency === 'passed') {k = `${greet[0].replace(/[.,]$/, ',')} הבריף ${b.title} עוד פתוח ${g('אצלך', 'אצלך')}.`; p = `המועד עבר, כדאי לבדוק עם ${trFirst} מה המצב`; icon = 'timer';}
    const firstJump = b.round > 1 ? 'task' : 'guidelines';
    S.push({key: 'open', kind: 'open', icon, k, p, dot: true, buttons: [{label: b.round > 1 ? 'יאללה' : 'כן, קדימה', main: true, act: next},
      urgency === 'today' ? {label: b.round > 1 ? 'רק המשימה' : 'רק ההנחיות', act: go(firstJump)} : {label: 'בעצם, לא בא לי', act: onClose}]});

    // the brief went to work while the account still completes details (Figma scenario 11)
    if (b.parallelCompletion && b.completionRequest?.text) S.push({key: 'pending-info', kind: 'mid', icon: 'hourglass', two: true, dot: true, k: 'רגע לפני שמתחילים,', p: `הבריף עוד בהשלמת פרטים מול ${accFirst}.`,
      box: <><Rich text={`**${trFirst ? (trShe ? 'הטראפיק ביקשה' : 'הטראפיק ביקש') : 'התבקש'} להשלים:**\n${b.completionRequest.text}`}/><p className="tw-box-foot">{`כש${accFirst} ${accShe ? 'תשלים' : 'ישלים'}, ${g('תקבל', 'תקבלי')} הודעת עדכון.`}</p></>,
      buttons: [{label: 'הבנתי, נמשיך', main: true, act: next}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: prev}]});
    if (b.round > 1) {
      // 2 · what happened in the previous round
      const summary = prevMine ? `**זה מה ש${newcomer ? first(prevName) + ' ' + gp('כתב', 'כתבה') : 'כתבת'}:** ${prevMine.performed}\n\n**זה מה ש${newcomer ? first(prevName) + ' ' + gp('שלח', 'שלחה') : 'שלחת'}:** ${prevMine.sent}` : (b.previousSummary || 'לא נשמר סיכום לסבב הקודם.');
      const box = <><Rich text={summary}/><Files links={(prevMine?.links || '').split('\n').filter(Boolean)}/></>;
      if (history.length > 1) {
        S.push({key: 'recall', kind: 'mid', icon: 'agenda', two: true, dot: true, k: `זה סבב מס׳ ${b.round}. הנה מה ש${newcomer ? 'סוכם ונשלח' : 'סיכמת ושלחת'} בסבב הקודם.`, p: 'רוצה לצפות גם בסיכומי סבבים קודמים?', box,
          buttons: [{label: 'לא, זה מספיק', main: true, act: () => {setShowHistory(false); next();}}, {label: 'כן, בוא נראה', act: () => {setShowHistory(true); setDir(1); setIdx(i => i + 1);}}, {label: 'רגע, בוא נחזור', act: prev}]});
        if (showHistory) S.push({key: 'history', kind: 'mid', icon: 'paper', two: true, k: 'אלה הסיכומים של הסבבים הקודמים,', p: `כמו ש${trFirst} ${trShe ? 'סיכמה' : 'סיכם'} אותם בסגירת כל סבב.`,
          box: <Rich text={history.map(c => {const d = new Date(c.finishedAt); return `**סבב מס׳ ${c.round}${isNaN(d.getTime()) ? '' : ` · נסגר ב-${pad(d.getDate())}.${pad(d.getMonth() + 1)}`}**\n${c.performed}${c.notes ? ' ' + c.notes : ''}`;}).join('\n\n')}/>,
          buttons: [{label: 'סבבה, הלאה', main: true, act: () => {setShowHistory(false); setDir(1);}}, {label: 'רגע, בוא נחזור', act: () => {setShowHistory(false); setDir(-1); setIdx(i => i - 1);}}]});
      } else if (newcomer) {
        S.push({key: 'recall', kind: 'mid', icon: 'agenda', two: true, dot: true, k: `בסבב הקודם ${prevName} ${gp('עבד', 'עבדה')} על הבריף.`, p: `זה מה ש${gp('הוא סיכם ושלח', 'היא סיכמה ושלחה')}.`, box,
          buttons: [{label: 'אוקיי, הבנתי', main: true, act: next}, {label: 'דלג', act: next}]});
      } else {
        S.push({key: 'recall', kind: 'mid', icon: 'agenda', two: true, dot: true, k: 'בוא ניזכר רגע מה היה בסבב הקודם.', p: 'זה מה שסיכמת ושלחת.', box,
          buttons: [{label: 'אוקיי, נזכרתי', main: true, act: next}, {label: 'דלג', act: next}]});
      }
      // 3 · what came back
      S.push({key: 'back', kind: 'mid', icon: 'eraser', two: true, dot: true, k: newcomer ? `אחרי שראינו מה ${first(prevName)} ${gp('עשה', 'עשתה')},` : 'אז אחרי שרעננו את הזיכרון,', p: `הנה מה שחזר מ${accFirst}...`,
        box: <Rich text={feedback}/>, buttons: [{label: 'הבנתי', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
      // 4 · what changed (only when the brief changed)
      if (changes.length) S.push({key: 'changes', kind: 'mid', icon: 'preview', two: true, dot: true, k: 'ויש גם כמה עדכונים בבריף.', p: 'אז בוא נראה מה השתנה',
        box: <Rich text={changesText}/>, buttons: [{label: 'סבבה, הלאה', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
      // 5 · the task now
      const withWho = coworkers.length ? `\n\nהפעם ${g('אתה עובד', 'את עובדת')} עם ${coworkers.join(' ו')}.` : '';
      const ask = newcomer ? ` אם יש שאלה על מה שנעשה בסבב הקודם, ${prevName} ${gp('זמין', 'זמינה')} בצ׳אט.` : '';
      S.push({key: 'task', kind: 'mid', icon: 'target', two: true, dot: true, k: 'יופי, אנחנו בקצב טוב!', p: newcomer ? 'עכשיו נעבור למשימה שלך.' : 'אז זו המשימה שלך הפעם.',
        box: <Rich text={`**המשימה בסבב הזה:** ${myTask}${withWho}${ask}`}/>, buttons: [{label: 'אפשר להמשיך', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
    } else {
      // round 1 · background → guidelines → deliverables → files → details
      S.push({key: 'background', kind: 'mid', icon: 'document', two: true, dot: true, k: `הנושא של הבריף הוא: ${b.title}`, p: 'וזה בגדול הרקע למהלך',
        box: <Rich text={(combined ? `**הבריף משולב:** ${role && /סטודיו|טיפול|מושיין|דיגיטל/.test(role) ? 'הקריאייטיב עובד עליו לפניך.' : 'הסטודיו ימשיך אחריך.'}\n\n` : '') + (b.background || '—')}/>,
        buttons: [{label: 'אוקיי, קראתי', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
      S.push({key: 'guidelines', kind: 'mid', icon: 'idea', dot: true, k: `${g('אתה', 'את')} בטח רוצה לדעת,`, p: ` מה ${g('אתה צריך', 'את צריכה')} לעשות בדיוק.`,
        box: <Rich text={`**ההנחיות ${g('אליך', 'אלייך')} הן:** ${myTask}`}/>, buttons: [{label: 'סבבה, הבנתי', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
      S.push({key: 'deliverables', kind: 'mid', icon: 'snowball', dot: true, k: `אחלה, אז מה ${accFirst} ${accShe ? 'מבקשת' : 'מבקש'}`, p: ' לקבל בסיום ומתי?',
        box: <Rich text={`**התוצרים הנדרשים הם:** ${b.deliverables || '—'}\n\n**למתי:** מועד ההגשה נקבע ${dueText}.`}/>, buttons: [{label: 'אפשר להמשיך', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
      if (links.length) S.push({key: 'files', kind: 'mid', icon: 'folder', two: true, dot: true, k: 'לפני שמסיימים, הנה הקבצים שצורפו לבריף', p: `וגם כמה פרטים שחשוב ש${g('תדע', 'תדעי')}...`,
        box: <><Rich text="אלה הקבצים והקישורים שצורפו לבריף:"/><Files links={links}/></>, buttons: [{label: 'נעבור הלאה', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
      const team = [`ניהול לקוח: ${accountName}`, `הטראפיק: ${trafficName}`, ...others].join(' · ');
      const details = [
        iApprove ? `**${g('שים', 'שימי')} לב, ${g('אתה גם המאשר', 'את גם המאשרת')} של ה${approveWhat}.** נודיע לך כשיגיע הזמן.` : '',
        `**מי עוד בצוות הבריף?** ${team}`,
        approvers.length ? `**מי צריך לאשר את התוצרים?** ${approvers.join(' · ')}` : '',
      ].filter(Boolean).join('\n\n');
      S.push({key: 'details', kind: 'mid', icon: 'writing', two: true, dot: true, k: 'ודבר אחרון, כמה פרטים בבריף', p: 'שחשוב לשים אליהם לב.',
        box: <Rich text={details}/>, buttons: [{label: 'טוב, הבנתי', main: true, act: next}, {label: 'רגע, בוא נחזור', act: prev}]});
    }
    // end · what now
    const startLabel = status === 'working' && !pending ? 'להמשיך לעבוד' : 'להתחיל עבודה';
    S.push({key: 'end', kind: 'end', icon: 'drum', dot: true, k: 'טדאאאאאאאם... הגענו לסוף.', p: `מה ${g('תרצה', 'תרצי')} לעשות עכשיו?`,
      buttons: [{label: startLabel, main: true, act: finish(pending ? onAckStart : status === 'waiting' ? onStart : undefined)}, {label: 'כלום, לצאת', act: finish(pending ? onAck : undefined)},
        {label: 'לעבור לצ’אט', act: onChat}, {label: 'לחזור אחורה', act: prev}].map((x, i, a) => urgency === 'passed' && i === 2 ? {label: 'לכתוב ל' + trFirst, act: onChat} : x)});
    S.push({key: 'bye', kind: 'bye', icon: bye[0], k: `בטח ${myName},`, p: ' ' + bye[1], buttons: []});
    return S;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b, role, memberId, mode, showHistory, pending, status]);

  const idxRef = useRef(0); idxRef.current = idx;
  // titles never wrap: one line if it fits, otherwise the black and the purple part each get a line,
  // and a line that is still too wide gets a slightly smaller font
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [split, setSplit] = useState<string | null>(null);
  const s = screens[Math.min(idx, screens.length - 1)];
  const two = !!s.two || split === s.key;
  useLayoutEffect(() => {
    const el = titleRef.current; if (!el) return;
    el.querySelectorAll<HTMLElement>('span').forEach(x => {x.style.fontSize = '';});
    if (!two) {if (el.scrollWidth > el.clientWidth + 1) setSplit(s.key); return;}
    el.querySelectorAll<HTMLElement>(':scope > span').forEach(x => {const w = x.scrollWidth, max = el.clientWidth; if (w > max + 1) x.style.fontSize = Math.max(14, Math.floor(20 * max / w * 10) / 10) + 'px';});
  }, [s.key, two, s.k, s.p]);
  const dotted = screens.filter(x => x.dot);
  const dotNo = s.dot ? dotted.indexOf(s) + 1 : s.key === 'history' ? dotted.findIndex(x => x.key === 'recall') + 1 : 0;

  return <div className="brief-wizard-layer task-wizard-layer" onMouseDown={e => {if (e.target === e.currentTarget) onClose();}}>
    <div className={'summary-wizard brief-wizard task-wizard is-' + s.kind + ' is-' + s.key + (two ? ' is-two' : '')} role="dialog" aria-modal="true" aria-label={'כרטיס משימה · ' + b.title}
      onKeyDown={e => {if (e.key === 'Escape') {e.stopPropagation(); onClose();}}}>
      {s.kind !== 'bye' && <button type="button" className="wz-close" aria-label="סגירת כרטיס המשימה" onClick={onClose}><AnimatedIcon name="x" size={20} stroke={1.45}/></button>}
      {s.kind !== 'bye' && <WizardTools onStart={screens.length > 1 ? () => {setDir(-1); setIdx(0);} : undefined} onForm={onForm} formLabel="קריאה כטופס"/>}
      {dotNo > 0 && mode !== 'update' && <Dots current={dotNo} total={dotted.length}/>}
      <div key={s.key} className={'wz-stage tw-stage ' + (dir > 0 ? 'is-fwd' : 'is-back')}>
        <div className="tw-art"><img src={'/task-icons/' + s.icon + '.svg'} alt="" aria-hidden="true"/></div>
        <h2 ref={titleRef} className={'tw-title' + (two ? ' is-lines' : '')}><span>{s.k}</span>{two ? null : ' '}<span className="tw-accent">{s.p.trim()}</span></h2>
        {s.box && <div className="tw-box"><div className="tw-box-scroll">{s.box}</div></div>}
        {s.buttons.length > 0 && <div className={'tw-actions n' + s.buttons.length}>{s.buttons.map(x => <button key={x.label} type="button" className={'wz-btn ' + (x.main ? 'is-main' : 'is-soft')} onClick={x.act}>{x.label}</button>)}</div>}
      </div>
    </div>
  </div>;
}
