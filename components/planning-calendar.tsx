// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect, useMemo, Fragment, useSyncExternalStore, useRef } from 'react';
import { createPortal } from 'react-dom';
import { helper_109, VmSectionView, BriefFocusControlView, RecoveredView_6 } from '@/app/page';
import { helper_177 } from '@/components/pill-select';
import {
  dayKey_2,
  absenceDays,
  value_132,
  addDays,
  timeOf,
  absenceClass,
  pad_5,
  dayNames,
  fullDate,
  weekStart,
} from '@/lib/calendar-utils';
import { rowMeta } from '@/lib/row-meta';
import { value_3 } from '@/lib/actions-catalog';
import { Fragment as Fragment_jsxruntimets } from '@/lib/jsx-digits/jsx-runtime';
import { kindClass } from '@/components/office-calendar';
import { helper_16, managementValue, helper_14, value_6, helper_15 } from '@/lib/user-appearance';
import { onDemoReset } from '@/lib/demo-reset';
import { Glyph } from '@/components/v2/icons';
import { Doc } from '@/components/admin-stats-v2';
import { CalendarV2 } from '@/components/wizard-tools-v2';
import { CLIENT_LOGOS } from '@/lib/client-logos';

export const CREATIVE = /ארט|קופי|קריאייטיב/;

export const absencePhrase = (e) => (e === 'לא זמין' ? 'מסומן כלא זמין' : 'ב' + e);

export const OPEN_STAGES = new Set(['pending', 'returned', 'placement', 'active']);

