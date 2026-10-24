"use client";
// Team member's execution summary, in the wizard card language (Figma forms). One sheet, serious copy.
// Sent to the account manager in the brief chat (or first to the approver); traffic is always informed.
import {useEffect, useRef, useState} from 'react';

export interface SummaryFieldsV2 {note: string; performed: string; sent: string; links: string; info: string[]}
export interface SummaryPerson {id: string; name: string; role: string}

export default function SummaryFormV2({briefTitle, client, sub, author, accountName, trafficName, trafficId, approver, others, deliverables, onCancel, onSend}: {
  briefTitle: string; client: string; sub: string; author: string; accountName: string; trafficName: string; trafficId: string;
  approver: {name: string; roleTitle: string} | null; others: SummaryPerson[]; deliverables: string[];
  onCancel: () => void; onSend: (f: SummaryFieldsV2) => void;
}) {
  const [note, setNote] = useState(''), [performed, setPerformed] = useState(''), [sent, setSent] = useState(''), [links, setLinks] = useState('');
  const [done, setDone] = useState<string[]>(deliverables), [info, setInfo] = useState<string[]>([]);
  const [tried, setTried] = useState(false), [phase, setPhase] = useState<'form' | 'sent'>('form');
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const first = (n: string) => n.split(' ')[0];
  const ok = !!performed.trim() || done.length > 0;
  const send = () => {
    setTried(true); if (!ok) return;
    const delivered = deliverables.length ? 'תוצרים שהושלמו: ' + (done.length ? done.join(', ') : 'אין') : '';
    const f: SummaryFieldsV2 = {note: note.trim(), performed: [performed.trim(), delivered].filter(Boolean).join('\n') || 'המשימה הושלמה.', sent: sent.trim(), links: links.split('\n').map(s => s.trim()).filter(Boolean).join('\n'), info: [trafficId, ...info]};
    setPhase('sent'); timer.current = window.setTimeout(() => onSend(f), 1700);
  };
  const route = approver ? `הסיכום יעבור קודם ל${approver.name} (${approver.roleTitle}) לאישור, ואחרי האישור ל${accountName}. ${trafficName} מהטראפיק מקבל/ת עדכון.` : `הסיכום יישלח ל${accountName} בצ׳אט הבריף. ${trafficName} מהטראפיק מקבל/ת עדכון.`;
  return <div className="nbw-backdrop nsf" dir="rtl" lang="he" onPointerDown={e => { if (e.target === e.currentTarget && phase === 'form') onCancel(); }}>
    <div className={'nbw-card' + (phase === 'sent' ? ' nbw-center' : '')} role="dialog" aria-modal="true" aria-label="סיכום ביצוע">
      {phase === 'sent' ? <div className="nbw-sent"><img className="nbw-rocket" src="/design-icons/rocket-red.svg" alt=""/><h2>הסיכום נשלח{approver ? ' לאישור' : ''}</h2></div> : <>
        <div className="nbw-tools"><button type="button" className="nbw-x" aria-label="סגירה" onClick={onCancel}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button></div>
        <header className="nbw-head"><div className="nbw-head-text"><h2>סיכום ביצוע</h2><p>{client} · {briefTitle}{sub ? ' · ' + sub : ''}</p></div></header>
        <div className="nbw-scroll">
          <section className="nbw-section"><h3>1 · מה בוצע<b> *</b></h3><p className="nbw-note">בקצרה: מה נעשה, ומה חשוב לדעת לפני שליחה ללקוח.</p>
            {deliverables.length > 0 && <div className="nsf-checks">{deliverables.map(d => { const on = done.includes(d); return <label key={d} className="nbw-check"><input type="checkbox" checked={on} onChange={() => setDone(x => on ? x.filter(y => y !== d) : [...x, d])}/><span>{d}</span></label>; })}</div>}
            <textarea className={'nbw-input nbw-area-sm' + (tried && !ok ? ' nbw-missing' : '')} placeholder="למשל: שלוש חלופות לכותרת, הנבחרת מסומנת בקובץ." value={performed} onChange={e => setPerformed(e.target.value)}/>
          </section>
          <section className="nbw-section"><h3>2 · קבצים וקישורים</h3><p className="nbw-note">קישור בכל שורה. אפשר להוסיף הסבר קצר על מה שנשלח.</p>
            <div className="nbw-grid"><textarea className="nbw-input nbw-area-sm" placeholder="קישור בכל שורה" value={links} onChange={e => setLinks(e.target.value)}/><textarea className="nbw-input nbw-area-sm" placeholder="מה נשלח? (לא חובה)" value={sent} onChange={e => setSent(e.target.value)}/></div>
          </section>
          <section className="nbw-section"><h3>3 · הודעה ל{first(accountName)}</h3><p className="nbw-note">לא חובה. תופיע בראש הסיכום בצ׳אט.</p>
            <textarea className="nbw-input nbw-area-sm" placeholder={`כמה מילים ל${first(accountName)}`} value={note} onChange={e => setNote(e.target.value)}/>
          </section>
          {others.length > 0 && <section className="nbw-section"><h3>4 · לידיעה</h3><p className="nbw-note">לא חובה. מקבלים את הסיכום לידיעה, בלי אישור.</p>
            <div className="nbw-inline-checks">{others.map(o => { const on = info.includes(o.id); return <label key={o.id} className="nbw-check"><input type="checkbox" checked={on} onChange={() => setInfo(x => on ? x.filter(y => y !== o.id) : [...x, o.id])}/><span>{o.name} · {o.role}</span></label>; })}</div>
          </section>}
          <p className="nsf-route">{route}</p>
        </div>
        <div className="nbw-actions"><button type="button" className="nbw-btn nbw-primary" onClick={send}>{approver ? `שליחה לאישור ${first(approver.name)}` : `שליחה ל${first(accountName)}`}</button><button type="button" className="nbw-btn nbw-light" onClick={onCancel}>ביטול</button></div>
        <span className="nsf-author" aria-hidden>{author}</span>
      </>}
    </div>
  </div>;
}
