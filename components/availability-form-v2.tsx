"use client";
// Team member availability & notes, Figma ASSETS "זמינות והערות" (4 states, Oct 2026).
// Wizard card language: red title with the person's photo, a status dropdown tinted by status, planned absences as rows
// (type · from · to, each tinted by type), "+ הוספת היעדרות", notes, save / cancel. Sickness may stay open: "עד תאריך: אין צפי".
import {useState} from 'react';
import {createPortal} from 'react-dom';
import UserAvatar from '@/components/user-avatar';
import DateField from '@/components/date-field';
import {WizardToolsV2, ChevronDownV2} from './wizard-tools-v2';
import {memberUser, type Member} from '@/lib/briefly';

type Absence = Member['absences'][number];
const TYPES = ['חופשה', 'מחלה', 'יום צילום', 'לא זמין'] as const;
const STATUS = ['פעיל', 'חופשה', 'מחלה', 'יום צילום', 'לא זמין'] as const;
const label = (t: string) => t === 'חופשה' ? 'בחופש' : t === 'יום צילום' ? 'ביום צילום' : t || 'לא זמין';
const tone = (t: string) => t === 'פעיל' ? 'active' : t === 'חופשה' ? 'vacation' : t === 'מחלה' ? 'sick' : 'away';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const plus = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const Pencil = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10.8 2.7l2.5 2.5L5.6 12.9 2.6 13.4l.5-3z"/></svg>;
const Trash = () => <svg width="15" height="15" viewBox="0 0 21 21" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2.57 5.14H18"/><path d="M6.86 5.14V3.43c0-.95.77-1.71 1.71-1.71H12c.95 0 1.71.77 1.71 1.71v1.71"/><path d="M16.29 5.14v12c0 .95-.77 1.71-1.71 1.71H6c-.95 0-1.71-.77-1.71-1.71v-12"/><path d="M8.57 9.43v5.14M12 9.43v5.14"/></svg>;
const PlusCircle = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" aria-hidden><circle cx="8" cy="8" r="6.6"/><path d="M8 5.2v5.6M5.2 8h5.6"/></svg>;

export default function AvailabilityFormV2({member, onClose, onSave}: {member: Member; onClose: () => void; onSave: (m: Member) => void}) {
  const [m, setM] = useState<Member>(() => structuredClone(member));
  const [menu, setMenu] = useState<string | null>(null);
  const status = m.active ? 'פעיל' : (m.reason || 'לא זמין');
  const setStatus = (s: string) => {
    setMenu(null);
    if (s === 'פעיל') { setM({...m, active: true, reason: ''}); return; }
    const has = m.absences.some(a => a.type === s);
    setM({...m, active: false, reason: s, absences: has ? m.absences : [{type: s, from: today(), to: s === 'מחלה' ? '' : plus(1), note: ''}, ...m.absences]});
  };
  const edit = (i: number, patch: Partial<Absence>) => setM({...m, absences: m.absences.map((a, k) => k === i ? {...a, ...patch} : a)});
  const node = <div className="nbw-backdrop naf" dir="rtl" lang="he" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <form className="nbw-card naf-card" role="dialog" aria-modal="true" aria-label={'זמינות והערות · ' + m.name} onSubmit={e => { e.preventDefault(); onSave(m); }}>
      <WizardToolsV2 onClose={onClose}/>
      <header className="nbw-head"><div className="nbw-head-brief"><span className="nbw-logo naw-person-logo"><UserAvatar id={memberUser(m.id)} name={m.name}/></span><div className="nbw-head-text"><h2>זמינות והערות · {m.name}</h2></div></div></header>
      <div className="nbw-scroll naf-scroll">
        <section className="naf-sec"><h3>סטטוס נוכחי</h3>
          <div className="naf-drop">
            <button type="button" className="naf-input naf-status" data-tone={tone(status)} aria-expanded={menu === 'status'} onClick={() => setMenu(menu === 'status' ? null : 'status')}><span>{status === 'פעיל' ? 'פעיל' : label(status)}</span><ChevronDownV2/></button>
            {menu === 'status' && <div className="nbw-menu naf-menu" role="listbox">{STATUS.map(s => <button type="button" role="option" key={s} aria-selected={s === status} className={s === status ? 'nbw-on' : ''} onClick={() => setStatus(s)}>{s === 'פעיל' ? 'פעיל' : label(s)}</button>)}</div>}
          </div>
        </section>
        <section className="naf-sec"><h3>היעדרויות מתוכננות</h3>
          {m.absences.map((a, i) => <div className="naf-row" key={i} data-tone={tone(a.type)}>
            <div className="naf-drop naf-type">
              <div className="naf-input" data-tone={tone(a.type)}>
                <button type="button" className="naf-type-btn" aria-label="סוג היעדרות" aria-expanded={menu === 'type' + i} onClick={() => setMenu(menu === 'type' + i ? null : 'type' + i)}>{label(a.type)}</button>
                <span className="naf-tools"><button type="button" aria-label="עריכת סוג ההיעדרות" onClick={() => setMenu('type' + i)}><Pencil/></button><button type="button" aria-label="מחיקת ההיעדרות" onClick={() => setM({...m, absences: m.absences.filter((_, k) => k !== i)})}><Trash/></button></span>
              </div>
              {menu === 'type' + i && <div className="nbw-menu naf-menu" role="listbox">{TYPES.map(t => <button type="button" role="option" key={t} aria-selected={t === a.type} className={t === a.type ? 'nbw-on' : ''} onClick={() => { edit(i, {type: t}); setMenu(null); }}>{label(t)}</button>)}</div>}
            </div>
            <DateField className="naf-input naf-date" data-tone={tone(a.type)} prefix="מתאריך:" value={a.from} onChange={e => edit(i, {from: e.target.value})}/>
            <DateField className="naf-input naf-date" data-tone={tone(a.type)} prefix="עד תאריך:" emptyText="אין צפי" clearLabel={a.type === 'מחלה' ? 'אין צפי' : undefined} value={a.to} onChange={e => edit(i, {to: e.target.value})}/>
          </div>)}
          <button type="button" className="naf-add" onClick={() => setM({...m, absences: [...m.absences, {type: 'חופשה', from: plus(1), to: plus(2), note: ''}]})}><PlusCircle/><span>הוספת היעדרות</span></button>
        </section>
        <section className="naf-sec"><h3>הערות</h3>
          <textarea className="naf-input naf-notes" value={m.notes} onChange={e => setM({...m, notes: e.target.value})} aria-label="הערות"/>
        </section>
      </div>
      <div className="nbw-actions"><button type="submit" className="nbw-btn nbw-primary">שמירת שינויים</button><button type="button" className="nbw-btn nbw-light" onClick={onClose}>ביטול</button></div>
    </form>
  </div>;
  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
}
