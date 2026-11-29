// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export const OFFICE_EVENT_KEYS = ['briefly-office-events', 'briefly-sys-snooze'];

export const INBOX_KEY_PREFIXES = [
  'briefly-inbox-read:',
  'briefly-inbox-seen:',
  'briefly-chat-seen:',
  'briefly-summary-draft:',
];

export const SESSION_KEYS = ['briefly-live-pulse'];

export const resetListeners = new Set();

export const resetChannel = typeof BroadcastChannel < 'u' ? new BroadcastChannel('briefly-demo-reset') : null;

resetChannel &&
  (resetChannel.onmessage = (e) => {
    e.data === 'reset' && (clearSessionKeys(), resetListeners.forEach((e) => e()));
  });

export function clearSessionKeys() {
  try {
    SESSION_KEYS.forEach((e) => sessionStorage.removeItem(e));
  } catch {}
}

export function clearDemoStorage() {
  try {
    let e = [];
    for (let t = 0; t < localStorage.length; t++) {
      let n = localStorage.key(t);
      n && e.push(n);
    }
    e.filter((e) => OFFICE_EVENT_KEYS.includes(e) || INBOX_KEY_PREFIXES.some((t) => e.startsWith(t))).forEach(
      (e) => localStorage.removeItem(e),
    );
  } catch {}
  clearSessionKeys();
}

export function onDemoReset(e) {
  return (
    resetListeners.add(e),
    () => {
      resetListeners.delete(e);
    }
  );
}

export function resetDemo() {
  (clearDemoStorage(), resetListeners.forEach((e) => e()));
  try {
    resetChannel?.postMessage('reset');
  } catch {}
}
