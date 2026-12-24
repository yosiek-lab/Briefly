// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useRef, useEffect, useState, useSyncExternalStore, useMemo, useLayoutEffect, Fragment } from 'react';
import { createPortal } from 'react-dom';
import {
  linkFn,
  helper_142,
  InfoSoft,
  resizeFn,
  LABEL_ROLE,
  Field,
  NbwDropView,
  Section,
  helper_141,
  NbwPickLayerView,
  Glyph_41,
  Glyph_40,
  NbwOtherRowView,
} from '@/components/brief-wizard-v2';
import { mixed } from '@/components/v2/MixedText';
import {
  HandoverCard,
  NbwBackdropView_3,
  NbwLaunchView,
  NbwBackdropView,
  Glyph_32,
  Glyph_31,
  helper_118,
  NbwBackdropView_2,
  value_65,
  RecoveredView_2,
  Glyph_48,
  Glyph_49,
  Glyph_51,
  Glyph_50,
  RecoveredView_3,
  helper_140,
} from '@/app/page';
import { loadSummaryDraft, saveSummaryDraft, clearSummaryDraft } from '@/lib/summary-drafts';
import {
  isFemaleName,
  CvFileIconView,
  CvFileIconView_2,
  helper_40,
  USERS,
  addressesAsFemale,
  briefAccount,
  helper_55,
  NON_APPROVAL_ROLES,
  helper_30,
  userActive,
  memberUser,
  helper_53,
  helper_54,
  helper_29,
  value_22,
  departmentMembers,
  memberBriefs,
  displayBriefNumber,
  briefTraffic,
  memberStatus,
  helper_28,
  deadlineText,
  helper_86,
  helper_60,
  helper_92,
  helper_89,
  helper_90,
  resolveMessageFor_2,
  isWeekendDate,
  draftFn_2,
  TRAFFICS,
} from '@/lib/briefly';
import { WizardToolsV2, CalendarV2, ChevronDownV2 } from '@/components/wizard-tools-v2';
import { rowMeta, helper_6 } from '@/lib/row-meta';
import { first, helper_150, RecoveredView } from '@/components/task-wizard';
import {
  value_5,
  PLAN_DAYS,
  planDay,
  memberQueue,
  dateForPlanDay,
  helper_8,
  memberPlanDay,
  memberPlanDate,
} from '@/lib/work-planning';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { UserAvatar } from '@/components/user-avatar';
import { SwapIcon, NonScalingStrokeGlyph, Glyph_5 } from '@/components/v2/icons';
import { Fragment as Fragment_jsxruntimets } from '@/lib/jsx-digits/jsx-runtime';
import { DeadlinePicker } from '@/components/deadline-picker';
import { ACTIONS, DEPT_ROLES } from '@/lib/actions-catalog';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export const Info = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3.5 5.5h13M7.5 5.5V4a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 12.5 4v1.5M15 5.5l-.7 10a1.5 1.5 0 0 1-1.5 1.4H7.2a1.5 1.5 0 0 1-1.5-1.4L5 5.5M8.5 9v4.5M11.5 9v4.5" />
  </svg>
);

export const Spark = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="7.5" stroke="#666" />
    <path
      d="M9.64863 6.34841H8.3113V3.67626H9.64863C10.3869 3.67626 10.986 4.27474 10.986 5.01233C10.9849 5.74993 10.3869 6.34841 9.64863 6.34841Z"
      fill="#666"
    />
    <path
      d="M8.32249 9.24955H6.98516C6.24688 9.24955 5.64784 8.65107 5.64784 7.91348C5.64784 7.17588 6.24688 6.5774 6.98516 6.5774H8.32249V9.24955Z"
      fill="#666"
    />
    <path
      d="M9.83132 9.23483C9.09303 9.23483 8.49399 8.63635 8.49399 7.89875C8.49399 7.16116 9.09303 6.56268 9.83132 6.56268C10.5696 6.56268 11.1686 7.16116 11.1686 7.89875C11.1676 8.63635 10.5696 9.23483 9.83132 9.23483Z"
      fill="#666"
    />
    <path
      d="M8.32249 6.34811H6.98516C6.24688 6.34811 5.64784 5.74963 5.64784 5.01203C5.64784 4.27444 6.24688 3.67596 6.98516 3.67596H8.32249V6.34811Z"
      fill="#666"
    />
    <path
      d="M6.98516 12.1496C6.24688 12.1496 5.64784 11.5512 5.64784 10.8136C5.64784 10.076 6.24688 9.47749 6.98516 9.47749H8.32249V10.8136C8.32249 11.5512 7.72345 12.1496 6.98516 12.1496Z"
      fill="#666"
    />
  </svg>
);

export const Glyph_42 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M4 5.27273V10.6667C4 12.8758 5.79086 14.6667 8 14.6667C10.2091 14.6667 12 12.8758 12 10.6667V4C12 2.52724 10.8061 1.33334 9.33333 1.33334C7.8606 1.33334 6.66667 2.52724 6.66667 4V10.1212C6.66667 10.8576 7.2636 11.4545 8 11.4545C8.7364 11.4545 9.33333 10.8576 9.33333 10.1212V5.33334"
      stroke="#666"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const C4ChipLinkView = () => (
  <span className="c4-chip-link" aria-hidden="true">
    <svg width="13" height="13" viewBox="0 0 13.0025 12.9999" fill="none">
      <path
        d="M2.4143 6.14907L1.41779 7.14559C0.19407 8.36931 0.19407 10.3584 1.41779 11.5821C2.64151 12.8058 4.63057 12.8058 5.85429 11.5821L8.19409 9.24225C9.41781 8.01854 9.41781 6.0295 8.19409 4.80577C7.93899 4.55066 7.652 4.35136 7.34906 4.19989"
        stroke="#666"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5324 6.9066L11.5847 5.85427C12.8084 4.63056 12.8084 2.64151 11.5847 1.41779C10.361 0.19407 8.37196 0.19407 7.14825 1.41779L4.80842 3.7576C3.58469 4.98133 3.58469 6.97037 4.80842 8.19409C5.12333 8.50899 5.49403 8.74417 5.88466 8.89962"
        stroke="#666"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

export const Glyph_43 = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
    <path d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5" stroke="#999" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Glyph_44 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      transform="translate(.19 2.25)"
      d="M9.86795 3.68932C5.6562 3.68932 1.92844 6.93309 0.600042 10.8977C3.27744 8.91024 6.5212 7.80839 9.86795 7.80839V10.8977L15.0168 5.74885L9.86795 0.600018V3.68932Z"
      stroke="#666"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Glyph_45 = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <g
      transform="translate(1.32 .22)"
      stroke="#666"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6.68372 0.625V11.0896" />
      <path d="M1.94282 6.68372L6.68325 11.4242L11.4237 6.68372" />
      <path d="M0.625 14.9452H12.742" />
    </g>
  </svg>
);

export function helper_143(e) {
  e.forEach((e, t) =>
    window.setTimeout(() => {
      let t = document.createElement('a'),
        n = '';
      (e.own
        ? (t.href = n = URL.createObjectURL(e.own))
        : e.url
          ? (t.href = e.url)
          : (t.href = n =
              URL.createObjectURL(
                new Blob(['Briefly · ' + e.name], {
                  type: 'application/octet-stream',
                }),
              )),
        (t.download = e.name),
        document.body.appendChild(t),
        t.click(),
        t.remove(),
        n && window.setTimeout(() => URL.revokeObjectURL(n), 4e3));
    }, t * 250),
  );
}

export const value_54 = {
  figma: Spark,
  file: Glyph_42,
  link: C4ChipLinkView,
};

export const figmaValue = ['figma', 'file', 'link'];

export const helper_144 = (e) =>
  figmaValue.map((t) => [t, e.filter((e) => linkFn(e) === t)]).filter(([, e]) => e.length);

export function C4ChipsView({ files, onRemove, onOpen, onShare, onDownload, onMenu }) {
  return files.length ? (
    <div className={'c4-chips' + (onRemove ? ' is-compose' : '')}>
      {helper_144(files).map(([e, o]) => {
        let s = value_54[e],
          c = helper_142(e, o.length);
        if (onRemove)
          return (
            <span key={e} className="c4-chip">
              <button
                type="button"
                className="c4-chip-x"
                aria-label={'הסרת ' + c}
                onClick={() => onRemove(e)}
              >
                <Glyph_43 />
              </button>
              <span className="c4-chip-main">
                <span>{mixed(c)}</span>
                {__jsx(s, {})}
              </span>
            </span>
          );
        let l = (
          <button
            key={e}
            type="button"
            className="c4-chip"
            aria-label={'צפייה ב' + c}
            onClick={(t) => onOpen?.(e, t.currentTarget)}
            onContextMenu={
              e === 'file' && onMenu
                ? (e) => {
                    (e.preventDefault(),
                      onMenu(o, {
                        x: e.clientX,
                        y: e.clientY,
                      }));
                  }
                : void 0
            }
          >
            <span className="c4-chip-main">
              <span>{mixed(c)}</span>
              {__jsx(s, {})}
            </span>
          </button>
        );
        if (e !== 'file' || (!onShare && !onDownload)) return l;
        let u = o.length > 1;
        return (
          <span key={e} className="c4-chip-wrap">
            {l}
            <span className="c4-chip-tools">
              {onDownload && (
                <button
                  type="button"
                  className="c4-chip-tool"
                  aria-label={u ? 'הורדת הכל' : 'הורדה'}
                  data-icontip={u ? 'הורדת הכל' : 'הורדה'}
                  onClick={() => onDownload(o)}
                >
                  <Glyph_45 />
                </button>
              )}
              {onShare && (
                <button
                  type="button"
                  className="c4-chip-tool"
                  aria-label={u ? 'העברת הקבצים' : 'העברה'}
                  data-icontip="העברה"
                  onClick={(e) => onShare(o, e.currentTarget)}
                >
                  <Glyph_44 />
                </button>
              )}
            </span>
          </span>
        );
      })}
    </div>
  ) : null;
}

export function C4AttachMenuView({ anchor, onPick, onClose }) {
  let r = useRef(null);
  return (
    useEffect(() => {
      let e = (e) => {
          !r.current?.contains(e.target) && !e.target.closest?.('.c4-attach') && onClose();
        },
        t = (e) => {
          e.key === 'Escape' && onClose();
        };
      return (
        document.addEventListener('pointerdown', e, true),
        document.addEventListener('keydown', t),
        () => {
          (document.removeEventListener('pointerdown', e, true), document.removeEventListener('keydown', t));
        }
      );
    }, [onClose]),
    createPortal(
      <div
        ref={r}
        className="c4-attach-menu"
        role="menu"
        dir="rtl"
        lang="he"
        style={{
          left: Math.round(anchor.left + anchor.width / 2 - 85),
          bottom: Math.round(window.innerHeight - anchor.top + 6),
        }}
      >
        {[
          ['אלמנט מפיגמה', 'figma'],
          ['קובץ מהמחשב', 'file'],
          ['קישור לתיקיה', 'folder'],
          ['קישור', 'link'],
        ].map(([e, r]) => (
          <button
            key={r}
            type="button"
            role="menuitem"
            onClick={() => {
              (onClose(), onPick(r));
            }}
          >
            {e}
          </button>
        ))}
      </div>,
      document.body,
    )
  );
}

export function C4LinkPopView({ placeholder, onAdd, onClose }) {
  let [r, i] = useState(''),
    a = useRef(null);
  useEffect(() => {
    let e = (e) => {
      a.current?.contains(e.target) || onClose();
    };
    return (
      document.addEventListener('pointerdown', e, true),
      () => document.removeEventListener('pointerdown', e, true)
    );
  }, [onClose]);
  let o = /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}/.test(r.trim()) || /^\\\\|^[a-z]:\\/i.test(r.trim());
  return (
    <div ref={a} className="c4-link-pop" dir="rtl" lang="he">
      <div
        className="c4-link-field"
        onKeyDown={(e) => {
          (e.key === 'Escape' && (e.stopPropagation(), onClose()),
            e.key === 'Enter' && (e.preventDefault(), e.stopPropagation(), o && onAdd(r.trim())));
        }}
      >
        <input
          autoFocus
          dir="ltr"
          value={r}
          placeholder={placeholder}
          onChange={(e) => i(e.target.value)}
          aria-label={placeholder}
        />
        <button type="button" className="c4-link-add" disabled={!o} onClick={() => o && onAdd(r.trim())}>
          הוספה
        </button>
      </div>
    </div>
  );
}

export function c4AttachMenuFn(e) {
  let [t, n] = useState(null),
    [r, i] = useState(null),
    [a, o] = useState(null),
    [s, c] = useState(null);
  return (
    useEffect(() => {
      if (!s) return;
      let e = (e) => {
        e.target.closest?.('.c4-attach-list') || c(null);
      };
      return (
        document.addEventListener('pointerdown', e, true),
        () => document.removeEventListener('pointerdown', e, true)
      );
    }, [s]),
    {
      open: (t, r, i) => {
        let a = t.filter((e) => linkFn(e) === r);
        if (r === 'figma' && e && a.some((e) => e.img)) {
          o(a.filter((e) => e.img));
          return;
        }
        if (r === 'file') {
          n(
            a.map((e, t) => ({
              key: e.name + t,
              name: e.name,
              size: e.size || 24e4,
              url: e.url,
              own: e.own,
            })),
          );
          return;
        }
        if (a.length === 1 && a[0].url) {
          window.open(a[0].url, '_blank', 'noopener');
          return;
        }
        c({
          items: a,
          anchor: i.getBoundingClientRect(),
        });
      },
      select: (e, t) => {
        (i({
          files: e,
          onPick: t,
        }),
          n(
            e.map((e, t) => ({
              key: String(t),
              name: e.name,
              size: e.size || 24e4,
              url: e.url,
              own: e.own,
            })),
          ));
      },
      ui: (
        <>
          {a && e && (
            <HandoverCard
              head={e}
              items={a.map((e) => ({
                url: e.url || '',
                caption: e.caption || '',
                img: e.img,
                frame: e.frame || e.name,
              }))}
              onClose={() => o(null)}
            />
          )}
          {t && (
            <NbwBackdropView_3
              files={t}
              start={r || t.length !== 1 ? null : 0}
              onClose={() => {
                (n(null), i(null));
              }}
              select={
                r
                  ? {
                      onDone: (e, t) => {
                        let n = r;
                        n.onPick(e.map((e) => n.files[Number(e)]).filter(Boolean), t);
                      },
                    }
                  : void 0
              }
            />
          )}
          {s &&
            createPortal(
              <div
                className="c4-attach-menu c4-attach-list"
                role="menu"
                dir="rtl"
                lang="he"
                style={{
                  left: Math.round(s.anchor.left),
                  top: Math.round(s.anchor.bottom + 6),
                }}
              >
                {s.items.map((e, t) => (
                  <button
                    key={t}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      (c(null), e.url && window.open(e.url, '_blank', 'noopener'));
                    }}
                  >
                    <bdi dir="ltr">{e.name}</bdi>
                  </button>
                ))}
              </div>,
              document.body,
            )}
        </>
      ),
      close: () => {
        (n(null), i(null));
      },
    }
  );
}

export const NsfFigmaIconView = () => (
  <svg
    className="nsf-figma-icon"
    width="20"
    height="20"
    viewBox="0.75 0.75 20 20"
    fill="none"
    aria-hidden="true"
    style={{
      overflow: 'visible',
    }}
  >
    <path
      d="M10.75 20.75C16.2728 20.75 20.75 16.2728 20.75 10.75C20.75 5.22715 16.2728 0.75 10.75 0.75C5.22715 0.75 0.75 5.22715 0.75 10.75C0.75 16.2728 5.22715 20.75 10.75 20.75Z"
      stroke="#666"
      strokeWidth="1.5"
    />
    <path
      fill="#666"
      d="M12.8064 8.68442H11.1348V5.34424H12.8064C13.7293 5.34424 14.4781 6.09234 14.4781 7.01433C14.4768 7.93632 13.7293 8.68442 12.8064 8.68442Z"
    />
    <path
      fill="#666"
      d="M11.1343 12.3104H9.46267C8.53982 12.3104 7.79102 11.5623 7.79102 10.6403C7.79102 9.71832 8.53982 8.97021 9.46267 8.97021H11.1343V12.3104Z"
    />
    <path
      fill="#666"
      d="M13.0369 12.2928C12.114 12.2928 11.3652 11.5447 11.3652 10.6227C11.3652 9.70074 12.114 8.95264 13.0369 8.95264C13.9597 8.95264 14.7086 9.70074 14.7086 10.6227C14.7073 11.5447 13.9597 12.2928 13.0369 12.2928Z"
    />
    <path
      fill="#666"
      d="M11.1343 8.68442H9.46267C8.53982 8.68442 7.79102 7.93632 7.79102 7.01433C7.79102 6.09234 8.53982 5.34424 9.46267 5.34424H11.1343V8.68442Z"
    />
    <path
      fill="#666"
      d="M9.46267 15.9359C8.53982 15.9359 7.79102 15.1878 7.79102 14.2658C7.79102 13.3438 8.53982 12.5957 9.46267 12.5957H11.1343V14.2658C11.1343 15.1878 10.3855 15.9359 9.46267 15.9359Z"
    />
  </svg>
);

export const NsfPlusIconView = () => (
  <svg className="nsf-plus-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="9" stroke="#666" strokeWidth="1.5" />
    <rect x="9.25" y="6" width="1.5" height="8" rx=".75" fill="#666" />
    <rect x="6" y="9.25" width="8" height="1.5" rx=".75" fill="#666" />
  </svg>
);

