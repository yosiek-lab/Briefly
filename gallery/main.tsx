// Briefly v2 component gallery: every v2 component in every state, RTL, on the app canvas.
// Standalone entry (gallery.html + vite.gallery.config.ts); it does not load the app or its stylesheet.
import {StrictMode, useState, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import '@/components/v2/styles';
import './gallery.css';
import {USERS, CLIENTS} from '@/lib/briefly';
import {demoProfilePhoto} from '@/lib/user-appearance';
import {
  V2Scope, Avatar, CountCircle, Badge, MessageCard, UpdateCard, BriefRow, BriefDrawer, AccountDrawerCard, TeamDrawerCard,
  type AvatarImage, type MessageCardState, type BriefRowStatus,
} from '@/components/v2';

// Demo people from the app seed (lib/briefly.ts USERS + seed members) with their demo portraits.
const photo = (id: string): AvatarImage => { const p = demoProfilePhoto(id); return {src: p.src, index: p.portrait ?? 0}; };
const yaniv = {name: USERS.art.full, image: photo('art')};
const maya = {name: USERS.traffic.full, image: photo('traffic')};
const reut = {name: USERS.account.full, role: USERS.account.role, image: photo('account')};
const dana = {name: 'דנה אבידר', role: 'ארט', image: photo('member-dana')};
const shani = {name: 'שני לביא', role: 'קופי', image: photo('member-shani')};
const nova = CLIENTS[0].name; // נובה מרקט
const at = (d: number, m: number, h: number, min: number) => new Date(2026, m - 1, d, h, min);
const question = 'מאיה, יש שתי חלופות קצרות לכותרת הסטורי. איזו מהן נוכל להעביר לאישור הלקוח לפני התאמת העיצוב של יניב?';

function Section({title, note, children}: {title: string; note?: string; children: ReactNode}) {
  return (
    <section className="g-section">
      <h2 className="bv2-text-panel-heading">{title}</h2>
      {note && <p className="bv2-text-panel-subtitle g-note">{note}</p>}
      <div className="g-items">{children}</div>
    </section>
  );
}
function Item({label, id, children, wide}: {label: string; id?: string; children: ReactNode; wide?: boolean}) {
  return (
    <figure className={'g-item' + (wide ? ' g-wide' : '')}>
      <figcaption className="bv2-text-panel-subtitle" dir="auto">{label}</figcaption>
      <div id={id} className="g-shot">{children}</div>
    </figure>
  );
}

function InteractiveCard() {
  const [open, setOpen] = useState(true);
  const [sent, setSent] = useState<string[]>([]);
  return <>
    <MessageCard state={open ? 'open' : 'collapsed'} title={`${nova} · קולקציית החורף`} message={{from: yaniv, at: at(11, 10, 14, 5), body: question}}
      onToggle={() => setOpen(o => !o)} onSend={t => setSent(s => [...s, t])}/>
    {sent.length > 0 && <p className="bv2-text-panel-subtitle">נשלח: {sent.join(' | ')}</p>}
  </>;
}

const CARD_STATES: {state: MessageCardState; label: string; id?: string}[] = [
  {state: 'collapsed', label: 'Collapsed', id: 'cmp-card-collapsed'},
  {state: 'open', label: 'Open', id: 'cmp-card-open'},
  {state: 'thread-closed', label: 'Thread closed'},
  {state: 'thread-open', label: 'Thread open'},
  {state: 'private', label: 'Private'},
];

function Gallery() {
  const [expanded, setExpanded] = useState<number[]>([2]);
  const toggle = (i: number) => setExpanded(e => (e.includes(i) ? e.filter(x => x !== i) : [...e, i]));
  const rows: {status: Exclude<BriefRowStatus, 'draft'>; title: string; client: string; day: string; time: string; pencil?: boolean; hourglass?: boolean; chat?: 'read' | 'unread'}[] = [
    {status: 'working', client: nova, title: 'מבצעי סוף השבוע', day: 'היום', time: '14:00'},
    {status: 'done', client: nova, title: 'מבצעי סוף השבוע', day: 'היום', time: '14:00', pencil: true},
    {status: 'working', client: CLIENTS[3].name, title: 'קמפיין קפה קר לדרך', day: 'מחר', time: '17:00', chat: 'unread'},
    {status: 'waiting', client: CLIENTS[4].name, title: 'באנרים לחבילת גלישה משפחתית', day: 'היום', time: '18:00', hourglass: true, chat: 'read'},
    {status: 'done', client: CLIENTS[5].name, title: 'מודעות למארזי שוקולד לחג', day: '12.10', time: '18:00', pencil: true, hourglass: true, chat: 'read'},
  ];
  return (
    <V2Scope className="g-page">
      <header className="g-head">
        <h1 className="bv2-text-panel-page-title">Briefly v2 · גלריית רכיבים</h1>
        <p className="bv2-text-panel-subtitle">כל הרכיבים בכל המצבים, מתוך ה-Design System בפיגמה (AVAojFzIFdIBnEZxLHicMr). טוקנים: app/styles/tokens.css.</p>
      </header>

      <Section title="Message card" note="אווטאר מימין לשורת ״מאת״, חץ ו-X בפינה השמאלית העליונה (משבצות 20 צמודות, דיו 6.5), רווח אווטאר–טקסט 7, ללא קו מתאר.">
        {CARD_STATES.map(c => (
          <Item key={c.state} label={c.label} id={c.id}>
            <MessageCard state={c.state} title={`${nova} · קולקציית החורף`}
              message={c.state === 'private' ? {from: maya, at: at(11, 10, 14, 5)} : c.state === 'thread-open' ? {from: maya, at: at(11, 10, 14, 5), body: question} : {from: yaniv, at: at(11, 10, 14, 5), body: question}}
              earlier={c.state === 'thread-open' ? {from: yaniv, at: at(11, 10, 14, 5), body: question} : undefined}/>
          </Item>
        ))}
        {(['blue', 'green', 'gray'] as const).map(tone => (
          <Item key={tone} label={`System ${tone}`}>
            <MessageCard state="system" tone={tone} title={`${nova} · קולקציית החורף`}
              message={{at: tone === 'green' ? at(19, 10, 17, 4) : at(13, 10, 15, 46), body: tone === 'green' ? 'אלון כרמי סיים עבודה.' : 'אלון כרמי התחיל/חידש עבודה.'}}/>
          </Item>
        ))}
        <Item label="אינטראקטיבי (חץ, תיבת תשובה שגדלה, שליחה)"><InteractiveCard/></Item>
      </Section>

      <Section title="Update card">
        <Item label="Done"><UpdateCard type="done" at={at(30, 9, 16, 40)} title="לומינה - השקת קולקציית הסתיו בדיגיטל" body="איתי רוזן סיים עבודה."/></Item>
        <Item label="Urgent"><UpdateCard type="urgent" at={at(30, 9, 16, 40)} title="לומינה - השקת קולקציית הסתיו בדיגיטל" body="מאיה, סיכומי הביצוע של איתי רוזן ואלון כרמי ועומר דגן עדיין חסרים."/></Item>
        <Item label="Done light"><UpdateCard type="done-light" at={at(30, 9, 16, 40)} title="לומינה - השקת קולקציית הסתיו בדיגיטל" body="מאיה, סיכומי הביצוע של איתי רוזן ואלון כרמי ועומר דגן עדיין חסרים."/></Item>
      </Section>

      <Section title="Brief row" note="מספר ״1.״ ב-RTL (הנקודה משמאל לספרה), עמודת דדליין ברוחב קבוע, שעון אפור 8px מהטקסט, אייקונים מונפשים של האפליקציה, תווית ריחוף מימין לאייקון.">
        <Item label="Working · collapsed" id="cmp-row" wide>
          <BriefRow status="working" index={1} client={nova} title="מבצעי סוף השבוע" deadline={{day: 'היום', time: '14:00'}}/>
        </Item>
        <Item label="Working · expanded (drawer)" id="cmp-row-expanded" wide>
          <BriefRow status="working" index={1} client={nova} title="מבצעי סוף השבוע" deadline={{day: 'היום', time: '14:00'}} expanded>
            <BriefDrawer>
              <AccountDrawerCard person={reut} details={[{label: 'מס בריף', value: '4325'}, {label: 'סוג', value: 'קריאייטיב'}, {label: 'סבב', value: '1'}]} aside={[{label: 'טראפיק', value: maya.name}, {label: 'הערות', value: 'אין הערות'}]}/>
              <TeamDrawerCard person={dana} status="working" assignedAt="19.10 · 11:29" startedAt="19.10 · 11:43"/>
              <TeamDrawerCard person={shani} status="working" assignedAt="19.10 · 11:29" startedAt="19.10 · 11:43"/>
            </BriefDrawer>
          </BriefRow>
        </Item>
        <Item label="כל האייקונים דולקים + בעלת הבריף (דשבורד משותף) · 4137:13272" id="cmp-row-all" wide>
          <BriefRow status="working" index={1} client={nova} title="מבצעי סוף השבוע" deadline={{day: 'היום', time: '14:00'}} owner={maya}
            icons={[
              {name: 'chat', label: 'צ׳אט'}, {name: 'transfer', label: 'העברה לטראפיקית'}, {name: 'pencil', label: 'שנסגור ת׳בריף?'},
              {name: 'hourglass', label: 'מחכים לאישור'}, {name: 'summary', label: 'סיכום ביצוע'}, {name: 'summary-missing', label: 'חסרים סיכומים'},
              {name: 'task', label: 'מחכים לסיכום ביצוע'}, {name: 'approve', label: 'אישור ביצוע'}, {name: 'alert', label: 'הבריף עודכן'},
            ]}/>
        </Item>
        <Item label="מספרים 9 ו-10 (הכותרות מיושרות, 6 בין הנקודה לכותרת)" id="cmp-row-numbers" wide>
          <div className="g-rows">
            {[9, 10, 99].map(n => <BriefRow key={n} status="waiting" index={n} client={nova} title="מבצעי סוף השבוע" deadline={{day: 'מחר', time: '17:00'}} owner={maya} icons={[{name: 'chat', label: 'צ׳אט'}]}/>)}
          </div>
        </Item>
        <Item label="כל הסטטוסים והאייקונים (לחיצה על החץ פותחת)" wide>
          <div className="g-rows">
            {rows.map((r, i) => (
              <BriefRow key={i} status={r.status} index={i + 1} client={r.client} title={r.title} deadline={{day: r.day, time: r.time}}
                expanded={expanded.includes(i)} onToggle={() => toggle(i)}
                pencil={r.pencil ? {label: 'מחכים לסיכום ביצוע'} : undefined}
                hourglass={r.hourglass ? {label: 'מחכים לאישור'} : undefined}
                chat={r.chat ? {label: r.chat === 'unread' ? 'יש לך הודעה' : 'צ׳אט', unread: r.chat === 'unread'} : undefined}>
                <BriefDrawer>
                  <AccountDrawerCard person={reut} details={[{label: 'מס בריף', value: String(4325 + i)}, {label: 'סבב', value: '1'}]} aside={[{label: 'טראפיק', value: maya.name}, {label: 'הערות', value: r.status === 'waiting' ? 'ממתין להשלמות!' : 'אין הערות'}]}/>
                  <TeamDrawerCard person={dana} status={r.status === "quickfix" ? "waiting" : r.status}  assignedAt="19.10 · 11:29" startedAt="19.10 · 11:43" finishedAt={r.status === 'done' ? '20.10 · 09:12' : undefined}/>
                </BriefDrawer>
              </BriefRow>
            ))}
            <div className="g-row-hover">
              <BriefRow status="working" index={12} client={nova} title="תווית ריחוף פתוחה (מצב קבוע להדגמה)" deadline={{day: '9.10', time: '16:00'}} pencil={{label: 'מחכים לסיכום ביצוע'}} chat={{label: 'יש לך הודעה', unread: true}}/>
            </div>
          </div>
        </Item>
      </Section>

      <Section title="Team card · Status bar" note="מודל השלישים: ממתין 1/3, בעבודה 2/3, הסתיים 3/3; מצבי מאשר: ריק, ממתין, בתיקונים, מאושר. גרסה קומפקטית: תווית 12.">
        <Item label="Drawer · Team=5 (two rows, includes an approver)" wide>
          <div className="bv2-row" data-status="working">
            <BriefDrawer>
              <AccountDrawerCard person={reut} details={[{label: 'מס בריף', value: '4325'}, {label: 'סוג', value: 'קריאייטיב'}, {label: 'סבב', value: '2'}]} aside={[{label: 'טראפיק', value: maya.name}, {label: 'הערות', value: 'ממתין להשלמות!'}]}/>
              <TeamDrawerCard person={dana} status="waiting" assignedAt="19.10 · 11:29"/>
              <TeamDrawerCard person={shani} status="working" assignedAt="19.10 · 11:29" startedAt="19.10 · 11:43"/>
              <TeamDrawerCard person={{...yaniv, role: USERS.art.role}} status="done" assignedAt="19.10 · 11:29" startedAt="19.10 · 11:43" finishedAt="20.10 · 09:12"/>
              <TeamDrawerCard person={{...maya, role: 'קריאייטיב'}} approver status="approval-revisions" sentAt="20.10 · 10:05"/>
            </BriefDrawer>
          </div>
        </Item>
        {(['approval-empty', 'approval-pending', 'approval-revisions', 'approved'] as const).map(st => (
          <Item key={st} label={`Approver · ${st}`}>
            <div className="g-team"><TeamDrawerCard person={{...maya, role: 'קריאייטיב'}} approver status={st} sentAt="20.10 · 10:05" approvedAt="20.10 · 12:30"/></div>
          </Item>
        ))}
        <Item label="Compact (label 12)"><div className="g-team"><TeamDrawerCard person={dana} compact status="working" assignedAt="19.10 · 11:29" startedAt="19.10 · 11:43"/></div></Item>
      </Section>

      <Section title="Count circle · Badge" note="'Polin V2 Num': ספרות במרכז העיגול, בגודל 100%. ״99+״ בבידוד LTR.">
        <Item label="Count circle: Active / Pending / Default / Plus (on the canvas colour)" id="cmp-count">
          <div className="g-inline" dir="ltr"><CountCircle state="active" count={25}/><CountCircle state="pending" count={3}/><CountCircle state="default" count={12}/><CountCircle state="plus"/></div>
        </Item>
        <Item label="Count circle 99+"><div className="g-inline"><CountCircle state="active" count={140}/><CountCircle state="pending" count={100}/></div></Item>
        <Item label="Badge"><div className="g-inline"><Badge count={6}/><Badge count={12}/><Badge count={250}/></div></Item>
      </Section>

      <Section title="Avatar" note="sm 22 · md 24 · lg 60, טבעת 1px מחוץ לעיגול (box-shadow), התמונה ממלאת את העיגול.">
        <Item label="sm / md / lg"><div className="g-inline"><Avatar name={maya.name} image={maya.image} size="sm"/><Avatar name={maya.name} image={maya.image} size="md"/><Avatar name={maya.name} image={maya.image} size="lg"/></div></Item>
        <Item label="md, white ring on accent"><div className="g-inline g-accent"><Avatar name={maya.name} image={maya.image} size="md" ring="white"/></div></Item>
        <Item label="ללא תמונה (ראשי תיבות)"><div className="g-inline"><Avatar name={yaniv.name} size="sm"/><Avatar name={yaniv.name} size="lg"/></div></Item>
      </Section>
    </V2Scope>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><Gallery/></StrictMode>);
