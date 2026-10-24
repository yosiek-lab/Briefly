"use client";
// New brief wizard, Figma "אשף פתיחת בריף · כל המחלקות" (section בריפים · טפסים ואשפים, Oct 2026).
// W1 details + background · W2 type + task (actions, deadline, RTM) · W3 roles, approvers, informed · W4 deliverables
// · W5 rocket · W6 "מה תרצי לעשות עכשיו?". The same content can be filled as one form (wizard-form tool).
import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {WizardTools} from './wizard-tools';
import {ACTIONS, BRIEF_DEPTS, DEPT_ROLES, GENERAL_TOPICS} from '@/lib/actions-catalog';
import type {RowDept} from '@/lib/row-meta';
import {rowMeta, linkedIds} from '@/lib/row-meta';
import {accountClients, addressesAsFemale, briefAccount, displayBriefNumber, isFemaleName, isWeekendDate, USERS, type Brief, type UserId} from '@/lib/briefly';
import {CLIENT_LOGOS} from '@/lib/client-logos';

type Step = 1 | 2 | 3 | 4 | 'sent' | 'next';
type Assoc = 'קריאייטיב' | 'סושיאל';

const ai = (s: string) => s.replace(/AI/g, 'AI‏');
/** Form label → app role (staffing and approvals run on the app roles). */
const LABEL_ROLE: Record<string, string> = {
  'ארט': 'ארט', 'קופי': 'קופירייטרים', 'מנהל קריאייטיב': 'מנהל קריאייטיב', 'יוצרי תוכן': 'ארט', 'מנהל סושיאל': 'קופירייטרים',
  'סטודיו': 'סטודיו', 'טיפול תמונה': 'טיפול תמונה', 'תמונות AI': 'דיגיטל · AI', 'וידאו ומושן': 'מושיין',
  'מנהלת הסטודיו': 'מנהלת הסטודיו', 'מנהלת סטודיו AI': 'מנהלת הסטודיו',
};
const isStudio = (d?: RowDept) => d === 'סטודיו' || d === 'סטודיו AI';

interface Fields {
  briefNumber: string; client: string; title: string; topic: string; background: string;
  dept?: RowDept; association: Assoc; actions: string[]; other: string; deadline: string; rtm: boolean;
  roles: string[]; tasks: Record<string, string>; approvers: Record<string, string[]>; informed: string[];
  deliverables: string; directions: number; materials: string;
}

const fresh = (b: Brief, keep?: Partial<Fields>): Fields => ({
  briefNumber: b.briefNumber || '', client: b.client || '', title: b.title || '', topic: b.topic || '', background: b.background || '',
  dept: b.rowDept, association: b.association || 'קריאייטיב', actions: [], other: '', deadline: '', rtm: !!b.rtm,
  roles: [], tasks: {}, approvers: {}, informed: [], deliverables: b.deliverables || '', directions: b.directions || 1, materials: b.materials || '',
  ...keep,
});

/** Approver options for a role, by department (rules agreed with Yosi, Oct 2026). */
function approverOptions(f: Fields, label: string): string[] {
  const d = f.dept;
  if (d === 'קריאייטיב') return label === 'מנהל קריאייטיב' ? [] : f.roles.includes('מנהל קריאייטיב') ? [] : ['מנהל קריאייטיב'];
  if (d === 'סושיאל') return label === 'מנהל סושיאל' ? ['מנהל קריאייטיב'] : ['מנהל סושיאל', 'מנהל קריאייטיב'];
  if (isStudio(d)) return [d === 'סטודיו AI' ? 'מנהלת סטודיו AI' : 'מנהלת הסטודיו', 'מנהל קריאייטיב', ...(f.association === 'סושיאל' ? ['יוצרי תוכן', 'מנהל סושיאל'] : ['ארט', 'קופי'])];
  return [];
}
/** Studio: the studio manager and the creative manager are fixed, the association adds its own team. */
function defaultApprovers(f: Fields, label: string): string[] { return isStudio(f.dept) ? approverOptions(f, label) : []; }
const chosenApprovers = (f: Fields, label: string) => f.approvers[label] ?? defaultApprovers(f, label);
const allApprovers = (f: Fields) => [...new Set(f.roles.flatMap(l => chosenApprovers(f, l)))];

