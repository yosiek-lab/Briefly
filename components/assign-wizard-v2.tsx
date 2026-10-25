"use client";
// Traffic approve & assign wizard, Figma "אשף אישור ושיבוץ בריף · טראפיק" (B1-B11, Oct 2026).
// B1 details · B2 background + decision · B3 execution team · B4 approvers & informed · B5 pick a person
// · B6 their availability · B7/B8 place in their list · B9 team ready · B10 rocket · B11 quick fix (always today, top of the list).
import {Fragment, useEffect, useMemo, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent} from 'react';
import {createPortal} from 'react-dom';
import {WizardToolsV2, CalendarV2} from './wizard-tools-v2';
import DeadlinePicker from '@/components/deadline-picker';
import UserAvatar from '@/components/user-avatar';
import {addressesAsFemale, isFemaleName, USERS, briefAccount, memberUser, memberBriefs, memberStatus, displayBriefNumber, departmentMembers, userActive, briefTraffic, type Brief, type Member, type UserId} from '@/lib/briefly';
import {PLAN_DAYS, memberQueue, memberPlanDay, memberPlanDate, dateForPlanDay, planDay, type TeamPlacement, type MemberPlacement} from '@/lib/work-planning';
import {rowMeta, linkedIds} from '@/lib/row-meta';
import {CLIENT_LOGOS} from '@/lib/client-logos';
import type {AssignWizardProps, AssignTab} from './assign-wizard';

const first = (n: string) => (n || '').trim().split(' ')[0];
const ai = (s: string) => s.replace(/AI/g, 'AI‏');
const pad = (n: number) => String(n).padStart(2, '0');
const absence = (type: string) => type === 'חופשה' ? 'בחופש' : type === 'יום צילום' ? 'ביום צילום' : type || 'לא זמין';
const X = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>;
const Info = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden><circle cx="8" cy="8" r="6.6" stroke="currentColor" strokeWidth="1.2"/><path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><circle cx="8" cy="4.9" r=".8" fill="currentColor"/></svg>;
const Clock = () => <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden><circle cx="10" cy="10" r="7.5"/><path d="M10 6v4l2.5 1.5"/></svg>;
const Spark = () => <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden><circle cx="8" cy="8" r="7" fill="#8b7cf6"/><path d="M8 4.2l.9 2.5 2.5.9-2.5.9L8 11l-.9-2.5-2.5-.9 2.5-.9z" fill="#fff"/></svg>;

type Scr = 'b1' | 'b2' | 'note' | 'b3' | 'b4' | 'b9' | 'recap' | 'go' | 'quick' | `people:${string}` | `queue:${string}:${string}` | `place:${string}`;

