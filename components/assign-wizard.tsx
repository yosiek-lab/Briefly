'use client';
// Briefly · the traffic's team-assignment wizard (Figma: "אשף שיבוץ הצוות של הטראפיק", scenarios 1–10).
// One card, screen after screen: opening → the brief in short → anything missing? → the roles →
// for every role: who does it (list · their briefs) → where it sits in their list → summary → farewell.
import {Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent} from 'react';
import {createPortal} from 'react-dom';
import {WizardTools} from './wizard-tools';
import {AnimatedIcon} from '@/components/AnimatedIcon';
import UserAvatar from '@/components/user-avatar';
import {addressesAsFemale, isFemaleName, USERS, briefAccount, memberUser, memberBriefs, memberStatus, displayBriefNumber, departmentMembers, userActive, ROLE_GROUPS, customFieldText, briefTraffic, type Brief, type DemoState, type Member, type UserId} from '@/lib/briefly';
import {PLAN_DAYS, memberQueue, memberPlanDay, dateForPlanDay, planDay, type TeamPlacement, type MemberPlacement} from '@/lib/work-planning';

export type AssignTab = {key: string; role: string; approval: boolean; informed?: boolean; label: string};
type Btn = {label: string; main?: boolean; off?: boolean; act: () => void};
type Kind = 'open' | 'mid' | 'team' | 'people' | 'queue' | 'place' | 'bye';
/** Figma card coordinates (631×452): art [file in /assign-icons, width, top, height?], title top, plain text top, box [top, height], buttons top. */
type Lay = {art?: [string, number, number, number?]; title: number; text?: number; box?: [number, number]; btn?: number};
type Screen = {key: string; kind: Kind; icon?: string; k: string; p: string; two?: boolean; urgent?: boolean; box?: ReactNode; body?: ReactNode; text?: string; lay?: Lay; buttons: Btn[]};

const first = (name: string) => (name || '').trim().split(' ')[0];
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const pad = (n: number) => String(n).padStart(2, '0');
const dm = (iso: string) => {const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso); return isNaN(d.getTime()) ? iso : `${d.getDate()}.${d.getMonth() + 1}`;};
const shortRole = (label: string) => label.replace(/^מנהל(ת)?\s+(ה)?/, 'מ. ');
const DEPT: Record<string, string> = {creative: 'קריאייטיב', studio: 'סטודיו', combined: 'משולב'};
const INFORMED_TEXT = 'איש הצוות יקבל את הבריף ואת העדכונים שלו לידיעה, בלי משימה ובלי אישור.';
const absenceLabel = (type: string) => type === 'חופשה' ? 'בחופש' : type === 'יום צילום' ? 'ביום צילום' : type || 'לא זמין';
const absenceClass = (type: string) => type === 'חופשה' ? 'vacation' : type === 'יום צילום' ? 'shoot' : type === 'מחלה' ? 'sick' : 'away';

function Rich({text}: {text: string}) {
  return <>{text.split(/\n{2,}/).map((para, i) => <p key={i}>{para.split('\n').map((line, j) => <span key={j}>{j > 0 && <br/>}{line.split(/(\*\*[^*]+\*\*)/).map((part, k) => part.startsWith('**') ? <strong key={k}>{part.slice(2, -2)}</strong> : <span key={k}>{part}</span>)}</span>)}</p>)}</>;
}
function Dots({current, total}: {current: number; total: number}) {
  return <div className="tw-dots" aria-label={`שלב ${current} מתוך ${total}`}>{Array.from({length: total}, (_, i) => <span key={i} className={i + 1 === current ? 'is-on' : ''}>{i + 1}</span>)}</div>;
}
function SwapIcon() {
  return <svg viewBox="0 0 29 29" aria-hidden="true"><circle cx="14.5" cy="14.5" r="13.6" fill="#fff" stroke="#8B7CF6" strokeWidth=".8"/><path d="M8.5 11.5h11.5l-3-3M20.5 17.5H9l3 3" fill="none" stroke="#8B7CF6" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function InfoIcon() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.4"/><path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><circle cx="8" cy="4.9" r=".85" fill="currentColor"/></svg>;
}

export type AssignWizardProps = {
  brief: Brief; data: DemoState; actor: UserId; tabs: AssignTab[]; roleLabel: (r: string) => string; now?: Date;
  onClose: () => void; onForm?: () => void;
  onApprove: (assign: Record<string, string>, plans: TeamPlacement) => void;
  onReturn: (note: string) => void;
  onParallel: (assign: Record<string, string>, plans: TeamPlacement, note: string) => void;
  onWait: (assign: Record<string, string>, plans: TeamPlacement, note: string) => void;
  onDraft: (assign: Record<string, string> | null, plans: TeamPlacement) => void;
};

