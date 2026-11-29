// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import {PopupMore, anchorEvent} from '@/components/popup-more';

export function ChevronDownV2(e = {}) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...e}
    >
      <path d="M13.5 1.8H8.1a.9.9 0 0 0-.9.9v1.8c0 .5.4.9.9.9h5.4c.5 0 .9-.4.9-.9V2.7a.9.9 0 0 0-.9-.9Z" />
      <path d="M14.4 3.6h1.8a1.8 1.8 0 0 1 1.8 1.8V18a1.8 1.8 0 0 1-1.8 1.8H5.4A1.8 1.8 0 0 1 3.6 18V5.4a1.8 1.8 0 0 1 1.8-1.8h1.8" />
      <path d="m8.1 12.6 1.8 1.8 3.6-3.6" />
    </svg>
  );
}

export const S = {
  width: 16,
  height: 16,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function WizardToolsV2({
  onClose: onClose,
  onStart: onStart,
  onForm: onForm,
  formOn = false,
  onReset,
  resetOff = false,
  formLabel,
  onSummary,
  onRestore,
  share,
}) {
  // Figma 26.11: only X and ⋯ in the header; the tools are text items in the ⋯ menu.
  const items = [
    // Figma 9879:139877: the form item comes first
    onForm && {label: formLabel || (formOn ? 'חזרה לאשף' : 'מילוי כטופס'), onClick: () => onForm()},
    onSummary && {label: 'סיכומי סבבים', onClick: () => onSummary()},
    onStart && {label: 'חזרה להתחלה', onClick: () => onStart()},
    share && {label: share.label, on: share.open, onClick: (el) => share.onClick(anchorEvent(el))},
    onRestore && {label: 'החזרה לעבודה', onClick: () => onRestore()},
    onReset && {label: 'איפוס הטופס', disabled: resetOff, onClick: () => onReset()},
  ];
  return (
    <div className="nbw-tools" dir="ltr">
      {onClose && (
        <button type="button" className="nbw-tool" aria-label="סגירה" title="סגירה" onClick={onClose}>
          <svg {...S} viewBox="0 0 16 16">
            <path d="M2.5 2.5L13.5 13.5" />
            <path d="M13.5 2.5L2.5 13.5" />
          </svg>
        </button>
      )}
      <PopupMore items={items} />
    </div>
  );
}

export const CalendarV2 = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M8.4 3v3.6M15.6 3v3.6" />
    <rect x="3.9" y="4.8" width="16.2" height="16.2" rx="1.8" />
    <path d="M3.9 10.2h16.2" />
    <g fill="currentColor" stroke="none">
      <circle cx="8.4" cy="13.8" r=".9" />
      <circle cx="12" cy="13.8" r=".9" />
      <circle cx="15.6" cy="13.8" r=".9" />
      <circle cx="8.4" cy="17.4" r=".9" />
      <circle cx="12" cy="17.4" r=".9" />
      <circle cx="15.6" cy="17.4" r=".9" />
    </g>
  </svg>
);