export default function AssignWizardV2(props: AssignWizardProps) {
  const {brief: b, data, actor, tabs, onClose, onForm, onApprove, onReturn, onParallel} = props;
  const meName = USERS[actor]?.full || '', she = addressesAsFemale(meName, actor);
  const accName = USERS[briefAccount(b)]?.full || '';
  const meta = rowMeta(b), quick = !!meta.quickFix;
  const member = (id?: string) => data.members.find(m => m.id === id);
  const nameOf = (id?: string) => member(id)?.name || USERS[id as UserId]?.full || '';
  const exec = (t: AssignTab) => !t.approval && !t.informed;
  const keyOf = (t: AssignTab) => t.approval ? 'approval:' + t.role : t.informed ? 'informed:' + t.role : t.role;
  const label = (t: AssignTab) => b.roleLabels?.[t.role] || props.roleLabel(t.role);
  const duty = (t: AssignTab) => t.approval ? 'לאישור' : t.informed ? 'לידיעה' : 'לביצוע';

  const initial = useMemo(() => {
    const d = b.trafficDraft;
    if (d) return {assign: {...d.assign}, plans: {...d.plans} as TeamPlacement};
    return {assign: {...b.assignees, ...Object.fromEntries(Object.entries(b.approverAssignments || {}).map(([r, id]) => ['approval:' + r, id])), ...Object.fromEntries(Object.entries(b.informedAssignments || {}).map(([r, id]) => ['informed:' + r, id]))} as Record<string, string>, plans: {} as TeamPlacement};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [assign, setAssign] = useState(initial.assign);
  const [plans, setPlans] = useState<TeamPlacement>(initial.plans);
  const [stack, setStack] = useState<Scr[]>([quick ? 'quick' : 'b1']);
  const [note, setNote] = useState(''), [noteMode, setNoteMode] = useState<'return' | 'parallel'>('return');
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [day, setDay] = useState(''), [availOpen, setAvailOpen] = useState(true);
  // Later days: a date picked from the calendar shows that day alone ('clean page'); pickPrev restores the tab on 'ניקוי בחירה'.
  const [pickDate, setPickDate] = useState<string | null>(null), [pickPrev, setPickPrev] = useState<string | null>(null), [calOpen, setCalOpen] = useState(false);
  const pickRef = useRef(pickDate); pickRef.current = pickDate;
  const resetPick = () => { setPickDate(null); setPickPrev(null); setCalOpen(false); };
  const [byeText, setByeText] = useState('הבריף יצא לדרך. שיהיה בהצלחה.');
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const cur = stack[stack.length - 1];
  const go = (s: Scr) => { setDay(''); resetPick(); setStack(x => [...x, s]); };
  const back = () => { setDay(''); resetPick(); setStack(x => x.length > 1 ? x.slice(0, -1) : x); };
  const toScreen = (s: Scr) => { setDay(''); resetPick(); setStack(x => { const i = x.lastIndexOf(s); return i >= 0 ? x.slice(0, i + 1) : [...x, s]; }); };
  const finish = (text: string, act: () => void) => { setByeText(text); setStack(x => [...x, 'go']); timer.current = window.setTimeout(act, 1900); };

  const execTabs = tabs.filter(exec), otherTabs = tabs.filter(t => !exec(t));
  const afterExec = () => otherTabs.length ? 'b4' : 'b9';
  const ready = tabs.every(t => { const id = assign[keyOf(t)]; return id && (!exec(t) || plans[id]); });
  const pick = (t: AssignTab, id: string) => {
    setAssign(a => ({...a, [keyOf(t)]: id}));
    if (exec(t)) { setDay(''); setStack(x => [...x.filter(s => !s.startsWith('queue:')), `place:${t.key}`]); }
    else toScreen(t.approval || t.informed ? 'b4' : 'b3');
  };

  // ---------- people ----------
  const allowed = departmentMembers(b.department);
  const peopleFor = (t: AssignTab) => data.members.filter(m => m.role === t.role && userActive(memberUser(m.id)) && (t.approval || t.informed || !allowed || allowed.includes(m.id)));
  const deadlineDay = b.deadline?.slice(0, 10) || '';
  const away = (m: Member) => m.absences.find(a => deadlineDay && a.from <= deadlineDay && a.to >= deadlineDay);
  const chip = (m: Member) => { const a = away(m); return a ? {label: absence(a.type), cls: 'away'} : !m.active ? {label: absence(m.reason), cls: 'away'} : {label: 'פעיל', cls: 'active'}; };
  const count = (id: string) => memberBriefs(data, id).length;

  // ---------- deadline + AI scope estimate ----------
  const due = new Date(b.deadline), validDue = !isNaN(due.getTime());
  const today = new Date(); const dd = validDue ? Math.round((new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 864e5) : 99;
  const dueText = validDue ? `${dd === 0 ? 'היום' : dd === 1 ? 'מחר' : due.getDate() + '.' + (due.getMonth() + 1)} · ${pad(due.getHours())}:${pad(due.getMinutes())}` : 'טרם נקבע';
  const similar = data.briefs.filter(x => x.id !== b.id && rowMeta(x).dept === meta.dept && rowMeta(x).action === meta.action).length;
  const lines = (b.deliverables || '').split('\n').filter(s => s.trim()).length || 1;
  const est = Math.max(1, Math.min(6, Math.round(lines / 2) + (meta.dept === 'קריאייטיב' ? 1 : 0)));
  const estText = `${est}-${est + 1} ימי עבודה · דומה ל-${Math.max(2, similar)}-${Math.max(3, similar + 1)} בריפים`;
  const linked = linkedIds(b).filter(id => id !== b.id).length || data.briefs.filter(x => x.id !== b.id && displayBriefNumber(x) === displayBriefNumber(b) && x.stage !== 'draft').length;

  // ---------- placement drag (same model as the original wizard) ----------
  const listRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{x: number; y: number; ox: number; oy: number; w: number; h: number; active: boolean; sx: number; sy: number} | null>(null);
  const [hover, setHover] = useState<MemberPlacement | null>(null);
  const dragRef = useRef(drag); dragRef.current = drag;
  const hoverRef = useRef(hover); hoverRef.current = hover;
  const srcRef = useRef<HTMLDivElement>(null);
  const tabWait = useRef<{day: string | null; x?: number; y?: number; t?: ReturnType<typeof setTimeout>}>({day: null});
  const [toSrc, setToSrc] = useState(false); const toSrcRef = useRef(toSrc); toSrcRef.current = toSrc;
  const placeTab = cur.startsWith('place:') ? tabs.find(t => 'place:' + t.key === cur) : undefined;
  const placeMember = placeTab ? assign[keyOf(placeTab)] : undefined;
  const queues = useMemo(() => placeMember ? Object.fromEntries(PLAN_DAYS.map(d => [d, memberQueue(data, placeMember, d).filter(x => x.id !== b.id)])) as Record<string, Brief[]> : {}, [placeMember, data, b.id]);
  const placed = placeMember ? plans[placeMember] : undefined;
  const placeDay = day || (placed ? planDay(placed.date) : PLAN_DAYS[0]);
  const dayRef = useRef(placeDay); dayRef.current = placeDay;
  const findSpot = (x: number, y: number) => {
    const tabsEl = listRef.current?.closest('.naw-board')?.querySelectorAll<HTMLElement>('[data-day-tab]');
    // Switching day while dragging needs a short rest on the tab, so passing over the tabs on the way to the list doesn't change the day.
    let overTab: string | null = null;
    for (const el of tabsEl ? [...tabsEl] : []) { const r = el.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top - 4 && y <= r.bottom + 4) overTab = el.dataset.dayTab!; }
    const w = tabWait.current; const moved = w.x === undefined || Math.hypot(x - w.x, y - (w.y ?? y)) > 8;
    if (overTab !== w.day || (overTab && moved)) { clearTimeout(w.t); tabWait.current = {day: overTab, x, y}; if (overTab && overTab !== dayRef.current) { const d = overTab; tabWait.current.t = setTimeout(() => { if (tabWait.current.day === d) { setDay(d); dayRef.current = d; } }, 600); } }
    const sr = srcRef.current?.getBoundingClientRect();
    if (sr && x >= sr.left && x <= sr.right && y >= sr.top - 6 && y <= sr.bottom + 6) { setToSrc(true); setHover(null); return; }
    setToSrc(false);
    const list = listRef.current; if (!list) return;
    const r = list.getBoundingClientRect();
    if (x < r.left - 40 || x > r.right + 40 || y < r.top - 30 || y > r.bottom + 30) { setHover(null); return; }
    const groups = [...list.querySelectorAll<HTMLElement>('[data-group]')];
    if (groups.length) {
      // Later days: the group under the pointer decides the date; entering a group from its heading puts the brief first.
      const gi = Math.max(0, groups.reduce((k, g, i) => g.getBoundingClientRect().top <= y ? i : k, 0));
      const g = groups[gi], gRows = [...g.querySelectorAll<HTMLElement>('[data-q]')];
      const before = gRows.find(el => { const rr = el.getBoundingClientRect(); return y < rr.top + rr.height / 2; });
      const next = before || groups.slice(gi + 1).map(x => x.querySelector<HTMLElement>('[data-q]')).find(Boolean);
      setHover({date: g.dataset.group!, beforeId: next ? Number(next.dataset.q) : undefined}); return;
    }
    const rows = [...list.querySelectorAll<HTMLElement>('[data-q]')];
    const before = rows.find(el => { const rr = el.getBoundingClientRect(); return y < rr.top + rr.height / 2; });
    setHover({date: dateForPlanDay(dayRef.current), beforeId: before ? Number(before.dataset.q) : undefined});
  };
  const startDrag = (e: ReactPointerEvent<HTMLElement>) => { if (e.button !== 0) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setDrag({x: r.left, y: r.top, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height, active: false, sx: e.clientX, sy: e.clientY}); };
  const dragging = !!drag;
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => { const d = dragRef.current; if (!d) return; e.preventDefault(); const active = d.active || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4; setDrag({...d, x: e.clientX - d.ox, y: e.clientY - d.oy, active}); if (active) findSpot(e.clientX, e.clientY); };
    const up = () => { const d = dragRef.current, h = hoverRef.current; if (d?.active && toSrcRef.current && placeMember) setPlans(p => { const n = {...p}; delete n[placeMember]; return n; }); else if (d?.active && h && placeMember) setPlans(p => ({...p, [placeMember]: h})); else if (d && !d.active && placeMember) { const later = dayRef.current === 'בהמשך' ? pickRef.current || listRef.current?.querySelector<HTMLElement>('[data-group]')?.dataset.group : undefined; setPlans(p => ({...p, [placeMember]: {date: later || dateForPlanDay(dayRef.current)}})); } clearTimeout(tabWait.current.t); tabWait.current = {day: null}; setDrag(null); setHover(null); setToSrc(false); };
    window.addEventListener('pointermove', move, {passive: false}); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging, placeMember]);

  const rowText = (x: Brief) => `${x.client} · ${x.title} · ${rowMeta(x).action}`;
  const qRow = (x: Brief, n: number, id: string, withDue = false) => <div key={x.id} data-q={x.id} className={'naw-q ' + (x.frozen ? 'waiting' : memberStatus(x, id))}>
    <span>{n}. {ai(rowText(x))}</span>{withDue && <span className="naw-q-due"><Clock/>{x.deadline ? (planDay(x.deadline.slice(0, 10)) === 'היום' ? 'היום' : x.deadline.slice(8, 10) + '.' + Number(x.deadline.slice(5, 7))) + ', ' + x.deadline.slice(11, 16) : ''}</span>}</div>;
  const incoming = (n: number, overlay = false, src?: 'live' | 'empty') => <div className={'naw-q naw-new' + (src === 'empty' ? ' naw-src-empty' : src ? '' : drag?.active && !overlay ? ' naw-ghost' : '')} onPointerDown={overlay ? undefined : startDrag} role="button" tabIndex={overlay ? -1 : 0} aria-label={'גרירת הבריף ' + b.title + ' לרשימה'}>
    <span>{n ? n + '. ' : ''}{b.title} · {ai(meta.action)} (חדש)</span>{src && <button type="button" className="naw-cal-btn" aria-label="בחירת יום בלוח השנה" aria-expanded={calOpen} onPointerDown={e => e.stopPropagation()} onClick={() => setCalOpen(v => !v)}><CalendarV2/></button>}</div>;
  const dayTabs = (counts: (d: string) => number, sel: string, onSel: (d: string) => void) => <div className="naw-days" role="tablist">{PLAN_DAYS.map(d => <button key={d} type="button" role="tab" data-day-tab={d} aria-selected={d === sel} className={d === sel ? 'naw-on' : ''} onClick={() => onSel(d)}>{d} · {counts(d)}</button>)}</div>;

  /* ---------- header ---------- */
  const logo = CLIENT_LOGOS[b.client];
  const sub = [`מס׳ ${displayBriefNumber(b)}`, b.topic, meta.dept, meta.action].filter(Boolean).join(' · ');
  const briefHead = (subtitle = sub) => <header className="nbw-head"><div className="nbw-head-brief"><span className="nbw-logo">{logo ? <img src={'/client-logos/' + logo} alt=""/> : <span>{b.client.slice(0, 1)}</span>}</span><div className="nbw-head-text"><h2 dir="auto">{b.title}</h2><p>{ai(subtitle)}</p></div></div></header>;
  const personHead = (id: string, title: string, subtitle: string) => <header className="nbw-head"><div className="nbw-head-brief"><span className="nbw-logo naw-person-logo"><UserAvatar id={memberUser(id)} name={nameOf(id)}/></span><div className="nbw-head-text"><h2>{title}</h2><p>{subtitle}</p></div></div></header>;

  let head: ReactNode = briefHead(), body: ReactNode = null, buttons: ReactNode = null;
  const Btn = ({k = 'light', off, onClick, children}: {k?: 'primary' | 'dark' | 'light'; off?: boolean; onClick: () => void; children: ReactNode}) => <button type="button" className={'nbw-btn nbw-' + k} disabled={off} onClick={onClick}>{children}</button>;
  const field = (l: string, v: ReactNode, cls = '') => <div className="nbw-field"><span className="nbw-label">{l}</span><div className={'nbw-input naw-ro ' + cls}>{v}</div></div>;
  const roleCard = (t: AssignTab) => { const id = assign[keyOf(t)]; const missingPlace = id && exec(t) && !plans[id];
    return <button type="button" key={t.key} className="naw-card" onClick={() => { setChosen(c => ({...c, [t.key]: id || ''})); go(`people:${t.key}`); }}>
      <span className="naw-card-who"><span className={'naw-ring' + (id ? '' : ' naw-empty')}>{id ? <UserAvatar id={memberUser(id)} name={nameOf(id)}/> : '+'}</span><strong>{ai(label(t))}</strong><small>{id ? first(nameOf(id)) : duty(t)}</small></span>
      <span className="naw-card-text"><strong>{exec(t) ? `הנחיות ל${ai(label(t))}` : `${ai(label(t))} · ${duty(t)}`}</strong><span>{exec(t) ? (b.roleTasks?.[t.role] || b.background || '—') : t.approval ? 'אישור התוצרים לפני המסירה ללקוח.' : 'מקבל/ת את הבריף ואת העדכונים לידיעה, בלי משימה ובלי אישור.'}</span>{missingPlace && <em>חסר מיקום ברשימה</em>}</span>
    </button>; };

  if (cur === 'b1') {
    head = briefHead('אישור ושיבוץ בריף חדש');
    body = <div className="nbw-scroll"><section className="nbw-section"><h3>פרטים בסיסיים</h3><div className="nbw-grid naw-grid">
      {field('מספר הבריף', displayBriefNumber(b))}{field('לקוח', b.client)}
      {field('נושא הבריף', b.title)}{field('נושא כללי', b.topic || '—')}
      {field('סוג בריף', ai(meta.dept))}{field('פעולות', ai(meta.action))}
      {field('סבב', `${b.round === 1 ? 'בריף חדש' : b.request || 'סבב המשך'} - סבב ${b.round}`)}{field('בריפים נוספים תחת מספר זה', linked ? `${linked} בריפים` : 'אין')}
      {field('מועד הגשה', <span className="naw-due"><span>{dueText}</span><Clock/></span>)}
      <div className="nbw-field"><span className="nbw-label naw-ai"><Spark/> AI{'‏'} - הערכת היקף עבודה</span><div className="nbw-input naw-ro naw-ai-box">{estText}</div></div>
    </div></section></div>;
    buttons = <><Btn k="primary" onClick={() => go('b2')}>הבא</Btn><Btn onClick={onClose}>ביטול</Btn></>;
  } else if (cur === 'b2') {
    const execNames = execTabs.map(label).join(', '), apprNames = tabs.filter(t => t.approval).map(label).join(', ');
    body = <div className="nbw-scroll naw-boxes">
      <div className="naw-box naw-box-lg"><strong>רקע</strong><p>{b.background || '—'}</p></div>
      <div className="naw-box"><strong>תוצרים</strong><p>{(b.deliverables || '—').split('\n').join(' · ')}{b.directions ? ` · ${b.directions} כיוונים` : ''}</p></div>
      <div className="naw-box"><strong>אנשי צוות נדרשים</strong><p>{ai(`לביצוע: ${execNames || '—'}${apprNames ? ' · לאישור: ' + apprNames : ''}`)}</p></div>
      <div className="naw-box"><strong>חומרים מצורפים</strong><p>{b.materials?.trim() ? b.materials.split('\n').join(' · ') : 'לא צורפו'}</p></div>
    </div>;
    buttons = <><Btn k="primary" onClick={() => go('b3')}>אישור ושיבוץ</Btn><Btn onClick={() => { setNoteMode('return'); go('note'); }}>החזרה להשלמות</Btn><Btn onClick={() => { setNoteMode('parallel'); go('note'); }}>החזרה להשלמות והמשך שיבוץ</Btn><Btn k="dark" onClick={back}>הקודם</Btn></>;
  } else if (cur === 'note') {
    body = <div className="nbw-scroll"><section className="nbw-section"><h3>{noteMode === 'return' ? 'מה חסר כדי להתקדם?' : 'מה צריך להשלים במקביל לעבודה?'}</h3><p className="nbw-note">ההבהרות יישלחו ל{accName}{noteMode === 'parallel' ? ', והשיבוץ ממשיך כרגיל.' : '.'}</p>
      <textarea className="nbw-input nbw-area" autoFocus value={note} onChange={e => setNote(e.target.value)} placeholder="אילו פרטים צריך להשלים?"/></section></div>;
    buttons = noteMode === 'return'
      ? <><Btn k="primary" off={!note.trim()} onClick={() => finish(`הבריף חזר ל${first(accName)} להשלמות.`, () => onReturn(note))}>שליחה ל{first(accName)}</Btn><Btn k="dark" onClick={back}>הקודם</Btn></>
      : <><Btn k="primary" off={!note.trim()} onClick={() => go('b3')}>כתבתי, ממשיכים לשיבוץ</Btn><Btn k="dark" onClick={back}>הקודם</Btn></>;
  } else if (cur === 'b3') {
    body = <div className="nbw-scroll"><section className="nbw-section"><h3 className="naw-h">שיבוץ צוותים לביצוע</h3><p className="nbw-note">לחיצה על תפקיד פותחת את רשימת האנשים.</p><div className="naw-cards">{execTabs.map(roleCard)}</div></section></div>;
    const done = execTabs.every(t => { const id = assign[keyOf(t)]; return id && plans[id]; });
    buttons = <><Btn k="primary" off={!done} onClick={() => go(afterExec())}>אפשר להמשיך</Btn><Btn k="dark" onClick={back}>הקודם</Btn></>;
  } else if (cur === 'b4') {
    const appr = otherTabs.filter(t => t.approval), inf = otherTabs.filter(t => t.informed);
    const card = (t: AssignTab) => { const id = assign[keyOf(t)]; return <button type="button" key={t.key} className="naw-pcard" onClick={() => go(`people:${t.key}`)}>
      <span className={'naw-ring' + (id ? '' : ' naw-empty')}>{id ? <UserAvatar id={memberUser(id)} name={nameOf(id)}/> : '+'}</span>
      <span><strong>{id ? nameOf(id) : ai(label(t))}</strong><small>{ai(label(t))}, {t.approval ? 'לאישור תוצרי ' + execTabs.map(label).join(' ו') : 'לידיעה'}</small></span></button>; };
    body = <div className="nbw-scroll"><section className="nbw-section"><h3 className="naw-h">שיבוץ גורמים לאישור ולידיעה</h3><p className="nbw-note">לחיצה על תפקיד פותחת את רשימת האנשים.</p>
      {appr.length > 0 && <><p className="naw-sub">גורמים לאישור</p><div className="naw-pcards">{appr.map(card)}</div></>}
      {inf.length > 0 && <><p className="naw-sub">גורמים לידיעה</p><div className="naw-pcards">{inf.map(card)}</div></>}</section></div>;
    buttons = <><Btn k="primary" off={!otherTabs.every(t => assign[keyOf(t)])} onClick={() => go('b9')}>אפשר להמשיך</Btn><Btn k="dark" onClick={back}>הקודם</Btn></>;
  } else if (cur.startsWith('people:')) {
    const t = tabs.find(x => 'people:' + x.key === cur)!; const people = peopleFor(t); const sel = chosen[t.key] || assign[keyOf(t)]; const sm = member(sel);
    body = <div className="nbw-scroll"><section className="nbw-section"><h3 className="naw-h">שיבוץ {ai(label(t))}{t.approval ? ' לאישור' : t.informed ? ' לידיעה' : ''}</h3>
      <div className="naw-people" role="listbox" aria-label={'בחירת ' + label(t)}>{people.length ? people.map(m => { const c = chip(m); return <div key={m.id} role="option" aria-selected={m.id === sel} tabIndex={0} className={'naw-person' + (m.id === sel ? ' naw-on' : '')} onClick={() => setChosen(x => ({...x, [t.key]: m.id}))} onDoubleClick={() => pick(t, m.id)}>
        <UserAvatar id={memberUser(m.id)} name={m.name}/><span className="naw-pname">{m.name} · {count(m.id)} בריפים פעילים</span>
        <span className={'naw-chip naw-' + c.cls}>{c.label}</span>
        {exec(t) && <button type="button" className="naw-info" aria-label={'הבריפים של ' + m.name} onClick={e => { e.stopPropagation(); setChosen(x => ({...x, [t.key]: m.id})); go(`queue:${t.key}:${m.id}`); }}><Info/></button>}</div>; }) : <p className="naw-empty-txt">אין אנשי צוות זמינים לתפקיד הזה.</p>}</div></section></div>;
    buttons = <><Btn k="primary" off={!sm} onClick={() => sm && pick(t, sm.id)}>{sm ? `נשבץ את ${first(sm.name)}` : 'נשבץ'}</Btn><Btn k="dark" onClick={back}>הקודם</Btn>{exec(t) && <Btn off={!sm} onClick={() => sm && go(`queue:${t.key}:${sm.id}`)}>{sm ? `מה המצב ${isFemaleName(sm.name) ? 'שלה' : 'שלו'}?` : 'מה המצב?'}</Btn>}</>;
  } else if (cur.startsWith('queue:')) {
    const rest = cur.slice(6), cut = rest.lastIndexOf(':'), tk = rest.slice(0, cut), mid = rest.slice(cut + 1); const t = tabs.find(x => x.key === tk)!; const m = member(mid)!;
    const jobs = memberBriefs(data, mid); const byDay = (d: string) => jobs.filter(x => memberPlanDay(x, mid) === d);
    const qd = day || PLAN_DAYS.find(d => byDay(d).length) || PLAN_DAYS[0];
    const abs = m.absences.filter(a => a.to >= new Date().toISOString().slice(0, 10));
    head = personHead(mid, `שיבוץ בריף ל${first(m.name)}`, `בוחרים יום וגוררים את הבריף למקום ברשימה של ${first(m.name)}.`);
    body = <div className="nbw-scroll"><div className={'naw-avail' + (availOpen ? ' naw-open' : '')}><button type="button" onClick={() => setAvailOpen(v => !v)}><span>זמינות, היעדרויות והערות טראפיק</span><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6.75 8.375L10 11.625L13.25 8.375"/></svg></button>
      {availOpen && <div><p>{abs.length ? abs.map(a => `${a.type} ${a.from.slice(8, 10)}.${Number(a.from.slice(5, 7))}${a.to !== a.from ? '-' + a.to.slice(8, 10) + '.' + Number(a.to.slice(5, 7)) : ''}`).join(' · ') : 'אין היעדרויות מתוכננות'}</p>{m.notes && <p><strong>הערות טראפיק:</strong> {m.notes}</p>}</div>}</div>
      <div className="naw-board">{dayTabs(d => byDay(d).length, qd, setDay)}<div className="naw-rows">{byDay(qd).length ? byDay(qd).map((x, i) => qRow(x, i + 1, mid, true)) : <p className="naw-empty-txt">אין בריפים מתוכננים ליום הזה.</p>}</div></div></div>;
    buttons = <><Btn k="primary" onClick={() => pick(t, mid)}>נשבץ את {first(m.name)}</Btn><Btn k="dark" onClick={back}>חזרה לרשימה</Btn></>;
  } else if (cur.startsWith('place:')) {
    const t = placeTab!; const id = assign[keyOf(t)]; const pl = plans[id]; const shown = toSrc ? null : hover || pl; const inDay = shown && planDay(shown.date) === placeDay;
    const rows = queues[placeDay] || []; const at = inDay ? (shown!.beforeId === undefined ? rows.length : Math.max(0, rows.findIndex(r => r.id === shown!.beforeId))) : -1;
    const isLater = placeDay === 'בהמשך', later = queues['בהמשך'] || [], dOf = (x: Brief) => memberPlanDate(x, id).slice(0, 10);
    const shownLater = shown && planDay(shown.date) === 'בהמשך' ? shown.date.slice(0, 10) : null;
    const groupDates = pickDate ? [pickDate] : [...new Set([...later.map(dOf), ...(shownLater ? [shownLater] : [])])].sort();
    const unplace = () => setPlans(p => { const n = {...p}; delete n[id]; return n; });
    const onPick = (v: string) => { if (pickDate === null && pickPrev === null) setPickPrev(placeDay); if (pl) unplace(); const pd = planDay(v); if (pd !== 'בהמשך') { setPickDate(null); setDay(pd); } else { setPickDate(v); setDay('בהמשך'); } };
    const onClear = () => { if (pl) unplace(); setDay(pickPrev ?? ''); setPickDate(null); setPickPrev(null); };
    const dayHead = (g: string, n: number) => { const dt = new Date(g + 'T12:00:00'); return `${['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][dt.getDay()]} · ${dt.getDate()}.${dt.getMonth() + 1} · ${n} ${n === 1 ? 'בריף' : 'בריפים'}`; };
    const group = (g: string) => { const gr = later.filter(x => dOf(x) === g); const here = shownLater === g; const ga = here ? (shown!.beforeId !== undefined && gr.some(r => r.id === shown!.beforeId) ? gr.findIndex(r => r.id === shown!.beforeId) : gr.length) : -1;
      return <div key={g} className="naw-group" data-group={g}><p className="naw-group-h">{dayHead(g, gr.length + (here ? 1 : 0))}</p><div className="naw-group-rows">{gr.map((x, i) => <Fragment key={x.id}>{ga === i && incoming(i + 1)}{qRow(x, i + 1 + (ga >= 0 && ga <= i ? 1 : 0), id)}</Fragment>)}{ga === gr.length && incoming(gr.length + 1)}{!gr.length && ga < 0 && <p className="naw-drop">לשיבוץ ביום זה, אפשר לגרור לכאן</p>}</div></div>; };
    head = personHead(id, `שיבוץ בריף ל${first(nameOf(id))}`, `בוחרים יום וגוררים את הבריף למקום ברשימה של ${first(nameOf(id))}.`);
    body = <div className="nbw-scroll naw-board">
      <div className={'naw-source' + (toSrc ? ' naw-back' : '')} ref={srcRef}>{incoming(0, false, (!pl && !drag?.active) || toSrc ? 'live' : 'empty')}
        {calOpen && <div className="dp-pop naw-cal-pop" onClick={e => e.preventDefault()}><DeadlinePicker dateOnly label="בחירת יום לשיבוץ" value={pickDate || pl?.date?.slice(0, 10) || ''} onChange={onPick} onClose={() => setCalOpen(false)} reset={{label: 'ניקוי בחירה', onClick: onClear}}/></div>}</div>
      {dayTabs(d => (queues[d] || []).length + (shown && planDay(shown.date) === d ? 1 : 0), placeDay, d => { setDay(d); setPickDate(null); setPickPrev(null); })}
      {isLater ? <div className="naw-rows naw-later" ref={listRef}>{groupDates.length ? groupDates.map(group) : <p className="naw-empty-txt">אין בריפים בהמשך. אפשר לבחור יום בלוח השנה.</p>}</div> : <div className="naw-rows" ref={listRef}>{rows.map((x, i) => <Fragment key={x.id}>{at === i && incoming(i + 1)}{qRow(x, i + 1 + (at >= 0 && at <= i ? 1 : 0), id)}</Fragment>)}{at === rows.length && incoming(rows.length + 1)}{!rows.length && at < 0 && <p className="naw-empty-txt">אין בריפים ביום הזה. אפשר לגרור לכאן.</p>}</div>}</div>;
    buttons = <><Btn k="primary" off={!pl} onClick={() => toScreen('b3')}>קבעתי, נמשיך</Btn><Btn k="dark" onClick={back}>הקודם</Btn></>;
  } else if (cur === 'b9' || cur === 'recap') {
    head = null;
    const informed = tabs.filter(t => t.informed && assign[keyOf(t)]);
    const approve = () => note.trim() && noteMode === 'parallel' ? finish('הבריף יצא לדרך, וההשלמות נשלחו.', () => onParallel(assign, plans, note)) : finish('הבריף יצא לדרך. שיהיה בהצלחה.', () => onApprove(assign, plans));
    body = cur === 'b9' ? <div className="naw-ready"><h2>זהו {first(meName)}, הצוות מוכן.<br/><span>{she ? 'תני' : 'תן'} אישור ונשלח לכולם.</span></h2>
      <div className="naw-faces">{tabs.filter(t => !t.informed).map(t => { const id = assign[keyOf(t)]; return <div key={t.key} className="naw-face"><span className="naw-ring naw-big">{id ? <UserAvatar id={memberUser(id)} name={nameOf(id)}/> : '+'}</span><strong>{id ? nameOf(id) : '—'}</strong><small>{ai(label(t))} · {duty(t)}</small></div>; })}</div>
      {informed.length > 0 && <p className="naw-inf">לידיעה: {informed.map(t => `${nameOf(assign[keyOf(t)])} · ${label(t)}`).join(', ')}</p>}</div>
      : <div className="nbw-scroll"><section className="nbw-section"><h3 className="naw-h">סיכום השיבוץ</h3><div className="naw-boxes">{tabs.map(t => { const id = assign[keyOf(t)], pl = id ? plans[id] : undefined; return <div key={t.key} className="naw-box"><strong>{ai(label(t))} · {duty(t)}</strong><p>{id ? nameOf(id) : 'עוד לא שובץ'}{exec(t) && pl ? ` · ${planDay(pl.date) === 'בהמשך' ? 'בהמשך' : 'ל' + planDay(pl.date)}` : ''}</p></div>; })}{note.trim() && <div className="naw-box"><strong>השלמות שנשלחו ל{first(accName)}</strong><p>{note}</p></div>}</div></section></div>;
    buttons = <><Btn k="primary" off={!ready} onClick={approve}>אפשר לאשר</Btn><Btn k="dark" onClick={back}>הקודם</Btn>{cur === 'b9' && <Btn onClick={() => go('recap')}>לצפות בסיכום</Btn>}</>;
  } else if (cur === 'quick') {
    const t = execTabs[0]; const people = t ? peopleFor(t) : []; const sel = t ? chosen[t.key] : '';
    const todayCount = (id: string) => memberQueue(data, id, PLAN_DAYS[0]).length;
    body = <div className="nbw-scroll"><section className="nbw-section"><h3 className="naw-h">קופה קטנה מ{first(accName)}</h3><p className="nbw-note">משובץ להיום, בראש הרשימה · בלי דדליין, כמה שיותר מהר</p>
      <div className="naw-quick-box"><p>{Object.values(b.roleTasks || {}).filter(Boolean).join(' ') || b.background || b.title}</p>{b.materials?.trim() && <small>חומרים: {b.materials.split('\n')[0]}</small>}</div>
      <p className="naw-sub">מי מהסטודיו?</p>
      <div className="naw-people">{people.map(m => <div key={m.id} role="option" aria-selected={m.id === sel} tabIndex={0} className={'naw-person naw-qp' + (m.id === sel ? ' naw-sel-red' : '')} onClick={() => setChosen(x => ({...x, [t.key]: m.id}))}><UserAvatar id={memberUser(m.id)} name={m.name}/><span className="naw-pname">{m.name} · {todayCount(m.id)} בריפים להיום</span></div>)}</div></section></div>;
    buttons = <><Btn k="primary" off={!sel} onClick={() => { if (!t || !sel) return; const top = memberQueue(data, sel, PLAN_DAYS[0]).filter(x => x.id !== b.id)[0]; const a = {...assign, [keyOf(t)]: sel}; const p = {...plans, [sel]: {date: dateForPlanDay(PLAN_DAYS[0]), beforeId: top?.id}}; setAssign(a); setPlans(p);
      if (tabs.every(x => x === t || a[keyOf(x)])) finish('הקופה הקטנה בדרך לסטודיו.', () => onApprove(a, p)); else go('b3'); }}>לאשר ולשבץ</Btn><Btn k="dark" onClick={() => go('b1')}>לכל הפרטים</Btn><Btn onClick={() => { setNoteMode('return'); go('note'); }}>לדחות עם סיבה</Btn></>;
  } else if (cur === 'go') {
    head = null; buttons = null;
    body = <div className="nbw-sent naw-go"><img className="nbw-rocket" src="/design-icons/rocket-red.svg" alt=""/><h2>{byeText}</h2></div>;
  }

  return <div className="nbw-backdrop" dir="rtl" lang="he" onPointerDown={e => { if (e.target === e.currentTarget && cur !== 'go') onClose(); }}>
    <div className={'nbw-card naw-card-' + cur.split(':')[0] + (cur === 'go' || cur === 'b9' ? ' nbw-center' : '')} role="dialog" aria-modal="true" aria-label={'אישור ושיבוץ · ' + b.title}
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      {cur !== 'go' && <WizardToolsV2 onClose={onClose} onStart={stack.length > 1 ? () => setStack([quick ? 'quick' : 'b1']) : undefined} onForm={onForm}/>}
      {head}
      {body}
      {buttons && <div className="nbw-actions">{buttons}</div>}
      {drag?.active && createPortal(<div className="naw-drag" dir="rtl" style={{left: drag.x, top: drag.y, width: drag.w, height: drag.h}}>{incoming(0, true)}</div>, document.body)}
    </div>
  </div>;
}
