// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState } from 'react';
import { Search, Archive, ArrowRight, RotateCcw, History, BarChart3 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { MenuSelect } from '@/components/menu-select';
import { ORG_ROLES, roundCompletions, accountFn, displayBriefNumber, STAGES } from '@/lib/briefly';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { BriefStatistics } from '@/components/brief-statistics';
import SingleOpenDetails from '@/components/single-open-details';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const stamp = (e) =>
  e
    ? new Date(e).toLocaleString('he-IL', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'לא תועד';

export function StaffArchive({ data: data, onEdit: onEdit, onPeople: onPeople, embedded = false }) {
  let [query, setQuery] = useState(''),
    [role, setRole] = useState('all'),
    [selected, setSelected] = useState(''),
    [tab, setTab] = useState('history'),
    org = data.organization,
    archived = org.users.filter((e) => !e.active),
    person = archived.find((e) => e.id === selected),
    people = archived.filter(
      (e) => (e.name + ' ' + e.email).includes(query) && (role === 'all' || e.role === role),
    );
  if (!person)
    return (
      <>
        {!embedded && (
          <div className="admin-pastel-head">
            <div className="admin-pastel-title">
              <h2>
                {'ארכיון בעלי תפקיד · '}
                {archived.length}
              </h2>
              <p>
                משתמש שהופך ללא פעיל יוצא מהרשימות ומהשיבוצים, והבריפים, ההודעות והסטטיסטיקות שלו נשמרים כאן
              </p>
            </div>
          </div>
        )}
        <div className="admin-filter-bar">
          <label className="admin-search">
            {__jsx(Search, {
              size: 17,
            })}
            <Input
              aria-label="חיפוש בארכיון בעלי תפקיד"
              placeholder="חיפוש לפי שם או מייל"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <MenuSelect aria-label="תפקיד בארכיון" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="all">כל התפקידים</option>
            {Object.entries(ORG_ROLES).map(([e, t]) => (
              <option key={e} value={e}>
                {t}
              </option>
            ))}
          </MenuSelect>
        </div>
        {people.length ? (
          <div className="admin-table-wrap">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>בעל תפקיד</TableHead>
                  <TableHead>צוות בעת הארכוב</TableHead>
                  <TableHead>הועבר לארכיון</TableHead>
                  <TableHead>העברת אחריות</TableHead>
                  <TableHead>פעולות</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {people.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <strong>{e.name}</strong>
                      <small>
                        {e.job || ORG_ROLES[e.role]}
                        {' · '}
                        <bdi>{e.email}</bdi>
                      </small>
                    </TableCell>
                    <TableCell>
                      {e.archive?.teamName || org.teams.find((t) => t.id === e.teamId)?.name || 'ללא שיוך'}
                    </TableCell>
                    <TableCell>{stamp(e.archive?.at)}</TableCell>
                    <TableCell>
                      {org.users.find((p) => p.id === e.archive?.replacementId)?.name || 'לא נדרשה העברה'}
                    </TableCell>
                    <TableCell>
                      <button
                        className="btn small"
                        onClick={() => {
                          (setSelected(e.id), setTab('history'));
                        }}
                      >
                        פתיחת כרטיס הארכיון
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="admin-empty archive-empty">
            {__jsx(Archive, {
              size: 36,
            })}
            <h3>{archived.length ? 'אין תוצאות לסינון' : 'אין עדיין בעלי תפקיד בארכיון'}</h3>
            <p>בעריכת בעל תפקיד מסירים את הסימון ״משתמש פעיל״, ובוחרים מחליף אם יש לו עבודה פתוחה.</p>
            <button className="admin-soft-button" onClick={onPeople}>
              לניהול האנשים
            </button>
          </div>
        )}
      </>
    );
  let _ = person.memberId,
    briefs = data.briefs.filter(
      (b) =>
        person.archive?.briefIds.includes(b.id) ||
        Object.values(b.assignees).includes(_ || '') ||
        b.messages.some((m) => [person.id, _].includes(m.author)) ||
        (b.memberSummaries || []).some((e) => e.memberId === _) ||
        roundCompletions(b).some((e) => e.memberSummaries?.some((m) => m.memberId === _)) ||
        data.analytics?.records[b.id]?.sessions.some((e) => e.memberId === _) ||
        data.analytics?.records[b.id]?.responses?.some((e) => e.personId === person.id),
    ),
    events = (data.audit || [])
      .filter((e) => e.actorId === person.id || (e.entity === 'user' && e.entityId === person.id))
      .sort((e, b) => b.time.localeCompare(e.time));
  return (
    <div className="staff-archive-detail">
      <button className="text-link" onClick={() => setSelected('')}>
        <ArrowRight size={16} />
        {' חזרה לארכיון בעלי התפקיד'}
      </button>
      <header className="archive-person-heading">
        <div>
          <span className="admin-eyebrow">
            {'כרטיס ארכיון · '}
            {accountFn(person)}
          </span>
          <h2>{person.name}</h2>
          <p>
            {person.archive?.teamName || org.teams.find((e) => e.id === person.teamId)?.name}
            {' · הועבר לארכיון: '}
            {stamp(person.archive?.at)}
          </p>
        </div>
        <button className="btn" onClick={() => onEdit(person)}>
          <RotateCcw size={16} />
          {' עריכה והחזרה לפעילות'}
        </button>
      </header>
      <p className="admin-inline-note">
        {'העבודה ההיסטורית נשארת על שם '}
        {person.name}. החזרה לפעילות מאפשרת שיבוץ חדש; בריפים שכבר הועברו נשארים אצל המחליף.
      </p>
      <div className="archive-detail-tabs" role="tablist" aria-label="מידע בארכיון">
        <button role="tab" aria-selected={tab === 'history'} onClick={() => setTab('history')}>
          <History size={17} />
          {' היסטוריה ובריפים ('}
          {briefs.length})
        </button>
        <button role="tab" aria-selected={tab === 'statistics'} onClick={() => setTab('statistics')}>
          {__jsx(BarChart3, {
            size: 17,
          })}
          {' סטטיסטיקות וניתוח פרטני'}
        </button>
      </div>
      {tab === 'statistics' ? (
        <BriefStatistics key={person.id} data={data} initialPerson={person.id} />
      ) : (
        <div className="archive-history">
          <h3>בריפים שבהם היה מעורב</h3>
          <p className="subtle">בריפים מהדמו התפעולי. נתוני ההמחשה הנוספים מופיעים בלשונית הסטטיסטיקות.</p>
          {briefs.map((b) => {
            let summaries = [
                ...(b.memberSummaries || []),
                ...roundCompletions(b).flatMap((e) => e.memberSummaries || []),
              ].filter(
                (e, t, all) =>
                  e.memberId === _ &&
                  all.findIndex((t) => t.memberId === e.memberId && t.savedAt === e.savedAt) === t,
              ),
              messages = b.messages.filter((m) => [person.id, _].includes(m.author));
            return (
              <SingleOpenDetails key={b.id} className="archive-brief">
                <summary>
                  <strong>
                    {b.client}
                    {' · '}
                    {b.title}
                  </strong>
                  <span>
                    {'בריף '}
                    {displayBriefNumber(b)}
                    {' · סבב '}
                    {b.round}
                    {' · '}
                    {STAGES[b.stage]}
                  </span>
                </summary>
                <div className="archive-brief-body">
                  <p>
                    <strong>השיבוץ הנוכחי:</strong>{' '}
                    {Object.values(b.assignees)
                      .map((member) => data.members.find((m) => m.id === member)?.name)
                      .filter(Boolean)
                      .join(' · ') || 'טרם שובץ'}
                  </p>
                  {summaries.map((e, t) => (
                    <section key={t}>
                      <h4>
                        {'סבב '}
                        {e.round}
                        {' · '}
                        {e.name}
                        {' · '}
                        {stamp(e.savedAt)}
                      </h4>
                      <p>
                        <strong>בוצע:</strong> {e.performed}
                      </p>
                      {e.sent && (
                        <p>
                          <strong>נשלח:</strong> {e.sent}
                        </p>
                      )}
                      {e.links && (
                        <p>
                          <strong>קישורים לתוצרים:</strong>{' '}
                          {e.links.split(/\s+/).map((url, t) =>
                            /^https?:\/\//.test(url) ? (
                              <a key={t} href={url} target="_blank" rel="noreferrer">
                                {url}{' '}
                              </a>
                            ) : (
                              url + ' '
                            ),
                          )}
                        </p>
                      )}
                    </section>
                  ))}
                  {messages.length > 0 && (
                    <SingleOpenDetails>
                      <summary>הודעות שנכתבו ({messages.length})</summary>
                      {messages.map((m) => (
                        <div key={m.id} className="archive-message">
                          <small>{stamp(m.time)}</small>
                          <p>{m.text}</p>
                        </div>
                      ))}
                    </SingleOpenDetails>
                  )}
                  <SingleOpenDetails>
                    <summary>היסטוריית הבריף ({b.history.length})</summary>
                    {b.history.map((h, t) => (
                      <p key={t}>
                        <small>{stamp(h.time)}</small>
                        {' · '}
                        {h.text}
                      </p>
                    ))}
                  </SingleOpenDetails>
                </div>
              </SingleOpenDetails>
            );
          })}
          {!briefs.length && (
            <p className="admin-empty">
              אין בריפים תפעוליים מתועדים לבעל התפקיד הזה. נתוני המחשה, ככל שקיימים, זמינים בסטטיסטיקות.
            </p>
          )}
          <h3>יומן פעילות המשתמש</h3>
          <div className="archive-audit">
            {events.map((e) => (
              <div key={e.id}>
                <time>{stamp(e.time)}</time>
                <strong>
                  {e.action}
                  {' · '}
                  {e.label}
                </strong>
                {e.changes.map((e, t) => (
                  <p key={t}>
                    {e.field}
                    {': '}
                    {e.before || 'לא הוגדר'}
                    {' ← '}
                    {e.after || 'הוסר'}
                  </p>
                ))}
              </div>
            ))}
            {!events.length && <p>אין פעולות נוספות ביומן.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