function informedOptions(f: Fields): string[] {
  const d = f.dept, taken = new Set([...f.roles, ...allApprovers(f)]);
  const pool = d === 'קריאייטיב' ? ['ארט', 'קופי', 'מנהל קריאייטיב', 'מנהל סושיאל'] : d === 'סושיאל' ? ['יוצרי תוכן', 'מנהל סושיאל', 'מנהל קריאייטיב', 'ארט', 'קופי']
    : isStudio(d) ? (f.association === 'סושיאל' ? ['יוצרי תוכן', 'מנהל סושיאל', 'מנהל קריאייטיב'] : ['ארט', 'קופי', 'מנהל קריאייטיב']) : [];
  return pool.filter(r => !taken.has(r));
}

function Dropdown({value, placeholder, open, onToggle, children}: {value: string; placeholder: string; open: boolean; onToggle: () => void; children: ReactNode}) {
  return <div className={'nbw-drop' + (open ? ' nbw-open' : '')}>
    <button type="button" className="nbw-input nbw-drop-btn" onClick={onToggle} aria-expanded={open}>
      <span className={value ? '' : 'nbw-ph'}>{value ? ai(value) : placeholder}</span><Chevron/>
    </button>
    {open && <div className="nbw-menu" role="listbox">{children}</div>}
  </div>;
}
const Chevron = () => <svg className="nbw-chev" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6.75 8.375L10 11.625L13.25 8.375"/></svg>;
const InfoSoft = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M8 14.667A6.667 6.667 0 1 0 8 1.333a6.667 6.667 0 0 0 0 13.334Z" fill="#E6E6E6"/><path d="M8 7.333v3.334" stroke="#666" strokeWidth="1.333" strokeLinecap="round"/><circle cx="8" cy="5.067" r=".833" fill="#666"/></svg>;
const Calendar = () => <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden><rect x="2.5" y="3.75" width="15" height="13.75" rx="2"/><path d="M2.5 8h15M6.5 2.5v2.5M13.5 2.5v2.5M6 11h1M9.5 11h1M13 11h1M6 14h1M9.5 14h1"/></svg>;

export interface BriefWizardV2Props {
  draft: Brief; author: UserId; existing: boolean; briefs: Brief[];
  onClose: () => void;
  /** Commits the brief; return false when it failed (the wizard stays on the last step). */
  onSend: (b: Brief) => boolean;
  onSaveDraft: (b: Brief) => void;
  /** A new empty brief (next id) for "בריף נוסף" / "בריף חדש". */
  makeDraft: () => Brief;
}