export default function AssignWizard(props: AssignWizardProps) {
  const {brief: b, data, actor, tabs, onClose, onForm, onApprove, onReturn, onParallel, onWait, onDraft} = props;
  const now = props.now || new Date();
  const meName = USERS[actor]?.full || '';
  const she = addressesAsFemale(meName, actor);
  const g = (m: string, f: string) => she ? f : m;
  const accName = USERS[briefAccount(b)]?.full || 'ניהול הלקוח';
  const accFirst = first(accName), accShe = isFemaleName(accName);
  const ga = (m: string, f: string) => accShe ? f : m;
  const combined = b.department === 'combined';
  const draft = b.trafficDraft;
  const resubmitted = !!b.completionRequest?.resubmittedAt;
  const member = (id?: string) => data.members.find(m => m.id === id);
  const nameOf = (id?: string) => member(id)?.name || USERS[id as UserId]?.full || '';
  const exec = (t: AssignTab) => !t.approval && !t.informed;
  const duty = (t: AssignTab) => t.approval ? 'לאישור' : t.informed ? 'לידיעה' : 'לביצוע';
  const keyOf = (t: AssignTab) => t.approval ? 'approval:' + t.role : t.informed ? 'informed:' + t.role : t.role;

  // ---------- the team so far: a saved draft, else the previous round's people, else what the brief already holds ----------
  const initial = useMemo(() => {
    if (draft) return {assign: {...draft.assign}, plans: {...draft.plans} as TeamPlacement, from: 'draft' as const};
    const assign: Record<string, string> = {...b.assignees, ...Object.fromEntries(Object.entries(b.approverAssignments || {}).map(([r, id]) => ['approval:' + r, id])), ...Object.fromEntries(Object.entries(b.informedAssignments || {}).map(([r, id]) => ['informed:' + r, id])), ...(b.approvers?.includes('טראפיק') ? {'approval:טראפיק': briefTraffic(b)} : {})};
    let from: 'brief' | 'previous' | null = Object.keys(b.assignees).length ? 'brief' : null;
    if (b.round > 1) {
      const rounds = [...(b.completionHistory || [])].sort((x, y) => y.round - x.round);
      for (const r of b.roles) if (!assign[r]) {const prev = rounds.flatMap(c => c.memberSummaries || []).find(s => s.role === r && s.memberId); if (prev?.memberId && member(prev.memberId)) {assign[r] = prev.memberId; from = 'previous';}}
    }
    return {assign, plans: {} as TeamPlacement, from};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [assign, setAssign] = useState<Record<string, string>>(initial.assign);
  const [plans, setPlans] = useState<TeamPlacement>(initial.plans);
  const [note, setNote] = useState(draft?.note || '');
  const [noteOn, setNoteOn] = useState(!!draft?.note);
  const [stack, setStack] = useState<string[]>(['open']);
  const [dir, setDir] = useState(1);
  const [chosen, setChosen] = useState<Record<string, string | undefined>>({});
  const [day, setDay] = useState<string>('');
  const [onlyMine, setOnlyMine] = useState(false);
  const closing = useRef<number | null>(null);
  useEffect(() => () => {if (closing.current) window.clearTimeout(closing.current);}, []);
  const cur = stack[stack.length - 1];
  const push = (key: string) => {setDir(1); setDay(''); setStack(s => [...s, key]);};
  const back = () => {setDir(-1); setDay(''); setStack(s => s.length > 1 ? s.slice(0, -1) : s);};
  const touched = JSON.stringify(assign) !== JSON.stringify(initial.assign) || JSON.stringify(plans) !== JSON.stringify(initial.plans);
  const assignedNames = tabs.filter(t => assign[keyOf(t)] && (!exec(t) || plans[assign[keyOf(t)]])).map(t => `${first(nameOf(assign[keyOf(t)]))} (${shortRole(t.label.replace(/ - .*$/, ''))})`);
  const finish = (variant: string, act?: () => void) => {setDir(1); setStack(s => [...s, 'bye:' + variant]); closing.current = window.setTimeout(() => {if (act) act(); else onClose();}, 1900);};
  const tryClose = () => {if (cur.startsWith('bye')) return; if (touched && assignedNames.length && cur !== 'leave') push('leave'); else onClose();};

  const nextStep = (a: Record<string, string>, p: TeamPlacement) => {
    for (const t of tabs) {const id = a[keyOf(t)]; if (!id) return 'people:' + t.key; if (exec(t) && !p[id]) return 'place:' + t.key;}
    return 'summary';
  };
  const pick = (t: AssignTab, id: string) => {
    const a = {...assign, [keyOf(t)]: id};
    setAssign(a);
    if (exec(t)) {setDir(1); setDay(''); setStack(s => [...s.filter(x => !x.startsWith('away:')), 'place:' + t.key]);}
    else backToTeam();
  };
  // after someone is assigned (and placed), back to the circles, now with their photo
  const backToTeam = () => {setDir(-1); setDay(''); setStack(s => {const i = Math.max(s.lastIndexOf('roles'), s.lastIndexOf('summary')); return i >= 0 ? s.slice(0, i + 1) : [...s, 'roles'];});};

  // ---------- time of day ----------
  const hour = now.getHours();
  const greet: [string, string] = hour < 12 ? ['בוקר טוב ' + first(meName) + '!', 'sun'] : hour >= 18 ? ['ערב טוב ' + first(meName) + '!', 'night'] : ['היי ' + first(meName) + '!', 'balloon'];

  // ---------- deadline ----------
  const due = new Date(b.deadline);
  const validDue = !isNaN(due.getTime());
  const dayDiff = validDue ? Math.round((new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5) : 99;
  const passed = validDue && due.getTime() < now.getTime();
  const dueLine = validDue ? `הגשה ${DAYS[due.getDay()]} ${due.getDate()}.${due.getMonth() + 1} · ${pad(due.getHours())}:${pad(due.getMinutes())}` : 'מועד ההגשה טרם נקבע';
  const deadlineDay = validDue ? b.deadline.slice(0, 10) : '';

  // ---------- people ----------
  const allowed = departmentMembers(b.department);
  const peopleFor = (t: AssignTab) => data.members.filter(m => m.role === t.role && userActive(memberUser(m.id)) && (t.approval || t.informed || !allowed || allowed.includes(m.id)));
  const away = (m: Member) => m.absences.find(a => deadlineDay && a.from <= deadlineDay && a.to >= deadlineDay);
  const chip = (m: Member) => {const a = away(m); return a ? {label: absenceLabel(a.type), cls: absenceClass(a.type)} : !m.active ? {label: absenceLabel(m.reason), cls: absenceClass(m.reason)} : {label: 'פעיל', cls: 'active'};};
  const approvals = (id: string) => data.briefs.filter(x => x.stage === 'active' && !x.splitIds?.length && Object.values(x.approverAssignments || {}).includes(id)).length;
  const countText = (t: AssignTab, id: string) => {const n = t.approval ? approvals(id) : memberBriefs(data, id).length; const word = t.approval ? 'לאישור' : 'פעילים'; return n === 1 ? `בריף 1 ${t.approval ? 'לאישור' : 'פעיל'}` : `${n} בריפים ${word}`;};
  const heShe = (id?: string) => isFemaleName(nameOf(id));

  // ---------- dots: the planned path, fixed when the wizard opens ----------
  const dotKeys = useMemo(() => {
    const k = ['open', 'paper'];
    if (b.round > 1 || (draft && resubmitted)) k.push('changes');
    k.push('check'); if (combined) k.push('split'); k.push('roles');
    for (const t of tabs) {const id = initial.assign[keyOf(t)]; if (!id) k.push('people:' + t.key); if (exec(t) && !(id && initial.plans[id])) k.push('place:' + t.key);}
    k.push('summary');
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dotFor = (key: string) => {
    if (key === 'full') return 'paper';
    if (key === 'write' || key === 'meanwhile') return 'check';
    if (key === 'recap' || key === 'golive' || key === 'leave') return 'summary';
    const m = key.match(/^(?:queue|away):(.+):[^:]+$/); if (m) return 'people:' + m[1];
    return key;
  };
  const lastDot = useRef(1);

  // ---------- the drag in the placement screen ----------
  const listRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{x: number; y: number; ox: number; oy: number; w: number; h: number; active: boolean; sx: number; sy: number} | null>(null);
  const [hover, setHover] = useState<MemberPlacement | null>(null);
  const dragRef = useRef(drag); dragRef.current = drag;
  const hoverRef = useRef(hover); hoverRef.current = hover;
  const placeTab = cur.startsWith('place:') ? tabs.find(t => 'place:' + t.key === cur) : undefined;
  const placeMember = placeTab ? assign[keyOf(placeTab)] : undefined;
  const queues = useMemo(() => placeMember ? Object.fromEntries(PLAN_DAYS.map(d => [d, memberQueue(data, placeMember, d).filter(x => x.id !== b.id)])) as Record<string, Brief[]> : {}, [placeMember, data, b.id]);
  const placed = placeMember ? plans[placeMember] : undefined;
  const placeDay = day || (placed ? planDay(placed.date) : PLAN_DAYS[0]);
  const dayRef = useRef(placeDay); dayRef.current = placeDay;
  const tabDwell = useRef<{day: string; t: number}>({day: '', t: 0});
  const findSpot = (x: number, y: number) => {
    const tabsEl = listRef.current?.parentElement?.querySelectorAll<HTMLElement>('[data-day-tab]');
    let onTab = false;
    for (const el of tabsEl ? [...tabsEl] : []) {const r = el.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top - 4 && y <= r.bottom + 4) {onTab = true; const d = el.dataset.dayTab!; if (d !== dayRef.current && tabDwell.current.day !== d) {window.clearTimeout(tabDwell.current.t); tabDwell.current = {day: d, t: window.setTimeout(() => {setDay(d); setHover({date: dateForPlanDay(d), beforeId: undefined});}, 650)};} return;}}
    if (!onTab) {window.clearTimeout(tabDwell.current.t); tabDwell.current = {day: '', t: 0};}
    const list = listRef.current; if (!list) return;
    const r = list.getBoundingClientRect();
    if (x < r.left - 40 || x > r.right + 40 || y < r.top - 30 || y > r.bottom + 30) {setHover(null); return;}
    const rows = [...list.querySelectorAll<HTMLElement>('[data-q]')];
    const before = rows.find(el => {const rr = el.getBoundingClientRect(); return y < rr.top + rr.height / 2;});
    setHover({date: dateForPlanDay(dayRef.current), beforeId: before ? Number(before.dataset.q) : undefined});
  };
  const startDrag = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return; e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    setDrag({x: r.left, y: r.top, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height, active: false, sx: e.clientX, sy: e.clientY});
  };
  const dragging = !!drag;
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {const d = dragRef.current; if (!d) return; e.preventDefault(); const active = d.active || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4; setDrag({...d, x: e.clientX - d.ox, y: e.clientY - d.oy, active}); if (active) findSpot(e.clientX, e.clientY);};
    const up = () => {const d = dragRef.current, h = hoverRef.current; if (d?.active && h && placeMember) setPlans(p => ({...p, [placeMember]: h})); else if (d && !d.active && placeMember && !plans[placeMember]) setPlans(p => ({...p, [placeMember]: {date: dateForPlanDay(dayRef.current)}})); setDrag(null); setHover(null);};
    let frame = 0;
    const scroll = () => {const d = dragRef.current, list = listRef.current; if (d?.active && list) {const r = list.getBoundingClientRect(), y = d.y + d.oy; const v = y < r.top + 26 ? -6 : y > r.bottom - 26 && y < r.bottom + 30 ? 6 : 0; if (v) list.scrollTop += v;} frame = requestAnimationFrame(scroll);};
    frame = requestAnimationFrame(scroll);
    window.addEventListener('pointermove', move, {passive: false}); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => {cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging, placeMember]);

  // ---------- one row of someone's list ----------
  const qRow = (x: Brief, n: number, id: string) => <div key={x.id} data-q={x.id} className={'aw-q ' + (x.frozen ? 'frozen' : memberStatus(x, id))}><span>{n} · {x.client} · {x.title}</span></div>;
  const incoming = (n: number, overlay = false) => <div className={'aw-q is-new' + (drag?.active && !overlay ? ' is-ghost' : '')} onPointerDown={overlay ? undefined : startDrag} role="button" tabIndex={overlay ? -1 : 0} aria-label={'גרירת הבריף ' + b.title + ' לרשימה'}
    onKeyDown={e => {if (!placeMember || !['ArrowUp', 'ArrowDown', 'Enter', ' '].includes(e.key)) return; e.preventDefault(); const rows = queues[placeDay] || []; const p = plans[placeMember]; const at = p && planDay(p.date) === placeDay ? (p.beforeId === undefined ? rows.length : rows.findIndex(r => r.id === p.beforeId)) : rows.length; const nx = e.key === 'ArrowUp' ? Math.max(0, at - 1) : e.key === 'ArrowDown' ? Math.min(rows.length, at + 1) : at; setPlans(q => ({...q, [placeMember]: {date: dateForPlanDay(placeDay), beforeId: rows[nx]?.id}}));}}>
    <span>{n ? n + ' · ' : ''}{b.client} · {b.title}{b.round > 1 ? ' · סבב ' + b.round : ''} · <em>כאן</em></span><i aria-hidden="true">⋮⋮</i></div>;
  const dayTabs = (id: string, counts: (d: string) => number, sel: string, onSel: (d: string) => void) => <div className="aw-days" role="tablist">{PLAN_DAYS.map(d => <button key={d} type="button" role="tab" data-day-tab={d} aria-selected={d === sel} className={d === sel ? 'is-on' : ''} onClick={() => onSel(d)}>{d} · {counts(d)}</button>)}</div>;

  const screens = useMemo(() => {
    const S: Record<string, Screen> = {};
    const rounds = b.round > 1;
    // 1 · opening
    let p = `${accFirst} ${ga('שלח', 'שלחה')} ${g('לך', 'לך')} בריף חדש לאישור.`, main = 'קדימה, נתחיל';
    if (draft && resubmitted) {p = `${accFirst} ${ga('השלים', 'השלימה')} את הפרטים בבריף ${b.title}.`; main = g('יאללה, בוא נראה', 'יאללה, בואי נראה');}
    else if (rounds) {p = `${accFirst} ${ga('שלח', 'שלחה')} את סבב ${b.round} של ${b.title}.`; main = g('יאללה, בוא נראה', 'יאללה, בואי נראה');}
    else if (draft) {p = `נמשיך מהמקום שעצרת ב${b.title}?`; main = 'כן, נמשיך';}
    const sunArt = (w: number, y: number): Lay['art'] => greet[1] === 'sun' ? ['sun', w, y] : ['task:' + greet[1], Math.round(w * .78), y + Math.round(w * .11)];
    const openLay: Lay = draft && resubmitted ? {art: sunArt(156, 79), title: 235, btn: 319} : rounds ? {art: sunArt(152, 94), title: 246, btn: 336} : {art: sunArt(116, 92), title: 239, btn: 329};
    S.open = {key: 'open', kind: 'open', lay: openLay, k: greet[0], p, two: true, buttons: [{label: main, main: true, act: () => push('paper')}, {label: 'בעצם, לא עכשיו', act: onClose}]};
    // 2 · the brief in short
    const afterPaper = rounds || (draft && resubmitted) ? 'changes' : 'check';
    // tight = due today or on the next working day (a Sunday deadline seen on Thursday/Friday counts as tomorrow)
    const workDaysLeft = (() => {if (!validDue) return 99; let n = 0; const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); for (let i = 0; i < Math.min(dayDiff, 30); i++) {d.setDate(d.getDate() + 1); if (d.getDay() !== 5 && d.getDay() !== 6) n++;} return n;})();
    const tight = validDue && (passed || workDaysLeft <= 1);
    const whenShort = validDue ? `${passed ? 'עבר' : dayDiff === 0 ? 'היום' : workDaysLeft === 1 ? 'מחר' : DAYS[due.getDay()] + ' ' + due.getDate() + '.' + (due.getMonth() + 1)} · ${pad(due.getHours())}:${pad(due.getMinutes())}` : 'טרם נקבע';
    S.paper = tight
      ? {key: 'paper', kind: 'mid', two: true, lay: {art: ['paper', 78, 64], title: 147, box: [221, 136], btn: 386}, k: `מה ${accFirst} ${ga('ביקש', 'ביקשה')}?`, p: `${b.client} · ${b.title}`,
        box: <><p><strong>מה צריך:</strong> {b.deliverables || '—'}<br/><strong>מועד ההגשה:</strong> <em className="aw-red">{whenShort}</em><br/><strong>צוות:</strong> {DEPT[b.department] || b.department}</p><p><strong>הרקע והמשימה:</strong> {b.background || '—'}</p></>,
        buttons: [{label: 'ברור, נמשיך', main: true, act: () => push(afterPaper)}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]}
      : {key: 'paper', kind: 'mid', two: true, lay: {title: 69, box: [141, 216], btn: 386}, k: `${b.client} · ${b.title}`, p: `בריף ${DEPT[b.department] || b.department} · ${dueLine}`,
      box: <Rich text={`**הרקע והמשימה:** ${b.background || '—'}\n\n**תוצרים נדרשים:** ${b.deliverables || '—'}`}/>,
      buttons: [{label: 'ברור, נמשיך', main: true, act: () => push(afterPaper)}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    const custom = customFieldText(b.customValues);
    const links = (b.materials || '').split('\n').map(s => s.trim()).filter(Boolean);
    S.full = {key: 'full', kind: 'mid', icon: 'document', two: true, k: `בריף ${displayBriefNumber(b)} · סבב ${b.round}`, p: `כל מה ש${accFirst} ${ga('כתב', 'כתבה')} בבריף.`,
      box: <Rich text={[`**הרקע והמשימה:** ${b.background || '—'}`, ...b.roles.filter(r => b.roleTasks?.[r]).map(r => `**הנחיות ל${props.roleLabel(r)}:** ${b.roleTasks[r]}`), `**תוצרים נדרשים:** ${b.deliverables || '—'}`, custom ? `**פרטים נוספים:** ${custom}` : '', `**קישורים וחומרים:** ${links.length ? links.join('\n') : 'לא צורפו חומרים.'}`].filter(Boolean).join('\n\n')}/>,
      buttons: [{label: 'חזרה לתקציר', main: true, act: back}]};
    // what changed since the last round / what the account completed
    const prevFeedback = (b.feedback || b.revision?.feedback || '').trim();
    const prevSummary = (b.previousSummary || '').split('\n').filter((l, i) => !(i === 0 && /^סיכום סבב/.test(l))).join('\n').trim();
    const recall = [prevSummary ? `**סיכום סבב ${b.round - 1}**\n${prevSummary}` : ''].filter(Boolean).join('\n\n') || 'לא נשמר סיכום לסבב הקודם.';
    S.changes = draft && resubmitted
      ? {key: 'changes', kind: 'mid', two: true, lay: {art: ['doc-search', 65, 68, 67], title: 147, box: [221, 136], btn: 386}, k: 'מה השתנה?', p: `זה מה ש${accFirst} ${ga('השלים', 'השלימה')}.`, box: <Rich text={`**ביקשת להשלים:** ${b.completionRequest?.text || draft.note || '—'}\n\n**הרקע עכשיו:** ${b.background || '—'}`}/>, buttons: [{label: 'ברור, נמשיך', main: true, act: () => push('check')}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]}
      : {key: 'changes', kind: 'mid', two: true, lay: {art: ['doc-search', 65, 68, 67], title: 147, box: [221, 136], btn: 386}, k: 'לפני שממשיכים לשיבוץ', p: `${g('בוא', 'בואי')} ניזכר מה היה בסבב הקודם.`, box: <Rich text={recall}/>, buttons: [{label: 'ברור, נמשיך', main: true, act: () => push('check')}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    // 3 · anything missing?
    const toTeam = combined ? 'split' : 'roles';
    S.check = {key: 'check', kind: 'open', lay: {art: ['research', 101, 130, 100], title: 253, btn: 339}, k: 'הכול ברור, או שחסר משהו?', p: `אפשר לבקש מ${accFirst} השלמות לפני שמשבצים.`, two: true,
      buttons: [{label: 'ברור, משבצים', main: true, act: () => {setNoteOn(false); push(toTeam);}}, {label: 'חסר משהו', act: () => {if (!note && passed) setNote('מועד ההגשה עבר. אפשר לעדכן מועד חדש?'); push('write');}}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    S.write = {key: 'write', kind: 'mid', two: true, lay: {art: ['writing', 100, 41], title: 147, box: [221, 148], btn: 389}, k: 'מה חסר כדי להתקדם?', p: `ההבהרות יישלחו ל${accFirst}.`,
      box: <textarea className="aw-note" value={note} autoFocus onChange={e => setNote(e.target.value)} placeholder={g('כתוב', 'כתבי') + ' אילו פרטים צריך להשלים…'} aria-label="מה חסר כדי להתקדם"/>,
      buttons: [{label: 'כתבתי, נמשיך', main: true, off: !note.trim(), act: () => push('meanwhile')}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    S.meanwhile = {key: 'meanwhile', kind: 'open', lay: {art: ['hourglass', 92, 112], title: 224, btn: 309}, k: 'בינתיים, לשבץ כבר את הצוות?', p: `או לחכות ש${accFirst} ${ga('ישלים', 'תשלים')}?`, two: true,
      buttons: [{label: 'כן, משבצים', main: true, act: () => {setNoteOn(true); push(toTeam);}}, {label: 'נחכה להשלמות', act: () => finish('returned', () => onReturn(note))}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    // combined brief
    S.split = {key: 'split', kind: 'open', two: true, lay: {art: ['data-transfer', 86, 115, 64], title: 203, text: 269, btn: 333}, k: 'זה בריף משולב.', p: 'אחרי האישור הוא יתפצל לשני בריפים.',
      text: ROLE_GROUPS.map(gr => {const r = b.roles.filter(x => gr.roles.includes(x)).map(props.roleLabel); return `${gr.label}: ${r.length > 1 ? r.slice(0, -1).join(', ') + ' ו' + r.at(-1) : r[0] || 'לא נבחרו תפקידים'}`;}).join('\n'),
      buttons: [{label: 'הבנתי, משבצים', main: true, act: () => push('roles')}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    // 4 · the roles · 9 · summary (same circles)
    const circles = (filled: boolean) => <div className={'aw-circles n' + Math.min(tabs.length, 7)}>{tabs.map(t => {const id = assign[keyOf(t)]; const ok = id && (!exec(t) || plans[id]);
      return <button key={t.key} type="button" className={'aw-circle' + (id ? ' is-filled' : '')} onClick={() => push('people:' + t.key)} aria-label={(id ? 'החלפת ' : 'שיבוץ ') + t.label}>
        <span className="aw-ring">{id ? <UserAvatar id={memberUser(id)} name={nameOf(id)}/> : <img src="/task-icons/assign-add.svg" alt=""/>}</span>
        {id && <span className="aw-swap"><SwapIcon/></span>}
        <span className="aw-cap"><strong>{id ? nameOf(id) : shortRole(props.roleLabel(t.role))}</strong><small>{filled && !ok ? 'חסר מיקום' : duty(t)}</small></span>
      </button>;})}</div>;
    const pre = initial.from === 'draft' ? 'זה הצוות ששמרת,' : initial.from === 'previous' ? 'זה הצוות מהסבב הקודם,' : initial.from === 'brief' ? 'זה הצוות שעובד על הבריף,' : '';
    S.roles = {key: 'roles', kind: 'team', k: pre || 'יופי, אז אם הכל תקין עד כאן,', p: pre ? 'אפשר להחליף מי שצריך.' : 'אפשר לעבור לשיבוצים.', two: true, body: circles(false),
      buttons: [{label: 'אפשר להמשיך', main: true, act: () => push(nextStep(assign, plans))}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    const ready = tabs.every(t => {const id = assign[keyOf(t)]; return id && (!exec(t) || plans[id]);});
    S.summary = {key: 'summary', kind: 'team', two: true, k: combined ? `זהו ${first(meName)}, שני הצוותים מוכנים.` : `זהו ${first(meName)}, הצוות מוכן.`, p: combined ? `${g('תן', 'תני')} אישור והבריף יתפצל לשניים.` : `${g('תן', 'תני')} אישור ונשלח לכולם.`, body: circles(true),
      buttons: [{label: 'אפשר לאשר', main: true, off: !ready, act: () => noteOn && note.trim() ? push('golive') : finish(combined ? 'go2' : 'go', () => onApprove(assign, plans))}, {label: 'לצפות בסיכום', act: () => push('recap')}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    S.recap = {key: 'recap', kind: 'mid', icon: 'agenda', two: true, k: 'זה הצוות של הבריף,', p: 'וזה מה שכל אחד יקבל.',
      box: <Rich text={tabs.map(t => {const id = assign[keyOf(t)]; const pl = id ? plans[id] : undefined; const rank = pl && id ? (() => {const q = memberQueue(data, id, planDay(pl.date)).filter(x => x.id !== b.id); const i = pl.beforeId === undefined ? q.length : q.findIndex(x => x.id === pl.beforeId); return (i < 0 ? q.length : i) + 1;})() : 0;
        return `**${props.roleLabel(t.role)} ${duty(t)}:** ${id ? nameOf(id) : 'עוד לא שובץ'}${exec(t) && pl ? ` · ${planDay(pl.date) === 'בהמשך' ? 'בהמשך' : 'ל' + planDay(pl.date)}, מקום ${rank} ברשימה` : ''}`;}).join('\n') + (noteOn && note.trim() ? `\n\n**ביקשת מ${accFirst} להשלים:** ${note.trim()}` : '')}/>,
      buttons: [{label: 'אפשר לאשר', main: true, off: !ready, act: () => noteOn && note.trim() ? push('golive') : finish(combined ? 'go2' : 'go', () => onApprove(assign, plans))}, {label: 'חזרה', act: back}]};
    S.golive = {key: 'golive', kind: 'open', two: true, lay: {art: ['timer', 118, 111], title: 229, btn: 311}, k: 'הצוות משובץ.', p: 'להכניס כבר לעבודה, או לחכות להשלמות?',
      buttons: [{label: 'להכניס לעבודה', main: true, act: () => finish('parallel', () => onParallel(assign, plans, note))}, {label: 'נחכה להשלמות', act: () => finish('waited', () => onWait(assign, plans, note))}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
    S.leave = {key: 'leave', kind: 'open', two: true, lay: {art: ['shoe', 122, 66], title: 195, text: 261, btn: 325}, k: `לאן ${g('אתה הולך', 'את הולכת')}?!`, p: `לשמור את מה שכבר ${g('שיבצת', 'שיבצת')}?`,
      text: `${assignedNames.length > 1 ? assignedNames.slice(0, -1).join(', ') + ' ו' + assignedNames.at(-1) : assignedNames[0] || ''} כבר ${assignedNames.length > 1 ? 'שובצו' : heShe(Object.values(assign)[0]) ? 'שובצה' : 'שובץ'}.\nבפעם הבאה נמשיך מהמקום שעצרת.`,
      buttons: [{label: 'כן, לשמור', main: true, act: () => finish('saved', () => onDraft(assign, plans))}, {label: 'לא, למחוק', act: () => {if (draft) onDraft(null, {}); onClose();}}, {label: g('בוא נמשיך', 'בואי נמשיך'), act: back}]};

    // per role: who · their briefs · unavailable · where
    for (const t of tabs) {
      const people = peopleFor(t);
      const sel = chosen[t.key] ?? assign[keyOf(t)];
      const sm = member(sel);
      const guide = t.approval ? `**${props.roleLabel(t.role)} לאישור:** אישור התוצרים לפני המסירה ללקוח.` : t.informed ? `**${props.roleLabel(t.role)} לידיעה:** ${INFORMED_TEXT}` : `**הנחיות ל${props.roleLabel(t.role)}:** ${b.roleTasks?.[t.role] || b.background || '—'}`;
      const go = () => {if (sm) pick(t, sm.id);};
      S['people:' + t.key] = {key: 'people:' + t.key, kind: 'people', k: '', p: '',
        body: <><div className="aw-guide"><div className="aw-scroll"><Rich text={guide}/></div></div>
          <div className="aw-list" role="listbox" aria-label={'בחירת ' + t.label}><div className="aw-scroll">{people.length ? people.map(m => {const c = chip(m); return <div key={m.id} role="option" aria-selected={m.id === sel} tabIndex={0} className={'aw-person' + (m.id === sel ? ' is-on' : '')} onClick={() => setChosen(x => ({...x, [t.key]: m.id}))} onDoubleClick={() => {setChosen(x => ({...x, [t.key]: m.id})); pick(t, m.id);}} onKeyDown={e => {if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); setChosen(x => ({...x, [t.key]: m.id}));}}}>
            <UserAvatar id={memberUser(m.id)} name={m.name}/><span className="aw-name">{m.name}</span><span className="aw-count">{countText(t, m.id)}</span>
            <button type="button" className="aw-info" aria-label={'הבריפים של ' + m.name} onClick={e => {e.stopPropagation(); setChosen(x => ({...x, [t.key]: m.id})); push(`queue:${t.key}:${m.id}`);}}><InfoIcon/></button>
            <span className={'aw-chip ' + c.cls}>{c.label}</span></div>;}) : <p className="aw-empty">אין אנשי צוות זמינים לתפקיד הזה.</p>}</div></div></>,
        buttons: [{label: sm ? `מה המצב ${heShe(sm.id) ? 'שלה' : 'שלו'}?` : 'מה המצב?', off: !sm, act: () => sm && push(`queue:${t.key}:${sm.id}`)}, {label: sm ? `נשבץ את ${first(sm.name)}` : 'נשבץ', main: true, off: !sm, act: go}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
      for (const m of people) {
        const jobs = memberBriefs(data, m.id).filter(x => !onlyMine || briefTraffic(x) === actor);
        const byDay = (d: string) => jobs.filter(x => memberPlanDay(x, m.id) === d);
        const qd = day || PLAN_DAYS.find(d => byDay(d).length) || PLAN_DAYS[0];
        const rows = byDay(qd);
        S[`queue:${t.key}:${m.id}`] = {key: `queue:${t.key}:${m.id}`, kind: 'queue', k: `הבריפים של ${first(m.name)}`, p: countText(t, m.id),
          body: <><div className="aw-head"><UserAvatar id={memberUser(m.id)} name={m.name}/><div><strong>{`הבריפים של ${first(m.name)}`}</strong><small>{memberBriefs(data, m.id).length} בריפים פעילים</small></div></div>
            <button type="button" className="aw-filter" aria-pressed={onlyMine} onClick={() => setOnlyMine(v => !v)}>{onlyMine ? 'רק הבריפים שלי' : 'כל הבריפים'}</button>
            <div className="aw-board">{dayTabs(m.id, d => byDay(d).length, qd, setDay)}<div className="aw-rows"><div className="aw-scroll">{rows.length ? rows.map((x, i) => qRow(x, i + 1, m.id)) : <p className="aw-empty">אין בריפים מתוכננים ליום הזה.</p>}</div></div></div></>,
          buttons: [{label: `נשבץ את ${first(m.name)}`, main: true, act: () => {setChosen(x => ({...x, [t.key]: m.id})); pick(t, m.id);}}, {label: 'נחזור לרשימה', act: back}]};
      }
      if (exec(t)) {
        const id = assign[keyOf(t)];
        const mm = member(id);
        const pl = id ? plans[id] : undefined;
        const q = (d: string) => (placeTab?.key === t.key ? queues[d] : undefined) || [];
        const shown = hover || pl;
        const inDay = shown && planDay(shown.date) === placeDay;
        const rows = q(placeDay);
        const at = inDay ? (shown!.beforeId === undefined ? rows.length : Math.max(0, rows.findIndex(r => r.id === shown!.beforeId))) : -1;
        S['place:' + t.key] = {key: 'place:' + t.key, kind: 'place', k: `שיבוץ בריף ל${first(nameOf(id))}`, p: 'יש לגרור את הבריף ולמקם אותו ברשימה',
          body: <><div className="aw-head">{mm && <UserAvatar id={memberUser(mm.id)} name={mm.name}/>}<div><strong>{`שיבוץ בריף ל${first(nameOf(id))}`}</strong><small>יש לגרור את הבריף ולמקם אותו ברשימה</small></div></div>
            <div className="aw-source">{!pl && !hover ? incoming(0) : <p className="aw-placed">{pl ? `הבריף ממוקם ${planDay(pl.date) === 'בהמשך' ? 'בהמשך' : 'ל' + planDay(pl.date)} · אפשר לגרור אותו למקום אחר` : ''}</p>}</div>
            <div className="aw-board">{dayTabs(id || '', d => q(d).length + (shown && planDay(shown.date) === d ? 1 : 0), placeDay, setDay)}
              <div className="aw-rows" ref={listRef}><div className="aw-scroll">{rows.map((x, i) => <Fragment key={x.id}>{at === i && incoming(i + 1)}{qRow(x, i + 1 + (at >= 0 && at <= i ? 1 : 0), id || '')}</Fragment>)}{at === rows.length && incoming(rows.length + 1)}{!rows.length && at < 0 && <p className="aw-empty">אין בריפים ליום הזה · אפשר לגרור לכאן</p>}</div></div></div></>,
          buttons: [{label: 'קבעתי, נמשיך', main: true, off: !pl, act: backToTeam}, {label: g('רגע, בוא נחזור', 'רגע, בואי נחזור'), act: back}]};
      }
    }
    // farewells
    const byes: Record<string, [string, string, string]> = {
      go: ['kite', 'הבריף יצא לדרך.', 'שיהיה בהצלחה!'],
      go2: ['trophy', 'שני הבריפים יצאו לדרך.', 'שיהיה בהצלחה!'],
      returned: ['kite', `הבריף חזר ל${accFirst}.`, `נעדכן ${g('אותך', 'אותך')} כש${ga('יחזיר', 'תחזיר')} ${g('אליך', 'אלייך')}.`],
      parallel: ['trophy', 'הבריף יצא לדרך.', `ו${accFirst} כבר ${ga('בדרך', 'בדרך')} להשלים.`],
      waited: ['kite', `השיבוץ נשמר והבריף חזר ל${accFirst}.`, `נעדכן ${g('אותך', 'אותך')} כשיחזור.`],
      saved: ['kite', `שמרתי, נמשיך מתי ש${g('תרצה', 'תרצי')}.`, 'הבריף מחכה לך ברשימה.'],
    };
    for (const [v, [icon, k, pp]] of Object.entries(byes)) S['bye:' + v] = {key: 'bye:' + v, kind: 'bye', lay: {art: [icon, 150, 125], title: 275}, k, p: pp, two: true, buttons: []};
    return S;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b, data, assign, plans, note, noteOn, chosen, day, onlyMine, hover, drag?.active, placeDay, queues]);

  const s = screens[cur] || screens.open;
  const dk = dotFor(s.key);
  const di = dotKeys.indexOf(dk);
  if (di >= 0) lastDot.current = di + 1;
  const showDots = s.kind !== 'bye';

  // titles never wrap: one line if it fits, else two; a line still too wide gets a smaller font
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [split, setSplit] = useState<string | null>(null);
  const two = !!s.two || split === s.key;
  useLayoutEffect(() => {
    const el = titleRef.current; if (!el) return;
    el.querySelectorAll<HTMLElement>('span').forEach(x => {x.style.fontSize = '';});
    if (!two) {if (el.scrollWidth > el.clientWidth + 1) setSplit(s.key); return;}
    el.querySelectorAll<HTMLElement>(':scope > span').forEach(x => {const w = x.scrollWidth, max = el.clientWidth; if (w > max + 1) x.style.fontSize = Math.max(14, Math.floor(20 * max / w * 10) / 10) + 'px';});
  }, [s.key, two, s.k, s.p]);
  const titled = s.kind === 'open' || s.kind === 'mid' || s.kind === 'team' || s.kind === 'bye';

  return <div className="brief-wizard-layer task-wizard-layer assign-wizard-layer" onMouseDown={e => {if (e.target === e.currentTarget) tryClose();}}>
    <div className={'summary-wizard brief-wizard task-wizard assign-wizard is-' + s.kind + ' aw-s-' + s.key.split(':')[0] + (two ? ' is-two' : '')} role="dialog" aria-modal="true" aria-label={'שיבוץ צוות · ' + b.title}
      onKeyDown={e => {if (e.key === 'Escape') {e.stopPropagation(); tryClose();}}}>
      {s.kind !== 'bye' && <button type="button" className="wz-close" aria-label="סגירת אשף השיבוץ" onClick={tryClose}><AnimatedIcon name="x" size={20} stroke={1.45}/></button>}
      {s.kind !== 'bye' && <WizardTools onStart={stack.length > 1 ? () => {setDir(-1); setDay(''); setStack(['open']);} : undefined} onForm={onForm} formLabel="מילוי כטופס"/>}
      {showDots && <Dots current={lastDot.current} total={dotKeys.length}/>}
      <div key={s.key} className={'wz-stage tw-stage ' + (dir > 0 ? 'is-fwd' : 'is-back')}>
        {s.lay?.art ? <div className="tw-art aw-art" style={{top: s.lay.art[2], width: s.lay.art[1], height: s.lay.art[3] || s.lay.art[1], left: (631 - s.lay.art[1]) / 2}}><img src={(s.lay.art[0].startsWith('task:') ? '/task-icons/' + s.lay.art[0].slice(5) : '/assign-icons/' + s.lay.art[0]) + '.svg'} alt="" aria-hidden="true"/></div>
          : s.icon && <div className="tw-art"><img src={'/task-icons/' + s.icon + '.svg'} alt="" aria-hidden="true"/></div>}
        {titled && <h2 ref={titleRef} style={s.lay ? {top: s.lay.title} : undefined} className={'tw-title' + (two ? ' is-lines' : '')}><span>{s.k}</span>{two ? null : ' '}<span className={'tw-accent' + (s.urgent ? ' is-urgent' : '')}>{s.p.trim()}</span></h2>}
        {s.text && <p className="aw-text" style={s.lay?.text !== undefined ? {top: s.lay.text} : undefined}>{s.text}</p>}
        {s.box && <div className={'tw-box' + (s.key === 'write' ? ' is-write' : '')} style={s.lay?.box ? {top: s.lay.box[0], height: s.lay.box[1]} : undefined}>{s.key === 'write' ? s.box : <div className="tw-box-scroll">{s.box}</div>}</div>}
        {s.body}
        {s.buttons.length > 0 && <div className={'tw-actions n' + s.buttons.length} style={s.lay?.btn !== undefined ? {top: s.lay.btn} : undefined}>{s.buttons.map(x => <button key={x.label} type="button" disabled={x.off} className={'wz-btn ' + (x.main ? 'is-main' : 'is-soft')} onClick={x.act}>{x.label}</button>)}</div>}
      </div>
      {drag?.active && createPortal(<div className="assign-drag-overlay" dir="rtl" style={{left: drag.x, top: drag.y, width: drag.w, height: drag.h}}>{incoming(0, true)}</div>, document.body)}
    </div>
  </div>;
}
