"use client";
// Wizard tools from Figma (Icon/X wizard 4455:955, Icon/Back to start 4002:5043, Icon/wizard-form 3962:4586):
// 16px, #9a9a9a, 12 apart, at the card's top-left corner (40, 32).
const S = {width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true};

export function WizardToolsV2({onClose, onStart, onForm, formOn = false}: {onClose?: () => void; onStart?: () => void; onForm?: () => void; formOn?: boolean}) {
  return <div className="nbw-tools" dir="ltr">
    {onClose && <button type="button" className="nbw-tool" aria-label="סגירה" title="סגירה" onClick={onClose}>
      <svg {...S} viewBox="0 0 16 16"><path d="M2.5 2.5L13.5 13.5"/><path d="M13.5 2.5L2.5 13.5"/></svg></button>}
    {onStart && <button type="button" className="nbw-tool" aria-label="חזרה להתחלה" title="חזרה להתחלה" onClick={onStart}>
      <svg {...S} viewBox="0 0 20 20"><path d="M7 6.55V13.45c0 .61.68.99 1.2.66l5.33-3.45c.47-.3.47-1 0-1.3L8.2 5.9C7.68 5.56 7 5.94 7 6.55Z"/><circle cx="10" cy="10" r="9"/></svg></button>}
    {onForm && <button type="button" className={'nbw-tool' + (formOn ? ' nbw-tool-on' : '')} aria-pressed={formOn} aria-label={formOn ? 'חזרה לאשף' : 'מילוי כטופס'} title={formOn ? 'חזרה לאשף' : 'מילוי כטופס'} onClick={onForm}>
      <svg {...S} viewBox="0 0 21 21"><path d="M15.39 1.41H5.4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h10c1.12 0 2.02-.9 2.02-2v-14c0-1.1-.9-2-2.02-2Z"/><path d="M6.39 6.42h8M6.39 10.41h8M6.39 14.4h5.01"/></svg></button>}
  </div>;
}

export const ChevronDownV2 = ({className = 'nbw-chev'}: {className?: string}) =>
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6.38 9.33l5.4 5.4 5.4-5.4"/></svg>;

export const CalendarV2 = () =>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M8.4 3v3.6M15.6 3v3.6"/><rect x="3.9" y="4.8" width="16.2" height="16.2" rx="1.8"/><path d="M3.9 10.2h16.2"/>
    <g fill="currentColor" stroke="none"><circle cx="8.4" cy="13.8" r=".9"/><circle cx="12" cy="13.8" r=".9"/><circle cx="15.6" cy="13.8" r=".9"/><circle cx="8.4" cy="17.4" r=".9"/><circle cx="12" cy="17.4" r=".9"/><circle cx="15.6" cy="17.4" r=".9"/></g></svg>;
