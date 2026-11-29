// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { useState, useRef, useEffect, useLayoutEffect, Fragment, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { demoProfilePhoto, value_14 } from '@/lib/user-appearance';
import {
  isFemaleName,
  ORG_ROLES,
  addressesAsFemale,
  USERS,
  helper_35,
  memberUser,
  briefAccount,
  helper_19,
  briefTraffic,
  helper_33,
  userMember,
  helper_82,
  purgedFn,
} from '@/lib/briefly';
import { value_15, APPEARANCE_COLORS, BACKGROUND_IMAGES, appearanceImage } from '@/lib/dashboard-appearance';
import {
  listPersonalBackgrounds,
  savePersonalBackground,
  removePersonalBackground,
} from '@/lib/personal-backgrounds';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { UserAvatar } from '@/components/user-avatar';
import { Fragment as Fragment_jsxruntimets } from '@/lib/jsx-digits/jsx-runtime';
import { mixed } from '@/components/v2/MixedText';
import { Glyph_3, QuickFixRowIcon, ChevronDownIcon } from '@/components/v2/icons';
import { isSystemMessage } from '@/lib/message-rules';
import { Glyph_52 } from '@/lib/assistant-notice-rules';
import { DeadlinePicker } from '@/components/deadline-picker';

export function ProfileSettings({
  user: user,
  department: department,
  onSave: onSave,
  onClose: onClose,
  onPreview: onPreview,
  onOpenPeople,
}) {
  let [o, s] = useState(false),
    initialPhoto = user.photo
      ? {
          src: user.photo,
          portrait: user.demoPortrait,
        }
      : user.photoRemoved
        ? null
        : demoProfilePhoto(user.id),
    names = user.name.trim().split(/\s+/),
    [u, setFirstName] = useState(names[0] || ''),
    [lastName, setLastName] = useState(names.slice(1).join(' ')),
    [email, setEmail] = useState(user.email),
    [phone, setPhone] = useState(user.phone || ''),
    [jobTitle, setJobTitle] = useState(user.jobTitle || ''),
    [address, setAddress] = useState(user.address || (isFemaleName(user.name) ? 'f' : 'm')),
    [photo, setPhoto] = useState(initialPhoto?.src || null),
    [portrait, setPortrait] = useState(initialPhoto?.portrait),
    [appearance, setAppearance] = useState(user.appearance || value_15),
    [personalBackgrounds, setPersonalBackgrounds] = useState([]),
    [screen, setScreen] = useState('details'),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    photoInput = useRef(null),
    backgroundInput = useRef(null),
    serial = useRef(0),
    savedAppearance = useRef(user.appearance || value_15);
  useEffect(() => {
    let mounted = true;
    return (
      (async () => {
        try {
          let items = await listPersonalBackgrounds(user.id),
            current = user.appearance;
          (current?.type === 'image' &&
            current.value.startsWith('data:') &&
            !items.some((item) => item.dataUrl === current.value) &&
            (await savePersonalBackground(user.id, 'התמונה האישית שלי', current.value),
            (items = await listPersonalBackgrounds(user.id))),
            mounted && setPersonalBackgrounds(items));
        } catch {
          mounted && setError('לא ניתן לפתוח את מאגר הרקעים האישי בדפדפן הזה.');
        }
      })(),
      () => {
        mounted = false;
      }
    );
  }, [user.id]);
  function previewAppearance(next) {
    ((next = {
      ...next,
      whiteControls: false,
    }),
      setAppearance(next),
      onPreview?.(next));
  }
  function appearanceDetails(next) {
    return {
      firstName: names[0] || '',
      lastName: names.slice(1).join(' '),
      email: user.email,
      phone: user.phone || '',
      jobTitle: user.jobTitle || '',
      photo: initialPhoto?.src || null,
      demoPortrait: initialPhoto?.portrait,
      appearance: next,
    };
  }
  async function removeImage(item) {
    (setError(''), setBusy(true));
    try {
      let active = savedAppearance.current.type === 'image' && savedAppearance.current.value === item.dataUrl,
        selected = appearance.type === 'image' && appearance.value === item.dataUrl,
        fallback = {
          ...value_15,
          whiteControls: false,
        };
      (active && (onSave(appearanceDetails(fallback)), (savedAppearance.current = fallback)),
        await removePersonalBackground(user.id, item.key),
        setPersonalBackgrounds((current) => current.filter((image) => image.key !== item.key)),
        selected && previewAppearance(fallback));
    } catch {
      setError('לא ניתן למחוק את התמונה מהמאגר. נסו שוב.');
    } finally {
      setBusy(false);
    }
  }
  async function readImage(file, n) {
    let version = ++serial.current;
    if ((setError(''), !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      setError('אפשר להעלות תמונת JPG, PNG או WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('יש לבחור תמונה בגודל של עד 10MB.');
      return;
    }
    setBusy(true);
    let url = URL.createObjectURL(file);
    try {
      let image = new Image();
      if (((image.src = url), await image.decode(), version !== serial.current)) return;
      let canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d');
      if (!ctx) throw Error();
      if (n === 'photo') {
        canvas.width = canvas.height = 384;
        let side = Math.min(image.naturalWidth, image.naturalHeight);
        (ctx.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          384,
          384,
        ),
          setPhoto(canvas.toDataURL('image/jpeg', 0.82)),
          setPortrait(void 0));
      } else {
        let scale = Math.min(1, 1920 / image.naturalWidth, 1200 / image.naturalHeight);
        ((canvas.width = Math.round(image.naturalWidth * scale)),
          (canvas.height = Math.round(image.naturalHeight * scale)),
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height));
        let result = canvas.toDataURL('image/jpeg', 0.76);
        if (result.length >= 14e5) throw Error();
        let item = await savePersonalBackground(
          user.id,
          file.name
            .replace(/\.[^.]+$/, '')
            .trim()
            .slice(0, 60) || 'תמונה אישית',
          result,
        );
        if (version !== serial.current) return;
        (setPersonalBackgrounds((current) =>
          current.some((e) => e.key === item.key) ? current : [...current, item],
        ),
          previewAppearance({
            ...appearance,
            type: 'image',
            value: result,
          }));
      }
    } catch {
      setError('לא ניתן לשמור את התמונה. נסו תמונה אחרת.');
    } finally {
      (URL.revokeObjectURL(url), version === serial.current && setBusy(false));
    }
  }
  function closeWindow() {
    screen === 'appearance'
      ? (setAppearance(savedAppearance.current), onPreview?.(null), setScreen('details'), setError(''))
      : onClose();
  }
  function submit(e) {
    (e.preventDefault(), setError(''));
    try {
      if (screen === 'appearance') {
        let e = {
          ...appearance,
          whiteControls: false,
        };
        (onSave(appearanceDetails(e)),
          (savedAppearance.current = e),
          onPreview?.(null),
          setScreen('details'));
      } else
        (onSave({
          firstName: u,
          lastName: lastName,
          email: email,
          phone: phone,
          jobTitle: jobTitle,
          photo: photo,
          demoPortrait: portrait,
          appearance: savedAppearance.current,
          address: address,
        }),
          onClose());
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <Dialog open onOpenChange={(open) => !open && closeWindow()}>
      <DialogContent
        className={'profile-settings-modal ' + (screen === 'appearance' ? 'profile-appearance-modal' : '')}
        overlayClassName={screen === 'appearance' ? 'profile-appearance-overlay' : 'profile-settings-overlay'}
        dir="rtl"
      >
        {screen === 'appearance' ? (
          <DialogTitle>{'עיצוב דשבורד · ' + [u, lastName].filter(Boolean).join(' ')}</DialogTitle>
        ) : (
          <div className="profile-b5-header">
            <div className="profile-b5-titles">
              <DialogTitle>{'הגדרות אישיות · ' + [u, lastName].filter(Boolean).join(' ')}</DialogTitle>
              <p className="profile-b5-sub">
                {[...new Set([department || 'ללא שיוך', user.job || ORG_ROLES[user.role]])].join(' · ')}
              </p>
            </div>
            <div className="profile-b5-avatar">
              <UserAvatar
                id={user.id}
                name={u + ' ' + lastName}
                className="profile-photo-preview"
                preview={
                  photo
                    ? {
                        src: photo,
                        portrait: portrait,
                      }
                    : null
                }
              />
              <button
                type="button"
                className="profile-b5-edit"
                aria-label="החלפה או הסרה של התמונה"
                title="החלפה או הסרה של התמונה"
                aria-expanded={o}
                disabled={busy}
                onClick={() => s((e) => !e)}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </button>
              {o && (
                <div className="profile-b5-photo-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      (s(false), photoInput.current?.click());
                    }}
                  >
                    {photo ? 'החלפת התמונה' : 'הוספת תמונה'}
                  </button>
                  {photo && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        (s(false), serial.current++, setPhoto(null), setPortrait(void 0), setBusy(false));
                      }}
                    >
                      הסרת התמונה
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        <DialogDescription className="sr-only">
          {screen === 'appearance' ? 'בחירת רקע ותצוגה מקדימה' : 'עריכת פרטי העובד'}
        </DialogDescription>
        <form
          onSubmit={submit}
          className={'profile-settings-form ' + (screen === 'appearance' ? 'profile-appearance-form' : '')}
        >
          <div className="profile-settings-scroll">
            {screen === 'details' ? (
              <>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label="העלאת תמונת פרופיל"
                  onChange={async (e) => {
                    let file = e.target.files?.[0];
                    (file && (await readImage(file, 'photo')), (e.target.value = ''));
                  }}
                />
                <div className="profile-b5-fields">
                  <label className="b5-first">
                    שם פרטי
                    <input required value={u} onChange={(e) => setFirstName(e.target.value)} />
                  </label>
                  <label className="b5-last">
                    שם משפחה
                    <input required value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  </label>
                  <div className="profile-address b5-address" role="group" aria-label="שפת פנייה">
                    <span>שפת פנייה</span>
                    <div className="profile-address-options">
                      {[
                        ['f', 'נקבה'],
                        ['m', 'זכר'],
                      ].map(([v, t]) => (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={address === v}
                          onClick={() => setAddress(v)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="b5-job">
                    תיאור תפקיד
                    <input
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="למשל: מ. לקוחות בכיר"
                    />
                  </label>
                  <label className="b5-phone">
                    מספר טלפון
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="050-0000000"
                    />
                  </label>
                  <label className="b5-email">
                    כתובת מייל
                    <input
                      required
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>
                </div>
              </>
            ) : (
              <>
                <h3>צבע רקע</h3>
                <div className="profile-color-grid">
                  {APPEARANCE_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={
                        appearance.type === 'color' && appearance.value.toLowerCase() === color
                          ? 'selected'
                          : ''
                      }
                      style={{
                        background: color,
                      }}
                      aria-label={'בחירת צבע ' + color}
                      aria-pressed={appearance.type === 'color' && appearance.value.toLowerCase() === color}
                      onClick={() =>
                        previewAppearance({
                          ...appearance,
                          type: 'color',
                          value: color,
                        })
                      }
                    />
                  ))}
                  <label className="profile-custom-color" title="בחירת צבע נוסף">
                    <input
                      type="color"
                      aria-label="בחירת צבע נוסף"
                      value={appearance.type === 'color' ? appearance.value : value_15.value}
                      onChange={(e) =>
                        previewAppearance({
                          ...appearance,
                          type: 'color',
                          value: e.target.value,
                        })
                      }
                    />
                    <span aria-hidden="true">+</span>
                  </label>
                </div>
                <h3>תמונת רקע</h3>
                <div className="profile-background-scroll">
                  <div className="profile-background-grid">
                    {BACKGROUND_IMAGES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={
                          appearance.type === 'image' && appearance.value === item.id ? 'selected' : ''
                        }
                        aria-pressed={appearance.type === 'image' && appearance.value === item.id}
                        onClick={() =>
                          previewAppearance({
                            ...appearance,
                            type: 'image',
                            value: item.id,
                          })
                        }
                      >
                        <img loading="lazy" src={appearanceImage(item.id)} alt="" />
                        <span>{item.name}</span>
                      </button>
                    ))}
                    <h4 className="profile-library-title">התמונות שלי</h4>
                    {personalBackgrounds.map((item) => (
                      <div key={item.key} className="profile-personal-item">
                        <button
                          type="button"
                          className={
                            appearance.type === 'image' && appearance.value === item.dataUrl ? 'selected' : ''
                          }
                          aria-label={'בחירת רקע ' + item.name}
                          aria-pressed={appearance.type === 'image' && appearance.value === item.dataUrl}
                          onClick={() =>
                            previewAppearance({
                              ...appearance,
                              type: 'image',
                              value: item.dataUrl,
                            })
                          }
                        >
                          <img loading="lazy" src={item.dataUrl} alt="" />
                          <span>{item.name}</span>
                        </button>
                        <button
                          type="button"
                          className="profile-background-delete"
                          aria-label={'מחיקת ' + item.name + ' מהמאגר'}
                          title="מחיקה מהמאגר"
                          disabled={busy}
                          onClick={() => removeImage(item)}
                        >
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 10 10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <path d="M1.75 1.75l6.5 6.5M8.25 1.75l-6.5 6.5" />
                          </svg>
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="profile-background-upload"
                      aria-label="העלאת תמונה"
                      disabled={busy}
                      onClick={() => backgroundInput.current?.click()}
                    >
                      <span className="profile-upload-plus" aria-hidden="true">
                        +
                      </span>
                      <span>העלאת תמונה</span>
                    </button>
                  </div>
                </div>
                <input
                  ref={backgroundInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label="העלאת תמונת רקע אישית"
                  onChange={async (e) => {
                    let file = e.target.files?.[0];
                    (file && (await readImage(file, 'background')), (e.target.value = ''));
                  }}
                />
              </>
            )}
          </div>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button
              className={'btn ' + (screen === 'appearance' ? 'green' : 'dark')}
              type="submit"
              disabled={busy}
            >
              {screen === 'appearance' ? 'שמירת הרקע' : 'שמירת השינויים'}
            </button>
            {screen === 'appearance' ? (
              <>
                <AlphaBar
                  value={appearance.panelAlpha ?? 0.86}
                  onChange={(v) => {
                    let { railAlpha, ...rest } = appearance;
                    previewAppearance({
                      ...rest,
                      panelAlpha: v,
                    });
                  }}
                />
              </>
            ) : (
              <>
                <button
                  className="btn profile-design-button"
                  type="button"
                  onClick={() => {
                    (setScreen('appearance'), setError(''));
                  }}
                >
                  עיצוב דשבורד
                </button>
              </>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AlphaBar({ value: e, onChange: onChange }) {
  let ref = useRef(null),
    min = value_14,
    i = 0.9;
  e = Math.min(i, e);
  let a = Math.round((e + 0.1) * 100),
    fill = (e - min) / (i - min),
    setFrom = (e) => {
      let a = ref.current?.getBoundingClientRect();
      if (!a) return;
      let o = Math.min(1, Math.max(0, (a.right - e) / a.width));
      onChange(Math.round((min + o * (i - min)) * 50) / 50);
    };
  return (
    <div className="profile-alpha-bar" data-no-tip>
      <span className="profile-alpha-bar-label">שקיפות תיבות</span>
      <div
        ref={ref}
        className="profile-alpha-track"
        role="slider"
        tabIndex={0}
        aria-label="שקיפות התיבות"
        aria-valuemin={Math.round((min + 0.1) * 100)}
        aria-valuemax={100}
        aria-valuenow={a}
        aria-valuetext={a + '%'}
        onPointerDown={(e) => {
          (e.target.setPointerCapture?.(e.pointerId), setFrom(e.clientX));
        }}
        onPointerMove={(e) => {
          e.buttons && setFrom(e.clientX);
        }}
        onKeyDown={(n) => {
          let step = n.shiftKey ? 0.1 : 0.02;
          ((n.key === 'ArrowLeft' || n.key === 'ArrowDown') &&
            (n.preventDefault(), onChange(Math.max(min, Math.round((e - step) * 50) / 50))),
            (n.key === 'ArrowRight' || n.key === 'ArrowUp') &&
              (n.preventDefault(), onChange(Math.min(i, Math.round((e + step) * 50) / 50))));
        }}
      >
        <span
          className="profile-alpha-fill"
          style={{
            width: `calc(58px + (100% - 58px) * ${fill})`,
          }}
        >
          <span>{a}%</span>
        </span>
      </div>
    </div>
  );
}

export function CxmView({ at: e, items, onClose, width = 180, label: i }) {
  let a = useRef(null),
    [o, s] = useState(null),
    c = useRef(onClose);
  return (
    (c.current = onClose),
    useLayoutEffect(() => {
      let t = a.current;
      if (!t) return;
      let n = t.getBoundingClientRect(),
        r = window.innerWidth,
        i = window.innerHeight,
        o = e.x - n.width;
      o < 8 && (o = Math.min(e.x, r - n.width - 8));
      let c = e.y;
      (c + n.height > i - 8 && (c = Math.max(8, (e.up ?? e.y) - n.height)),
        s({
          left: Math.max(8, Math.round(o)),
          top: Math.round(c),
        }));
    }, [e.x, e.y, e.up, items.length]),
    useEffect(() => {
      let e = (e) => {
          a.current?.contains(e.target) || c.current();
        },
        t = (e) => {
          e.key === 'Escape' && (e.stopPropagation(), c.current());
        },
        n = (e) => {
          a.current?.contains(e.target) || c.current();
        },
        r = window.setTimeout(() => document.addEventListener('pointerdown', e, true), 0);
      return (
        document.addEventListener('keydown', t, true),
        window.addEventListener('scroll', n, true),
        window.addEventListener('resize', c.current),
        () => {
          (window.clearTimeout(r),
            document.removeEventListener('pointerdown', e, true),
            document.removeEventListener('keydown', t, true),
            window.removeEventListener('scroll', n, true),
            window.removeEventListener('resize', c.current));
        }
      );
    }, []),
    createPortal(
      <div
        ref={a}
        className="cxm"
        role="menu"
        aria-label={i}
        dir="rtl"
        lang="he"
        style={{
          width: width,
          left: o?.left ?? -9999,
          top: o?.top ?? -9999,
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {items.map((e, t) => (
          <Fragment key={t}>
            {e.line && t > 0 && <i className="cxm-line" aria-hidden="true" />}
            <button
              type="button"
              role="menuitem"
              disabled={e.disabled}
              className={'cxm-item' + (e.danger ? ' is-danger' : '') + (e.avatar ? ' has-avatar' : '')}
              onClick={() => {
                (onClose(), e.run());
              }}
            >
              {e.avatar && <span className="cxm-lead">{e.avatar}</span>}
              <span className="cxm-label">{mixed(e.label)}</span>
            </button>
          </Fragment>
        ))}
      </div>,
      document.body,
    )
  );
}

export const helper_199 = (e) => String(e).padStart(2, '0');

export const helper_200 = (e) => addressesAsFemale(USERS[e]?.full || '', e);

export const helper_201 = (e, t, n) => (helper_200(e) ? t : n);

export function completionFn(e, t, n) {
  let r = t.card,
    i = e.client + ' · ' + e.title,
    a = t.recipient === n,
    o = t.author,
    s = t.recipient,
    c = (e) => (USERS[e]?.full || '').split(' ')[0];
  switch (r.type) {
    case 'completion':
      return {
        title: 'השלמות · ' + i,
        body:
          r.phase === 'after'
            ? [
                `הבריף חזר ${helper_201(s, 'אלייך', 'אליך')} להשלמות אחרי השיבוץ.`,
                'פירטתי בטופס מה חסר, והצוות עודכן.',
              ]
            : [`הבריף חזר ${helper_201(s, 'אלייך', 'אליך')} להשלמות לפני השיבוץ.`, 'פירטתי בטופס מה חסר.'],
        link: 'לטופס הבקשה',
        primary: a ? 'עדכון בריף' : void 0,
        reply: a,
      };
    case 'extension':
      return {
        title: 'בקשת הארכת מועד · ' + i,
        body: [r.note || '', 'מועד ההגשה עכשיו: ' + helper_35(r.prev)].filter(Boolean),
        primary: a && r.status !== 'done' ? 'עדכון מועד' : void 0,
        reply: a,
      };
    case 'extension-done':
      return {
        title: 'מועד ההגשה עודכן · ' + i,
        body: [`עדכנתי את מועד ההגשה ל${helper_35(r.deadline)}.`, ...(r.note ? [r.note] : [])],
        reply: a,
      };
    case 'freeze-request':
    case 'stop-request': {
      let e = r.type === 'stop-request';
      return {
        title: (e ? 'בקשת עצירה · ' : 'בקשת הקפאה · ') + i,
        body: [
          `${helper_201(o, 'מבקשת', 'מבקש')} ${e ? 'לעצור' : 'להקפיא'} עבודה על הבריף. ${helper_201(o, 'פירטתי', 'פירטתי')} בטופס את הסיבות לבקשה.`,
        ],
        link: 'לטופס הבקשה',
        primary: a ? (e ? 'עצירת בריף' : 'הקפאת בריף') : void 0,
        reply: a,
      };
    }
    case 'request-done':
      return {
        title: (r.action === 'stop' ? 'הבריף נעצר · ' : 'הבריף הוקפא · ') + i,
        body: [(r.action === 'stop' ? 'עצרתי' : 'הקפאתי') + ' את הבריף. הצוות עודכן.'],
        reply: a,
      };
    case 'transfer': {
      let e = r.status === 'pending';
      return {
        title: 'העברת בריף · ' + i,
        body: [
          ...(r.note ? [r.note] : []),
          ...(r.linked?.length
            ? [
                'יחד איתו ' +
                  (r.linked.length === 1
                    ? (e ? 'מועבר' : 'הועבר') + ' בריף מקושר אחד.'
                    : (e ? 'מועברים ' : 'הועברו ') + r.linked.length + ' בריפים מקושרים.'),
              ]
            : []),
          ...(!r.note && !r.linked?.length
            ? [`הבריף ${e ? 'מועבר' : 'הועבר'} ${helper_201(s, 'אלייך', 'אליך')}.`]
            : []),
          ...(e ? ['יש לאשר את קבלת הבריף.'] : []),
        ],
        primary: a ? (e ? 'אישור קבלה' : 'פתיחת הבריף') : void 0,
        reply: a,
      };
    }
    case 'transfer-done':
      return {
        title: 'העברת בריף · ' + i,
        body: [
          `הבריף${r.linked?.length ? ` ועוד ${r.linked.length === 1 ? 'בריף מקושר אחד' : r.linked.length + ' בריפים מקושרים'}` : ''} ${r.linked?.length ? 'הועברו' : 'הועבר'} ל${c(r.target || '')}${r.from ? ' מ' + c(r.from) : ''}.`,
          ...(r.note ? [r.note] : []),
        ],
        link: 'לבריף',
      };
  }
}

export const helper_202 = (e) => {
  let t = new Date(e);
  return `${t.getDate()}.${t.getMonth() + 1} · ${helper_199(t.getHours())}:${helper_199(t.getMinutes())}`;
};

export function RqcContentView({ view, onPrimary, onReply, onLink, titleTag = 'p' }) {
  let a = (view.primary && onPrimary) || (view.reply && onReply);
  return (
    <>
      <div className="rqc-content">
        {titleTag === 'button' ? (
          <button type="button" className="rqc-title">
            {mixed(view.title)}
          </button>
        ) : (
          <p className="rqc-title">{mixed(view.title)}</p>
        )}
        <div className="rqc-body">
          {view.body.map((e, t) => (
            <p key={t}>{mixed(e)}</p>
          ))}
        </div>
      </div>
      {(a || (view.link && onLink)) && (
        <div className="rqc-form">
          <div className="rqc-buttons">
            {view.link && onLink ? (
              <button type="button" className="rqc-link" onClick={onLink}>
                <Glyph_3 width={16} height={16} strokeWidth={1.25} />
                <span>{view.link}</span>
              </button>
            ) : (
              <span />
            )}
            {a && (
              <span className="rqc-group">
                {view.reply && onReply && (
                  <button type="button" className="rqc-btn is-light" onClick={onReply}>
                    מענה
                  </button>
                )}
                {view.primary && onPrimary && (
                  <button type="button" className="rqc-btn is-dark" onClick={onPrimary}>
                    {view.primary}
                  </button>
                )}
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function RqcView({
  brief,
  message,
  viewer,
  author,
  open,
  onToggle,
  onClose,
  onPrimary,
  onReply,
  onLink,
  onTitle,
}) {
  let d = completionFn(brief, message, viewer);
  return (
    <article
      className={'rqc' + (open ? ' is-open' : '')}
      data-message-id={message.id}
      dir="rtl"
      onClick={(e) => {
        e.target.closest('button,a') || onToggle();
      }}
    >
      <div className="rqc-head">
        <UserAvatar id={author.id} name={author.name} />
        <span className="rqc-line">
          <span className="rqc-name">{author.name}</span>
          <span className="rqc-time">{mixed('‏· ' + helper_202(message.time))}</span>
        </span>
      </div>
      {open ? (
        <RqcContentView view={d} onPrimary={onPrimary} onReply={onReply} onLink={onLink} />
      ) : (
        <div className="rqc-content">
          <button type="button" className="rqc-title" onClick={onTitle}>
            {mixed(d.title)}
          </button>
        </div>
      )}
      <div className="rqc-actions">
        {onClose && (
          <button type="button" className="rqc-icon" aria-label="סימון הודעה כטופלה" onClick={onClose}>
            <QuickFixRowIcon />
          </button>
        )}
        <button
          type="button"
          className="rqc-icon"
          aria-label={open ? 'צמצום' : 'הרחבה'}
          aria-expanded={open}
          onClick={onToggle}
        >
          <ChevronDownIcon
            style={{
              transform: open ? 'rotate(180deg)' : void 0,
            }}
          />
        </button>
      </div>
    </article>
  );
}

export const value_110 = {
  green: {
    label: 'ירוק',
    bg: '#e0f0ed',
  },
  yellow: {
    label: 'צהוב',
    bg: '#faf5e6',
  },
  purple: {
    label: 'סגול',
    bg: '#f5edf8',
  },
};

export const value_111 = [
  '#e85356',
  '#8ea5f3',
  '#6cc493',
  '#77c8de',
  '#f4a08a',
  '#e3aedf',
  '#b9a6f5',
  '#957670',
];

export function helper_203(e = [], t = Math.random) {
  let n = e
      .filter((e) => e.kind === 'group')
      .sort((e, t) => Date.parse(e.createdAt) - Date.parse(t.createdAt)),
    r = new Set(n.map((e) => e.color).filter(Boolean)),
    i = value_111.filter((e) => !r.has(e));
  return i.length && n.length < value_111.length
    ? i[Math.floor(t() * i.length)]
    : n.slice(0, value_111.length).map(helper_204)[n.length % value_111.length] ||
        value_111[n.length % value_111.length];
}

export function helper_204(e) {
  if (e.color) return e.color;
  let t = 0;
  for (let n of e.id) t = (t * 31 + n.charCodeAt(0)) >>> 0;
  return value_111[t % value_111.length];
}

export const helper_205 = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const helper_206 = (e) => memberUser(e) || e;

export const helper_207 = (e, t) => (memberUser(e) || e) === (memberUser(t) || t);

export function helper_208(e) {
  return [
    ...new Set(
      [
        briefAccount(e),
        ...helper_19(e).map((e) => e.id),
        briefTraffic(e),
        ...Object.values(e.assignees || {}).map((e) => memberUser(e)),
        ...helper_33(e).map((e) => memberUser(e)),
      ].filter(Boolean),
    ),
  ];
}

export const activeValue_2 = ['active', 'placement'];

export const assistantFn = (e) =>
  e.messages.filter(
    (e) => !e.deletedAt && !e.purgedAt && e.channel !== 'assistant' && e.channel !== 'internal',
  );

export const helper_209 = (e) => Date.parse(e.time) || 0;

export function helper_210(e, t) {
  try {
    return JSON.parse(localStorage.getItem(`briefly-chat-seen:${e}:${t}`) || '{}');
  } catch {
    return {};
  }
}

export function closedFn_5(e, t) {
  let n = helper_206(t),
    r = [t, userMember(t), n].filter(Boolean),
    i = (e) => r.some((t) => helper_207(t, e.author)),
    a = e.chatPrefs?.[t] || {},
    o = [];
  for (let n of e.briefs) {
    let e = helper_208(n),
      s = helper_82(n, t),
      c = !s && !e.some((e) => r.includes(e)) && !!n.chatGuestLog?.some((e) => r.includes(e.guest)),
      l =
        s ||
        (!c &&
          (e.some((e) => r.includes(e)) ||
            n.messages.some((e) => i(e) && !e.deletedAt && !isSystemMessage(e) && !e.privateKey))),
      u = ['closed', 'completed'].includes(n.stage);
    if (!activeValue_2.includes(n.stage) && n.stage !== 'pending' && !u) continue;
    let d = assistantFn(n),
      f = typeof window > 'u' ? {} : helper_210(t, n.id),
      p = u ? n.history.at(-1)?.time || '' : void 0,
      m = new Map();
    for (let e of d) {
      let t = purgedFn(n, e);
      t === 'updates' || t === 'purged' || isSystemMessage(e) || (m.get(t) || m.set(t, []).get(t)).push(e);
    }
    s && !m.has('brief') && m.set('brief', []);
    let h = (s && Date.parse(n.chatGuests.find((e) => r.includes(e.id))?.at || '')) || 0;
    for (let [e, t] of m) {
      let c = e.startsWith('p:');
      if (
        e.startsWith('q:') ||
        (c &&
          !e
            .slice(2)
            .split('|')
            .some((e) => r.includes(e))) ||
        (s && e !== 'brief' && !c) ||
        (!c && (!l || n.stage === 'pending'))
      )
        continue;
      let d = 'b:' + n.id + ':' + e,
        m = a[d] || {},
        g = Math.max(h, ...t.map(helper_209)),
        _ = Math.max(Date.parse(f[e] || '') || 0, Date.parse(m.seenAt || '') || 0),
        v =
          !!m.unread ||
          t.some(
            (e) =>
              !i(e) &&
              (_
                ? helper_209(e) > _
                : !e.resolved &&
                  (e.recipient === 'all' ||
                    r.includes(e.recipient) ||
                    !!e.recipients?.some((e) => r.includes(e)))),
          ),
        y = c && n.stage === 'pending';
      o.push({
        ref: d,
        kind: y ? 'pre' : c ? 'brief-private' : 'brief',
        briefId: n.id,
        key: e,
        peer: c
          ? e
              .slice(2)
              .split('|')
              .find((e) => !r.includes(e))
          : void 0,
        last: g,
        pref: m,
        unread: v,
        closed: u,
        closedAt: p,
        count: t.length,
      });
    }
  }
  for (let t of e.directChats || []) {
    if (!t.members.some((e) => r.includes(e))) continue;
    let e = 'd:' + t.id,
      n = a[e] || {};
    if (n.deletedAt) continue;
    let s = Math.max(Date.parse(t.createdAt) || 0, ...t.messages.map(helper_209)),
      c = Date.parse(n.seenAt || '') || 0,
      l = !!n.unread || t.messages.some((e) => !i(e) && helper_209(e) > c);
    o.push({
      ref: e,
      kind: t.kind,
      chat: t,
      peer: t.kind === 'direct' ? t.members.find((e) => !r.includes(e)) : void 0,
      last: s,
      pref: n,
      unread: l,
      closed: !!t.closedAt,
      closedAt: t.closedAt,
      count: t.messages.length,
    });
  }
  return o.sort((e, t) => t.last - e.last);
}

export function directFn(e, t, n) {
  let r = closedFn_5(e, t).filter(
    (e) => !e.closed && !e.pref.archivedAt && !(e.kind === 'direct' && e.count === 0 && e.ref !== n),
  );
  return [...r.filter((e) => e.pref.pinned), ...r.filter((e) => !e.pref.pinned)];
}

export function helper_211(e, t) {
  return closedFn_5(e, t)
    .filter((e) => e.closed || e.pref.archivedAt)
    .filter((e) => e.count > 0);
}

export function helper_212(e, t, n, r) {
  let i = {
    ...(e.chatPrefs?.[t]?.[n] || {}),
    ...r,
  };
  Object.keys(i).forEach((e) => {
    (i[e] === void 0 || i[e] === false) && delete i[e];
  });
  let a = {
    ...(e.chatPrefs?.[t] || {}),
    [n]: i,
  };
  if (r.pinned) {
    let e = Object.entries(a)
      .filter(([, e]) => e.pinned)
      .map(([e]) => e);
    if (e.length > 3)
      for (let t of e.filter((e) => e !== n).slice(0, e.length - 3))
        a = {
          ...a,
          [t]: {
            ...a[t],
            pinned: void 0,
          },
        };
    i = a[n];
  }
  return {
    ...e,
    chatPrefs: {
      ...(e.chatPrefs || {}),
      [t]: a,
    },
  };
}

export const helper_213 = (e, t, n) =>
  helper_212(e, t, n, {
    seenAt: new Date().toISOString(),
    unread: void 0,
  });

export function directFn_2(e, t, n) {
  let r = helper_206(t),
    i = helper_206(n),
    a = (e.directChats || []).find(
      (e) =>
        e.kind === 'direct' &&
        e.members.length === 2 &&
        e.members.some((e) => helper_207(e, r)) &&
        e.members.some((e) => helper_207(e, i)),
    );
  if (a) {
    let n = e.chatPrefs?.[t]?.['d:' + a.id];
    return {
      state:
        n?.deletedAt || n?.archivedAt
          ? helper_212(e, t, 'd:' + a.id, {
              deletedAt: void 0,
              archivedAt: void 0,
            })
          : e,
      chat: a,
    };
  }
  let o = {
    id: helper_205(),
    kind: 'direct',
    members: [r, i],
    messages: [],
    createdAt: new Date().toISOString(),
  };
  return {
    state: {
      ...e,
      directChats: [...(e.directChats || []), o],
    },
    chat: o,
  };
}

export function helper_214(e, t, n, r, i) {
  let a = helper_206(t),
    o = {
      id: helper_205(),
      kind: 'group',
      name: n.trim(),
      image: i,
      color: helper_203(e.directChats),
      admin: a,
      members: [a, ...r.filter((e) => !helper_207(e, a))],
      messages: [],
      createdAt: new Date().toISOString(),
    };
  return {
    state: {
      ...e,
      directChats: [...(e.directChats || []), o],
    },
    chat: o,
  };
}

export function helper_215(e, t, n) {
  return {
    ...e,
    directChats: (e.directChats || []).map((e) =>
      e.id === t
        ? {
            ...e,
            ...n,
            members: n.members ? [e.admin, ...n.members.filter((t) => t !== e.admin)] : e.members,
          }
        : e,
    ),
  };
}

export function helper_216(e, t, n) {
  let r = helper_206(t);
  return {
    ...e,
    directChats: (e.directChats || []).map((e) =>
      e.id === n
        ? {
            ...e,
            members: e.members.filter((e) => !helper_207(e, r)),
          }
        : e,
    ),
  };
}

export function helper_217(e, t, n) {
  let r = new Date().toISOString(),
    i = {
      ...e,
      directChats: (e.directChats || []).map((e) =>
        e.id === n
          ? {
              ...e,
              closedAt: r,
              closedBy: helper_206(t),
            }
          : e,
      ),
    };
  for (let t of (e.directChats || []).find((e) => e.id === n)?.members || [])
    i = helper_212(i, memberUser(t) || t, 'd:' + n, {
      deletedAt: r,
    });
  return i;
}

export function helper_218(e, t, n, r, i) {
  let a = helper_206(t),
    o = new Date().toISOString(),
    s = {
      id: helper_205(),
      author: a,
      recipient: 'all',
      text: r.trim() || '⁣',
      time: o,
      resolved: true,
      ...(i?.length
        ? {
            files: i,
          }
        : {}),
    },
    c = {
      ...e,
      directChats: (e.directChats || []).map((e) =>
        e.id === n
          ? {
              ...e,
              messages: [...e.messages, s],
            }
          : e,
      ),
    },
    l = helper_213(c, t, 'd:' + n),
    u = c.directChats.find((e) => e.id === n);
  for (let e of u.members) {
    let t = memberUser(e) || e;
    (l.chatPrefs?.[t]?.['d:' + n]?.archivedAt || l.chatPrefs?.[t]?.['d:' + n]?.deletedAt) &&
      (l = helper_212(l, t, 'd:' + n, {
        archivedAt: void 0,
        deletedAt: void 0,
      }));
  }
  return l;
}

export function helper_219(e, t, n, r, i = {}) {
  let a = {
    id: helper_205(),
    owner: t,
    at: r,
    text: n.trim(),
    createdAt: new Date().toISOString(),
    ...i,
  };
  return {
    ...e,
    selfReminders: [...(e.selfReminders || []), a],
  };
}

export function helper_220(e, t, n) {
  return {
    ...e,
    selfReminders: (e.selfReminders || []).map((e) =>
      e.id === t
        ? {
            ...e,
            ...n,
          }
        : e,
    ),
  };
}

export function helper_221(e, t = new Date()) {
  if (!e) return '';
  let n = new Date(e),
    r = (e) => new Date(e.getFullYear(), e.getMonth(), e.getDate()).getTime(),
    i = Math.round((r(t) - r(n)) / 864e5);
  return i <= 0
    ? String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0')
    : i === 1
      ? 'אתמול'
      : n.getDate() + '.' + (n.getMonth() + 1);
}

export function grpMintFn(e, t = Date.now()) {
  let n = './group-images/mint.jpg';
  if (e.demoChatsV5)
    return (e.directChats || []).some((e) => e.id === 'grp-mint' && !e.image)
      ? {
          ...e,
          directChats: (e.directChats || []).map((e) =>
            e.id === 'grp-mint' && !e.image
              ? {
                  ...e,
                  image: n,
                }
              : e,
          ),
        }
      : e;
  let r = (e) => new Date(t - e * 6e4).toISOString(),
    i = (e, t, n) => ({
      id: helper_205(),
      author: e,
      recipient: 'all',
      text: t,
      time: r(n),
      resolved: true,
    }),
    a = [
      {
        id: 'grp-mint',
        kind: 'group',
        name: 'שוקולד מנטה מסטיק',
        image: n,
        color: '#6cc493',
        admin: 'traffic',
        members: ['traffic', 'account', 'account2', 'trafficManager'],
        createdAt: r(1440 * 6),
        messages: [
          i('traffic', 'בוקר טוב! מי מגיעה לישיבת הסטטוס בעשר?', 200),
          i('account2', 'אני, מביאה את הלו״ז של נובה', 185),
          i('account', 'גם אני, אולי באיחור של חמש דקות', 65),
        ],
      },
      {
        id: 'dm-shani',
        kind: 'direct',
        members: ['traffic', 'shani'],
        createdAt: r(1440 * 3),
        messages: [
          i('traffic', 'שני, יש לך רגע מחר בבוקר לקופה קטנה?', 300),
          i('shani', 'כן, אחרי עשר אני פנויה', 132),
        ],
      },
      {
        id: 'dm-lia',
        kind: 'direct',
        members: ['account', 'yaniv'],
        createdAt: r(1440 * 4),
        messages: [
          i('yaniv', 'העליתי את הקבצים הפתוחים לתיקייה', 1560),
          i('account', 'תודה! אעביר ללקוח', 1500),
        ],
      },
      {
        id: 'grp-old',
        kind: 'group',
        name: 'צוות ההשקה של כלל',
        color: '#e3aedf',
        admin: 'account',
        members: ['account', 'traffic', 'yaniv', 'daniel'],
        createdAt: r(1440 * 30),
        messages: [
          i('account', 'תודה לכולם, ההשקה עלתה', 1440 * 12),
          i('daniel', 'כיף גדול!', 1440 * 12 - 10),
        ],
      },
    ],
    o = {
      traffic: {
        'd:grp-mint': {
          pinned: true,
        },
        'd:grp-old': {
          archivedAt: r(1440 * 8),
        },
      },
      account: {
        'd:grp-old': {
          archivedAt: r(1440 * 8),
        },
      },
    },
    s = new Date(t);
  (s.setHours(18, 30, 0, 0), s.getTime() <= t && s.setTime(t + 60 * 6e4));
  let c = (e) => String(e).padStart(2, '0'),
    l = [
      {
        id: 'self-1',
        owner: 'traffic',
        at: ((e) =>
          `${e.getFullYear()}-${c(e.getMonth() + 1)}-${c(e.getDate())}T${c(e.getHours())}:${c(e.getMinutes())}`)(
          s,
        ),
        text: 'להתקשר לרעות לגבי התקציב של כלל',
        createdAt: r(30),
      },
    ],
    u = (e) => ({
      ...e,
      admin: e.admin && (memberUser(e.admin) || e.admin),
      members: e.members.map((e) => memberUser(e) || e),
      messages: e.messages.map((e) => ({
        ...e,
        author: memberUser(e.author) || e.author,
      })),
    }),
    d = e.briefs
      .filter(
        (e) =>
          ['closed', 'completed'].includes(e.stage) &&
          briefTraffic(e) === 'traffic' &&
          briefAccount(e) === 'account',
      )
      .sort((e, t) => Date.parse(t.history.at(-1)?.time || '') - Date.parse(e.history.at(-1)?.time || ''))[0],
    f = e.briefs;
  if (d) {
    let n = Date.parse(d.history.at(-1)?.time || '') || t - 864e5 * 3,
      r = (e) => new Date(n - e * 6e4).toISOString(),
      i = 'p:' + ['account', 'traffic'].sort().join('|'),
      a = Object.values(d.assignees || {})[0],
      o = a ? 'p:' + [memberUser(a) || a, 'traffic'].sort().join('|') : '',
      s = [
        {
          id: helper_205(),
          author: 'account',
          recipient: 'traffic',
          text: 'הלקוח אישר את הגרסה הסופית, אפשר לסגור',
          time: r(90),
          resolved: true,
          privateKey: i,
          round: d.round,
        },
        {
          id: helper_205(),
          author: 'traffic',
          recipient: 'account',
          text: 'מעולה, סוגרת אחרי שאקבל את הקבצים הפתוחים',
          time: r(80),
          resolved: true,
          privateKey: i,
          round: d.round,
        },
        ...(o
          ? [
              {
                id: helper_205(),
                author: memberUser(a) || a,
                recipient: 'traffic',
                text: 'העליתי את הקבצים הפתוחים לתיקייה',
                time: r(60),
                resolved: true,
                privateKey: o,
                round: d.round,
              },
            ]
          : []),
      ];
    f = e.briefs.map((e) =>
      e.id === d.id
        ? {
            ...e,
            messages: [...e.messages, ...s],
          }
        : e,
    );
  }
  return {
    ...e,
    briefs: f,
    directChats: [...(e.directChats || []), ...a.map(u)],
    chatPrefs: {
      ...o,
      ...(e.chatPrefs || {}),
    },
    selfReminders: [...(e.selfReminders || []), ...l],
    demoChatsV5: true,
  };
}

export const value_112 = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const helper_222 = (e) => String(e).padStart(2, '0');

export const helper_223 = (e) =>
  `${e.getFullYear()}-${helper_222(e.getMonth() + 1)}-${helper_222(e.getDate())}T${helper_222(e.getHours())}:${helper_222(e.getMinutes())}`;

export const helper_224 = (e) => new Date(e.length === 16 ? e + ':00' : e);

export const helper_225 = (e) => `${value_112[e.getDay()]} · ${e.getDate()}.${e.getMonth() + 1}`;

export const helper_226 = (e) => {
  let t = helper_224(e);
  return `${helper_225(t)} · ${helper_222(t.getHours())}:${helper_222(t.getMinutes())}`;
};

export function helper_227(e) {
  let t = [],
    n = new Date();
  for (n.setHours(0, 0, 0, 0); t.length < e;)
    (n.getDay() <= 4 && t.push(new Date(n)), n.setDate(n.getDate() + 1));
  return t;
}

export function helper_228(e = new Date()) {
  let t = new Date(e.getTime() + 60 * 6e4);
  t.setSeconds(0, 0);
  let n = new Date(e);
  n.setHours(18, 30, 0, 0);
  let r =
    helper_227(2).find((t) => t.getDate() !== e.getDate() || t.getMonth() !== e.getMonth()) ||
    new Date(e.getTime() + 864e5);
  r.setHours(9, 0, 0, 0);
  let i = [
    {
      label: `בעוד שעה · ${helper_222(t.getHours())}:${helper_222(t.getMinutes())}`,
      at: helper_223(t),
    },
  ];
  return (
    e < n &&
      i.push({
        label: 'סוף היום · 18:30',
        at: helper_223(n),
      }),
    i.push({
      label: 'מחר בבוקר · 09:00',
      at: helper_223(r),
    }),
    i
  );
}

export function RmdBellView() {
  return (
    <span className="rmd-bell is-alarm" aria-hidden="true">
      <Glyph_52 color="#e85356" />
    </span>
  );
}

export function RmdXView({ onClick, label: t = 'סגירה' }) {
  return (
    <button type="button" className="rmd-x" aria-label={t} onClick={onClick}>
      <svg width="21.0909" height="21.0909" viewBox="0 0 21.0909 21.0909" fill="none" aria-hidden="true">
        <path
          d="M15.8182 5.27274L5.27272 15.8182"
          stroke="#9A9A9A"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.27272 5.27274L15.8182 15.8182"
          stroke="#9A9A9A"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export function RmdHeadView({ title: e, sub, onClose, closeLabel }) {
  return (
    <div className="rmd-head">
      <RmdXView onClick={onClose} label={closeLabel} />
      <div className="rmd-title">
        <h2>{mixed(e)}</h2>
        <p>{mixed(sub)}</p>
      </div>
      <RmdBellView />
    </div>
  );
}

export function helper_229() {
  let e = new Date(Date.now() + 60 * 6e4);
  if (
    (e.setSeconds(0, 0),
    e.setMinutes(e.getMinutes() <= 30 ? 30 : 60),
    e.getHours() > 18 || (e.getHours() === 18 && e.getMinutes() > 0) || e.getDay() >= 5)
  ) {
    do e.setDate(e.getDate() + 1);
    while (e.getDay() >= 5);
    e.setHours(9, 0, 0, 0);
  }
  return (e.getHours() < 8 && e.setHours(9, 0, 0, 0), helper_223(e));
}

export function RmdSetView({ brief, sub, initial, anchor, onSave, onClose }) {
  let [o, s] = useState(() => initial?.at || helper_229()),
    [c, l] = useState(initial?.note || ''),
    [u, d] = useState(''),
    p = (e) => d(typeof e == 'function' ? (e(!!u) ? 'date' : '') : e ? 'date' : ''),
    m = useRef(null),
    [h, g] = useState({
      visibility: 'hidden',
    });
  useLayoutEffect(() => {
    let e = m.current;
    if (!e) return;
    let t = document.querySelector('.main-column')?.getBoundingClientRect(),
      n = e.offsetWidth,
      r = e.offsetHeight,
      i = t ? t.left + t.width / 2 : window.innerWidth / 2,
      a = t ? t.top + t.height / 2 : window.innerHeight / 2;
    g({
      left: Math.round(i - n / 2),
      top: Math.round(Math.max(16, a - r / 2)),
    });
  }, [anchor]);
  let _ = useRef(null),
    [v, y] = useState({
      visibility: 'hidden',
    });
  (useLayoutEffect(() => {
    if (!u) return;
    let e = () => {
      let e = _.current?.getBoundingClientRect();
      if (!e) return;
      let t = window.innerHeight - e.bottom - 6;
      y({
        position: 'fixed',
        zIndex: 340,
        right: Math.round(window.innerWidth - e.right),
        ...(t >= 360 || t >= e.top
          ? {
              top: Math.round(e.bottom + 6),
            }
          : {
              bottom: Math.round(window.innerHeight - e.top + 6),
            }),
      });
    };
    return (e(), window.addEventListener('resize', e), () => window.removeEventListener('resize', e));
  }, [u, h]),
    useEffect(() => {
      let e = (e) => {
          let t = e.target;
          !m.current?.contains(t) && !t.closest?.('.bw-dp, .rmd-dp') && onClose();
        },
        t = (e) => {
          e.key === 'Escape' && !u && onClose();
        };
      return (
        document.addEventListener('pointerdown', e, true),
        document.addEventListener('keydown', t),
        () => {
          (document.removeEventListener('pointerdown', e, true), document.removeEventListener('keydown', t));
        }
      );
    }, [onClose, u]));
  let b = helper_224(o),
    x = `${helper_222(b.getHours())}:${helper_222(b.getMinutes())}`;
  return createPortal(
    <div ref={m} className="rmd-set" role="dialog" aria-label="הזכר לי" dir="rtl" lang="he" style={h}>
      <RmdHeadView
        title="הזכר לי"
        sub={sub ?? (brief ? `${brief.client} · ${brief.title}` : '')}
        onClose={onClose}
      />
      <div className="rmd-fields">
        <div className="rmd-field rmd-date">
          <span>תאריך</span>
          <button
            ref={_}
            type="button"
            className="rmd-input dp-trigger"
            aria-haspopup="dialog"
            aria-expanded={u === 'date'}
            onClick={() => d((e) => (e === 'date' ? '' : 'date'))}
          >
            {mixed(helper_225(b))}
          </button>
        </div>
        <div className="rmd-field rmd-time">
          <span>שעה</span>
          <button
            type="button"
            className="rmd-input dp-trigger"
            aria-haspopup="dialog"
            aria-expanded={u === 'time'}
            onClick={() => d((e) => (e === 'time' ? '' : 'time'))}
          >
            <bdi dir="ltr">{x}</bdi>
          </button>
        </div>
        {u &&
          createPortal(
            <span className="rmd-dp" dir="rtl" lang="he" style={v}>
              <DeadlinePicker
                value={o}
                min={helper_223(new Date())}
                label="בחירת תאריך ושעה"
                onChange={(e) => s(e)}
                onClose={() => p(false)}
              />
            </span>,
            document.body,
          )}
      </div>
      <label className="rmd-field">
        <span>מה להזכיר? (לא חובה)</span>
        <textarea
          className="rmd-input"
          rows={2}
          value={c}
          placeholder="לבדוק אם הלקוח אישר את הכיוון..."
          onChange={(e) => l(e.target.value)}
        />
      </label>
      <div className="rmd-actions">
        <button type="button" className="rmd-btn" onClick={onClose}>
          ביטול
        </button>
        <button type="button" className="rmd-btn is-primary" onClick={() => onSave(o, c.trim())}>
          שמירה
        </button>
      </div>
    </div>,
    document.body,
  );
}

export function RmdStackView({ items, onOpen, onSnooze, onPick, onDone }) {
  let [a, o] = useState(null);
  if (
    (useEffect(() => {
      if (!a) return;
      let e = (e) => {
          e.target.closest?.('.rmd-menu, .rmd-snooze') || o(null);
        },
        t = (e) => {
          e.key === 'Escape' && o(null);
        };
      return (
        document.addEventListener('pointerdown', e, true),
        document.addEventListener('keydown', t),
        () => {
          (document.removeEventListener('pointerdown', e, true), document.removeEventListener('keydown', t));
        }
      );
    }, [a]),
    !items.length)
  )
    return null;
  let s = (e, t) => {
    if (a?.key === e) {
      o(null);
      return;
    }
    let n = t.getBoundingClientRect(),
      r = n.bottom + 4 + 147 <= window.innerHeight - 8;
    o({
      key: e,
      style: {
        left: Math.round(n.left + n.width / 2 - 84),
        ...(r
          ? {
              top: Math.round(n.bottom + 4),
            }
          : {
              top: Math.round(n.top - 4 - 147),
            }),
      },
    });
  };
  return (
    <div className="rmd-stack" dir="rtl" lang="he">
      {items.map((e) => {
        let c = ['completed', 'closed'].includes(e.brief.stage),
          l = e.brief.id + ':' + e.reminder.id,
          u = !!e.reminder.messageId;
        return (
          <section key={l} className="rmd-card" role="status" aria-label="תזכורת">
            <RmdHeadView
              onClose={() => onDone(e)}
              closeLabel="סגירת התזכורת"
              title={
                c
                  ? `הבריף נסגר · ${e.brief.client} · ${e.brief.title}`
                  : u
                    ? 'תזכורת · הודעה מצ׳אט הבריף'
                    : `תזכורת · ${e.brief.client} · ${e.brief.title}`
              }
              sub={
                c
                  ? `הייתה לך עליו תזכורת ל-${helper_226(e.reminder.at)}`
                  : u
                    ? `${e.brief.client} · ${e.brief.title}`
                    : helper_226(e.reminder.at)
              }
            />
            {e.quote && !c && (
              <div className="rmd-quote">
                <span className="rmd-quote-who">{mixed(`${e.quote.author} · ${e.quote.time}`)}</span>
                <span className="rmd-quote-text">{mixed(e.quote.text)}</span>
              </div>
            )}
            {e.reminder.note && <p className="rmd-note">{mixed(e.reminder.note)}</p>}
            <div className="rmd-actions">
              {c ? (
                <button type="button" className="rmd-btn is-primary is-wide" onClick={() => onDone(e)}>
                  ביטול התזכורת
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={'rmd-btn rmd-snooze' + (u ? ' is-chat' : '')}
                    aria-haspopup="menu"
                    aria-expanded={a?.key === l}
                    onClick={(e) => s(l, e.currentTarget)}
                  >
                    הזכר שוב
                  </button>
                  <button
                    type="button"
                    className={'rmd-btn is-primary' + (u ? ' is-chat' : '')}
                    onClick={() => onOpen(e)}
                  >
                    {u ? 'פתיחה בצ׳אט' : 'לבריף'}
                  </button>
                </>
              )}
            </div>
            {a?.key === l &&
              createPortal(
                <div className="rmd-menu" role="menu" dir="rtl" lang="he" style={a.style}>
                  {helper_228().map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        (o(null), onSnooze(e, t.at));
                      }}
                    >
                      {mixed(t.label)}
                    </button>
                  ))}
                  <i className="rmd-menu-divider" aria-hidden="true" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      (o(null), onPick(e));
                    }}
                  >
                    בחירת תאריך ושעה
                  </button>
                </div>,
                document.body,
              )}
          </section>
        );
      })}
    </div>
  );
}

export function completedFn_5(e, t) {
  let [n, r] = useState(0);
  return (
    useEffect(() => {
      let e = window.setInterval(() => r((e) => e + 1), 2e4);
      return () => window.clearInterval(e);
    }, []),
    useMemo(() => {
      let n = helper_223(new Date()),
        r = [];
      for (let i of e)
        for (let e of i.reminders || []) {
          if (e.owner !== t || e.done) continue;
          let a = ['completed', 'closed'].includes(i.stage);
          (e.at <= n || a) &&
            r.push({
              brief: i,
              reminder: e,
            });
        }
      return r.sort((e, t) => e.reminder.at.localeCompare(t.reminder.at));
    }, [e, t, n])
  );
}

export const Glyph_58 = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M2.25 2.25l7.5 7.5M9.75 2.25l-7.5 7.5" />
  </svg>
);

export const CircleGlyph_4 = ({ size = 14, color = '#9a9a9a' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke={color}
    strokeWidth="1.56"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="8.6" cy="8.6" r="6.4" />
    <path d="M13.4 13.4l4.2 4.2" />
  </svg>
);

export const helper_230 = (e) => {
  let [t, n] = e.trim().split(/\s+/);
  return n ? `${t} ${n[0]}.` : t;
};
