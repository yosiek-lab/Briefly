// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { helper_33, userRole, helper_65, priorityBucket } from '@/lib/briefly';
import { memberPlanDay, memberQueue } from '@/lib/work-planning';
import { trafficReminderVisible } from '@/lib/traffic-reminders';

export const roleWord = (e) => (e === 'קופירייטרים' ? 'קופי' : e);

export const NOTIFICATION_POLICY = [
  [
    'submitted',
    'שליחת בריף / סבב לאישור',
    '{actor} שלח/ה את הבריף לאישור הטראפיק.',
    'טראפיק אחראית',
    'התקבל בריף מ{actor}. יש לבדוק את הפרטים ולשבץ צוות.',
    'עד צפייה ברשימת הממתינים; תזכורת עיכוב נשארת עד טיפול',
  ],
  [
    'returned',
    'החזרת בריף להשלמות',
    '{actor} החזיר/ה את הבריף להשלמות: {detail}',
    'באחריות התקציבאות',
    'הבריף הוחזר להשלמות על ידי {actor}: {detail}',
    'עד צפייה ברשימת הממתינים; תזכורת עיכוב נשארת עד שליחה חוזרת',
  ],
  [
    'return-updated',
    'עדכון דרישות להשלמות',
    '{actor} עדכן/ה את הדרישות להשלמות: {detail}',
    'באחריות התקציבאות',
    'דרישות ההשלמה עודכנו: {detail}',
    'עד שליחה חוזרת',
  ],
  [
    'placement',
    'בחירת צוות לפני אישור שיבוץ',
    '{actor} בחר/ה צוות. הבריף ממתין לאישור השיבוץ.',
    'טראפיק אחראית',
    'הצוות נבחר. יש לקבוע את סדר העבודה ולאשר את השיבוץ.',
    'עד אישור השיבוץ',
  ],
  [
    'assigned',
    'אישור שיבוץ והעברה לצוותים',
    '{actor} אישר/ה את הבריף והעביר/ה אותו לטיפול הצוותים.',
    'כל המבצעים המשובצים; תקציבאות וגורמים מאשרים לידיעה',
    'קיבלת בריף חדש מ{actor}. יש לאשר את קבלת הבריף בתוך הבריף לפני תחילת העבודה.',
    'מבצע: עד אישור קבלה; אחרים: עד הסרה',
  ],
  [
    'receipt',
    'אישור קבלת בריף',
    '{actor} אישר/ה את קבלת הבריף.',
    'טראפיק אחראית',
    '{actor} אישר/ה את קבלת הבריף.',
    'עד צפייה בבריף או הסרה',
  ],
  [
    'work-started',
    'התחלה / חידוש עבודה',
    '{actor} התחיל/ה או חידש/ה עבודה בתפקיד {role}.',
    'טראפיק, תקציבאות ויתר המבצעים באותו בריף עבודה',
    '{actor} התחיל/ה או חידש/ה עבודה בתפקיד {role}.',
    'עד שינוי מצב העבודה או הסרה',
  ],
  [
    'work-paused',
    'החזרת משימה להמתנה',
    '{actor} החזיר/ה את המשימה בתפקיד {role} להמתנה.',
    'טראפיק, תקציבאות ויתר המבצעים',
    'המשימה של {actor} חזרה להמתנה.',
    'עד שינוי מצב העבודה או הסרה',
  ],
  [
    'work-finished',
    'סימון סיום עבודה',
    '{actor} סיים/ה עבודה בתפקיד {role}.',
    'טראפיק, תקציבאות ויתר המבצעים',
    '{actor} סיים/ה עבודה בתפקיד {role}.',
    'עד שינוי מצב העבודה או הסרה',
  ],
  [
    'summary',
    'שמירה / עדכון סיכום אישי',
    '{actor} שמר/ה סיכום ביצוע לתפקיד {role}. {detail}',
    'טראפיק והמאשרים המשובצים',
    'סיכום הביצוע של {actor} זמין לבדיקה.',
    'עד אישור, עדכון סיכום או מסירה לניהול הלקוח',
  ],
  [
    'ready',
    'השלמת כל סיכומי הביצוע',
    'כל בעלי התפקיד סיימו והגישו סיכומי ביצוע.',
    'טראפיק אחראית',
    'כל סיכומי הביצוע הוגשו. יש לבדוק אישורים ולהעביר לניהול הלקוח.',
    'עד מסירה או חזרה לביצוע',
  ],
  [
    'review-requested',
    'שליחת ביצוע לאישור / לבדיקה חוזרת',
    'החומרים נשלחו לבדיקת {targetName}.',
    'המאשר המשויך; טראפיק לידיעה',
    'החומרים ממתינים לבדיקה שלך. יש לאשר או להחזיר לתיקונים.',
    'עד החלטת המאשר',
  ],
  [
    'corrections',
    'החזרת ביצוע לתיקונים',
    '{actor} החזיר/ה את הביצוע לתיקונים: {detail}',
    'כל המבצעים באותו בריף; טראפיק ותקציבאות',
    'נשלחו תיקונים מ{actor}: {detail}',
    'עד הגשה חוזרת לאישור',
  ],
  [
    'review-approved',
    'אישור הביצוע',
    '{actor} אישר/ה את הביצוע. {detail}',
    'טראפיק, תקציבאות והמבצעים',
    '{actor} אישר/ה את הביצוע. {detail}',
    'עד צפייה בבריף או הסרה',
  ],
  [
    'revision-submitted',
    'שליחת עדכון בריף לאישור',
    '{actor} שלח/ה עדכון לבריף לאישור הטראפיק.',
    'טראפיק אחראית',
    'נשלח עדכון מ{actor}. יש לבדוק את השינויים ולאשר או להחזיר להשלמות.',
    'עד החלטת הטראפיק',
  ],
  [
    'revision-returned',
    'החזרת עדכון להשלמות',
    '{actor} החזיר/ה את עדכון הבריף להשלמות: {detail}',
    'באחריות התקציבאות',
    'עדכון הבריף הוחזר להשלמות: {detail}',
    'עד שליחה חוזרת',
  ],
  [
    'updated',
    'אישור עדכון והפצתו',
    '{actor} אישר/ה עדכון לבריף: {detail}',
    'מבצעים, גורמים מאשרים ותקציבאות',
    'הבריף עודכן באישור {actor}: {detail}. יש לעיין בשינויים לפני המשך העבודה.',
    'מבצע: עד אישור קריאה; אחרים: עד הסרה',
  ],
  [
    'update-read',
    'אישור קריאת עדכון',
    '{actor} אישר/ה שקרא/ה את עדכון הבריף.',
    'טראפיק אחראית',
    '{actor} אישר/ה שקרא/ה את עדכון הבריף.',
    'עד צפייה בבריף או הסרה',
  ],
  [
    'frozen',
    'הקפאת בריף',
    '{actor} הקפיא/ה את הבריף.',
    'כל המבצעים, המאשרים, ניהול הלקוח והטראפיק',
    'הבריף הוקפא על ידי {actor}. יש לעצור פעולות בבריף. הפרטים באייקון ההקפאה בשורת הבריף.',
    'עד הסרת הקפאה או הסרה אישית',
  ],
  [
    'freeze-updated',
    'עדכון הנחיות הקפאה',
    '{actor} עדכן/ה את הנחיות ההקפאה.',
    'כל המבצעים, המאשרים, ניהול הלקוח והטראפיק',
    'הבריף עדיין מוקפא. הנחיות ההקפאה עודכנו, הפרטים באייקון ההקפאה בשורת הבריף.',
    'עד הסרת הקפאה או הסרה אישית',
  ],
  [
    'resumed',
    'הסרת הקפאה',
    '{actor} הסיר/ה את ההקפאה. הבריף חזר למצבו הקודם.',
    'כל המבצעים, המאשרים, ניהול הלקוח והטראפיק',
    'ההקפאה הוסרה על ידי {actor}. אפשר להמשיך בטיפול בהתאם לסטטוס הבריף.',
    'עד תחילת עבודה, הקפאה חדשה או סגירה',
  ],
  [
    'completed',
    'סיכום הטראפיק ומסירה לניהול הלקוח',
    '{actor} סיים/ה את הסבב והעביר/ה את החומרים והסיכום ל{targetName}.',
    'באחריות התקציבאות; הצוות והגורמים המאשרים לידיעה',
    'הביצוע הסתיים והחומרים הועברו אליך. יש להמשיך טיפול מול הלקוח ולסגור או לפתוח סבב נוסף.',
    'תקציבאות: עד צפייה ברשימת הביצועים; צוות: עד צפייה בבריף. תזכורת טיפול נשארת עד סגירה / סבב נוסף',
  ],
  [
    'completion-notes',
    'עדכון הערות בסיכום הטראפיק',
    '{actor} עדכן/ה את הערות סיכום הביצוע: {detail}',
    'באחריות התקציבאות',
    'הערות הטראפיק בסיכום הביצוע עודכנו: {detail}',
    'עד צפייה בבריף או הסרה',
  ],
  [
    'closed',
    'סגירה סופית וארכוב',
    '{actor} סגר/ה את הבריף לאחר אישור הלקוח.',
    'טראפיק, מבצעים ומאשרים בסבב האחרון',
    'הבריף נסגר לאחר אישור הלקוח ונשמר בארכיון.',
    'עד הסרה; אינו נעלם בגלל הארכוב',
  ],
  [
    'restored',
    'החזרה מהארכיון',
    '{actor} החזיר/ה את הבריף מהארכיון לבריפים שבוצעו.',
    'תקציבאות וטראפיק',
    'הבריף הוחזר מהארכיון. טרם נפתח סבב עבודה חדש.',
    'עד צפייה בבריף או הסרה',
  ],
  [
    'round-opened',
    'שמירת סבב המשך',
    '{actor} פתח/ה טיוטת סבב {round}.',
    'באחריות התקציבאות בלבד, אם הפעולה נעשתה בשמה',
    'נפתחה טיוטת סבב {round}. יש להשלים ולשלוח לאישור הטראפיק.',
    'עד שליחת הסבב; צוות יקבל הודעה רק לאחר שיבוץ',
  ],
  [
    'reassigned',
    'החלפת מבצע',
    '{actor} העביר/ה את תפקיד {role} מ{previousName} ל{targetName}.',
    'המבצע היוצא והנכנס, יתר הצוות, הטראפיק וניהול הלקוח',
    'תפקיד {role} הועבר מ{previousName} ל{targetName}.',
    'נכנס: עד אישור קבלה; אחרים: עד הסרה',
  ],
  [
    'approver-changed',
    'החלפת גורם מאשר',
    '{actor} שינה/תה את המאשר בתפקיד {role} מ{previousName} ל{targetName}.',
    'המאשר הקודם והחדש; טראפיק, תקציבאות ומבצעים',
    'הגורם המאשר בתפקיד {role} הוחלף ל{targetName}.',
    'עד החלפה נוספת או הסרה',
  ],
  [
    'traffic-changed',
    'העברה בין טראפיקיות',
    '{actor} העביר/ה את הטיפול בבריף מ{previousName} ל{targetName}.',
    'טראפיק קודמת וחדשה, תקציבאות, מבצעים ומאשרים',
    'הטראפיק האחראית לבריף היא כעת {targetName}.',
    'עד העברה נוספת או הסרה',
  ],
  [
    'account-changed',
    'העברה בתקציבאות / בין צוותי לקוח',
    '{actor} העביר/ה את האחריות על הבריף מ{previousName} ל{targetName}.',
    'תקציבאות קודמת וחדשה, טראפיק, מבצעים ומאשרים',
    'ניהול הלקוח האחראי לבריף היא כעת {targetName}.',
    'עד העברה נוספת או הסרה',
  ],
  [
    'schedule',
    'שינוי יום עבודה',
    '{actor} שינה/תה את יום העבודה המתוכנן ל{detail}.',
    'המבצעים והטראפיק האחראית',
    'יום העבודה המתוכנן השתנה ל{detail}. מועד ההגשה לא השתנה.',
    'עד צפייה ברשימת המשימות, שינוי תכנון נוסף או סיום הטיפול',
  ],
  [
    'member-plan',
    'שינוי שיבוץ ברשימת עובד',
    '{actor} שינתה את השיבוץ ברשימת {targetName}: {detail}.',
    'העובד שהשיבוץ ברשימתו השתנה והטראפיקית האחראית לבריף',
    '{actor} שינתה את השיבוץ ברשימת {targetName}: {detail}.',
    'עד שינוי שיבוץ נוסף או הסרה',
  ],
  [
    'priority',
    'שינוי סדר עדיפויות',
    '{actor} שינה/תה את סדר העדיפויות של הבריף.',
    'האדם שברשימתו הוזז הבריף במפורש; בשינוי כללי - המבצעים המשובצים',
    'הטראפיק עדכנה את תעדוף הבריף ברשימת המשימות שלך למקום {position}.',
    'עד שינוי סדר נוסף או הסרה',
  ],
  [
    'traffic-reminder',
    'תזכורת אישית יזומה מהטראפיק',
    'ללא הודעת מערכת בצ׳אט',
    'רק המאשר הממתין או המבצעים שסיכומם עדיין חסר',
    '{actor} הטראפיק מבקשת להזכיר לך שהיא ממתינה לטיפולך {detail}.',
    'עד השלמת הטיפול, תזכורת חדשה באותו נושא או הסרה אישית',
  ],
  [
    'availability',
    'שינוי זמינות / היעדרות של משתתף',
    'עודכנה הזמינות של {targetName}: {detail}',
    'טראפיק ומנהל הצוות האחראי',
    'הזמינות של {targetName} השתנתה: {detail}. יש לבדוק את השיבוץ.',
    'עד שינוי זמינות נוסף או הסרה',
  ],
];

