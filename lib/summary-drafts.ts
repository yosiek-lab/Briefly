// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { onDemoReset } from '@/lib/demo-reset';

export const summaryDraftCache = new Map();

onDemoReset(() => summaryDraftCache.clear());

export function loadSummaryDraft(e) {
  if (summaryDraftCache.has(e)) return summaryDraftCache.get(e);
  try {
    let t = JSON.parse(localStorage.getItem('briefly-summary-draft:' + e) || 'null');
    return (t && summaryDraftCache.set(e, t), t);
  } catch {
    return null;
  }
}

export function saveSummaryDraft(e, t) {
  if (
    !t.note &&
    !t.performed &&
    !t.figma &&
    !t.links &&
    !t.folder &&
    !t.info.length &&
    !t.files.length &&
    !t.items.length
  ) {
    clearSummaryDraft(e);
    return;
  }
  summaryDraftCache.set(e, t);
  try {
    localStorage.setItem('briefly-summary-draft:' + e, JSON.stringify(t));
  } catch {}
}

export function clearSummaryDraft(e) {
  summaryDraftCache.delete(e);
  try {
    localStorage.removeItem('briefly-summary-draft:' + e);
  } catch {}
}
