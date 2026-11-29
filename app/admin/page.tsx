// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect, useCallback, Activity, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Monitor, ArrowLeft, ChevronDown, Check, Plus, Pencil } from 'lucide-react';
import { Tabs as TabsPrimitive } from 'radix-ui';
import { UserAvatar, changeFn, FdSidePinView } from '@/components/user-avatar';
import {
  addressesAsFemale,
  accountFn,
  ORG_ROLES,
  DEFAULT_PERMISSIONS,
  PERMISSIONS,
  displayBriefNumber,
  helper_61,
  briefTraffic,
  helper_23,
  organizationIssues,
  installOrganization,
  shareFn,
  saveRolePermissions,
  savePersonalStats,
  saveOrgTeam,
  adminFn_2,
  transferClientTeam,
  adminFn_3,
  saveBriefDepartment,
  saveUserProfile,
  assignExistingUser,
  saveOrgClient,
  saveOrgUser,
  ROLES,
  value_16,
  chatMembers,
  teamAssignmentCandidates,
} from '@/lib/briefly';
import { Panel_2, Adm2View_5, FdSideFoldersView, NbwBackdropView_9 } from '@/components/admin-stats-v2';
import {
  V2FilterView,
  FdSearchView,
  RecoveredView_5,
  value_99,
  trafficFn_6,
  snapshotValue,
  forms,
  BrieflyProviderView,
  V2NavIconsView,
} from '@/components/workflow-form-catalog';
import { StaffArchive } from '@/components/staff-archive';
import { userHref, helper, readStored, homeHref } from '@/lib/app-routes';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { personalStatsSetting } from '@/lib/personal-stats-settings';
import {
  V2HoverMenu,
  archiveLinkFn,
  NbwBackdropView,
  value_40,
  FbLinkEditView,
  Bv2View,
  RecoveredView_17,
  overFn,
  firstName,
  ArcView,
  CvHeadView,
} from '@/app/page';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { demoAnalytics, dayKey } from '@/lib/analytics';
import { storyFn, helper_176 } from '@/lib/assistant-notice-rules';
import { value_15, appearanceImage } from '@/lib/dashboard-appearance';
import { reconcileWorkflowNotifications } from '@/lib/notification-policy';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { TabsList, TabsTrigger, TabsContent, Tabs } from '@/components/ui/tabs';
import { AnimatedIcon } from '@/components/AnimatedIcon';
import { PswItemView } from '@/components/ui/textarea';
import DeferredMount from '@/components/deferred-mount';
import { BriefStatistics } from '@/components/brief-statistics';
import { resetDemo } from '@/lib/demo-reset';
import { DepartmentEditor } from '@/components/brief-configuration';
import { ProfileSettings } from '@/components/profile-personalization';
import { Input } from '@/components/ui/input';
import { MenuSelect } from '@/components/menu-select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export function Adm2AvatarView({ u: e }) {
  return <UserAvatar id={e.id} name={e.name} className="adm2-avatar" />;
}

export const mayaValue = {
  'אורי לביא': ['uri', '052-3071271'],
  'תמר רונן': ['tamar.ronen', '053-3079190'],
  'עידו ברק': ['ido', '054-3087109'],
  'נועה שחר': ['noa.shahar', '050-3095028'],
  'מיכל רז': ['michal.raz', '050-3200000'],
  'מאיה רוזן': ['maya', '052-3207919'],
  'דנה לוין': ['dana.levin', '053-3215838'],
  'יעל כהן': ['yael', '054-3223757'],
  'רעות ברק': ['reut', '050-3231676'],
  'נועה לוי': ['noa', '052-3239595'],
  'קרן שגיא': ['keren', '053-3247514'],
  'גיא נחום': ['guy', '054-3255433'],
  'ענבל רוזנטל': ['inbal', '050-3263352'],
  'דניאל מורג': ['daniel.morag', '052-3271271'],
  'הילה מזרחי': ['hila', '053-3279190'],
  'אביב כהן': ['aviv', '054-3287109'],
  'נוי פרידמן': ['noy', '050-3295028'],
  'עמית סלע': ['amit', '052-3302947'],
  'ליאור דהן': ['lior.dahan', '053-3310866'],
  'מיכל שפירא': ['michal.shapira', '054-3318785'],
  'איתי רוזן': ['itay', '050-3326704'],
  'מיכל הדר': ['michal.hadar', '052-3334623'],
  'תמר הדר': ['tamar', '053-3342542'],
  'אלון כרמי': ['alon', '054-3350461'],
  'אלה פיינמן': ['ella', '054-3382137'],
  'אייל שחר': ['eyal', '050-3390056'],
  'רועי ארבל': ['roei', '052-3397975'],
  'עומר דגן': ['omer', '050-3405848'],
  'שירה פלג': ['shira', '054-3413767'],
  'יניב אשואל': ['yaniv', '052-3421090'],
  'דניאל גולן': ['daniel', '053-3428851'],
  'דנה אבידר': ['dana', '054-3436770'],
  'רוני משולם': ['roni', '050-3444689'],
  'שני לביא': ['shani', '052-3452608'],
  'איתי שפירא': ['itai.shapira', '053-3460527'],
  'ליה רז': ['lia', '054-3468446'],
  'עומר בן דוד': ['omer.bd', '050-3476365'],
  'מאיה הדר': ['maya.hadar', '052-3484284'],
  'אלון שחר': ['alon.shahar', '053-3492203'],
  'עדי שלום': ['adi', '054-3500122'],
  'רון אלמוג': ['ron', '050-3508041'],
  'מורן ביטון': ['moran', '052-3515960'],
};

export const helper_184 = (e) =>
  e.email === e.id + '@briefly.demo' || e.email === e.id.replace(/^member-/, '') + '@briefly.demo';

export function adminFn_6(e) {
  let t = e.id === 'admin' ? ['lior', '050-3421732'] : mayaValue[e.name];
  return {
    email: t && helper_184(e) ? t[0] + '@briefly.demo' : e.email,
    phone: e.phone || (t ? t[1] : ''),
  };
}

export const value_100 = {
  'ליאור דהן': false,
};

export const helper_185 = (e) =>
  e.address ? e.address === 'f' : (value_100[e.name] ?? addressesAsFemale(e.name, e.id));

export const value_101 = ['מנהל סושיאל', 'יוצרי תוכן'];

export const value_102 = ['מנהלת סטודיו AI', 'מושיין', 'דיגיטל · AI'];

export const trafficValue_2 = [
  {
    id: 'traffic',
    label: 'טראפיק',
    match: (e) => e.role === 'traffic' || e.role === 'trafficManager',
    manager: (e) => e.role === 'trafficManager',
    add: 'traffic',
  },
  {
    id: 'account',
    label: 'תקציבאות',
    match: (e) => e.role === 'account' || e.role === 'accountManager',
    extra: true,
    add: 'account',
  },
  {
    id: 'creative',
    label: 'קריאייטיב',
    match: (e) => ['creativeDirector', 'art', 'copy'].includes(e.role),
    roles: [
      {
        id: 'cd',
        label: 'מנהלי קריאייטיב',
        match: (e) => e.role === 'creativeDirector',
      },
      {
        id: 'art',
        label: 'ארט',
        match: (e) => e.role === 'art',
      },
      {
        id: 'copy',
        label: 'קופי',
        match: (e) => e.role === 'copy',
      },
    ],
    add: 'art',
  },
  {
    id: 'social',
    label: 'סושיאל',
    match: (e) => value_101.includes(e.job || ''),
    manager: (e) => e.job === 'מנהל סושיאל',
    add: 'studio',
    addJob: 'יוצרי תוכן',
  },
  {
    id: 'studio',
    label: 'סטודיו',
    match: (e) =>
      e.role === 'studioManager' ||
      (e.role === 'studio' && !value_101.includes(e.job || '') && !value_102.includes(e.job || '')),
    manager: (e) => e.role === 'studioManager',
    roles: [
      {
        id: 'exec',
        label: 'ביצוע',
        match: (e) => e.job !== 'דיגיטל',
      },
      {
        id: 'digital',
        label: 'דיגיטל',
        match: (e) => e.job === 'דיגיטל',
      },
    ],
    add: 'studio',
    addJob: 'סטודיו',
  },
  {
    id: 'ai',
    label: 'סטודיו AI‏',
    match: (e) => value_102.includes(e.job || ''),
    manager: (e) => e.job === 'מנהלת סטודיו AI',
    add: 'studio',
    addJob: 'דיגיטל · AI',
  },
  {
    id: 'admin',
    label: 'הנהלה',
    match: (e) => e.role === 'admin',
    add: 'admin',
  },
];

export function creativeDirectorFn(e) {
  let t = helper_185(e);
  return e.role === 'creativeDirector'
    ? t
      ? 'מנהלת קריאייטיב'
      : 'מנהל קריאייטיב'
    : e.role === 'copy'
      ? 'קופי'
      : e.role === 'trafficManager'
        ? t
          ? 'מנהלת טראפיק'
          : 'מנהל טראפיק'
        : e.role === 'accountManager'
          ? t
            ? 'מנהלת לקוחות'
            : 'מנהל לקוחות'
          : e.role === 'studioManager'
            ? t
              ? 'מנהלת הסטודיו'
              : 'מנהל הסטודיו'
            : e.role === 'admin'
              ? 'אדמין'
              : e.job === 'מנהל סושיאל'
                ? t
                  ? 'מנהלת סושיאל'
                  : 'מנהל סושיאל'
                : e.job === 'יוצרי תוכן'
                  ? t
                    ? 'יוצרת תוכן'
                    : 'יוצר תוכן'
                  : e.job === 'מנהלת סטודיו AI'
                    ? t
                      ? 'מנהלת סטודיו AI‏'
                      : 'מנהל סטודיו AI‏'
                    : e.job === 'דיגיטל · AI'
                      ? t
                        ? 'יוצרת AI'
                        : 'יוצר AI'
                      : e.job === 'מושיין'
                        ? 'וידאו ומושיין'
                        : accountFn(e);
}

export function helper_186(e) {
  return trafficValue_2.find((t) => t.match(e)) || trafficValue_2[2];
}

export function Adm2View({ data, onEdit, onAdd }) {
  let r = data.organization,
    [i, a] = useState('creative'),
    [o, s] = useState('cd'),
    [c, l] = useState(''),
    [u, d] = useState('active'),
    p = trafficValue_2.find((e) => e.id === i),
    m = p.roles?.find((e) => e.id === o) || p.roles?.[0],
    h = r.users.filter((e) => e.active && p.match(e)),
    g = (e) => {
      if (p.id === 'account') {
        let t = r.teams.find((t) => t.id === e.teamId);
        return t && t.managerId !== e.id ? r.users.find((e) => e.id === t.managerId) : void 0;
      }
      if (p.manager && !p.manager(e)) return h.find(p.manager);
    },
    v = (e) => (p.id === 'account' ? e.role === 'accountManager' : !!p.manager?.(e)),
    y = (e) => +(e.job === 'מושיין'),
    b = (e) => r.users.indexOf(e),
    x = (e, t) =>
      Number(v(t)) - Number(v(e)) ||
      y(e) - y(t) ||
      (!e.id.startsWith('member-') && !t.id.startsWith('member-') ? e.id.localeCompare(t.id) : b(e) - b(t)),
    S = (
      p.id === 'account'
        ? r.teams
            .filter((e) => e.kind === 'account')
            .flatMap((e) => h.filter((t) => t.teamId === e.id).sort(x))
            .concat(h.filter((e) => !r.teams.some((t) => t.kind === 'account' && t.id === e.teamId)))
        : [...h].sort(x)
    ).filter(
      (e) =>
        (v(e) && p.id !== 'creative' ? true : !m || m.match(e)) &&
        (!c || (e.name + ' ' + adminFn_6(e).email + ' ' + adminFn_6(e).phone).includes(c)),
    ),
    C = (e) =>
      e.role === 'accountManager'
        ? r.teams.find((t) => t.managerId === e.id)?.name || ''
        : r.clients
            .filter((t) => t.active && t.accountIds.includes(e.id))
            .map((e) => e.name)
            .join(', '),
    w =
      'אנשים · ' +
      (u === 'archive'
        ? 'בארכיון · ' + r.users.filter((e) => !e.active).length
        : p.label + (m ? ' · ' + m.label : '') + ' · ' + S.length),
    T =
      p.id === 'account'
        ? r.teams.find((e) => e.kind === 'account')?.id || ''
        : p.id === 'traffic'
          ? 'traffic-main'
          : ['studio', 'ai'].includes(p.id)
            ? 'studio-main'
            : p.id === 'admin'
              ? ''
              : 'creative-main';
  return (
    <div className="adm2 adm2-people" dir="rtl" lang="he">
      <Panel_2 title={w}>
        <V2FilterView
          className="adm2-dept"
          label="מחלקה"
          value={p.label}
          items={trafficValue_2.map((e) => ({
            value: e.id,
            label: e.label,
            selected: e.id === i,
            onSelect: () => {
              (a(e.id), s(e.roles?.[0].id || ''), d('active'));
            },
          }))}
        />
        <V2FilterView
          className="adm2-role"
          label="תפקיד"
          value={m?.label || 'כולם'}
          disabled={!p.roles}
          items={(p.roles || []).map((e) => ({
            value: e.id,
            label: e.label,
            selected: e.id === m?.id,
            onSelect: () => {
              (s(e.id), d('active'));
            },
          }))}
        />
        <FdSearchView value={c} onChange={l} label="חיפוש אנשים" />
        <div className="adm2-scope" role="group" aria-label="אילו אנשים להציג">
          {[
            ['active', 'פעילים'],
            ['archive', 'בארכיון'],
          ].map(([e, t]) => (
            <button key={e} type="button" aria-pressed={u === e} onClick={() => d(e)}>
              {t}
            </button>
          ))}
        </div>
        <button type="button" className="adm2-add" onClick={() => onAdd(p.add, T, p.addJob)}>
          + הוספת בעלי תפקיד
        </button>
      </Panel_2>
      <div className="adm2-scroll">
        {u === 'archive' ? (
          <div className="adm2-archive admin-app">
            <StaffArchive embedded data={data} onEdit={onEdit} onPeople={() => d('active')} />
          </div>
        ) : (
          <section className={'adm2-board adm2-people-board' + (p.extra ? ' has-extra' : '')}>
            <div className="adm2-cols">
              <span>שם</span>
              <span>תפקיד</span>
              <span>מנהל</span>
              <span>מייל</span>
              <span>נייד</span>
              <span>{p.extra ? 'לקוחות / צוות' : ''}</span>
              <span>פעולות</span>
            </div>
            {S.map((e) => {
              let n = adminFn_6(e),
                r = g(e);
              return (
                <div key={e.id} className="adm2-row">
                  <span className="adm2-name">
                    <Adm2AvatarView u={e} />
                    <strong title={e.name}>{e.name}</strong>
                  </span>
                  <span title={creativeDirectorFn(e)}>{creativeDirectorFn(e)}</span>
                  <span title={r?.name || void 0}>{r?.name || '—'}</span>
                  <span title={n.email}>
                    <bdi>{n.email}</bdi>
                  </span>
                  <span>
                    <bdi>{n.phone || '—'}</bdi>
                  </span>
                  <span className="adm2-extra" title={p.extra ? C(e) : void 0}>
                    {p.extra ? C(e) : ''}
                  </span>
                  <span className="adm2-icons">
                    <RecoveredView_5 label="עריכה">
                      <button
                        type="button"
                        className="adm2-icon"
                        aria-label={'עריכת ' + e.name}
                        onClick={() => onEdit(e)}
                      >
                        {value_99.edit}
                      </button>
                    </RecoveredView_5>
                    {e.role !== 'admin' && (
                      <RecoveredView_5 label="צפייה בדשבורד">
                        <a
                          className="adm2-icon"
                          href={userHref(e.id)}
                          aria-label={'צפייה בדשבורד של ' + e.name}
                        >
                          {value_99.view}
                        </a>
                      </RecoveredView_5>
                    )}
                    <RecoveredView_5 label={helper_185(e) ? 'פעילה' : 'פעיל'}>
                      <span className="adm2-icon" role="img" aria-label={helper_185(e) ? 'פעילה' : 'פעיל'}>
                        {value_99.status}
                      </span>
                    </RecoveredView_5>
                  </span>
                </div>
              );
            })}
            {!S.length && <p className="adm2-empty">אין אנשים להצגה.</p>}
          </section>
        )}
      </div>
    </div>
  );
}