export const freezeValue = {
  frozen: 'freeze',
  'freeze-updated': 'freeze',
  resumed: 'freeze',
  'work-started': 'work',
  'work-paused': 'work',
  'work-finished': 'work',
  returned: 'return',
  'return-updated': 'return',
  priority: 'plan',
  schedule: 'plan',
  'member-plan': 'plan',
  'review-requested': 'review',
  corrections: 'review',
  'review-approved': 'review',
  'revision-submitted': 'revision',
  'revision-returned': 'revision',
  updated: 'revision',
  completed: 'handoff',
  closed: 'handoff',
  restored: 'handoff',
};

export const helper_12 = (e) => freezeValue[e] || e;

export const same = (e, b) => JSON.stringify(e) === JSON.stringify(b);

export const unique = (ids) => [...new Set(ids.filter(Boolean))];

export function reconcileWorkflowNotifications(before, after, actor) {
  let users = after.organization?.users || [],
    i = (e) => users.find((t) => t.id === e || t.memberId === e)?.id || e,
    name = (e) =>
      users.find((t) => t.id === e || t.memberId === e)?.name ||
      after.members.find((m) => m.id === e)?.name ||
      e ||
      'לא שובץ',
    traffic = (b) =>
      b.trafficId || after.organization?.clients.find((t) => t.name === b.client)?.trafficId || 'traffic',
    account = (b) => b.accountId || 'account',
    crew = (b) => unique(Object.values(b.assignees)).map(i),
    reviewers = (b) => unique([...helper_33(b), b.studioReview?.reviewer]).map(i),
    all = (b) => unique([traffic(b), account(b), ...crew(b), ...reviewers(b)]),
    status = (b, t) => b.roleWork?.[t] || b.work,
    time = new Date().toISOString();
  return {
    ...after,
    briefs: after.briefs.map((p) => {
      let old = before.briefs.find((e) => e.id === p.id),
        events = [];
      if (old) {
        let ids = new Set(p.messages.map((m) => m.id));
        p = {
          ...p,
          messages: [...old.messages.filter((m) => !ids.has(m.id)), ...p.messages],
        };
      }
      let add = (e, recipients, values = {}, scope = '', memberId) =>
        events.push({
          type: e,
          recipients: recipients,
          values: values,
          scope: scope,
          memberId: memberId,
        });
      if (p.splitIds?.length) return p;
      let summarySenders = new Set(
          p.messages
            .filter(
              (m) =>
                (m.summaryRef || m.noticeContext?.type === 'summary-approval') &&
                !old?.messages.some((t) => t.id === m.id),
            )
            .map((m) => m.summaryRef?.memberId || m.noticeContext.target || ''),
        ),
        transitioned = !old || old.stage !== p.stage || old.round !== p.round;
      if (
        (p.stage === 'pending' &&
          (transitioned ||
            p.messages.some(
              (m) => m.noticeContext?.type === 'brief-approval' && !old?.messages.some((t) => t.id === m.id),
            )) &&
          add('submitted', [traffic(p)]),
        p.stage === 'placement' && old?.stage !== 'placement' && add('placement', [traffic(p)]),
        p.stage === 'active' &&
          old &&
          ['placement', 'pending'].includes(old.stage) &&
          add('assigned', all(p)),
        p.stage === 'returned' &&
          (old?.stage !== 'returned' || old.feedback !== p.feedback) &&
          add(old?.stage === 'returned' ? 'return-updated' : 'returned', [account(p)], {
            detail: p.feedback,
          }),
        p.round > (old?.round || p.round) && add('round-opened', [account(p)]),
        old &&
          (p.frozen !== old.frozen || (p.frozen && p.freezeReason !== old.freezeReason)) &&
          add(p.frozen ? (old.frozen ? 'freeze-updated' : 'frozen') : 'resumed', all(p), {
            detail: p.freezeReason || '',
          }),
        p.revision?.status === 'pending' &&
          (old?.revision?.submittedAt !== p.revision.submittedAt || old?.revision?.status !== 'pending') &&
          add('revision-submitted', [traffic(p)]),
        p.revision?.status === 'returned' &&
          (old?.revision?.status !== 'returned' || old.revision.feedback !== p.revision.feedback) &&
          add('revision-returned', [account(p)], {
            detail: p.revision.feedback,
          }),
        old?.revision?.status === 'pending' &&
          !p.revision &&
          p.approvedUpdate?.approvedAt !== old.approvedUpdate?.approvedAt &&
          add('updated', all(p), {
            detail: p.approvedUpdate?.changes.map((e) => e.label).join(', ') || 'פרטי הבריף',
          }),
        old)
      ) {
        (p.stage === 'completed' &&
          old.stage !== 'completed' &&
          add(old.stage === 'closed' ? 'restored' : 'completed', all(p), {
            targetName: name(account(p)),
          }),
          p.stage === 'closed' && old.stage !== 'closed' && add('closed', all(p)),
          p.completion &&
            old.completion &&
            p.completion.notes !== old.completion.notes &&
            add('completion-notes', [account(p)], {
              detail: p.completion.notes || 'ההערות הוסרו',
            }));
        for (let e of p.updateSeen || [])
          old.updateSeen?.includes(e) ||
            add(
              'update-read',
              [traffic(p)],
              {
                actor: name(e),
              },
              e,
            );
        for (let [role, t] of Object.entries(p.assignees))
          t &&
            old.assignees[role] !== t &&
            old.stage === 'active' &&
            p.stage === 'active' &&
            add(
              'reassigned',
              unique([...all(p), i(old.assignees[role] || '')]),
              {
                role: roleWord(role.split('#')[0]),
                previousName: old.assignees[role] ? name(old.assignees[role]) : '',
                targetName: name(t),
                fresh: old.assignees[role] ? '' : '1',
              },
              role,
              t,
            );
        for (let [role, t] of Object.entries(p.approverAssignments || {}))
          old.stage === 'active' &&
            old.approverAssignments?.[role] !== t &&
            add(
              'approver-changed',
              unique([...all(p), i(old.approverAssignments?.[role] || '')]),
              {
                role: role,
                previousName: name(old.approverAssignments?.[role] || ''),
                targetName: name(t),
              },
              role,
            );
        for (let [e, get] of [
          ['traffic-changed', traffic],
          ['account-changed', account],
        ])
          get(p) !== get(old) &&
            add(e, unique([...all(p), get(old)]), {
              previousName: name(get(old)),
              targetName: name(get(p)),
            });
        if (
          !transitioned &&
          p.memberPlanDates &&
          p.priorityMove &&
          p.priorityMove.id !== old.priorityMove?.id &&
          p.stage === 'active'
        ) {
          let member = p.priorityMove.memberId,
            day = memberPlanDay(p, member),
            position = memberQueue(after, member, day).findIndex((e) => e.id === p.id) + 1;
          add(
            'member-plan',
            [traffic(p), i(member)],
            {
              targetName: name(member),
              detail: day + ', מקום ' + position,
              position: String(position),
            },
            member,
            member,
          );
        } else
          !transitioned && p.priorityDate !== old.priorityDate && ['active', 'placement'].includes(p.stage)
            ? add('schedule', [traffic(p), ...crew(p)], {
                detail: p.priorityDate || 'היום',
              })
            : !transitioned &&
              !p.memberPlanDates &&
              (p.priority !== old.priority || p.priorityMove?.id !== old.priorityMove?.id) &&
              p.stage === 'active' &&
              add(
                'priority',
                p.priorityMove?.id === old.priorityMove?.id ? crew(p) : [i(p.priorityMove.memberId)],
              );
        if (
          p.stage === 'active' &&
          old.stage === 'active' &&
          same(p.assignees, old.assignees) &&
          p.studioReview?.status === old.studioReview?.status &&
          !events.some((e) => ['updated', 'corrections'].includes(e.type))
        )
          for (let e of unique(Object.values(p.assignees))) {
            let changed = p.roles
              .filter((t) => p.assignees[t] === e && !summarySenders.has(e))
              .filter((e) => status(old, e) !== status(p, e));
            changed.length &&
              add(
                changed.every((e) => status(p, e) === 'done')
                  ? 'work-finished'
                  : changed.some((e) => status(p, e) === 'working')
                    ? 'work-started'
                    : 'work-paused',
                [traffic(p), account(p), ...crew(p)],
                {
                  actor: name(e),
                  role: changed.map(roleWord).join(', '),
                },
                e,
                e,
              );
          }
      }
      let review = p.studioReview;
      review &&
        (review.status !== old?.studioReview?.status ||
          review.submittedAt !== old.studioReview?.submittedAt ||
          review.decisionAt !== old.studioReview?.decisionAt) &&
        (review.status === 'pending' &&
          add('review-requested', [i(review.reviewer), traffic(p)], {
            targetName: name(review.reviewer),
          }),
        review.status === 'changes' &&
          add('corrections', [traffic(p), account(p), ...crew(p)], {
            detail: review.feedback,
          }),
        review.status === 'approved' &&
          add('review-approved', [traffic(p), account(p), ...crew(p)], {
            detail: review.feedback,
          }));
      for (let summary of p.memberSummaries || []) {
        if (
          summary.round !== p.round ||
          p.assignees[summary.role] !== summary.memberId ||
          summarySenders.has(summary.memberId)
        )
          continue;
        let prev = old?.memberSummaries?.find(
          (t) => t.role === summary.role && t.round === summary.round && t.memberId === summary.memberId,
        );
        summary.savedAt !== prev?.savedAt &&
          add(
            'summary',
            [traffic(p), ...reviewers(p)],
            {
              actor: name(summary.memberId),
              role: roleWord(summary.role),
              detail:
                'מה בוצע: ' +
                summary.performed +
                '\nמה נשלח: ' +
                summary.sent +
                (summary.links ? '\nחומרים: ' + summary.links : ''),
            },
            summary.role,
          );
      }
      let ready = (e) =>
        e.roles.length > 0 &&
        e.roles.every(
          (t) =>
            status(e, t) === 'done' &&
            e.memberSummaries?.some(
              (n) =>
                n.round === e.round &&
                n.role === t &&
                n.memberId === e.assignees[t] &&
                !n.needsReview &&
                (!n.approval || n.approval.status === 'approved'),
            ),
        );
      old && p.stage === 'active' && ready(p) && !ready(old) && add('ready', [traffic(p)]);
      for (let m of p.messages)
        m.kind === 'brief-assignment' &&
          m.resolved &&
          old?.messages.some((t) => t.id === m.id && !t.resolved) &&
          i(m.memberId || '') === actor &&
          add('receipt', [traffic(p)], {}, m.memberId);
      for (let n of unique([...Object.values(p.assignees), ...helper_33(p)])) {
        let prev = before.members.find((m) => m.id === n),
          current = after.members.find((m) => m.id === n);
        if (
          prev &&
          current &&
          (!same(prev.absences, current.absences) ||
            prev.active !== current.active ||
            prev.reason !== current.reason)
        ) {
          let person = users.find((e) => e.memberId === n),
            manager = after.organization?.teams.find((t) => t.id === person?.teamId)?.managerId;
          add(
            'availability',
            unique([traffic(p), manager]),
            {
              targetName: name(n),
              detail: current.active
                ? current.absences.at(-1)?.type || 'זמין/ה'
                : current.reason || 'לא זמין/ה',
            },
            n,
          );
        }
      }
      if (!events.length) return p;
      let oldIds = new Set(old?.messages.map((m) => m.id)),
        messages = p.messages.map((m) =>
          !oldIds.has(m.id) &&
          !m.summaryRef &&
          m.noticeContext?.type !== 'summary-approval' &&
          (m.system || m.kind || m.noticeContext)
            ? {
                ...m,
                channel: 'internal',
              }
            : m,
        );
      for (let e of events) {
        let row = NOTIFICATION_POLICY.find((t) => t[0] === e.type),
          values = {
            actor: name(actor) + (userRole(actor) === 'studioManager' ? ' · מנהלת הסטודיו' : ''),
            round: String(p.round),
            role: '',
            detail: '',
            previousName: '',
            targetName: '',
            ...e.values,
          },
          d = (text) => text.replace(/\{(\w+)\}/g, (e, key) => values[key] || '').trim(),
          eventId = crypto.randomUUID(),
          workflow = {
            type: e.type,
            scope: e.scope,
            target: e.memberId,
            value:
              e.type === 'updated'
                ? p.approvedUpdate?.approvedAt
                : e.type === 'revision-submitted'
                  ? p.revision?.submittedAt
                  : void 0,
          },
          workAction = name(actor),
          _ = (e, t) => helper_65(workAction, e, t),
          v =
            e.type === 'work-started'
              ? _('התחיל עבודה', 'התחילה עבודה')
              : e.type === 'work-finished'
                ? _('סיים עבודה', 'סיימה עבודה')
                : e.type === 'work-paused'
                  ? _('החזיר את המשימה להמתנה', 'החזירה את המשימה להמתנה')
                  : '',
          chatText = e.type === 'reassigned' && values.fresh === '1',
          x = v
            ? workAction + ' ' + v
            : chatText
              ? workAction +
                ' ' +
                _('שיבץ', 'שיבצה') +
                ' את ' +
                values.targetName +
                ' לתפקיד ' +
                values.role +
                '.'
              : d(row[2]);
        messages.push({
          id: eventId,
          author: actor,
          recipient: 'all',
          system: true,
          kind: 'info-notice',
          channel: 'chat',
          workflow: workflow,
          round: p.round,
          text: x,
          time: time,
          resolved: true,
        });
        for (let recipient of unique(e.recipients.map(i)).filter(
          (t) =>
            t &&
            users.some((e) => e.id === t && e.active) &&
            (t !== actor || e.type === 'placement' || e.type === 'account-changed'),
        )) {
          let text = d(row[4]),
            worker = crew(p).includes(recipient);
          if (
            (e.type === 'member-plan' &&
              recipient === i(e.memberId || '') &&
              (text = values.actor + ' עדכנה את שיבוץ הבריף ברשימת המשימות שלך: ' + values.detail + '.'),
            e.type === 'priority')
          ) {
            let member = users.find((e) => e.id === recipient)?.memberId || recipient,
              order = after.memberOrders?.[member] || [],
              position =
                after.briefs
                  .filter(
                    (t) =>
                      t.stage === 'active' &&
                      !t.splitIds?.length &&
                      Object.values(t.assignees).includes(member) &&
                      priorityBucket(t) === priorityBucket(p),
                  )
                  .sort(
                    (e, t) =>
                      (order.indexOf(e.id) < 0 ? 1 / 0 : order.indexOf(e.id)) -
                        (order.indexOf(t.id) < 0 ? 1 / 0 : order.indexOf(t.id)) || e.priority - t.priority,
                  )
                  .findIndex((e) => e.id === p.id) + 1;
            text =
              'לתשומת לבך, הטראפיק עדכנה את תעדוף הבריף ברשימת המשימות שלך ' +
              (position === 1 ? 'לראש הרשימה.' : 'למקום ' + position + '.');
          }
          (e.type === 'assigned' && !worker && (text = 'הבריף אושר והועבר לטיפול הצוותים.'),
            chatText
              ? (text =
                  recipient === i(e.memberId || '')
                    ? 'קיבלת בריף חדש מ' +
                      values.actor +
                      '. יש לאשר את קבלת הבריף בתוך הבריף לפני תחילת העבודה.'
                    : values.targetName +
                      ' ' +
                      helper_65(values.targetName, 'שובץ', 'שובצה') +
                      ' לתפקיד ' +
                      values.role +
                      '.')
              : e.type === 'reassigned' &&
                (text =
                  recipient === i(e.memberId || '')
                    ? 'המשימה הועברה אליך מ' +
                      values.previousName +
                      '. יש לאשר את קבלת הבריף בתוך הבריף לפני תחילת העבודה.'
                    : !crew(p).includes(recipient) && !all(p).includes(recipient)
                      ? 'המשימה שלך הועברה ל' + values.targetName + '. אין להמשיך בביצוע.'
                      : text),
            e.type === 'completed' &&
              recipient !== account(p) &&
              (text = 'הביצוע הסתיים והחומרים הועברו לניהול הלקוח ' + name(account(p)) + '.'),
            e.type === 'review-requested' &&
              recipient !== i(review?.reviewer || '') &&
              (text = 'החומרים הועברו לבדיקה של ' + values.targetName + '.'),
            messages.push({
              id: eventId + ':' + recipient,
              author: actor,
              recipient: 'all',
              system: true,
              kind: 'info-notice',
              channel: 'assistant',
              workflow: workflow,
              infoRecipients: [recipient],
              round: p.round,
              text: text,
              time: time,
              resolved: true,
            }));
        }
      }
      return {
        ...p,
        messages: messages,
      };
    }),
  };
}

