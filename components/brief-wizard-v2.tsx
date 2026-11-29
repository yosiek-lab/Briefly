// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useLayoutEffect, useRef, useEffect, useMemo } from 'react';
import { Doc } from '@/components/admin-stats-v2';
import { CalendarV2, WizardToolsV2 } from '@/components/wizard-tools-v2';
import { rowMeta, helper_6 } from '@/lib/row-meta';
import {
  USERS,
  addressesAsFemale,
  briefAccount,
  accountClients,
  clientTraffic,
  TRAFFICS,
  helper_19,
  overviewBrief,
  isWeekendDate,
  displayBriefNumber,
  isFemaleName,
} from '@/lib/briefly';
import { ACTIONS, DEPT_ROLES, helper_3, value_2, helper_2, GENERAL_TOPICS } from '@/lib/actions-catalog';
import { DeadlinePicker } from '@/components/deadline-picker';
import { helper_140, NbwLaunchView, NbwBackdropView, helper_121 } from '@/app/page';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { mixed } from '@/components/v2/MixedText';

export const ai = (e) => e.replace(/AI/g, 'AI‏');

export const LABEL_ROLE = {
  ארט: 'ארט',
  קופי: 'קופירייטרים',
  'מנהל קריאייטיב': 'מנהל קריאייטיב',
  'יוצרי תוכן': 'יוצרי תוכן',
  'מנהל סושיאל': 'מנהל סושיאל',
  ביצוע: 'סטודיו',
  ביצועיסט: 'סטודיו',
  דיגיטל: 'דיגיטל',
  'יוצרי AI': 'דיגיטל · AI',
  'תמונות AI': 'דיגיטל · AI',
  וידאו: 'מושיין',
  סטודיו: 'סטודיו',
  'טיפול תמונה': 'סטודיו',
  'וידאו ומושן': 'מושיין',
  'מנהלת הסטודיו': 'מנהלת הסטודיו',
  'מנהלת סטודיו AI': 'מנהלת סטודיו AI',
};

export const isStudio = (e) => e === 'סטודיו' || e === 'סטודיו AI';

export const fresh = (b, keep) => ({
  briefNumber: b.briefNumber || '',
  client: b.client || '',
  title: b.title || '',
  topic: b.topic || '',
  background: b.background || '',
  dept: b.rowDept,
  studioKind: b.studioKind,
  association: b.association || 'קריאייטיב',
  actions: [],
  other: '',
  deadline: '',
  rtm: !!b.rtm,
  roles: [],
  tasks: {},
  approvers: {},
  informed: [],
  deliverables: b.deliverables || '',
  directions: b.directions || 1,
  materials: b.materials || '',
  traffic: b.trafficOverride && b.trafficId ? b.trafficId : '',
  ...keep,
});

export function approverOptions(e, t) {
  let n = e.dept;
  return n === 'קריאייטיב'
    ? t === 'מנהל קריאייטיב' || e.roles.includes('מנהל קריאייטיב')
      ? []
      : ['מנהל קריאייטיב']
    : n === 'סושיאל'
      ? t === 'מנהל סושיאל'
        ? ['מנהל קריאייטיב']
        : ['מנהל סושיאל', 'מנהל קריאייטיב']
      : isStudio(n)
        ? [
            n === 'סטודיו AI' ? 'מנהלת סטודיו AI' : 'מנהלת הסטודיו',
            'מנהל קריאייטיב',
            ...(e.association === 'סושיאל' ? ['יוצרי תוכן', 'מנהל סושיאל'] : ['ארט', 'קופי']),
          ]
        : [];
}

export function helper_141(e, t, n, r = 'קריאייטיב') {
  return approverOptions(
    {
      ...fresh({}),
      dept: e,
      roles: n,
      association: r,
    },
    t,
  );
}

export function defaultApprovers(e, t) {
  return [];
}

export const chosenApprovers = (e, t) => e.approvers[t] ?? defaultApprovers(e, t);

export const allApprovers = (e) => [...new Set(e.roles.flatMap((t) => chosenApprovers(e, t)))];

export function informedOptions_2(e) {
  let t = e.dept,
    taken = new Set([...e.roles, ...allApprovers(e)]);
  return (
    t === 'קריאייטיב'
      ? ['ארט', 'קופי', 'מנהל קריאייטיב', 'מנהל סושיאל']
      : t === 'סושיאל'
        ? ['יוצרי תוכן', 'מנהל סושיאל', 'מנהל קריאייטיב', 'ארט', 'קופי']
        : isStudio(t)
          ? e.association === 'סושיאל'
            ? ['יוצרי תוכן', 'מנהל סושיאל', 'מנהל קריאייטיב']
            : ['ארט', 'קופי', 'מנהל קריאייטיב']
          : []
  ).filter((e) => !taken.has(e));
}

export function resizeFn(e, t, n) {
  let [r, i] = useState(null);
  return (
    useLayoutEffect(() => {
      if (!e) {
        i(null);
        return;
      }
      let r = () => {
        let e = t.current?.getBoundingClientRect();
        if (!e) return;
        let r = window.innerHeight - e.bottom - 6,
          a = e.top - 6,
          o = r < n && a > r;
        i({
          position: 'fixed',
          right: window.innerWidth - e.right,
          left: 'auto',
          ...(o
            ? {
                bottom: window.innerHeight - e.top + 6,
                top: 'auto',
              }
            : {
                top: e.bottom + 6,
                bottom: 'auto',
              }),
          zIndex: 300,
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
    }, [e, n, t]),
    r
  );
}

export function NbwDropView({ value: e, placeholder, open, onToggle, children, invalid = false }) {
  let o = useRef(null);
  useEffect(() => {
    if (!open) return;
    let e = (e) => {
      e.key === 'Escape' && onToggle();
    };
    return (window.addEventListener('keydown', e), () => window.removeEventListener('keydown', e));
  }, [open, onToggle]);
  let [s, c] = useState(null);
  return (
    useLayoutEffect(() => {
      if (!open) {
        c(null);
        return;
      }
      let e = () => {
        let e = o.current?.getBoundingClientRect();
        if (!e) return;
        let t = window.innerHeight - e.bottom - 4 - 12,
          n = e.top - 4 - 12;
        c(
          t < 320 && n > t
            ? {
                bottom: window.innerHeight - e.top + 4,
                left: e.left,
                width: e.width,
                maxHeight: n,
              }
            : {
                top: e.bottom + 4,
                left: e.left,
                width: e.width,
                maxHeight: t,
              },
        );
      };
      return (
        e(),
        window.addEventListener('resize', e),
        window.addEventListener('scroll', e, true),
        () => {
          (window.removeEventListener('resize', e), window.removeEventListener('scroll', e, true));
        }
      );
    }, [open]),
    (
      <div className={'nbw-drop' + (open ? ' nbw-open' : '')}>
        <button
          ref={o}
          type="button"
          className={'nbw-input nbw-drop-btn' + (invalid ? ' nbw-missing' : '')}
          onClick={onToggle}
          aria-expanded={open}
          aria-invalid={invalid || void 0}
        >
          <span className={e ? '' : 'nbw-ph'}>{e ? ai(e) : placeholder}</span>
          <Chevron />
        </button>
        {open && (
          <div
            className="nbw-menu nbw-menu-float"
            role="listbox"
            style={
              s
                ? {
                    ...s,
                    visibility: 'visible',
                  }
                : {
                    visibility: 'hidden',
                  }
            }
          >
            {children}
          </div>
        )}
      </div>
    )
  );
}

export const Chevron = () => <Doc />;

export const InfoSoft = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M8 14.667A6.667 6.667 0 1 0 8 1.333a6.667 6.667 0 0 0 0 13.334Z" fill="#E6E6E6" />
    <path d="M8 7.333v3.334" stroke="#666" strokeWidth="1.333" strokeLinecap="round" />
    <circle cx="8" cy="5.067" r=".833" fill="#666" />
  </svg>
);

export const Calendar = () => <CalendarV2 />;

export const Glyph_39 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Glyph_40 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 9 9"
    fill="none"
    aria-hidden="true"
    stroke="#666"
    strokeWidth=".7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M7.94 2.55a1.06 1.06 0 0 0-1.5-1.5L1.44 6.07a.73.73 0 0 0-.19.31l-.5 1.63a.19.19 0 0 0 .24.23l1.63-.49a.73.73 0 0 0 .31-.19z" />
    <path d="M5.62 1.88l1.5 1.5" />
  </svg>
);

export const Glyph_41 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 22 22"
    fill="none"
    aria-hidden="true"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2.7 5.4h16.2" />
    <path d="M7.2 5.4V3.6c0-.48.19-.94.53-1.27.34-.34.8-.53 1.27-.53h3.6c.48 0 .94.19 1.27.53.34.34.53.8.53 1.27v1.8" />
    <path d="M17.1 5.4V18c0 .48-.19.94-.53 1.27-.34.34-.8.53-1.27.53h-9c-.48 0-.94-.19-1.27-.53-.34-.34-.53-.8-.53-1.27V5.4" />
    <path d="M9 9.9v5.4M12.6 9.9v5.4" />
  </svg>
);

