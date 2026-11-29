// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { allowed, briefAccount, helper_33, briefTraffic, managedAccounts } from '@/lib/briefly';
import { helper_177, accountFn_3, copyValue_3, PillPopover } from '@/components/pill-select';
import { CLIENT_LOGOS } from '@/lib/client-logos';
import { UserAvatar } from '@/components/user-avatar';
import { jsx as __jsx, jsxs as __jsxs } from '@/lib/jsx-digits/jsx-runtime';

export function matchesBriefFocus(state, b, n) {
  if (!allowed(state, b, 'overview')) return false;
  let user = state.organization?.users.find((e) => e.id === b);
  if (!user) return false;
  let i = state.organization.users.filter(
    (e) => e.active && e.teamId === user.teamId && e.role === user.role && (!user.job || e.job === user.job),
  );
  return user.role === 'account'
    ? i.some((e) => e.id === briefAccount(n))
    : i.some(
        (e) =>
          e.memberId &&
          (Object.values(n.assignees).includes(e.memberId) || helper_33(n).includes(e.memberId)),
      );
}

export function focusMember(state, focus) {
  if (focus.kind !== 'person') return;
  let user = state.organization?.users.find((e) => e.id === focus.id);
  return user && !['account', 'accountManager'].includes(user.role) ? user.memberId : void 0;
}

export function clientFn(e, t, n) {
  if (n.kind === 'all') return true;
  if (n.kind === 'client') return t.client === n.name;
  if (n.kind === 'group') {
    let r = helper_177(e, n.group);
    return [...Object.values(t.assignees), ...helper_33(t)].some((e) => r.includes(e));
  }
  let r = e.organization?.users.find((e) => e.id === n.id);
  return r
    ? r.role === 'traffic' || r.role === 'trafficManager'
      ? briefTraffic(t) === r.id
      : r.role === 'account'
        ? briefAccount(t) === r.id
        : r.role === 'accountManager'
          ? managedAccounts(r.id).includes(briefAccount(t))
          : !!r.memberId &&
            (Object.values(t.assignees).includes(r.memberId) || helper_33(t).includes(r.memberId))
    : false;
}