export function workflowNoticeVisible(b, m, viewer, memberId) {
  if (
    m.channel !== 'assistant' ||
    !m.workflow ||
    !m.infoRecipients?.includes(viewer) ||
    m.assistantSeenBy?.includes(viewer)
  )
    return false;
  let { type, scope: scope } = m.workflow,
    crew = Object.values(b.assignees).includes(memberId),
    reviewer = helper_33(b).includes(memberId) || b.studioReview?.reviewer === memberId,
    responsible = b.trafficId === viewer || b.accountId === viewer || crew || reviewer;
  if (
    new Set([
      'submitted',
      'placement',
      'returned',
      'return-updated',
      'revision-submitted',
      'revision-returned',
      'frozen',
      'freeze-updated',
      'resumed',
      'assigned',
      'updated',
      'review-requested',
      'corrections',
      'ready',
      'round-opened',
      'summary',
      'work-started',
      'work-paused',
      'work-finished',
      'priority',
      'schedule',
      'member-plan',
      'traffic-reminder',
    ]).has(type) &&
    (!responsible || b.stage === 'closed' || (m.round !== void 0 && b.round !== m.round))
  )
    return false;
  let topic = helper_12;
  if (
    b.messages.findLast(
      (e) =>
        e.channel === 'assistant' &&
        e.infoRecipients?.includes(viewer) &&
        e.round === m.round &&
        e.workflow?.scope === scope &&
        topic(e.workflow?.type || '') === topic(type),
    )?.id !== m.id
  )
    return false;
  if (type === 'traffic-reminder') return trafficReminderVisible(b, m, memberId);
  if (type === 'submitted') return b.stage === 'pending' && b.round === m.round && b.trafficId === viewer;
  if (type === 'placement') return b.stage === 'placement';
  if (type === 'returned' || type === 'return-updated')
    return b.stage === 'returned' && b.accountId === viewer;
  if (type === 'revision-submitted')
    return (
      b.trafficId === viewer &&
      b.revision?.status === 'pending' &&
      b.revision.submittedAt === m.workflow.value
    );
  if (type === 'revision-returned') return b.accountId === viewer && b.revision?.status === 'returned';
  if (type === 'frozen' || type === 'freeze-updated') return b.frozen;
  if (type === 'resumed')
    return (
      !b.frozen &&
      ['pending', 'returned', 'placement', 'active'].includes(b.stage) &&
      !b.messages.some(
        (e) =>
          e.channel === 'chat' &&
          e.workflow?.type === 'work-started' &&
          Date.parse(e.time) >= Date.parse(m.time),
      )
    );
  if (['work-started', 'work-paused', 'work-finished'].includes(type))
    return b.stage === 'active' && (!scope || Object.values(b.assignees).includes(scope));
  if (type === 'summary')
    return (
      b.stage === 'active' &&
      b.studioReview?.status !== 'approved' &&
      b.memberSummaries?.some(
        (t) =>
          t.round === b.round && t.role === scope && !t.needsReview && t.memberId === b.assignees[t.role],
      ) === true
    );
  if (['priority', 'schedule', 'member-plan'].includes(type))
    return (
      b.stage === 'active' && (!m.workflow.target || Object.values(b.assignees).includes(m.workflow.target))
    );
  if (type === 'assigned' || type === 'reassigned') {
    if (!crew) return type === 'assigned' ? responsible : m.workflow.target !== memberId;
    if (
      b.roles
        .filter((t) => b.assignees[t] === memberId)
        .some((t) => (b.roleWork?.[t] || b.work) !== 'waiting')
    )
      return false;
    let receipt = b.messages.findLast(
      (t) => t.kind === 'brief-assignment' && t.memberId === memberId && t.round === b.round,
    );
    return !!receipt && !receipt.resolved && b.stage === 'active';
  }
  return type === 'updated' && Object.values(b.assignees).includes(memberId)
    ? b.stage === 'active' &&
        b.approvedUpdate?.approvedAt === m.workflow.value &&
        !b.updateSeen?.includes(memberId)
    : type === 'review-requested'
      ? b.stage === 'active' &&
        b.studioReview?.status === 'pending' &&
        (b.studioReview.reviewer === memberId || b.trafficId === viewer)
      : type === 'corrections'
        ? b.stage === 'active' && b.studioReview?.status === 'changes'
        : type === 'ready'
          ? b.stage === 'active' && b.work === 'done'
          : type === 'completed'
            ? responsible && (b.accountId !== viewer || (b.stage === 'completed' && b.round === m.round))
            : type === 'round-opened'
              ? b.stage === 'draft' && b.round === m.round
              : true;
}