export const value_51 = 36;

export const value_52 = 30;

export function NbwPickLayerView({
  title: e,
  sub,
  size,
  onClose,
  children,
  footer,
  hug,
  fit,
  className = '',
}) {
  return (
    useEffect(() => {
      let e = (e) => {
        e.key === 'Escape' && (e.stopPropagation(), onClose());
      };
      return (
        window.addEventListener('keydown', e, true),
        () => window.removeEventListener('keydown', e, true)
      );
    }, [onClose]),
    (
      <div
        className="nbw-pick-layer"
        onPointerDown={(e) => {
          e.target === e.currentTarget && onClose();
        }}
      >
        <div
          className={
            'nbw-pick' + (hug ? ' is-hug' : '') + (fit ? ' is-fit' : '') + (className ? ' ' + className : '')
          }
          role="dialog"
          aria-label={e}
          style={
            hug || fit
              ? {
                  width: size[0] + 40,
                  maxHeight: 'calc(100vh - 32px)',
                }
              : {
                  width: size[0] + 40,
                  height: size[1] + 40,
                }
          }
        >
          <header className="nbw-pick-head">
            <div>
              <h3>{e}</h3>
              {sub && <p>{sub}</p>}
            </div>
            <button type="button" className="nbw-pick-x" aria-label="סגירה" onClick={onClose}>
              <Glyph_39 />
            </button>
          </header>
          <div className="nbw-pick-list">{children}</div>
          {footer}
        </div>
      </div>
    )
  );
}

export function NbwOtherRowView({ value: e, onChange, onConfirm, placeholder }) {
  return (
    <div className="nbw-other-row">
      <span className="nbw-other-field">
        <input
          autoFocus
          maxLength={value_51}
          value={e}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value.slice(0, value_51))}
          onKeyDown={(t) => {
            t.key === 'Enter' && (t.preventDefault(), e.trim() && onConfirm());
          }}
        />
        {e.length >= value_52 && (
          <small className="nbw-other-count">
            {e.length}/{value_51}
          </small>
        )}
      </span>
      <button type="button" className="nbw-other-ok" disabled={!e.trim()} onClick={onConfirm}>
        אישור
      </button>
    </div>
  );
}