export function Adm2View_2({ data, onEdit, onTransfer, onAdd }) {
  let i = data.organization,
    [a, o] = useState(''),
    [s, c] = useState('active'),
    l = (e) => i.users.find((t) => t.id === e)?.name || '',
    u = i.clients.filter(
      (e) =>
        (s === 'all' || e.active === (s === 'active')) &&
        (!a || (e.name + ' ' + e.accountIds.map(l).join(' ') + ' ' + l(e.trafficId)).includes(a)),
    ),
    d = i.teams.filter((e) => e.kind === 'account'),
    p = (e) => {
      let t = i.users.filter((t) => t.active && t.role === 'account' && t.teamId === e.teamId);
      return t.length > 1 && t.every((t) => e.accountIds.includes(t.id))
        ? 'כל התקציבאות'
        : e.accountIds.map(l).filter(Boolean).join(', ') || '—';
    },
    m = {
      active: 'פעילים',
      inactive: 'לא פעילים',
      all: 'כולם',
    };
  return (
    <div className="adm2 adm2-clients" dir="rtl" lang="he">
      <Panel_2 title={'לקוחות וניתוב · ' + u.length} sub="לכל לקוח: צוות, תקציבאות וטראפיק">
        <V2FilterView
          label="מצב"
          value={m[s]}
          items={Object.keys(m).map((e) => ({
            value: e,
            label: m[e],
            selected: e === s,
            onSelect: () => c(e),
          }))}
        />
        <FdSearchView value={a} onChange={o} label="חיפוש לקוחות" />
        <button type="button" className="adm2-add" onClick={onAdd}>
          + הוספת לקוח
        </button>
      </Panel_2>
      <div className="adm2-scroll">
        <div className="adm2-teams">
          {d.map((e) => {
            let r = i.users.filter((t) => t.role === 'account' && t.teamId === e.id).map((e) => e.id),
              a = (e) => {
                let t = Math.min(...e.accountIds.map((e) => r.indexOf(e)).filter((e) => e >= 0));
                return Number.isFinite(t) && e.accountIds.length < r.length ? t : r.length;
              },
              o = u
                .filter((t) => t.teamId === e.id)
                .map((e, t) => ({
                  c: e,
                  i: t,
                }))
                .sort((e, t) => a(e.c) - a(t.c) || e.i - t.i)
                .map((e) => e.c);
            return (
              <section key={e.id} className="adm2-board adm2-client-board">
                <div className="adm2-board-head">
                  <h2>{e.name}</h2>
                  <p>
                    {'מנהלת: '}
                    {l(e.managerId) || 'טרם הוגדרה'}
                    {' · '}
                    {o.length === 1 ? 'לקוח אחד' : o.length + ' לקוחות'}
                  </p>
                </div>
                <div className="adm2-cols">
                  <span>לקוח</span>
                  <span>תקציבאית</span>
                  <span>טראפיק</span>
                  <span>פעולות</span>
                </div>
                {o.map((e) => {
                  let r = CLIENT_LOGOS[e.name];
                  return (
                    <div key={e.id} className={'adm2-row' + (e.active ? '' : ' is-inactive')}>
                      <span className="adm2-name">
                        <span className="adm2-logo" aria-hidden="true">
                          {r ? <img src={'./client-logos/' + r} alt="" /> : <span>{e.name.slice(0, 2)}</span>}
                        </span>
                        <strong>{e.name}</strong>
                      </span>
                      <span>{p(e)}</span>
                      <span>{l(e.trafficId) || '—'}</span>
                      <span className="adm2-icons adm2-client-icons">
                        <RecoveredView_5 label="עריכה">
                          <button
                            type="button"
                            className="adm2-icon is-pencil"
                            aria-label={'עריכת ' + e.name}
                            onClick={() => onEdit(e)}
                          >
                            {value_99.pencil}
                          </button>
                        </RecoveredView_5>
                        <RecoveredView_5 label="העברה לצוות אחר">
                          <button
                            type="button"
                            className="adm2-icon is-swap"
                            aria-label={'העברת ' + e.name + ' לצוות אחר'}
                            onClick={() => onTransfer(e)}
                          >
                            {value_99.swap}
                          </button>
                        </RecoveredView_5>
                      </span>
                    </div>
                  );
                })}
                {!o.length && <p className="adm2-empty">אין לקוחות להצגה.</p>}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const value_103 = {
  view: 'צפייה בבריפים ששובצת אליהם',
  start: 'התחלה וחידוש עבודה',
  finish: 'סיום עבודה ושליחת סיכום ביצוע',
  review: 'אישור סיכום ביצוע ששויך אליך',
  comment: 'כתיבת הודעות',
};

export const copyValue_4 = ['art', 'copy', 'studio', 'creativeDirector'];

export const value_104 = [
  'כרטיסי מצב',
  'הבריפים שלך לפי סטטוס',
  'הבריפים שהשקעת בהם הכי הרבה זמן',
  'הלקוחות שלך',
  'הפעולות שלך',
  'בריפים שעבדת עליהם · לפי ימים',
  'היקף העבודה שלך',
  'ממוצע סבבים',
  'עמידה במועדי הגשה',
  'בריפים שסיימת',
  'סיכומים שנשלחו בזמן',
  'זמן עבודה ממוצע לבריף',
  'זמן עד אישור',
  "מענה בצ'אט",
  'התפלגות הסבבים שלך',
  'הבריפים הארוכים שלך',
];

export function trendsFn(e, t) {
  let n = ['כרטיסי מצב', ...(trafficFn_6(e) || trafficFn_6('art'))[t].rows.flat().map((e) => e.title)],
    r = [...new Set(n)],
    i = (e) => {
      let t = value_104.indexOf(e);
      return t < 0 ? 99 : t;
    };
  return t === 'trends'
    ? r.sort((e, t) => {
        let n = [
            'כרטיסי מצב',
            'היקף העבודה שלך',
            'ממוצע סבבים',
            'עמידה במועדי הגשה',
            'בריפים שסיימת',
            'סיכומים שנשלחו בזמן',
            'זמן עבודה ממוצע לבריף',
            'זמן עד אישור',
            "מענה בצ'אט",
            'הלקוחות שלך',
            'הפעולות שלך',
            'התפלגות הסבבים שלך',
            'הבריפים הארוכים שלך',
          ],
          r = n.indexOf(e),
          i = n.indexOf(t);
        return (r < 0 ? 99 : r) - (i < 0 ? 99 : i);
      })
    : r.sort((e, t) => i(e) - i(t));
}

export function helper_187(e, t = 4) {
  let n = Math.ceil(e.length / t),
    r = e.length % t || t,
    i = [],
    a = 0;
  for (let o = 0; o < t; o++) {
    let t = o < r ? n : n - 1;
    (i.push(e.slice(a, a + t)), (a += t));
  }
  return i;
}

export function Adm2OptionView({ on: e, label: t, onChange, disabled = false, strong = false }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={e}
      disabled={disabled}
      className={'adm2-option' + (strong ? ' is-strong' : '')}
      onClick={() => onChange(!e)}
    >
      <i className={'adm2-check' + (e ? ' on' : '')} aria-hidden="true" />
      <span>{t}</span>
    </button>
  );
}

export function Empty_2({ children }) {
  return (
    <div className="adm2-grid">
      {helper_187(children).map((e, t) => (
        <div key={t} className="adm2-grid-col">
          {e}
        </div>
      ))}
    </div>
  );
}

export function Adm2View_3({ data, onSave }) {
  let n = data.organization,
    r = Object.keys(ORG_ROLES).filter((e) => e !== 'admin'),
    [i, a] = useState('art'),
    [o, s] = useState([...n.rolePermissions.art]),
    [c, l] = useState(!personalStatsSetting(n, 'art').off),
    [u, d] = useState(personalStatsSetting(n, 'art').hidden),
    [p, m] = useState(''),
    h = (e) => {
      (a(e), s([...n.rolePermissions[e]]));
      let t = personalStatsSetting(n, e);
      (l(!t.off), d(t.hidden), m(''));
    },
    g = copyValue_4.includes(i),
    _ = DEFAULT_PERMISSIONS[i].filter((e) => !(g && e === 'summarize')),
    v = (e) => (g && value_103[e]) || PERMISSIONS[e],
    y = (e, t) => {
      let n = new Set(o),
        r = g && e === 'finish' ? ['finish', 'summarize'] : [e];
      for (let e of r) t ? n.add(e) : n.delete(e);
      s([...n]);
    },
    b = n.users.filter((e) => e.active && e.role === i).length,
    x = (e, t) => 'mn:' + e + ':' + t,
    S = (e, t) => d((n) => (t ? n.filter((t) => t !== e) : [...new Set([...n, e])]));
  return (
    <div className="adm2 adm2-perms" dir="rtl" lang="he">
      <Panel_2
        title={'הרשאות לפי תפקיד · ' + ORG_ROLES[i] + ' · ' + (b === 1 ? 'משתמש אחד' : b + ' משתמשים')}
      >
        <V2FilterView
          className="adm2-role-wide"
          label="תפקיד"
          value={ORG_ROLES[i]}
          items={r.map((e) => ({
            value: e,
            label: ORG_ROLES[e],
            selected: e === i,
            onSelect: () => h(e),
          }))}
        />
      </Panel_2>
      <div className="adm2-scroll adm2-scroll-framed">
        <section className="adm2-board adm2-perm-board">
          <h2 className="adm2-section-title">פעולות מותרות</h2>
          <Empty_2>
            {_.map((e) => (
              <Adm2OptionView key={e} on={o.includes(e)} label={v(e)} onChange={(t) => y(e, t)} />
            ))}
          </Empty_2>
          <div className="adm2-stats">
            <div className="adm2-stats-head">
              <div>
                <h2 className="adm2-section-title">סטטיסטיקה אישית בדשבורד</h2>
                <p>
                  כשהמתג על "לא", העמודים "המספרים שלי" לא מוצגים לתפקיד. אפשר להסיר עמוד שלם או נתון מסוים.
                </p>
              </div>
              <div className="adm2-yesno" role="radiogroup" aria-label="סטטיסטיקה אישית בדשבורד">
                {[
                  [true, 'כן'],
                  [false, 'לא'],
                ].map(([e, t]) => (
                  <button key={t} type="button" role="radio" aria-checked={c === e} onClick={() => l(e)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {snapshotValue.map((e) => {
              let t = trendsFn(i, e.id),
                n = 'tab:mn-' + e.id,
                r = !u.includes(n),
                a = r ? t.filter((t) => !u.includes(x(e.id, t))).length : 0;
              return (
                <div key={e.id} className={'adm2-stat-page' + (c ? '' : ' is-off')} aria-disabled={!c}>
                  <Adm2OptionView
                    strong
                    disabled={!c}
                    on={r}
                    onChange={(e) => S(n, e)}
                    label={
                      <>
                        עמוד "{e.label}
                        {'" · '}
                        {a}
                        {' מתוך '}
                        {t.length}
                        {' נתונים'}
                      </>
                    }
                  />
                  <Empty_2>
                    {t.map((t) => (
                      <Adm2OptionView
                        key={t}
                        disabled={!c || !r}
                        on={r && !u.includes(x(e.id, t))}
                        label={t}
                        onChange={(n) => S(x(e.id, t), n)}
                      />
                    ))}
                  </Empty_2>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <footer className="adm2-footer">
        {p && (
          <p role="alert" className="adm2-error">
            {p}
          </p>
        )}
        <button
          type="button"
          className="adm2-save"
          onClick={() => {
            try {
              let e = personalStatsSetting(n, i);
              onSave(
                i,
                o,
                e.off !== !c || e.hidden.join('|') !== u.join('|')
                  ? {
                      off: !c,
                      hidden: u,
                    }
                  : void 0,
              );
            } catch (e) {
              m(e.message);
            }
          }}
        >
          שמירת הרשאות התפקיד
        </button>
      </footer>
    </div>
  );
}

export const value_105 = {
  users: 'אנשים',
  clients: 'לקוחות וניתוב',
  permissions: 'הרשאות',
  overview: 'צוותים',
  forms: 'טפסים והודעות',
  archive: 'ארכיון',
};

export const helper_188 = (e) => {
  let t = new Date(e);
  return (t.setHours(0, 0, 0, 0), t.getTime());
};

export const helper_189 = (e) => {
  let t = new Date(e);
  return String(t.getDate()).padStart(2, '0') + '.' + String(t.getMonth() + 1).padStart(2, '0');
};

export const helper_190 = (e) => {
  let t = new Date(e);
  return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
};

export const value_106 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function helper_191(e) {
  let t = helper_188(Date.now()),
    n = Math.round((t - helper_188(e)) / 864e5);
  return (n === 0 ? 'היום' : n === 1 ? 'אתמול' : value_106[new Date(e).getDay()]) + ' · ' + helper_189(e);
}

export function adminFn_7(e) {
  let t = e.organization,
    n = t.users.find((e) => e.id === 'admin'),
    r = n?.name || 'מנהל המערכת',
    i = n ? addressesAsFemale(r, 'admin') : false,
    a = (e, t) => (i ? e : t),
    o = (e, t) => {
      let n = new Date();
      return (n.setHours(e, t, 0, 0), n.getTime());
    },
    s = (e, n) => t.users.find((t) => t.id === e)?.name || n,
    c = (e) => t.clients.find((t) => t.name === e),
    l = [
      {
        id: 'demo-1',
        time: o(11, 20),
        action:
          r + ' ' + a('העבירה', 'העביר') + ' את PayBox לצוות לקוחות · ' + s('manager2', 'קרן').split(' ')[0],
        details:
          'לקוחות וניתוב · צוות · מ' +
          s('manager', 'יעל כהן') +
          ' · ל' +
          s('manager2', 'קרן שגיא') +
          ' · תקציבאית: ' +
          s('account4', 'ענבל רוזנטל'),
        to: {
          tab: 'clients',
          label: 'PayBox',
        },
        gone: !c('PayBox'),
      },
      {
        id: 'demo-2',
        time: o(10, 5),
        action: r + ' ' + a('שינתה', 'שינה') + ' 6 הרשאות לתפקיד ארט',
        details: 'הרשאות · ארט · נוספו 2 · הוסרו 4',
        to: {
          tab: 'permissions',
          label: 'ארט',
        },
      },
      {
        id: 'demo-3',
        time: o(9, 40),
        action: s('manager2', 'קרן שגיא') + ' שייכה את yes ל' + s('account4', 'ענבל רוזנטל'),
        details:
          'לקוחות וניתוב · תקציבאות · מ' + s('account3', 'גיא נחום') + ' · ל' + s('account4', 'ענבל רוזנטל'),
        to: {
          tab: 'clients',
          label: 'yes',
        },
        gone: !c('yes'),
      },
      {
        id: 'demo-4',
        time: o(9, 12),
        action: r + ' ' + a('הפכה', 'הפך') + ' את רוני משולם ללא פעיל',
        details: 'אנשים · ארט · העבודה הפתוחה הועברה לדנה אבידר',
        to: {
          tab: 'users',
          label: 'רוני משולם',
        },
      },
      {
        id: 'demo-5',
        time: o(8, 50),
        action:
          s('trafficManager', 'מיכל רז') +
          ' העבירה 3 בריפים מ' +
          s('traffic', 'מאיה רוזן') +
          ' ל' +
          s('traffic2', 'דנה לוין'),
        details: 'העברת אחריות · טראפיק · כלל, ORA, תפוצ׳יפס',
        to: {
          tab: 'users',
          label: s('traffic2', 'דנה לוין'),
        },
      },
      {
        id: 'demo-6',
        time: o(8, 31),
        action: r + ' ' + a('הוסיפה', 'הוסיף') + ' לקוח: מילקי',
        details:
          'לקוחות וניתוב · צוות: ' +
          s('manager2', 'קרן שגיא') +
          ' · תקציבאית: ' +
          s('account3', 'גיא נחום') +
          ' · טראפיק: ' +
          s('traffic2', 'דנה לוין'),
        to: {
          tab: 'clients',
          label: 'מילקי',
        },
        gone: !c('מילקי'),
      },
    ],
    u = {
      user: 'users',
      client: 'clients',
      role: 'permissions',
      team: 'users',
      form: 'forms',
    },
    d = {
      user: 'אנשים',
      client: 'לקוחות וניתוב',
      role: 'הרשאות',
      team: 'צוותים',
      form: 'טפסים',
    };
  return [
    ...(e.audit || [])
      .filter((e) => e.entity !== 'brief')
      .map((e) => {
        let n =
          e.entity === 'user'
            ? t.users.some((t) => t.id === e.entityId)
            : e.entity === 'client'
              ? t.clients.some((t) => t.id === e.entityId)
              : e.entity === 'team'
                ? t.teams.some((t) => t.id === e.entityId)
                : true;
        return {
          id: e.id,
          time: Date.parse(e.time),
          action: e.actorName + ' · ' + e.action,
          details: [
            d[e.entity],
            e.label,
            ...e.changes.map((e) => e.field + ': ' + (e.before || 'לא הוגדר') + ' ← ' + (e.after || 'הוסר')),
          ]
            .filter(Boolean)
            .join(' · '),
          to: {
            tab: u[e.entity] || 'overview',
            label: e.label,
          },
          gone: !n,
        };
      }),
    ...l,
  ];
}

export function closedFn_4(e) {
  let t = (e) => 'מס׳ ' + displayBriefNumber(e),
    n = e.briefs.flatMap((e) =>
      e.history.map((n, r) => ({
        id: 'h-' + e.id + '-' + r,
        time: Date.parse(n.time),
        action: helper_61(n.text),
        details: [e.client, e.title, t(e)].join(' · '),
        to: ['closed', 'completed'].includes(e.stage)
          ? {
              tab: 'archive',
              label: e.title,
            }
          : {
              tab: '',
              label: e.title,
              href: userHref(briefTraffic(e) || 'traffic'),
            },
      })),
    ),
    r = (e.audit || [])
      .filter((e) => e.entity === 'brief')
      .map((n) => {
        let r = e.briefs.find((e) => String(e.id) === n.entityId);
        return {
          id: n.id,
          time: Date.parse(n.time),
          action: n.actorName + ' · ' + n.action,
          details: [
            n.label,
            r ? t(r) : '',
            ...n.changes.map((e) => e.field + ': ' + (e.before || 'לא הוגדר') + ' ← ' + (e.after || 'הוסר')),
          ]
            .filter(Boolean)
            .join(' · '),
          to: r
            ? {
                tab: '',
                label: r.title,
                href: userHref(briefTraffic(r) || 'traffic'),
              }
            : void 0,
          gone: !r,
        };
      });
  return [...n, ...r];
}

export function Adm2LogRowView({ data, onNavigate }) {
  let [n, r] = useState('manage'),
    [i, a] = useState(() => helper_188(Date.now())),
    [o, s] = useState(''),
    c = (n === 'manage' ? adminFn_7(data) : closedFn_4(data))
      .filter((e) => Number.isFinite(e.time))
      .sort((e, t) => t.time - e.time),
    l = helper_188(Date.now()),
    u = o
      ? c.filter((e) => (e.action + ' ' + e.details).includes(o))
      : c.filter((e) => helper_188(e.time) === i),
    d = o
      ? [...new Set(u.map((e) => helper_188(e.time)))].map((e) => [
          e,
          u.filter((t) => helper_188(t.time) === e),
        ])
      : [[i, u]],
    p =
      'יומן פעילות · ' +
      (n === 'manage' ? 'ניהול' : 'בריפים') +
      ' · ' +
      (o ? 'חיפוש' : helper_189(i)) +
      ' · ' +
      (u.length === 1 ? 'פעולה אחת' : u.length + ' פעולות'),
    m = (e) => {
      let n =
        e.gone || !e.to
          ? 'הפריט כבר לא קיים'
          : e.to.href
            ? 'מעבר לדשבורד הטראפיק · ' + e.to.label
            : 'מעבר ל' + (value_105[e.to.tab] || '') + ' · ' + e.to.label;
      return (
        <div key={e.id} className="adm2-log-row">
          <time>{helper_190(e.time)}</time>
          <div className="adm2-log-line">
            <strong>{e.action}</strong>
            <RecoveredView_5 label={e.details}>
              <span className="adm2-log-details">{e.details}</span>
            </RecoveredView_5>
          </div>
          <RecoveredView_5 label={n}>
            <button
              type="button"
              className={'adm2-icon is-link' + (e.gone || !e.to ? ' is-gone' : '')}
              aria-label={n}
              onClick={() => {
                e.gone || !e.to || (e.to.href ? (window.location.href = e.to.href) : onNavigate(e.to.tab));
              }}
            >
              {value_99.link}
            </button>
          </RecoveredView_5>
        </div>
      );
    };
  return (
    <div className="adm2 adm2-audit" dir="rtl" lang="he">
      <Panel_2 title={p} sub="כל פעולה במערכת: מי ביצע, מה השתנה ומתי">
        <div className="adm2-scope adm2-mode" role="group" aria-label="סוג הפעולות">
          {[
            ['manage', 'ניהול'],
            ['briefs', 'בריפים'],
          ].map(([e, t]) => (
            <button key={e} type="button" aria-pressed={n === e} onClick={() => r(e)}>
              {t}
            </button>
          ))}
        </div>
        <div className="adm2-day" role="group" aria-label="בחירת יום">
          <button
            type="button"
            aria-label="היום הקודם"
            onClick={() => {
              (s(''), a((e) => helper_188(e - 12 * 36e5)));
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 3.5 10.5 8 6 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <span>{helper_191(i)}</span>
          <button
            type="button"
            aria-label="היום הבא"
            disabled={i >= l}
            onClick={() => {
              (s(''), a((e) => Math.min(l, helper_188(e + 36 * 36e5))));
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 3.5 5.5 8 10 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <FdSearchView value={o} onChange={s} label="חיפוש ביומן הפעילות" />
      </Panel_2>
      <div className="adm2-scroll">
        <div className="adm2-log">
          {d.map(([e, t]) => (
            <section key={e} className="adm2-log-day">
              {o && (
                <h2>
                  {helper_191(e)}
                  {' · '}
                  {t.length}
                </h2>
              )}
              {t.map(m)}
            </section>
          ))}
          {!u.length && (
            <p className="adm2-empty">{o ? 'אין פעולות שמתאימות לחיפוש.' : 'אין פעולות ביום הזה.'}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export const helper_192 = (e) => forms.find((t) => t.id === e);

export const helper_193 = (e, t) => {
  let n = helper_192(e);
  return [
    ['מטרה', [t.purpose || n?.purpose || '']],
    ['מי ממלא', [t.owner || n?.owner || '']],
    ['מתי בתהליך', [t.stage || n?.stage || '']],
    ['מה קורה בשליחה', t.result || [n?.result || '', ...(n?.options || []).map(([e, t]) => e + ': ' + t)]],
    ['לפני ואחרי', t.before ? ['לפני: ' + t.before] : [], 'הבא: ' + t.next + '  ←'],
  ];
};

export const briefFn_2 = (e, t) =>
  helper_193('brief', {
    purpose: `פתיחת בריף חדש ל${e}: מה נדרש, רקע, ${t}, מועד ההגשה והחומרים.`,
    owner: 'התקציבאות, או מ. לקוחות בשמה.',
    stage: 'תחילת התהליך. נפתח מ"בריף חדש" בתפריט הצד.',
    result: [
      'הבריף עובר לאישור הטראפיק של הלקוח ומופיע אצלה ב"מחכים לאישור".',
      'אצל התקציבאות הוא ב"בריפים פעילים" בסטטוס "ממתין לאישור טראפיק".',
      'שמירת טיוטה: הבריף נשמר ב"טיוטות" ולא נשלח.',
    ],
    next: 'בדיקה ושיבוץ צוות · טראפיק',
  });

export const helper_194 = (e, t, n = 'בדיקה ושיבוץ צוות · טראפיק') =>
  helper_193('round', {
    purpose: `${e}: ${t}. הבריף נשאר באותו מספר ומקבל סבב חדש.`,
    stage: 'אחרי שהטראפיק מסרה את הסבב הקודם. נפתח מ"מה הלאה?" בשורת הבריף.',
    before: 'מה הלאה? · תקציבאות',
    next: n,
  });

export const openValue = [
  {
    id: 'open',
    label: 'פתיחה',
    items: [
      {
        id: 'open-creative',
        label: 'פתיחת בריף · קריאייטיב',
        info: briefFn_2('קריאייטיב', 'משימה לארט ולקופי, מאשרים, מספר כיוונים ותוצרים'),
      },
      {
        id: 'open-סטודיו',
        label: 'פתיחת בריף · סטודיו',
        info: briefFn_2('סטודיו', 'המשימות לביצוע, הגדלים והפורמטים, מאשרים'),
      },
      {
        id: 'open-סטודיו AI‏',
        label: 'פתיחת בריף · סטודיו AI‏',
        info: briefFn_2('סטודיו AI', 'המשימות לתוצרי AI ווידאו, וריאציות ומאשרים'),
      },
      {
        id: 'open-סושיאל',
        label: 'פתיחת בריף · סושיאל',
        info: briefFn_2('סושיאל', 'תוכנית התוכן, הפלטפורמות ומאשרים'),
      },
    ],
  },
  {
    id: 'approve',
    label: 'אישור ושיבוץ',
    items: [
      {
        id: 'assign',
        label: 'בדיקה ושיבוץ צוות',
        info: helper_193('assign', {
          before: 'פתיחת בריף · תקציבאות',
          next: 'העבודה מתחילה · הצוות מקבל את הבריף',
        }),
      },
      {
        id: 'return',
        label: 'החזרה להשלמות',
        info: helper_193('return', {
          before: 'בדיקה ושיבוץ צוות · טראפיק',
          next: 'השלמה ושליחה מחדש · תקציבאות',
        }),
      },
      {
        id: 'revision',
        label: 'בדיקת עדכון בבריף פעיל',
        info: helper_193('revision', {
          before: 'עדכון בבריף פעיל · תקציבאות',
          next: 'אישור קריאת עדכון · בעלי תפקיד',
        }),
      },
    ],
  },
  {
    id: 'work',
    label: 'עבודה וסיום',
    items: [
      {
        id: 'summary',
        label: 'סיכום ביצוע אישי',
        info: helper_193('summary', {
          before: 'שיבוץ ועבודה על הבריף',
          next: 'אישור ביצוע או תיקונים · גורם מאשר',
        }),
      },
      {
        id: 'approval',
        label: 'אישור ביצוע או תיקונים',
        info: helper_193('approval', {
          before: 'סיכום ביצוע אישי · בעל תפקיד',
          next: 'סיום ביצוע ומסירה · טראפיק',
        }),
      },
      {
        id: 'complete',
        label: 'סיום ביצוע ומסירה',
        info: helper_193('complete', {
          before: 'אישור ביצוע · גורם מאשר',
          next: 'מה הלאה? · תקציבאות',
        }),
      },
      {
        id: 'freeze',
        label: 'הקפאה והנחיות להמשך',
        info: helper_193('freeze', {
          before: 'בריף פעיל שאינו יכול להתקדם',
          next: 'ביטול ההקפאה · טראפיק',
        }),
      },
    ],
  },
  {
    id: 'next',
    label: 'המשך',
    items: [
      {
        id: 'next-0',
        label: 'מה הלאה?',
        info: helper_193('close', {
          purpose: 'החלטה מה קורה עם בריף שהביצוע שלו נמסר: תיקונים, סבב המשך, מחלקה אחרת או סגירה.',
          stage: 'אחרי שהטראפיק מסרה את הביצוע. נפתח מהאייקון בשורת הבריף ב"בריפים מבוצעים".',
          result: [
            'כל בחירה פותחת את הטופס שלה: תיקוני סבב, קופה מהירה, תיקוני לקוח, חשיבה מחדש, המשך עבודה, מחלקה אחרת או סגירה.',
          ],
          before: 'סיום ביצוע ומסירה · טראפיק',
          next: 'הטופס שנבחר',
        }),
      },
      {
        id: 'next-1',
        label: 'תיקוני סבב',
        info: helper_194('תיקוני סבב', 'בריף תיקונים פנימיים לפני שליחה ללקוח'),
      },
      {
        id: 'next-2',
        label: 'קופה מהירה',
        info: helper_194('קופה מהירה', 'תיקון קטן ומהיר בסטודיו', 'ביצוע מהיר בסטודיו'),
      },
      {
        id: 'next-3',
        label: 'תיקוני לקוח',
        info: helper_194('תיקוני לקוח', 'בריף תיקונים לפי משוב הלקוח'),
      },
      {
        id: 'next-4',
        label: 'בריף כיוונים חדשים',
        info: helper_194('חשיבה מחדש', 'בריף כיוונים חדשים אחרי משוב הלקוח'),
      },
      {
        id: 'next-5',
        label: 'בריף המשך',
        info: helper_194('המשך עבודה', 'בריף המשך באותה מחלקה'),
      },
      {
        id: 'next-6',
        label: 'בריף המשך למחלקה חדשה',
        info: helper_193('brief', {
          purpose:
            'בריף נוסף באותו מספר למחלקה אחרת, למשל סטודיו אחרי קריאייטיב. הלקוח, הנושא והמספר כבר ממולאים.',
          owner: 'תקציבאית.',
          stage: 'אחרי מסירת הביצוע. נפתח מ"מה הלאה?" ← "מחלקה אחרת".',
          before: 'מה הלאה? · תקציבאות',
          next: 'בדיקה ושיבוץ צוות במחלקה החדשה · טראפיק',
        }),
      },
    ],
  },
  {
    id: 'close',
    label: 'סגירה וארכיון',
    items: [
      {
        id: 'close',
        label: 'סגירה ופתיחה מחדש',
        info: helper_193('close', {
          before: 'מה הלאה? · תקציבאות',
          next: 'ארכיון · אפשר להחזיר להמשך עבודה',
        }),
      },
    ],
  },
  {
    id: 'general',
    label: 'כללי',
    items: [
      {
        id: 'availability',
        label: 'זמינות והיעדרויות',
        info: helper_193('availability', {
          next: 'שיבוץ לפי זמינות · טראפיק',
        }),
      },
      {
        id: 'transfer',
        label: 'העברה בין אחראים',
        info: helper_193('transfer', {
          next: 'האחראית החדשה ממשיכה מאותה נקודה',
        }),
      },
      {
        id: 'read',
        label: 'אישור קריאת עדכון',
        info: helper_193('read', {
          before: 'בדיקת עדכון בבריף פעיל · טראפיק',
          next: 'המשך עבודה לפי הגרסה החדשה',
        }),
      },
    ],
  },
];

export const helper_195 = (e) => [
  ['מטרה', [e.purpose]],
  ['מי מקבל', [e.who]],
  ['מתי נשלחת', [e.when]],
  ['מה אפשר לעשות', e.act],
  ['לפני ואחרי', e.before ? ['לפני: ' + e.before] : [], 'הבא: ' + e.next + '  ←'],
];

export const value_107 = 'לחיצה על ההודעה פותחת את הבריף. X מסיר אותה מהרשימה.';

export const trafficValue_3 = [
  {
    id: 'traffic',
    label: 'טראפיק',
    items: [
      {
        id: 'msg-new',
        label: 'בריף חדש ממתין לאישור',
        info: helper_195({
          purpose: 'לעדכן את הטראפיק שבריף חדש מחכה לבדיקה ולשיבוץ.',
          who: 'הטראפיק של הלקוח. מנהלת הטראפיק רואה אותה גם בדשבורד המשותף.',
          when: 'כשהתקציבאות שולחת בריף חדש, או בריף המשך, לאישור טראפיק.',
          act: [value_107, 'הבריף מופיע גם ב"מחכים לאישור" עד שמאשרים או מחזירים אותו.'],
          before: 'פתיחת בריף · תקציבאות',
          next: 'הבריף אושר ושובץ · לתקציבאות',
        }),
        card: {
          head: 'כלל · השקת Clal Pay',
          text: 'רעות ברק שלחה את הבריף לאישור טראפיק.',
        },
      },
      {
        id: 'msg-update',
        label: 'עדכון בבריף פעיל',
        info: helper_195({
          purpose: 'לעדכן שהתקציבאות שלחה שינויים לבריף שכבר בעבודה.',
          who: 'הטראפיק של הלקוח.',
          when: 'כשהתקציבאות שולחת עריכה של בריף פעיל.',
          act: [
            'לחיצה פותחת את בדיקת העדכון מול הגרסה המאושרת.',
            'סימון "עודכן" נשאר בשורת הבריף עד שהעדכון מאושר או מוחזר.',
          ],
          before: 'עריכת בריף פעיל · תקציבאות',
          next: 'אישור קריאת עדכון · לצוות',
        }),
        card: {
          head: 'לומינה · קטלוג תאורת גינה',
          text: 'רעות ברק שלחה עדכון לבריף. השינויים ממתינים לבדיקה.',
        },
      },
      {
        id: 'msg-done',
        label: 'סיכומי ביצוע הושלמו',
        info: helper_195({
          purpose: 'לעדכן שכל בעלי התפקיד שלחו סיכום והבריף מוכן לסיום ומסירה.',
          who: 'הטראפיק של הלקוח.',
          when: 'כשהסיכום האחרון בסבב נשלח.',
          act: [
            'לחיצה פותחת את טופס סיום הביצוע עם כל הסיכומים.',
            'כשחסר סיכום, ההודעה האדומה "סיכומי הביצוע עדיין חסרים" נשארת עד שהוא מגיע.',
          ],
          before: 'סיכום ביצוע אישי · בעל תפקיד',
          next: 'סיום ביצוע ומסירה · טראפיק',
        }),
        card: {
          head: 'נובה מרקט · קולקציית החורף',
          text: 'יניב אשואל ודנה אבידר סיימו את העבודה על הסבב.',
          tone: 'is-green',
        },
      },
    ],
  },
  {
    id: 'account',
    label: 'תקציבאית',
    items: [
      {
        id: 'msg-approved',
        label: 'הבריף אושר ושובץ',
        info: helper_195({
          purpose: 'לעדכן את התקציבאות שהבריף אושר והצוות שובץ.',
          who: 'באחריות התקציבאות.',
          when: 'כשהטראפיק מאשרת את השיבוץ הסופי.',
          act: [value_107, 'הבריף עובר ב"בריפים פעילים" לסטטוס "בעבודה".'],
          before: 'בדיקה ושיבוץ צוות · טראפיק',
          next: 'הצוות מתחיל לעבוד',
        }),
        card: {
          head: 'כלל · השקת Clal Pay',
          text: 'מאיה רוזן אישרה את הבריף ושיבצה את הצוותים.',
          tone: 'is-green',
        },
      },
      {
        id: 'msg-returned',
        label: 'הבריף הוחזר להשלמות',
        info: helper_195({
          purpose: 'לבקש מהתקציבאות להשלים מידע חסר בבריף.',
          who: 'באחריות התקציבאות.',
          when: 'כשהטראפיק מחזירה בריף להשלמות, לפני השיבוץ או בעדכון של בריף פעיל.',
          act: [
            'לחיצה פותחת את הבריף עם הדרישות של הטראפיק.',
            'אחרי ההשלמה, שליחה מחדש מחזירה אותו לטראפיק עם "חזר מהשלמות".',
          ],
          before: 'החזרה להשלמות · טראפיק',
          next: 'השלמה ושליחה מחדש · תקציבאות',
        }),
        card: {
          head: 'פרונטו קפה · תפריט כריכים לסניפי הרשת',
          text: 'מאיה רוזן החזירה את הבריף להשלמות: יש להשלים מחיר סופי, תוקף מבצע וצילום מוצר מאושר.',
          tone: 'is-red',
        },
      },
      {
        id: 'msg-delivered',
        label: 'הביצוע נמסר',
        info: helper_195({
          purpose: 'לעדכן את התקציבאות שהסבב הסתיים והחומרים מוכנים ללקוח.',
          who: 'באחריות התקציבאות.',
          when: 'כשהטראפיק מאשרת את סיום הביצוע.',
          act: [value_107, 'הבריף עובר ל"בריפים מבוצעים", ומשם "מה הלאה?" או העברה במייל.'],
          before: 'סיום ביצוע ומסירה · טראפיק',
          next: 'מה הלאה? · תקציבאות',
        }),
        card: {
          head: 'דנונה · השקת סדרת קינוחים',
          text: 'הביצוע של הסבב הסתיים והסיכום נשלח לרעות ברק.',
          tone: 'is-green',
        },
      },
    ],
  },
  {
    id: 'member',
    label: 'בעלי תפקיד',
    items: [
      {
        id: 'msg-assigned',
        label: 'שובצת לבריף',
        info: helper_195({
          purpose: 'לעדכן את בעל התפקיד שקיבל בריף חדש לעבודה.',
          who: 'מי ששובץ לביצוע, וגם מי ששובץ לידיעה.',
          when: 'כשהטראפיק מאשרת את השיבוץ.',
          act: [value_107, 'אישור הקבלה נרשם בבריף ומופיע אצל הטראפיק.'],
          before: 'בדיקה ושיבוץ צוות · טראפיק',
          next: 'סיכום ביצוע אישי · בסיום המשימה',
        }),
        card: {
          head: 'לומינה · השקת מנורת שולחן חדשה',
          text: 'קיבלת בריף חדש מרעות ברק.',
        },
      },
      {
        id: 'msg-changes',
        label: 'התבקשו תיקונים',
        info: helper_195({
          purpose: 'לעדכן את בעל התפקיד שהגורם המאשר ביקש תיקונים בעבודה.',
          who: 'בעל התפקיד שהעבודה שלו חזרה.',
          when: 'כשהגורם המאשר שולח הערות לתיקון.',
          act: ['לחיצה פותחת את הבריף עם ההערות.', 'אחרי התיקון, סיכום חדש שולח את העבודה שוב לאישור.'],
          before: 'אישור ביצוע או תיקונים · גורם מאשר',
          next: 'סיכום ביצוע אישי · שוב לאישור',
        }),
        card: {
          head: 'נובה מרקט · קולקציית החורף',
          text: 'אורי לביא ביקש תיקונים: להגדיל את הלוגו ולהחליף את הצילום הראשי.',
          tone: 'is-red',
        },
      },
    ],
  },
  {
    id: 'approver',
    label: 'מאשר',
    items: [
      {
        id: 'msg-review',
        label: 'עבודה ממתינה לאישור',
        info: helper_195({
          purpose: 'לבקש מהגורם המאשר לבדוק עבודה שהסתיימה.',
          who: 'הגורם המאשר של התפקיד, לפי הבריף.',
          when: 'כשבעל תפקיד שולח סיכום ביצוע שדורש אישור.',
          act: [
            'לחיצה פותחת את חלון האישור: אישור הביצוע או שליחת הערות לתיקון.',
            'עד ההחלטה ההודעה נשארת ברשימה.',
          ],
          before: 'סיכום ביצוע אישי · בעל תפקיד',
          next: 'סיום ביצוע ומסירה · טראפיק',
        }),
        card: {
          head: 'לומינה · קטלוג תאורת גינה',
          text: 'איתי רוזן סיים את הביצוע. נדרש אישורך לפני ההעברה לטראפיק.',
        },
      },
    ],
  },
  {
    id: 'all',
    label: 'כולם',
    items: [
      {
        id: 'msg-all-0',
        label: 'הבריף הוקפא · הופשר',
        info: helper_195({
          purpose: 'לעדכן את כל המשתתפים שהעבודה נעצרה, או שחזרה.',
          who: 'כל המשתתפים בבריף.',
          when: 'כשהטראפיק מקפיאה בריף פעיל, וכשהיא מבטלת את ההקפאה.',
          act: ['לחיצה פותחת את הבריף עם הסיבה וההנחיות להמשך.', 'בזמן ההקפאה אי אפשר לשלוח סיכום ביצוע.'],
          before: 'הקפאה והנחיות להמשך · טראפיק',
          next: 'ביטול ההקפאה · העבודה ממשיכה',
        }),
        card: {
          head: 'דנונה · קמפיין יוגורט חלבון חדש',
          text: 'מאיה רוזן הקפיאה את הבריף: הלקוח עוצר לבדיקת תקציב.',
          tone: 'is-red',
        },
      },
      {
        id: 'msg-all-1',
        label: 'מועד הגשה מתקרב · באיחור',
        info: helper_195({
          purpose: 'להזכיר שמועד ההגשה קרוב, או שכבר עבר.',
          who: 'מי שעובד על הבריף, הטראפיק והתקציבאות.',
          when: 'ביום ההגשה, ושוב כשהמועד עבר והביצוע לא נמסר.',
          act: [value_107, 'הבריף מסומן באדום ברשימות עד המסירה.'],
          next: 'סיכום ביצוע אישי · בעל תפקיד',
        }),
        card: {
          head: 'בזק · שילוט לסניפים',
          text: 'מועד ההגשה היום ב-16:00. שני תפקידים עוד לא סיימו.',
          tone: 'is-red',
        },
      },
      {
        id: 'msg-all-2',
        label: 'הודעה חדשה בצ׳אט',
        info: helper_195({
          purpose: "לעדכן על הודעה חדשה בצ'אט הבריף או בצ'אט פרטי.",
          who: "המשתתפים בצ'אט. מי שהשתיק את השיחה לא מקבל.",
          when: 'בכל הודעה חדשה שעוד לא נקראה.',
          act: ["לחיצה פותחת את הצ'אט על ההודעה.", 'ההודעה יורדת מהרשימה אחרי הקריאה.'],
          next: "מענה בצ'אט",
        }),
        card: {
          head: 'נובה מרקט · קולקציית החורף',
          text: 'דנה אבידר: העליתי לפיגמה את הכיוון הראשון.',
        },
      },
      {
        id: 'msg-all-3',
        label: 'הבריף הועבר לאחראית אחרת',
        info: helper_195({
          purpose: 'לעדכן שהאחריות על הבריף עברה לתקציבאות או לטראפיק אחרים.',
          who: 'כל המשתתפים בבריף, ובעיקר האחראית החדשה.',
          when: 'אחרי "העברה בין אחראים".',
          act: [value_107, 'הבקשות הפתוחות עוברות לאחראית החדשה.'],
          before: 'העברה בין אחראים · מנהלת',
          next: 'האחראית החדשה ממשיכה',
        }),
        card: {
          head: 'פלאפון · השקת אייפונים',
          text: 'הבריף הועבר מרעות ברק לנועה לוי.',
        },
      },
      {
        id: 'msg-all-4',
        label: 'הבריף נסגר · הוחזר לעבודה',
        info: helper_195({
          purpose: 'לעדכן שהטיפול בבריף הסתיים, או שהוא נפתח מחדש מהארכיון.',
          who: 'כל המשתתפים בבריף.',
          when: 'כשהתקציבאות סוגרת בריף, או מחזירה בריף מהארכיון להמשך עבודה.',
          act: [value_107, 'בריף סגור נמצא בארכיון עם הסיכומים וההיסטוריה.'],
          before: 'סגירה ופתיחה מחדש · תקציבאות',
          next: 'ארכיון',
        }),
        card: {
          head: 'דנונה · שילוט למקררי מוצרי חלב',
          text: 'נועה לוי סגרה את הבריף. הוא עבר לארכיון.',
        },
      },
    ],
  },
];

export function Adm2FrameView({ item }) {
  let t = useRef(null),
    n = useRef(null),
    [r, i] = useState(null),
    [a, o] = useState(false);
  return (
    useEffect(() => {
      (i(null), o(false));
      let e = 0,
        r = 0,
        a = 1100,
        s = () => {
          let e = n.current?.contentDocument;
          return e
            ? e.querySelector('[role="dialog"],[role="alertdialog"]') || e.querySelector('.nbw-backdrop > *')
            : null;
        },
        c = () => {
          let n = s(),
            l = t.current;
          if (!n || !l) {
            ++e < 40 ? (r = window.setTimeout(c, 250)) : o(true);
            return;
          }
          let u = n.getBoundingClientRect(),
            d = l.clientWidth,
            f = l.clientHeight,
            p = Math.min(1, (d - 48) / u.width, (f - 48) / Math.min(u.height, a));
          i({
            k: p,
            x: (d - u.width * p) / 2 - u.left * p,
            y: Math.max(24, (f - Math.min(u.height, a) * p) / 2) - u.top * p,
          });
        },
        l = n.current,
        u = () => {
          r = window.setTimeout(c, 600);
        };
      return (
        l?.addEventListener('load', u),
        () => {
          (l?.removeEventListener('load', u), window.clearTimeout(r));
        }
      );
    }, [item]),
    (
      <div className="adm2-frame" ref={t}>
        <iframe
          key={item}
          ref={n}
          title="תצוגה מקדימה של הטופס"
          src={helper(item)}
          tabIndex={-1}
          aria-hidden="true"
          style={{
            width: 1440,
            height: 1100,
            transform: r ? `translate(${r.x}px,${r.y}px) scale(${r.k})` : void 0,
            opacity: +!!r,
          }}
        />
        <div
          className="adm2-frame-cover"
          onWheel={(e) => {
            let i = n.current?.contentDocument,
              a = t.current;
            if (!i || !a || !r) return;
            let o = a.getBoundingClientRect(),
              s = i.elementFromPoint((e.clientX - o.left - r.x) / r.k, (e.clientY - o.top - r.y) / r.k);
            for (
              ;
              s &&
              !(s.scrollHeight > s.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(s).overflowY));
            )
              s = s.parentElement;
            s?.scrollBy({
              top: e.deltaY,
            });
          }}
          aria-hidden="true"
        />
        {!r && (
          <p className="adm2-empty adm2-frame-note">{a ? 'התצוגה המקדימה לא נטענה.' : 'טוען את הטופס…'}</p>
        )}
      </div>
    )
  );
}

export function PvMsgView({ card, who }) {
  let n = [
    ['‏04.11 · 14:05', card.head, card.text, card.tone || '', true],
    ['‏30.9 · 16:40', 'לומינה · השקת קולקציית הסתיו בדיגיטל', 'איתי רוזן סיים עבודה.', 'is-green', false],
    [
      '‏30.9 · 16:40',
      'לומינה · השקת קולקציית הסתיו בדיגיטל',
      'מאיה, סיכומי הביצוע של איתי רוזן ואלון כרמי ועומר דגן עדיין חסרים.',
      'is-red',
      false,
    ],
    ['‏30.9 · 16:40', 'לומינה · השקת קולקציית הסתיו בדיגיטל', 'רעות ברק אישרה את קבלת הבריף.', '', false],
  ];
  return (
    <div className="pv-msg">
      <p className="pv-msg-note">
        {'כך ההודעה מופיעה בפאנל "עדכונים ותזכורות" של '}
        {who}
      </p>
      <div className="pv-updates">
        <header>
          <div className="pv-updates-title">
            <span className="pv-info">
              <i>i</i>
              <b>99+</b>
            </span>
            <div>
              <h3>עדכונים ותזכורות</h3>
              <p>כמה דברים שכדאי לשים לב אליהם</p>
            </div>
          </div>
          <span className="pv-trash" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              stroke="#666"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.7 5.4h16.2M7.2 5.4V3.6c0-.5.2-.9.5-1.3.3-.3.8-.5 1.3-.5h3.6c.5 0 .9.2 1.3.5.3.3.5.8.5 1.3v1.8M17.1 5.4v12.6c0 .5-.2.9-.5 1.3-.3.3-.8.5-1.3.5H6.7c-.5 0-.9-.2-1.3-.5-.3-.3-.5-.8-.5-1.3V5.4M9 9.9v5.4M12.6 9.9v5.4" />
            </svg>
          </span>
        </header>
        <div className="pv-cards">
          {n.map(([e, t, n, r, i], a) => (
            <div key={a} className={'pv-card ' + r + (i ? '' : ' is-dim')}>
              <span className="pv-x">×</span>
              <small>{e}</small>
              <strong>{t}</strong>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Adm2View_4() {
  let [e, t] = useState('forms'),
    [n, r] = useState('open'),
    [i, a] = useState('open-creative'),
    o = e === 'forms' ? openValue : trafficValue_3,
    s = o.find((e) => e.id === n) || o[0],
    c = s.items.find((e) => e.id === i) || s.items[0],
    l = (e) => {
      t(e);
      let n = e === 'forms' ? openValue : trafficValue_3;
      (r(n[0].id), a(n[0].items[0].id));
    };
  return (
    <div className="adm2 adm2-forms" dir="rtl" lang="he">
      <Panel_2 title={(e === 'forms' ? 'טפסים · ' : 'הודעות · ') + c.label}>
        <div className="adm2-scope adm2-forms-mode" role="group" aria-label="טפסים או הודעות">
          {[
            ['forms', 'טפסים'],
            ['messages', 'הודעות'],
          ].map(([t, n]) => (
            <button key={t} type="button" aria-pressed={e === t} onClick={() => l(t)}>
              {n}
            </button>
          ))}
        </div>
        <V2FilterView
          className="adm2-group"
          label={e === 'forms' ? 'שלב' : 'נמען'}
          value={s.label}
          items={o.map((e) => ({
            value: e.id,
            label: e.label,
            selected: e.id === s.id,
            onSelect: () => {
              (r(e.id), a(e.items[0].id));
            },
          }))}
        />
        <div className="adm2-item-pill">
          <V2HoverMenu
            label={e === 'forms' ? 'טופס' : 'הודעה'}
            className="v2-filter-trigger"
            items={s.items.map((e) => ({
              value: e.id,
              label: e.label,
              selected: e.id === c.id,
              onSelect: () => a(e.id),
            }))}
          >
            <span>
              <b>{c.label}</b>
            </span>
          </V2HoverMenu>
        </div>
      </Panel_2>
      <div className="adm2-catalog">
        <aside className="adm2-info">
          {c.info.map(([e, t, n]) => (
            <div key={e} className="adm2-info-item">
              <small>{e}</small>
              {t.map((e) => (
                <p key={e}>{e}</p>
              ))}
              {n && <p className="is-next">{n}</p>}
            </div>
          ))}
        </aside>
        <div className="adm2-preview-scroll">
          <div className={'adm2-preview' + (e === 'forms' ? ' is-frame' : '')}>
            {e === 'forms' ? (
              <Adm2FrameView item={c.id} />
            ) : c.card ? (
              <PvMsgView
                card={c.card}
                who={
                  {
                    traffic: 'הטראפיק',
                    account: 'התקציבאית',
                    member: 'בעל התפקיד',
                    approver: 'הגורם המאשר',
                    all: 'כל משתתף',
                  }[s.id] || s.label
                }
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CtcCopyView({ phone, className = '' }) {
  let [n, r] = useState(false);
  return (
    <button
      type="button"
      className={'ctc-copy ' + className}
      dir="ltr"
      data-icontip={n ? 'הועתק' : 'העתקת המספר'}
      aria-label={'העתקת המספר ' + phone}
      onClick={() => {
        try {
          navigator.clipboard?.writeText(phone);
        } catch {}
        (r(true), window.setTimeout(() => r(false), 1400));
      }}
    >
      {n ? <span dir="rtl">הועתק</span> : phone}
    </button>
  );
}

export const Glyph_57 = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export function helper_196(e) {
  useEffect(() => {
    let t = (t) => {
      t.key === 'Escape' && e();
    };
    return (document.addEventListener('keydown', t), () => document.removeEventListener('keydown', t));
  }, [e]);
}

export function accountFn_4(e, t) {
  let n = helper_186(t),
    r = e.users.filter((e) => e.active);
  if (n.id === 'account') {
    let n = e.teams.find((e) => e.id === t.teamId);
    return n && n.managerId !== t.id ? e.users.find((e) => e.id === n.managerId) : void 0;
  }
  if (n.id === 'creative')
    return t.role === 'creativeDirector' ? void 0 : r.find((e) => e.role === 'creativeDirector');
  if (n.manager && !n.manager(t)) return r.find((e) => n.match(e) && n.manager(e));
}

export const accountFn_5 = (e) => {
  let t = helper_186(e);
  return t.id === 'account' ? 'תקציבאות' : trafficValue_2.find((e) => e.id === t.id)?.label || '';
};

export function CtcLayerView({ data, userId, inBrief, onClose, onChat }) {
  helper_196(onClose);
  let a = data.organization,
    o = a.users.find((e) => e.id === userId);
  if (!o) return null;
  let s = adminFn_6(o),
    c = accountFn_4(a, o),
    l = [creativeDirectorFn(o), accountFn_5(o)]
      .filter((e, t, n) => e && n.indexOf(e) === t && !(t === 1 && n[0].includes(e)))
      .join(' · ');
  return createPortal(
    <div
      className="ctc-layer"
      dir="rtl"
      lang="he"
      onPointerDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div
        className="ctc-card ctc-person"
        role="dialog"
        aria-modal="true"
        aria-label={'כרטיס איש קשר · ' + o.name}
      >
        <button type="button" className="ctc-x" aria-label="סגירה" onClick={onClose}>
          <Glyph_57 />
        </button>
        <header className="ctc-head">
          <UserAvatar id={o.id} name={o.name} className="ctc-avatar" />
          <div className="ctc-titles">
            <h2>{o.name}</h2>
            {l && <p>{l}</p>}
          </div>
        </header>
        <dl className="ctc-details">
          {c && (
            <div>
              <dt>{(c.address ? c.address === 'f' : addressesAsFemale(c.name, c.id)) ? 'מנהלת' : 'מנהל'}</dt>
              <dd>{c.name}</dd>
            </div>
          )}
          {s.phone && (
            <div>
              <dt>טלפון סלולרי</dt>
              <dd dir="ltr">
                <CtcCopyView phone={s.phone} />
              </dd>
            </div>
          )}
          <div>
            <dt>מייל</dt>
            <dd dir="ltr">{s.email}</dd>
          </div>
        </dl>
        <footer className="ctc-actions">
          <button
            type="button"
            className="ctc-btn is-primary"
            onClick={() => {
              (onClose(), onChat());
            }}
          >
            {inBrief ? 'הודעה פרטית בצ׳אט הבריף' : 'הודעה פרטית בצ׳אט'}
          </button>
          <a className="ctc-btn" href={'mailto:' + s.email} onClick={() => onClose()}>
            שליחת מייל
          </a>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export const value_108 = {
  כלל: 'clal.co.il',
  בזק: 'bezeq.co.il',
  דנונה: 'danone.co.il',
  פלאפון: 'pelephone.co.il',
  דיסקונט: 'discountbank.co.il',
  לומינה: 'lumina.co.il',
  מילקי: 'milky.co.il',
  'נובה מרקט': 'novamarket.co.il',
  ORA: 'ora.co.il',
  PayBox: 'paybox.co.il',
  yes: 'yes.co.il',
  "תפוצ'יפס": 'tapuchips.co.il',
  'פרונטו קפה': 'pronto.co.il',
  'לוגיטק פתרונות': 'logitek.co.il',
  'אדלר חומסקי': 'adler.co.il',
};

export const value_109 = [
  ['דנה לוי', 'dana.levi', 'מנהלת שיווק'],
  ['אבי שטרן', 'avi.stern', 'מנהל מותג'],
  ['רונית אלון', 'ronit.alon', 'מנהלת שיווק'],
  ['גלעד פרץ', 'gilad.peretz', 'מנהל מותג'],
  ['שירן כץ', 'shiran.katz', 'מנהלת מותג'],
  ['עוז מלכה', 'oz.malka', 'מנהל דיגיטל'],
  ['מיטל חן', 'meital.chen', 'מנהלת קמפיינים'],
  ['יואב גל', 'yoav.gal', 'סמנכ״ל שיווק'],
];

export function helper_197(e) {
  let t = [...e].reduce((e, t) => e + t.charCodeAt(0), 0) % value_109.length,
    n = value_108[e] || 'client.co.il';
  return [value_109[t], value_109[(t + 3) % value_109.length]].map(([e, r, i], a) => ({
    name: e,
    role: i,
    phone: `052-${8841207 + t * 131 + a * 26}`,
    email: `${r}@${n}`,
  }));
}

export function CtcRowView({ data, client, onClose }) {
  helper_196(onClose);
  let r = data.organization,
    i = r.clients.find((e) => e.name === client),
    a = i && r.teams.find((e) => e.id === i.teamId),
    o = [],
    s = (e) => {
      e && e.active && !o.includes(e) && o.push(e);
    };
  (i && !i.shared && s(r.users.find((e) => e.id === a?.managerId)),
    (i?.accountIds || []).forEach((e) => s(r.users.find((t) => t.id === e && !i?.shared))),
    i?.shared && r.users.filter((e) => e.role === 'accountManager').forEach(s),
    s(r.users.find((e) => e.id === i?.trafficId)));
  let c = CLIENT_LOGOS[client],
    l = (e, t, n, r, i) => (
      <div key={e} className="ctc-row">
        <span className="ctc-c-name">{t}</span>
        <span className="ctc-c-role">{n}</span>
        <span className="ctc-c-phone" dir="ltr">
          <CtcCopyView phone={r} />
        </span>
        <a className="ctc-c-mail" dir="ltr" href={'mailto:' + i}>
          {i}
        </a>
      </div>
    ),
    u = (
      <div className="ctc-row is-head">
        <span className="ctc-c-name">שם</span>
        <span className="ctc-c-role">תפקיד</span>
        <span className="ctc-c-phone">סלולרי</span>
        <span className="ctc-c-mail">מייל</span>
      </div>
    );
  return createPortal(
    <div
      className="ctc-layer"
      dir="rtl"
      lang="he"
      onPointerDown={(e) => {
        e.target === e.currentTarget && onClose();
      }}
    >
      <div
        className="ctc-card ctc-client"
        role="dialog"
        aria-modal="true"
        aria-label={client + ' · אנשי קשר'}
      >
        <button type="button" className="ctc-x" aria-label="סגירה" onClick={onClose}>
          <Glyph_57 />
        </button>
        <header className="ctc-head">
          <span className="ctc-logo">
            {c ? <img src={'./client-logos/' + c} alt="" /> : client.slice(0, 1)}
          </span>
          <div className="ctc-titles">
            <h2>
              {client}
              {' · אנשי קשר'}
            </h2>
            <p>לחיצה על כתובת מייל פותחת הודעה חדשה</p>
          </div>
        </header>
        <div className="ctc-body">
          <section>
            <h3>מהצד שלנו</h3>
            {u}
            {o.map((e) => {
              let t = adminFn_6(e);
              return l(e.id, e.name, creativeDirectorFn(e), t.phone, t.email);
            })}
          </section>
          <section>
            <h3>מהצד של הלקוח</h3>
            {u}
            {helper_197(client).map((e, t) => l('c' + t, e.name, e.role, e.phone, e.email))}
          </section>
        </div>
        <footer className="ctc-actions">
          <button
            type="button"
            className="ctc-btn is-primary"
            onClick={() => window.open('https://www.figma.com/', '_blank', 'noopener')}
          >
            ספר המותג
          </button>
          <button
            type="button"
            className="ctc-btn"
            onClick={() => window.open('https://www.figma.com/files/', '_blank', 'noopener')}
          >
            תיקיית הלקוח בפיגמה
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export const helper_198 = (e) =>
  Object.entries(CLIENT_LOGOS).find(([, t]) => e.endsWith('./client-logos/' + t))?.[0];

export const ClientMark = ({ name: name }) => (
  <span className="of-logo" aria-hidden="true">
    {CLIENT_LOGOS[name] ? (
      <img src={'./client-logos/' + CLIENT_LOGOS[name]} alt="" />
    ) : (
      <span>{name.slice(0, 1)}</span>
    )}
  </span>
);

export const ADMIN_ANIM = {
  org: 'workflow',
  users: 'users',
  building: 'building',
  form: 'briefs',
  shield: 'shield',
  stats: 'stats',
  archive: 'archive',
  'history-admin': 'history',
};

export const STORE_3 = 'briefly-figma-design-copy';

export const sections = [
  {
    id: 'overview',
    label: 'צוותים',
    icon: 'org',
  },
  {
    id: 'users',
    label: 'אנשים',
    icon: 'users',
  },
  {
    id: 'clients',
    label: 'לקוחות וניתוב',
    icon: 'building',
  },
  {
    id: 'forms',
    label: 'טפסים והודעות',
    icon: 'form',
  },
  {
    id: 'permissions',
    label: 'הרשאות',
    icon: 'shield',
  },
  {
    id: 'statistics',
    label: 'מספרים',
    icon: 'stats',
  },
  {
    id: 'archive',
    label: 'ארכיון',
    icon: 'archive',
  },
  {
    id: 'audit',
    label: 'יומן פעילות',
    icon: 'history-admin',
  },
];

export const uid = (kind) =>
  kind +
  '-' +
  (typeof crypto.randomUUID == 'function'
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, '0')).join(
        '',
      ));

export function PersonMark({ id: e, name, manager = false }) {
  return <UserAvatar id={e} name={name} className={'admin-avatar ' + (manager ? 'manager' : '')} />;
}

export function AdminClientLogoView({ name }) {
  let t = CLIENT_LOGOS[name];
  return (
    <span className="admin-client-logo" aria-hidden="true">
      {t ? <img src={'./client-logos/' + t} alt="" /> : <span>{name.slice(0, 2)}</span>}
    </span>
  );
}

export function Modal({ title: e, children: children, onClose: onClose, size, avatar }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={'admin-modal' + (size ? ' adm-pop adm-pop-' + size : '') + (avatar ? ' has-avatar' : '')}
        dir="rtl"
      >
        {avatar && (
          <span className="adm-pop-avatar" aria-hidden="true">
            {avatar}
          </span>
        )}
        <DialogTitle>{e.split(' · ')[0]}</DialogTitle>
        {e.includes(' · ') ? (
          <p className="admin-modal-subtitle">{e.split(' · ').slice(1).join(' · ')}</p>
        ) : null}
        <DialogDescription className="sr-only">עריכת הגדרות הארגון בדמו Briefly</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function Actions({
  error: error,
  onClose,
  label: n = 'שמירת שינויים',
  option,
  cancel = false,
  disabled = false,
}) {
  return (
    <>
      {error && (
        <p role="alert" className="admin-error">
          {error}
        </p>
      )}
      <div className={'admin-modal-actions' + (cancel ? ' adm-pop-foot' : '')}>
        {cancel && <span className="adm-pop-option">{option}</span>}
        {cancel && (
          <button type="button" className="btn adm-pop-cancel" onClick={onClose}>
            ביטול
          </button>
        )}
        <button type="submit" className="btn green" disabled={disabled}>
          {n}
        </button>
        {!cancel && option}
      </div>
    </>
  );
}

export function Admin() {
  let [profileOpen, setProfileOpen] = useState(false),
    [previewAppearance, setPreviewAppearance] = useState(null),
    [resetOpen, setResetOpen] = useState(false),
    [editingDepartment, setEditingDepartment] = useState(null),
    [c, l] = useState(null),
    [desktop, setDesktop] = useState(null);
  useEffect(() => {
    let media = window.matchMedia('(min-width: 1024px)'),
      sync = () => setDesktop(media.matches);
    return (sync(), media.addEventListener('change', sync), () => media.removeEventListener('change', sync));
  }, []);
  let [data, setData] = useState(null),
    [tab, setTab] = useState('users'),
    [search, setSearch] = useState(''),
    [roleFilter, setRoleFilter] = useState('all'),
    [teamFilter, setTeamFilter] = useState('all'),
    [stateFilter, setStateFilter] = useState('active'),
    [edit, setEdit] = useState('active'),
    [A, j] = useState(null),
    [notice, setNotice] = useState(''),
    [storageError, setStorageError] = useState(false);
  if (
    (useEffect(() => {
      if (!data) return;
      let e = window,
        t = () => {
          try {
            demoAnalytics(data, new Date(dayKey(Date.now()) + 'T12:00:00'));
          } catch {}
        },
        n = window.setTimeout(
          () =>
            e.requestIdleCallback
              ? e.requestIdleCallback(t, {
                  timeout: 5e3,
                })
              : t(),
          1500,
        );
      return () => window.clearTimeout(n);
    }, [data]),
    useEffect(() => {
      let requested = new URLSearchParams(window.location.search).get('tab');
      requested === 'teams'
        ? setTab('overview')
        : requested && sections.some((t) => t.id === requested) && setTab(requested);
      try {
        let raw = readStored(STORE_3),
          t = raw ? JSON.parse(raw) : null;
        setData(
          archiveLinkFn(
            t?.version === 1 && t.storySeed && Array.isArray(t.briefs) ? helper_23(t) : storyFn(),
          ),
        );
      } catch {
        (setStorageError(true), setData(archiveLinkFn(storyFn())));
      }
    }, []),
    useEffect(() => {
      if (data)
        try {
          let text = JSON.stringify(data);
          localStorage.getItem(STORE_3) !== text && localStorage.setItem(STORE_3, text);
        } catch {
          setStorageError(true);
        }
    }, [data]),
    useEffect(() => {
      let listen = (e) => {
        if (e.key === STORE_3 && e.newValue)
          try {
            setData(helper_23(JSON.parse(e.newValue)));
          } catch {}
      };
      return (
        window.addEventListener('storage', listen),
        () => window.removeEventListener('storage', listen)
      );
    }, []),
    useEffect(() => {
      if (!notice) return;
      let e = setTimeout(() => setNotice(''), 4500);
      return () => clearTimeout(e);
    }, [notice]),
    desktop === false)
  )
    return (
      <main className="admin-desktop-notice" dir="rtl">
        <div>
          {__jsx(Monitor, {
            size: 42,
            strokeWidth: 1.5,
          })}
          <span className="admin-eyebrow">Briefly · ניהול המערכת</span>
          <h1>את האדמין פותחים במחשב</h1>
          <p>דשבורד הניהול, הסטטיסטיקות והניתוח הפרטני זמינים כרגע בתצוגת דסקטופ.</p>
          <a href="/" className="btn dark">
            {'חזרה ל-Briefly '}
            <ArrowLeft size={16} />
          </a>
        </div>
      </main>
    );
  if (!data)
    return (
      <main className="admin-loading" dir="rtl">
        טוען את ניהול המערכת…
      </main>
    );
  let org = data.organization;
  (org.users.filter((e) => e.active), organizationIssues(org));
  let savedAdminAppearance = org.users.find((e) => e.id === 'admin')?.appearance,
    adminAppearance = previewAppearance || savedAdminAppearance || value_15,
    changeTab = (e) => {
      (setTab(e), setSearch(''), setRoleFilter('all'), setTeamFilter('all'));
    },
    save = (e) => {
      let next = reconcileWorkflowNotifications(data, e(data), 'admin');
      (installOrganization(next.organization), setData(next), j(null), setNotice('השינויים נשמרו'));
    },
    addUser = (teamId = '') =>
      j({
        kind: 'client',
        value: {
          id: uid('client'),
          name: '',
          teamId: teamId,
          accountIds: [],
          trafficId: '',
          active: true,
        },
      }),
    userName = (e) => org.users.find((t) => t.id === e)?.name || 'טרם הוגדרה';
  return (
    org.users.filter(
      (e) =>
        (stateFilter === 'all' || e.active === (stateFilter === 'active')) &&
        (roleFilter === 'all' || e.role === roleFilter) &&
        (teamFilter === 'all' || e.teamId === teamFilter) &&
        (e.name + ' ' + e.email).includes(search),
    ),
    org.clients.filter(
      (e) =>
        (stateFilter === 'all' || e.active === (stateFilter === 'active')) &&
        (teamFilter === 'all' || e.teamId === teamFilter || !!e.shared) &&
        (e.name + ' ' + e.accountIds.map(userName).join(' ') + ' ' + userName(e.trafficId)).includes(search),
    ),
    (
      <StatsBriefLayerView_2
        data={data}
        onLinks={(e, manager) => {
          (setData(
            reconcileWorkflowNotifications(
              data,
              shareFn(
                data,
                e,
                org.users.find((e) => e.id === 'admin')?.name || 'מנהל המערכת',
                'admin',
                manager,
              ),
              'admin',
            ),
          ),
            setNotice(manager.figmaLink === void 0 ? 'הנתיב לתיקייה נשמר' : 'הקישור לפיגמה עודכן'));
        }}
        onToast={setNotice}
      >
        <TabsPrimitive.Root
          value={tab}
          onValueChange={changeTab}
          orientation="vertical"
          className={
            'admin-app ' + (savedAdminAppearance || previewAppearance ? 'dashboard-personalized ' : '')
          }
          style={{
            backgroundColor: adminAppearance.type === 'color' ? adminAppearance.value : value_15.value,
            backgroundImage:
              adminAppearance.type === 'image'
                ? 'url("' + appearanceImage(adminAppearance.value) + '")'
                : void 0,
          }}
          dir="rtl"
        >
          <aside className="admin-sidebar">
            <TooltipProvider delayDuration={200} disableHoverableContent>
              <nav aria-label="ניווט אדמין">
                <TabsList className="admin-side-tabs" aria-label="עמודי ניהול">
                  {sections
                    .filter((e) => !e.disabled)
                    .map(({ id: e, label: t, icon: icon }) => (
                      <Tooltip key={e}>
                        <TooltipTrigger asChild onFocus={(event) => event.preventDefault()}>
                          <TabsTrigger value={e} className={tab === e ? 'selected' : ''} aria-label={t}>
                            <AnimatedIcon
                              name={ADMIN_ANIM[icon] || 'briefs'}
                              className={'admin-nav-icon pastel-icon-' + icon}
                            />
                          </TabsTrigger>
                        </TooltipTrigger>
                        <TooltipContent side="left" sideOffset={10} dir="rtl">
                          {t}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                </TabsList>
                <Tooltip>
                  <TooltipTrigger asChild onFocus={(event) => event.preventDefault()}>
                    <button
                      className="admin-personal-settings"
                      aria-label="הגדרות אישיות"
                      onClick={() => setProfileOpen(true)}
                    >
                      <AnimatedIcon name="settings" className="admin-nav-icon pastel-icon-settings" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="left">הגדרות אישיות</TooltipContent>
                </Tooltip>
              </nav>
              <Tooltip>
                <TooltipTrigger asChild onFocus={(event) => event.preventDefault()}>
                  <button
                    type="button"
                    className="admin-brand-mark"
                    aria-label="איפוס ההדגמה"
                    onClick={() => setResetOpen(true)}
                  >
                    <img src="./design-icons/imgGroup.svg" alt="Briefly" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="left" sideOffset={10} dir="rtl">
                  איפוס ההדגמה
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </aside>
          <main className={'admin-main ' + (tab === 'statistics' ? 'admin-statistics-view' : '')}>
            <header className="admin-header">
              <div>
                {tab === 'statistics' ? (
                  <nav id="admin-statistics-topnav" aria-label="נושאי הסטטיסטיקה" />
                ) : (
                  <h1 className="sr-only">{sections.find((section) => section.id === tab)?.label}</h1>
                )}
              </div>
              <PswItemView
                organization={org}
                current="admin"
                onSelect={(e) => {
                  window.location.href = userHref(e);
                }}
              >
                <button className="admin-identity admin-profile-switch" aria-label="החלפת משתמש">
                  <div>
                    <strong>
                      {'בוקר טוב, '}
                      {(org.users.find((e) => e.id === 'admin')?.name || 'מנהל המערכת').split(' ')[0]}
                    </strong>
                    <small>
                      {org.users.find((e) => e.id === 'admin')?.name || 'מנהל המערכת'}
                      {' · אדמין'}
                    </small>
                  </div>
                  <PersonMark
                    id="admin"
                    name={org.users.find((e) => e.id === 'admin')?.name || 'מנהל המערכת'}
                  />
                  {__jsx(ChevronDown, {
                    size: 15,
                  })}
                </button>
              </PswItemView>
            </header>
            {storageError && (
              <p className="admin-error">השמירה בדפדפן אינה זמינה. השינויים יישארו עד לסגירת העמוד.</p>
            )}
            <TabsContent value="overview">
              {tab === 'overview' && (
                <BrieflyProviderView
                  org={org}
                  appearance={adminAppearance}
                  current="overview"
                  nav={sections}
                  anim={ADMIN_ANIM}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                >
                  <Adm2View_5
                    data={data}
                    onEdit={(e) => setEditingDepartment(e)}
                    onAdd={() =>
                      setEditingDepartment({
                        id: uid('team'),
                        name: '',
                        kind: 'account',
                        managerId: '',
                      })
                    }
                  />
                </BrieflyProviderView>
              )}
            </TabsContent>
            <TabsContent value="users" className="admin-users-content">
              {tab === 'users' && (
                <BrieflyProviderView
                  org={org}
                  appearance={adminAppearance}
                  current="users"
                  nav={sections}
                  anim={ADMIN_ANIM}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                >
                  <Adm2View
                    data={data}
                    onEdit={(e) =>
                      j({
                        kind: 'user',
                        value: e,
                      })
                    }
                    onAdd={(e, t, n) =>
                      j({
                        kind: 'user',
                        value: {
                          id: uid('user'),
                          name: '',
                          email: '',
                          role: e,
                          teamId: t,
                          job: n,
                          active: true,
                          overrides: {},
                        },
                      })
                    }
                  />
                </BrieflyProviderView>
              )}
            </TabsContent>
            <TabsContent value="clients" className="admin-clients-content">
              {tab === 'clients' && (
                <BrieflyProviderView
                  org={org}
                  appearance={adminAppearance}
                  current="clients"
                  nav={sections}
                  anim={ADMIN_ANIM}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                >
                  <Adm2View_2
                    data={data}
                    onEdit={(e) =>
                      j({
                        kind: 'client',
                        value: e,
                      })
                    }
                    onTransfer={(e) =>
                      j({
                        kind: 'transferClient',
                        value: e,
                      })
                    }
                    onAdd={() => addUser()}
                  />
                </BrieflyProviderView>
              )}
            </TabsContent>
            <TabsContent value="forms">
              {tab === 'forms' && (
                <BrieflyProviderView
                  org={org}
                  appearance={adminAppearance}
                  current="forms"
                  nav={sections}
                  anim={ADMIN_ANIM}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                >
                  <Adm2View_4 />
                </BrieflyProviderView>
              )}
            </TabsContent>
            <TabsContent value="permissions">
              {tab === 'permissions' && (
                <BrieflyProviderView
                  org={org}
                  appearance={adminAppearance}
                  current="permissions"
                  nav={sections}
                  anim={ADMIN_ANIM}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                >
                  <Adm2View_3
                    data={data}
                    onSave={(role, p, stats) =>
                      save((r) => {
                        let next = saveRolePermissions(r, role, p);
                        return stats ? savePersonalStats(next, role, stats) : next;
                      })
                    }
                  />
                </BrieflyProviderView>
              )}
            </TabsContent>
            <TabsContent value="statistics">
              <FdSideFoldersView
                org={org}
                data={data}
                appearance={adminAppearance}
                nav={sections}
                anim={ADMIN_ANIM}
                me={{
                  id: 'admin',
                  name: org.users.find((e) => e.id === 'admin')?.name || 'מנהל המערכת',
                  role: 'אדמין',
                }}
                people={org.users.map((e) => ({
                  id: e.id,
                  name: e.name,
                }))}
                onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                fallback={
                  <DeferredMount>
                    <BriefStatistics data={data} />
                  </DeferredMount>
                }
              />
            </TabsContent>
            <TabsContent value="archive">
              {tab === 'archive' && (
                <BrieflyProviderView_2
                  data={data}
                  appearance={adminAppearance}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                  onToast={setNotice}
                />
              )}
            </TabsContent>
            <TabsContent value="audit">
              {tab === 'audit' && (
                <BrieflyProviderView
                  org={org}
                  appearance={adminAppearance}
                  current="audit"
                  nav={sections}
                  anim={ADMIN_ANIM}
                  onNavigate={(e) => (e === 'settings' ? setProfileOpen(true) : changeTab(e))}
                >
                  <Adm2LogRowView data={data} onNavigate={changeTab} />
                </BrieflyProviderView>
              )}
            </TabsContent>
            {editingDepartment && (
              <NbwBackdropView_9
                key={editingDepartment.id}
                data={data}
                team={editingDepartment}
                onClose={() => setEditingDepartment(null)}
                onSave={(e) => {
                  try {
                    let t = saveOrgTeam(data, e.team);
                    t = adminFn_2(t, e.team.id, e.accountIds);
                    for (let n of e.addClients) {
                      if (!e.accountIds.length)
                        throw Error('כדי לשייך לקוחות יש להוסיף לצוות לפחות שיוך אחד לתקציבאות.');
                      t = transferClientTeam(t, n, {
                        teamId: e.team.id,
                        accountId: e.accountIds[0],
                        accountIds: e.accountIds,
                      });
                    }
                    let n = reconcileWorkflowNotifications(data, t, 'admin');
                    (installOrganization(n.organization),
                      setData(n),
                      setEditingDepartment(null),
                      setNotice(
                        data.organization.teams.some((t) => t.id === e.team.id)
                          ? 'השינויים נשמרו'
                          : 'הצוות נוצר',
                      ));
                  } catch (e) {
                    return e.message;
                  }
                }}
                onDelete={(e) => {
                  try {
                    let t = adminFn_3(data, e);
                    (installOrganization(t.organization),
                      setData(t),
                      setEditingDepartment(null),
                      setNotice('הצוות נמחק'));
                  } catch (e) {
                    return e.message;
                  }
                }}
                onTransferClient={(e) => {
                  (setEditingDepartment(null),
                    j({
                      kind: 'transferClient',
                      value: e,
                    }));
                }}
              />
            )}
          </main>
          {resetOpen && (
            <NbwBackdropView
              title="לאפס את ההדגמה?"
              text={
                <>
                  הבריפים וההודעות שהוספת יימחקו מהדפדפן הזה,
                  <br />
                  ונתוני הדוגמה יחזרו למצב ההתחלתי
                </>
              }
              onClose={() => setResetOpen(false)}
              actions={[
                {
                  label: 'כן, לאפס',
                  primary: true,
                  onClick: () => {
                    resetDemo();
                    let e = archiveLinkFn(storyFn());
                    (localStorage.setItem(STORE_3, JSON.stringify(e)),
                      setData(e),
                      setResetOpen(false),
                      (window.location.href = homeHref()));
                  },
                },
                {
                  label: 'ביטול',
                  onClick: () => setResetOpen(false),
                },
              ]}
            />
          )}
          {c && (
            <DepartmentEditor
              key={c.id}
              value={c}
              data={data}
              onClose={() => l(null)}
              onSave={(department) => {
                (save((t) => saveBriefDepartment(t, department)), l(null));
              }}
            />
          )}
          {profileOpen && (
            <ProfileSettings
              user={org.users.find((e) => e.id === 'admin')}
              department="הנהלת המערכת"
              onOpenPeople={() => {
                (setPreviewAppearance(null), setProfileOpen(false), changeTab('users'));
              }}
              onPreview={setPreviewAppearance}
              onClose={() => {
                (setPreviewAppearance(null), setProfileOpen(false));
              }}
              onSave={(details) => save((t) => saveUserProfile(t, 'admin', details))}
            />
          )}{' '}
          {notice && (
            <div className="admin-toast" role="status">
              <Check size={17} />
              {notice}
            </div>
          )}
          {A?.kind === 'assignTeam' && (
            <AssignTeamMember
              data={data}
              team={A.value}
              onClose={() => j(null)}
              onSave={(e) => save((t) => assignExistingUser(t, A.value.id, e))}
            />
          )}{' '}
          {A?.kind === 'client' && (
            <ClientEditor
              key={A.value.id}
              value={A.value}
              org={org}
              onClose={() => j(null)}
              onTransfer={() =>
                j({
                  kind: 'transferClient',
                  value: A.value,
                })
              }
              onSave={(e) => save((t) => saveOrgClient(t, e))}
            />
          )}{' '}
          {A?.kind === 'user' && (
            <UserEditor
              key={A.value.id}
              value={A.value}
              data={data}
              onClose={() => j(null)}
              onSave={(e, clients, replacement, password) =>
                save((i) => saveOrgUser(i, e, clients, replacement, password))
              }
            />
          )}{' '}
          {A?.kind === 'teamClients' && (
            <TeamClients
              key={A.value.id}
              team={A.value}
              org={org}
              onClose={() => j(null)}
              onAdd={() => addUser(A.value.id)}
              onEdit={(e) =>
                j({
                  kind: 'client',
                  value: e,
                })
              }
              onTransfer={(e) =>
                j({
                  kind: 'transferClient',
                  value: e,
                  targetTeamId: A.value.id,
                })
              }
            />
          )}{' '}
          {A?.kind === 'transferClient' && (
            <AdminModalScrollView
              key={A.value.id}
              client={A.value}
              data={data}
              targetTeamId={A.targetTeamId}
              onClose={() => j(null)}
              onSave={(transfer, t) => {
                (save((n) => {
                  let r = transferClientTeam(n, A.value.id, transfer),
                    i = r.organization?.clients.find((e) => e.id === A.value.id);
                  return i && t && t !== i.trafficId
                    ? saveOrgClient(r, {
                        ...i,
                        trafficId: t,
                      })
                    : r;
                }),
                  setNotice('תיק הלקוח והבריפים הועברו לצוות החדש'));
              }}
            />
          )}{' '}
          {A?.kind === 'team' && (
            <TeamEditor
              key={A.value.id}
              value={A.value}
              org={org}
              onClose={() => j(null)}
              onSave={(e) => save((t) => saveOrgTeam(t, e))}
            />
          )}
        </TabsPrimitive.Root>
      </StatsBriefLayerView_2>
    )
  );
}

export function ClientEditor({ value: e, org: org, onClose, onSave: onSave, onTransfer: onTransfer }) {
  let [a, setC] = useState({
      ...e,
      accountIds: [...e.accountIds],
    }),
    [error, setError] = useState(''),
    existing = org.clients.some((e) => e.id === a.id),
    people = org.users.filter((e) => e.active && e.role === 'account' && e.teamId === a.teamId);
  return (
    <Modal size="S" title={existing ? 'עריכת לקוח' : 'הוספת לקוח חדש'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            onSave(a);
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        <div className="admin-modal-scroll">
          <label>
            שם הלקוח
            <Input
              autoFocus
              required
              placeholder="הזנת שם הלקוח"
              value={a.name}
              onChange={(e) =>
                setC({
                  ...a,
                  name: e.target.value,
                })
              }
            />
          </label>
          <label>
            צוות לקוחות
            <MenuSelect
              required
              disabled={existing}
              value={a.teamId}
              onChange={(e) =>
                setC({
                  ...a,
                  teamId: e.target.value,
                  accountIds: [],
                })
              }
            >
              <option value="">בחירת צוות</option>
              {org.teams
                .filter((e) => e.kind === 'account')
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
            </MenuSelect>
          </label>
          {existing && (
            <button type="button" className="text-link" onClick={onTransfer}>
              <ArrowLeft size={15} />
              {' העברה לצוות אחר עם כל הבריפים'}
            </button>
          )}
          <fieldset className="adm-pop-box-field">
            <legend>מורשים מהתקציבאות</legend>
            <div className="admin-checks adm-pop-box">
              {!people.length && <span className="adm-pop-ph">בחירה מהתקציבאות</span>}
              {people.map((e) => (
                <label key={e.id}>
                  <Checkbox
                    checked={a.accountIds.includes(e.id)}
                    onCheckedChange={(v) =>
                      setC({
                        ...a,
                        accountIds: v ? [...a.accountIds, e.id] : a.accountIds.filter((t) => t !== e.id),
                      })
                    }
                  />
                  {e.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            טראפיקית לבריפים חדשים
            <MenuSelect
              required={a.active}
              value={a.trafficId}
              onChange={(e) =>
                setC({
                  ...a,
                  trafficId: e.target.value,
                })
              }
            >
              <option value="">בחירת טראפיקית</option>
              {org.users
                .filter((e) => e.active && e.role === 'traffic')
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
            </MenuSelect>
          </label>
          {existing && a.trafficId !== e.trafficId && (
            <p className="admin-change-note">
              הבריפים הקיימים יישארו אצל הטראפיקית הנוכחית. אפשר להעביר אותם בנפרד בדשבורד מנהלת הטראפיק.
            </p>
          )}
        </div>
        <Actions
          error={error}
          onClose={onClose}
          cancel
          label={existing ? 'שמירת שינויים' : 'יצירת לקוח'}
          option={
            <label className="admin-check">
              <Checkbox
                checked={a.active}
                onCheckedChange={(v) =>
                  setC({
                    ...a,
                    active: v === true,
                  })
                }
              />
              {' לקוח פעיל'}
            </label>
          }
        />
      </form>
    </Modal>
  );
}

export function TeamClients({
  team: team,
  org: org,
  onClose,
  onAdd: onAdd,
  onEdit: onEdit,
  onTransfer: onTransfer,
}) {
  let [clientId, setClientId] = useState(''),
    assigned = org.clients.filter((t) => t.teamId === team.id),
    available = org.clients.filter((t) => t.teamId !== team.id),
    selected = available.find((e) => e.id === clientId);
  return (
    <Modal title={'שיוך לקוחות · ' + team.name} onClose={onClose}>
      <div className="admin-modal-scroll">
        <div className="admin-client-section-heading">
          <h3>לקוחות הצוות ({assigned.length})</h3>
          <button className="btn small" onClick={onAdd}>
            {__jsx(Plus, {
              size: 15,
            })}
            {' הוספת לקוח חדש'}
          </button>
        </div>
        {assigned.length ? (
          <div className="admin-assigned-clients">
            {assigned.map((e) => (
              <button key={e.id} onClick={() => onEdit(e)}>
                <AdminClientLogoView name={e.name} />
                <div>
                  <strong>{e.name}</strong>
                  <small>
                    {e.accountIds.map((e) => org.users.find((t) => t.id === e)?.name || e).join(' · ') ||
                      'טרם שויכה תקציבאות'}
                    {e.active ? '' : ' · לקוח לא פעיל'}
                  </small>
                </div>
                {__jsx(Pencil, {
                  size: 16,
                })}
              </button>
            ))}
          </div>
        ) : (
          <p className="admin-inline-note">
            עדיין אין לקוחות בצוות. אפשר ליצור לקוח חדש או להעביר לכאן תיק לקוח קיים.
          </p>
        )}
        <fieldset>
          <legend>העברת לקוח קיים לצוות</legend>
          <label>
            לקוח להעברה
            <MenuSelect value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">בחירת לקוח מצוות אחר</option>
              {available.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                  {' · '}
                  {org.teams.find((t) => t.id === e.teamId)?.name || 'ללא צוות'}
                  {e.active ? '' : ' · לא פעיל'}
                </option>
              ))}
            </MenuSelect>
          </label>
          <p>תיק הלקוח יועבר עם כל הבריפים והארכיון. בהמשך בוחרים תקציבאות ובודקים את פרטי ההעברה.</p>
          <button className="btn dark" disabled={!selected} onClick={() => selected && onTransfer(selected)}>
            {'להעברת הלקוח '}
            <ArrowLeft size={16} />
          </button>
        </fieldset>
      </div>
      <div className="admin-modal-actions" />
    </Modal>
  );
}

export function AdminModalScrollView({ client, data, targetTeamId = '', onClose, onSave }) {
  let a = data.organization,
    [o, s] = useState({
      teamId: targetTeamId,
      accountId: '',
      accountIds: [],
    }),
    [c, l] = useState(client.trafficId || ''),
    [u, d] = useState(''),
    p = a.teams.filter(
      (t) =>
        t.kind === 'account' &&
        t.id !== client.teamId &&
        a.users.some((e) => e.id === t.managerId && e.active && e.role === 'accountManager'),
    ),
    m = p.find((e) => e.id === o.teamId),
    h = a.users.filter((e) => e.active && e.role === 'account' && e.teamId === m?.id),
    g = !!m && o.accountIds.length > 0,
    _ = CLIENT_LOGOS[client.name];
  function v(e) {
    if ((e.preventDefault(), d(''), !g)) {
      d('יש לבחור צוות ושיוך אחד לפחות לתקציבאות.');
      return;
    }
    try {
      onSave(
        {
          ...o,
          accountId: o.accountIds[0],
        },
        c,
      );
    } catch (e) {
      d(e.message);
    }
  }
  return (
    <Modal
      size="S"
      title={'העברת ' + client.name + ' לצוות אחר'}
      onClose={onClose}
      avatar={_ ? <img src={'./client-logos/' + _} alt="" /> : <span>{client.name.slice(0, 2)}</span>}
    >
      <form onSubmit={v}>
        <div className="admin-modal-scroll">
          <label>
            צוות לקוחות
            <MenuSelect
              required
              value={o.teamId}
              onChange={(e) => {
                (s({
                  teamId: e.target.value,
                  accountId: '',
                  accountIds: [],
                }),
                  d(''));
              }}
            >
              <option value="">בחירת צוות</option>
              {p.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </MenuSelect>
          </label>
          <fieldset className="adm-pop-box-field">
            <legend>מורשים מהתקציבאות</legend>
            <div className="admin-checks adm-pop-box">
              {!h.length && <span className="adm-pop-ph">בחירה מהתקציבאות</span>}
              {h.map((e) => (
                <label key={e.id}>
                  <Checkbox
                    checked={o.accountIds.includes(e.id)}
                    onCheckedChange={(t) =>
                      s({
                        ...o,
                        accountIds: t ? [...o.accountIds, e.id] : o.accountIds.filter((t) => t !== e.id),
                      })
                    }
                  />
                  {e.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            טראפיקית לבריפים חדשים
            <MenuSelect value={c} onChange={(e) => l(e.target.value)}>
              <option value="">בחירת טראפיקית</option>
              {a.users
                .filter((e) => e.active && e.role === 'traffic')
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
            </MenuSelect>
          </label>
        </div>
        <Actions error={u} onClose={onClose} cancel label="העברה" disabled={!g} />
      </form>
    </Modal>
  );
}

export function UserEditor({ value: e, data: data, onClose, onSave: onSave }) {
  let org = data.organization,
    [a, setU] = useState(structuredClone(e)),
    [clients, setClients] = useState(org.clients.filter((t) => t.accountIds.includes(e.id)).map((e) => e.id)),
    [replacement, setReplacement] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [pane, setPane] = useState('details'),
    existing = org.users.some((e) => e.id === a.id),
    kind = ['account', 'accountManager'].includes(a.role)
      ? 'account'
      : ['traffic', 'trafficManager'].includes(a.role)
        ? 'traffic'
        : ['studio', 'studioManager'].includes(a.role)
          ? 'studio'
          : 'creative',
    candidates = org.users.filter(
      (t) =>
        t.id !== a.id &&
        t.active &&
        t.role === a.role &&
        (!a.job || t.job === a.job) &&
        (a.role !== 'account' || t.teamId === e.teamId),
    );
  return (
    <Modal size="M" title={existing ? 'עריכת משתמש · ' + e.name : 'הוספת משתמש'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            onSave(a, clients, replacement, !!password);
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        <Tabs value={pane} onValueChange={setPane} dir="rtl">
          <TabsList className="admin-editor-tabs">
            <TabsTrigger value="details">פרטים ושיוך</TabsTrigger>
            <TabsTrigger value="permissions">הרשאות אישיות</TabsTrigger>
          </TabsList>
          <div className="admin-modal-scroll">
            <TabsContent value="details" forceMount hidden={pane !== 'details'}>
              <div className="admin-form-grid">
                <label>
                  שם מלא
                  <Input
                    required
                    placeholder="הזנת שם מלא"
                    value={a.name}
                    onChange={(e) =>
                      setU({
                        ...a,
                        name: e.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  מייל
                  <Input
                    required
                    type="email"
                    dir="ltr"
                    placeholder="הזנת מייל"
                    value={a.email}
                    onChange={(e) =>
                      setU({
                        ...a,
                        email: e.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  מספר טלפון
                  <Input
                    type="tel"
                    dir="ltr"
                    placeholder="הזנת מספר טלפון"
                    value={a.phone || ''}
                    onChange={(e) =>
                      setU({
                        ...a,
                        phone: e.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  תיאור תפקיד
                  <Input
                    placeholder="הזנת תיאור תפקיד"
                    value={a.jobTitle || ''}
                    onChange={(e) =>
                      setU({
                        ...a,
                        jobTitle: e.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  תפקיד
                  <MenuSelect
                    value={a.role}
                    onChange={(e) => {
                      (setU({
                        ...a,
                        role: e.target.value,
                        teamId: '',
                        overrides: {},
                        job: void 0,
                      }),
                        setClients([]));
                    }}
                  >
                    {Object.entries(ORG_ROLES).map(([e, v]) => (
                      <option key={e} value={e}>
                        {v}
                      </option>
                    ))}
                  </MenuSelect>
                </label>
                <label>
                  צוות
                  <MenuSelect
                    disabled={a.role.endsWith('Manager')}
                    value={a.teamId}
                    onChange={(e) => {
                      (setU({
                        ...a,
                        teamId: e.target.value,
                      }),
                        setClients([]));
                    }}
                  >
                    <option value="">
                      {a.role.endsWith('Manager') ? 'שיוך בעת הגדרת צוות' : 'ללא צוות — שיוך בהמשך'}
                    </option>
                    {org.teams
                      .filter((e) => e.kind === kind)
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                  </MenuSelect>
                </label>
              </div>
              {a.role === 'studio' && (
                <label>
                  תחום מקצועי
                  <MenuSelect
                    value={a.job || 'סטודיו'}
                    onChange={(e) =>
                      setU({
                        ...a,
                        job: e.target.value,
                      })
                    }
                  >
                    {ROLES.filter((e) => !['ארט', 'קופירייטרים'].includes(e)).map((e) => (
                      <option key={e} value={e}>
                        {value_16[e] || e}
                      </option>
                    ))}
                  </MenuSelect>
                </label>
              )}
              {a.role === 'account' && (
                <fieldset>
                  <legend>לקוחות מורשים</legend>
                  <div className="admin-checks">
                    {org.clients
                      .filter((e) => e.active && e.teamId === a.teamId)
                      .map((e) => (
                        <label key={e.id}>
                          <Checkbox
                            checked={clients.includes(e.id)}
                            onCheckedChange={(v) =>
                              setClients(v ? [...clients, e.id] : clients.filter((t) => t !== e.id))
                            }
                          />
                          {e.name}
                        </label>
                      ))}
                  </div>
                </fieldset>
              )}
              <label>
                {a.demoPasswordSet ? 'החלפת סיסמת דמו' : 'סיסמת דמו'}
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  placeholder={a.demoPasswordSet ? '••••••••' : 'הזנת סיסמת דמו'}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              {existing && !a.active && (
                <div className="admin-change-note">
                  <strong>ההיסטוריה והסיכומים יישמרו</strong>
                  <label>
                    העברת עבודה ואחריות אל
                    <MenuSelect value={replacement} onChange={(e) => setReplacement(e.target.value)}>
                      <option value="">בחירת מחליפה, אם קיימת אחריות פתוחה</option>
                      {candidates.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </MenuSelect>
                  </label>
                </div>
              )}
            </TabsContent>
            <TabsContent value="permissions" forceMount hidden={pane !== 'permissions'}>
              <div className="admin-permission-overrides">
                {[...new Set([...DEFAULT_PERMISSIONS[a.role], 'overview', 'overviewAct'])].map((p) => (
                  <div key={p} className="admin-override-row">
                    <span>
                      <strong>{PERMISSIONS[p]}</strong>
                      <small className={a.overrides[p] === void 0 ? '' : a.overrides[p] ? 'allow' : 'deny'}>
                        {'לפי התפקיד · '}
                        {org.rolePermissions[a.role].includes(p) ? 'מותר' : 'חסום'}
                        {a.overrides[p] === void 0
                          ? ''
                          : ' · שונה ברמת המשתמש: ' + (a.overrides[p] ? 'מותר' : 'חסום')}
                      </small>
                    </span>
                    <div className="admin-segmented" role="radiogroup" aria-label={PERMISSIONS[p]}>
                      {[
                        ['inherit', 'לפי התפקיד'],
                        ['allow', 'מותר'],
                        ['deny', 'חסום'],
                      ].map(([t, n]) => (
                        <button
                          key={t}
                          type="button"
                          role="radio"
                          aria-checked={
                            (a.overrides[p] === void 0 ? 'inherit' : a.overrides[p] ? 'allow' : 'deny') === t
                          }
                          className={'seg-' + t}
                          onClick={() => {
                            let overrides = {
                              ...a.overrides,
                            };
                            (t === 'inherit' ? delete overrides[p] : (overrides[p] = t === 'allow'),
                              setU({
                                ...a,
                                overrides: overrides,
                              }));
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </div>
        </Tabs>
        <Actions
          error={error}
          onClose={onClose}
          cancel
          label={existing ? 'שמירת שינויים' : 'הוספת משתמש'}
          option={
            <label className="admin-check">
              <Checkbox
                checked={a.active}
                onCheckedChange={(e) =>
                  setU({
                    ...a,
                    active: e === true,
                  })
                }
              />
              {' משתמש פעיל'}
            </label>
          }
        />
      </form>
    </Modal>
  );
}

export function TeamEditor({ value: e, org: org, onClose, onSave: onSave }) {
  let [i, setT] = useState({
      ...e,
    }),
    [error, setError] = useState(''),
    managerRole =
      i.kind === 'account'
        ? 'accountManager'
        : i.kind === 'traffic'
          ? 'trafficManager'
          : i.kind === 'studio'
            ? 'studioManager'
            : 'admin',
    managers = org.users.filter((e) => e.active && e.role === managerRole);
  return (
    <Modal title={org.teams.some((e) => e.id === i.id) ? 'עריכת צוות' : 'צוות לקוחות חדש'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            onSave(i);
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        <div className="admin-modal-scroll">
          <label>
            שם הצוות
            <Input
              required
              autoFocus
              value={i.name}
              onChange={(e) =>
                setT({
                  ...i,
                  name: e.target.value,
                })
              }
            />
          </label>
          <label>
            מנהלת הצוות
            <MenuSelect
              required={i.kind !== 'creative'}
              value={i.managerId}
              onChange={(e) =>
                setT({
                  ...i,
                  managerId: e.target.value,
                })
              }
            >
              <option value="">בחירת מנהלת</option>
              {managers.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </MenuSelect>
          </label>
          <p className="admin-inline-note">
            אחרי יצירת הצוות אפשר לשייך אליו עובדים קיימים ולקוחות. להוספת ניהול חדש לצוות, יוצרים קודם משתמש
            בתפקיד מ. לקוחות.
          </p>
        </div>
        <Actions error={error} onClose={onClose} />
      </form>
    </Modal>
  );
}

export function StatsBriefLayerView_2({ data, onLinks, onToast, children }) {
  let [i, a] = useState(null),
    [o, s] = useState(null),
    [c, l] = useState(null),
    u = useCallback((e) => {
      (s(null), a(e));
    }, []),
    d = data.briefs.find((e) => e.id === i),
    p = !!d && ['active', 'placement', 'pending'].includes(d.stage);
  return (
    <value_40.Provider value={u}>
      {children}
      {d &&
        createPortal(
          <div ref={l} className="stats-brief-layer">
            <Activity mode={o ? 'hidden' : 'visible'}>
              <FbLinkEditView
                key={'full' + d.id}
                brief={d}
                data={data}
                renderTeam={(t) => <Bv2View brief={t} data={data} onSummary={s} />}
                onToast={onToast}
                onLinks={p ? (e) => onLinks(d.id, e) : void 0}
                onClose={() => {
                  (s(null), a(null));
                }}
              />
            </Activity>
            {o && c && (
              <RecoveredView_17
                host={c}
                brief={d}
                role={o}
                members={data.members}
                onToast={onToast}
                onClose={() => s(null)}
              />
            )}
          </div>,
          document.body,
        )}
    </value_40.Provider>
  );
}

export function BrieflyProviderView_2({ data, appearance, onNavigate, onToast }) {
  let i = useContext(value_40),
    [a, o] = useState(null),
    [s, c] = useState(null),
    l = data.organization,
    u = l.users.find((e) => e.id === 'admin')?.name || 'מנהל המערכת',
    d = changeFn('admin');
  (helper_176(), overFn());
  let p = data.briefs.find((e) => e.id === a),
    m = typeof window < 'u' ? window.innerHeight : 900,
    h = Math.min(720, m - 96);
  useEffect(() => {
    if (!p) return;
    let e = (e) => {
      e.key === 'Escape' && o(null);
    };
    return (window.addEventListener('keydown', e), () => window.removeEventListener('keydown', e));
  }, [p]);
  let g = [
    ...sections,
    {
      id: 'settings',
      label: 'הגדרות אישיות',
      icon: 'settings',
    },
  ];
  return createPortal(
    <SidebarProvider
      style={{
        '--sidebar-width': '214px',
      }}
      className="briefly-provider admin-archive-layer"
    >
      <div
        ref={c}
        className={'app-shell traffic-v2 figma-design is-archive-view ' + d.shellClass}
        style={{
          backgroundColor: appearance.type === 'color' ? appearance.value : value_15.value,
          backgroundImage:
            appearance.type === 'image' ? 'url("' + appearanceImage(appearance.value) + '")' : void 0,
        }}
      >
        <Sidebar collapsible="none" className="nav-sidebar traffic-sidebar" dir="rtl" {...d.bind}>
          <FdSidePinView pin={d} />
          <SidebarHeader>
            <span className="v2-brand-reset">
              <img className="v2-brand-mark fd-logo" src="./design-icons/briefly-red.svg" alt="Briefly" />
            </span>
          </SidebarHeader>
          <SidebarContent>
            <div className="fd-side-profile">
              <PswItemView
                organization={l}
                current="admin"
                onSelect={(e) => {
                  window.location.href = userHref(e);
                }}
              >
                <button className="profile" aria-label="החלפת משתמש">
                  <UserAvatar id="admin" name={u} className="avatar" />
                </button>
              </PswItemView>
              <strong>
                {'בוקר טוב, '}
                {u.split(' ')[0]}
              </strong>
              <span className="fd-narrow-who" aria-hidden="true">
                <b>{firstName(u)}</b>
                <em>אדמין</em>
              </span>
              <small>
                {u}
                {' · אדמין'}
              </small>
            </div>
            <V2NavIconsView items={g} current="archive" anim={ADMIN_ANIM} onNavigate={onNavigate} />
          </SidebarContent>
          <SidebarFooter />
        </Sidebar>
        <div className="workspace" dir="rtl">
          <div className="workspace-body">
            <main className="main-column">
              <ArcView
                data={data}
                viewer="admin"
                Menu={V2HoverMenu}
                onOpenBrief={(e) => i?.(e)}
                onOpenChat={o}
                onToast={onToast}
              />
            </main>
          </div>
        </div>
        {p &&
          s &&
          createPortal(
            <>
              <div className="chat-popup-scrim" aria-hidden="true" onMouseDown={() => o(null)} />
              <div
                className="chat-popup-wrap is-floating"
                style={{
                  '--anchor-cx': window.innerWidth / 2 + 'px',
                  '--anchor-top': Math.max(16, (m - h) / 2) + 'px',
                  '--anchor-h': h + 'px',
                }}
              >
                <CvHeadView
                  key={'pop-' + p.id}
                  popup
                  readOnly
                  brief={p}
                  participants={chatMembers(data, p)}
                  members={data.members}
                  user="admin"
                  onSend={() => {}}
                  onView={() => {
                    (o(null), i?.(p.id));
                  }}
                  onClose={() => o(null)}
                />
              </div>
            </>,
            s,
          )}
      </div>
    </SidebarProvider>,
    document.body,
  );
}

export function AssignTeamMember({ data: data, team: team, onClose, onSave: onSave }) {
  let [selected, setSelected] = useState(''),
    [error, setError] = useState(''),
    people = teamAssignmentCandidates(data, team),
    person = people.find((e) => e.id === selected);
  return (
    <Modal title={'שיוך עובד קיים · ' + team.name} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            onSave(selected);
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        <div className="admin-modal-scroll">
          <p>בחרו עובד שכבר נקלט במערכת. התפקיד, הסיסמה וההרשאות האישיות שלו נשמרים.</p>
          <label>
            עובד לשיוך
            <MenuSelect
              required
              value={selected}
              onChange={(e) => {
                (setSelected(e.target.value), setError(''));
              }}
            >
              <option value="">בחירת עובד קיים</option>
              {people.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {' · '}
                  {accountFn(t)}
                  {' · '}
                  {data.organization.teams.find((e) => e.id === t.teamId)?.name || 'ללא צוות'}
                </option>
              ))}
            </MenuSelect>
          </label>
          {!people.length && (
            <p className="admin-inline-note">
              אין עובדים נוספים בתפקיד המתאים לשיוך. קליטת עובד חדש והגדרת תפקידו נעשות במסך „אנשים”.
            </p>
          )}
          {person && (
            <div className="admin-table-person">
              <PersonMark id={person.id} name={person.name} />
              <div>
                <strong>{person.name}</strong>
                <small>{person.job || ORG_ROLES[person.role]}</small>
              </div>
            </div>
          )}
          {person?.teamId && (
            <p className="admin-inline-note">
              העובד יועבר מהצוות „{data.organization.teams.find((e) => e.id === person.teamId)?.name}” אל „
              {team.name}”.
            </p>
          )}
        </div>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <div className="admin-modal-actions">
          <button className="btn green" disabled={!person}>
            שיוך לצוות
          </button>
        </div>
      </form>
    </Modal>
  );
}
