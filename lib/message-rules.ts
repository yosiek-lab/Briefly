// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export function isRoundSummaryMessage(m) {
  return m.system === false && !m.kind
    ? false
    : m.kind === 'round-summary' || /(?:^|\n)סיכום סבב \d+\s*\n/.test(m.text);
}

export function isSystemMessage(m) {
  return ['brief-return', 'revision-return', 'brief-assignment', 'brief-receipt'].includes(m.kind || '') ||
    (m.system === false && !m.kind)
    ? false
    : !!m.system ||
        !!m.kind ||
        isRoundSummaryMessage(m) ||
        (m.id.startsWith('round-chat-') && /^סבב \d+ הסתיים\./.test(m.text)) ||
        /^(?:noa-review-|studio-review-|noa-completed-|completion-)/.test(m.id) ||
        /^(?:הבריף נסגר סופית|עודכנו הערות הטראפיק בסיכום|ההקפאה הוסרה באישור|בריף מוקפא -|נשלח עדכון לבריף הפעיל|נשלחו תיקונים לבריף המוקפא|הבריף עודכן באישור|הבריף הוחזר להשלמות:|העדכון הוחזר להשלמות:)/.test(
          m.text,
        );
}

export function normalizeSystemMessage(m) {
  if (!isSystemMessage(m)) return m;
  let text = m.text.replace(
    /\s*(?:אנא עדכני|נא לעדכן) אם (?:אפשר לסגור או שנדרש סבב נוסף|נדרש סבב נוסף או שאפשר לסגור)\.?/g,
    '',
  );
  return (
    (text = text.replace(
      /^.+?, הביצוע הסתיים והבריף ממתין להמשך טיפולך\. סיכום סבב (\d+) זמין בבריף\./,
      'סבב $1 הסתיים. החומרים וסיכום הסבב הועברו לניהול הלקוח.',
    )),
    (text = text
      .replace('נדרש אישורך לפני העברתו לצוותים.', 'העדכון ממתין לאישור הטראפיק לפני העברתו לצוותים.')
      .replace(
        'יש לבדוק את השינויים ולאשר חזרה לעבודה או להחזיר לתיקונים נוספים.',
        'העדכון ממתין להחלטת הטראפיק.',
      )),
    {
      ...m,
      text: text,
      system: true,
      recipient: 'all',
      recipients: void 0,
      resolved: true,
    }
  );
}

export function messageTargets(m) {
  return isSystemMessage(m) || m.recipient === 'all'
    ? []
    : m.recipient === 'everyone'
      ? m.recipients || []
      : [m.recipient];
}

export function messageResolvedFor(m, t) {
  return m.recipient === 'everyone' ? !!m.resolutions?.[t] : m.resolved;
}

export function resolveMessageFor(m, t, time = new Date().toISOString()) {
  if (m.kind === 'brief-assignment' || !messageTargets(m).includes(t)) return m;
  if (m.recipient !== 'everyone')
    return m.resolved
      ? m
      : {
          ...m,
          resolved: true,
          resolvedBy: t,
          resolvedAt: time,
        };
  if (m.resolutions?.[t]) return m;
  let resolutions = {
    ...m.resolutions,
    [t]: time,
  };
  return {
    ...m,
    resolutions: resolutions,
    resolved: (m.recipients || []).every((target) => !!resolutions[target]),
  };
}