export function PlanningBody({
  data: data,
  days: days,
  mode: mode,
  today: r,
  month: month,
  events: events,
  rangeLabel: rangeLabel,
  onEvent: onEvent,
}) {
  let show = helper_109(),
    l = 'none',
    [u, setType] = useState('all'),
    [mine, setMine] = useState('priority'),
    [h, setPeopleTab] = useState(data.defaultMine),
    [picked, setPicked] = useState('all'),
    [y, b] = useState([]),
    [peopleTab, S] = useState({
      kind: 'all',
    }),
    C = (t) => {
      S(t);
      let n = data.state,
        r = t.kind === 'person' ? n?.organization?.users.find((e) => e.id === t.id) : void 0;
      b(
        t.kind === 'all'
          ? []
          : t.kind === 'client'
            ? ['c:' + t.name]
            : t.kind === 'group' && n
              ? helper_177(n, t.group).map((e) => 'm:' + e)
              : r
                ? ['account', 'accountManager'].includes(r.role)
                  ? ['a:' + r.id]
                  : r.memberId
                    ? ['m:' + r.memberId]
                    : []
                : [],
      );
    };
  useEffect(() => {
    data.focusReq && (C(data.focusReq.focus), data.hideMine || setPeopleTab(false));
  }, [data.focusReq?.at]);
  let memberName = (t) => data.members.find((m) => m.id === t)?.name || '',
    T = (name) => {
      let n = name.split(' ')[0];
      return data.members.filter((m) => m.name.split(' ')[0] === n).length > 1 ? name : n;
    },
    and = (e) => (/^\d/.test(e) ? 'ו-' + e : 'ו' + e),
    dayKeys = new Set(days.map(dayKey_2)),
    startOfToday = new Date(r.getFullYear(), r.getMonth(), r.getDate()),
    people = data.members.filter((m) => m.active || m.absences.length),
    creativePeople = people.filter((m) => CREATIVE.test(m.role)),
    studioPeople = people.filter((m) => !CREATIVE.test(m.role)),
    clients = [
      ...new Set(
        data.briefs
          .filter((t) => OPEN_STAGES.has(t.stage) && (!h || data.hideMine || data.isMine(t)))
          .map((e) => e.client),
      ),
    ].sort((e, t) => e.localeCompare(t, 'he')),
    memberTokens = y.filter((e) => e.startsWith('m:')).map((e) => e.slice(2)),
    accountTokens = y.filter((e) => e.startsWith('a:')).map((e) => e.slice(2)),
    clientTokens = y.filter((e) => e.startsWith('c:')).map((e) => e.slice(2)),
    anyPerson = memberTokens.length + accountTokens.length > 0,
    ne = (t) =>
      [...new Set(Object.values(t.assignees).filter(Boolean))].filter((t) => !data.self || t === data.self),
    briefOk = (t) =>
      OPEN_STAGES.has(t.stage) &&
      !t.splitIds?.length &&
      (u === 'all' || rowMeta(t).label === u) &&
      (!h || data.isMine(t)) &&
      (picked === 'all' || t.work === picked) &&
      (!anyPerson ||
        ne(t).some((e) => memberTokens.includes(e)) ||
        accountTokens.includes(data.accountOf(t))) &&
      (!clientTokens.length || clientTokens.includes(t.client)),
    briefs = data.briefs
      .filter((e) => briefOk(e) && dayKeys.has(dayKey_2(new Date(e.deadline))))
      .sort((t, n) =>
        mine === 'priority' && data.priority
          ? data.priority(t, n)
          : new Date(t.deadline).getTime() - new Date(n.deadline).getTime(),
      ),
    memberOk = (m) => !anyPerson || memberTokens.includes(m.id),
    pickedNames = [
      ...memberTokens.map(memberName),
      ...accountTokens.map((t) => data.accounts.find((e) => e.id === t)?.name || ''),
    ].filter(Boolean),
    eventOk = (e) =>
      !anyPerson || /(^|[\s,])כל /.test(e.people) || pickedNames.some((t) => e.people.includes(t)),
    absencesOn = (e) =>
      people.filter(memberOk).flatMap((m) =>
        m.absences
          .filter((t) => absenceDays(t, r).has(dayKey_2(e)))
          .map((e) => ({
            member: m,
            type: e.type,
          })),
      ),
    byDay = (e) => briefs.filter((t) => dayKey_2(new Date(t.deadline)) === dayKey_2(e)),
    workdays = days.filter((e) => e.getDay() < 5),
    counts = workdays.map((e) => byDay(e).length).filter(Boolean),
    average = counts.length ? counts.reduce((e, t) => e + t, 0) / counts.length : 0,
    overloadAt = Math.max(5, Math.ceil(average * 1.25)),
    overloaded = (e) => byDay(e).length >= overloadAt,
    unit = mode === 'day' ? 'היום' : mode === 'week' ? 'השבוע' : 'החודש',
    [U, fe] = useState(null);
  useEffect(() => {
    if (!U) return;
    let e = window.setTimeout(() => fe(null), 2e3);
    return () => clearTimeout(e);
  }, [U]);
  let W = (e) => {
      (fe({
        brief: e.briefId,
        day: e.briefId ? void 0 : e.day,
        n: Date.now(),
      }),
        requestAnimationFrame(() => {
          document
            .querySelector(
              e.briefId ? `.pc-brief[data-brief="${e.briefId}"]` : `.pc-day[data-day="${e.day}"]`,
            )
            ?.scrollIntoView({
              block: 'nearest',
              behavior: 'smooth',
            });
        }));
    },
    insights = useMemo(() => {
      let out = [],
        ahead = workdays.filter((e) => e >= startOfToday),
        awayOn = (memberId, n) =>
          data.members
            .find((m) => m.id === memberId)
            ?.absences.find((e) => absenceDays(e, r).has(dayKey_2(n))),
        rangeText = (e) => {
          let t = new Date(e.from + 'T00:00');
          if (!e.to) return `מיום ${value_132[t.getDay()]}`;
          let n = new Date(e.to + 'T00:00');
          return e.from === e.to
            ? `ביום ${value_132[t.getDay()]}`
            : `מיום ${value_132[t.getDay()]} עד ${value_132[n.getDay()]}`;
        };
      for (let e of ahead.filter(overloaded)) {
        let list = byDay(e),
          per = new Map();
        list.forEach((e) => ne(e).forEach((t) => per.set(t, [...(per.get(t) || []), e])));
        let [topId, top = []] = [...per.entries()].sort((e, t) => t[1].length - e[1].length)[0] || [],
          lighter = ahead
            .filter((t) => t < e && byDay(t).length < average && !(topId && awayOn(topId, t)))
            .sort((e, t) => byDay(e).length - byDay(t).length)[0],
          away = topId
            ? [addDays(e, -1), e]
                .map((e) => ({
                  x: e,
                  a: awayOn(topId, e),
                }))
                .find((v) => v.a)
            : void 0,
          u = average ? Math.round((list.length / average) * 10) / 10 : 0;
        out.push({
          key: 'load:' + dayKey_2(e),
          day: dayKey_2(e),
          tone: 'red',
          title: `עומס חריג ביום ${value_132[e.getDay()]}`,
          text:
            `${list.length} בריפים${u > 1 ? `, פי ${u} מהממוצע` : ''}${topId && top.length > 1 ? `, ${top.length} מהם אצל ${memberName(topId)}` : ''}. ` +
            (away
              ? `${T(memberName(topId))} ${absencePhrase(away.a.type)} ביום ${value_132[away.x.getDay()]}, לפני ההגשה. `
              : '') +
            (lighter
              ? `מומלץ לבדוק אם אפשר לקדם חלק מהבריפים ליום ${value_132[lighter.getDay()]}, שבו ${byDay(lighter).length ? byDay(lighter).length + ' בריפים' : 'אין בריפים'} להגשה.`
              : 'בימים שלפני כן אין מקום פנוי. מומלץ לבדוק עם ניהול הלקוח אם אפשר לדחות חלק מהבריפים.'),
          briefId: void 0,
        });
      }
      let o = briefs.filter((e) => new Date(e.deadline) >= startOfToday),
        s = (e) => {
          let prev = addDays(new Date(e.getFullYear(), e.getMonth(), e.getDate()), -1);
          for (; prev.getDay() === 5 || prev.getDay() === 6;) prev = addDays(prev, -1);
          return prev;
        },
        ids = [...new Set(o.flatMap(ne))],
        listText = (list) =>
          list.length === 1
            ? `"${list[0].title}" מתוכנן להגשה ביום ${value_132[new Date(list[0].deadline).getDay()]} ב-${timeOf(new Date(list[0].deadline))}`
            : `${list.length} בריפים מתוכננים להגשה (${list.map((e) => `"${e.title}"`).join(', ')})`;
      for (let e of ids) {
        let n = memberName(e),
          mineList = o.filter((t) => ne(t).includes(e)),
          during = mineList.filter((t) => awayOn(e, new Date(t.deadline)));
        if (during.length) {
          let r = awayOn(e, new Date(during[0].deadline));
          out.push({
            key: 'away:' + e,
            tone: 'red',
            title:
              during.length === 1 ? 'בריף להגשה בזמן היעדרות' : `${during.length} בריפים להגשה בזמן היעדרות`,
            text: `${n} ${absencePhrase(r.type)} ${rangeText(r)}, ${and(listText(during))}. כדאי להעביר ${during.length === 1 ? 'את הבריף' : 'את הבריפים'} או לעדכן את ניהול הלקוח.`,
            briefId: during[0].id,
          });
        }
        let shortList = mineList.filter(
          (t) => !awayOn(e, new Date(t.deadline)) && awayOn(e, s(new Date(t.deadline))),
        );
        if (shortList.length) {
          let prev = s(new Date(shortList[0].deadline)),
            a = awayOn(e, prev);
          out.push({
            key: 'short:' + e,
            tone: 'yellow',
            title: 'חלון עבודה קצר',
            text: `${n} ${absencePhrase(a.type)} ביום ${value_132[prev.getDay()]}, ${and(shortList.length === 1 ? listText(shortList) : `${shortList.length} בריפים מתוכננים להגשה למחרת`)}. כדאי לוודא שהעבודה מתקדמת כבר לפני כן.`,
            briefId: shortList[0].id,
          });
        }
      }
      let rangeBriefs = briefs.filter((e) => new Date(e.deadline) >= startOfToday);
      for (let group of data.self ? [] : [creativePeople, studioPeople]) {
        let load = group
          .filter((m) => memberOk(m) && !/מנהל/.test(m.role))
          .map((m) => ({
            m: m,
            n: rangeBriefs.filter((t) => ne(t).includes(m.id)).length,
            away: ahead.filter((t) => awayOn(m.id, t)).length,
          }));
        if (load.length < 3) continue;
        let avg = load.reduce((e, t) => e + t.n, 0) / load.length,
          heavy = load.filter((e) => e.n >= 3 && e.n >= avg * 1.5).sort((e, t) => t.n - e.n)[0],
          free = load
            .filter((e) => e.n <= Math.floor(avg / 2) && !e.away && e.m.active && e !== heavy)
            .sort((e, t) => e.n - t.n)
            .slice(0, 2);
        if (!heavy || !free.length) continue;
        let names = free.map((e) => e.m.name),
          allZero = free.every((e) => !e.n);
        out.push({
          key: 'capacity:' + heavy.m.id,
          tone: 'blue',
          title: `${names.map((e) => 'ל' + e).join(' ו')} יש מקום ${unit}`,
          text:
            (allZero
              ? `${names.join(' ו')} בלי בריפים להגשה ${unit}`
              : free
                  .map(
                    (e) => `ל${e.m.name} ${e.n ? (e.n === 1 ? 'בריף אחד' : e.n + ' בריפים') : 'אין בריפים'}`,
                  )
                  .join(' ו') + ` להגשה ${unit}`) +
            `, מול ${heavy.n} אצל ${heavy.m.name}. כדאי לבדוק העברה של חלק מהעבודה.`,
        });
      }
      return out;
    }, [briefs.map((e) => e.id).join(','), data.members, rangeLabel, y.join(',')]),
    optionLabels = (e) => ({
      list: byDay(e),
      ev:
        l === 'all' || l === 'events'
          ? events.filter((t) => dayKey_2(t.date) === dayKey_2(e) && eventOk(t))
          : [],
      av: l === 'all' || l === 'availability' ? absencesOn(e) : [],
    }),
    rail = (
      <section className="planning-rail" aria-label="תכנון עומסים">
        <div className="v2-rail-heading cal2-box-head">
          <span className="cal2-ic planning-heart" aria-hidden="true">
            <svg
              width="32.5"
              height="30.73"
              viewBox="2.7917 3.2917 18.4167 17.4167"
              fill="none"
              stroke="#666"
              strokeWidth="1.1333"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20C12 20 3.5 15 3.5 9C3.5 6.2 5.7 4 8.4 4C10 4 11.3 4.8 12 6C12.7 4.8 14 4 15.6 4C18.3 4 20.5 6.2 20.5 9C20.5 15 12 20 12 20Z" />
            </svg>
          </span>
          <div className="v2-rail-heading-text">
            <h2>לתשומת ליבך</h2>
            <p className="v2-rail-subtitle">עומסים, זמינות ובריפים לפי היומן</p>
          </div>
        </div>
        <div className="planning-rail-scroll">
          {insights.length ? (
            insights.map((e) => (
              <article key={e.key} className={'planning-insight tone-' + e.tone}>
                {e.briefId || e.day ? (
                  <button type="button" className="planning-insight-title" onClick={() => W(e)}>
                    {e.title}
                  </button>
                ) : (
                  <strong>{e.title}</strong>
                )}
                <p>{e.text}</p>
              </article>
            ))
          ) : (
            <article className="planning-insight tone-blue">
              <strong>אין חריגות בחיתוך הזה</strong>
              <p>הבריפים, האירועים והזמינות בטווח הזה לא מצביעים על עומס או התנגשות.</p>
            </article>
          )}
        </div>
      </section>
    );
  return (
    <>
      {!data.compact &&
        ((t) => (data.filtersTarget ? createPortal(t, data.filtersTarget) : t))(
          <div className="planning-filters">
            <div className="planning-selects">
              {!data.hideMine && (
                <div className="fd-scope-toggle planning-scope" role="group" aria-label="אילו בריפים להציג">
                  {[
                    [true, 'הבריפים שלי'],
                    [false, 'כל הבריפים'],
                  ].map(([v, t]) => (
                    <button key={t} type="button" aria-pressed={h === v} onClick={() => setPeopleTab(v)}>
                      {t}
                    </button>
                  ))}
                </div>
              )}
              {(() => {
                let t = (t) =>
                    OPEN_STAGES.has(t.stage) &&
                    !t.splitIds?.length &&
                    (!h || data.isMine(t)) &&
                    dayKeys.has(dayKey_2(new Date(t.deadline))),
                  n = (n, r) =>
                    data.briefs.filter(
                      (e) => t(e) && (n === 'all' || rowMeta(e).label === n) && (r === 'all' || e.work === r),
                    ).length,
                  r = [
                    {
                      value: 'all',
                      label: 'כולם',
                    },
                    {
                      value: 'waiting',
                      label: 'בהמתנה',
                    },
                    {
                      value: 'working',
                      label: 'בעבודה',
                    },
                    {
                      value: 'done',
                      label: 'הסתיים',
                    },
                  ],
                  i = [
                    {
                      value: 'priority',
                      label: 'עדיפות',
                    },
                    {
                      value: 'deadline',
                      label: 'מועד הגשה',
                    },
                  ];
                return (
                  <VmSectionView
                    filter
                    value={{
                      sort: mine,
                      dept: u,
                      status: picked,
                    }}
                    defaults={{
                      sort: 'priority',
                      dept: 'all',
                      status: 'all',
                    }}
                    sortOptions={i}
                    deptOptions={value_3}
                    statusOptions={r}
                    deptCount={(e, t) => n(e, t)}
                    statusCount={(e, t) => n(t, e)}
                    summary={(e) => (
                      <>
                        {[
                          [i.find((t) => t.value === e.sort)?.label || 'עדיפות', e.sort !== 'priority'],
                          [e.dept === 'all' ? 'כל הסוגים' : e.dept.replace(/AI/g, 'AI‏'), e.dept !== 'all'],
                          [
                            e.status === 'all'
                              ? 'כל הסטטוסים'
                              : r.find((t) => t.value === e.status)?.label || '',
                            e.status !== 'all',
                          ],
                        ].map(([e, t], n) => (
                          <Fragment key={n}>
                            {n > 0 && ' · '}
                            <span className={t ? 'is-changed' : void 0}>{e}</span>
                          </Fragment>
                        ))}
                      </>
                    )}
                    onApply={(e) => {
                      (setMine(e.sort), setType(e.dept), setPicked(e.status));
                    }}
                  />
                );
              })()}
              {data.state && (
                <BriefFocusControlView
                  data={data.state}
                  value={peopleTab}
                  onChange={C}
                  clients={clients}
                  briefs={data.briefs}
                  viewer={data.viewer || ''}
                  people={data.state.organization?.users
                    .filter(
                      (m) =>
                        (!!m.memberId && people.some((e) => e.id === m.memberId)) ||
                        data.accounts.some((e) => e.id === m.id),
                    )
                    .map((e) => e.id)}
                />
              )}
            </div>
          </div>,
        )}
      <div className="calendar-days-scroll">
        {mode === 'month' ? (
          <div className="pc-month planning-month">
            <div className="pc-month-head">
              {days.slice(0, 5).map((e) => (
                <span key={dayKey_2(e)}>{value_132[e.getDay()]}</span>
              ))}
            </div>
            <div className="pc-month-grid" role="group" aria-labelledby="calendar-period-title">
              {days.map((t) => {
                let { list } = optionLabels(t),
                  a = t.getMonth() !== month;
                return (
                  <section
                    key={dayKey_2(t) + (U?.day === dayKey_2(t) ? ':' + U.n : '')}
                    data-day={dayKey_2(t)}
                    className={
                      'pc-mday' +
                      (dayKey_2(t) === dayKey_2(r) ? ' is-chosen' : '') +
                      (a ? ' is-outside' : '') +
                      (U?.day === dayKey_2(t) ? ' is-flash' : '')
                    }
                  >
                    <h3>
                      <span>{t.getDate()}</span>
                      {list.length > 0 && !a && (
                        <small className="pc-count">
                          {list.length === 1 ? 'בריף אחד' : list.length + ' בריפים'}
                        </small>
                      )}
                    </h3>
                    {!a &&
                      list.slice(0, 3).map((t) => {
                        let n = !data.hideMine && !h && !data.isMine(t);
                        return (
                          <span
                            key={t.id}
                            data-brief={t.id}
                            className={
                              'pc-chip pc-bchip ' +
                              t.work +
                              (n ? ' not-mine' : '') +
                              (t.frozen ? ' frozen' : '') +
                              (U?.brief === t.id ? ' is-flash' : '')
                            }
                          >
                            {t.client}
                            {' · '}
                            {t.title}
                          </span>
                        );
                      })}
                    {!a && list.length > 3 && (
                      <small className="pc-more">
                        {'עוד '}
                        {list.length - 3}
                      </small>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={'pc-grid planning ' + mode} role="group" aria-labelledby="calendar-period-title">
            {days.map((t) => {
              let { list: list, ev: ev, av: av } = optionLabels(t);
              return (
                <section
                  key={dayKey_2(t) + (U?.day === dayKey_2(t) ? ':' + U.n : '')}
                  data-day={dayKey_2(t)}
                  className={
                    'pc-day ' +
                    (dayKey_2(t) === dayKey_2(r) ? 'today ' : '') +
                    (U?.day === dayKey_2(t) ? 'is-flash ' : '')
                  }
                >
                  <div className="pc-day-head">
                    <h3>
                      <span>
                        {value_132[t.getDay()]}
                        {' · '}
                        {t.getDate()}.{t.getMonth() + 1}
                        {list.length > 0 && (
                          <span className="pc-count">
                            {list.length === 1 ? 'בריף אחד' : list.length + ' בריפים'}
                          </span>
                        )}
                      </span>
                      {dayKey_2(t) === dayKey_2(r) && <small>היום</small>}
                    </h3>
                  </div>
                  {list.map((t, n) => {
                    let names = ne(t).map(memberName).filter(Boolean),
                      i = !data.hideMine && !h && !data.isMine(t);
                    return (
                      <button
                        key={t.id + (U?.brief === t.id ? ':' + U.n : '')}
                        type="button"
                        data-brief={t.id}
                        className={
                          'pc-brief ' +
                          t.work +
                          (i ? ' not-mine' : '') +
                          (t.frozen ? ' frozen' : '') +
                          (U?.brief === t.id ? ' is-flash' : '')
                        }
                        onClick={() => show?.('', t.id)}
                      >
                        <span>
                          <em>
                            <b className="pc-n">{n + 1}</b>
                            {'. '}
                            {t.client}
                            {' · '}
                            {t.title}
                          </em>
                          <small>
                            <b className="pc-t">{timeOf(new Date(t.deadline))}</b>
                            {names.length
                              ? ' · ' + names[0] + (names.length > 1 ? ` +${names.length - 1}` : '')
                              : ''}
                          </small>
                        </span>
                      </button>
                    );
                  })}
                  {ev.length > 0 && (
                    <>
                      <p className="pc-section">אירועים</p>
                      {ev.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          className={'pc-row ' + kindClass(e.kind)}
                          onClick={() => onEvent(e)}
                        >
                          <span>
                            <bdi dir="ltr">{e.time}</bdi>
                            {' · '}
                            {e.title.replace(' - ', ' · ')}
                            {' · '}
                            {e.place}
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                  {av.length > 0 && (
                    <>
                      <p className="pc-section">זמינות בעלי תפקיד</p>
                      {av.map(({ member: member, type }) => (
                        <div key={member.id + type} className={'pc-row ' + absenceClass(type)}>
                          <span>
                            {'כל היום · '}
                            {type}
                            {' · '}
                            {member.name}
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
      {data.railTarget && createPortal(rail, data.railTarget)}
    </>
  );
}

export const value_133 = {
  internal: 'פגישה פנימית',
  external: 'פגישה חיצונית',
  shoot: 'יום צילום',
  office: 'אירוע משרד',
  personal: 'אישי',
};

export const internalValue = ['internal', 'external', 'shoot', 'office'];

export const value_134 = ['חדר ישיבות ראשי', 'חדר ישיבות קטן'];

export const helper_281 = (e, t, n) => (helper_16(e) ? n : t);

export const hostFn = (e, t) =>
  e === 'host'
    ? helper_281(t, 'מזמין', 'מזמינה')
    : e === 'yes'
      ? helper_281(t, 'מגיע', 'מגיעה')
      : e === 'no'
        ? helper_281(t, 'לא מגיע', 'לא מגיעה')
        : e === 'maybe'
          ? 'אולי'
          : e === 'remote'
            ? 'מרחוק'
            : helper_281(t, 'טרם השיב', 'טרם השיבה');

export const value_135 = {
  host: '#3d9e66',
  yes: '#3d9e66',
  maybe: '#e8a33d',
  no: '#e85356',
  pending: '#bfbfbf',
  remote: '#0088ff',
};

export const helper_282 = (e) => {
  let [t, n] = e.split(':').map(Number);
  return t * 60 + n;
};

export function helper_283(e, t) {
  let n = helper_282(t) - helper_282(e);
  return n <= 0
    ? ''
    : n === 30
      ? 'חצי שעה'
      : n < 60
        ? n + ' דקות'
        : n === 60
          ? 'שעה'
          : n === 90
            ? 'שעה וחצי'
            : n === 120
              ? 'שעתיים'
              : n === 30
                ? 'חצי שעה'
                : n % 60 == 0
                  ? n / 60 + ' שעות'
                  : Math.floor(n / 60) + ':' + pad_5(n % 60) + ' שעות';
}

export const helper_284 = (e) =>
  [
    dayNames[e.date.getDay()],
    fullDate(e.date),
    ...(e.allDay ? ['כל היום'] : [e.start + '-' + e.end, helper_283(e.start, e.end)].filter(Boolean)),
  ].join(' · ');

export const helper_285 = (e, t, n) => [dayNames[e.getDay()], fullDate(e), ...(n ? [] : [t])].join(' · ');

export const helper_286 = (e) => {
  let t = Math.min(helper_282(e) + 60, 1410);
  return pad_5(Math.floor(t / 60)) + ':' + pad_5(t % 60);
};

export const clientFn_3 = (e) => (e.location?.kind === 'client' ? 'אצל הלקוח' : e.location?.label || '');

export function internalFn(e = new Date()) {
  let t = weekStart(e),
    n = (e) => addDays(t, e),
    r = {
      number: '4842',
      client: 'לומינה',
      title: 'השקת מנורה',
    };
  return [
    {
      id: 1,
      kind: 'internal',
      title: 'ישיבת צוות שבועית',
      date: n(0),
      start: '10:00',
      end: '10:30',
      location: {
        kind: 'room',
        label: 'חדר ישיבות ראשי',
      },
      link: 'https://zoom.us/j/demo',
      note: 'עדכון סטטוס על כל הבריפים הפתוחים.',
      organizer: 'מאיה רוזן',
      invitees: [
        {
          name: 'מאיה רוזן',
          rsvp: 'host',
        },
        {
          name: 'רעות ברק',
          rsvp: 'remote',
        },
        {
          name: 'יעל כהן',
          rsvp: 'maybe',
        },
        {
          name: 'יניב אשואל',
          rsvp: 'yes',
        },
        {
          name: 'שני לביא',
          rsvp: 'no',
        },
        {
          name: 'דניאל גולן',
          rsvp: 'pending',
        },
      ],
    },
    {
      id: 2,
      kind: 'external',
      title: 'הצגת קונספטים',
      date: n(1),
      start: '11:00',
      end: '12:00',
      brief: r,
      location: {
        kind: 'client',
        label: 'אצל הלקוח',
      },
      address: 'ארלוזורוב 84, תל אביב',
      link: 'https://zoom.us/j/demo',
      note: 'הצגת כיוונים לקמפיין החורף וריכוז הערות הלקוח.',
      organizer: 'רעות ברק',
      invitees: [
        {
          name: 'רעות ברק',
          rsvp: 'host',
        },
        {
          name: 'יניב אשואל',
          rsvp: 'yes',
        },
        {
          name: 'יעל כהן',
          rsvp: 'pending',
        },
        {
          name: 'dana@lumina.co.il',
          rsvp: 'yes',
          guest: true,
        },
        {
          name: 'ella@lumina.co.il',
          rsvp: 'pending',
          guest: true,
        },
      ],
    },
    {
      id: 3,
      kind: 'external',
      title: 'סבב הערות',
      date: n(3),
      start: '15:00',
      end: '15:45',
      brief: r,
      location: {
        kind: 'online',
        label: 'Online',
      },
      link: 'https://zoom.us/j/demo',
      organizer: 'רעות ברק',
      invitees: [
        {
          name: 'רעות ברק',
          rsvp: 'host',
        },
        {
          name: 'יניב אשואל',
          rsvp: 'yes',
        },
        {
          name: 'dana@lumina.co.il',
          rsvp: 'pending',
          guest: true,
        },
      ],
    },
    {
      id: 4,
      kind: 'shoot',
      title: 'צילומי קמפיין חורף',
      date: n(8),
      start: '08:00',
      end: '18:00',
      allDay: true,
      brief: r,
      location: {
        kind: 'text',
        label: 'סטודיו 9, יגאל אלון 94, תל אביב',
      },
      note: 'יציאה ב-07:30 מהמשרד.',
      organizer: 'מאיה רוזן',
      invitees: [
        {
          name: 'מאיה רוזן',
          rsvp: 'host',
        },
        {
          name: 'יניב אשואל',
          rsvp: 'yes',
        },
        {
          name: 'רעות ברק',
          rsvp: 'yes',
        },
        {
          name: 'דניאל גולן',
          rsvp: 'pending',
        },
        {
          name: 'סיגל אורן',
          rsvp: 'yes',
        },
      ],
    },
    {
      id: 5,
      kind: 'office',
      title: 'הרמת כוסית לחג',
      date: n(4),
      start: '16:00',
      end: '17:00',
      location: {
        kind: 'text',
        label: 'מטבח המשרד',
      },
      organizer: 'אורית בן חיים',
      invitees: [
        {
          name: 'אורית בן חיים',
          rsvp: 'host',
        },
      ],
      departments: [
        'management',
        'creative',
        'social',
        'traffic',
        'accounts',
        'studio-ai',
        'studio',
        'strategy',
        'production',
        'hr',
      ].map((e) => ({
        dept: e,
        removed: [],
      })),
    },
    {
      id: 6,
      kind: 'personal',
      title: 'סידורים אישיים',
      date: n(3),
      start: '14:00',
      end: '15:30',
      note: 'לצאת בזמן.',
      organizer: 'יניב אשואל',
      invitees: [
        {
          name: 'יניב אשואל',
          rsvp: 'host',
        },
      ],
      busyOnly: true,
    },
    {
      id: 7,
      kind: 'internal',
      title: 'תיאום הפקות סטודיו',
      date: n(2),
      start: '14:00',
      end: '14:45',
      location: {
        kind: 'room',
        label: 'חדר ישיבות קטן',
      },
      organizer: 'מאיה רוזן',
      invitees: [
        {
          name: 'מאיה רוזן',
          rsvp: 'host',
        },
        {
          name: 'מיכל שפירא',
          rsvp: 'yes',
        },
        {
          name: 'איתי רוזן',
          rsvp: 'yes',
        },
      ],
    },
    {
      id: 8,
      kind: 'external',
      title: 'פגישת התאמות דיגיטל',
      date: n(7),
      start: '10:30',
      end: '11:30',
      brief: {
        number: '4837',
        client: 'בזק',
        title: 'מהלך סיבים לבית',
      },
      location: {
        kind: 'room',
        label: 'חדר ישיבות ראשי',
      },
      organizer: 'נועה לוי',
      invitees: [
        {
          name: 'נועה לוי',
          rsvp: 'host',
        },
        {
          name: 'דניאל גולן',
          rsvp: 'yes',
        },
        {
          name: 'איתי רוזן',
          rsvp: 'pending',
        },
      ],
    },
    {
      id: 9,
      kind: 'external',
      title: 'פגישת קיקאוף לסדרת הטיפוח',
      date: (() => {
        let t = n(3);
        return t >= new Date(e.getFullYear(), e.getMonth(), e.getDate()) ? t : n(10);
      })(),
      start: '14:00',
      end: '15:00',
      brief: r,
      location: {
        kind: 'room',
        label: 'חדר ישיבות גדול',
      },
      organizer: 'רעות ברק',
      sentAt: (() => {
        let t = new Date(e);
        return (t.setDate(t.getDate() - 1), t.setHours(9, 40, 0, 0), t.toISOString());
      })(),
      invitees: [
        {
          name: 'רעות ברק',
          rsvp: 'host',
        },
        {
          name: 'יניב אשואל',
          rsvp: 'pending',
        },
        {
          name: 'שני לביא',
          rsvp: 'pending',
        },
        {
          name: 'יעל כהן',
          rsvp: 'pending',
        },
        {
          name: 'dana@lumina.co.il',
          rsvp: 'pending',
          guest: true,
          label: 'דנה מלומינה',
        },
      ],
    },
  ];
}

export let value_136 = null;

export const value_137 = new Set();

export const value_138 = new Set();

export const value_139 = new Set();

export let value_140 = 0;

export const helper_287 = () => {
  (value_140++, value_139.forEach((e) => e()));
};

export const officeEventsValue =
  typeof BroadcastChannel < 'u' ? new BroadcastChannel('briefly-office-events') : null;

export const helper_288 = () =>
  value_136
    ? {
        events: value_136.map((e) => ({
          ...e,
          date: e.date.toISOString(),
        })),
        answered: [...value_137],
        dismissed: [...value_138],
      }
    : null;

export const stateFn = () => {
  let e = helper_288();
  if (e) {
    try {
      localStorage.setItem(officeEventsValue_2, JSON.stringify(e));
    } catch {}
    try {
      officeEventsValue?.postMessage({
        type: 'state',
        state: e,
      });
    } catch {}
  }
};

export const helper_289 = () => {
  (helper_287(), stateFn());
};

if (officeEventsValue) {
  officeEventsValue.onmessage = (e) => {
    let t = e.data;
    if (t?.type === 'hello') {
      stateFn();
      return;
    }
    t?.type !== 'state' ||
      !t.state ||
      ((value_136 = t.state.events.map((e) => ({
        ...e,
        date: new Date(e.date),
      }))),
      value_137.clear(),
      t.state.answered.forEach((e) => value_137.add(e)),
      value_138.clear(),
      t.state.dismissed.forEach((e) => value_138.add(e)),
      helper_287());
  };
  try {
    officeEventsValue.postMessage({
      type: 'hello',
    });
  } catch {}
}

export function helper_290(e, t) {
  if (!t.length) return e;
  let n = new Map();
  return e.map((e) => {
    if (!e.brief) return e;
    let r = t.find((t) => t.number === e.brief.number);
    if (r)
      return {
        ...e,
        brief: {
          number: r.number,
          client: r.client,
          title: r.title,
        },
      };
    let i = t.filter((t) => t.client === e.brief.client),
      a = i.length ? i : t,
      o = e.brief.client,
      s = n.get(o) || 0;
    n.set(o, s + 1);
    let c = a[s % a.length];
    return {
      ...e,
      title: e.title,
      brief: {
        number: c.number,
        client: c.client,
        title: c.title,
      },
    };
  });
}

export const officeEventsValue_2 = 'briefly-office-events';

export function nullFn() {
  try {
    let e = JSON.parse(localStorage.getItem(officeEventsValue_2) || 'null');
    return !e || !Array.isArray(e.events)
      ? false
      : ((value_136 = e.events.map((e) => ({
          ...e,
          date: new Date(e.date),
        }))),
        e.answered?.forEach((e) => value_137.add(e)),
        e.dismissed?.forEach((e) => value_138.add(e)),
        true);
  } catch {
    return false;
  }
}

onDemoReset(() => {
  ((value_136 = null), value_137.clear(), value_138.clear(), helper_287());
});

export function helper_291(e = []) {
  return value_136 || (nullFn() && value_136) || (value_136 = helper_290(internalFn(), e));
}

export function helper_292(e) {
  ((value_136 = e(helper_291())), helper_289());
}

export const helper_293 = (e, t) => e + '|' + t;

export function helper_294(e, t, n) {
  (value_137.add(helper_293(e, t)),
    helper_292((r) =>
      r.map((r) =>
        r.id === e
          ? {
              ...r,
              invitees: r.invitees.some((e) => e.name === t)
                ? r.invitees.map((e) =>
                    e.name === t
                      ? {
                          ...e,
                          rsvp: n,
                        }
                      : e,
                  )
                : [
                    ...r.invitees,
                    {
                      name: t,
                      rsvp: n,
                    },
                  ],
            }
          : r,
      ),
    ));
}

export function helper_295(e, t) {
  (value_138.add(helper_293(e, t)), helper_289());
}

export function personalFn(e, t = []) {
  let n = new Date();
  return (
    n.setHours(0, 0, 0, 0),
    helper_291(t).filter(
      (t) =>
        t.organizer !== e &&
        t.kind !== 'personal' &&
        t.date >= n &&
        !value_138.has(helper_293(t.id, e)) &&
        t.invitees.some(
          (n) => n.name === e && !n.guest && (n.rsvp === 'pending' || value_137.has(helper_293(t.id, e))),
        ),
    )
  );
}

export function helper_296() {
  return useSyncExternalStore(
    (e) => (
      value_139.add(e),
      () => {
        value_139.delete(e);
      }
    ),
    () => value_140,
    () => value_140,
  );
}

export function helper_297(e) {
  if (e.sentAt) return e.sentAt;
  let t = new Date();
  return (t.setDate(t.getDate() - 1), t.setHours(9, (e.id * 7) % 60, 0, 0), t.toISOString());
}

export const Glyph_74 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Glyph_75 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5.87 11.47l-1.49 1.5a4.69 4.69 0 0 0 6.65 6.65l3.51-3.51a4.69 4.69 0 0 0-1.27-7.56" />
    <path d="M18.04 12.61l1.58-1.58a4.69 4.69 0 0 0-6.65-6.65L9.46 7.89a4.69 4.69 0 0 0 1.61 7.71" />
  </svg>
);

export const Glyph_76 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 22 22"
    fill="none"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19.06 6.13a2.54 2.54 0 0 0-3.59-3.59L3.46 14.56c-.21.21-.36.46-.45.75l-1.19 3.91a.4.4 0 0 0 .5.5l3.92-1.18c.28-.09.54-.24.75-.45z" />
    <path d="M13.5 4.5l3.6 3.6" />
  </svg>
);

export const Glyph_77 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M11.76 6.38a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0z" />
    <path d="M2.01 19.88v-1.5c0-2.9 2.35-5.25 5.25-5.25h2c2.9 0 5.25 2.35 5.25 5.25v1.5" />
    <path d="M17.01 6.13v6M14.01 9.13h6" />
  </svg>
);

export const CevCheckView = ({ on: e, onClick, label: n }) => (
  <button
    type="button"
    className={'cev-check' + (e ? ' is-on' : '')}
    role="checkbox"
    aria-checked={e}
    aria-label={n}
    onClick={onClick}
  />
);

export const helper_298 = (e) => String(e).padStart(2, '0');

export const value_141 = Array.from(
  {
    length: 30,
  },
  (e, t) => {
    let n = 420 + t * 30;
    return helper_298(Math.floor(n / 60)) + ':' + helper_298(n % 60);
  },
);

export const value_142 = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

export const helper_299 = (e, t) =>
  e.getFullYear() === t.getFullYear() && e.getMonth() === t.getMonth() && e.getDate() === t.getDate();

export const helper_300 = (e) => {
  let t = new Date(e.getFullYear(), e.getMonth(), e.getDate());
  for (; t.getDay() === 5 || t.getDay() === 6;) t.setDate(t.getDate() + 1);
  return t;
};

export function resizeFn_2(e, t, n) {
  let [r, i] = useState(null);
  return (
    useEffect(() => {
      if (!e) {
        i(null);
        return;
      }
      let r = () => {
        let e = t.current?.getBoundingClientRect();
        if (!e) return;
        let r = n || e.width;
        i({
          position: 'fixed',
          top: e.bottom + 4,
          left: Math.max(8, e.right - r),
          width: r,
          zIndex: 420,
        });
      };
      return (
        r(),
        window.addEventListener('resize', r),
        window.addEventListener('scroll', r, true),
        () => {
          (window.removeEventListener('resize', r), window.removeEventListener('scroll', r, true));
        }
      );
    }, [e, t, n]),
    r
  );
}

export function helper_301(e, t, n) {
  useEffect(() => {
    if (!e) return;
    let r = (e) => {
        t.some((t) => t.current?.contains(e.target)) || n();
      },
      i = (e) => {
        e.key === 'Escape' && (e.stopPropagation(), n());
      };
    return (
      document.addEventListener('mousedown', r),
      document.addEventListener('keydown', i, true),
      () => {
        (document.removeEventListener('mousedown', r), document.removeEventListener('keydown', i, true));
      }
    );
  }, [e, t, n]);
}

export function CevDpView({ date: e, time, allDay, onChange, onClose, anchor, showAllDay }) {
  let [s, c] = useState(() => new Date(e.getFullYear(), e.getMonth(), 1)),
    [l, u] = useState(false),
    d = useRef(null),
    p = resizeFn_2(true, anchor, 264);
  helper_301(true, [d, anchor], onClose);
  let m = new Date(),
    h = useMemo(() => {
      let e = new Date(s);
      return (
        e.setDate(1 - s.getDay()),
        Array.from(
          {
            length: 42,
          },
          (t, n) => {
            let r = new Date(e);
            return (r.setDate(e.getDate() + n), r);
          },
        )
      );
    }, [s]),
    g = h.slice(35).every((e) => e.getMonth() !== s.getMonth()) ? h.slice(0, 35) : h;
  return createPortal(
    <div
      ref={d}
      className="cev-dp"
      style={
        p || {
          visibility: 'hidden',
        }
      }
      role="dialog"
      aria-label="בחירת מועד"
      dir="rtl"
    >
      <header className="cev-dp-head">
        <button
          type="button"
          aria-label="החודש הקודם"
          onClick={() => c((e) => new Date(e.getFullYear(), e.getMonth() - 1, 1))}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6 3.5L10.5 8L6 12.5" />
          </svg>
        </button>
        <strong>
          {value_142[s.getMonth()]} {s.getFullYear()}
        </strong>
        <button
          type="button"
          aria-label="החודש הבא"
          onClick={() => c((e) => new Date(e.getFullYear(), e.getMonth() + 1, 1))}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3.5L5.5 8L10 12.5" />
          </svg>
        </button>
      </header>
      <div className="cev-dp-grid" role="grid">
        {['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'].map((e, t) => (
          <span key={e} className={'cev-dp-dow' + (t > 4 ? ' is-off' : '')}>
            {e}
          </span>
        ))}
        {g.map((i) => (
          <button
            key={+i}
            type="button"
            disabled={i.getDay() > 4}
            className={
              'cev-dp-day' +
              (i.getMonth() === s.getMonth() ? '' : ' is-out') +
              (helper_299(i, e) ? ' is-on' : '') +
              (helper_299(i, m) ? ' is-today' : '')
            }
            onClick={() => onChange(i, time, allDay)}
          >
            {i.getDate()}
          </button>
        ))}
      </div>
      <div className="cev-dp-foot">
        <button
          type="button"
          className="cev-dp-todaylink"
          onClick={() => {
            let e = helper_300(m);
            (c(new Date(e.getFullYear(), e.getMonth(), 1)), onChange(e, time, allDay));
          }}
        >
          היום
        </button>
        <span>שישי ושבת לא זמינים</span>
      </div>
      <div className="cev-dp-time">
        {!allDay && (
          <div className="cev-time">
            <button type="button" className="cev-time-btn" aria-expanded={l} onClick={() => u((e) => !e)}>
              <span dir="ltr">{time}</span>
              <Glyph className="cev-time-chev" />
            </button>
            {l && (
              <div className="cev-time-list" role="listbox">
                {value_141.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="option"
                    aria-selected={n === time}
                    onClick={() => {
                      (u(false), onChange(e, n, false));
                    }}
                  >
                    <span dir="ltr">{n}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {showAllDay && (
          <label className="cev-checkrow">
            <CevCheckView on={allDay} label="כל היום" onClick={() => onChange(e, time, !allDay)} />
            <span onClick={() => onChange(e, time, !allDay)}>כל היום</span>
          </label>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function CevMenuView({ anchor, onClose, children, width }) {
  let i = useRef(null),
    a = resizeFn_2(true, anchor, width);
  return (
    helper_301(true, [i, anchor], onClose),
    createPortal(
      <div
        ref={i}
        className="cev-menu"
        style={
          a || {
            visibility: 'hidden',
          }
        }
        role="listbox"
        dir="rtl"
      >
        {children}
      </div>,
      document.body,
    )
  );
}

export function CevFieldView({ label: e, children, tools, className }) {
  return (
    <div className={'cev-field' + (className ? ' ' + className : '')}>
      <div className="cev-label">
        <span>{e}</span>
        {tools && <span className="cev-tools">{tools}</span>}
      </div>
      {children}
    </div>
  );
}

export const roomValue = [
  {
    kind: 'room',
    label: value_134[0],
    sub: 'במשרד',
    for: ['internal', 'external'],
  },
  {
    kind: 'room',
    label: value_134[1],
    sub: 'במשרד',
    for: ['internal', 'external'],
  },
  {
    kind: 'client',
    label: 'אצל הלקוח',
    sub: 'פותח שדה כתובת',
    for: ['external'],
  },
  {
    kind: 'other',
    label: 'כתובת אחרת',
    sub: 'פותח שדה כתובת',
    for: ['external'],
  },
  {
    kind: 'online',
    label: 'Online',
    sub: 'הקישור הופך לחובה',
    for: ['internal', 'external'],
  },
];

export function CevRowView({ date: e, me, canOffice, briefs, initial, onClose, onSave }) {
  let s = (() => {
      let t = helper_300(e || new Date()),
        n = new Date();
      if (t.toDateString() !== n.toDateString())
        return {
          day: t,
          start: '11:00',
          end: '12:00',
        };
      let r = Math.ceil((n.getHours() * 60 + n.getMinutes() + 1) / 30) * 30;
      if (r <= 660)
        return {
          day: t,
          start: '11:00',
          end: '12:00',
        };
      if (r > 1200) {
        let e = new Date(n);
        return (
          e.setDate(e.getDate() + 1),
          {
            day: helper_300(e),
            start: '11:00',
            end: '12:00',
          }
        );
      }
      let i = (e) => String(Math.floor(e / 60)).padStart(2, '0') + ':' + String(e % 60).padStart(2, '0');
      return {
        day: t,
        start: i(r),
        end: i(r + 60),
      };
    })(),
    c = s.day,
    [l, u] = useState(() => {
      let e = initial,
        a = e?.kind || (canOffice ? 'external' : 'personal'),
        o = e ? e.invitees.filter((e) => !e.guest && e.name !== me).map((e) => e.name) : [],
        l = e ? e.invitees.filter((e) => e.guest).map((e) => e.name) : [],
        u = e?.departments
          ? Object.fromEntries(e.departments.map((e) => [e.dept, e.removed]))
          : a === 'office'
            ? {}
            : null,
        d = e?.brief && briefs.find((t) => t.number === e.brief.number);
      return {
        kind: a,
        title: e?.title || '',
        date: e?.date || c,
        start: e?.start || s.start,
        end: e?.end || s.end,
        endDate: e?.date || c,
        allDay: !!e?.allDay,
        loc: e?.location?.kind || 'room',
        locLabel: e?.location?.label || value_134[0],
        address: e?.address || '',
        link: e?.link || '',
        note: e?.note || '',
        brief: d || void 0,
        people: o,
        guests: l,
        office: u,
        busyOnly: e?.busyOnly ?? true,
      };
    }),
    [d, p] = useState(1),
    [m, h] = useState(null),
    [g, _] = useState(null),
    [v, y] = useState(false),
    [b, x] = useState(false),
    [S, C] = useState(''),
    w = useRef(null),
    T = useRef(null),
    E = useRef(null),
    D = useRef(null),
    O = useRef(null),
    A = (e) =>
      u((t) => ({
        ...t,
        ...e,
      }));
  useEffect(() => {
    let e = (e) => {
      if (e.key === 'Escape') {
        if (g) {
          _(null);
          return;
        }
        m || onClose();
      }
    };
    return (document.addEventListener('keydown', e), () => document.removeEventListener('keydown', e));
  }, [g, m, onClose]);
  let j = canOffice ? [...internalValue, 'personal'] : ['personal'],
    M = l.kind === 'personal',
    N = l.kind === 'office',
    ee = l.kind === 'shoot',
    te = (l.kind === 'internal' || l.kind === 'external') && l.loc === 'online',
    P = l.kind === 'external' && (l.loc === 'client' || l.loc === 'other'),
    F = !l.title.trim() || (ee && !l.address.trim()) || (te && !l.link.trim()),
    ne = (e) => {
      (A({
        kind: e,
        office: e === 'office' ? l.office || {} : null,
        loc: e === 'internal' || e === 'external' ? (l.loc === 'text' ? 'room' : l.loc) : 'text',
        locLabel:
          e === 'internal' || e === 'external'
            ? l.loc === 'text'
              ? value_134[0]
              : l.locLabel
            : e === 'office'
              ? ''
              : l.locLabel,
      }),
        h(null));
    },
    z = [...l.people, ...l.guests],
    re = l.office
      ? managementValue
          .filter((e) => e.id in l.office)
          .reduce((e, t) => e + helper_14(t).length - l.office[t.id].length, 0)
      : 0,
    B = !!l.office && managementValue.every((e) => e.id in l.office && !l.office[e.id].length),
    V = () => {
      if ((y(true), !F)) {
        if (M) {
          H();
          return;
        }
        p(2);
      }
    },
    H = () => {
      let e = [
          {
            name: me,
            rsvp: 'host',
          },
          ...l.people.map((e) => ({
            name: e,
            rsvp: 'pending',
          })),
          ...l.guests.map((e) => ({
            name: e,
            rsvp: 'pending',
            guest: true,
          })),
        ],
        n = l.office
          ? Object.entries(l.office).map(([e, t]) => ({
              dept: e,
              removed: t,
            }))
          : void 0;
      onSave({
        id: initial?.id,
        kind: l.kind,
        title: l.title.trim(),
        date: l.date,
        start: l.allDay ? '08:00' : l.start,
        end: l.allDay ? '18:00' : l.end,
        allDay: l.allDay || void 0,
        location: M
          ? void 0
          : N || ee
            ? l.address || l.locLabel
              ? {
                  kind: 'text',
                  label: ee ? l.address : l.locLabel,
                }
              : void 0
            : {
                kind: l.loc,
                label: l.loc === 'client' ? 'אצל הלקוח' : l.loc === 'other' ? 'כתובת אחרת' : l.locLabel,
              },
        address: P ? l.address : void 0,
        link: ee || N || M ? void 0 : l.link || void 0,
        note: l.note || void 0,
        brief: l.brief
          ? {
              number: l.brief.number,
              client: l.brief.client,
              title: l.brief.title,
            }
          : void 0,
        organizer: me,
        invitees: M
          ? [
              {
                name: me,
                rsvp: 'host',
              },
            ]
          : e,
        departments: n,
        busyOnly: M ? l.busyOnly : void 0,
      });
    },
    ie = (e) => {
      if ((h(null), !e)) {
        A({
          brief: void 0,
        });
        return;
      }
      (A({
        brief: e,
        people: [...new Set([...l.people, ...e.people.filter((e) => e !== me)])],
        title: l.title || e.title,
      }),
        _('people'));
    },
    ae = l.kind === 'internal' ? 'קישור להצטרפות מרחוק' : te ? 'קישור לפגישה *' : 'קישור לפגישה דיגיטלית',
    oe = (e) => (v && e ? ' is-error' : ''),
    se = (
      <>
        <div className="cev-row">
          <CevFieldView label="שם האירוע *" className="cev-grow">
            <input
              className={'cev-input' + oe(!l.title.trim())}
              value={l.title}
              placeholder="למשל: הצגת קונספטים ללקוח"
              onChange={(e) =>
                A({
                  title: e.target.value,
                })
              }
            />
          </CevFieldView>
          <CevFieldView label="סוג האירוע *" className="cev-w160">
            <button
              ref={w}
              type="button"
              className="cev-input cev-select"
              disabled={j.length < 2}
              aria-expanded={m === 'kind'}
              onClick={() => h(m === 'kind' ? null : 'kind')}
            >
              <span>{value_133[l.kind]}</span>
              {j.length > 1 && <Doc />}
            </button>
          </CevFieldView>
        </div>
        <div className="cev-row">
          <CevFieldView label="זמן התחלה *" className="cev-half">
            <button
              ref={E}
              type="button"
              className="cev-input cev-date"
              onClick={() => h(m === 'start' ? null : 'start')}
            >
              <span>
                {helper_285(l.date, l.start, l.allDay)}
                {l.allDay && ' · כל היום'}
              </span>
              <CalendarV2 />
            </button>
          </CevFieldView>
          <CevFieldView label="זמן סיום" className="cev-half">
            <button
              ref={D}
              type="button"
              className="cev-input cev-date"
              disabled={l.allDay}
              onClick={() => h(m === 'end' ? null : 'end')}
            >
              <span>
                {l.allDay ? helper_285(l.date, '', true) + ' · כל היום' : helper_285(l.endDate, l.end)}
              </span>
              <CalendarV2 />
            </button>
          </CevFieldView>
        </div>
        {(l.kind === 'internal' || l.kind === 'external') && (
          <div className="cev-row">
            <CevFieldView label="מיקום" className={P ? 'cev-w160' : 'cev-grow'}>
              <button
                ref={T}
                type="button"
                className="cev-input cev-select"
                aria-expanded={m === 'loc'}
                onClick={() => h(m === 'loc' ? null : 'loc')}
              >
                <span>
                  {l.loc === 'client' ? 'אצל הלקוח' : l.loc === 'other' ? 'כתובת אחרת' : l.locLabel}
                </span>
                <Doc />
              </button>
            </CevFieldView>
            {P && (
              <CevFieldView label="כתובת" className="cev-grow">
                <input
                  className="cev-input"
                  value={l.address}
                  placeholder="רחוב, מספר ועיר"
                  onChange={(e) =>
                    A({
                      address: e.target.value,
                    })
                  }
                />
              </CevFieldView>
            )}
          </div>
        )}
        {ee && (
          <CevFieldView label="כתובת הלוקיישן *">
            <input
              className={'cev-input' + oe(!l.address.trim())}
              value={l.address}
              placeholder="רחוב, מספר ועיר"
              onChange={(e) =>
                A({
                  address: e.target.value,
                })
              }
            />
          </CevFieldView>
        )}
        {N && (
          <CevFieldView label="מיקום">
            <input
              className="cev-input"
              value={l.locLabel}
              placeholder="למשל: מטבח המשרד"
              onChange={(e) =>
                A({
                  locLabel: e.target.value,
                })
              }
            />
          </CevFieldView>
        )}
        {(l.kind === 'internal' || l.kind === 'external') && (
          <>
            <CevFieldView label={ae}>
              <label className={'cev-input cev-link' + oe(te && !l.link.trim())}>
                <input
                  value={l.link}
                  placeholder="הדבקת קישור לזום או לטימס"
                  onChange={(e) =>
                    A({
                      link: e.target.value,
                    })
                  }
                  dir="auto"
                />
                <Glyph_75 />
              </label>
            </CevFieldView>
            <p className="cev-note">
              {te
                ? 'בפגישת Online הקישור הוא שדה חובה, ואין כתובת.'
                : 'אם מוסיפים קישור, אפשר להצטרף גם מרחוק.'}
            </p>
          </>
        )}
        {M && (
          <>
            <label className="cev-checkrow cev-busy">
              <CevCheckView
                on={l.busyOnly}
                label={'הצג לאחרים כ"לא זמין"'}
                onClick={() =>
                  A({
                    busyOnly: !l.busyOnly,
                  })
                }
              />
              <span
                onClick={() =>
                  A({
                    busyOnly: !l.busyOnly,
                  })
                }
              >
                הצג לאחרים כ"לא זמין"
              </span>
            </label>
            <p className="cev-note">
              {helper_16(me)
                ? 'מסומן: אחרים רואים ביומן רק שאת לא זמינה. לא מסומן: רואים גם את שם האירוע.'
                : 'מסומן: אחרים רואים ביומן רק שאתה לא זמין. לא מסומן: רואים גם את שם האירוע.'}
            </p>
          </>
        )}
      </>
    ),
    ce = z.join(' · '),
    le = (
      <>
        {!N && (
          <CevFieldView label="בריף קשור (לא חובה)">
            {l.brief ? (
              <div className="cev-input cev-brief">
                <span className="cev-brief-logo">
                  {l.brief.logo ? (
                    <img src={'./client-logos/' + l.brief.logo} alt="" />
                  ) : (
                    l.brief.client.slice(0, 1)
                  )}
                </span>
                <span className="cev-brief-text">
                  {l.brief.number}
                  {' · '}
                  {l.brief.client}
                  {' · '}
                  {l.brief.title}
                </span>
                <button type="button" className="cev-brief-x" aria-label="הסרת הבריף" onClick={() => ie()}>
                  ×
                </button>
              </div>
            ) : (
              <label className="cev-input cev-select cev-search" ref={O}>
                <input
                  value={S}
                  placeholder="מספר בריף, לקוח או נושא"
                  onFocus={() => h('brief')}
                  onChange={(e) => {
                    (C(e.target.value), h('brief'));
                  }}
                />
                <Doc />
              </label>
            )}
          </CevFieldView>
        )}
        {!N && (
          <CevFieldView
            label={'נמענים · ' + z.length}
            tools={
              <>
                <button
                  type="button"
                  aria-label="עריכת הנמענים"
                  title="עריכת הנמענים"
                  onClick={() => _('people')}
                >
                  <Glyph_76 />
                </button>
                <button type="button" aria-label="הוספת נמען" title="הוספת נמען" onClick={() => _('people')}>
                  <Glyph_77 />
                </button>
              </>
            }
          >
            <button
              type="button"
              className={'cev-input cev-list' + (b && !z.length ? ' is-error' : '')}
              onClick={() => _('people')}
            >
              <span className={ce ? '' : 'cev-ph'}>{ce || 'בחירת נמענים'}</span>
            </button>
          </CevFieldView>
        )}
        {N && (
          <div className="cev-field">
            <div className="cev-label">
              <span>{'מחלקות · ' + Object.keys(l.office || {}).length + ' נבחרו · ' + re + ' מוזמנים'}</span>
              <label className="cev-checkrow cev-all">
                <CevCheckView
                  on={B}
                  label="כל המשרד"
                  onClick={() =>
                    A({
                      office: B ? {} : Object.fromEntries(managementValue.map((e) => [e.id, []])),
                    })
                  }
                />
                <span>כל המשרד</span>
              </label>
            </div>
            <div className="cev-depts">
              {managementValue.map((e) => {
                let t = !!l.office && e.id in l.office,
                  n = helper_14(e).length,
                  r = t ? n - l.office[e.id].length : 0;
                return (
                  <div key={e.id} className="cev-dept">
                    <CevCheckView
                      on={t}
                      label={e.name}
                      onClick={() => {
                        let n = {
                          ...(l.office || {}),
                        };
                        (t ? delete n[e.id] : (n[e.id] = []),
                          A({
                            office: n,
                          }));
                      }}
                    />
                    <span className="cev-dept-name">{e.name}</span>
                    <span className="cev-dept-n">
                      {r}
                      {' מתוך '}
                      {n}
                    </span>
                    <span className="cev-grow" />
                    <button
                      type="button"
                      className="cev-dept-open"
                      aria-label={'אנשי ' + e.name}
                      onClick={() =>
                        _({
                          dept: e.id,
                        })
                      }
                    >
                      <Doc />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <CevFieldView label="הערה">
          <textarea
            className={'cev-input cev-area' + (N ? ' is-short' : '')}
            value={l.note}
            placeholder={N ? 'מה חשוב לדעת לפני האירוע?' : 'מה חשוב לדעת לפני הפגישה?'}
            onChange={(e) =>
              A({
                note: e.target.value,
              })
            }
          />
        </CevFieldView>
        {!N && (
          <p className="cev-note">
            {'הזימון נשלח מ-Outlook של ' + me.split(' ')[0] + ' לכל הנמענים, והאירוע מופיע גם ב-Briefly.'}
          </p>
        )}
      </>
    );
  return createPortal(
    <div
      className="cev-backdrop"
      dir="rtl"
      lang="he"
      onMouseDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div
        className="cev-win cev-wizard"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? 'עריכת אירוע' : 'אירוע חדש'}
      >
        <button type="button" className="cev-x" aria-label="סגירה" onClick={onClose}>
          <Glyph_74 />
        </button>
        <h2 className="cev-title">{initial?.id ? 'עריכת אירוע' : 'אירוע חדש'}</h2>
        <div className={'cev-content' + (d === 2 ? ' is-step2' : '')}>
          {d === 1 ? se : le}
          <span className="cev-grow" />
          <div className="cev-actions">
            {d === 1 ? (
              <>
                <button type="button" className="cev-btn is-light" onClick={onClose}>
                  ביטול
                </button>
                <button type="button" className="cev-btn is-red" onClick={V}>
                  {M ? 'שמירה' : 'הבא'}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="cev-btn is-light" onClick={() => p(1)}>
                  חזרה
                </button>
                <button
                  type="button"
                  className="cev-btn is-red"
                  onClick={() => {
                    (x(true), !(!N && !z.length) && ((N && !re) || H()));
                  }}
                >
                  שליחת הזימון
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      {m === 'kind' && (
        <CevMenuView anchor={w} onClose={() => h(null)}>
          {j.map((e) => (
            <button key={e} type="button" role="option" aria-selected={e === l.kind} onClick={() => ne(e)}>
              <span>{value_133[e]}</span>
            </button>
          ))}
        </CevMenuView>
      )}
      {m === 'loc' && (
        <CevMenuView anchor={T} width={418} onClose={() => h(null)}>
          {roomValue
            .filter((e) => e.for.includes(l.kind))
            .map((e, t) => (
              <button
                key={e.label}
                type="button"
                role="option"
                className={e.kind === 'online' && t ? 'has-div' : ''}
                aria-selected={l.loc === e.kind && (e.kind !== 'room' || l.locLabel === e.label)}
                onClick={() => {
                  (A({
                    loc: e.kind,
                    locLabel: e.label,
                  }),
                    h(null));
                }}
              >
                <span>{e.label}</span>
                <small>{e.sub}</small>
              </button>
            ))}
        </CevMenuView>
      )}
      {m === 'brief' && (
        <CevMenuView anchor={O} onClose={() => h(null)}>
          {!S.trim() && <p className="cev-menu-cap">הבריפים הפעילים שלך</p>}
          {(S.trim()
            ? briefs.filter((e) => (e.number + ' ' + e.client + ' ' + e.title).includes(S.trim()))
            : briefs
          )
            .slice(0, 12)
            .map((e) => (
              <button
                key={e.id}
                type="button"
                role="option"
                onClick={() => {
                  (C(''), ie(e));
                }}
              >
                <span className="cev-brief-logo">
                  {e.logo ? <img src={'./client-logos/' + e.logo} alt="" /> : e.client.slice(0, 1)}
                </span>
                <span>
                  {e.number}
                  {' · '}
                  {e.client}
                  {' · '}
                  {e.title}
                </span>
              </button>
            ))}
          {S.trim() &&
            !briefs.some((e) => (e.number + ' ' + e.client + ' ' + e.title).includes(S.trim())) && (
              <p className="cev-menu-cap">לא נמצא בריף</p>
            )}
        </CevMenuView>
      )}
      {m === 'start' && (
        <CevDpView
          anchor={E}
          date={l.date}
          time={l.start}
          allDay={l.allDay}
          showAllDay
          onClose={() => h(null)}
          onChange={(e, t, n) =>
            A({
              date: e,
              start: t,
              allDay: n,
              endDate: e,
              end: t !== l.start || !helper_299(e, l.date) ? helper_286(t) : l.end,
            })
          }
        />
      )}
      {m === 'end' && (
        <CevDpView
          anchor={D}
          date={l.endDate}
          time={l.end}
          allDay={false}
          showAllDay={false}
          onClose={() => h(null)}
          onChange={(e, t) =>
            A({
              endDate: e,
              end: t,
            })
          }
        />
      )}
      {g === 'people' && (
        <RecoveredView_8
          brief={l.brief}
          me={me}
          people={l.people}
          guests={l.guests}
          onClose={() => _(null)}
          onSave={(e, t) => {
            (A({
              people: e,
              guests: t,
            }),
              _(null));
          }}
        />
      )}
      {g && typeof g == 'object' && (
        <CevLayerView
          dept={managementValue.find((e) => e.id === g.dept)}
          removed={l.office?.[g.dept]}
          onClose={() => _(null)}
          onSave={(e) => {
            (A({
              office: {
                ...(l.office || {}),
                [g.dept]: e,
              },
            }),
              _(null));
          }}
        />
      )}
    </div>,
    document.body,
  );
}

export function RecoveredView_8({ brief, me, people, guests, onClose, onSave }) {
  let o = useMemo(
      () =>
        value_6
          .filter((e) => e.name !== me)
          .map((e) => ({
            id: e.name,
            name: e.name,
            role: helper_15(e.role),
          })),
      [me],
    ),
    s = [...new Set([...(brief?.people || []), ...people])].filter((e) => e !== me);
  return (
    <RecoveredView_6
      brief={brief}
      people={o}
      selected={people.length ? people : s}
      guests={guests}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

export function CevLayerView({ dept, removed = [], onClose, onSave }) {
  let [i, a] = useState(() => new Set(removed)),
    o = helper_14(dept);
  return (
    <div
      className="cev-layer"
      onMouseDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div className="cev-win cev-pop" role="dialog" aria-modal="true" aria-label={dept.name}>
        <button type="button" className="cev-x" aria-label="סגירה" onClick={onClose}>
          <Glyph_74 />
        </button>
        <div className="cev-head">
          <h2 className="cev-title">{dept.name}</h2>
          <p className="cev-sub">
            {o.length - i.size}
            {' מתוך '}
            {o.length}
            {' מוזמנים'}
          </p>
        </div>
        <div className="cev-groups">
          {dept.groups.map((e, t) => (
            <div key={t} className="cev-grid2 cev-group">
              {e.map((e) => (
                <div key={e.id} className={'cev-person' + (e.manager ? ' is-manager' : '')}>
                  <CevCheckView
                    on={!i.has(e.name)}
                    label={e.name}
                    onClick={() =>
                      a((t) => {
                        let n = new Set(t);
                        return (n.has(e.name) ? n.delete(e.name) : n.add(e.name), n);
                      })
                    }
                  />
                  <span className="cev-person-text">
                    {e.name}
                    {', '}
                    {helper_15(e.role)}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="cev-actions">
          <button type="button" className="cev-btn is-grey" onClick={onClose}>
            ביטול
          </button>
          <button type="button" className="cev-btn is-red" onClick={() => onSave([...i])}>
            שמירה
          </button>
        </div>
      </div>
    </div>
  );
}

export function CevBackdropView({ event, onClose, onSend }) {
  let [r, i] = useState(event.date),
    [a, o] = useState(event.start),
    [s, c] = useState(event.end),
    [l, u] = useState(event.date),
    [d, p] = useState(null),
    m = useRef(null),
    h = useRef(null);
  return (
    useEffect(() => {
      let e = (e) => {
        e.key === 'Escape' && !d && onClose();
      };
      return (document.addEventListener('keydown', e), () => document.removeEventListener('keydown', e));
    }, [d, onClose]),
    createPortal(
      <div
        className="cev-backdrop"
        dir="rtl"
        lang="he"
        onMouseDown={(e) => {
          e.target === e.currentTarget && onClose();
        }}
      >
        <div className="cev-win" role="dialog" aria-modal="true" aria-label="הצעת מועד אחר">
          <button type="button" className="cev-x" aria-label="סגירה" onClick={onClose}>
            <Glyph_74 />
          </button>
          <div className="cev-head">
            <h2 className="cev-title">הצעת מועד אחר</h2>
            <p className="cev-sub">
              {[
                event.brief?.client,
                event.title,
                helper_285(event.date, event.start + '-' + event.end, event.allDay),
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <div className="cev-row">
            <CevFieldView label="מועד מוצע *" className="cev-half">
              <button
                ref={m}
                type="button"
                className="cev-input cev-date"
                onClick={() => p(d === 'start' ? null : 'start')}
              >
                <span>{helper_285(r, a)}</span>
                <CalendarV2 />
              </button>
            </CevFieldView>
            <CevFieldView label="זמן סיום" className="cev-half">
              <button
                ref={h}
                type="button"
                className="cev-input cev-date"
                onClick={() => p(d === 'end' ? null : 'end')}
              >
                <span>{helper_285(l, s)}</span>
                <CalendarV2 />
              </button>
            </CevFieldView>
          </div>
          <div className="cev-actions cev-pad">
            <button type="button" className="cev-btn is-grey" onClick={onClose}>
              ביטול
            </button>
            <button type="button" className="cev-btn is-red" onClick={() => onSend(r, a, s)}>
              שליחת ההצעה
            </button>
          </div>
        </div>
        {d === 'start' && (
          <CevDpView
            anchor={m}
            date={r}
            time={a}
            allDay={false}
            showAllDay={false}
            onClose={() => p(null)}
            onChange={(e, t) => {
              (i(e), u(e), o(t), c(helper_286(t)));
            }}
          />
        )}
        {d === 'end' && (
          <CevDpView
            anchor={h}
            date={l}
            time={s}
            allDay={false}
            showAllDay={false}
            onClose={() => p(null)}
            onChange={(e, t) => {
              (u(e), c(t));
            }}
          />
        )}
      </div>,
      document.body,
    )
  );
}

export const Glyph_78 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const helper_302 = (e) => (/teams/i.test(e) ? 'קישור זימון לפגישת Teams' : 'קישור זימון לפגישת Zoom');

export function CevCrowView({ label: e, children }) {
  return (
    <div className="cev-crow">
      <span className="cev-clabel">{e}</span>
      <div className="cev-cvalue">{children}</div>
    </div>
  );
}

export function CevPcolView({ list, single }) {
  let n = single ? list.length : Math.ceil(list.length / 2),
    r = (e) => (
      <div className="cev-pcol">
        {e.map((e) => (
          <span key={e.name} className="cev-rsvp">
            <i
              style={{
                background: value_135[e.rsvp],
              }}
            />
            <span className="cev-rsvp-name" dir="auto">
              {e.name}
            </span>
            <small>{hostFn(e.rsvp, e.name)}</small>
          </span>
        ))}
      </div>
    );
  return (
    <div className={'cev-pcols' + (single ? ' is-single' : '')}>
      {r(list.slice(0, n))}
      {!single && list.length > 1 && r(list.slice(n))}
    </div>
  );
}

export function CevBackdropView_2({
  event,
  me,
  onClose,
  onEdit,
  onReschedule,
  onDuplicate,
  onCancel,
  onAnswer,
  onChat,
}) {
  let l = helper_109();
  useEffect(() => {
    let e = (e) => {
      e.key === 'Escape' && onClose();
    };
    return (document.addEventListener('keydown', e), () => document.removeEventListener('keydown', e));
  }, [onClose]);
  let u = event.organizer === me,
    d = event.kind === 'personal' && !u,
    p = d
      ? event.busyOnly
        ? event.organizer + ' · לא זמין'
        : event.organizer + ' · ' + event.title
      : (event.brief ? event.brief.client + ' · ' : '') + event.title,
    m = d
      ? helper_284(event)
      : event.kind === 'personal'
        ? event.busyOnly
          ? 'אישי · מוצג לאחרים כ"לא זמין"'
          : 'אישי'
        : value_133[event.kind] + (event.location?.kind === 'online' ? ' · Online' : ''),
    h = event.invitees.filter((e) => e.guest),
    g = event.invitees.filter((e) => !e.guest),
    _ = event.invitees.find((e) => e.name === me)?.rsvp,
    v = (event.departments || []).some((e) => {
      let n = managementValue.find((t) => t.id === e.dept);
      return !!n && helper_14(n).some((e) => e.name === me) && !e.removed.includes(me);
    }),
    y = !u && !d && (event.invitees.some((e) => e.name === me) || v),
    b = event.departments || [],
    x =
      b.length === managementValue.length && b.every((e) => !e.removed.length)
        ? 'כל המשרד'
        : b
            .map((e) => {
              let t = managementValue.find((t) => t.id === e.dept);
              if (!t) return '';
              let n = helper_14(t).length;
              return e.removed.length ? `${t.name} (${n - e.removed.length} מתוך ${n})` : t.name;
            })
            .filter(Boolean)
            .join(' · '),
    S = b.reduce((e, t) => {
      let n = managementValue.find((e) => e.id === t.dept);
      return e + (n ? helper_14(n).length - t.removed.length : 0);
    }, 0),
    C = event.brief && CLIENT_LOGOS[event.brief.client],
    w =
      event.kind === 'office'
        ? (() => {
            let e = Math.round(S * 0.6),
              t = Math.round(S * 0.1);
            return `${e} מגיעים · ${t} לא מגיעים · ${S - e - t} טרם השיבו`;
          })()
        : '';
  return createPortal(
    <div
      className="cev-backdrop"
      dir="rtl"
      lang="he"
      onMouseDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div
        className={'cev-win cev-card' + (d ? ' cev-xs' : '')}
        role="dialog"
        aria-modal="true"
        aria-label={p}
      >
        <button type="button" className="cev-x" aria-label="סגירה" onClick={onClose}>
          <Glyph_78 />
        </button>
        <div className="cev-head">
          <h2 className="cev-title">{p}</h2>
          {m && <p className="cev-sub">{m}</p>}
        </div>
        {!d && (
          <div className="cev-crows">
            <CevCrowView label="מועד">{helper_284(event)}</CevCrowView>
            <>
              {event.brief && (
                <CevCrowView label="בעניין בריף">
                  <button
                    type="button"
                    className="cev-brieflink"
                    onClick={
                      l
                        ? () => {
                            let t = event.brief;
                            (onClose(), l(t.number + ' · ' + t.client + ' · ' + t.title));
                          }
                        : void 0
                    }
                  >
                    <span className="cev-brief-logo">
                      {C ? <img src={'./client-logos/' + C} alt="" /> : event.brief.client.slice(0, 1)}
                    </span>
                    <u>
                      {event.brief.number}
                      {' · '}
                      {event.brief.client}
                      {' · '}
                      {event.brief.title}
                    </u>
                  </button>
                </CevCrowView>
              )}
              {event.kind === 'shoot'
                ? event.location && <CevCrowView label="לוקיישן">{event.location.label}</CevCrowView>
                : event.location && <CevCrowView label="מיקום">{clientFn_3(event)}</CevCrowView>}
              {event.address && <CevCrowView label="כתובת">{event.address}</CevCrowView>}
              {event.link && (
                <CevCrowView label={event.location?.kind === 'online' ? 'קישור' : 'מרחוק'}>
                  <a className="cev-zoom" href={event.link} target="_blank" rel="noreferrer">
                    {helper_302(event.link)}
                  </a>
                </CevCrowView>
              )}
              {event.kind === 'office' ? (
                <>
                  <CevCrowView label="מוזמנים">{x}</CevCrowView>
                  <CevCrowView label="תשובות">{w}</CevCrowView>
                  <CevCrowView label={helper_16(event.organizer) ? 'מזמינה' : 'מזמין'}>
                    {event.organizer}
                  </CevCrowView>
                </>
              ) : (
                event.kind !== 'personal' && (
                  <CevCrowView label="משתתפים">
                    <CevPcolView list={g} />
                  </CevCrowView>
                )
              )}
              {h.length > 0 && (
                <CevCrowView label="אורחים">
                  <CevPcolView list={h} single />
                </CevCrowView>
              )}
              {event.note && <CevCrowView label="הערה">{event.note}</CevCrowView>}
            </>
          </div>
        )}
        {u && (
          <div className="cev-cactions">
            <button type="button" className="cev-textbtn" onClick={onCancel}>
              ביטול האירוע
            </button>
            <div className="cev-cbtns">
              <button type="button" className="cev-btn is-narrow is-light" onClick={onDuplicate}>
                שכפול
              </button>
              <button type="button" className="cev-btn is-narrow is-light" onClick={onReschedule}>
                שינוי מועד
              </button>
              <button type="button" className="cev-btn is-narrow is-red" onClick={onEdit}>
                עריכה
              </button>
            </div>
          </div>
        )}
        {y && (
          <div className="cev-cactions">
            {onChat ? (
              <button type="button" className="cev-btn is-dark" onClick={onChat}>
                מענה בצ׳אט
              </button>
            ) : (
              <span />
            )}
            <div className="cev-cbtns">
              {['maybe', 'no', 'yes'].map((e) => (
                <button
                  key={e}
                  type="button"
                  className={
                    'cev-btn is-narrow ' +
                    ((_ === 'no' || _ === 'maybe' ? e === _ : e === 'yes') ? 'is-red' : 'is-light')
                  }
                  aria-pressed={_ === e}
                  onClick={() => onAnswer(e)}
                >
                  {hostFn(e, me)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export const personalFn_2 = (e, t) => {
  let n = e.kind === 'personal' && e.organizer !== t,
    r = [
      ...e.invitees.map((e) => e.name),
      ...(e.departments || []).flatMap((e) => {
        let t = managementValue.find((t) => t.id === e.dept);
        return t
          ? helper_14(t)
              .map((e) => e.name)
              .filter((t) => !e.removed.includes(t))
          : [];
      }),
    ].join(', ');
  return {
    id: e.id,
    date: e.date,
    time: e.allDay ? 'כל היום' : e.start + ' - ' + e.end,
    title: n
      ? e.busyOnly
        ? 'לא זמין · ' + e.organizer
        : e.organizer + ' · ' + e.title
      : (e.brief ? e.brief.client + ' - ' : '') + e.title,
    kind: n && e.busyOnly ? 'לא זמין' : value_133[e.kind],
    place: n ? '' : clientFn_3(e),
    people: r,
    note: e.note || '',
    src: e,
  };
};

export function helper_303(e, t) {
  return e.split(', ').includes(t.name);
}

export const kindClass_2 = (kind) =>
  kind === 'יום צילום'
    ? 'shoot'
    : kind === 'פגישה חיצונית'
      ? 'meeting'
      : kind === 'אירוע משרד'
        ? 'office'
        : kind === 'אישי'
          ? 'personal'
          : kind === 'לא זמין'
            ? 'away'
            : 'team';