export const NsfClipView = () => (
  <svg className="nsf-clip" width="24" height="24" viewBox="1 1 24 24" fill="none" aria-hidden="true">
    <path
      d="M6.47998 8.54197V17.2802C6.47998 20.859 9.38117 23.7602 12.96 23.7602C16.5388 23.7602 19.44 20.859 19.44 17.2802V6.48016C19.44 4.09429 17.5058 2.16016 15.12 2.16016C12.7342 2.16016 10.8 4.09429 10.8 6.48016V16.3965C10.8 17.5895 11.767 18.5565 12.96 18.5565C14.1529 18.5565 15.12 17.5895 15.12 16.3965V8.64016"
      stroke="#666"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function NbwCheckView({
  previous,
  figmaLink,
  draftKey,
  briefTitle,
  briefNumber,
  client,
  logo,
  round = 1,
  folderLink,
  sub,
  author,
  accountName,
  trafficName,
  trafficId,
  approver,
  approvers,
  others,
  worksInFigma = true,
  onCancel,
  onSend,
  onDone,
}) {
  let S = (draftKey ? loadSummaryDraft(draftKey) : null) || previous || null,
    [C, w] = useState(S?.note || ''),
    [T, E] = useState(S?.performed || ''),
    [D, O] = useState(S?.figma || ''),
    [A, j] = useState(S?.links || ''),
    [M, N] = useState(!!S?.folder),
    [ee, te] = useState(S?.info || []),
    [P, F] = useState(''),
    [ne, z] = useState(false),
    [re, V] = useState(''),
    H = !!(folderLink || P),
    [ie, ae] = useState(S?.files || []),
    oe = useRef(null),
    [se, ce] = useState(S?.items || []),
    [le, ue] = useState(null),
    [de, U] = useState(1),
    fe = useRef(null),
    [W, pe] = useState(false),
    [me, he] = useState('form'),
    [ge, _e] = useState(false),
    ve = useRef(null),
    ye = useRef(onDone);
  ye.current = onDone;
  let [be, xe] = useState('');
  (useEffect(
    () => () => {
      ve.current && clearTimeout(ve.current);
    },
    [],
  ),
    useEffect(() => {
      draftKey &&
        me === 'form' &&
        saveSummaryDraft(draftKey, {
          note: C,
          performed: T,
          figma: D,
          links: A,
          folder: M,
          info: ee,
          files: ie,
          items: se,
        });
    }, [draftKey, me, C, T, D, A, M, ee, ie, se]));
  let Se = (e) => e.split(' ')[0],
    G = Se(accountName),
    Ce = !!T.trim(),
    we = !worksInFigma || !!D.trim() || se.length > 0,
    Te = !C && !T && !D && !se.length && !ie.length && !A && !M && !ee.length,
    Ee = () => {
      if ((pe(true), !Ce)) {
        U(1);
        return;
      }
      if (!we) return;
      let e = {
        note: C.trim(),
        performed: T.trim(),
        sent: '',
        links: A.split('\n')
          .map((e) => e.trim())
          .filter(Boolean)
          .join('\n'),
        info: [trafficId, ...ee],
        figma: [D.trim(), ...se.map((e) => e.url)].filter((e, t, n) => e && n.indexOf(e) === t).join('\n'),
        folder: M,
        ...(se.length
          ? {
              figmaItems: se,
            }
          : {}),
        ...(ie.length
          ? {
              files: ie.map(({ own, ...t }) => t),
            }
          : {}),
        ...(P && M
          ? {
              folderLink: P,
            }
          : {}),
      };
      if (!onDone) {
        (draftKey && clearSummaryDraft(draftKey),
          he('sent'),
          (ve.current = window.setTimeout(() => onSend(e), 1700)));
        return;
      }
      onSend(e) !== false &&
        (draftKey && clearSummaryDraft(draftKey),
        xe('הודעת הסיום נשלחה' + (approver ? ' לאישור' : '')),
        he('sent'),
        (ve.current = window.setTimeout(() => ye.current?.(), 1700)));
    },
    De = () => {
      (draftKey && clearSummaryDraft(draftKey),
        U(1),
        F(''),
        z(false),
        V(''),
        w(''),
        E(''),
        O(''),
        ce([]),
        ae([]),
        j(''),
        N(false),
        te([]),
        pe(false),
        _e(false));
    },
    Oe = `${trafficName} מהטראפיק ${isFemaleName(trafficName) ? 'מקבלת' : 'מקבל'} עדכון.`,
    ke = approvers && approvers.length > 1 ? approvers : null,
    Ae = approver ? Oe : `ההודעה תגיע ל${accountName} בתיבת ההודעות ותתועד בצ׳אט הבריף. ${Oe}`,
    je = 0,
    Me = () => ++je,
    Ne = () => {
      let e = re.trim();
      /^\\|^[a-z]:\\|^(https?:\/\/)?\S+\.\S+/i.test(e) && (F(e), N(true), z(false), V(''));
    },
    Pe = H ? (
      <label className="nbw-check nsf-folder">
        <input type="checkbox" checked={M} onChange={() => N((e) => !e)} />
        <span>צירוף קישור לתיקיית הבריף בשרת</span>
      </label>
    ) : ne ? (
      <div className="nsf-folder-field">
        <input
          autoFocus
          dir="auto"
          value={re}
          placeholder="הדבקת קישור לתיקיית הבריף בשרת"
          aria-label="קישור לתיקיית הבריף"
          onChange={(e) => V(e.target.value)}
          onKeyDown={(e) => {
            (e.key === 'Enter' && (e.preventDefault(), Ne()),
              e.key === 'Escape' && (e.stopPropagation(), z(false)));
          }}
        />
        <button type="button" disabled={!re.trim()} onClick={Ne}>
          הוספה
        </button>
      </div>
    ) : (
      <button type="button" className="nsf-folder-add" onClick={() => z(true)}>
        <span>צירוף קישור לתיקיית הבריף בשרת</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <g stroke="#666" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1.77832 4.00039C1.77832 3.12039 2.40054 2.40039 3.16104 2.40039H6.34128L7.724 4.16039H12.84C13.6005 4.16039 14.2228 4.88039 14.2228 5.76039V12.0004C14.2228 12.8804 13.6005 13.6004 12.84 13.6004H3.16104C2.40054 13.6004 1.77832 12.8804 1.77832 12.0004V4.00039Z" />
            <path d="M1.77832 6.80078H14.2228" />
          </g>
        </svg>
      </button>
    ),
    Fe = typeof document < 'u' ? document.querySelector('.app-shell') || document.body : null,
    Ie = 0,
    Le = () => ++Ie,
    Re = () => {
      if (!Ce) {
        pe(true);
        return;
      }
      U(2);
    },
    ze = () => {
      figmaLink && window.open(figmaLink, '_blank', 'noopener');
    },
    Be = (
      <button
        type="button"
        className="nsf-figma-plus"
        aria-label="הוספת קישור מפיגמה"
        data-icontip="הוספת קישור מפיגמה"
        onClick={() => ue('edit')}
      >
        <NsfPlusIconView />
      </button>
    ),
    Ve = (
      <button
        type="button"
        className="nsf-figma-open"
        aria-label="פתיחת קובץ הפיגמה של הבריף"
        data-icontip="קובץ הפיגמה של הבריף"
        disabled={!figmaLink}
        onClick={ze}
      >
        <NsfFigmaIconView />
      </button>
    ),
    He = (
      <div
        className="nbw-backdrop nsf"
        dir="rtl"
        lang="he"
        onPointerDown={(e) => {
          e.target === e.currentTarget && me === 'form' && onCancel();
        }}
      >
        <div
          className={'nbw-card nsf-m' + (me === 'sent' ? ' nbw-center' : '')}
          role="dialog"
          aria-modal="true"
          aria-label="הודעת סיום"
        >
          {me === 'sent' ? (
            <NbwLaunchView text={be || 'הודעת הסיום נשלחה' + (approver ? ' לאישור' : '')} />
          ) : (
            <>
              <WizardToolsV2 onClose={onCancel} onReset={() => _e((e) => !e)} resetOff={Te} />
              {ge && (
                <NbwBackdropView
                  title="לאפס את ההודעה?"
                  width={360}
                  text="כל מה שנכתב וצורף בהודעה יימחק."
                  onClose={() => _e(false)}
                  actions={[
                    {
                      label: 'לאפס הודעה',
                      primary: true,
                      onClick: De,
                    },
                    {
                      label: 'לא לאפס',
                      onClick: () => _e(false),
                    },
                  ]}
                />
              )}
              <header className="nsf-head">
                <span className="nsf-logo" aria-hidden="true">
                  {logo ? <img src={'./client-logos/' + logo} alt="" /> : <span>{client.slice(0, 2)}</span>}
                </span>
                <div className="nsf-titles">
                  <h2>הודעת סיום</h2>
                  <p
                    title={[briefNumber ? `מס׳ ${briefNumber}` : client, briefTitle, sub]
                      .filter(Boolean)
                      .join(' · ')}
                  >
                    {mixed(
                      [briefNumber ? `מס׳ ${briefNumber}` : client, briefTitle, sub]
                        .filter(Boolean)
                        .join(' · '),
                    )}
                  </p>
                </div>
              </header>
              <div className="nsf-body">
                {de === 1 ? (
                  <>
                    <section className="nsf-sec">
                      <h3>
                        <span>{mixed(`${Me()} · הודעה ל${G}`)}</span>
                      </h3>
                      <textarea
                        className="nsf-box nsf-area is-note"
                        placeholder={`כמה מילים ל${G}`}
                        value={C}
                        onChange={(e) => w(e.target.value)}
                      />
                    </section>
                    <section className="nsf-sec">
                      <h3>
                        <span>{mixed(`${Me()} · מה בוצע`)}</span>
                        <b>{' *'}</b>
                      </h3>
                      <textarea
                        className={'nsf-box nsf-area' + (W && !Ce ? ' nbw-missing' : '')}
                        placeholder="למשל: שלוש חלופות לכותרת, הנבחרת מסומנת בקובץ."
                        value={T}
                        onChange={(e) => E(e.target.value)}
                      />
                    </section>
                    {others.length > 0 && (
                      <section className="nsf-sec">
                        <h3>
                          <span>{mixed(`${Me()} · מכותבים לידיעה`)}</span>
                        </h3>
                        <div className="nsf-checks-row">
                          {others.map((e) => {
                            let t = ee.includes(e.id);
                            return (
                              <label key={e.id} className="nsf-check">
                                <input
                                  type="checkbox"
                                  checked={t}
                                  onChange={() => te((n) => (t ? n.filter((t) => t !== e.id) : [...n, e.id]))}
                                />
                                <span>
                                  {e.name}
                                  {', '}
                                  {e.role}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </>
                ) : (
                  <>
                    {worksInFigma && (
                      <section className="nsf-sec">
                        <h3 className="nsf-h-info">
                          <span>{mixed(`${Le()} · גרסה בפיגמה`)}</span>
                          <b>{' *'}</b>
                          <span
                            className="naw-info"
                            data-icontip={
                              'לשמור בפיגמה גרסה בשם הסבב (למשל "סבב 02 · 31.10"), להעתיק את הלינק לסקשן "לשליחה" שלך ולהדביק כאן. הגורם המאשר והתקציבאות יפתחו בדיוק את מה שנשלח.'
                            }
                            data-icontip-long=""
                          >
                            <InfoSoft />
                          </span>
                        </h3>
                        {se.length ? (
                          <div className="nsf-box nsf-figma nsf-figma-items">
                            <span className="nsf-figma-text">
                              <b>
                                {se.length === 1
                                  ? 'פריט אחד מקושר לשליחה'
                                  : `${se.length} פריטים מקושרים לשליחה`}
                              </b>
                            </span>
                            <span className="nsf-figma-icons">
                              {M && (
                                <span
                                  className="nsf-figma-folder"
                                  aria-label="תיקיית הבריף בשרת"
                                  data-icontip="תיקיית הבריף בשרת"
                                >
                                  <Glyph_32 />
                                </span>
                              )}
                              <button
                                type="button"
                                aria-label="תצוגה מקדימה"
                                data-icontip="תצוגה מקדימה"
                                onClick={() => ue('view')}
                              >
                                <Glyph_31 />
                              </button>
                              {Ve}
                              {Be}
                            </span>
                          </div>
                        ) : (
                          <label className={'nsf-box nsf-figma' + (W && !we ? ' nbw-missing' : '')}>
                            <input
                              ref={fe}
                              dir="auto"
                              value={D}
                              placeholder="הדבקת לינק לסקשן או לפריים · אפשר כמה לינקים"
                              onChange={(e) => O(e.target.value)}
                            />
                            <span className="nsf-figma-icons">
                              {Ve}
                              {Be}
                            </span>
                          </label>
                        )}
                        {Pe}
                      </section>
                    )}
                    <section className="nsf-sec">
                      <h3>
                        <span>{mixed(`${Le()} · קבצים וקישורים`)}</span>
                      </h3>
                      <div className="nsf-files">
                        <textarea
                          className="nsf-box nsf-area"
                          placeholder="קישור בכל שורה"
                          value={A}
                          onChange={(e) => j(e.target.value)}
                        />
                        <button
                          type="button"
                          className="nsf-clip-btn"
                          aria-label="צירוף קבצים מהמחשב"
                          data-icontip="צירוף קבצים מהמחשב"
                          onClick={() => oe.current?.click()}
                        >
                          <NsfClipView />
                        </button>
                        <input
                          ref={oe}
                          type="file"
                          multiple
                          hidden
                          onChange={(e) => {
                            let t = [...(e.target.files || [])].map((e) => ({
                              name: e.name,
                              size: e.size,
                              kind: 'file',
                              url: URL.createObjectURL(e),
                              own: e,
                            }));
                            (t.length && ae((e) => [...e, ...t]), (e.target.value = ''));
                          }}
                        />
                      </div>
                      {ie.length > 0 && <C4ChipsView files={ie} onRemove={() => ae([])} />}
                      {!worksInFigma && Pe}
                    </section>
                    {approver && (
                      <section className="nsf-sec">
                        <h3>
                          <span>{mixed(`${Le()} · נדרשים לאישור`)}</span>
                        </h3>
                        {ke ? (
                          <div className="nsf-approval">
                            <strong>{`נדרש אישור של ${ke.map((e) => `${e.name}, ${e.roleTitle}`).join(' ושל ')}`}</strong>
                            <span>{`ההודעה תעבור לאישור שניהם לפני שליחה ל${G}`}</span>
                          </div>
                        ) : (
                          <div className="nsf-approval">
                            <strong>{`נדרש אישור של ${approver.name}, ${approver.roleTitle}`}</strong>
                            <span>{`ההודעה תעבור ${/ת$/.test(approver.roleTitle) || isFemaleName(approver.name) ? 'לאישורה' : 'לאישורו'} לפני שליחה ל${G}`}</span>
                          </div>
                        )}
                      </section>
                    )}
                  </>
                )}
              </div>
              <div className="nsf-foot">
                {de === 2 ? <p className="nsf-route">{Ae}</p> : <span />}
                <div className="nsf-buttons">
                  {de === 1 ? (
                    <button type="button" className="nsf-btn is-light" onClick={onCancel}>
                      סגירה
                    </button>
                  ) : (
                    <button type="button" className="nsf-btn is-light" onClick={() => U(1)}>
                      הקודם
                    </button>
                  )}
                  {de === 1 ? (
                    <button type="button" className="nsf-btn is-primary nsf-next" onClick={Re}>
                      הבא
                    </button>
                  ) : (
                    <button type="button" className="nsf-btn is-primary" onClick={Ee}>
                      {ke
                        ? `שליחה לאישור ${ke.map((e) => Se(e.name)).join(' ו')}`
                        : approver
                          ? `שליחה לאישור ${Se(approver.name)}`
                          : `שליחה ל${G}`}
                    </button>
                  )}
                </div>
              </div>
              <span className="nsf-author" aria-hidden>
                {author}
              </span>
            </>
          )}
        </div>
      </div>
    ),
    Ue = {
      logo: logo,
      client: client,
      sub: [briefNumber ? `מס׳ ${briefNumber}` : client, briefTitle, sub.split(' · ')[0]]
        .filter(Boolean)
        .join(' · '),
      version: helper_118(round),
    },
    We =
      le === 'edit' ? (
        <NbwBackdropView_2
          head={Ue}
          initial={se}
          onClose={() => ue(null)}
          onConfirm={(e) => {
            (ce(e), ue(null));
          }}
        />
      ) : le === 'view' ? (
        <HandoverCard head={Ue} items={se} onClose={() => ue(null)} />
      ) : null;
  return (
    <>
      {Fe ? createPortal(He, Fe) : He}
      {We}
    </>
  );
}

export const Glyph_46 = () => (
  <svg
    width="27"
    height="27"
    viewBox="0 0 27 27"
    fill="none"
    stroke="#666"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3.5 8.2c0-1.1.9-2 2-2h4.6l2.2 2.4h9.2c1.1 0 2 .9 2 2v9.6c0 1.1-.9 2-2 2h-16c-1.1 0-2-.9-2-2z" />
    <path d="M3.5 11.6h20" />
  </svg>
);

export const Glyph_47 = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M2.5 2.5L13.5 13.5M13.5 2.5L2.5 13.5" />
  </svg>
);

export function NsfSecView({ data, onClose, onApprove, onChanges, onEdit, onFolder, onReply, host }) {
  let [c, l] = useState(null),
    [u, d] = useState(false),
    [p, m] = useState(false),
    h = 0,
    g = () => ++h,
    _ = (e, t) => (
      <section className="nsf-sec">
        <h3>
          <span>{mixed(`${g()} · ${e}`)}</span>
        </h3>
        {t}
      </section>
    ),
    v = (e) => /\.[a-z0-9]{2,4}$/i.test(e.split(/[?#]/)[0]),
    y = (e) => /^https?:\/\//.test(e) && !v(e),
    b = (e) =>
      y(e) ? e.replace(/^https?:\/\//, '') : decodeURIComponent(e.split(/[?#]/)[0].split('/').pop() || e),
    x = data.figma ? data.figma.split('\n')[0] : '',
    S = host || (typeof document < 'u' ? document.querySelector('.app-shell') || document.body : null),
    C = (
      <div
        className="nbw-backdrop nsf nsv"
        dir="rtl"
        lang="he"
        onPointerDown={(e) => {
          e.target === e.currentTarget && onClose();
        }}
      >
        <div className="nbw-card nsf-m nsv-m" role="dialog" aria-modal="true" aria-label={data.title}>
          <div className="nbw-tools" dir="ltr">
            <button type="button" className="nbw-tool" aria-label="סגירה" title="סגירה" onClick={onClose}>
              <Glyph_47 />
            </button>
          </div>
          <header className="nsf-head">
            <span className="nsf-logo" aria-hidden="true">
              {data.logo ? (
                <img src={'./client-logos/' + data.logo} alt="" />
              ) : (
                <span>{data.client.slice(0, 2)}</span>
              )}
            </span>
            <div className="nsf-titles">
              <h2 title={data.title}>{data.title}</h2>
              <p title={data.sub}>{mixed(data.sub)}</p>
            </div>
          </header>
          <div className="nsf-body">
            {data.note && _(data.noteTitle || 'הודעה', <p className="nsv-box">{mixed(data.note)}</p>)}
            {_('מה בוצע', <p className="nsv-box">{mixed(data.performed)}</p>)}
            {data.figma &&
              _(
                'גרסה בפיגמה',
                <div className="nsv-box nsv-row">
                  <span className="nsv-row-text" title={data.figmaLabel}>
                    {mixed(data.figmaLabel || 'גרסה בפיגמה')}
                  </span>
                  <span className="nsv-row-icons">
                    {data.folder && (
                      <button
                        type="button"
                        className="nsv-ic"
                        aria-label="העתקת הנתיב לתיקיית הבריף"
                        data-icontip="תיקיית הבריף בשרת"
                        onClick={onFolder}
                      >
                        <Glyph_46 />
                      </button>
                    )}
                    <button
                      type="button"
                      className="nsv-ic"
                      aria-label="תצוגה מקדימה"
                      data-icontip={
                        data.figmaItems?.length
                          ? data.figmaItems.length === 1
                            ? 'פריט אחד מקושר לשליחה'
                            : `${data.figmaItems.length} פריטים מקושרים לשליחה`
                          : 'תצוגה מקדימה'
                      }
                      onClick={() =>
                        data.figmaItems?.length ? d(true) : window.open(x, '_blank', 'noopener')
                      }
                    >
                      <Glyph_31 />
                    </button>
                    <a
                      className="nsv-ic"
                      href={x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="פתיחה בפיגמה"
                      data-icontip="פתיחה בפיגמה"
                    >
                      <NsfFigmaIconView />
                    </a>
                  </span>
                </div>,
              )}
            {(data.files.length > 0 || !!data.attached?.length) &&
              _(
                'קבצים וקישורים',
                <div className="nsv-box nsv-row nsv-files">
                  {data.attached?.map((e, t) => (
                    <button
                      key={'a' + t}
                      type="button"
                      className="nsv-file"
                      title={e.name}
                      onClick={() => m(t)}
                    >
                      <CvFileIconView name={e.name} />
                      <span dir="auto">{e.name}</span>
                    </button>
                  ))}
                  {data.files.map((e, t) => (
                    <a
                      key={t}
                      className="nsv-file"
                      href={/^https?:\/\//.test(e) ? e : void 0}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={b(e)}
                    >
                      {y(e) ? <CvFileIconView_2 /> : <CvFileIconView name={b(e)} />}
                      <span dir="auto">{b(e)}</span>
                    </a>
                  ))}
                </div>,
              )}
            {data.approval?.length
              ? _(
                  'אישור',
                  <div className="nsv-box nsv-lines">
                    {data.approval.map((e, t) => (
                      <p key={t} className={t ? 'is-small' : ''}>
                        {mixed(e)}
                      </p>
                    ))}
                  </div>,
                )
              : null}
            {data.informedPeople?.length
              ? _(
                  'מכותבים לידיעה',
                  <div className="nsv-box nsv-people">
                    {data.informedPeople.map((e) => (
                      <span key={e.id} className="nsv-person" title={e.label}>
                        <UserAvatar id={e.id} name={e.name} />
                        <span>{mixed(e.label)}</span>
                      </span>
                    ))}
                  </div>,
                )
              : data.informed.length > 0 &&
                _('מכותבים לידיעה', <p className="nsv-plain">{data.informed.join(' · ')}</p>)}
            {data.changesNote && (
              <section className="nsf-sec">
                <h3>
                  <span>הערות לתיקון</span>
                </h3>
                <p className="nsv-box">{data.changesNote}</p>
              </section>
            )}
            {data.deciding && c !== null && (
              <section className="nsf-sec">
                <h3>
                  <span>מה לתקן?</span>
                </h3>
                <textarea
                  autoFocus
                  className="nsf-box nsf-area"
                  placeholder="מה צריך לתקן או להשלים"
                  value={c}
                  onChange={(e) => l(e.target.value)}
                />
              </section>
            )}
          </div>
          <div className="nsf-foot">
            <p className="nsf-route">{mixed((data.deciding && data.approverRoute) || data.route)}</p>
            <div className="nsf-buttons">
              {data.deciding ? (
                c === null ? (
                  <>
                    {onReply ? (
                      <button type="button" className="nsf-btn is-light" onClick={onReply}>
                        מענה
                      </button>
                    ) : (
                      <button type="button" className="nsf-btn is-light" onClick={() => l('')}>
                        מענה
                      </button>
                    )}
                    <button type="button" className="nsf-btn is-primary" onClick={onApprove}>
                      {data.approveLabel || 'אישור התוצרים'}
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="nsf-btn is-light" onClick={() => l(null)}>
                      ביטול
                    </button>
                    <button
                      type="button"
                      className="nsf-btn is-primary"
                      disabled={!c.trim()}
                      onClick={() => onChanges?.(c)}
                    >
                      שליחת התיקונים
                    </button>
                  </>
                )
              ) : (
                <>
                  {onEdit && (
                    <button type="button" className="nsf-btn is-light" onClick={onClose}>
                      סגירה
                    </button>
                  )}
                  <button type="button" className="nsf-btn is-primary" onClick={onEdit || onClose}>
                    {onEdit ? data.editLabel || 'עדכון ושליחה מחדש' : 'סגירה'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    ),
    w =
      p !== false && data.attached?.length ? (
        <NbwBackdropView_3
          files={data.attached.map((e, t) => ({
            key: e.name + t,
            name: e.name,
            size: e.size || 0,
            url: e.url,
          }))}
          start={p}
          onClose={() => m(false)}
          onCloseAll={onClose}
        />
      ) : null,
    T =
      u && data.figmaItems?.length && data.figmaHead ? (
        <HandoverCard head={data.figmaHead} items={data.figmaItems} onClose={() => d(false)} />
      ) : null;
  return (
    <>
      {S ? createPortal(C, S) : C}
      {T}
      {w}
    </>
  );
}

export let value_55 = new Map();

export const value_56 = new Set();

export function helper_145(e) {
  (e.size === value_55.size && [...e].every(([e, t]) => value_55.get(e) === t)) ||
    ((value_55 = e), value_56.forEach((e) => e()));
}

export const helper_146 = (e) => (
  value_56.add(e),
  () => {
    value_56.delete(e);
  }
);

export function helper_147(e) {
  return useSyncExternalStore(
    helper_146,
    () => value_55.get(e),
    () => void 0,
  );
}

export const first_2 = (e) => (e || '').trim().split(' ')[0];

export const ai_2 = (e) => e.replace(/AI/g, 'AI‏');

export const xExtraValue = 'x:extra';

export const pad_3 = (e) => String(e).padStart(2, '0');

export const absence = (e) => (e === 'חופשה' ? 'בחופש' : e === 'יום צילום' ? 'ביום צילום' : e || 'לא זמין');

export const Clock = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    aria-hidden
  >
    <circle cx="10" cy="10" r="7.5" />
    <path d="M10 6v4l2.5 1.5" />
  </svg>
);

export const NawFigmaIconView = () => (
  <svg
    className="naw-figma-icon"
    width="20"
    height="20"
    viewBox="0.75 0.75 20 20"
    fill="none"
    aria-hidden="true"
    style={{
      overflow: 'visible',
    }}
  >
    <path
      d="M10.75 20.75C16.2728 20.75 20.75 16.2728 20.75 10.75C20.75 5.22715 16.2728 0.75 10.75 0.75C5.22715 0.75 0.75 5.22715 0.75 10.75C0.75 16.2728 5.22715 20.75 10.75 20.75Z"
      stroke="#666"
      strokeWidth="1.5"
      strokeMiterlimit="10"
    />
    <path
      fill="#666"
      d="M12.8064 8.68442H11.1348V5.34424H12.8064C13.7293 5.34424 14.4781 6.09234 14.4781 7.01433C14.4768 7.93632 13.7293 8.68442 12.8064 8.68442Z"
    />
    <path
      fill="#666"
      d="M11.1343 12.3104H9.46267C8.53982 12.3104 7.79102 11.5623 7.79102 10.6403C7.79102 9.71832 8.53982 8.97021 9.46267 8.97021H11.1343V12.3104Z"
    />
    <path
      fill="#666"
      d="M13.0369 12.2928C12.114 12.2928 11.3652 11.5447 11.3652 10.6227C11.3652 9.70074 12.114 8.95264 13.0369 8.95264C13.9597 8.95264 14.7086 9.70074 14.7086 10.6227C14.7073 11.5447 13.9597 12.2928 13.0369 12.2928Z"
    />
    <path
      fill="#666"
      d="M11.1343 8.68442H9.46267C8.53982 8.68442 7.79102 7.93632 7.79102 7.01433C7.79102 6.09234 8.53982 5.34424 9.46267 5.34424H11.1343V8.68442Z"
    />
    <path
      fill="#666"
      d="M9.46267 15.9359C8.53982 15.9359 7.79102 15.1878 7.79102 14.2658C7.79102 13.3438 8.53982 12.5957 9.46267 12.5957H11.1343V14.2658C11.1343 15.1878 10.3855 15.9359 9.46267 15.9359Z"
    />
  </svg>
);

export function AssignWizardV2(props) {
  let {
      brief,
      data: data,
      actor: actor,
      tabs: tabs,
      onClose: onClose,
      onForm,
      onApprove: onApprove,
      onReturn: onReturn,
      onParallel: onParallel,
      onSummary,
      only,
      onLate,
      split: quick,
      swap,
      onSplit,
      swapOnly,
      fromAbsence,
    } = props,
    meName = brief.roundKind,
    b = meName === 'fix',
    x = meName === 'rethink',
    S = helper_40(brief),
    C = brief.carryTeam || {},
    [w, T] = useState([]),
    [E, D] = useState({}),
    [O, A] = useState(false),
    [j, M] = useState(null),
    N = USERS[actor]?.full || '',
    ee = addressesAsFemale(N, actor),
    accName = USERS[briefAccount(brief)]?.full || '',
    meta = rowMeta(brief),
    F = !!meta.quickFix,
    member = (e) => data.members.find((m) => m.id === e),
    nameOf = (e) => member(e)?.name || USERS[e]?.full || '',
    exec = (e) => {
      let t = member(e);
      return t ? helper_55(t.name, t.role) : '';
    },
    V = (e) => !e.approval && !e.informed,
    H = (e) => (e.approval ? 'approval:' + e.role : e.informed ? 'informed:' + e.role : e.role),
    ie = (n) => props.roleLabel(brief.roleLabels?.[first(n.role)] || first(n.role)),
    duty = (e) => (e.approval ? 'לאישור' : e.informed ? 'לידיעה' : 'לביצוע'),
    initial = useMemo(() => {
      let e = brief.trafficDraft;
      if (e)
        return {
          assign: {
            ...e.assign,
          },
          plans: {
            ...e.plans,
          },
        };
      let n = meName
        ? {
            ...brief,
            approverAssignments: {
              ...brief.carryApprovers,
              ...brief.approverAssignments,
            },
            roleApproverAssignments: {
              ...brief.carryRoleApprovers,
              ...brief.roleApproverAssignments,
            },
          }
        : brief;
      return {
        assign: {
          ...(meName ? Object.fromEntries(Object.entries(C).filter(([e]) => brief.roles.includes(e))) : {}),
          ...brief.assignees,
          ...Object.fromEntries(
            Object.entries(n.approverAssignments || {})
              .filter(([e]) => !meName || (brief.approvers || []).includes(e))
              .map(([e, t]) => ['approval:' + e, t]),
          ),
          ...Object.fromEntries(
            Object.entries(brief.informedAssignments || {}).map(([e, t]) => ['informed:' + e, t]),
          ),
          ...Object.fromEntries(
            [...new Set([...brief.roles.map(first), ...brief.roles])].flatMap((e) =>
              (brief.approvers || [])
                .filter((e) => !NON_APPROVAL_ROLES.includes(e))
                .map((t) => ['approval:' + t + '@' + e, helper_30(n, e, t) || ''])
                .filter(([, e]) => e),
            ),
          ),
          ...(brief.extraApprovers?.length || brief.extraInformed?.length
            ? {
                extras: JSON.stringify({
                  approvers: brief.extraApprovers || [],
                  informed: brief.extraInformed || [],
                }),
              }
            : {}),
        },
        plans: {},
      };
    }, []),
    [assign, setAssign] = useState(initial.assign),
    ue = (e) => {
      try {
        let t = JSON.parse(e.extras || '{}');
        return {
          approvers: t.approvers || [],
          informed: t.informed || [],
        };
      } catch {
        return {
          approvers: [],
          informed: [],
        };
      }
    },
    de = useMemo(() => ue(assign), [assign.extras]),
    U = (e) =>
      setAssign((t) => ({
        ...t,
        extras: JSON.stringify(e(ue(t))),
      })),
    fe = brief.baseBriefId ? data.briefs.find((e) => e.id === brief.baseBriefId) : void 0,
    W = (e) =>
      fe
        ? [
            ...new Set(
              [
                ...fe.roles.filter((t) => first(t) === e).map((e) => fe.assignees[e]),
                ...(fe.informed?.includes(e)
                  ? [
                      fe.informedAssignments?.[e],
                      ...(fe.extraInformed || []).filter((t) => t.role === e).map((e) => e.id),
                    ]
                  : []),
              ].filter((e) => !!e && data.members.some((t) => t.id === e && userActive(memberUser(t.id)))),
            ),
          ]
        : [],
    pe = useRef(!fe || !!brief.trafficDraft),
    [me, he] = useState(() => {
      if (!quick || swap) return [];
      let e = tabs.find((e) => !e.approval && !e.informed && first(e.role) === quick);
      if (!e) return [];
      let t = tabs
        .filter((e) => !e.approval && !e.informed && first(e.role) === quick)
        .map((e) => helper_53(e.role));
      if (t.length >= 3) return [];
      let n = 2;
      for (; t.includes(n);) n++;
      let r = `${quick}#${n}`;
      return [
        {
          ...e,
          key: 'role:' + r,
          role: r,
          label: e.label,
        },
      ];
    }),
    ge = (e) => !!quick && brief.roles.includes(e.role),
    _e = (e) => ge(e) && !!assign[e.role] && assign[e.role] !== brief.assignees[e.role],
    [ve, ye] = useState([]),
    [xe, G] = useState(null),
    [Ce, we] = useState(() => ({
      ...(brief.trafficFocus || {}),
    })),
    [Te, Ee] = useState(null),
    [De, Oe] = useState(0),
    [ke, Ae] = useState([]),
    je = useRef(null),
    Me = useRef(null),
    [Ne, Pe] = useState(0),
    [Fe, Ie] = useState([]),
    Le = useRef(null),
    Re = useRef(null),
    [, ze] = useState(0);
  useEffect(() => {
    let e = () => ze((e) => e + 1);
    return (addEventListener('popup-resize', e), () => removeEventListener('popup-resize', e));
  }, []);
  let Be = useMemo(() => {
      let e = tabs.filter((e) => !w.includes(e.role));
      for (let t of me) {
        let n = e.reduce(
          (e, n, r) => (!n.approval && !n.informed && first(n.role) === first(t.role) ? r : e),
          -1,
        );
        e.splice(n + 1, 0, t);
      }
      return e;
    }, [tabs, me, w]),
    Ve = (e) => Be.filter((t) => !t.approval && !t.informed && first(t.role) === first(e)),
    He = (e) => {
      let t = Ve(e.role).map((e) => helper_53(e.role));
      if (t.length >= 3) return;
      let n = 2;
      for (; t.includes(n);) n++;
      let r = `${first(e.role)}#${n}`;
      he((t) => [
        ...t,
        {
          ...e,
          key: 'role:' + r,
          role: r,
          label: e.label,
        },
      ]);
    },
    Ue = (e) => {
      (he((t) => t.filter((t) => t.key !== e.key)),
        setAssign((t) => {
          let n = {
            ...t,
          };
          return (delete n[e.role], n);
        }),
        we((t) => {
          let n = {
            ...t,
          };
          return (delete n[e.role], n);
        }));
    },
    We = (e) => ({
      ...Object.fromEntries(Object.entries(e).filter(([e]) => !w.includes(e))),
      ...Object.fromEntries(
        Object.entries(Ce)
          .filter(([e, t]) => t.trim() && Be.some((t) => t.role === e))
          .map(([e, t]) => ['focus:' + e, t]),
      ),
      ...Object.fromEntries(w.map((e) => ['drop:' + e, '1'])),
      ...Object.fromEntries(
        Object.entries(E)
          .filter(([e, t]) => t.length && Be.some((t) => t.role === e))
          .map(([e, t]) => [
            'merge:' + e,
            JSON.stringify(
              t.map(({ from, task, focus }) => ({
                from: from,
                task: task,
                focus: focus,
              })),
            ),
          ]),
      ),
    }),
    Ge = (e) => (C[e] ? first_2(nameOf(C[e])) : ''),
    Ke = (e) => (meName ? (brief.roleTasks?.[e.role] || '').trim() : helper_54(brief, e.role)),
    qe =
      !!meName &&
      (w.length > 0 ||
        Object.keys(E).length > 0 ||
        me.length > 0 ||
        Object.values(Ce).some((e) => e.trim()) ||
        Object.entries(C).some(([e, n]) => brief.roles.includes(e) && assign[e] !== n)),
    Je = () => {
      (T([]),
        D({}),
        he([]),
        we({}),
        setAssign((e) => ({
          ...e,
          ...Object.fromEntries(Object.entries(C).filter(([e]) => brief.roles.includes(e))),
        })),
        A(false));
    },
    Ye = (e, t) => {
      let n = Ve(e.role).find((n) => n.key !== e.key && assign[H(n)] === t);
      if (!n) return;
      if (quick) {
        (ye((t) => [
          ...t,
          {
            from: e.role,
            into: n.role,
          },
        ]),
          T((t) => [...t, e.role]),
          setAssign((t) => {
            let n = {
              ...t,
            };
            return (delete n[e.role], n);
          }),
          toScreen('b3'));
        return;
      }
      let r = E[e.role] || [];
      (D((t) => {
        let i = {
          ...t,
        };
        return (
          delete i[e.role],
          (i[n.role] = [
            ...(i[n.role] || []),
            {
              from: Ge(e.role) || first_2(nameOf(assign[H(e)])),
              task: Ke(e),
              focus: Ce[e.role]?.trim() || void 0,
              memberId: C[e.role] || assign[H(e)],
            },
            ...r,
          ]),
          i
        );
      }),
        me.some((t) => t.key === e.key)
          ? Ue(e)
          : (T((t) => [...t, e.role]),
            setAssign((t) => {
              let n = {
                ...t,
              };
              return (delete n[e.role], n);
            })),
        toScreen('b3'));
    },
    [plans, setPlans] = useState(initial.plans),
    [stack, setStack] = useState(brief.figmaLink || ''),
    [et, tt] = useState(false),
    [nt, rt] = useState(brief.folderLink || ''),
    [it, at] = useState(null),
    [ot, st] = useState(null),
    [ct, lt] = useState([quick ? 'b3' : only ? `people:role:${only}` : F ? 'quick' : 'b1']),
    [note, setNote] = useState(''),
    [noteMode, setNoteMode] = useState('return'),
    [chosen, setChosen] = useState({}),
    [day, setDay] = useState(''),
    [pickDate, setPickDate] = useState(null),
    [pickPrev, setPickPrev] = useState(null),
    [calOpen, setCalOpen] = useState(false),
    pickRef = useRef(pickDate);
  pickRef.current = pickDate;
  let resetPick = () => {
      (setPickDate(null), setPickPrev(null), setCalOpen(false));
    },
    [byeText, setByeText] = useState('הבריף יצא לדרך. שיהיה בהצלחה.'),
    timer = useRef(null);
  useEffect(
    () => () => {
      timer.current && clearTimeout(timer.current);
    },
    [],
  );
  let cur = ct[ct.length - 1],
    At = (e) => {
      (setDay(''), resetPick(), lt((t) => [...t, e]));
    },
    back = () => {
      if ((only || quick) && ct.length === 1) {
        onClose();
        return;
      }
      (setDay(''), resetPick(), lt((e) => (e.length > 1 ? e.slice(0, -1) : e)));
    },
    toScreen = (e) => {
      (setDay(''),
        resetPick(),
        lt((t) => {
          let n = t.lastIndexOf(e);
          return n >= 0 ? t.slice(0, n + 1) : [...t, e];
        }));
    },
    finish = (text, act) => {
      (setByeText(text), lt((e) => [...e, 'go']), (timer.current = window.setTimeout(act, 1900)));
    },
    execTabs = Be.filter((e) => V(e) && (!quick || first(e.role) === quick)),
    otherTabs = quick ? [] : Be.filter((e) => !V(e)),
    afterExec = () => (otherTabs.length ? 'b4' : 'b9'),
    ready = execTabs.filter((e, t, n) => n.findIndex((t) => first(t.role) === first(e.role)) === t),
    Rt = (e) => !!e.approval && !NON_APPROVAL_ROLES.includes(e.role),
    zt = (e) => (Rt(e) ? execTabs.filter((n) => helper_29(brief, n.role).includes(e.role)) : []),
    Bt = (e, t) => H(e) + '@' + t.role,
    Vt = (e) => {
      let t = execTabs.filter((t) => first(t.role) === first(e.role));
      return t.length > 1 ? t.indexOf(e) + 1 : 0;
    },
    Ht = (e, n) =>
      e.approval
        ? n
          ? Vt(n)
            ? `לאישור ביצוע · חלק ${Vt(n)} · ${(Ce[n.role]?.trim() || helper_54(brief, n.role) || ie(n)).split(/[.\n]/)[0]}`
            : 'לאישור תוצרי ' + ai_2(ie(n))
          : 'לאישור כל התוצרים'
        : 'לידיעה',
    Ut = (e, t, n) => (!n || !Rt(t) ? e[H(t)] : Bt(t, n) in e ? e[Bt(t, n)] || void 0 : e[H(t)]),
    [Wt, Gt] = useState([]),
    Kt = (e, t, n) => {
      let r = [];
      (setAssign((i) => {
        let a = {
            ...i,
            [Bt(e, t)]: n || '',
          },
          o = zt(e);
        if (n)
          for (let i of o)
            i.key !== t.key && !Ut(a, e, i) && ((a[Bt(e, i)] = n), r.push(e.key + ':' + i.key));
        let s = o.map((t) => Ut(a, e, t)).find(Boolean);
        return (s ? (a[H(e)] = s) : delete a[H(e)], a);
      }),
        Gt(r));
    },
    qt = (e, t) => {
      (st({
        t: e.key,
        of: t?.role,
      }),
        setChosen((e) => ({
          ...e,
          [xExtraValue]: '',
        })),
        At(`people:${e.key}`));
    },
    Jt = (e, t) => {
      let r = t.of ? execTabs.find((e) => e.role === t.of) : void 0,
        i = e.approval ? de.approvers : de.informed,
        a = [
          r ? Ut(assign, e, r) : assign[H(e)],
          ...i
            .filter((n, r) => r !== t.i && n.role === e.role && (n.of || '') === ((e.approval && t.of) || ''))
            .map((e) => e.id),
        ];
      return data.members.filter(
        (t) =>
          !a.includes(t.id) &&
          (t.role === first(e.role) || (!!e.approval && value_22.includes(t.role))) &&
          userActive(memberUser(t.id)) &&
          !peopleFor(t),
      );
    };
  useEffect(() => {
    cur !== 'b4' ||
      pe.current ||
      ((pe.current = true),
      setAssign((e) => {
        let t = {
            ...e,
          },
          n = ue(e);
        for (let e of otherTabs) {
          let r = W(first(e.role));
          if (!(!r.length || t[H(e)]))
            if (e.approval) {
              if (!Rt(e)) continue;
              let i = zt(e);
              ((t[H(e)] = r[0]),
                i.forEach((n, i) => {
                  t[Bt(e, n)] = r[Math.min(i, r.length - 1)];
                }));
              let a = i[i.length - 1];
              for (let t of r.slice(Math.max(i.length, 1)))
                n.approvers.push({
                  role: e.role,
                  id: t,
                  ...(a
                    ? {
                        of: a.role,
                      }
                    : {}),
                });
            } else {
              t[H(e)] = r[0];
              for (let t of r.slice(1))
                n.informed.push({
                  role: e.role,
                  id: t,
                });
            }
        }
        return {
          ...t,
          extras: JSON.stringify(n),
        };
      }));
  }, [cur]);
  let Yt = (e, t) => (zt(t).length ? zt(t).every((n) => Ut(e, t, n)) : !!e[H(t)]),
    Xt =
      Be.every((e) => {
        let t = assign[H(e)];
        return !t || !V(e) || !!plans[t];
      }) &&
      (execTabs.some((e) => assign[H(e)]) || !!plans.__prio) &&
      otherTabs.every((e) => Yt(assign, e)),
    pick = (e, n, r = false) => {
      if (ot && ot.t === e.key) {
        let t = ot;
        (U((r) => {
          let i = e.approval ? r.approvers : r.informed,
            a =
              t.i === void 0
                ? [
                    ...i,
                    {
                      role: e.role,
                      id: n,
                      ...(e.approval && t.of
                        ? {
                            of: t.of,
                          }
                        : {}),
                      added: true,
                    },
                  ]
                : i.map((e, r) =>
                    r === t.i
                      ? {
                          ...e,
                          id: n,
                        }
                      : e,
                  );
          return e.approval
            ? {
                ...r,
                approvers: a,
              }
            : {
                ...r,
                informed: a,
              };
        }),
          st(null),
          toScreen('b4'));
        return;
      }
      if (!r && ge(e) && n !== brief.assignees[e.role] && brief.roleWork?.[e.role] === 'working') {
        G({
          t: e,
          id: n,
        });
        return;
      }
      if (ge(e) && n === brief.assignees[e.role]) {
        (setAssign((t) => ({
          ...t,
          [e.role]: n,
        })),
          toScreen('b3'));
        return;
      }
      let i = Rt(e) && it?.startsWith(e.key + ':') ? zt(e).find((t) => it === e.key + ':' + t.key) : void 0;
      (i
        ? Kt(e, i, n)
        : setAssign((t) => ({
            ...t,
            [H(e)]: n,
            ...Object.fromEntries(zt(e).map((t) => [Bt(e, t), n])),
          })),
        V(e)
          ? (setDay(''), lt((t) => [...t.filter((e) => !e.startsWith('queue:')), `place:${e.key}`]))
          : toScreen(e.approval || e.informed ? 'b4' : 'b3'));
    };
  (useLayoutEffect(() => {
    if (cur !== 'b3') return;
    let e = Me.current,
      t = je.current;
    if (!e || !t) return;
    let n = t.closest('.nbw-scroll');
    if (!n) return;
    let r = n.clientHeight - (t.getBoundingClientRect().top - n.getBoundingClientRect().top) - 4,
      i = [...e.children].map((e) => e.getBoundingClientRect().height),
      a = [],
      o = [],
      s = 0;
    (i.forEach((e, t) => {
      let n = (o.length ? 10 : 0) + e;
      (o.length && s + n > r && (a.push(o), (o = []), (s = 0)),
        o.push(t),
        (s += (o.length > 1 ? 10 : 0) + e));
    }),
      o.length && a.push(o),
      JSON.stringify(a) !== JSON.stringify(ke) && Ae(a));
  }),
    useEffect(() => {
      De > 0 && ke.length && De >= ke.length && Oe(ke.length - 1);
    }, [ke, De]),
    useLayoutEffect(() => {
      if (cur !== 'b2') return;
      let e = Re.current,
        t = Le.current;
      if (!e || !t) return;
      let n = t.clientHeight - 2,
        r = [...e.children].map((e) => e.getBoundingClientRect().height),
        i = [],
        a = [],
        o = 0;
      (r.forEach((e, t) => {
        let r = (a.length ? 20 : 0) + e;
        (a.length && o + r > n && (i.push(a), (a = []), (o = 0)), (o += (a.length ? 20 : 0) + e), a.push(t));
      }),
        a.length && i.push(a),
        JSON.stringify(i) !== JSON.stringify(Fe) && Ie(i));
    }));
  let Qt = departmentMembers(brief.department),
    peopleFor = (e) => away(e)?.type === 'מחלה' || (!e.active && e.reason === 'מחלה'),
    en = (e) =>
      data.members.filter(
        (m) =>
          (!peopleFor(m) || assign[H(e)] === m.id) &&
          (m.role === first(e.role) || (V(e) && value_65[first(e.role)] === m.role)) &&
          userActive(memberUser(m.id)) &&
          (e.approval || e.informed || !Qt || Qt.includes(m.id)) &&
          (!V(e) ||
            meName === 'cont' ||
            (!!quick && ge(e) && !Ve(e.role).some((e) => !ge(e) && assign[H(e)] === m.id)) ||
            !Ve(e.role).some((n) => n.key !== e.key && assign[H(n)] === m.id)),
      ),
    tn = (e, n) =>
      !!n &&
      (meName === 'cont' || meName === 'rethink' || (!!quick && ge(e))) &&
      V(e) &&
      Ve(e.role).some(
        (r) =>
          r.key !== e.key &&
          assign[H(r)] === n &&
          (!quick || ge(r)) &&
          (!quick || brief.roleWork?.[r.role] !== 'done'),
      ),
    deadlineDay = brief.deadline?.slice(0, 10) || '',
    away = (m) => m.absences.find((e) => deadlineDay && e.from <= deadlineDay && e.to >= deadlineDay),
    chip = (m) => {
      let t = away(m);
      return t
        ? {
            label: absence(t.type),
            cls: 'away',
          }
        : m.active
          ? {
              label: 'פעיל',
              cls: 'active',
            }
          : {
              label: absence(m.reason),
              cls: 'away',
            };
    },
    count = (e) => memberBriefs(data, e).length,
    sn = new Date(brief.deadline),
    validDue = !isNaN(sn.getTime()),
    ln = new Date(),
    un = validDue
      ? Math.round(
          (new Date(sn.getFullYear(), sn.getMonth(), sn.getDate()).getTime() -
            new Date(ln.getFullYear(), ln.getMonth(), ln.getDate()).getTime()) /
            864e5,
        )
      : 99,
    dueText = validDue
      ? `${un === 0 ? 'היום' : un === 1 ? 'מחר' : sn.getDate() + '.' + (sn.getMonth() + 1)} · ${pad_3(sn.getHours())}:${pad_3(sn.getMinutes())}`
      : 'טרם נקבע',
    similar = data.briefs.filter(
      (e) => e.id !== brief.id && rowMeta(e).dept === meta.dept && rowMeta(e).action === meta.action,
    ).length,
    lines = (brief.deliverables || '').split('\n').filter((e) => e.trim()).length || 1,
    est = Math.max(1, Math.min(6, Math.round(lines / 2) + +(meta.dept === 'קריאייטיב'))),
    estText = `${est}-${est + 1} ימי עבודה · דומה ל-${Math.max(2, similar)} בריפים`,
    linked =
      helper_6(brief, data.briefs).filter((e) => e !== brief.id).length ||
      data.briefs.filter(
        (e) =>
          e.id !== brief.id && displayBriefNumber(e) === displayBriefNumber(brief) && e.stage !== 'draft',
      ).length,
    listRef = useRef(null),
    [drag, setDrag] = useState(null),
    [hover, setHover] = useState(null),
    dragRef = useRef(drag);
  dragRef.current = drag;
  let hoverRef = useRef(hover);
  hoverRef.current = hover;
  let srcRef = useRef(null),
    tabWait = useRef({
      day: null,
    }),
    [toSrc, setToSrc] = useState(false),
    toSrcRef = useRef(toSrc);
  toSrcRef.current = toSrc;
  let placeTab = cur === 'prio',
    An = cur.startsWith('place:') ? Be.find((e) => 'place:' + e.key === cur) : void 0,
    placeMember = placeTab ? value_5 : An ? assign[H(An)] : void 0,
    Mn = (e) => (e.priorityDate || e.deadline || '').slice(0, 10),
    queues = useMemo(
      () =>
        placeMember
          ? Object.fromEntries(
              placeMember === '__prio'
                ? PLAN_DAYS.map((e) => [
                    e,
                    data.briefs
                      .filter(
                        (n) =>
                          n.id !== brief.id &&
                          n.stage === 'active' &&
                          !n.splitIds?.length &&
                          planDay(Mn(n)) === e,
                      )
                      .sort((e, t) => e.priority - t.priority),
                  ])
                : PLAN_DAYS.map((e) => [
                    e,
                    memberQueue(data, placeMember, e).filter((e) => e.id !== brief.id),
                  ]),
            )
          : {},
      [placeMember, data, brief.id],
    ),
    placed = placeMember ? plans[placeMember] : void 0,
    placeDay =
      day ||
      planDay(
        placed ? placed.date : (brief.priorityDate || brief.deadline || '').slice(0, 10) || PLAN_DAYS[0],
      ),
    dayRef = useRef(placeDay);
  dayRef.current = placeDay;
  let findSpot = (e, y) => {
      let tabsEl = listRef.current?.closest('.naw-board')?.querySelectorAll('[data-day-tab]'),
        overTab = null;
      for (let i of tabsEl ? [...tabsEl] : []) {
        let n = i.getBoundingClientRect();
        e >= n.left && e <= n.right && y >= n.top - 4 && y <= n.bottom + 4 && (overTab = i.dataset.dayTab);
      }
      let i = tabWait.current,
        moved = i.x === void 0 || Math.hypot(e - i.x, y - (i.y ?? y)) > 8;
      if (
        (overTab !== i.day || (overTab && moved)) &&
        (clearTimeout(i.t),
        (tabWait.current = {
          day: overTab,
          x: e,
          y: y,
        }),
        overTab && overTab !== dayRef.current)
      ) {
        let e = overTab;
        tabWait.current.t = setTimeout(() => {
          tabWait.current.day === e && (setDay(e), (dayRef.current = e));
        }, 600);
      }
      let o = srcRef.current?.getBoundingClientRect();
      if (o && e >= o.left && e <= o.right && y >= o.top - 6 && y <= o.bottom + 6) {
        (setToSrc(true), setHover(null));
        return;
      }
      setToSrc(false);
      let list = listRef.current;
      if (!list) return;
      let c = list.getBoundingClientRect();
      if (e < c.left - 40 || e > c.right + 40 || y < c.top - 30 || y > c.bottom + 30) {
        setHover(null);
        return;
      }
      let groups = [...list.querySelectorAll('[data-group]')];
      if (groups.length) {
        let e = Math.max(
            0,
            groups.reduce((e, n, r) => (n.getBoundingClientRect().top <= y ? r : e), 0),
          ),
          n = groups[e],
          next =
            [...n.querySelectorAll('[data-q]')].find((e) => {
              let n = e.getBoundingClientRect();
              return y < n.top + n.height / 2;
            }) ||
            groups
              .slice(e + 1)
              .map((e) => e.querySelector('[data-q]'))
              .find(Boolean);
        setHover({
          date: n.dataset.group,
          beforeId: next ? Number(next.dataset.q) : void 0,
        });
        return;
      }
      let before = [...list.querySelectorAll('[data-q]')].find((e) => {
        let n = e.getBoundingClientRect();
        return y < n.top + n.height / 2;
      });
      setHover({
        date: dateForPlanDay(dayRef.current),
        beforeId: before ? Number(before.dataset.q) : void 0,
      });
    },
    startDrag = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      let t = e.currentTarget.getBoundingClientRect();
      setDrag({
        x: t.left,
        y: t.top,
        ox: e.clientX - t.left,
        oy: e.clientY - t.top,
        w: t.width,
        h: t.height,
        active: false,
        sx: e.clientX,
        sy: e.clientY,
      });
    },
    dragging = !!drag;
  useEffect(() => {
    if (!dragging) return;
    let move = (e) => {
        let t = dragRef.current;
        if (!t) return;
        e.preventDefault();
        let active = t.active || Math.hypot(e.clientX - t.sx, e.clientY - t.sy) > 4;
        (setDrag({
          ...t,
          x: e.clientX - t.ox,
          y: e.clientY - t.oy,
          active: active,
        }),
          active && findSpot(e.clientX, e.clientY));
      },
      up = () => {
        let e = dragRef.current,
          t = hoverRef.current;
        if (e?.active && toSrcRef.current && placeMember)
          setPlans((e) => {
            let t = {
              ...e,
            };
            return (delete t[placeMember], t);
          });
        else if (e?.active && t && placeMember)
          setPlans((e) => ({
            ...e,
            [placeMember]: t,
          }));
        else if (e && !e.active && placeMember) {
          let later =
            dayRef.current === 'בהמשך'
              ? pickRef.current || listRef.current?.querySelector('[data-group]')?.dataset.group
              : void 0;
          setPlans((t) => ({
            ...t,
            [placeMember]: {
              date: later || dateForPlanDay(dayRef.current),
            },
          }));
        }
        (clearTimeout(tabWait.current.t),
          (tabWait.current = {
            day: null,
          }),
          setDrag(null),
          setHover(null),
          setToSrc(false));
      };
    return (
      window.addEventListener('pointermove', move, {
        passive: false,
      }),
      window.addEventListener('pointerup', up),
      window.addEventListener('pointercancel', up),
      () => {
        (window.removeEventListener('pointermove', move),
          window.removeEventListener('pointerup', up),
          window.removeEventListener('pointercancel', up));
      }
    );
  }, [dragging, placeMember]);
  let rowText = (e) => `${e.client} · ${e.title} · ${rowMeta(e).action}`,
    qRow = data.briefs.some((e) => briefTraffic(e) === actor),
    Hn = (e, t) => {
      if (e.frozen) return 'frozen';
      let n = t === '__prio' ? e.work : memberStatus(e, t);
      return n === 'done' ? 'done' : helper_28(e) ? 'quickfix' : n === 'working' ? 'working' : 'waiting';
    },
    Un = (e, t, n, withDue = false) => (
      <div
        key={e.id}
        data-q={e.id}
        className={'naw-q ' + Hn(e, n) + (qRow && briefTraffic(e) !== actor ? ' is-others' : '')}
      >
        <span>
          {t}
          {'. '}
          {ai_2(rowText(e))}
        </span>
        {withDue && (
          <span className="naw-q-due">
            <Clock />
            {e.deadline ? deadlineText(e.deadline) : ''}
          </span>
        )}
      </div>
    ),
    incoming = (e, overlay = false, src) => (
      <div
        className={
          'naw-q naw-new' +
          (src === 'empty' ? ' naw-src-empty' : src ? '' : drag?.active && !overlay ? ' naw-ghost' : '')
        }
        onPointerDown={overlay ? void 0 : startDrag}
        role="button"
        tabIndex={overlay ? -1 : 0}
        aria-label={'גרירת הבריף ' + brief.title + ' לרשימה'}
      >
        <span>
          {e ? e + '. ' : ''}
          {brief.title}
          {' · '}
          {ai_2(meta.action)}
          {' (חדש)'}
          {Yn ? ` · ${Yn}` : ''}
        </span>
        {src && (
          <button
            type="button"
            className="naw-cal-btn"
            aria-label="בחירת יום ביומן"
            aria-expanded={calOpen}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setCalOpen((e) => !e)}
          >
            <CalendarV2 />
          </button>
        )}
      </div>
    ),
    dayTabs = (counts, sel, onSel) => (
      <div className="naw-days" role="tablist">
        {PLAN_DAYS.map((r) => (
          <button
            key={r}
            type="button"
            role="tab"
            data-day-tab={r}
            aria-selected={r === sel}
            className={r === sel ? 'naw-on' : ''}
            onClick={() => onSel(r)}
          >
            {helper_8(r)}
            {' ('}
            {counts(r)})
          </button>
        ))}
      </div>
    ),
    logo = CLIENT_LOGOS[brief.client],
    sub = [`מס׳ ${displayBriefNumber(brief)}`, brief.topic, meta.dept, meta.action]
      .filter(Boolean)
      .join(' · '),
    briefHead = brief.deadline ? new Date(brief.deadline) : null,
    Yn =
      briefHead && !isNaN(briefHead.getTime())
        ? `ליום ${['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][briefHead.getDay()]} ${briefHead.getDate()}.${briefHead.getMonth() + 1}`
        : '',
    Xn = (subtitle = sub) => (
      <header className="nbw-head">
        <div className="nbw-head-brief">
          <span className="nbw-logo">
            {logo ? <img src={'./client-logos/' + logo} alt="" /> : <span>{brief.client.slice(0, 1)}</span>}
          </span>
          <div className="nbw-head-text">
            <h2 dir="auto">
              {brief.title}
              {Yn && (
                <span className="naw-head-due">
                  {' · '}
                  {Yn}
                </span>
              )}
            </h2>
            <p>{mixed(ai_2(subtitle))}</p>
          </div>
        </div>
      </header>
    ),
    Zn = (e) => {
      let r = data.members.find((t) => t.id === e),
        i = memberBriefs(data, e).filter((n) => n.id !== brief.id && memberPlanDay(n, e) === 'היום').length;
      return [nameOf(e), r ? helper_55(r.name, r.role) : '', i === 1 ? 'בריף אחד להיום' : `${i} בריפים להיום`]
        .filter(Boolean)
        .join(' · ');
    },
    personHead = (e, t, subtitle) => (
      <header className="nbw-head">
        <div className="nbw-head-brief">
          <span className="nbw-logo naw-person-logo">
            <UserAvatar id={memberUser(e)} name={nameOf(e)} />
          </span>
          <div className="nbw-head-text">
            <h2>{t}</h2>
            {subtitle && <p>{mixed(subtitle)}</p>}
          </div>
        </div>
      </header>
    ),
    $n = useMemo(() => {
      let e = (brief.completionHistory || [])
        .filter((e) => e.round < brief.round && !e.quick)
        .sort((e, t) => t.round - e.round)[0];
      return e
        ? {
            round: e.round,
            label: e.round === 1 ? 'חדש' : helper_86(e.request),
          }
        : null;
    }, [brief]),
    head = Xn(),
    body = null,
    buttons = null,
    Btn = ({ k: e = 'light', off: off, onClick, children }) => (
      <button type="button" className={'nbw-btn nbw-' + e} disabled={off} onClick={onClick}>
        {children}
      </button>
    ),
    field = (e, t, cls = '') => (
      <div className="nbw-field">
        <span className="nbw-label">{e}</span>
        <div className={'nbw-input naw-ro ' + cls}>{typeof t == 'string' ? <span>{t}</span> : t}</div>
      </div>
    ),
    ar = (e, t = false, n, r = false) => (
      <span className={'naw-ring-wrap' + (t ? ' naw-big' : '')}>
        <span className={'naw-ring' + (t ? ' naw-big' : '') + (e ? '' : ' naw-empty')}>
          {e ? <UserAvatar id={memberUser(e)} name={nameOf(e)} /> : '+'}
        </span>
        {e &&
          !r &&
          (n ? (
            <button type="button" className="naw-swap" aria-label={'החלפת ' + nameOf(e)} onClick={n}>
              <SwapIcon />
            </button>
          ) : (
            <span className="naw-swap" aria-hidden="true">
              <SwapIcon />
            </span>
          ))}
      </span>
    ),
    or = (e) => {
      let t = assign[H(e)];
      (setAssign((t) => {
        let n = {
          ...t,
        };
        return (delete n[H(e)], n);
      }),
        t &&
          !Object.entries(assign).some(([n, r]) => r === t && n !== H(e)) &&
          setPlans((e) => {
            let n = {
              ...e,
            };
            return (delete n[t], n);
          }));
    },
    sr = (e, t) => {
      (setChosen((n) => ({
        ...n,
        [e.key]: t || '',
      })),
        At(`people:${e.key}`));
    },
    cr = (e, r) => {
      if (!r || !V(e) || (ge(e) && !_e(e))) return null;
      let i = plans[r];
      if (!i)
        return (
          <>
            <span className="naw-head-dot" aria-hidden="true">
              ·
            </span>
            <span className="naw-head-place">חסר שיבוץ בתעדוף המשימות</span>
            <span className="naw-head-dot" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              className="naw-place-btn"
              onClick={(t) => {
                (t.stopPropagation(), setDay(''), resetPick(), lt((t) => [...t, `place:${e.key}`]));
              }}
              onKeyDown={(e) => e.stopPropagation()}
            >
              לשיבוץ
            </button>
          </>
        );
      let a = planDay(i.date),
        o = memberQueue(data, r, a).filter((e) => e.id !== brief.id),
        s = i.beforeId == null ? -1 : o.findIndex((e) => e.id === i.beforeId);
      return (
        <>
          <span className="naw-head-dot" aria-hidden="true">
            ·
          </span>
          <span className="naw-head-place">{`מיקום ${(s < 0 ? o.length : s) + 1} בתעדוף ${a === 'היום' ? 'להיום' : a === 'בהמשך' ? 'בהמשך' : 'ליום ' + a}`}</span>
        </>
      );
    },
    lr = (e, t, n) => (
      <span className="naw-card-title">
        <strong>{e}</strong>
        {cr(t, n)}
      </span>
    ),
    roleCard = (e) => {
      let n = assign[H(e)],
        r = !!n && V(e) && !plans[n],
        i = V(e) ? Ve(e.role) : [],
        a = V(e) && me.some((t) => t.key === e.key),
        missingPlace = Ce[e.role]?.trim();
      return meName && V(e) && !quick ? (
        dr(e, n, !!r, i.length, a, missingPlace)
      ) : (
        <div key={e.key} className="naw-card-wrap" data-seat={e.role}>
          <div
            role="button"
            tabIndex={0}
            className="naw-card"
            onClick={() => sr(e, n)}
            onKeyDown={(t) => {
              (t.key === 'Enter' || t.key === ' ') && (t.preventDefault(), sr(e, n));
            }}
          >
            <span className="naw-card-who">{ar(n)}</span>
            <span className="naw-card-text">
              <span className="naw-card-head">
                {V(e) ? (
                  lr(n ? `הנחיות ל${nameOf(n)}, ${ai_2(ie(e))}` : `הנחיות ל${ai_2(ie(e))}`, e, n)
                ) : (
                  <span className="naw-card-title">
                    <strong>{n ? `${nameOf(n)}, ${ai_2(ie(e))}` : `${ai_2(ie(e))} · ${duty(e)}`}</strong>
                  </span>
                )}
                {V(e) && (
                  <span
                    className="naw-card-tools"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    {!swapOnly && (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={'הוספת ' + ie(e) + ' נוסף למשימה'}
                        data-icontip="הוספת בעלי תפקיד"
                        disabled={i.length >= 3}
                        onClick={() => He(e)}
                      >
                        <RecoveredView_2 />
                      </button>
                    )}
                    {!swapOnly && (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={(missingPlace ? 'עריכת מיקוד הטראפיק ל' : 'מיקוד טראפיק ל') + ie(e)}
                        data-icontip={missingPlace ? 'עריכת מיקוד טראפיק' : 'מיקוד טראפיק'}
                        onClick={() =>
                          Ee({
                            role: e.role,
                            text: Ce[e.role] || '',
                          })
                        }
                      >
                        {__jsx(missingPlace ? Glyph_48 : Glyph_49, {})}
                      </button>
                    )}
                    {!swapOnly && n && !quick && (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={'איפוס השיבוץ של ' + first_2(nameOf(n))}
                        data-icontip="איפוס שיבוץ"
                        onClick={() => or(e)}
                      >
                        <Glyph_51 />
                      </button>
                    )}
                    {!swapOnly && a && (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={'הסרת השורה של ' + ie(e)}
                        data-icontip="הסרה"
                        onClick={() => Ue(e)}
                      >
                        <Glyph_50 />
                      </button>
                    )}
                    {_e(e) && (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={'ביטול ההחלפה, חזרה ל' + first_2(nameOf(brief.assignees[e.role]))}
                        data-icontip="ביטול ההחלפה"
                        onClick={() => {
                          let n = assign[e.role];
                          (setAssign((n) => ({
                            ...n,
                            [e.role]: brief.assignees[e.role],
                          })),
                            setPlans((e) => {
                              let t = {
                                ...e,
                              };
                              return (delete t[n], t);
                            }));
                        }}
                      >
                        <Glyph_50 />
                      </button>
                    )}
                  </span>
                )}
              </span>
              <span>
                {V(e)
                  ? helper_54(brief, e.role) || brief.background || '—'
                  : e.approval
                    ? 'אישור התוצרים לפני המסירה ללקוח.'
                    : n
                      ? helper_60('הבריף והעדכונים נשלחים לידיעה, בלי משימה ובלי אישור.', nameOf(n))
                      : 'מקבלים את הבריף ואת העדכונים לידיעה, בלי משימה ובלי אישור.'}
              </span>
              {missingPlace && (
                <>
                  <strong className="naw-focus-h">מיקוד טראפיק</strong>
                  <span className="naw-focus">{missingPlace}</span>
                </>
              )}
            </span>
          </div>
        </div>
      );
    },
    dr = (e, n, r, i, a, o) => {
      let s = C[e.role] ? Ge(e.role) : '',
        c = !!n && n === C[e.role],
        l = a ? helper_54(brief, e.role) : Ke(e),
        d = !l && !(E[e.role] || []).length,
        p = b ? 'תיקונים' : x ? 'כיוונים חדשים' : 'הנחיות',
        m = s ? (c || !n ? `${p} ל${s}` : `${p} שנכתבו ל${s}`) : `הנחיות ל${ai_2(ie(e))}`,
        h = [C[e.role] || n, ...(E[e.role] || []).map((e) => e.memberId)].filter(Boolean),
        g = h.some((e) => helper_92(brief, e));
      return (
        <div key={e.key} className={'naw-card-wrap' + (d ? ' is-empty' : '')} data-seat={e.role}>
          <div
            role="button"
            tabIndex={0}
            className="naw-card"
            onClick={() => sr(e, n)}
            onKeyDown={(t) => {
              (t.key === 'Enter' || t.key === ' ') && (t.preventDefault(), sr(e, n));
            }}
          >
            <span className="naw-card-who">{ar(n)}</span>
            <span className="naw-card-text">
              <span className="naw-card-head">
                {lr(
                  s ? `${m}, ${ai_2(ie(e))}${(E[e.role] || []).length ? ' · מיזוג' : ''}` : m,
                  e,
                  d ? void 0 : n,
                )}
                <span
                  className="naw-card-tools"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="naw-tool"
                    aria-label="הסיכום מהסבב הקודם"
                    data-icontip={g ? 'סיכום הסבב הקודם' : 'אין סיכום'}
                    disabled={!g || !onSummary}
                    onClick={() => onSummary?.(brief, h)}
                  >
                    <RecoveredView_3 />
                  </button>
                  {!swapOnly && (
                    <button
                      type="button"
                      className="naw-tool"
                      aria-label={'הוספת ' + ie(e) + ' נוסף למשימה'}
                      data-icontip="הוספת בעלי תפקיד"
                      disabled={i >= 3}
                      onClick={() => He(e)}
                    >
                      <RecoveredView_2 />
                    </button>
                  )}
                  {!swapOnly && !d && (
                    <button
                      type="button"
                      className="naw-tool"
                      aria-label={(o ? 'עריכת מיקוד הטראפיק ל' : 'מיקוד טראפיק ל') + ie(e)}
                      data-icontip={o ? 'עריכת מיקוד טראפיק' : 'מיקוד טראפיק'}
                      onClick={() =>
                        Ee({
                          role: e.role,
                          text: Ce[e.role] || '',
                        })
                      }
                    >
                      {__jsx(o ? Glyph_48 : Glyph_49, {})}
                    </button>
                  )}
                  {!swapOnly && n && !d && (
                    <button
                      type="button"
                      className="naw-tool"
                      aria-label={'איפוס השיבוץ של ' + first_2(nameOf(n))}
                      data-icontip="איפוס שיבוץ"
                      onClick={() => or(e)}
                    >
                      <Glyph_51 />
                    </button>
                  )}
                  {!swapOnly && (a || d) && (
                    <button
                      type="button"
                      className="naw-tool"
                      aria-label={'הסרת השורה של ' + (s || ie(e))}
                      data-icontip="הסרה"
                      onClick={() => {
                        a
                          ? Ue(e)
                          : (T((t) => [...t, e.role]),
                            setAssign((t) => {
                              let n = {
                                ...t,
                              };
                              return (delete n[e.role], n);
                            }));
                      }}
                    >
                      <Glyph_50 />
                    </button>
                  )}
                </span>
              </span>
              <span>{d ? `לא נכתבו הנחיות ל${s || ie(e)} בסבב הזה. אפשר להסיר את השורה.` : l || '—'}</span>
              {(E[e.role] || []).map((e, t) => (
                <Fragment key={t}>
                  <strong className="naw-merged-h">
                    {'תיקונים לתוצרים של '}
                    {e.from}
                  </strong>
                  <span>{e.task || '—'}</span>
                  {e.focus && (
                    <>
                      <strong className="naw-focus-h">מיקוד טראפיק</strong>
                      <span className="naw-focus">{e.focus}</span>
                    </>
                  )}
                </Fragment>
              ))}
              {o && (
                <>
                  <strong className="naw-focus-h">מיקוד טראפיק</strong>
                  <span className="naw-focus">{o}</span>
                </>
              )}
            </span>
          </div>
        </div>
      );
    },
    fr = Te ? Be.find((e) => e.role === Te.role) : void 0,
    pr =
      Te && fr ? (
        <div
          className="nbw-pick-layer"
          onPointerDown={(e) => {
            e.target === e.currentTarget && Ee(null);
          }}
        >
          <div className="nbw-exit naw-focus-pop" role="dialog" aria-label={'מיקוד טראפיק ל' + ie(fr)}>
            <button type="button" className="nbw-pick-x" aria-label="סגירה" onClick={() => Ee(null)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#666" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <h3>{ai_2(`מיקוד טראפיק ל${ie(fr)}`)}</h3>
            <div className="naw-focus-guide">
              <strong>{ai_2(`הנחיות ל${ie(fr)}`)}</strong>
              <p>{helper_54(brief, fr.role) || brief.background || '—'}</p>
            </div>
            <label className="naw-focus-field">
              <span>מיקוד טראפיק</span>
              <textarea
                autoFocus
                value={Te.text}
                placeholder={ee ? 'כתבי איזה חלק במשימה עליו לבצע' : 'כתוב איזה חלק במשימה עליו לבצע'}
                onChange={(e) =>
                  Ee({
                    ...Te,
                    text: e.target.value,
                  })
                }
              />
            </label>
            <div className="nbw-exit-actions">
              <button
                type="button"
                className="nbw-btn nbw-primary"
                onClick={() => {
                  (we((e) => ({
                    ...e,
                    [Te.role]: Te.text,
                  })),
                    Ee(null));
                }}
              >
                {Ce[Te.role]?.trim() ? 'שמירה' : 'אישור'}
              </button>
              <button type="button" className="nbw-btn nbw-dark" onClick={() => Ee(null)}>
                ביטול
              </button>
              {!!Ce[Te.role]?.trim() && (
                <button
                  type="button"
                  className="nbw-btn nbw-light"
                  onClick={() => {
                    (we((e) => {
                      let t = {
                        ...e,
                      };
                      return (delete t[Te.role], t);
                    }),
                      Ee(null));
                  }}
                >
                  מחיקת המיקוד
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null;
  if (cur === 'b1') {
    head = Xn(
      S
        ? 'אישור ושיבוץ תיקונים פנימיים'
        : b
          ? 'אישור ושיבוץ בריף תיקונים'
          : x
            ? 'אישור ושיבוץ בריף כיוונים חדשים'
            : meName
              ? 'אישור ושיבוץ בריף המשך'
              : 'אישור ושיבוץ בריף חדש',
    );
    let n = brief.figmaRequired === false,
      r = n
        ? ee
          ? 'התקציבאות סימנה שלא נדרש קובץ. אם הצוות עובד בפיגמה, פתחי קובץ מהתבנית בפרויקט של הלקוח, בשם: מספר · נושא · מחלקה, והדביקי כאן את הלינק.'
          : 'התקציבאות סימנה שלא נדרש קובץ. אם הצוות עובד בפיגמה, פתח קובץ מהתבנית בפרויקט של הלקוח, בשם: מספר · נושא · מחלקה, והדבק כאן את הלינק.'
        : ee
          ? 'פתחי בפיגמה קובץ חדש מהתבנית, בפרויקט של הלקוח, בשם: מספר · נושא · מחלקה. הדביקי כאן את הלינק. הלינק יופיע בבריף ובמשימות של כל הצוות.'
          : 'פתח בפיגמה קובץ חדש מהתבנית, בפרויקט של הלקוח, בשם: מספר · נושא · מחלקה. הדבק כאן את הלינק. הלינק יופיע בבריף ובמשימות של כל הצוות.';
    ((body = (
      <div className="nbw-scroll">
        <section className="nbw-section">
          <h3>פרטים בסיסיים</h3>
          <div className="nbw-grid naw-grid naw-b1">
            <div className="naw-b1-row is-3">
              {field('מספר הבריף', displayBriefNumber(brief))}
              {field('לקוח', brief.client)}
              {field(
                'מועד הגשה',
                <span className="naw-due">
                  <span>{dueText}</span>
                  <Clock />
                </span>,
              )}
            </div>
            <div className="naw-b1-row is-2">
              {field('סוג הבריף', ai_2(meta.label))}
              {field('סיווג', brief.topic || '—')}
            </div>
            <div className="naw-b1-row is-2">
              {field('נושא', brief.title)}
              {field('מה נדרש?', ai_2(meta.action))}
            </div>
            <div className="naw-b1-row is-2">
              {field(
                'סבב',
                meName
                  ? `${S ? 'תיקונים פנימיים' : b ? 'בריף תיקונים' : x ? 'בריף כיוונים חדשים' : 'בריף המשך'} - סבב ${pad_3(brief.round)}${$n ? ` (הקודם: סבב ${pad_3($n.round)} · ${$n.label})` : ''}`
                  : `${brief.round === 1 ? 'בריף חדש' : brief.request || 'סבב המשך'} - סבב ${pad_3(brief.round)}`,
              )}
              <div className="nbw-field">
                <span className="nbw-label">הערכת היקף עבודה</span>
                <div className="nbw-input naw-ro">
                  <span>{mixed(estText)}</span>
                </div>
              </div>
            </div>
            <div className="naw-b1-row is-2">
              <label className={'nbw-field naw-figma-field' + (et ? ' is-error' : '')}>
                <span className="nbw-label">
                  <span className="naw-info" data-icontip={r} data-icontip-long="">
                    <InfoSoft />
                  </span>
                  {n ? 'לינק לקובץ פיגמה - לשיקולך' : 'לינק לקובץ פיגמה *'}
                </span>
                <span className="nbw-input naw-figma-input">
                  <input
                    dir="auto"
                    value={stack}
                    placeholder="הדבקת הלינק לקובץ אחרי שנפתח"
                    aria-invalid={et || void 0}
                    onChange={(e) => {
                      (setStack(e.target.value), et && tt(false));
                    }}
                  />
                  <NawFigmaIconView />
                </span>
                {et && (
                  <span className="naw-field-error">
                    {ee ? 'הדביקי את הלינק לקובץ הפיגמה כדי להמשיך' : 'הדבק את הלינק לקובץ הפיגמה כדי להמשיך'}
                  </span>
                )}
              </label>
              <label className="nbw-field naw-figma-field">
                <span className="nbw-label">לינק לתיקיית הבריף</span>
                <span className="nbw-input naw-figma-input">
                  <input
                    dir="auto"
                    value={nt}
                    placeholder="לא חובה · אפשר לצרף גם בהמשך"
                    onChange={(e) => rt(e.target.value)}
                  />
                  <NonScalingStrokeGlyph width={16} height={14} />
                </span>
              </label>
            </div>
            {linked > 0 && (
              <p className="naw-linked-note">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6.7 9.3a3 3 0 0 0 4.24 0l2.12-2.12a3 3 0 0 0-4.24-4.24l-.7.7" />
                  <path d="M9.3 6.7a3 3 0 0 0-4.24 0L2.94 8.82a3 3 0 0 0 4.24 4.24l.7-.7" />
                </svg>
                {`קיימים עוד ${linked} בריפים תחת מספר זה`}
              </p>
            )}
          </div>
        </section>
      </div>
    )),
      (buttons = (
        <>
          <Btn
            k="primary"
            onClick={() => {
              let r = stack.trim();
              if (!n && !r) {
                tt(true);
                return;
              }
              let i = nt.trim(),
                a = i && i !== (brief.folderLink || '') ? i : void 0;
              (r === (brief.figmaLink || '') ? a && props.onFolderLink?.(a) : props.onFigmaLink?.(r, a),
                At('b2'));
            }}
          >
            הבא
          </Btn>
          <Btn onClick={onClose}>ביטול</Btn>
        </>
      )));
  } else if (cur === 'b2') {
    let execNames = execTabs.map(ie).join(', '),
      apprNames = Be.filter((e) => e.approval)
        .map(ie)
        .join(', '),
      r = (
        <div key={'d'} className="naw-box">
          <strong>תוצרים נדרשים</strong>
          <p>
            {(brief.deliverables || '—').split('\n').join(' · ')}
            {brief.directions ? (
              <>
                {' · '}
                <span
                  style={
                    brief.directions > 3
                      ? {
                          color: '#e85356',
                        }
                      : void 0
                  }
                  title={brief.directions > 3 ? 'יותר מ-3 כיוונים' : void 0}
                >
                  {brief.directions + ' כיוונים'}
                </span>
              </>
            ) : (
              ''
            )}
          </p>
        </div>
      ),
      i = (
        <div key={'m'} className="naw-box">
          <strong>חומרים מצורפים</strong>
          <p>{brief.materials?.trim() ? brief.materials.split('\n').join(' · ') : 'לא צורפו'}</p>
        </div>
      ),
      a = execTabs.filter((e) => C[e.role]),
      o = meName
        ? [
            ...(brief.clientFeedback?.trim()
              ? [
                  <div key={'cf'} className="naw-box">
                    <strong>משוב הלקוח</strong>
                    <p>{brief.clientFeedback}</p>
                  </div>,
                ]
              : []),
            ...(S
              ? []
              : [
                  <div key={'g'} className="naw-box">
                    <strong className="naw-box-h">
                      <span>{b ? 'הנחיה כללית לכל הצוות' : x ? 'משוב הלקוח והכיוון החדש' : 'רקע להמשך'}</span>
                      {onSummary && (
                        <button
                          type="button"
                          className="rf-sum"
                          aria-label="היסטוריית הסבבים"
                          data-icontip="היסטוריית הסבבים"
                          onClick={() => onSummary(brief)}
                        >
                          <ChevronDownV2 />
                        </button>
                      )}
                    </strong>
                    <p>{brief.background || '—'}</p>
                  </div>,
                ]),
            <div key={'p'} className="naw-box">
              <strong>
                {b ? 'תיקונים לכל בעל תפקיד' : x ? 'כיוונים חדשים לכל בעל תפקיד' : 'הנחיות לכל בעל תפקיד'}
              </strong>
              {a.map((e) => {
                let t = C[e.role],
                  n = Ke(e);
                return (
                  <div key={e.role} className="naw-para">
                    <b>
                      {first_2(nameOf(t))}
                      {' · '}
                      {ai_2(ie(e))}
                    </b>
                    <p className={n ? '' : 'naw-muted'}>{n || 'לא נכתבו הנחיות בסבב הזה'}</p>
                  </div>
                );
              })}
            </div>,
            r,
            i,
          ]
        : [
            <div key={'g'} className="naw-box">
              <strong>רקע</strong>
              <p>{brief.background || '—'}</p>
            </div>,
            r,
            <div key={'t'} className="naw-box">
              <strong>בעלי תפקיד נדרשים</strong>
              <p>{ai_2(`לביצוע: ${execNames || '—'}${apprNames ? ' · לאישור: ' + apprNames : ''}`)}</p>
            </div>,
            i,
          ],
      s = Fe.length ? Fe : [o.map((e, t) => t)],
      c = Math.min(Ne, s.length - 1),
      l = c < s.length - 1;
    ((body = (
      <div className="nbw-scroll naw-b2">
        <div className="naw-boxes naw-b2-page" ref={Le}>
          {(s[c] || []).map((e) => o[e])}
        </div>
        <div className="naw-boxes naw-measure" ref={Re} aria-hidden="true" inert>
          {o}
        </div>
      </div>
    )),
      (buttons = l ? (
        <>
          <Btn k="primary" onClick={() => Pe(c + 1)}>
            הבא
          </Btn>
          <Btn k="dark" onClick={() => (c ? Pe(c - 1) : back())}>
            הקודם
          </Btn>
        </>
      ) : (
        <>
          <Btn k="primary" onClick={() => At('b3')}>
            אישור ושיבוץ
          </Btn>
          <Btn
            onClick={() => {
              (setNoteMode('return'), At('note'));
            }}
          >
            החזרה להשלמות
          </Btn>
          <Btn
            onClick={() => {
              (setNoteMode('parallel'), At('note'));
            }}
          >
            החזרה להשלמות והמשך שיבוץ
          </Btn>
          <Btn k="dark" onClick={() => (c ? Pe(c - 1) : back())}>
            הקודם
          </Btn>
        </>
      )));
  } else if (cur === 'note')
    ((body = (
      <div className="nbw-scroll">
        <section className="nbw-section">
          <h3>{noteMode === 'return' ? 'מה חסר כדי להתקדם?' : 'מה צריך להשלים במקביל לעבודה?'}</h3>
          <p className="nbw-note">
            ההבהרות יישלחו ל{accName}
            {noteMode === 'parallel' ? ', והשיבוץ ממשיך כרגיל.' : '.'}
          </p>
          <textarea
            className="nbw-input nbw-area"
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="אילו פרטים צריך להשלים?"
          />
        </section>
      </div>
    )),
      (buttons =
        noteMode === 'return' ? (
          <>
            <Btn
              k="primary"
              off={!note.trim()}
              onClick={() => finish(`הבריף חזר ל${first_2(accName)} להשלמות.`, () => onReturn(note))}
            >
              שליחה ל{first_2(accName)}
            </Btn>
            <Btn k="dark" onClick={back}>
              הקודם
            </Btn>
          </>
        ) : (
          <>
            <Btn k="primary" off={!note.trim()} onClick={() => At('b3')}>
              כתבתי, ממשיכים לשיבוץ
            </Btn>
            <Btn k="dark" onClick={back}>
              הקודם
            </Btn>
          </>
        )));
  else if (cur === 'b3') {
    let e = ke.length ? ke : [execTabs.map((e, t) => t)],
      t = Math.min(De, e.length - 1),
      n = (e[t] || []).map((e) => execTabs[e]).filter(Boolean);
    body = (
      <div className="nbw-scroll naw-b3">
        <section className="nbw-section">
          <h3 className="naw-h">
            {quick
              ? ai_2(`${swap ? 'החלפת' : 'הוספת'} ${ie(execTabs[0] || Be[0])}`)
              : b
                ? 'שיבוץ צוותים לתיקונים'
                : x
                  ? 'שיבוץ צוותים לכיוונים חדשים'
                  : meName
                    ? 'שיבוץ צוותים להמשך'
                    : 'שיבוץ צוותים לבריף'}
          </h3>
          <div className="naw-cards" ref={je}>
            {n.map(roleCard)}
          </div>
          <div className="naw-cards naw-measure" ref={Me} aria-hidden="true" inert>
            {execTabs.map(roleCard)}
          </div>
        </section>
      </div>
    );
    let r = execTabs.every((e) => {
        let t = assign[H(e)];
        return t && plans[t];
      }),
      i = execTabs.some((e) => assign[H(e)]),
      o = execTabs.every((e) => {
        let t = assign[H(e)];
        return !t || plans[t];
      }),
      s = execTabs.every((e) => assign[H(e)]),
      c = r || s ? 'אפשר להמשיך' : i ? 'המשך בשיבוץ חלקי' : 'תעדוף ללא שיבוץ',
      l = !r && i && !o,
      u = () => {
        i
          ? (setPlans((e) => {
              let t = {
                ...e,
              };
              return (delete t[value_5], t);
            }),
            At(afterExec()))
          : At('prio');
      },
      d = t < e.length - 1,
      f = meName ? (
        <Btn off={!qe} onClick={() => A(true)}>
          איפוס שינויים
        </Btn>
      ) : null,
      p = ['המשך שיבוץ', 'אפשר להמשיך', 'המשך בשיבוץ חלקי', 'תעדוף ללא שיבוץ'],
      _ = execTabs.filter((e) => (ge(e) ? _e(e) : !!assign[H(e)])),
      v = _[_.length - 1];
    buttons = quick ? (
      _.length || ve.length ? (
        <>
          <Btn
            k="primary"
            off={!_.every((e) => plans[assign[H(e)]])}
            onClick={() =>
              onSplit?.(
                _.map((e) => ({
                  role: e.role,
                  memberId: assign[H(e)],
                  placement: plans[assign[H(e)]],
                })),
                Object.fromEntries(Object.entries(Ce).filter(([e]) => execTabs.some((t) => t.role === e))),
                ve,
              )
            }
          >
            אישור שיבוץ
          </Btn>
          <Btn k="dark" onClick={() => (v ? At(`place:${v.key}`) : back())}>
            הקודם
          </Btn>
        </>
      ) : (
        <Btn k="dark" onClick={onClose}>
          ביטול
        </Btn>
      )
    ) : d ? (
      <>
        <Btn k="primary" onClick={() => Oe(t + 1)}>
          <FwStackView labels={p} value="המשך שיבוץ" />
        </Btn>
        <Btn k="dark" onClick={() => (t ? Oe(t - 1) : back())}>
          הקודם
        </Btn>
        {f}
      </>
    ) : (
      <>
        <Btn k="primary" off={l} onClick={u}>
          <FwStackView labels={p} value={c} />
        </Btn>
        <Btn k="dark" onClick={() => (t ? Oe(t - 1) : back())}>
          הקודם
        </Btn>
        {f}
      </>
    );
  } else if (cur === 'b4') {
    let appr = otherTabs.filter((e) => e.approval),
      inf = otherTabs.filter((e) => e.informed),
      card = (e, t) => {
        let n = !!t && Rt(e) && zt(e).some((e) => e.key === t.key),
          r = n ? Ut(assign, e, t) : assign[H(e)],
          i = e.key + (t ? ':' + t.key : ''),
          a = !!r && Wt.includes(i),
          o = () => {
            (st(null), at(i), At(`people:${e.key}`));
          };
        return (
          <div
            key={i}
            className={'naw-card-wrap naw-card-b4' + (a ? ' naw-autofill' : '')}
            data-seat={e.role}
          >
            <div
              role="button"
              tabIndex={0}
              className="naw-card"
              onClick={o}
              onKeyDown={(e) => {
                (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), o());
              }}
            >
              <span className="naw-card-who">{ar(r)}</span>
              <span className="naw-card-text">
                <span className="naw-card-head">
                  <span className="naw-card-title">
                    <strong>{r ? `${nameOf(r)}, ${ai_2(exec(r) || ie(e))}` : ai_2(ie(e))}</strong>
                  </span>
                </span>
                <span>{mixed(Ht(e, t))}</span>
              </span>
              <span
                className="naw-b4-tools"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {r && (
                  <button
                    type="button"
                    className="naw-tool"
                    aria-label={'הוספת ' + ie(e) + ' נוסף ' + (e.approval ? 'לאישור' : 'לידיעה')}
                    data-icontip={e.approval ? 'הוספת מאשר' : 'הוספת גורם לידיעה'}
                    onClick={() => qt(e, t)}
                  >
                    <RecoveredView_2 />
                  </button>
                )}
                {r && (
                  <button
                    type="button"
                    className="naw-tool"
                    aria-label={'איפוס הבחירה של ' + first_2(nameOf(r))}
                    data-icontip="איפוס"
                    onClick={() => {
                      (at(null),
                        Gt([]),
                        n
                          ? Kt(e, t, void 0)
                          : setAssign((t) => {
                              let n = {
                                ...t,
                              };
                              return (delete n[H(e)], n);
                            }));
                    }}
                  >
                    <Glyph_51 />
                  </button>
                )}
              </span>
            </div>
          </div>
        );
      },
      r = (e, t) =>
        (e.approval ? de.approvers : de.informed)
          .map((e, t) => ({
            x: e,
            i: t,
          }))
          .filter(({ x: n }) => n.role === e.role && (n.of || '') === ((e.approval && t?.role) || ''))
          .map(({ x: n, i: r }) => {
            let i = member(n.id),
              a = e.key + ':x' + r,
              o = () => {
                (st({
                  t: e.key,
                  of: t?.role,
                  i: r,
                }),
                  setChosen((e) => ({
                    ...e,
                    [xExtraValue]: n.id,
                  })),
                  At(`people:${e.key}`));
              },
              s = () =>
                U((t) =>
                  e.approval
                    ? {
                        ...t,
                        approvers: t.approvers.filter((e, t) => t !== r),
                      }
                    : {
                        ...t,
                        informed: t.informed.filter((e, t) => t !== r),
                      },
                );
            return (
              <div
                key={a}
                className="naw-card-wrap naw-card-b4"
                data-seat={e.role}
                data-extra={n.added ? 'added' : 'default'}
              >
                <div
                  role="button"
                  tabIndex={0}
                  className="naw-card"
                  onClick={o}
                  onKeyDown={(e) => {
                    (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), o());
                  }}
                >
                  <span className="naw-card-who">{ar(n.id)}</span>
                  <span className="naw-card-text">
                    <span className="naw-card-head">
                      <span className="naw-card-title">
                        <strong>{`${nameOf(n.id)}, ${ai_2(i ? helper_55(i.name, i.role) : ie(e))}`}</strong>
                      </span>
                    </span>
                    <span>
                      {mixed(Ht(e, t))}
                      {n.added && <span className="naw-added">{' · נוסף על ידי הטראפיק'}</span>}
                    </span>
                  </span>
                  <span
                    className="naw-b4-tools"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="naw-tool"
                      aria-label={'הוספת ' + ie(e) + ' נוסף ' + (e.approval ? 'לאישור' : 'לידיעה')}
                      data-icontip={e.approval ? 'הוספת מאשר' : 'הוספת גורם לידיעה'}
                      onClick={() => qt(e, t)}
                    >
                      <RecoveredView_2 />
                    </button>
                    {n.added ? (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={'הסרת ' + first_2(nameOf(n.id))}
                        data-icontip="הסרה"
                        onClick={s}
                      >
                        <Glyph_50 />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="naw-tool"
                        aria-label={'איפוס הבחירה של ' + first_2(nameOf(n.id))}
                        data-icontip="איפוס"
                        onClick={s}
                      >
                        <Glyph_51 />
                      </button>
                    )}
                  </span>
                </div>
              </div>
            );
          }),
      i = (e) => {
        let t = zt(e);
        return Rt(e) ? (t.length ? t : [void 0]) : ready.length > 1 ? ready : [ready[0]];
      };
    ((body = (
      <div className="nbw-scroll naw-b4-scroll">
        <section className="nbw-section">
          <h3 className="naw-h">שיבוץ גורמים לאישור ולידיעה</h3>
          {appr.length > 0 && (
            <>
              <p className="naw-sub">גורמים לאישור</p>
              <div className="naw-cards naw-b4-cards">
                {appr.flatMap((e) => i(e).map((t) => card(e, t)))}
                {appr.flatMap((e) => (Rt(e) ? i(e).flatMap((t) => r(e, t)) : []))}
              </div>
            </>
          )}
          {inf.length > 0 && (
            <>
              <p className="naw-sub">גורמים לידיעה</p>
              <div className="naw-cards naw-b4-cards">{inf.flatMap((e) => [card(e), ...r(e)])}</div>
            </>
          )}
        </section>
      </div>
    )),
      (buttons = (
        <>
          <Btn k="primary" off={!otherTabs.every((e) => Yt(assign, e))} onClick={() => At('b9')}>
            אפשר להמשיך
          </Btn>
          <Btn k="dark" onClick={back}>
            הקודם
          </Btn>
        </>
      )));
  } else if (cur.startsWith('people:')) {
    let e = Be.find((e) => 'people:' + e.key === cur),
      people = ot && ot.t === e.key ? ot : null,
      n = people ? Jt(e, people) : en(e),
      sel =
        !people && Rt(e) && it?.startsWith(e.key + ':')
          ? zt(e).find((t) => it === e.key + ':' + t.key)
          : void 0,
      i = people ? xExtraValue : sel ? it : e.key,
      a = people ? chosen[xExtraValue] : chosen[i] || (sel ? Ut(assign, e, sel) : assign[H(e)]),
      sm = member(a),
      s = meName && V(e) && C[e.role] ? Ge(e.role) : '',
      c = tn(e, sm?.id);
    body = (
      <div className="nbw-scroll">
        <section className="nbw-section">
          <h3 className="naw-h">
            {quick && ge(e) ? (
              ai_2(`שינוי שיבוץ ${ie(e)}`)
            ) : s ? (
              `החלפת ${s} · ${ai_2(ie(e))}`
            ) : people && people.i === void 0 ? (
              <>
                {'הוספת '}
                {ai_2(ie(e))}
                {e.approval ? ' לאישור' : ' לידיעה'}
              </>
            ) : (
              <>
                {'שיבוץ '}
                {ai_2(ie(e))}
                {e.approval ? ' לאישור' : e.informed ? ' לידיעה' : ''}
              </>
            )}
          </h3>
          <div className="naw-people naw-tl" role="listbox" aria-label={'בחירת ' + ie(e)}>
            {n.length ? (
              n.map((m) => {
                let n = chip(m),
                  r = m.id === a;
                return (
                  <div
                    key={m.id}
                    role="option"
                    aria-selected={r}
                    tabIndex={0}
                    data-st={n.cls}
                    className={'naw-person' + (r ? ' naw-on' : '')}
                    onClick={() =>
                      setChosen((e) => ({
                        ...e,
                        [i]: m.id,
                      }))
                    }
                    onDoubleClick={() => (tn(e, m.id) ? Ye(e, m.id) : pick(e, m.id))}
                  >
                    <UserAvatar id={memberUser(m.id)} name={m.name} />
                    <span className="naw-pname">
                      <strong>{m.name}</strong>
                      <small>{mixed(`${count(m.id)} בריפים פעילים`)}</small>
                    </span>
                    {tn(e, m.id) && <span className="naw-merge-tag">כבר משובץ · מיזוג משימות</span>}
                    {V(e) && (
                      <button
                        type="button"
                        className="naw-row-info"
                        aria-label={`מה המצב ${isFemaleName(m.name) ? 'שלה' : 'שלו'}?`}
                        data-icontip={`מה המצב ${isFemaleName(m.name) ? 'שלה' : 'שלו'}?`}
                        onClick={(n) => {
                          (n.stopPropagation(), At(`queue:${e.key}:${m.id}`));
                        }}
                        onDoubleClick={(e) => e.stopPropagation()}
                      >
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <circle cx="10" cy="10" r="7.5" stroke="#666" strokeWidth="1.2" />
                          <path d="M10 9v4.5" stroke="#666" strokeWidth="1.3" strokeLinecap="round" />
                          <circle cx="10" cy="6.6" r=".9" fill="#666" />
                        </svg>
                      </button>
                    )}
                    <span className={'naw-chip naw-' + n.cls}>{n.label}</span>
                  </div>
                );
              })
            ) : (
              <p className="naw-empty-txt">אין בעלי תפקיד זמינים לתפקיד הזה.</p>
            )}
          </div>
        </section>
      </div>
    );
    let l = [
      'נשבץ',
      ...n.flatMap((t) => [
        `נשבץ את ${first_2(t.name)}`,
        ...(tn(e, t.id) ? [`נמזג את המשימה ל${first_2(t.name)}`] : []),
      ]),
    ];
    buttons = (
      <>
        <Btn k="primary" off={!sm} onClick={() => sm && (c ? Ye(e, sm.id) : pick(e, sm.id))}>
          <FwStackView
            labels={l}
            value={sm ? (c ? `נמזג את המשימה ל${first_2(sm.name)}` : `נשבץ את ${first_2(sm.name)}`) : 'נשבץ'}
          />
        </Btn>
        <Btn k="dark" onClick={back}>
          הקודם
        </Btn>
      </>
    );
  } else if (cur.startsWith('queue:')) {
    let rest = cur.slice(6),
      cut = rest.lastIndexOf(':'),
      r = rest.slice(0, cut),
      mid = rest.slice(cut + 1),
      a = Be.find((e) => e.key === r),
      m = member(mid),
      jobs = memberBriefs(data, mid),
      byDay = (e) => jobs.filter((t) => memberPlanDay(t, mid) === e),
      l = day || PLAN_DAYS.find((e) => byDay(e).length) || PLAN_DAYS[0],
      abs = m.absences.filter((e) => e.to >= new Date().toISOString().slice(0, 10));
    head = personHead(mid, `שיבוץ בריף ל${first_2(m.name)}`, Zn(mid));
    let setAvailOpen = (e) => (e === 'חופשה' ? 'vacation' : e === 'מחלה' ? 'sick' : 'away'),
      f = (e) => (e ? `${Number(e.slice(8, 10))}.${Number(e.slice(5, 7))}.${e.slice(0, 4)}` : ''),
      availOpen = (e) =>
        e === 'חופשה' ? 'בחופש' : e === 'מחלה' ? 'מחלה' : e === 'יום צילום' ? 'ביום צילום' : e;
    ((body = (
      <div className="nbw-scroll">
        <div className="naw-info-boxes">
          <section className="naw-info-box naw-abs" aria-label="היעדרויות מתוכננות">
            <h3>היעדרויות מתוכננות</h3>
            {abs.length ? (
              abs.map((e, t) => (
                <div key={t} className="naw-abs-row" data-tone={setAvailOpen(e.type)}>
                  <span className="naw-abs-type">{availOpen(e.type)}</span>
                  <span className="naw-abs-dates">
                    <span>
                      {'מ-\xA0'}
                      <bdi className="naw-abs-d">{f(e.from)}</bdi>
                    </span>
                    <span>
                      {e.to ? (
                        <>
                          {'עד\xA0'}
                          <bdi className="naw-abs-d">{f(e.to)}</bdi>
                        </>
                      ) : (
                        'אין צפי'
                      )}
                    </span>
                  </span>
                </div>
              ))
            ) : (
              <p>אין היעדרויות מתוכננות</p>
            )}
          </section>
          <section className="naw-info-box naw-notes" aria-label="הערות טראפיק">
            <h3>הערות טראפיק</h3>
            <p>{m.notes || 'אין הערות'}</p>
          </section>
        </div>
        <div className="naw-board">
          {dayTabs((e) => byDay(e).length, l, setDay)}
          <div className="naw-rows">
            {byDay(l).length ? (
              byDay(l).map((e, t) => Un(e, t + 1, mid, true))
            ) : (
              <p className="naw-empty-txt">אין בריפים מתוכננים ליום הזה.</p>
            )}
          </div>
        </div>
      </div>
    )),
      (buttons = (
        <>
          <Btn k="primary" onClick={() => pick(a, mid)}>
            {'נשבץ את '}
            {first_2(m.name)}
          </Btn>
          <Btn k="dark" onClick={back}>
            חזרה לרשימה
          </Btn>
        </>
      )));
  } else if (cur.startsWith('place:') || placeTab) {
    let e = An,
      n = placeTab ? value_5 : assign[H(e)],
      r = plans[n],
      shown = toSrc ? null : hover || r,
      inDay = shown && planDay(shown.date) === placeDay,
      rows = queues[placeDay] || [],
      s = inDay
        ? shown.beforeId === void 0
          ? rows.length
          : Math.max(
              0,
              rows.findIndex((e) => e.id === shown.beforeId),
            )
        : -1,
      isLater = placeDay === 'בהמשך',
      later = queues.בהמשך || [],
      dOf = (e) => (placeTab ? Mn(e) : memberPlanDate(e, n).slice(0, 10)),
      shownLater = shown && planDay(shown.date) === 'בהמשך' ? shown.date.slice(0, 10) : null,
      groupDates = pickDate
        ? [pickDate]
        : [...new Set([...later.map(dOf), ...(shownLater ? [shownLater] : [])])].sort(),
      unplace = () =>
        setPlans((e) => {
          let t = {
            ...e,
          };
          return (delete t[n], t);
        }),
      onPick = (e) => {
        (pickDate === null && pickPrev === null && setPickPrev(placeDay), r && unplace());
        let t = planDay(e);
        t === 'בהמשך' ? (setPickDate(e), setDay('בהמשך')) : (setPickDate(null), setDay(t));
      },
      onClear = () => {
        (r && unplace(), setDay(pickPrev ?? ''), setPickDate(null), setPickPrev(null));
      },
      dayHead = (e, t) => {
        let n = new Date(e + 'T12:00:00');
        return `${['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][n.getDay()]} · ${n.getDate()}.${n.getMonth() + 1} · ${t} ${t === 1 ? 'בריף' : 'בריפים'}`;
      };
    ((head = placeTab
      ? Xn('תעדוף בריף ללא שיבוץ')
      : personHead(n, `שיבוץ בריף ל${first_2(nameOf(n))}`, Zn(n))),
      (body = (
        <div className="nbw-scroll naw-board">
          <div className={'naw-source' + (toSrc ? ' naw-back' : '')} ref={srcRef}>
            {incoming(0, false, (!r && !drag?.active) || toSrc ? 'live' : 'empty')}
            {calOpen && (
              <div className="dp-pop naw-cal-pop" onClick={(e) => e.preventDefault()}>
                <DeadlinePicker
                  dateOnly
                  label="בחירת יום לשיבוץ"
                  value={pickDate || r?.date?.slice(0, 10) || ''}
                  onChange={onPick}
                  onClose={() => setCalOpen(false)}
                  reset={{
                    label: 'ניקוי בחירה',
                    onClick: onClear,
                  }}
                />
              </div>
            )}
          </div>
          {dayTabs(
            (e) => (queues[e] || []).length + (shown && planDay(shown.date) === e ? 1 : 0),
            placeDay,
            (e) => {
              (setDay(e), setPickDate(null), setPickPrev(null));
            },
          )}
          {isLater ? (
            <div className="naw-rows naw-later" ref={listRef}>
              {groupDates.length ? (
                groupDates.map((e) => {
                  let t = later.filter((t) => dOf(t) === e),
                    here = shownLater === e,
                    a = here
                      ? shown.beforeId !== void 0 && t.some((e) => e.id === shown.beforeId)
                        ? t.findIndex((e) => e.id === shown.beforeId)
                        : t.length
                      : -1;
                  return (
                    <div key={e} className="naw-group" data-group={e}>
                      <p className="naw-group-h">{dayHead(e, t.length + +!!here)}</p>
                      <div className="naw-group-rows">
                        {t.map((e, t) => (
                          <Fragment key={e.id}>
                            {a === t && incoming(t + 1)}
                            {Un(e, t + 1 + +(a >= 0 && a <= t), n)}
                          </Fragment>
                        ))}
                        {a === t.length && incoming(t.length + 1)}
                        {!t.length && a < 0 && <p className="naw-drop">לשיבוץ ביום זה, אפשר לגרור לכאן</p>}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="naw-empty-txt">אין בריפים בהמשך. אפשר לבחור יום ביומן.</p>
              )}
            </div>
          ) : (
            <div className="naw-rows" ref={listRef}>
              {rows.map((e, t) => (
                <Fragment key={e.id}>
                  {s === t && incoming(t + 1)}
                  {Un(e, t + 1 + +(s >= 0 && s <= t), n)}
                </Fragment>
              ))}
              {s === rows.length && incoming(rows.length + 1)}
              {!rows.length && s < 0 && (
                <p className="naw-empty-txt">אין בריפים ביום הזה. אפשר לגרור לכאן.</p>
              )}
            </div>
          )}
        </div>
      )));
    let b = () =>
      placeTab
        ? At(afterExec())
        : only && e && onLate
          ? finish(`${first_2(nameOf(n))} ${isFemaleName(nameOf(n)) ? 'שובצה' : 'שובץ'} לבריף.`, () =>
              onLate(e.role, n, plans[n]),
            )
          : toScreen('b3');
    buttons = (
      <>
        <Btn
          k="primary"
          off={!r}
          onClick={() => {
            r && helper_150(brief, r.date)
              ? M({
                  day: r.date.slice(0, 10),
                  go: b,
                })
              : b();
          }}
        >
          קבעתי, נמשיך
        </Btn>
        <Btn k="dark" onClick={back}>
          הקודם
        </Btn>
      </>
    );
  } else if (cur === 'b9' || cur === 'recap') {
    cur === 'recap' && (head = null);
    let informed = Be.filter((e) => e.informed && assign[H(e)]),
      t = Be.filter((e) => !e.informed).flatMap((e) => {
        let t = zt(e),
          n = t.map((t) => Ut(assign, e, t));
        return [
          ...(t.length > 1 && new Set(n).size > 1
            ? t.map((t, r) => ({
                t: e,
                e: t,
                id: n[r],
                key: e.key + ':' + t.key,
                duty: Vt(t) ? 'לאישור · חלק ' + Vt(t) : 'לאישור תוצרי ' + ai_2(ie(t)),
              }))
            : [
                {
                  t: e,
                  id: assign[H(e)],
                  key: e.key,
                  duty: duty(e),
                },
              ]),
          ...de.approvers
            .map((e, t) => ({
              x: e,
              i: t,
            }))
            .filter(({ x: t }) => e.approval && t.role === e.role)
            .map(({ x: t, i: n }) => ({
              t: e,
              e: execTabs.find((e) => e.role === t.of),
              id: t.id,
              key: e.key + ':x' + n,
              duty:
                t.of && execTabs.some((e) => e.role === t.of) && Vt(execTabs.find((e) => e.role === t.of))
                  ? 'לאישור · חלק ' + Vt(execTabs.find((e) => e.role === t.of))
                  : 'לאישור',
              xi: n,
              roleText: ((e) => (e ? helper_55(e.name, e.role) : void 0))(member(t.id)),
            })),
        ];
      }),
      n = (e) => {
        if (e.xi !== void 0) {
          (st({
            t: e.t.key,
            of: e.e?.role,
            i: e.xi,
          }),
            setChosen((t) => ({
              ...t,
              [xExtraValue]: e.id || '',
            })),
            At(`people:${e.t.key}`));
          return;
        }
        (st(null),
          at(e.e ? e.key : null),
          setChosen((t) => ({
            ...t,
            [e.e ? e.key : e.t.key]: e.id || '',
          })),
          At(`people:${e.t.key}`));
      },
      r = () =>
        note.trim() && noteMode === 'parallel'
          ? finish('הבריף יצא לדרך, וההשלמות נשלחו.', () => onParallel(We(assign), plans, note))
          : finish('הבריף יצא לדרך. שיהיה בהצלחה.', () => onApprove(We(assign), plans)),
      i = !execTabs.some((e) => assign[H(e)]),
      a = !i && execTabs.some((e) => !assign[H(e)]);
    ((body =
      cur === 'b9' ? (
        <div className="naw-ready">
          <h2>
            {i ? (
              <>
                {'זהו '}
                {first_2(N)}, הבריף מוכן לשליחה.
                <br />
                <span>
                  {ee ? 'תני' : 'תן'}
                  {' אישור, ונשבץ צוות בהמשך.'}
                </span>
              </>
            ) : a ? (
              <>
                {'זהו '}
                {first_2(N)}, הבריף מוכן לשליחה.
                <br />
                <span>
                  {ee ? 'תני' : 'תן'}
                  {' אישור ונשלח למי ששובץ.'}
                </span>
              </>
            ) : (
              <>
                {'זהו '}
                {first_2(N)}, הצוות מוכן.
                <br />
                <span>
                  {ee ? 'תני' : 'תן'}
                  {' אישור ונשלח לכולם.'}
                </span>
              </>
            )}
          </h2>
          <div className={'naw-faces' + (t.length > 3 ? ' is-many' : '') + (t.length > 4 ? ' is-more' : '')}>
            {t.map((e) => (
              <div key={e.key} className="naw-face">
                {ar(e.id, true, () => n(e))}
                <strong>{e.id ? nameOf(e.id) : 'טרם שובץ'}</strong>
                <small>
                  {ai_2(e.roleText || (e.id && exec(e.id)) || ie(e.t))}
                  {' · '}
                  {e.duty}
                </small>
              </div>
            ))}
          </div>
          {informed.length > 0 && (
            <p className="naw-inf">
              {'לידיעה: '}
              {[
                ...informed.map((e) => `${nameOf(assign[H(e)])} · ${ie(e)}`),
                ...de.informed
                  .filter((t) => informed.some((e) => e.role === t.role))
                  .map((e) => `${nameOf(e.id)} · ${ie(Be.find((t) => t.informed && t.role === e.role))}`),
              ].join(', ')}
            </p>
          )}
        </div>
      ) : (
        <div className="nbw-scroll">
          <section className="nbw-section">
            <h3 className="naw-h">סיכום השיבוץ</h3>
            <div className="naw-boxes">
              {[
                ...t,
                ...Be.filter((e) => e.informed).map((e) => ({
                  t: e,
                  id: assign[H(e)],
                  key: e.key,
                  duty: duty(e),
                })),
              ]
                .sort((e, t) => Be.indexOf(e.t) - Be.indexOf(t.t))
                .map(({ t: e, id: t, key, duty: r }) => {
                  let i = t ? plans[t] : void 0;
                  return (
                    <div key={key} className="naw-box">
                      <strong>
                        {ai_2(ie(e))}
                        {' · '}
                        {r}
                      </strong>
                      <p>
                        {t ? nameOf(t) : 'עוד לא שובץ'}
                        {V(e) && i
                          ? ` · ${planDay(i.date) === 'בהמשך' ? 'בהמשך' : 'ל' + planDay(i.date)}`
                          : ''}
                      </p>
                    </div>
                  );
                })}
              {note.trim() && (
                <div className="naw-box">
                  <strong>השלמות שנשלחו ל{first_2(accName)}</strong>
                  <p>{note}</p>
                </div>
              )}
            </div>
          </section>
        </div>
      )),
      (buttons = (
        <>
          <Btn k="primary" off={!Xt} onClick={r}>
            אפשר לאשר
          </Btn>
          <Btn k="dark" onClick={back}>
            הקודם
          </Btn>
          {cur === 'b9' && <Btn onClick={() => At('recap')}>לצפות בסיכום</Btn>}
        </>
      )));
  } else if (cur === 'quick') {
    let e = execTabs[0],
      people = e ? en(e) : [],
      sel = e ? chosen[e.key] : '',
      todayCount = (e) => memberQueue(data, e, PLAN_DAYS[0]).length;
    ((body = (
      <div className="nbw-scroll">
        <section className="nbw-section">
          <h3 className="naw-h">קופה מהירה מ{first_2(accName)}</h3>
          <div className="naw-quick-box">
            <p>
              {Object.values(brief.roleTasks || {})
                .filter(Boolean)
                .join(' ') ||
                brief.background ||
                brief.title}
            </p>
            {brief.materials?.trim() && (
              <small>
                {'חומרים: '}
                {brief.materials.split('\n')[0]}
              </small>
            )}
          </div>
          <p className="naw-sub">מי מהצוות?</p>
          <div className="naw-people">
            {people.map((m) => (
              <div
                key={m.id}
                role="option"
                aria-selected={m.id === sel}
                tabIndex={0}
                className={'naw-person naw-qp' + (m.id === sel ? ' naw-sel-red' : '')}
                onClick={() =>
                  setChosen((n) => ({
                    ...n,
                    [e.key]: m.id,
                  }))
                }
              >
                <UserAvatar id={memberUser(m.id)} name={m.name} />
                <span className="naw-pname">
                  {m.name}
                  {' · '}
                  {todayCount(m.id)}
                  {' בריפים להיום'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    )),
      (buttons = (
        <>
          <Btn
            k="primary"
            off={!sel}
            onClick={() => {
              if (!e || !sel) return;
              let top = memberQueue(data, sel, PLAN_DAYS[0]).filter((e) => e.id !== brief.id)[0],
                a = {
                  ...assign,
                  [H(e)]: sel,
                },
                o = {
                  ...plans,
                  [sel]: {
                    date: dateForPlanDay(PLAN_DAYS[0]),
                    beforeId: top?.id,
                  },
                };
              (setAssign(a),
                setPlans(o),
                Be.every((t) => t === e || a[H(t)])
                  ? finish('הקופה המהירה בדרך לסטודיו.', () => onApprove(a, o))
                  : At('b3'));
            }}
          >
            לאשר ולשבץ
          </Btn>
          <Btn k="dark" onClick={() => At('b1')}>
            לכל הפרטים
          </Btn>
          <Btn
            onClick={() => {
              (setNoteMode('return'), At('note'));
            }}
          >
            לדחות עם סיבה
          </Btn>
        </>
      )));
  } else cur === 'go' && ((head = null), (buttons = null), (body = <NbwLaunchView text={byeText} />));
  return (
    <div
      className="nbw-backdrop"
      dir="rtl"
      lang="he"
      onPointerDown={(e) => {
        e.target === e.currentTarget && cur !== 'go' && onClose();
      }}
    >
      <div
        className={
          'nbw-card naw-wz naw-card-' +
          cur.split(':')[0] +
          (meName ? ' naw-wz-round' : '') +
          (fromAbsence ? ' naw-wz-abs' : '') +
          (cur === 'go' ? ' nbw-center' : '')
        }
        role="dialog"
        aria-modal="true"
        aria-label={'אישור ושיבוץ · ' + brief.title}
        onKeyDown={(e) => {
          e.key === 'Escape' && (e.stopPropagation(), onClose());
        }}
      >
        {cur !== 'go' && (
          <WizardToolsV2
            onClose={onClose}
            onStart={ct.length > 1 && !quick ? () => lt([F ? 'quick' : 'b1']) : void 0}
            onForm={onForm}
          />
        )}
        {head}
        {body}
        {buttons && <div className="nbw-actions">{buttons}</div>}
        {pr}
        {xe && (
          <NbwBackdropView
            top={`${brief.client} · ${brief.title}`}
            title="הבריף כבר בעבודה"
            text={
              <>
                {nameOf(brief.assignees[xe.t.role])}{' '}
                {isFemaleName(nameOf(brief.assignees[xe.t.role])) ? 'כבר התחילה' : 'כבר התחיל'}
                {' לעבוד על הבריף'}
                <br />
                {`להעביר אותו בכל זאת ל${nameOf(xe.id)}?`}
              </>
            }
            onClose={() => G(null)}
            actions={[
              {
                label: 'להעביר',
                primary: true,
                onClick: () => {
                  let e = xe;
                  (G(null), pick(e.t, e.id, true));
                },
              },
              {
                label: 'ביטול',
                onClick: () => G(null),
              },
            ]}
          />
        )}
        {j && (
          <RecoveredView
            brief={brief}
            day={j.day}
            onOther={() => M(null)}
            onContinue={() => {
              let t = j.go,
                n = j.day;
              (M(null), props.onPastDeadline?.(n), t());
            }}
          />
        )}
        {O && (
          <NbwBackdropView
            top={`${brief.client} · ${brief.title}`}
            title="לאפס את השינויים בשיבוץ?"
            text="הצוות יחזור למה שהגיע מהטופס: בעלי התפקיד, ההנחיות והמיזוגים, בלי מיקוד טראפיק."
            onClose={() => A(false)}
            actions={[
              {
                label: 'איפוס שינויים',
                primary: true,
                onClick: Je,
              },
              {
                label: 'ביטול',
                onClick: () => A(false),
              },
            ]}
          />
        )}
        {drag?.active &&
          createPortal(
            <div
              className="naw-drag"
              dir="rtl"
              style={{
                left: drag.x,
                top: drag.y,
                width: drag.w,
                height: drag.h,
              }}
            >
              {incoming(0, true)}
            </div>,
            document.body,
          )}
      </div>
    </div>
  );
}

export function FwStackView({ labels, value: t }) {
  return (
    <span className="fw-stack">
      {[...new Set([t, ...labels])].map((e) => (
        <span key={e} className={e === t ? void 0 : 'fw-ghost'} aria-hidden={e === t ? void 0 : true}>
          {e}
        </span>
      ))}
    </span>
  );
}

export const helper_166 = (e) => e.replace(/AI/g, 'AI‏');

export const helper_167 = (e) => String(e).padStart(2, '0');

export const value_67 = {
  קריאייטיב: ['מנהל קריאייטיב', 'מנהל סושיאל'],
  סושיאל: ['מנהל קריאייטיב', 'ארט', 'קופי'],
  סטודיו: ['מנהל קריאייטיב'],
  'סטודיו AI': ['מנהל קריאייטיב'],
};

export const quickFn = (e) =>
  helper_89(e)
    ? 'quick'
    : e.roundKind === 'fix'
      ? e.request === 'תיקוני לקוח'
        ? 'client'
        : 'fix'
      : e.roundKind === 'rethink'
        ? 'rethink'
        : 'cont';

export const value_68 = 160;

export const nbwHasAttachFn = (e) => {
  e.closest('.rf-quick-links') ||
    e.classList.contains('nbw-has-attach') ||
    ((e.style.height = 'auto'), (e.style.height = Math.min(e.scrollHeight + 2, value_68) + 'px'));
};

export const value_69 = {
  fix: 'תיקוני סבב',
  client: 'תיקוני לקוח',
  rethink: 'בריף כיוונים חדשים',
  cont: 'בריף המשך',
  quick: 'קופה מהירה',
};

export function RfSumView({
  draft,
  author,
  members,
  onClose,
  onSend,
  onSaveDraft,
  onSummary,
  onAnother,
  onRestart,
  onNew,
}) {
  let u = quickFn(draft),
    d = u === 'quick',
    p = u === 'rethink',
    m = u === 'client',
    h = u === 'fix' || m,
    g = u === 'fix',
    _ = rowMeta(draft),
    v = draft.rowDept || _.dept,
    y = ACTIONS[v] || [],
    b = u === 'cont',
    x = m || p || b,
    S = p || b,
    C = g || x,
    w = useMemo(
      () =>
        helper_90(
          C
            ? {
                ...draft,
                roles: Object.keys(draft.carryTeam || {}),
              }
            : draft,
          members,
        ),
      [draft, members, C],
    ),
    [T, E] = useState(() =>
      Object.fromEntries(
        w.map((t) => [
          t.seat,
          draft.stage === 'draft' && draft.roles.includes(t.seat) && !!draft.roleTasks?.[t.seat]?.trim(),
        ]),
      ),
    ),
    D = useRef(null),
    [O, k] = useState(1),
    [A, j] = useState(false),
    [M, N] = useState(null),
    [ee, te] = useState(() =>
      Object.fromEntries(
        w.map((t) => [t.seat, helper_29(draft, t.seat).filter((e) => !NON_APPROVAL_ROLES.includes(e))]),
      ),
    ),
    P = DEPT_ROLES[v] || [],
    F = [...new Set(Object.keys(draft.carryTeam || {}).map((e) => resolveMessageFor_2(first(e))))].filter(
      (e) => P.some((t) => t.label === e),
    ),
    [ne, z] = useState(() =>
      draft.stage === 'draft' && draft.roles.length && Object.keys(draft.roleTasks || {}).length
        ? P.filter((t) => draft.roles.includes(t.role)).map((e) => e.label)
        : F,
    ),
    [re, V] = useState(() => Object.fromEntries(P.map((t) => [t.label, draft.roleTasks?.[t.role] || '']))),
    [H, ie] = useState(() =>
      Object.fromEntries(
        P.map((t) => {
          let n = Object.keys(draft.carryTeam || {}).find((e) => first(e) === t.role) || t.role;
          return [t.label, helper_29(draft, n).filter((e) => !NON_APPROVAL_ROLES.includes(e))];
        }),
      ),
    );
  useEffect(() => {
    if (!M) return;
    let e = (e) => {
      e.target.closest?.('.nbw-drop') || N(null);
    };
    return (
      document.addEventListener('pointerdown', e),
      () => document.removeEventListener('pointerdown', e)
    );
  }, [M]);
  let [ae, oe] = useState(draft.background || ''),
    [se, ce] = useState(draft.clientFeedback || ''),
    [le, ue] = useState(() => Object.fromEntries(w.map((t) => [t.seat, draft.roleTasks?.[t.seat] || '']))),
    [de, U] = useState(
      g || (draft.stage === 'draft' && draft.roleTasks && Object.keys(draft.roleTasks).length)
        ? draft.deadline
        : '',
    ),
    [fe, W] = useState(() =>
      h
        ? []
        : ((p || u === 'cont') && !(draft.actions || []).length
            ? draft.prevActions || []
            : draft.actions || []
          )
            .map((e) => y.find((t) => t.short === e)?.name || e)
            .filter((e) => y.some((t) => t.name === e)),
    ),
    [pe, me] = useState(''),
    [ge, _e] = useState(() => (draft.informed || []).map((e) => (e === 'קופירייטרים' ? 'קופי' : e))),
    [ve, ye] = useState((draft.stage === 'draft' && draft.deliverables) || ''),
    [xe, G] = useState(draft.materials || ''),
    [Ce, we] = useState(draft.directions || 1),
    [Te, Ee] = useState(false),
    [De, Oe] = useState(''),
    [ke, Ae] = useState(false),
    je = useRef(null),
    Me = resizeFn(ke, je, 290),
    [Ne, Pe] = useState(false),
    [Fe, Ie] = useState('off'),
    [Le, Re] = useState(''),
    [ze, Be] = useState('form'),
    [Ve, He] = useState(false),
    Ue = JSON.stringify([T, ne, re, ae, se, le, de, fe, pe, ge, ve, xe, Ce]),
    [We] = useState(Ue),
    Ge = () => {
      Ue === We ? onRestart?.() : He(true);
    },
    [Ke, qe] = useState(() => briefTraffic(draft)),
    Je = USERS[author]?.full || '',
    Ye = addressesAsFemale(Je, author),
    Xe = USERS[briefAccount(draft)]?.full || Je,
    Ze = fe.map((e) => y.find((t) => t.name === e)?.short || e).concat(pe.trim() ? [pe.trim()] : []),
    Qe = !!de && !isWeekendDate(de),
    $e = w.some((e) => (le[e.seat] || '').trim()),
    et = w.some((e) => T[e.seat] && (le[e.seat] || '').trim()),
    tt = !draft.deadlineFloor || de >= draft.deadlineFloor,
    nt = ne.length > 0 && ne.every((e) => (re[e] || '').trim()),
    rt = b
      ? {
          1: Qe,
          2: Ze.length > 0,
          3: nt,
          4: !!ve.trim(),
        }
      : p
        ? {
            1: Qe,
            2: !!ae.trim() && Ze.length > 0,
            3: nt,
            4: !!ve.trim(),
          }
        : {
            1: Qe,
            2: !!se.trim(),
            3: et,
            4: !!ve.trim(),
          },
    it = x
      ? rt[1] && rt[2] && rt[3] && rt[4]
      : g
        ? Qe && tt && et
        : d
          ? !!ae.trim()
          : Qe && $e && !!ve.trim() && (h || Ze.length > 0) && (!m || !!se.trim()) && (!p || !!ae.trim()),
    at = (e) => (Te && e ? ' nbw-missing' : ''),
    ot = () => w.filter((e) => T[e.seat] && (le[e.seat] || '').trim()),
    st = () => {
      let t = {};
      for (let e of ot())
        t[first(e.seat)] = [...new Set([...(t[first(e.seat)] || []), ...(ee[e.seat] || [])])];
      return {
        ...draft,
        background: '',
        clientFeedback: se.trim(),
        deadline: de || draft.deadline,
        actions: ['תיקונים'],
        roles: ot().map((e) => e.seat),
        roleTasks: Object.fromEntries(ot().map((e) => [e.seat, (le[e.seat] || '').trim()])),
        approvers: [...new Set(Object.values(t).flat())],
        roleApprovers: t,
        approverAssignments: {},
        informed: ge.map((e) => (e === 'קופי' ? 'קופירייטרים' : e)),
        deliverables: ve.trim(),
        materials: xe.trim(),
        directions: Ce,
      };
    },
    ct = () => {
      let t = ne.map((e) => LABEL_ROLE[e] || e),
        n = Object.keys(draft.carryTeam || {}),
        r = Object.fromEntries(
          t.flatMap((t) => {
            let r = n.find((e) => first(e) === t);
            return r ? [[t, draft.carryTeam[r]]] : [];
          }),
        ),
        i = Object.fromEntries(ne.map((e) => [LABEL_ROLE[e] || e, H[e] || []]));
      return {
        ...draft,
        background: ae.trim(),
        clientFeedback: void 0,
        deadline: de || draft.deadline,
        actions: Ze,
        roles: t,
        carryTeam: r,
        roleTasks: Object.fromEntries(ne.map((e) => [LABEL_ROLE[e] || e, (re[e] || '').trim()])),
        roleLabels: Object.fromEntries(ne.map((e) => [LABEL_ROLE[e] || e, e])),
        approvers: [...new Set(Object.values(i).flat())],
        roleApprovers: i,
        approverAssignments: {},
        informed: ge.map((e) => (e === 'קופי' ? 'קופירייטרים' : e)),
        deliverables: ve.trim(),
        materials: xe.trim(),
        directions: Ce,
      };
    },
    lt = (t) =>
      Ke === briefTraffic(draft)
        ? t
        : {
            ...t,
            trafficId: Ke,
            trafficOverride: true,
          },
    ut = () => lt(dt()),
    dt = () =>
      S
        ? ct()
        : x
          ? st()
          : g
            ? {
                ...draft,
                background: '',
                clientFeedback: void 0,
                deadline: de || draft.deadline,
                actions: ['תיקונים'],
                informed: [],
                deliverables: '',
                directions: void 0,
                materials: xe.trim(),
                roles: w.filter((e) => T[e.seat] && (le[e.seat] || '').trim()).map((e) => e.seat),
                roleTasks: Object.fromEntries(
                  w
                    .filter((e) => T[e.seat] && (le[e.seat] || '').trim())
                    .map((e) => [e.seat, (le[e.seat] || '').trim()]),
                ),
              }
            : d
              ? {
                  ...draft,
                  background: ae.trim(),
                  materials: xe.trim(),
                }
              : {
                  ...draft,
                  background: ae.trim(),
                  clientFeedback: m ? se.trim() : void 0,
                  deadline: de || draft.deadline,
                  actions: h ? ['תיקונים'] : Ze,
                  roleTasks: Object.fromEntries(w.map((e) => [e.seat, (le[e.seat] || '').trim()])),
                  informed: ge.map((e) => (e === 'קופי' ? 'קופירייטרים' : e)),
                  deliverables: ve.trim(),
                  materials: xe.trim(),
                  directions: Ce,
                },
    ft = () =>
      window.setTimeout(() => {
        let e = D.current;
        if (!e) return;
        let t = e.querySelector('.nbw-missing') || (!d && !$e ? e.querySelector('.rf-seat textarea') : null);
        t &&
          (t.scrollIntoView({
            block: 'center',
            behavior: 'smooth',
          }),
          t.focus({
            preventScroll: true,
          }));
      }, 0),
    pt = () => {
      if ((Ee(true), !rt[O])) {
        ft();
        return;
      }
      (Ee(false), k((e) => Math.min(4, e + 1)));
    },
    mt = () => {
      if ((Ee(true), Oe(''), x && !it && !A)) {
        (k([1, 2, 3, 4].find((e) => !rt[e]) || 4), ft());
        return;
      }
      if (!it) {
        (Oe(!d && !g && !$e ? 'יש לכתוב הנחיות לבעל תפקיד אחד לפחות.' : 'יש להשלים את שדות החובה המסומנים.'),
          ft());
        return;
      }
      onSend(ut()) && (Be('sent'), window.setTimeout(() => Be('next'), 1900));
    };
  useLayoutEffect(() => {
    D.current?.querySelectorAll('textarea').forEach((e) => nbwHasAttachFn(e));
  }, [ze]);
  let ht = (e, t, n) => (
      <button
        type="button"
        className={'rf-sum' + (n ? ' is-off' : '')}
        aria-label={e}
        data-icontip={n ? 'אין סיכום' : void 0}
        disabled={n}
        onClick={t}
      >
        <ChevronDownV2 />
      </button>
    ),
    gt = (e, t, n, r, i) => (
      <h3 className="rf-sec-h">
        <span className="nbw-sec-title">
          {e}
          {' · '}
          {t}
          {r && <b>{' *'}</b>}
          {i && (
            <span className="naw-info" data-icontip={i} data-icontip-long="">
              <InfoSoft />
            </span>
          )}
        </span>
        {n}
      </h3>
    ),
    _t = (e, t, n, r, i, a) => (
      <section className="nbw-section">
        {gt(e, t, r, i, a)}
        {n}
      </section>
    ),
    vt = (
      <Field label="מועד הגשה" req>
        <span className="nbw-date-wrap">
          <button
            ref={je}
            type="button"
            className={'nbw-input nbw-date dp-trigger' + at(!Qe || !tt)}
            aria-label="מועד הגשה"
            aria-haspopup="dialog"
            aria-expanded={ke}
            onClick={() => Ae((e) => !e)}
          >
            <CalendarV2 />
            <span className={de ? '' : 'nbw-ph'}>
              {de ? (
                <bdi dir="ltr">{`${de.slice(8, 10)}.${de.slice(5, 7)}.${de.slice(0, 4)} · ${de.slice(11, 16)}`}</bdi>
              ) : (
                'בחירת מועד'
              )}
            </span>
          </button>
          {ke && (
            <span
              className="dp-pop"
              style={
                Me ?? {
                  visibility: 'hidden',
                }
              }
              onClick={(e) => e.preventDefault()}
            >
              <DeadlinePicker value={de} min={draft.deadlineFloor} onChange={U} onClose={() => Ae(false)} />
            </span>
          )}
        </span>
        {Te && de && isWeekendDate(de) && <small className="nbw-err">אין הגשות בסוף השבוע</small>}
      </Field>
    ),
    yt = (e, t) => (
      <Field label={e} req>
        <div className="nbw-input rf-ro">{t || '—'}</div>
      </Field>
    ),
    bt = 0,
    xt = () => ++bt,
    St = (
      <>
        <div className="nbw-grid">
          {yt('מספר הבריף', displayBriefNumber(draft))}
          {yt('לקוח', draft.client)}
          {yt('נושא', draft.title)}
          {yt('סיווג', draft.topic || _.action)}
        </div>
        <p className="rf-ro-note">ממולא מהבריף הסגור, לקריאה בלבד</p>
      </>
    ),
    Ct = _t(xt(), 'פרטים בסיסיים', St),
    wt = h ? (
      <section className="nbw-section">
        {gt(xt(), 'מועד הגשה', void 0, true)}
        <div className="rf-deadline">{vt}</div>
      </section>
    ) : null,
    Tt = m
      ? _t(
          xt(),
          'משוב הלקוח',
          <textarea
            className={'nbw-input nbw-area-sm rf-general' + at(!se.trim())}
            placeholder="משוב כללי של הלקוח על כל העבודה. אפשר להדביק את המייל של הלקוח. התיקונים לכל תפקיד או צוות נכתבים בתיבה הייעודית להם בהמשך."
            value={se}
            onChange={(e) => ce(e.target.value)}
          />,
          void 0,
          true,
        )
      : null,
    Et = _t(
      xt(),
      h ? 'הנחיה כללית לכל הצוות' : p ? 'משוב הלקוח והכיוון החדש' : 'רקע להמשך',
      <textarea
        className={'nbw-input nbw-area-sm rf-general' + (p ? at(!ae.trim()) : '')}
        placeholder={
          h
            ? 'תיקונים שנוגעים לכולם, למשל: הלוגו בגודל אחיד בכל הגרסאות'
            : p
              ? 'מה הלקוח אמר על מה שנשלח, ועל מה הכיוונים החדשים צריכים לענות? למשל: הלקוח מחפש קונספט צעיר ונועז יותר'
              : 'מה חשוב שכל הצוות ידע לפני ההמשך? למשל: הלקוח אישר את הכיוון ומבקש להרחיב לבאנרים'
        }
        value={ae}
        onChange={(e) => oe(e.target.value)}
      />,
      ht('היסטוריית הסבבים', () => onSummary(draft)),
      p,
    ),
    Dt = h
      ? null
      : _t(
          xt(),
          'המשימה · ' + helper_166(v),
          <div className="nbw-deadline-row rf-task-row">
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
                  className={'nbw-input nbw-drop-btn' + at(!Ze.length)}
                  aria-haspopup="dialog"
                  onClick={() => {
                    (Re(pe), Ie(pe.trim() ? 'done' : 'off'), Pe(true));
                  }}
                >
                  <span className={Ze.length ? '' : 'nbw-ph'}>
                    {Ze.length ? helper_166(Ze.join(', ')) : 'בחירה מהרשימה'}
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="#666"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 6l4 4 4-4" />
                  </svg>
                </button>
              </div>
            </Field>
            {vt}
          </div>,
        ),
    Ot = _t(
      xt(),
      h ? 'תיקונים לכל בעל תפקיד' : p ? 'כיוונים חדשים לכל בעל תפקיד' : 'הנחיות לכל בעל תפקיד',
      <div className="rf-seats">
        {w.map((t) => {
          let n = isFemaleName(t.name) ? 'צריכה' : 'צריך';
          return (
            <div key={t.seat} className="rf-seat">
              <div className="rf-seat-h">
                <span>
                  {h ? 'תיקונים ל' : p ? 'כיוונים חדשים ל' : 'הנחיות ל'}
                  {t.first}
                  {' · '}
                  {helper_166(t.role)}
                </span>
                {ht(
                  'הסיכום של ' + t.first + ' מהסבב הקודם',
                  () => onSummary(draft, [t.memberId]),
                  !helper_92(draft, t.memberId),
                )}
              </div>
              <textarea
                className="nbw-input nbw-area-sm"
                placeholder={`מה ${t.first} ${n} ${h ? 'לתקן' : p ? 'לחשוב מחדש' : 'לבצע'}?`}
                value={le[t.seat] || ''}
                onChange={(e) =>
                  ue((n) => ({
                    ...n,
                    [t.seat]: e.target.value,
                  }))
                }
              />
            </div>
          );
        })}
      </div>,
      void 0,
      false,
      `צוות הסבב הקודם, שורה לכל בעל תפקיד. שורה שתישאר ריקה, ${isFemaleName(USERS[briefTraffic(draft)]?.full || '') ? 'הטראפיקית' : 'הטראפיק'} תסיר את בעל התפקיד בשיבוץ.`,
    ),
    kt = value_67[v] || [],
    At = kt.length
      ? _t(
          xt(),
          'תפקידים לידיעה',
          <div className="nbw-inline-checks">
            {kt.map((e) => {
              let t = ge.includes(e);
              return (
                <label key={e} className="nbw-check">
                  <input
                    type="checkbox"
                    checked={t}
                    onChange={() => _e((n) => (t ? n.filter((t) => t !== e) : [...n, e]))}
                  />
                  <span>{helper_140(e)}</span>
                </label>
              );
            })}
          </div>,
          void 0,
          false,
          'מי שמסומן לידיעה מחובר לצ׳אט הבריף ומקבל עדכונים, בלי משימה ובלי אישור. לא חובה.',
        )
      : null,
    jt = (
      <section className="nbw-section">
        {gt(xt(), 'תוצרים וחומרים')}
        <Field
          label={
            <span className="nbw-label-row">
              <span>
                {'תוצרים '}
                <b>*</b>
              </span>
              <span className="nbw-stepper">
                <span>מס. כיוונים</span>
                <button type="button" aria-label="פחות כיוונים" onClick={() => we((e) => Math.max(1, e - 1))}>
                  −
                </button>
                <b>{Ce}</b>
                <button type="button" aria-label="עוד כיוון" onClick={() => we((e) => Math.min(9, e + 1))}>
                  +
                </button>
              </span>
            </span>
          }
        >
          <textarea
            className={'nbw-input nbw-area-sm' + at(!ve.trim())}
            placeholder="תוצר בכל שורה. למשל: לוגו למהלך · 3 חלופות לשם"
            value={ve}
            onChange={(e) => ye(e.target.value)}
          />
        </Field>
        <Field label="חומרים וקישורים">{Mt()}</Field>
      </section>
    );
  function Mt() {
    return (
      <span className="nbw-attach-wrap">
        <textarea
          className="nbw-input nbw-area-sm nbw-has-attach"
          placeholder="קישור בכל שורה"
          value={xe}
          onChange={(e) => G(e.target.value)}
        />
        <label className="nbw-attach" aria-label="צירוף קובץ">
          <input
            type="file"
            multiple
            className="sr-only"
            onChange={(e) => {
              let t = Array.from(e.target.files || []).map((e) => e.name);
              (t.length && G((e) => [e.trim(), ...t].filter(Boolean).join('\n')), (e.target.value = ''));
            }}
          />
          <svg
            width="24"
            height="24"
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
    );
  }
  let Nt = (e, t, n) => (
      <h3 className="rf-sec-h">
        <span className="nbw-sec-title">
          {e}
          {n && <b>{' *'}</b>}
        </span>
        {t}
      </h3>
    ),
    Pt = draftFn_2(draft),
    Ft = draft.folderLink,
    It = draft.quickBase
      ? rowMeta({
          ...draft,
          ...draft.quickBase,
          quickFix: void 0,
        }).dept
      : v,
    Lt = (
      <section className="nbw-section rf-quick-links">
        {Nt('קישורים')}
        {Pt && (
          <a className="rf-link-row" href={Pt} target="_blank" rel="noopener noreferrer">
            <span>
              {mixed(helper_166(`קובץ העבודה: ${displayBriefNumber(draft)} · ${draft.title} · ${It}`))}
            </span>
            <Glyph_5 />
          </a>
        )}
        {Ft && (
          <div className="rf-link-row">
            <span>
              <bdi dir="ltr">{Ft}</bdi>
            </span>
            <NonScalingStrokeGlyph width={20} height={17.6} />
          </div>
        )}
        {Mt()}
      </section>
    ),
    Rt = (t) => {
      let r = helper_29(draft, t)
        .filter((e) => !NON_APPROVAL_ROLES.includes(e))
        .map((r) => {
          let i = helper_30(draft, t, r),
            a = members.find((e) => e.id === i)?.name || USERS[i]?.full;
          return a ? `${a}, ${helper_55(a, r)}` : '';
        })
        .filter(Boolean);
      return r.length ? `נדרש אישור של ${r.join(' ושל ')} על התיקונים` : '';
    },
    zt = (
      <Field label="טראפיק">
        <NbwDropView
          value={USERS[Ke]?.full || ''}
          placeholder="טראפיק"
          open={M === 'traffic'}
          onToggle={() => N((e) => (e === 'traffic' ? null : 'traffic'))}
        >
          {TRAFFICS.map((e) => (
            <button
              key={e}
              type="button"
              role="option"
              aria-selected={Ke === e}
              className={Ke === e ? 'nbw-sel' : ''}
              onClick={() => {
                (qe(e), N(null));
              }}
            >
              {USERS[e]?.full}
            </button>
          ))}
        </NbwDropView>
      </Field>
    ),
    Bt = (
      <>
        <section className="nbw-section rf-fix-deadline">
          <div className="naw-b1-row is-q3">
            {vt}
            {zt}
            <span />
          </div>
        </section>
        {w.map((e) => {
          let t = isFemaleName(e.name) ? 'צריכה' : 'צריך',
            n = !!T[e.seat],
            r = Rt(e.seat);
          return (
            <section key={e.seat} className="nbw-section rf-seat rf-fix-seat">
              <label className="rf-check-h">
                <input
                  type="checkbox"
                  checked={n}
                  onChange={(t) =>
                    E((n) => ({
                      ...n,
                      [e.seat]: t.target.checked,
                    }))
                  }
                />
                <span>{`תיקונים ל${e.first} · ${helper_166(e.role)}`}</span>
              </label>
              <textarea
                className="nbw-input nbw-area-sm"
                aria-label={`תיקונים ל${e.first}`}
                placeholder={`מה ${e.first} ${t} לתקן?`}
                value={le[e.seat] || ''}
                onChange={(t) => {
                  let r = t.target.value;
                  (ue((t) => ({
                    ...t,
                    [e.seat]: r,
                  })),
                    r.trim() &&
                      !n &&
                      E((t) => ({
                        ...t,
                        [e.seat]: true,
                      })));
                }}
              />
              {r && <p className="rf-approver-note">{mixed(r)}</p>}
            </section>
          );
        })}
        {Lt}
      </>
    ),
    Vt = (
      <Field label="מה נדרש?" req>
        <div className="nbw-drop">
          <button
            type="button"
            className={'nbw-input nbw-drop-btn' + at(!Ze.length)}
            aria-label="מה נדרש?"
            aria-haspopup="dialog"
            onClick={() => {
              (Re(pe), Ie(pe.trim() ? 'done' : 'off'), Pe(true));
            }}
          >
            <span className={Ze.length ? '' : 'nbw-ph'}>
              {Ze.length ? helper_166(Ze.join(', ')) : 'בחירה מהרשימה'}
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="#666"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
        </div>
      </Field>
    ),
    Ht = (e, t) => (
      <Field label={e}>
        <div className="nbw-input naw-ro rf-ro">
          <span>{t || '—'}</span>
        </div>
      </Field>
    ),
    Ut = (
      <>
        <Section n={1} title="פרטים בסיסיים">
          <div className="nbw-grid naw-grid naw-b1">
            <div className="naw-b1-row is-q4">
              {Ht('מספר הבריף', displayBriefNumber(draft))}
              {Ht('לקוח', draft.client)}
              {zt}
              {Ht('סוג הבריף', helper_166(v))}
            </div>
            <div className="naw-b1-row is-q2">
              {Ht('נושא', draft.title)}
              {Ht('סיווג', draft.topic || draft.prevAction || _.action)}
            </div>
            <div className="naw-b1-row is-q4">
              {vt}
              <span />
              <span />
              <span />
            </div>
          </div>
        </Section>
        <Section n={2} title="קישורים">
          <div className="rf-quick-links rf-wz-links">
            {Pt && (
              <a className="rf-link-row" href={Pt} target="_blank" rel="noopener noreferrer">
                <span>
                  {mixed(helper_166(`קובץ העבודה: ${displayBriefNumber(draft)} · ${draft.title} · ${It}`))}
                </span>
                <Glyph_5 />
              </a>
            )}
            {Ft && (
              <div className="rf-link-row">
                <span>
                  <bdi dir="ltr">{Ft}</bdi>
                </span>
                <NonScalingStrokeGlyph width={20} height={17.6} />
              </div>
            )}
            {!Pt && !Ft && <p className="rf-ro-note">לסבב הקודם אין קובץ עבודה בפיגמה ואין תיקיית בריף</p>}
          </div>
        </Section>
      </>
    ),
    Wt = (
      <Section n={3} title={'המשימה · ' + helper_166(v)}>
        <div className="rf-task-one">{m ? Ht('מה נדרש?', helper_166(draft.prevAction || _.action)) : Vt}</div>
      </Section>
    ),
    Gt = b ? (
      <>
        {Wt}
        <Section n={4} title="רקע להמשך">
          <textarea
            className="nbw-input nbw-area-sm rf-general"
            placeholder="מה חשוב שכל הצוות ידע לפני ההמשך? למשל: הלקוח אישר את הכיוון ומבקש להרחיב לבאנרים"
            value={ae}
            onChange={(e) => oe(e.target.value)}
          />
        </Section>
      </>
    ) : p ? (
      <>
        {Wt}
        <Section n={4} title="משוב הלקוח והכיוון החדש" req>
          <textarea
            className={'nbw-input nbw-area rf-feedback' + at(!ae.trim())}
            placeholder="מה הלקוח אמר על מה שנשלח, ומה הכיוונים החדשים צריכים לפתור?"
            value={ae}
            onChange={(e) => oe(e.target.value)}
          />
        </Section>
      </>
    ) : (
      <>
        {Wt}
        <Section n={4} title="משוב הלקוח" req>
          <textarea
            className={'nbw-input nbw-area rf-feedback' + at(!se.trim())}
            placeholder="משוב כללי של הלקוח על כל העבודה. אפשר להדביק את המייל של הלקוח. התיקונים לכל תפקיד או צוות נכתבים בתיבה הייעודית להם בהמשך."
            value={se}
            onChange={(e) => ce(e.target.value)}
          />
        </Section>
      </>
    ),
    Kt = w.map((e) => resolveMessageFor_2(first(e.seat))),
    qt = (
      <Section n={5} title="תפקידים נדרשים לביצוע" req>
        <div className="nbw-roles rf-wz-roles">
          {P.map((e) => {
            let t = ne.includes(e.label),
              n = helper_141(v, e.label, ne),
              r = H[e.label] || [],
              i = [...new Set([...n, ...r])],
              a = 'rap-' + e.label;
            return (
              <div key={e.label} className={'nbw-role' + (t ? ' nbw-on' : '')}>
                <div className="nbw-role-head">
                  <label className="nbw-check">
                    <input
                      type="checkbox"
                      checked={t}
                      onChange={() => z((n) => (t ? n.filter((t) => t !== e.label) : [...n, e.label]))}
                    />
                    <span>{helper_166(e.label)}</span>
                  </label>
                </div>
                {t && (
                  <div className="nbw-role-body">
                    <label className="nbw-task">
                      <span>{e.task}:</span>
                      <textarea
                        className={at(!(re[e.label] || '').trim())}
                        placeholder={b ? 'מה צריך לבצע בהמשך?' : 'מה צריך לבצע בכיוונים החדשים?'}
                        value={re[e.label] || ''}
                        onChange={(t) =>
                          V((n) => ({
                            ...n,
                            [e.label]: t.target.value,
                          }))
                        }
                      />
                    </label>
                    {i.length > 0 && (
                      <Field label={`גורמים מאשרים תוצרי ${helper_166(e.label)}`}>
                        <NbwDropView
                          value={r.join(', ')}
                          placeholder="בחירת גורמים מאשרים"
                          open={M === a}
                          onToggle={() => N((e) => (e === a ? null : a))}
                        >
                          {i.map((t) => {
                            let n = r.includes(t);
                            return (
                              <label key={t} className={'nbw-check-item' + (n ? ' nbw-sel' : '')}>
                                <input
                                  type="checkbox"
                                  checked={n}
                                  onChange={() =>
                                    ie((i) => ({
                                      ...i,
                                      [e.label]: n ? r.filter((e) => e !== t) : [...r, t],
                                    }))
                                  }
                                />
                                <span>{helper_166(t)}</span>
                              </label>
                            );
                          })}
                        </NbwDropView>
                      </Field>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {Te && !ne.length && <small className="nbw-err">יש לבחור תפקיד אחד לפחות</small>}
      </Section>
    ),
    Jt = S ? (
      qt
    ) : (
      <Section
        n={5}
        title="תיקונים לכל תפקיד"
        req
        note={`צוות הסבב הקודם, בלוק לכל תפקיד. רק מי שמסומן עובר ${isFemaleName(USERS[briefTraffic(draft)]?.full || '') ? 'לטראפיקית' : 'לטראפיק'}.`}
      >
        <div className="rf-seats rf-wz-seats">
          {w.map((e, t) => {
            let n = isFemaleName(e.name) ? 'צריכה' : 'צריך',
              r = !!T[e.seat],
              i = helper_141(v, resolveMessageFor_2(first(e.seat)), Kt),
              a = ee[e.seat] || [],
              o = [...new Set([...i, ...a])],
              s = 'ap-' + e.seat;
            return (
              <div key={e.seat} className="rf-seat rf-fix-seat">
                <label className="rf-check-h">
                  <input
                    type="checkbox"
                    checked={r}
                    onChange={(t) =>
                      E((n) => ({
                        ...n,
                        [e.seat]: t.target.checked,
                      }))
                    }
                  />
                  <span>{`תיקונים ל${e.first} · ${helper_166(e.role)}`}</span>
                </label>
                <textarea
                  className={'nbw-input nbw-area-sm' + (t === 0 ? at(!et) : '')}
                  aria-label={`תיקונים ל${e.first}`}
                  placeholder={`מה ${e.first} ${n} לתקן?`}
                  value={le[e.seat] || ''}
                  onChange={(t) => {
                    let n = t.target.value;
                    (ue((t) => ({
                      ...t,
                      [e.seat]: n,
                    })),
                      n.trim() &&
                        !r &&
                        E((t) => ({
                          ...t,
                          [e.seat]: true,
                        })));
                  }}
                />
                {o.length > 0 && (
                  <Field label={`גורמים מאשרים לתיקוני ${helper_166(e.role)}`}>
                    <NbwDropView
                      value={a.join(', ')}
                      placeholder="בחירת גורמים מאשרים"
                      open={M === s}
                      onToggle={() => N((e) => (e === s ? null : s))}
                    >
                      {o.map((t) => {
                        let n = a.includes(t);
                        return (
                          <label key={t} className={'nbw-check-item' + (n ? ' nbw-sel' : '')}>
                            <input
                              type="checkbox"
                              checked={n}
                              onChange={() =>
                                te((r) => ({
                                  ...r,
                                  [e.seat]: n ? a.filter((e) => e !== t) : [...a, t],
                                }))
                              }
                            />
                            <span>{helper_166(t)}</span>
                          </label>
                        );
                      })}
                    </NbwDropView>
                  </Field>
                )}
              </div>
            );
          })}
        </div>
      </Section>
    ),
    Yt = value_67[v] || [],
    Xt = (
      <>
        {Yt.length > 0 && (
          <Section
            n={6}
            title="תפקידים לידיעה"
            note="מי שמסומן לידיעה מחובר לצ׳אט הבריף ומקבל עדכונים, בלי משימה ובלי אישור. לא חובה."
          >
            <div className="nbw-inline-checks">
              {Yt.map((e) => {
                let t = ge.includes(e);
                return (
                  <label key={e} className="nbw-check">
                    <input
                      type="checkbox"
                      checked={t}
                      onChange={() => _e((n) => (t ? n.filter((t) => t !== e) : [...n, e]))}
                    />
                    <span>{e}</span>
                  </label>
                );
              })}
            </div>
          </Section>
        )}
        <Section n={7} title="תוצרים וחומרים">
          <Field
            label={
              <span className="nbw-label-row">
                <span>
                  {'תוצרים '}
                  <b>*</b>
                </span>
                <span className="nbw-stepper">
                  <span>מס. כיוונים</span>
                  <button
                    type="button"
                    aria-label="פחות כיוונים"
                    onClick={() => we((e) => Math.max(1, e - 1))}
                  >
                    −
                  </button>
                  <b>{Ce}</b>
                  <button type="button" aria-label="עוד כיוון" onClick={() => we((e) => Math.min(9, e + 1))}>
                    +
                  </button>
                </span>
              </span>
            }
          >
            <textarea
              className={'nbw-input nbw-area-sm' + at(!ve.trim())}
              placeholder="תוצר בכל שורה. למשל: 3 פוסטים · סטורי · רילז 30 שניות"
              value={ve}
              onChange={(e) => ye(e.target.value)}
            />
          </Field>
          <Field label="חומרים וקישורים">{Mt()}</Field>
        </Section>
      </>
    ),
    Zt = (
      <>
        <section className="nbw-section rf-quick-traffic">
          <div className="naw-b1-row is-q3">
            {zt}
            <span />
            <span />
          </div>
        </section>
        <section className="nbw-section rf-quick-fix">
          {Nt(
            'מה נדרש לתקן?',
            ht('היסטוריית הסבבים', () => onSummary(draft)),
            true,
          )}
          <textarea
            className={'nbw-input nbw-area-sm rf-general' + at(!ae.trim())}
            placeholder="תיקון קטן אחד או כמה, למשל: להחליף את המחיר בבאנר הראשי ל-29.90"
            value={ae}
            onChange={(e) => oe(e.target.value)}
          />
        </section>
        {Lt}
      </>
    ),
    Qt = CLIENT_LOGOS[draft.client],
    $t = (
      <header className="nbw-head">
        <div className="nbw-head-brief">
          <span className="nbw-logo">
            {Qt ? <img src={'./client-logos/' + Qt} alt="" /> : <span>{draft.client.slice(0, 1)}</span>}
          </span>
          <div className="nbw-head-text">
            {x ? (
              <>
                <h2>
                  {mixed(
                    `${p ? 'בריף כיוונים חדשים' : b ? 'בריף המשך' : 'תיקוני לקוח'} · סבב ${helper_167(draft.round)}`,
                  )}
                </h2>
                <p>
                  {mixed(
                    helper_166(
                      `מס׳ ${displayBriefNumber(draft)} · ${draft.title} · ${draft.topic || draft.prevAction || _.action} · ${v}`,
                    ),
                  )}
                </p>
              </>
            ) : g ? (
              <>
                <h2>{mixed(`תיקוני סבב ${helper_167(draft.round)} · לפני שליחה ללקוח`)}</h2>
                <p>
                  {mixed(
                    helper_166(
                      `מס׳ ${displayBriefNumber(draft)} · ${draft.title} · ${draft.topic || _.action} · ${v}`,
                    ),
                  )}
                </p>
              </>
            ) : d ? (
              <>
                <h2>{mixed(`${value_69[u]} · סבב ${helper_167(draft.round)}`)}</h2>
                <p>
                  {mixed(
                    helper_166(
                      `מס׳ ${displayBriefNumber(draft)} · ${draft.title} · ${draft.topic || _.action} · ${
                        draft.quickBase
                          ? rowMeta({
                              ...draft,
                              ...draft.quickBase,
                              quickFix: void 0,
                            }).dept
                          : v
                      }`,
                    ),
                  )}
                </p>
              </>
            ) : (
              <>
                <h2>{mixed(`${value_69[u]} · סבב ${helper_167(draft.round)}`)}</h2>
                <p>
                  {mixed(
                    `מס׳ ${displayBriefNumber(draft)} · ${draft.title} · ${isFemaleName(Xe) ? 'תקציבאית' : 'תקציבאי'}: ${Xe}`,
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </header>
    ),
    en = Ne ? (
      <NbwPickLayerView
        title="מה נדרש?"
        sub="ניתן לבחור יותר מפעולה אחת"
        size={[440, 678]}
        hug
        onClose={() => Pe(false)}
        footer={
          <footer className="nbw-pick-foot">
            <button
              type="button"
              className="nbw-pick-ok"
              disabled={!(fe.length + +!!pe.trim())}
              onClick={() => Pe(false)}
            >
              אישור
            </button>
            <span>
              {'נבחרו '}
              {fe.length + +!!pe.trim()}
            </span>
          </footer>
        }
      >
        {y.map((e) => {
          let t = fe.includes(e.name);
          return (
            <label key={e.name} className={'nbw-act' + (t ? ' is-on' : '')}>
              <input
                type="checkbox"
                className="sr-only"
                checked={t}
                onChange={() => W((n) => (t ? n.filter((t) => t !== e.name) : [...n, e.name]))}
              />
              <i className="nbw-act-check" aria-hidden="true" />
              <span>
                <strong>{helper_166(e.name)}</strong>
                <small>{e.info}</small>
              </span>
            </label>
          );
        })}
        <div className={'nbw-act nbw-act-other' + (Fe === 'off' ? '' : ' is-on')}>
          {Fe === 'done' && (
            <span className="nbw-act-tools">
              <button
                type="button"
                aria-label="מחיקת הפעולה האחרת"
                onClick={() => {
                  (me(''), Re(''), Ie('off'));
                }}
              >
                <Glyph_41 />
              </button>
              <button type="button" aria-label="עריכת הפעולה האחרת" onClick={() => Ie('edit')}>
                <Glyph_40 />
              </button>
            </span>
          )}
          <button
            type="button"
            className="nbw-act-other-head"
            onClick={() => {
              Fe === 'off' ? Ie('edit') : (me(''), Re(''), Ie('off'));
            }}
            aria-pressed={Fe !== 'off'}
          >
            <i className="nbw-act-check" aria-hidden="true" />
            <span>
              <strong>אחר</strong>
              {Fe === 'done' && <small>{pe}</small>}
            </span>
          </button>
          {Fe === 'edit' && (
            <NbwOtherRowView
              value={Le}
              placeholder="פעולה אחרת, בכמה מילים"
              onChange={Re}
              onConfirm={() => {
                (me(Le.trim()), Ie('done'));
              }}
            />
          )}
        </div>
      </NbwPickLayerView>
    ) : null,
    tn,
    nn = null;
  if (ze === 'sent') tn = <NbwLaunchView text="הבריף נשלח לטראפיק" />;
  else if (ze === 'next')
    tn = (
      <div className="nbw-next">
        <h2>
          {Ye ? (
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
          <button type="button" className="nbw-btn nbw-primary" onClick={() => onAnother(ut())}>
            בריף נוסף באותו מספר
          </button>
          {x && onNew && (
            <button type="button" className="nbw-btn nbw-dark" onClick={onNew}>
              בריף חדש
            </button>
          )}
          <button type="button" className="nbw-btn nbw-light" onClick={onClose}>
            לצאת
          </button>
        </div>
      </div>
    );
  else if (x) {
    let e = (e) => () => {
      (Ee(false), k(e));
    };
    tn = (
      <div className="nbw-scroll">
        {A ? (
          <>
            {Ut}
            {Gt}
            {Jt}
            {Xt}
          </>
        ) : O === 1 ? (
          Ut
        ) : O === 2 ? (
          Gt
        ) : O === 3 ? (
          Jt
        ) : (
          Xt
        )}
        {A && De && <p className="nbw-err nbw-form-err">{De}</p>}
      </div>
    );
    let t = (
      <button type="button" className="nbw-btn nbw-light" onClick={() => onSaveDraft(ut())}>
        שמירת טיוטה
      </button>
    );
    nn = A ? (
      <div className="nbw-actions">
        <button type="button" className="nbw-btn nbw-primary" onClick={mt}>
          שליחה לאישור טראפיק
        </button>
        {t}
        <button type="button" className="nbw-btn nbw-light" onClick={() => j(false)}>
          חזרה לאשף
        </button>
      </div>
    ) : (
      <div className="nbw-actions">
        {O === 4 ? (
          <button type="button" className="nbw-btn nbw-primary" onClick={mt}>
            שליחה לאישור טראפיק
          </button>
        ) : (
          <button type="button" className="nbw-btn nbw-primary" onClick={pt}>
            הבא
          </button>
        )}
        {O === 1 ? (
          onRestart ? (
            <button type="button" className="nbw-btn nbw-dark" onClick={Ge}>
              הקודם
            </button>
          ) : (
            <button type="button" className="nbw-btn nbw-dark" onClick={onClose}>
              ביטול
            </button>
          )
        ) : (
          <button type="button" className="nbw-btn nbw-dark" onClick={e(O - 1)}>
            הקודם
          </button>
        )}
        {t}
        {O === 4 && (
          <button type="button" className="nbw-btn nbw-light" onClick={() => j(true)}>
            צפייה בטופס
          </button>
        )}
      </div>
    );
  } else
    ((tn = (
      <div className="nbw-scroll">
        {g ? (
          Bt
        ) : d ? (
          Zt
        ) : (
          <>
            {Ct}
            {wt}
            {Tt}
            {Et}
            {Dt}
            {Ot}
            {At}
            {jt}
          </>
        )}
        {De && <p className="nbw-err nbw-form-err">{De}</p>}
      </div>
    )),
      (nn = (
        <div className="nbw-actions">
          <button type="button" className="nbw-btn nbw-primary" disabled={g && !it} onClick={mt}>
            שליחה לאישור טראפיק
          </button>
          <button type="button" className="nbw-btn nbw-light" onClick={() => onSaveDraft(ut())}>
            שמירת טיוטה
          </button>
          <button type="button" className="nbw-btn nbw-light" onClick={onClose}>
            ביטול
          </button>
        </div>
      )));
  return (
    <div className="nbw-backdrop" dir="rtl" lang="he">
      {Ve && (
        <NbwBackdropView
          title="לחזור להתחלה?"
          text={
            Ye
              ? 'מה שמילאת כאן לא יישמר, ותחזרי לבחירה "איך תרצי להמשיך?".'
              : 'מה שמילאת כאן לא יישמר, ותחזור לבחירה "איך תרצה להמשיך?".'
          }
          onClose={() => He(false)}
          actions={[
            {
              label: 'חזרה להתחלה',
              primary: true,
              onClick: () => {
                (He(false), onRestart?.());
              },
            },
            {
              label: 'חזרה לבריף',
              onClick: () => He(false),
            },
          ]}
        />
      )}
      <div
        ref={D}
        className={
          'nbw-card nbw-form rf-card rf-m-' +
          u +
          (g ? ' rf-internal' : '') +
          (x ? ' rf-wizard' : '') +
          ((g || d) && !x ? ' pm-m' : '') +
          (g && !x ? ' pm-l' : '') +
          (ze === 'form' ? '' : ' nbw-center') +
          (ze === 'next' ? ' nbw-menu' : '')
        }
        role="dialog"
        aria-modal="true"
        aria-label={value_69[u]}
        onInput={(e) => {
          e.target instanceof HTMLTextAreaElement && nbwHasAttachFn(e.target);
        }}
      >
        {ze === 'form' && (
          <WizardToolsV2
            onClose={onClose}
            onSummary={g || x ? () => onSummary(draft) : void 0}
            onStart={x && onRestart ? Ge : void 0}
            onForm={x ? () => j((e) => !e) : void 0}
            formOn={A}
            formLabel={A ? 'חזרה לאשף' : 'טופס הבריף'}
          />
        )}
        {ze === 'next' && <WizardToolsV2 onClose={onClose} />}
        {ze === 'form' && $t}
        {tn}
        {nn}
        {en}
      </div>
    </div>
  );
}

export const helper_168 = (e) => String(e).padStart(2, '0');

export const value_70 = [
  {
    title: 'לפני שליחה ללקוח',
    rows: [
      ['תיקוני סבב', 'בריף תיקונים פנימיים לפני הלקוח'],
      ['קופה מהירה', 'תיקון קטן ומהיר בסטודיו'],
    ],
  },
  {
    title: 'אחרי משוב לקוח',
    rows: [
      ['תיקוני לקוח', 'בריף תיקונים לפי משוב הלקוח'],
      ['חשיבה מחדש', 'בריף כיוונים חדשים'],
      ['המשך עבודה', 'בריף המשך באותה מחלקה'],
      ['מחלקה אחרת', 'בריף המשך למחלקה חדשה'],
    ],
  },
];

export function NswRowView({ brief, author, onClose, onBrief, onPick }) {
  let a = addressesAsFemale(USERS[author]?.full || '', author),
    o = (e, t, n = e, r = false) => (
      <button key={e} type="button" className={'nsw-row' + (r ? ' is-danger' : '')} onClick={() => onPick(e)}>
        <span>
          <b>{n}</b>
          {'\xA0· ' + t}
        </span>
      </button>
    );
  return (
    <div className="nbw-backdrop" dir="rtl" lang="he">
      <div className="nbw-card nsw pm-m" role="dialog" aria-modal="true" aria-label="מה הלאה?">
        <WizardToolsV2 onClose={onClose} onForm={onBrief} formLabel="הבריף המלא" />
        <div className="nsw-body">
          <h2 className="nsw-title" title={brief.title}>
            <span>{mixed(`סבב ${helper_168(brief.round)} הסתיים`)}</span>
            <span className="nsw-ask">{a ? 'איך תרצי להמשיך מכאן?' : 'איך תרצה להמשיך מכאן?'}</span>
          </h2>
          <div className="nsw-list">
            {value_70.map((e, t) => (
              <Fragment key={e.title}>
                {t > 0 && <hr className="nsw-sep" />}
                <div className="nsw-group">
                  <p className="nsw-group-h">{e.title}</p>
                  {e.rows.map(([e, t]) => o(e, t))}
                </div>
              </Fragment>
            ))}
            <hr className="nsw-sep" />
            {o('סגירה', 'העברת הבריף לארכיון', 'סגירת בריף', true)}
          </div>
        </div>
      </div>
    </div>
  );
}