export default function BriefWizardV2({draft, author, existing, briefs, onClose, onSend, onSaveDraft, makeDraft}: BriefWizardV2Props) {
  const [base, setBase] = useState<Brief>(draft);
  const [f, setF] = useState<Fields>(() => fromBrief(draft, existing));
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [info, setInfo] = useState(false);
  const [focusRole, setFocusRole] = useState<string | null>(null);
  const [dup, setDup] = useState<Brief[] | null>(null);
  const [tried, setTried] = useState(false);
  const [error, setError] = useState('');
  const latestMake = useRef(makeDraft); latestMake.current = makeDraft;
  const set = (p: Partial<Fields>) => setF(x => ({...x, ...p}));
  const me = USERS[author]?.full || '', she = addressesAsFemale(me, author);
  const account = briefAccount(base), accountName = USERS[account]?.full || me;
  const clients = useMemo(() => accountClients(account), [account]);
  const catalog = f.dept ? ACTIONS[f.dept] : [];
  const shorts = f.actions.map(n => catalog.find(a => a.name === n)?.short || n).concat(f.other.trim() ? [f.other.trim()] : []);
  const rtmAllowed = f.dept === 'סושיאל' && f.actions.some(n => catalog.find(a => a.name === n)?.rtm);
  const thinking = f.actions.some(n => catalog.find(a => a.name === n)?.think);
  const roleList = f.dept ? DEPT_ROLES[f.dept] : [];

  useEffect(() => { if (!rtmAllowed && f.rtm) set({rtm: false}); }, [rtmAllowed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => { if (!(e.target as Element).closest?.('.nbw-drop')) setMenu(null); };
    document.addEventListener('pointerdown', close); return () => document.removeEventListener('pointerdown', close);
  }, [menu]);
  useEffect(() => { if (step !== 'sent') return; const t = setTimeout(() => setStep('next'), 1900); return () => clearTimeout(t); }, [step]);

  const ok1 = !!f.briefNumber.trim() && !!f.client && !!f.title.trim() && !!f.topic;
  const deadlineOk = !!base.quickFix || !!f.deadline && !isWeekendDate(f.deadline);
  const ok2 = !!f.dept && (f.actions.length > 0 || !!f.other.trim()) && deadlineOk;
  const ok3 = f.roles.length > 0 && f.roles.every(r => (f.tasks[r] || '').trim());
  const ok4 = !!f.deliverables.trim();

  const built = (): Brief => {
    const roles: string[] = [], roleTasks: Record<string, string> = {}, roleLabels: Record<string, string> = {};
    for (const label of f.roles) {
      const role = LABEL_ROLE[label] || label;
      if (!roles.includes(role)) roles.push(role);
      roleTasks[role] = [roleTasks[role], (f.tasks[label] || '').trim()].filter(Boolean).join('\n');
      roleLabels[role] = roleLabels[role] ? roleLabels[role] + ' + ' + label : label;
    }
    const approvers = [...new Set(allApprovers(f).map(l => LABEL_ROLE[l] || l))];
    const informed = [...new Set(f.informed.map(l => LABEL_ROLE[l] || l))].filter(r => !roles.includes(r) && !approvers.includes(r));
    return {
      ...base, briefNumber: f.briefNumber.trim(), client: f.client, title: f.title.trim(), topic: f.topic, background: f.background,
      department: isStudio(f.dept) ? 'studio' : 'creative', rowDept: f.dept, association: isStudio(f.dept) ? f.association : undefined,
      actions: shorts, rtm: rtmAllowed && f.rtm, deadline: f.deadline || base.deadline, roles, roleTasks, roleLabels,
      approvers, informed, task: '', deliverables: f.deliverables.trim(), directions: thinking ? f.directions : undefined, materials: f.materials.trim(),
    };
  };

  const next = () => {
    setTried(true); setError('');
    if (step === 1) {
      if (!ok1) return;
      const others = briefs.filter(b => b.id !== base.id && displayBriefNumber(b) === f.briefNumber.trim() && b.stage !== 'draft');
      const group = others.length ? others : [];
      if (group.length && !dup) { const ids = linkedIds(group[0]); setDup(ids.length ? ids.map(id => briefs.find(b => b.id === id)!).filter(Boolean) : group); return; }
      setTried(false); setStep(2); return;
    }
    if (step === 2) { if (!ok2) return; setTried(false); setStep(3); return; }
    if (step === 3) { if (!ok3) return; setTried(false); setStep(4); return; }
  };
  const send = () => {
    setTried(true);
    if (!(ok1 && ok2 && ok3 && ok4)) { if (form) setError('יש להשלים את שדות החובה המסומנים.'); else if (!ok4) return; return; }
    if (onSend(built())) { setForm(false); setStep('sent'); }
  };
  const restart = (keepNumber: boolean) => {
    const d = latestMake.current();
    setBase({...d, accountId: base.accountId});
    setF(fresh(d, keepNumber ? {briefNumber: f.briefNumber, client: f.client, title: f.title, topic: f.topic, background: f.background} : {}));
    setDup(null); setTried(false); setFocusRole(null); setStep(keepNumber ? 2 : 1);
  };

  const miss = (bad: boolean) => tried && bad ? ' nbw-missing' : '';
  const reqHint = (bad: boolean, text = 'שדה חובה') => tried && bad ? <small className="nbw-err">{text}</small> : null;

  /* ---------- sections ---------- */
  const s1 = <>
    <Section n={1} title="פרטים בסיסיים" note="מספר הבריף קודם: אם הוא כבר קיים, המערכת תציע לקשר.">
      <div className="nbw-grid">
        <Field label="מספר הבריף" req><input className={'nbw-input' + miss(!f.briefNumber.trim())} inputMode="numeric" placeholder="מספר הבריף" value={f.briefNumber} onChange={e => { set({briefNumber: e.target.value.replace(/[^\d]/g, '')}); setDup(null); }}/></Field>
        <Field label="לקוח" req><Dropdown value={f.client} placeholder="בחירת לקוח" open={menu === 'client'} onToggle={() => setMenu(m => m === 'client' ? null : 'client')}>
          {clients.map(c => <button type="button" key={c} role="option" aria-selected={f.client === c} className={f.client === c ? 'nbw-sel' : ''} onClick={() => { set({client: c}); setMenu(null); }}>{c}</button>)}
        </Dropdown>{reqHint(!f.client)}</Field>
        <Field label="נושא הבריף" req><input className={'nbw-input' + miss(!f.title.trim())} placeholder="למשל: קמפיין השקה Galaxy" value={f.title} onChange={e => set({title: e.target.value})}/></Field>
        <Field label="נושא כללי" req><Dropdown value={f.topic} placeholder="בחירה מהרשימה" open={menu === 'topic'} onToggle={() => setMenu(m => m === 'topic' ? null : 'topic')}>
          {GENERAL_TOPICS.map(t => <button type="button" key={t.name} role="option" aria-selected={f.topic === t.name} className={f.topic === t.name ? 'nbw-sel' : ''} onClick={() => { set({topic: t.name}); setMenu(null); }}><span>{t.name}</span><small>{t.info}</small></button>)}
        </Dropdown>{reqHint(!f.topic)}</Field>
      </div>
    </Section>
    <Section n={2} title="רקע" note="משותף לבריף. בבריף מקושר מוצג עם הטקסט הקיים לעריכה.">
      <textarea className="nbw-input nbw-area" placeholder="מה מטרת העבודה, מי קהל היעד ומה ההקשר?" value={f.background} onChange={e => set({background: e.target.value})}/>
    </Section>
  </>;

  const s2 = <>
    <Section n={3} title="סוג הבריף" req note="בחירה אחת. ההמשך מותאם למחלקה.">
      <div className="nbw-type-row">
        <div className="nbw-grow"><Dropdown value={f.dept || ''} placeholder="בחירת סוג בריף" open={menu === 'dept'} onToggle={() => setMenu(m => m === 'dept' ? null : 'dept')}>
          {BRIEF_DEPTS.map(d => <button type="button" key={d} role="option" aria-selected={f.dept === d} className={f.dept === d ? 'nbw-sel' : ''} onClick={() => { if (d !== f.dept) set({dept: d, actions: [], other: '', roles: [], tasks: {}, approvers: {}, informed: [], rtm: false}); setMenu(null); }}>{ai(d)}</button>)}
        </Dropdown>{reqHint(!f.dept)}</div>
        {isStudio(f.dept) && <div className="nbw-assoc"><span className="nbw-label">שיוך <b>*</b></span><div className="nbw-seg" role="radiogroup" aria-label="שיוך">
          {(['קריאייטיב', 'סושיאל'] as Assoc[]).map(a => <button type="button" key={a} role="radio" aria-checked={f.association === a} className={f.association === a ? 'nbw-on' : ''} onClick={() => set({association: a, approvers: {}, informed: []})}>{a}</button>)}
        </div></div>}
      </div>
    </Section>
    {f.dept && <Section n={4} title={'המשימה · ' + ai(f.dept)}>
      <Field label={<>פעולות <b>*</b> <button type="button" className="nbw-info" aria-label="מה כוללת כל פעולה" onClick={() => setInfo(true)}><InfoSoft/></button></>}>
        <Dropdown value={shorts.join(', ')} placeholder="בחירת פעולות" open={menu === 'actions'} onToggle={() => setMenu(m => m === 'actions' ? null : 'actions')}>
          {catalog.map(a => { const on = f.actions.includes(a.name); return <label key={a.name} className={'nbw-check-item' + (on ? ' nbw-sel' : '')}>
            <input type="checkbox" checked={on} onChange={() => set({actions: on ? f.actions.filter(x => x !== a.name) : [...f.actions, a.name]})}/><span>{ai(a.name)}</span></label>; })}
          <div className="nbw-other"><span>אחר:</span><input className="nbw-input" placeholder="פעולה שלא ברשימה" value={f.other} onChange={e => set({other: e.target.value})}/></div>
        </Dropdown>
        <small className="nbw-hint">{tried && !(f.actions.length || f.other.trim()) ? <span className="nbw-err">יש לבחור לפחות פעולה אחת</span> : 'אפשר לבחור יותר מפעולה אחת'}</small>
      </Field>
      {base.quickFix ? <p className="nbw-quick-note">קופה קטנה · בלי דדליין. הבריף ישובץ להיום, בראש הרשימה.</p> : <div className="nbw-deadline-row">
        <Field label="מועד הגשה" req><label className={'nbw-input nbw-date' + miss(!deadlineOk)} onClick={e => { const i = (e.currentTarget as HTMLElement).querySelector('input'); try { i?.showPicker(); } catch {} }}><Calendar/><span className={f.deadline ? '' : 'nbw-ph'}>{f.deadline ? `${f.deadline.slice(8, 10)}.${f.deadline.slice(5, 7)}.${f.deadline.slice(0, 4)} · ${f.deadline.slice(11, 16)}` : 'בחירת תאריך ושעה'}</span><input type="datetime-local" step={900} value={f.deadline} onChange={e => set({deadline: e.target.value})} aria-label="מועד הגשה"/></label>
          {tried && f.deadline && isWeekendDate(f.deadline) ? <small className="nbw-err">אין הגשות בסוף השבוע</small> : reqHint(!f.deadline)}</Field>
        {rtmAllowed && <Field label="RTM"><div className="nbw-seg nbw-seg-sm" role="radiogroup" aria-label="RTM">
          {[true, false].map(v => <button type="button" key={String(v)} role="radio" aria-checked={f.rtm === v} className={f.rtm === v ? 'nbw-on' : ''} onClick={() => set({rtm: v})}>{v ? 'כן' : 'לא'}</button>)}
        </div></Field>}
      </div>}
    </Section>}
  </>;

  const roleTask = (r: {label: string; task: string}) => {
    const opts = approverOptions(f, r.label), chosen = chosenApprovers(f, r.label);
    return <div className="nbw-role-body">
      <label className="nbw-task"><span>{r.task}:</span>
        <textarea autoFocus={!form} className={miss(!(f.tasks[r.label] || '').trim())} placeholder={`מה צריך לבצע? ${r.label === 'יוצרי תוכן' ? 'למשל: 3 פוסטים וסטורי לקראת ההשקה' : r.label === 'ארט' ? 'למשל: פיתוח לוגו למהלך' : 'למשל: שתי חלופות לכותרת'}`} value={f.tasks[r.label] || ''} onChange={e => set({tasks: {...f.tasks, [r.label]: e.target.value}})}/></label>
      {opts.length > 0 && <Field label={`גורמים מאשרים תוצרי ${r.label === 'יוצרי תוכן' ? 'יוצרי התוכן' : r.label}`}>
        <Dropdown value={chosen.join(', ')} placeholder="בחירת גורמים מאשרים" open={menu === 'ap-' + r.label} onToggle={() => setMenu(m => m === 'ap-' + r.label ? null : 'ap-' + r.label)}>
          {opts.map(o => { const on = chosen.includes(o); return <label key={o} className={'nbw-check-item' + (on ? ' nbw-sel' : '')}><input type="checkbox" checked={on} onChange={() => set({approvers: {...f.approvers, [r.label]: on ? chosen.filter(x => x !== o) : [...chosen, o]}})}/><span>{ai(o)}</span></label>; })}
          {f.dept === 'סושיאל' && <small className="nbw-menu-note">שני מאשרים מאשרים לפי הסדר.</small>}
        </Dropdown></Field>}
    </div>;
  };
  const s3 = f.dept ? <>
    <Section n={5} title="תפקידים נדרשים" req>
      <div className="nbw-roles">{roleList.map(r => {
        const on = f.roles.includes(r.label), open = on && (form || focusRole === r.label || f.roles.length === 1 && !focusRole || !(f.tasks[r.label] || '').trim());
        return <div key={r.label} className={'nbw-role' + (on ? ' nbw-on' : '')}>
          <div className="nbw-role-head">
            <label className="nbw-check"><input type="checkbox" checked={on} onChange={() => { const roles = on ? f.roles.filter(x => x !== r.label) : [...f.roles, r.label]; set({roles, informed: f.informed.filter(x => x !== r.label)}); setFocusRole(on ? null : r.label); }}/><span>{ai(r.label)}</span></label>
            {on && !open && <button type="button" className="nbw-role-sum" onClick={() => setFocusRole(r.label)}><span>{f.tasks[r.label]}</span><Chevron/></button>}
          </div>
          {open && roleTask(r)}
        </div>;
      })}</div>
      {reqHint(!f.roles.length, 'יש לבחור תפקיד אחד לפחות')}
    </Section>
    {informedOptions(f).length > 0 && <Section n={6} title="תפקידים לידיעה" note="לא חובה. מחוברים לצ׳אט הבריף ומקבלים עדכונים, בלי משימה ובלי אישור.">
      <div className="nbw-inline-checks">{informedOptions(f).concat(f.informed.filter(x => !informedOptions(f).includes(x))).map(r => { const on = f.informed.includes(r); return <label key={r} className="nbw-check"><input type="checkbox" checked={on} onChange={() => set({informed: on ? f.informed.filter(x => x !== r) : [...f.informed, r]})}/><span>{r}</span></label>; })}</div>
    </Section>}
  </> : null;

  const s4 = <Section n={7} title="תוצרים וחומרים">
    <Field label={<span className="nbw-label-row"><span>תוצרים נדרשים <b>*</b></span>{thinking && <span className="nbw-stepper"><span>מס. כיוונים</span><button type="button" aria-label="פחות כיוונים" onClick={() => set({directions: Math.max(1, f.directions - 1)})}>−</button><b>{f.directions}</b><button type="button" aria-label="עוד כיוון" onClick={() => set({directions: Math.min(9, f.directions + 1)})}>+</button></span>}</span>}>
      <textarea className={'nbw-input nbw-area-sm' + miss(!f.deliverables.trim())} placeholder="תוצר בכל שורה. למשל: 3 פוסטים · סטורי · רילז 30 שניות" value={f.deliverables} onChange={e => set({deliverables: e.target.value})}/>
      <small className="nbw-hint">כל שורה נספרת כתוצר</small>
    </Field>
    <Field label="חומרים וקישורים"><textarea className="nbw-input nbw-area-sm" placeholder="קישור בכל שורה" value={f.materials} onChange={e => set({materials: e.target.value})}/></Field>
  </Section>;

  /* ---------- header ---------- */
  const logo = CLIENT_LOGOS[f.client];
  const sub = [f.briefNumber && 'מס׳ ' + f.briefNumber, f.topic, f.dept && step !== 2 ? f.dept : null, step === 3 || step === 4 || form ? shorts.join(' ו') : null].filter(Boolean).join(' · ');
  const header = step === 1 && !form || !f.title.trim()
    ? <div className="nbw-head-text"><h2>פתיחת בריף חדש</h2><p>{isFemaleName(accountName) ? 'תקציבאית' : 'תקציבאי'}: {accountName}</p></div>
    : <div className="nbw-head-brief">{f.client && <span className="nbw-logo">{logo ? <img src={'/client-logos/' + logo} alt=""/> : <span>{f.client.slice(0, 1)}</span>}</span>}
      <div className="nbw-head-text"><h2 dir="auto">{f.title}</h2><p>{ai(sub)}</p></div></div>;

  const tools = <div className="nbw-tools">
    <button type="button" className="nbw-x" aria-label="סגירה" title="סגירה" onClick={onClose}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>
    {(step === 1 || step === 2 || step === 3 || step === 4) && <WizardTools onStart={step !== 1 && !form ? () => { setForm(false); setStep(1); } : undefined} onForm={() => setForm(x => !x)} formOn={form}/>}
  </div>;

  let body: ReactNode, actions: ReactNode = null;
  if (step === 'sent') body = <div className="nbw-sent"><img className="nbw-rocket" src="/design-icons/rocket-red.svg" alt=""/><h2>הבריף נשלח לטראפיק</h2></div>;
  else if (step === 'next') body = <div className="nbw-next"><h2>{she ? 'מה תרצי לעשות עכשיו?' : 'מה תרצה לעשות עכשיו?'}</h2><div className="nbw-actions nbw-center">
    <button type="button" className="nbw-btn nbw-primary" onClick={() => restart(true)}>בריף נוסף באותו מספר</button>
    <button type="button" className="nbw-btn nbw-dark" onClick={() => restart(false)}>בריף חדש</button>
    <button type="button" className="nbw-btn nbw-light" onClick={onClose}>לצאת</button></div></div>;
  else if (form) {
    body = <div className="nbw-scroll">{s1}{s2}{s3}{f.dept && s4}{error && <p className="nbw-err nbw-form-err">{error}</p>}</div>;
    actions = <div className="nbw-actions"><button type="button" className="nbw-btn nbw-primary" onClick={send}>שליחה לאישור טראפיק</button><button type="button" className="nbw-btn nbw-light" onClick={() => onSaveDraft(built())}>שמירת טיוטה</button><button type="button" className="nbw-btn nbw-light" onClick={() => setForm(false)}>חזרה לאשף</button></div>;
  } else {
    body = <div className="nbw-scroll">{step === 1 ? s1 : step === 2 ? s2 : step === 3 ? s3 : s4}</div>;
    actions = <div className="nbw-actions">
      {step === 4 ? <button type="button" className="nbw-btn nbw-primary" onClick={send}>שליחה לאישור טראפיק</button> : <button type="button" className="nbw-btn nbw-primary" onClick={next}>הבא</button>}
      {step === 1 ? <button type="button" className="nbw-btn nbw-dark" onClick={onClose}>ביטול</button> : <button type="button" className="nbw-btn nbw-dark" onClick={() => { setTried(false); setStep((step - 1) as Step); }}>הקודם</button>}
      <button type="button" className="nbw-btn nbw-light" onClick={() => onSaveDraft(built())}>שמירת טיוטה</button>
      {step === 4 && <button type="button" className="nbw-btn nbw-light" onClick={() => setForm(true)}>צפייה בטופס</button>}
    </div>;
  }

  return <div className="nbw-backdrop" dir="rtl" lang="he" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={'nbw-card' + (form ? ' nbw-form' : '') + (step === 'sent' || step === 'next' ? ' nbw-center' : '')} role="dialog" aria-modal="true" aria-label="פתיחת בריף חדש">
      {tools}
      {step !== 'sent' && step !== 'next' && <header className="nbw-head">{header}</header>}
      {body}
      {actions}
      {dup && <div className="nbw-overlay"><div className="nbw-pop">
        <button type="button" className="nbw-x nbw-pop-x" aria-label="סגירה" onClick={() => setDup(null)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>
        <h3>כבר קיים בריף תחת מספר זה</h3><p className="nbw-pop-sub">מספר בריף {f.briefNumber}</p>
        <div className="nbw-pop-box"><dl>
          <div><dt>לקוח:</dt><dd>{dup[0].client}</dd></div><div><dt>נושא הבריף:</dt><dd>{dup[0].title}</dd></div>
          {dup[0].topic && <div><dt>נושא כללי:</dt><dd>{dup[0].topic}</dd></div>}
          <div><dt>{isFemaleName(USERS[briefAccount(dup[0])].full) ? 'תקציבאית:' : 'תקציבאי:'}</dt><dd>{USERS[briefAccount(dup[0])].full}</dd></div></dl>
          <p className="nbw-pop-cap">בריפים קיימים במספר:</p>
          {dup.map(b => { const m = rowMeta(b), st = ['completed', 'closed'].includes(b.stage) || b.work === 'done' ? ['done', 'בוצע'] : b.work === 'working' ? ['working', 'בעבודה'] : ['waiting', 'בהמתנה'];
            return <div key={b.id} className="nbw-pop-row" data-st={st[0]}><span>{ai(m.dept + ' · ' + m.action)}</span><i>{st[1]}</i></div>; })}
        </div>
        <p>להכניס בריף נוסף מקושר תחת אותו מספר? הפרטים הבסיסיים ימולאו אוטומטית.</p>
        <div className="nbw-actions nbw-start"><button type="button" className="nbw-btn nbw-primary" onClick={() => { const s = dup[0]; set({client: clients.includes(s.client) ? s.client : f.client, title: s.title, topic: s.topic || rowTopic(s), background: f.background || s.background}); setDup(null); setTried(false); setStep(2); }}>כן, להכניס בריף מקושר</button><button type="button" className="nbw-btn nbw-light" onClick={() => setDup(null)}>ביטול</button></div>
        <small className="nbw-hint">״ביטול״ מחזיר לשדה המספר, למקרה שהוזן מספר שגוי.</small>
      </div></div>}
      {info && f.dept && <div className="nbw-overlay" onPointerDown={e => { if (e.target === e.currentTarget) setInfo(false); }}><div className="nbw-pop nbw-info-pop">
        <button type="button" className="nbw-x nbw-pop-x" aria-label="סגירה" onClick={() => setInfo(false)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>
        <h4>פעולות · {ai(f.dept)}</h4>
        {catalog.map(a => <div key={a.name} className="nbw-info-row"><strong>{ai(a.name)}</strong><span>{ai(a.info)}</span></div>)}
      </div></div>}
    </div>
  </div>;
}

function rowTopic(b: Brief) { return /קמפיין/.test(b.title) ? 'קמפיין' : /מבצע|מהלך/.test(b.title) ? 'מהלך' : 'אלמנטים בודדים'; }

/** An existing brief (draft / revision) back into the form. */
function fromBrief(b: Brief, existing: boolean): Fields {
  const f = fresh(b);
  if (!existing) return f;
  const dept = b.rowDept || rowMeta(b).dept;
  const roles: string[] = [], tasks: Record<string, string> = {};
  for (const r of DEPT_ROLES[dept]) if (b.roles.includes(r.role) && !roles.some(x => LABEL_ROLE[x] === r.role)) { roles.push(r.label); tasks[r.label] = b.roleTasks[r.role] || ''; }
  const catalog = ACTIONS[dept];
  const acts = (b.actions || [rowMeta(b).action]).map(s => catalog.find(a => a.short === s)?.name || s);
  return {...f, dept, topic: b.topic || rowTopic(b), deadline: b.deadline, roles, tasks,
    actions: acts.filter(a => catalog.some(c => c.name === a)), other: acts.filter(a => !catalog.some(c => c.name === a)).join(', ')};
}

function Section({n, title, note, req, children}: {n: number; title: string; note?: string; req?: boolean; children: ReactNode}) {
  return <section className="nbw-section"><h3>{n} · {title}{req && <b> *</b>}</h3>{note && <p className="nbw-note">{note}</p>}{children}</section>;
}
function Field({label, req, children}: {label: ReactNode; req?: boolean; children: ReactNode}) {
  return <div className="nbw-field"><span className="nbw-label">{label}{req && <b> *</b>}</span>{children}</div>;
}