export function BomCountView({
  data,
  value: t,
  onChange,
  clients,
  briefs,
  label: a = 'בריפים של',
  single = false,
  clientsOnly = false,
}) {
  let c = (data.organization?.users || []).filter((t) => t.active && accountFn_3(data, t)),
    l = clients ?? (data.organization?.clients || []).filter((e) => e.active).map((e) => e.name),
    u = (briefs ?? data.briefs).filter((e) => e.stage === 'active'),
    d = (t) => u.filter((n) => clientFn(data, n, t)).length,
    p = t.kind === 'person' ? c.find((e) => e.id === t.id) : void 0,
    m = (e) => e.trim().split(/\s+/)[0],
    h = (e) => {
      let t = m(e),
        n = e.trim().split(/\s+/)[1];
      return n ? `${t} ${n[0]}.` : t;
    },
    g = (e) => copyValue_3.find((t) => t.key === e),
    _ =
      clientsOnly && t.kind !== 'client'
        ? 'כל הלקוחות'
        : t.kind === 'client'
          ? m(t.name)
          : t.kind === 'group'
            ? g(t.group).pill || g(t.group).label
            : p
              ? h(p.name)
              : 'כולם',
    v = t.kind === 'client' ? 'clients' : t.kind === 'group' ? t.group : accountFn_3(data, p),
    [y, b] = useState(v || 'groups');
  useEffect(() => {
    b(v || 'groups');
  }, [JSON.stringify(t)]);
  let x = (e, t) => [...e].sort((e, n) => t(e).localeCompare(t(n), 'he')),
    S = clientsOnly
      ? [`${a}: כל הלקוחות`, ...l.map((e) => `${a}: ${m(e)}`)]
      : [
          `${a}: כולם`,
          ...c.map((e) => `${a}: ${h(e.name)}`),
          ...l.map((e) => `${a}: ${m(e)}`),
          ...copyValue_3.filter((e) => e.all).map((e) => `${a}: ${e.pill || e.label}`),
        ],
    C = (e, t = 13) => {
      if (typeof document > 'u') return e.length * 6.5;
      let n = (C.c ||= document.createElement('canvas').getContext('2d'));
      return ((n.font = `400 ${t}px Polin, Arial, sans-serif`), n.measureText(e).width * 0.98 + 2);
    },
    w = (e) => 74 + (e ? 30 : 0),
    T = (e) => (C(e) > 168 - w(true) ? h(e) : e),
    E = Math.ceil(
      Math.max(
        168,
        ...copyValue_3.map((e) => C(e.label) + w(false)),
        ...copyValue_3.filter((e) => e.all).map((e) => C(e.all) + w(false)),
        ...c.map((e) => C(T(e.name)) + w(true)),
        ...l.map((e) => C(e) + w(true)),
        C('כל הלקוחות') + w(false),
      ),
    ),
    D = (e) =>
      e === 'accounts' || e === 'clients'
        ? u.length
        : d({
            kind: 'group',
            group: e,
          }),
    O = (e) => JSON.stringify(e) === JSON.stringify(t),
    k = ({ n: e }) => <span className="bom-count">{e}</span>,
    A = ({ text, n: t, lead, picked, onClick }) => (
      <button
        type="button"
        role="menuitem"
        className={'bom-item' + (picked ? ' is-picked' : '')}
        aria-current={picked || void 0}
        onClick={onClick}
      >
        {lead}
        <span className="bom-label">{text}</span>
        {t !== void 0 &&
          __jsx(k, {
            n: t,
          })}
      </button>
    ),
    j = (e) => (
      <span className="bom-lead is-client" aria-hidden="true">
        {CLIENT_LOGOS[e] ? <img src={'./client-logos/' + CLIENT_LOGOS[e]} alt="" /> : e.slice(0, 1)}
      </span>
    );
  return (
    <div className={'brief-focus-control' + (t.kind === 'all' ? '' : ' is-changed')}>
      <PillPopover
        className="brief-focus-pill"
        label="סינון לפי בעלי תפקיד ולקוחות"
        text={`${a}: ${_}`}
        sizes={S}
      >
        {(r) => {
          let i = (e) => {
            (onChange(e), r());
          };
          if (clientsOnly)
            return (
              <div
                className="bom"
                role="menu"
                aria-label={a}
                style={{
                  width: E - 20,
                }}
              >
                <A
                  text="כל הלקוחות"
                  n={u.length}
                  picked={t.kind !== 'client'}
                  onClick={() =>
                    i({
                      kind: 'all',
                    })
                  }
                />
                <span className="bom-divider" aria-hidden="true" />
                <div className="bom-list">
                  {x(l, (e) => e).map((e) => (
                    <A
                      key={e}
                      text={e}
                      n={d({
                        kind: 'client',
                        name: e,
                      })}
                      lead={j(e)}
                      picked={O({
                        kind: 'client',
                        name: e,
                      })}
                      onClick={() =>
                        i({
                          kind: 'client',
                          name: e,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            );
          let f = !single && (
            <>
              <A
                text="כולם"
                n={u.length}
                picked={t.kind === 'all'}
                onClick={() =>
                  i({
                    kind: 'all',
                  })
                }
              />
              <span className="bom-divider" aria-hidden="true" />
            </>
          );
          if (y === 'groups')
            return (
              <div
                className="bom"
                role="menu"
                aria-label={a}
                style={{
                  width: E - 20,
                }}
              >
                {f}
                {copyValue_3.map((e) => (
                  <A key={e.key} text={e.label} n={D(e.key)} picked={e.key === v} onClick={() => b(e.key)} />
                ))}
              </div>
            );
          let p = g(y),
            m = x(
              y === 'accounts'
                ? c.filter((e) => ['account', 'accountManager'].includes(e.role))
                : c.filter((t) => t.memberId && helper_177(data, y).includes(t.memberId)),
              (e) => e.name,
            );
          return (
            <div
              className="bom"
              role="menu"
              aria-label={a}
              style={{
                width: E - 20,
              }}
            >
              {f}
              <button
                type="button"
                className="bom-head"
                aria-label={`החלפת קבוצה · ${p.label}`}
                onClick={() => b('groups')}
              >
                <span className="bom-label">{p.label}</span>
                <span className="bom-chevron" aria-hidden="true">
                  {__jsx(ChevronDown, {
                    size: 14,
                    strokeWidth: 1.6,
                  })}
                </span>
              </button>
              <span className="bom-divider" aria-hidden="true" />
              <div className="bom-list">
                {p.all && !single && (
                  <A
                    text={p.all}
                    n={d({
                      kind: 'group',
                      group: y,
                    })}
                    picked={O({
                      kind: 'group',
                      group: y,
                    })}
                    onClick={() =>
                      i({
                        kind: 'group',
                        group: y,
                      })
                    }
                  />
                )}
                {y === 'clients'
                  ? x(l, (e) => e).map((e) => (
                      <A
                        key={e}
                        text={e}
                        n={d({
                          kind: 'client',
                          name: e,
                        })}
                        lead={j(e)}
                        picked={O({
                          kind: 'client',
                          name: e,
                        })}
                        onClick={() =>
                          i({
                            kind: 'client',
                            name: e,
                          })
                        }
                      />
                    ))
                  : m.map((e) => (
                      <A
                        key={e.id}
                        text={T(e.name)}
                        n={d({
                          kind: 'person',
                          id: e.id,
                        })}
                        lead={<UserAvatar id={e.id} name={e.name} className="bom-lead" />}
                        picked={O({
                          kind: 'person',
                          id: e.id,
                        })}
                        onClick={() =>
                          i({
                            kind: 'person',
                            id: e.id,
                          })
                        }
                      />
                    ))}
              </div>
            </div>
          );
        }}
      </PillPopover>
    </div>
  );
}