export function BriefWizardV2({
  draft: draft,
  author: author,
  existing: existing,
  briefs: briefs,
  onClose: onClose,
  onSend: onSend,
  onSaveDraft: onSaveDraft,
  makeDraft: makeDraft,
  viewOnly: form = false,
  onRestart,
  returnNote,
  trafficAway = {},
  activeEdit = false,
}) {
  let [m, setBase] = useState(draft),
    g = !!draft.baseBriefId,
    _ = g ? briefs.find((t) => t.id === draft.baseBriefId) : void 0,
    v = _
      ? (_.quickBase
          ? rowMeta({
              ..._,
              ..._.quickBase,
              quickFix: void 0,
            })
          : rowMeta(_)
        ).dept
      : void 0,
    [y, setF] = useState(() => {
      let t = fromBrief(draft, existing);
      return g && !t.topic && _
        ? {
            ...t,
            topic: rowTopic(_),
          }
        : t;
    }),
    [step, setStep] = useState(1),
    [C, setForm] = useState(form || !!returnNote || activeEdit),
    [dpOpen, setDpOpen] = useState(false),
    D = useRef(null),
    O = resizeFn(dpOpen, D, 290),
    [menu, setMenu] = useState(null),
    [j, setInfo] = useState(false),
    [N, ee] = useState(null),
    [info, P] = useState(''),
    [F, ne] = useState('off'),
    [z, re] = useState(''),
    [V, H] = useState(false),
    ie = useRef(null),
    [ae, oe] = useState(false);
  function se() {
    ht ? oe(true) : onRestart?.();
  }
  let [focusRole, setFocusRole] = useState(null),
    [dup, setDup] = useState(null),
    [tried, setTried] = useState(false),
    [error, setError] = useState(''),
    latestMake = useRef(makeDraft);
  latestMake.current = makeDraft;
  let set = (e) =>
      setF((t) => ({
        ...t,
        ...e,
      })),
    me = USERS[author]?.full || '',
    _e = addressesAsFemale(me, author),
    account = briefAccount(m),
    accountName = USERS[account]?.full || me,
    clients = useMemo(() => accountClients(account), [account]),
    catalog = y.client ? clientTraffic(y.client) : void 0,
    Se = y.traffic || catalog,
    G = Se ? (USERS[Se]?.name || '').split(' ')[0] : '',
    Ce = Se ? trafficAway[Se] : void 0,
    we = (e) => TRAFFICS.find((t) => t !== e),
    [Te, Ee] = useState(null),
    [De, Oe] = useState(() =>
      helper_19(draft)
        .filter((e) => !e.lead)
        .map((e) => e.id),
    ),
    [ke, Ae] = useState(false),
    je = overviewBrief(account).filter((e) => e !== account),
    Me = Se ? 'שליחה לאישור ' + G : 'שליחה לאישור טראפיק',
    Ne = y.dept ? ACTIONS[y.dept] : [],
    shorts = y.actions
      .map((e) => Ne.find((t) => t.name === e)?.short || e)
      .concat(y.other.trim() ? [y.other.trim()] : []),
    rtmAllowed = y.dept === 'סושיאל' && y.actions.some((e) => Ne.find((t) => t.name === e)?.rtm),
    thinking = y.actions.some((e) => Ne.find((t) => t.name === e)?.think),
    roleList = y.dept ? DEPT_ROLES[y.dept] : [];
  (useEffect(() => {
    !rtmAllowed &&
      y.rtm &&
      set({
        rtm: false,
      });
  }, [rtmAllowed]),
    useEffect(() => {
      if (!menu) return;
      let close = (e) => {
        e.target.closest?.('.nbw-drop') || setMenu(null);
      };
      return (
        document.addEventListener('pointerdown', close),
        () => document.removeEventListener('pointerdown', close)
      );
    }, [menu]),
    useEffect(() => {
      if (step !== 'sent') return;
      let e = setTimeout(() => setStep('next'), 1900);
      return () => clearTimeout(e);
    }, [step]));
  let ok1 = !!y.briefNumber.trim() && !!y.client && !!y.title.trim() && !!y.topic && !!y.dept,
    deadlineOk = !!m.quickFix || (!!y.deadline && !isWeekendDate(y.deadline)),
    ok2 = (y.actions.length > 0 || !!y.other.trim()) && deadlineOk,
    ok3 = y.roles.length > 0 && y.roles.every((e) => (y.tasks[e] || '').trim()),
    ok4 = !!y.deliverables.trim();
  useEffect(() => {
    returnNote && !(ok1 && ok2 && ok3 && ok4) && setTried(true);
  }, []);
  let built = () => {
      let roles = [],
        roleTasks = {},
        roleLabels = {};
      for (let r of y.roles) {
        let role = LABEL_ROLE[r] || r;
        (roles.includes(role) || roles.push(role),
          (roleTasks[role] = [roleTasks[role], (y.tasks[r] || '').trim()].filter(Boolean).join('\n')),
          (roleLabels[role] = roleLabels[role] ? roleLabels[role] + ' + ' + r : r));
      }
      let approvers = [...new Set(allApprovers(y).map((e) => LABEL_ROLE[e] || e))],
        informed = {};
      for (let e of y.roles) {
        let t = LABEL_ROLE[e] || e;
        informed[t] = [
          ...new Set([...(informed[t] || []), ...chosenApprovers(y, e).map((e) => LABEL_ROLE[e] || e)]),
        ];
      }
      let a = [...new Set(y.informed.map((e) => LABEL_ROLE[e] || e))].filter(
        (t) => !roles.includes(t) && !approvers.includes(t),
      );
      return {
        ...m,
        briefNumber: y.briefNumber.trim(),
        client: y.client,
        title: y.title.trim(),
        topic: y.topic,
        background: y.background,
        department: isStudio(y.dept) ? 'studio' : 'creative',
        rowDept: y.dept,
        studioKind: isStudio(y.dept) ? y.studioKind || 'ביצוע' : void 0,
        association: isStudio(y.dept) ? y.association : void 0,
        actions: shorts,
        rtm: rtmAllowed && y.rtm,
        deadline: y.deadline || m.deadline,
        noDeadline: y.deadline ? void 0 : true,
        roles: roles,
        roleTasks: roleTasks,
        roleLabels: roleLabels,
        approvers: approvers,
        roleApprovers: informed,
        informed: a,
        task: '',
        figmaRequired: Xe,
        accounts: De.length
          ? [
              {
                id: account,
                lead: true,
              },
              ...De.map((e) => ({
                id: e,
                lead: false,
              })),
            ]
          : void 0,
        ...(Se
          ? {
              trafficId: Se,
              trafficOverride: !!y.traffic && y.traffic !== catalog,
            }
          : {}),
        deliverables: y.deliverables.trim(),
        directions: thinking ? y.directions : void 0,
        materials: y.materials.trim(),
      };
    },
    next = () => {
      if ((setTried(true), setError(''), step === 1)) {
        if (!ok1) return;
        let others = briefs.filter(
            (b) => b.id !== m.id && displayBriefNumber(b) === y.briefNumber.trim() && b.stage !== 'draft',
          ),
          group = others.length ? others : [];
        if (group.length && !dup && !g) {
          let ids = helper_6(group[0], briefs);
          setDup(ids.length ? ids.map((e) => briefs.find((b) => b.id === e)).filter(Boolean) : group);
          return;
        }
        (setTried(false), setStep(2));
        return;
      }
      if (step === 2) {
        if (!ok2) return;
        (setTried(false), setStep(3));
        return;
      }
      if (step === 3) {
        if (!ok3) return;
        (setTried(false), setStep(4));
        return;
      }
    },
    send = () => {
      if ((setTried(true), !(ok1 && ok2 && ok3 && ok4))) {
        if (C) setError('יש להשלים את שדות החובה המסומנים.');
        else if (!ok4) return;
        return;
      }
      if (onSend(built())) {
        if (activeEdit) return;
        (setForm(false), setStep('sent'));
      }
    },
    restart = (keepNumber) => {
      let t = latestMake.current();
      (setBase({
        ...t,
        accountId: m.accountId,
      }),
        setF(
          fresh(
            t,
            keepNumber
              ? {
                  briefNumber: y.briefNumber,
                  client: y.client,
                  title: y.title,
                  topic: y.topic,
                  background: y.background,
                }
              : {},
          ),
        ),
        setDup(null),
        setTried(false),
        setFocusRole(null),
        setStep(keepNumber ? 2 : 1));
    },
    miss = (bad) => (tried && bad ? ' nbw-missing' : ''),
    reqHint = (bad, text) => (tried && bad && text ? <small className="nbw-err">{text}</small> : null),
    s1 = (e, t) => (
      <div className="nbw-field">
        <span className="nbw-label">{e}</span>
        <div className="nbw-input nbw-locked">{t || '—'}</div>
      </div>
    ),
    [Xe, Ze] = useState(draft.figmaRequired !== false),
    Qe = (
      <Field label="נדרש קובץ פיגמה">
        <div className="nbw-seg nbw-seg-sm" role="radiogroup" aria-label="נדרש קובץ פיגמה">
          {[true, false].map((e) => (
            <button
              key={String(e)}
              type="button"
              role="radio"
              aria-checked={Xe === e}
              className={Xe === e ? 'nbw-on' : ''}
              onClick={() => Ze(e)}
            >
              {e ? 'כן' : 'לא'}
            </button>
          ))}
        </div>
      </Field>
    ),
    s2 = (
      <Field label="טראפיק">
        <NbwDropView
          value={(Se && USERS[Se]?.full) || ''}
          placeholder="לפי הלקוח"
          open={menu === 'traffic'}
          onToggle={() => setMenu((e) => (e === 'traffic' ? null : 'traffic'))}
        >
          {TRAFFICS.map((e) => (
            <button
              key={e}
              type="button"
              role="option"
              aria-selected={Se === e}
              className={Se === e ? 'nbw-sel' : ''}
              onClick={() => {
                (set({
                  traffic: e === catalog ? '' : e,
                }),
                  setMenu(null));
              }}
            >
              {USERS[e]?.full}
            </button>
          ))}
        </NbwDropView>
        {Ce && (
          <p className="nbw-away-note">
            {'לא זמינה עד '}
            {Ce}
          </p>
        )}
      </Field>
    ),
    et = (
      <Field
        label={
          <>
            {'סוג הבריף '}
            <b>*</b>
          </>
        }
      >
        <div className="nbw-type-row">
          <div className="nbw-grow">
            <NbwDropView
              value={helper_3(y.dept, y.studioKind)}
              placeholder="בחירת סוג בריף"
              invalid={tried && !y.dept}
              open={menu === 'dept'}
              onToggle={() => setMenu((e) => (e === 'dept' ? null : 'dept'))}
            >
              {value_2
                .filter((e) => !g || e.dept !== v)
                .map((e) => {
                  let t = y.dept === e.dept && (!e.kind || (y.studioKind || 'ביצוע') === e.kind);
                  return (
                    <button
                      key={helper_3(e.dept, e.kind)}
                      type="button"
                      role="option"
                      aria-selected={t}
                      className={t ? 'nbw-sel' : ''}
                      onClick={() => {
                        (e.dept === y.dept
                          ? set({
                              studioKind: e.kind,
                            })
                          : set({
                              dept: e.dept,
                              studioKind: e.kind,
                              actions: [],
                              other: '',
                              roles: [],
                              tasks: {},
                              approvers: {},
                              informed: [],
                              rtm: false,
                              ...(g ||
                              !y.topic ||
                              helper_2(e.dept).some((e) => e.name === y.topic) ||
                              !GENERAL_TOPICS.some((e) => e.name === y.topic)
                                ? {}
                                : {
                                    topic: '',
                                  }),
                            }),
                          setMenu(null));
                      }}
                    >
                      {ai(helper_3(e.dept, e.kind))}
                    </button>
                  );
                })}
            </NbwDropView>
            {reqHint(!y.dept)}
          </div>
          {isStudio(y.dept) && (
            <div className="nbw-assoc">
              <span className="nbw-label">
                {'שיוך '}
                <b>*</b>
              </span>
              <div className="nbw-seg" role="radiogroup" aria-label="שיוך">
                {['קריאייטיב', 'סושיאל'].map((e) => (
                  <button
                    key={e}
                    type="button"
                    role="radio"
                    aria-checked={y.association === e}
                    className={y.association === e ? 'nbw-on' : ''}
                    onClick={() =>
                      set({
                        association: e,
                        approvers: {},
                        informed: [],
                      })
                    }
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Field>
    ),
    tt = (
      <Field label="מועד הגשה" req>
        <span className="nbw-date-wrap">
          <button
            ref={D}
            type="button"
            className={'nbw-input nbw-date dp-trigger' + miss(!deadlineOk)}
            aria-label="מועד הגשה"
            aria-haspopup="dialog"
            aria-expanded={dpOpen}
            onClick={() => setDpOpen((e) => !e)}
          >
            <Calendar />
            <span className={y.deadline ? '' : 'nbw-ph'}>
              {y.deadline ? (
                <bdi dir="ltr">{`${y.deadline.slice(8, 10)}.${y.deadline.slice(5, 7)}.${y.deadline.slice(0, 4)} · ${y.deadline.slice(11, 16)}`}</bdi>
              ) : (
                'בחירת תאריך ושעה'
              )}
            </span>
          </button>
          {dpOpen && (
            <span
              className="dp-pop"
              style={
                O ?? {
                  visibility: 'hidden',
                }
              }
              onClick={(e) => e.preventDefault()}
            >
              <DeadlinePicker
                value={y.deadline}
                onChange={(e) =>
                  set({
                    deadline: e,
                  })
                }
                onClose={() => setDpOpen(false)}
              />
            </span>
          )}
        </span>
        {tried && y.deadline && isWeekendDate(y.deadline) ? (
          <small className="nbw-err">אין הגשות בסוף השבוע</small>
        ) : (
          reqHint(!y.deadline)
        )}
      </Field>
    ),
    nt = (
      <Field label="RTM">
        <div className="nbw-seg nbw-seg-sm" role="radiogroup" aria-label="RTM">
          {[true, false].map((e) => (
            <button
              key={String(e)}
              type="button"
              role="radio"
              aria-checked={y.rtm === e}
              className={y.rtm === e ? 'nbw-on' : ''}
              onClick={() =>
                set({
                  rtm: e,
                })
              }
            >
              {e ? 'כן' : 'לא'}
            </button>
          ))}
        </div>
      </Field>
    ),
    rt = (
      <>
        <Section n={1} title="פרטים בסיסיים">
          {g ? (
            <div className="nbw-grid naw-grid naw-b1 nbw-based-grid">
              <div className="naw-b1-row is-r4">
                {s1('מספר הבריף', y.briefNumber)}
                {s1('לקוח', y.client)}
                {s2}
                {Qe}
              </div>
              <div className="naw-b1-row is-r2">
                {s1('נושא', y.title)}
                {s1('סיווג', y.topic ? `${y.topic} · מבריף\u00a0${y.briefNumber}` : '—')}
              </div>
              <div className="naw-b1-row is-r3">
                {et}
                {m.quickFix ? null : tt}
                {rtmAllowed ? nt : <span />}
              </div>
            </div>
          ) : (
            <div className="nbw-grid naw-grid naw-b1">
              <div className="naw-b1-row is-r4">
                <Field label="מספר הבריף" req>
                  <input
                    className={'nbw-input' + miss(!y.briefNumber.trim())}
                    inputMode="numeric"
                    placeholder="מספר הבריף"
                    value={y.briefNumber}
                    onChange={(e) => {
                      (set({
                        briefNumber: e.target.value.replace(/[^\d]/g, ''),
                      }),
                        setDup(null));
                    }}
                  />
                </Field>
                <Field label="לקוח" req>
                  <NbwDropView
                    value={y.client}
                    placeholder="בחירת לקוח"
                    invalid={tried && !y.client}
                    open={menu === 'client'}
                    onToggle={() => setMenu((e) => (e === 'client' ? null : 'client'))}
                  >
                    {clients.map((e) => (
                      <button
                        key={e}
                        type="button"
                        role="option"
                        aria-selected={y.client === e}
                        className={y.client === e ? 'nbw-sel' : ''}
                        onClick={() => {
                          (set({
                            client: e,
                            traffic: '',
                          }),
                            setMenu(null));
                          let t = clientTraffic(e);
                          trafficAway[t] && Ee(t);
                        }}
                      >
                        {e}
                      </button>
                    ))}
                  </NbwDropView>
                  {reqHint(!y.client)}
                </Field>
                {s2}
                {Qe}
              </div>
              <div className="naw-b1-row is-r2">
                {activeEdit ? (
                  <div className="nbw-type-locked" inert aria-disabled="true">
                    {et}
                  </div>
                ) : (
                  et
                )}
                <Field label="סיווג" req>
                  <div className="nbw-drop">
                    <button
                      type="button"
                      className={'nbw-input nbw-drop-btn' + miss(!y.topic)}
                      aria-haspopup="dialog"
                      onClick={() => {
                        (P(y.topic && !GENERAL_TOPICS.some((e) => e.name === y.topic) ? y.topic : ''),
                          ee('topic'));
                      }}
                    >
                      <span className={y.topic ? '' : 'nbw-ph'}>{y.topic || 'בחירה מהרשימה'}</span>
                      <Chevron />
                    </button>
                  </div>
                  {reqHint(!y.topic)}
                </Field>
              </div>
              <div className="naw-b1-row is-r1">
                <Field label="נושא" req>
                  <input
                    className={'nbw-input' + miss(!y.title.trim())}
                    placeholder="למשל: קמפיין השקה Galaxy"
                    value={y.title}
                    onChange={(e) =>
                      set({
                        title: e.target.value,
                      })
                    }
                  />
                </Field>
              </div>
            </div>
          )}
        </Section>
      </>
    ),
    it = (
      <>
        {y.dept && (
          <Section n={2} title={'המשימה · ' + ai(helper_3(y.dept, y.studioKind))}>
            <Field
              label={
                <>
                  {'מה נדרש? '}
                  <b>*</b>
                </>
              }
            >
              <div className="nbw-drop">
                <button
                  type="button"
                  className={'nbw-input nbw-drop-btn' + miss(!(y.actions.length || y.other.trim()))}
                  aria-haspopup="dialog"
                  onClick={() => {
                    (re(y.other), ne(y.other.trim() ? 'done' : 'off'), ee('actions'));
                  }}
                >
                  <span className={shorts.length ? '' : 'nbw-ph'}>
                    {shorts.length ? ai(shorts.join(', ')) : 'בחירת פעולות'}
                  </span>
                  <Chevron />
                </button>
              </div>
              <small className="nbw-hint">
                {tried && !(y.actions.length || y.other.trim()) ? (
                  <span className="nbw-err">יש לבחור לפחות פעולה אחת</span>
                ) : null}
              </small>
            </Field>
            {g ? null : m.quickFix ? (
              <p className="nbw-quick-note">קופה מהירה · בלי מועד הגשה. הבריף ישובץ להיום, בראש הרשימה.</p>
            ) : (
              <div className="nbw-deadline-row">
                {tt}
                {rtmAllowed && nt}
              </div>
            )}
          </Section>
        )}
        <Section n={3} title="רקע">
          <textarea
            className="nbw-input nbw-area"
            placeholder="מה מטרת העבודה, מי קהל היעד ומה ההקשר?"
            value={y.background}
            onChange={(e) =>
              set({
                background: e.target.value,
              })
            }
          />
        </Section>
      </>
    ),
    roleTask = (e) => {
      let opts = approverOptions(y, e.label),
        chosen = chosenApprovers(y, e.label);
      return (
        <div className="nbw-role-body">
          <label className="nbw-task">
            <span>{e.task}:</span>
            <textarea
              autoFocus={!C}
              className={miss(!(y.tasks[e.label] || '').trim())}
              placeholder={`מה צריך לבצע? ${e.label === 'יוצרי תוכן' ? 'למשל: 3 פוסטים וסטורי לקראת ההשקה' : e.label === 'יוצרי AI' ? 'למשל: 6 תמונות מוצר בסביבות שונות לפי המודבורד' : e.label === 'ארט' ? 'למשל: פיתוח לוגו למהלך' : 'למשל: שתי חלופות לכותרת'}`}
              value={y.tasks[e.label] || ''}
              onChange={(t) =>
                set({
                  tasks: {
                    ...y.tasks,
                    [e.label]: t.target.value,
                  },
                })
              }
            />
          </label>
          {opts.length > 0 && (
            <Field
              label={`גורמים מאשרים תוצרי ${e.label === 'יוצרי תוכן' ? 'יוצרי התוכן' : e.label === 'יוצרי AI' ? 'יוצרי ה-AI' : e.label}`}
            >
              <NbwDropView
                value={chosen.join(', ')}
                placeholder="בחירת גורמים מאשרים"
                open={menu === 'ap-' + e.label}
                onToggle={() => setMenu((t) => (t === 'ap-' + e.label ? null : 'ap-' + e.label))}
              >
                {opts.map((t) => {
                  let r = chosen.includes(t);
                  return (
                    <label key={t} className={'nbw-check-item' + (r ? ' nbw-sel' : '')}>
                      <input
                        type="checkbox"
                        checked={r}
                        onChange={() =>
                          set({
                            approvers: {
                              ...y.approvers,
                              [e.label]: r ? chosen.filter((e) => e !== t) : [...chosen, t],
                            },
                          })
                        }
                      />
                      <span>{ai(t)}</span>
                    </label>
                  );
                })}
                {y.dept === 'סושיאל' && <small className="nbw-menu-note">שני מאשרים מאשרים לפי הסדר.</small>}
              </NbwDropView>
            </Field>
          )}
        </div>
      );
    },
    s3 = y.dept ? (
      <>
        <Section n={4} title={activeEdit ? 'תפקידים נדרשים לביצוע' : 'תפקידים נדרשים'} req>
          <div className="nbw-roles">
            {roleList.map((e) => {
              let t = y.roles.includes(e.label),
                open =
                  t &&
                  (C ||
                    focusRole === e.label ||
                    (y.roles.length === 1 && !focusRole) ||
                    !(y.tasks[e.label] || '').trim());
              return (
                <div key={e.label} className={'nbw-role' + (t ? ' nbw-on' : '')}>
                  <div className="nbw-role-head">
                    <label className="nbw-check">
                      <input
                        type="checkbox"
                        checked={t}
                        onChange={() => {
                          (set({
                            roles: t ? y.roles.filter((t) => t !== e.label) : [...y.roles, e.label],
                            informed: y.informed.filter((t) => t !== e.label),
                          }),
                            setFocusRole(t ? null : e.label));
                        }}
                      />
                      <span>{ai(helper_140(e.label))}</span>
                    </label>
                    {t && !open && (
                      <button type="button" className="nbw-role-sum" onClick={() => setFocusRole(e.label)}>
                        <span>{y.tasks[e.label]}</span>
                        <Chevron />
                      </button>
                    )}
                  </div>
                  {open && roleTask(e)}
                </div>
              );
            })}
          </div>
          {reqHint(!y.roles.length, 'יש לבחור תפקיד אחד לפחות')}
        </Section>
        {informedOptions_2(y).length > 0 && (
          <Section
            n={5}
            title="תפקידים לידיעה"
            note="מי שמסומן לידיעה מחובר לצ׳אט הבריף ומקבל עדכונים, בלי משימה ובלי אישור. לא חובה."
          >
            {g && y.dept === 'סושיאל' && (
              <p className="nbw-err rf-inf-note">
                אפשר לצרף לידיעה ארט או קופי מהקריאייטיב, והם יצורפו כמיודעים לצ׳אט החדש של הסושיאל
              </p>
            )}
            <div className="nbw-inline-checks">
              {informedOptions_2(y)
                .concat(y.informed.filter((e) => !informedOptions_2(y).includes(e)))
                .map((e) => {
                  let t = y.informed.includes(e);
                  return (
                    <label key={e} className="nbw-check">
                      <input
                        type="checkbox"
                        checked={t}
                        onChange={() =>
                          set({
                            informed: t ? y.informed.filter((t) => t !== e) : [...y.informed, e],
                          })
                        }
                      />
                      <span>{helper_140(e)}</span>
                    </label>
                  );
                })}
            </div>
          </Section>
        )}
      </>
    ) : null,
    s4 = (
      <Section n={6} title="תוצרים וחומרים">
        <Field
          label={
            <span className="nbw-label-row">
              <span>
                {'תוצרים '}
                <b>*</b>
              </span>
              {thinking && (
                <span className="nbw-stepper">
                  <span>מס. כיוונים</span>
                  <button
                    type="button"
                    aria-label="פחות כיוונים"
                    onClick={() =>
                      set({
                        directions: Math.max(1, y.directions - 1),
                      })
                    }
                  >
                    −
                  </button>
                  <b>{y.directions}</b>
                  <button
                    type="button"
                    aria-label="עוד כיוון"
                    onClick={() =>
                      set({
                        directions: Math.min(9, y.directions + 1),
                      })
                    }
                  >
                    +
                  </button>
                </span>
              )}
            </span>
          }
        >
          <textarea
            className={'nbw-input nbw-area-sm' + miss(!y.deliverables.trim())}
            placeholder="תוצר בכל שורה. למשל: 3 פוסטים · סטורי · רילז 30 שניות"
            value={y.deliverables}
            onChange={(e) =>
              set({
                deliverables: e.target.value,
              })
            }
          />
        </Field>
        <Field label="חומרים וקישורים">
          <span className="nbw-attach-wrap">
            <textarea
              className="nbw-input nbw-area-sm nbw-has-attach"
              placeholder="קישור בכל שורה"
              value={y.materials}
              onChange={(e) =>
                set({
                  materials: e.target.value,
                })
              }
            />
            <label className="nbw-attach" aria-label="צירוף קובץ">
              <input
                type="file"
                multiple
                className="sr-only"
                onChange={(e) => {
                  let t = Array.from(e.target.files || []).map((e) => e.name);
                  (t.length &&
                    set({
                      materials: [y.materials.trim(), ...t].filter(Boolean).join('\n'),
                    }),
                    (e.target.value = ''));
                }}
              />
              <svg
                width="25"
                height="25"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#666"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </label>
          </span>
        </Field>
      </Section>
    ),
    logo = CLIENT_LOGOS[y.client],
    sub = [
      y.briefNumber && 'מס׳ ' + y.briefNumber,
      y.topic,
      y.dept && step !== 2 ? helper_3(y.dept, y.studioKind) : null,
      step === 3 || step === 4 || C ? shorts.join(' ו') : null,
    ]
      .filter(Boolean)
      .join(' · '),
    header = activeEdit ? (
      <div className="nbw-head-text">
        <h2>עריכת בריף פעיל</h2>
        <p>
          {mixed(
            [
              (isFemaleName(accountName) ? 'תקציבאית: ' : 'תקציבאי: ') + accountName,
              y.briefNumber && 'מס׳ ' + y.briefNumber,
              'סבב ' + String(m.round || 1).padStart(2, '0'),
            ]
              .filter(Boolean)
              .join(' · '),
          )}
        </p>
      </div>
    ) : ((step === 1 && !C) || !y.title.trim()) && !g ? (
      <div className="nbw-head-text">
        <h2>פתיחת בריף חדש</h2>
        <p>
          {De.length
            ? 'תקציבאיות: ' + accountName + ' (מובילה) · ' + De.map((e) => USERS[e]?.full || e).join(' · ')
            : (isFemaleName(accountName) ? 'תקציבאית' : 'תקציבאי') + ': ' + accountName}
        </p>
      </div>
    ) : (
      <div className="nbw-head-brief">
        {y.client && (
          <span className="nbw-logo">
            {logo ? <img src={'./client-logos/' + logo} alt="" /> : <span>{y.client.slice(0, 1)}</span>}
          </span>
        )}
        <div className="nbw-head-text">
          <h2 dir="auto">
            {g ? `בריף המשך ${y.dept ? 'ל' + ai(y.dept) : 'למחלקה חדשה'} · סבב 01` : y.title}
          </h2>
          <p>
            {mixed(
              ai(
                g
                  ? [y.briefNumber && 'מס׳ ' + y.briefNumber, y.title, y.topic, v && 'על בסיס ' + v]
                      .filter(Boolean)
                      .join(' · ')
                  : sub,
              ),
            )}
          </p>
        </div>
      </div>
    ),
    tools =
      step === 'next' || step === 'sent' ? null : activeEdit ? (
        <WizardToolsV2 onClose={() => gt()} />
      ) : (
        <WizardToolsV2
          onClose={() => gt()}
          onStart={
            g && onRestart
              ? se
              : (step === 2 || step === 3 || step === 4) && !C
                ? () => {
                    (setForm(false), setStep(1));
                  }
                : void 0
          }
          onForm={step === 1 || step === 2 || step === 3 || step === 4 ? () => setForm((e) => !e) : void 0}
          formOn={C}
          share={
            form || g
              ? void 0
              : {
                  shared: De.length > 0,
                  open: ke,
                  label: De.length ? 'תקציבאות בבריף' : 'שיתוף עם התקציבאות',
                  onClick: () => Ae((e) => !e),
                }
          }
        />
      ),
    body,
    actions = null;
  step === 'sent'
    ? (body = <NbwLaunchView text="הבריף נשלח לטראפיק" />)
    : step === 'next'
      ? (body = (
          <div className="nbw-next">
            <h2>
              {_e ? (
                <>
                  מה תרצי
                  <br />
                  לעשות עכשיו?
                </>
              ) : (
                <>
                  מה תרצה
                  <br />
                  לעשות עכשיו?
                </>
              )}
            </h2>
            <div className="nbw-actions nbw-center">
              <button type="button" className="nbw-btn nbw-primary" onClick={() => restart(true)}>
                בריף נוסף באותו מספר
              </button>
              <button type="button" className="nbw-btn nbw-dark" onClick={() => restart(false)}>
                בריף חדש
              </button>
              <button type="button" className="nbw-btn nbw-light" onClick={onClose}>
                לצאת
              </button>
            </div>
          </div>
        ))
      : form
        ? (body = (
            <fieldset className="nbw-scroll nbw-view" disabled>
              {rt}
              {it}
              {s3}
              {y.dept && s4}
            </fieldset>
          ))
        : activeEdit
          ? ((body = (
              <div className="nbw-scroll">
                <p className="nbw-edit-note">
                  השינויים יישלחו לאישור הטראפיק. עד לאישור, הצוות רואה את הגרסה המאושרת.
                </p>
                {rt}
                {it}
                {s3}
                {y.dept && s4}
                {error && <p className="nbw-err nbw-form-err">{error}</p>}
              </div>
            )),
            (actions = (
              <div className="nbw-actions">
                <button type="button" className="nbw-btn nbw-primary" onClick={send}>
                  שליחה לאישור טראפיק
                </button>
                <button type="button" className="nbw-btn nbw-light" onClick={onClose}>
                  ביטול
                </button>
              </div>
            )))
          : C
            ? ((body = (
                <div className="nbw-scroll">
                  {returnNote && (
                    <p className="nbw-quick-note nbw-return-note">
                      <strong>הערות הטראפיק{returnNote.by ? ' · ' + returnNote.by : ''}</strong>
                      <br />
                      {returnNote.text}
                    </p>
                  )}
                  {rt}
                  {it}
                  {s3}
                  {y.dept && s4}
                  {error && <p className="nbw-err nbw-form-err">{error}</p>}
                </div>
              )),
              (actions = (
                <div className="nbw-actions">
                  <button type="button" className="nbw-btn nbw-primary" onClick={send}>
                    {Me}
                  </button>
                  {Ce && (
                    <span className="nbw-away-note nbw-away-send">
                      {G}
                      {' לא זמינה עד '}
                      {Ce}
                    </span>
                  )}
                  <button type="button" className="nbw-btn nbw-light" onClick={() => onSaveDraft(built())}>
                    שמירת טיוטה
                  </button>
                  <button type="button" className="nbw-btn nbw-light" onClick={() => setForm(false)}>
                    חזרה לאשף
                  </button>
                </div>
              )))
            : ((body = (
                <div className="nbw-scroll">{step === 1 ? rt : step === 2 ? it : step === 3 ? s3 : s4}</div>
              )),
              (actions = (
                <div className="nbw-actions">
                  {step === 4 ? (
                    <>
                      <button type="button" className="nbw-btn nbw-primary" onClick={send}>
                        {Me}
                      </button>
                      {Ce && (
                        <span className="nbw-away-note nbw-away-send">
                          {G}
                          {' לא זמינה עד '}
                          {Ce}
                        </span>
                      )}
                    </>
                  ) : (
                    <button type="button" className="nbw-btn nbw-primary" onClick={next}>
                      הבא
                    </button>
                  )}
                  {step === 1 ? (
                    g && onRestart ? (
                      <button type="button" className="nbw-btn nbw-dark" onClick={se}>
                        הקודם
                      </button>
                    ) : (
                      <button type="button" className="nbw-btn nbw-dark" onClick={() => gt()}>
                        ביטול
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      className="nbw-btn nbw-dark"
                      onClick={() => {
                        (setTried(false), setStep(step - 1));
                      }}
                    >
                      הקודם
                    </button>
                  )}
                  <button type="button" className="nbw-btn nbw-light" onClick={() => onSaveDraft(built())}>
                    שמירת טיוטה
                  </button>
                  {step === 4 && (
                    <button type="button" className="nbw-btn nbw-light" onClick={() => setForm(true)}>
                      צפייה בטופס
                    </button>
                  )}
                </div>
              )));
  let mt =
      N === 'topic' ? (
        <NbwPickLayerView
          title="סיווג"
          sub=""
          size={[386, 565]}
          fit
          className="is-topic"
          onClose={() => ee(null)}
        >
          {helper_2(y.dept).map((e) => (
            <button
              key={e.name}
              type="button"
              className={'nbw-topic' + (y.topic === e.name ? ' is-on' : '')}
              onClick={() => {
                (set({
                  topic: e.name,
                }),
                  ee(null));
              }}
            >
              <strong>{e.name}</strong>
              <span>{e.info}</span>
            </button>
          ))}
          <div className="nbw-topic nbw-topic-other is-on">
            <strong>אחר</strong>
            <NbwOtherRowView
              value={info}
              placeholder="סיווג אחר, בכמה מילים"
              onChange={P}
              onConfirm={() => {
                (set({
                  topic: info.trim(),
                }),
                  ee(null));
              }}
            />
          </div>
        </NbwPickLayerView>
      ) : N === 'actions' ? (
        <NbwPickLayerView
          title="מה נדרש?"
          sub="ניתן לבחור יותר מפעולה אחת"
          size={[440, 678]}
          hug
          onClose={() => ee(null)}
          footer={
            <footer className="nbw-pick-foot">
              <button
                type="button"
                className="nbw-pick-ok"
                disabled={!(y.actions.length + +!!y.other.trim())}
                onClick={() => ee(null)}
              >
                אישור
              </button>
              <span>
                {'נבחרו '}
                {y.actions.length + +!!y.other.trim()}
              </span>
            </footer>
          }
        >
          {Ne.map((e) => {
            let t = y.actions.includes(e.name);
            return (
              <label key={e.name} className={'nbw-act' + (t ? ' is-on' : '')}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={t}
                  onChange={() =>
                    set({
                      actions: t ? y.actions.filter((t) => t !== e.name) : [...y.actions, e.name],
                    })
                  }
                />
                <i className="nbw-act-check" aria-hidden="true" />
                <span>
                  <strong>{ai(e.name)}</strong>
                  <small>{e.info}</small>
                </span>
              </label>
            );
          })}
          <div className={'nbw-act nbw-act-other' + (F === 'off' ? '' : ' is-on')}>
            {F === 'done' && (
              <span className="nbw-act-tools">
                <button
                  type="button"
                  aria-label="מחיקת הפעולה האחרת"
                  onClick={() => {
                    (set({
                      other: '',
                    }),
                      re(''),
                      ne('off'));
                  }}
                >
                  <Glyph_41 />
                </button>
                <button type="button" aria-label="עריכת הפעולה האחרת" onClick={() => ne('edit')}>
                  <Glyph_40 />
                </button>
              </span>
            )}
            <button
              type="button"
              className="nbw-act-other-head"
              onClick={() => {
                F === 'off'
                  ? ne('edit')
                  : (set({
                      other: '',
                    }),
                    re(''),
                    ne('off'));
              }}
              aria-pressed={F !== 'off'}
            >
              <i className="nbw-act-check" aria-hidden="true" />
              <span>
                <strong>אחר</strong>
                {F === 'done' && <small>{y.other}</small>}
              </span>
            </button>
            {F === 'edit' && (
              <NbwOtherRowView
                value={z}
                placeholder="פעולה אחרת, בכמה מילים"
                onChange={re}
                onConfirm={() => {
                  (set({
                    other: z.trim(),
                  }),
                    ne('done'));
                }}
              />
            )}
          </div>
        </NbwPickLayerView>
      ) : null,
    ht =
      step !== 'sent' && step !== 'next' && JSON.stringify(y) !== JSON.stringify(fromBrief(draft, existing)),
    gt = () => {
      ht && !activeEdit ? H(true) : onClose();
    },
    _t = V ? (
      <NbwBackdropView
        title="לשמור את הבריף בטיוטות?"
        size="S"
        text={
          _e
            ? 'הפרטים יישמרו, ותוכלי להמשיך מאותה נקודה מתוך "טיוטות".'
            : 'הפרטים יישמרו, ותוכל להמשיך מאותה נקודה מתוך "טיוטות".'
        }
        onClose={() => H(false)}
        actions={[
          {
            label: 'שמירה בטיוטות',
            primary: true,
            onClick: () => {
              (H(false), onSaveDraft(built()));
            },
          },
          {
            label: 'יציאה בלי לשמור',
            onClick: () => {
              (H(false), onClose());
            },
          },
          {
            label: 'חזרה לבריף',
            onClick: () => H(false),
          },
        ]}
      />
    ) : ae ? (
      <NbwBackdropView
        title="לחזור להתחלה?"
        text={
          _e
            ? 'מה שמילאת כאן לא יישמר, ותחזרי לבחירה "איך תרצי להמשיך?".'
            : 'מה שמילאת כאן לא יישמר, ותחזור לבחירה "איך תרצה להמשיך?".'
        }
        onClose={() => oe(false)}
        actions={[
          {
            label: 'חזרה להתחלה',
            primary: true,
            onClick: () => {
              (oe(false), onRestart?.());
            },
          },
          {
            label: 'חזרה לבריף',
            onClick: () => oe(false),
          },
        ]}
      />
    ) : null;
  return (
    helper_121(
      ie,
      () => {
        form ? onClose() : gt();
      },
      step !== 'sent',
    ),
    (
      <div
        ref={ie}
        className="nbw-backdrop"
        dir="rtl"
        lang="he"
        onPointerDown={(e) => {
          e.target === e.currentTarget && (form ? onClose() : gt());
        }}
      >
        <div
          className={
            'nbw-card' +
            (!C && !form && !activeEdit ? ' nbw-wz' : '') +
            (C ? ' nbw-form' : '') +
            (activeEdit ? ' nbw-active-edit' : '') +
            (g ? ' nbw-based' : '') +
            (form ? ' is-view' : '') +
            (step === 'sent' || step === 'next' ? ' nbw-center' : '') +
            (step === 'next' ? ' nbw-menu' : '')
          }
          role="dialog"
          aria-modal="true"
          aria-label={form ? 'טופס הבריף' : activeEdit ? 'עריכת בריף פעיל' : 'פתיחת בריף חדש'}
        >
          {form || step === 'next' ? <WizardToolsV2 onClose={onClose} /> : tools}
          {step !== 'sent' && step !== 'next' && <header className="nbw-head">{header}</header>}
          {body}
          {actions}
          {mt}
          {_t}
          {ke && (
            <div className="nbw-share-menu tas-menu asm-menu" role="menu" aria-label="תקציבאות בבריף">
              <p className="asm-head">תקציבאות בבריף</p>
              <div className="asm-row">
                <span className="asm-name">
                  {accountName}
                  {' · מובילה'}
                </span>
              </div>
              {De.map((e) => (
                <div key={e} className="asm-row">
                  <span className="asm-name">
                    {USERS[e]?.full || e}
                    {' · שותפה'}
                  </span>
                  <button
                    type="button"
                    className="asm-x"
                    aria-label={'הסרת ' + (USERS[e]?.full || '')}
                    onClick={() => Oe((t) => t.filter((t) => t !== e))}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path
                        d="M1.5 1.5l7 7M8.5 1.5l-7 7"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              ))}
              {je.filter((e) => !De.includes(e)).length > 0 && (
                <i className="asm-divider" aria-hidden="true" />
              )}
              {je
                .filter((e) => !De.includes(e))
                .map((e) => (
                  <div key={e} className="asm-row">
                    <span className="asm-name">{USERS[e]?.full || e}</span>
                    <button
                      type="button"
                      className="asm-add"
                      aria-label={'צירוף ' + (USERS[e]?.full || '') + ' כשותפה'}
                      onClick={() => Oe((t) => [...t, e])}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <path
                          d="M6 1v10M1 6h10"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
            </div>
          )}
          {Te && (
            <NbwBackdropView
              title={(USERS[Te]?.full || '') + ' לא זמינה עד ' + (trafficAway[Te] || '')}
              text={
                'הבריף יטופל כשתחזור. אם הוא דחוף, אפשר להעביר אותו ל' +
                (USERS[we(Te) || '']?.full || '') +
                '.'
              }
              onClose={() => Ee(null)}
              actions={[
                {
                  label: 'הבנתי',
                  primary: true,
                  onClick: () => Ee(null),
                },
                {
                  label: 'העברה ל' + (USERS[we(Te) || '']?.name || '').split(' ')[0],
                  onClick: () => {
                    let e = we(Te);
                    (e &&
                      set({
                        traffic: e,
                      }),
                      Ee(null));
                  },
                },
              ]}
            />
          )}
          {dup && (
            <div className="nbw-overlay">
              <div className="nbw-pop nbw-n2">
                <button
                  type="button"
                  className="nbw-x nbw-pop-x"
                  aria-label="סגירה"
                  onClick={() => setDup(null)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  >
                    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                  </svg>
                </button>
                <header className="n2-head">
                  <h3>כבר קיים בריף תחת מספר זה</h3>
                  <p className="nbw-pop-sub">אפשר להוסיף בריף מקושר, והפרטים הבסיסיים ימולאו אוטומטית</p>
                </header>
                <section className="n2-sec">
                  <p className="n2-cap">{mixed(`פרטי בריף מס. ${y.briefNumber}`)}</p>
                  <dl className="n2-box">
                    <div>
                      <dt>לקוח:</dt>
                      <dd>{dup[0].client}</dd>
                    </div>
                    <div>
                      <dt>נושא:</dt>
                      <dd>{mixed(dup[0].title)}</dd>
                    </div>
                    {dup[0].topic && (
                      <div>
                        <dt>סיווג:</dt>
                        <dd>{dup[0].topic}</dd>
                      </div>
                    )}
                    <div>
                      <dt>{isFemaleName(USERS[briefAccount(dup[0])].full) ? 'תקציבאית:' : 'תקציבאי:'}</dt>
                      <dd>{USERS[briefAccount(dup[0])].full}</dd>
                    </div>
                  </dl>
                </section>
                <section className="n2-sec">
                  <p className="n2-cap">בריפים קיימים במספר:</p>
                  {dup.map((b) => {
                    let t = rowMeta(b),
                      n =
                        ['completed', 'closed'].includes(b.stage) || b.work === 'done'
                          ? ['done', 'הסתיים']
                          : b.work === 'working'
                            ? ['working', 'בעבודה']
                            : ['waiting', 'בהמתנה'];
                    return (
                      <div key={b.id} className="nbw-pop-row n2-row" data-st={n[0]}>
                        <span>{ai(t.dept + ' · ' + t.action)}</span>
                        <i className="n2-chip">{n[1]}</i>
                      </div>
                    );
                  })}
                </section>
                <div className="nbw-actions nbw-start">
                  <button
                    type="button"
                    className="nbw-btn nbw-primary"
                    onClick={() => {
                      let e = dup[0];
                      (set({
                        client: clients.includes(e.client) ? e.client : y.client,
                        title: e.title,
                        topic: e.topic || rowTopic(e),
                        background: y.background || e.background,
                      }),
                        setDup(null),
                        setTried(false),
                        setStep(2));
                    }}
                  >
                    הוספת בריף מקושר
                  </button>
                  <button type="button" className="nbw-btn nbw-light" onClick={() => setDup(null)}>
                    ביטול
                  </button>
                </div>
              </div>
            </div>
          )}
          {j && y.dept && (
            <div
              className="nbw-overlay"
              onPointerDown={(e) => {
                e.target === e.currentTarget && setInfo(false);
              }}
            >
              <div className="nbw-pop nbw-info-pop">
                <button
                  type="button"
                  className="nbw-x nbw-pop-x"
                  aria-label="סגירה"
                  onClick={() => setInfo(false)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  >
                    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                  </svg>
                </button>
                <h4>
                  {'פעולות · '}
                  {ai(helper_3(y.dept, y.studioKind))}
                </h4>
                {Ne.map((e) => (
                  <div key={e.name} className="nbw-info-row">
                    <strong>{ai(e.name)}</strong>
                    <span>{ai(e.info)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  );
}

export function rowTopic(b) {
  return /קמפיין/.test(b.title) ? 'קמפיין' : /מבצע|מהלך/.test(b.title) ? 'מהלך' : 'אלמנטים בודדים';
}

export function fromBrief(b, existing) {
  let n = fresh(b);
  if (!existing) return n;
  let dept = b.rowDept || rowMeta(b).dept,
    roles = [],
    tasks = {};
  for (let t of DEPT_ROLES[dept])
    b.roles.includes(t.role) &&
      !roles.some((e) => LABEL_ROLE[e] === t.role) &&
      (roles.push(t.label), (tasks[t.label] = b.roleTasks[t.role] || b.task || ''));
  let catalog = ACTIONS[dept],
    acts = (b.actions || (b.stage === 'draft' ? [] : [rowMeta(b).action])).map(
      (e) => catalog.find((t) => t.short === e)?.name || e,
    );
  return {
    ...n,
    briefNumber: n.briefNumber || (b.stage === 'draft' ? '' : displayBriefNumber(b)),
    dept: dept,
    topic: b.topic || rowTopic(b),
    deadline: b.noDeadline ? '' : b.deadline,
    roles: roles,
    tasks: tasks,
    actions: acts.filter((e) => catalog.some((t) => t.name === e)),
    other: acts.filter((e) => !catalog.some((t) => t.name === e)).join(', '),
  };
}

export function Section({ n: e, title: t, note: note, req: req, tool, children: children }) {
  return (
    <section className="nbw-section">
      <h3 className={tool ? 'rf-sec-h' : void 0}>
        <span className="nbw-sec-title">
          <span className="nbw-sec-n bv2-num">{e}</span>
          {' · '}
          {t}
          {req && <b>{' *'}</b>}
          {note && (
            <span className="naw-info" data-icontip={note} data-icontip-long="">
              <InfoSoft />
            </span>
          )}
        </span>
        {tool}
      </h3>
      {children}
    </section>
  );
}

export function Field({ label: e, req: req, children: children }) {
  return (
    <div className="nbw-field">
      <span className="nbw-label">
        {e}
        {req && <b>{' *'}</b>}
      </span>
      {children}
    </div>
  );
}

export const linkFn = (e) => e.kind || (e.link ? 'link' : 'file');

export const value_53 = {
  figma: ['פריט אחד', 'פריטים'],
  file: ['קובץ אחד', 'קבצים'],
  link: ['קישור אחד', 'קישורים'],
};

export const helper_142 = (e, t) => (t === 1 ? value_53[e][0] : `${t} ${value_53[e][1]}`);
