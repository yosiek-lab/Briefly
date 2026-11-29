// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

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
      {onReset && (
        <button
          type="button"
          className="nbw-tool"
          aria-label="איפוס"
          title="איפוס"
          disabled={resetOff}
          onClick={onReset}
        >
          <svg {...S} viewBox="0 0 21 21">
            <path d="M19.26 10.09v.44c0 4.91-3.97 8.88-8.85 8.88-4.92 0-8.88-3.97-8.88-8.88 0-4.89 3.97-8.85 8.88-8.85 3.26 0 6.1 1.75 7.66 4.38" />
            <path d="M18.19 1.41v4.64c0 .03-.05.07-.07.07h-4.65" />
          </svg>
        </button>
      )}
      {onRestore && (
        <button
          type="button"
          className="nbw-tool"
          aria-label="החזרה לעבודה"
          title="החזרה לעבודה"
          onClick={onRestore}
        >
          <svg {...S} viewBox="0 0 21 21">
            <path d="M1.74 10.09v.44c0 4.91 3.97 8.88 8.85 8.88 4.92 0 8.88-3.97 8.88-8.88 0-4.89-3.97-8.85-8.88-8.85-3.26 0-6.1 1.75-7.66 4.38" />
            <path d="M2.81 1.41v4.64c0 .03.05.07.07.07h4.65" />
          </svg>
        </button>
      )}
      {onStart && (
        <button
          type="button"
          className="nbw-tool"
          aria-label="חזרה להתחלה"
          title="חזרה להתחלה"
          onClick={onStart}
        >
          <svg {...S} viewBox="0 0 20 20">
            <path d="M7 6.55V13.45c0 .61.68.99 1.2.66l5.33-3.45c.47-.3.47-1 0-1.3L8.2 5.9C7.68 5.56 7 5.94 7 6.55Z" />
            <circle cx="10" cy="10" r="9" />
          </svg>
        </button>
      )}
      {onSummary && (
        <button
          type="button"
          className="nbw-tool"
          aria-label="סיכומי הסבב"
          title="סיכומי הסבב"
          onClick={onSummary}
        >
          <svg
            {...S}
            viewBox="2.85 1.05 15.9 19.5"
            preserveAspectRatio="xMidYMid meet"
            style={{
              overflow: 'visible',
            }}
          >
            <path
              vectorEffect="non-scaling-stroke"
              d="M13.5 1.8H8.1a.9.9 0 0 0-.9.9v1.8c0 .5.4.9.9.9h5.4c.5 0 .9-.4.9-.9V2.7a.9.9 0 0 0-.9-.9Z"
            />
            <path
              vectorEffect="non-scaling-stroke"
              d="M14.4 3.6h1.8a1.8 1.8 0 0 1 1.8 1.8V18a1.8 1.8 0 0 1-1.8 1.8H5.4A1.8 1.8 0 0 1 3.6 18V5.4a1.8 1.8 0 0 1 1.8-1.8h1.8"
            />
            <path vectorEffect="non-scaling-stroke" d="m8.1 12.6 1.8 1.8 3.6-3.6" />
          </svg>
        </button>
      )}
      {onForm && (
        <button
          type="button"
          className={'nbw-tool' + (formOn ? ' nbw-tool-on' : '')}
          aria-pressed={formOn}
          aria-label={formLabel || (formOn ? 'חזרה לאשף' : 'מילוי כטופס')}
          title={formLabel || (formOn ? 'חזרה לאשף' : 'מילוי כטופס')}
          onClick={onForm}
        >
          <svg {...S} viewBox="0 0 21 21">
            <path d="M15.39 1.41H5.4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h10c1.12 0 2.02-.9 2.02-2v-14c0-1.1-.9-2-2.02-2Z" />
            <path d="M6.39 6.42h8M6.39 10.41h8M6.39 14.4h5.01" />
          </svg>
        </button>
      )}
      {share && (
        <button
          type="button"
          className={'nbw-tool' + (share.open ? ' nbw-tool-on' : '')}
          aria-haspopup="menu"
          aria-expanded={share.open}
          aria-label={share.label}
          title={share.label}
          onClick={share.onClick}
        >
          {share.shared ? (
            <svg {...S} viewBox="0 0 18 18">
              <circle cx="6.5" cy="5.5" r="2.8" />
              <path d="M1.6 15.2c.6-2.8 2.5-4.4 4.9-4.4s4.3 1.6 4.9 4.4" />
              <path d="M11.6 2.9a2.8 2.8 0 0 1 0 5.2M13.4 10.9c1.5.6 2.6 2 3 4.3" />
            </svg>
          ) : (
            <svg {...S} viewBox="0 0 26 26">
              <path d="M10.59 12.18a4.24 4.24 0 1 0 0-8.47 4.24 4.24 0 0 0 0 8.47Z" />
              <path d="M3.7 21.7c.85-3.81 3.5-6.03 6.89-6.03 1.37 0 2.64.32 3.7 1.06M19.2 14.8v6.4M16 18h6.4" />
            </svg>
          )}
        </button>
      )}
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
