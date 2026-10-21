// Static icons from the Figma Design System (Icons frame 3861:804). Figma now uses the original app icons
// (scratchpad export icons-original/), drawn here with currentColor so the colour comes from tokens.
// Every icon sits in a 20px slot (size/icon/sm) with a 1.5px stroke on screen.
import type {SVGProps} from 'react';

type P = SVGProps<SVGSVGElement>;
const base = {fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'bv2-svg'} as const;

/** Icon/Chevron card (3861:808): 6.5 ink in the 20 slot, card corner. */
export function ChevronCardIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0 0 20 20" strokeWidth="1.5" {...p}><path d="M6.75 8.375L10 11.625L13.25 8.375"/></svg>;
}
/** Icon/X and Icon/X update (3861:814, 3861:818): 6.5 ink in the 20 slot. */
export function CloseIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0 0 20 20" strokeWidth="1.5" {...p}><path d="M13.25 6.75L6.75 13.25M6.75 6.75L13.25 13.25"/></svg>;
}
/** Icon/Chevron down (3861:805): original row-chevron.svg. */
export function ChevronDownIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0 0 20 20" strokeWidth="1.66667" {...p}><path d="M5.41669 7.91667L10 12.5L14.5834 7.91667"/></svg>;
}
/** Icon/Dot (3861:915), 5.39. */
export function DotIcon(p: P) {
  return <svg className="bv2-svg bv2-row-dot" aria-hidden viewBox="0 0 5.39 5.39" {...p}><circle cx="2.695" cy="2.695" r="2.695" fill="currentColor"/></svg>;
}
/** Icon/Brief doc (3926:2104): original drawer-brief-doc.svg (pastel brief-details), as placed in the 20 slot. */
export function BriefDocIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="2.875 2.875 21.25 21.25" strokeWidth="1.75" {...p}><path d="M15 5H10.5A4.5 4.5 0 0 0 6 9.5v8A4.5 4.5 0 0 0 10.5 22h6a4.5 4.5 0 0 0 4.5-4.5v-6"/><circle cx="19.5" cy="7" r="1.7"/><path d="M10.3 12.5h5.4M10.3 16.5h3.4"/></svg>;
}
/** Icon/Swap (3926:2108): original drawer-swap.svg (pastel swap), as placed in the 20 slot. */
export function SwapIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0.155 0.155 24.69 24.69" strokeWidth="1.82292" {...p}><path d="M4.16669 8.85421H17.7084L14.0625 5.20837M20.8334 16.1459H7.29169L10.9375 19.7917"/></svg>;
}
/** Count circle State=Plus: red plus, 9px arms, 1.5 stroke. */
export function CountPlusIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0 0 20 20" strokeWidth="1.5" {...p}><path d="M10 5.5V14.5M5.5 10H14.5"/></svg>;
}
/** Icon/Swap · row (4131:13292): transfer between traffic people. Glyph 20.25 box at -0.125 (inset -0.62%), stroke 1.5,
 *  ink 19.05 × 16.86 centred in the 20 slot. */
export function SwapRowIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0.125 0.125 20 20" strokeWidth="1.5" {...p}><path d="M1.35003 6.286H15.6094L11.7703 2.44695M18.9 13.9641H4.64065L8.47968 17.8032"/></svg>;
}
/** Icon/Summary missing (4058:7540): the summary clipboard with "!" instead of the check (no app original).
 *  Glyph 21.6 box at -0.8 (inset -4%), stroke 1.5, ink 15.9 wide. */
export function SummaryMissingIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0.8 0.8 20 20" strokeWidth="1.5" {...p}>
    <path d="M8.09993 1.80002H13.4999C13.9969 1.80002 14.3999 2.20296 14.3999 2.70002V4.50001C14.3999 4.99706 13.9969 5.4 13.4999 5.4H8.09993C7.60288 5.4 7.19993 4.99706 7.19993 4.50001V2.70002C7.19993 2.20296 7.60288 1.80002 8.09993 1.80002Z"/>
    <path d="M14.3999 3.60012H16.1999C16.6773 3.60012 17.1351 3.78976 17.4727 4.12733C17.8103 4.46489 17.9999 4.92273 17.9999 5.40011V18C17.9999 18.4774 17.8103 18.9353 17.4727 19.2728C17.1351 19.6104 16.6773 19.8 16.1999 19.8H5.39998C4.92259 19.8 4.46476 19.6104 4.12719 19.2728C3.78963 18.9353 3.59999 18.4774 3.59999 18V5.40011C3.59999 4.92273 3.78963 4.46489 4.12719 4.12733C4.46476 3.78976 4.92259 3.60012 5.39998 3.60012H7.19997"/>
    <path d="M10.7999 9.45004V12.375M10.7999 15.075V15.0863"/>
  </svg>;
}
/** Icon/row-task (3962:4499): original row-task.svg (clipboard + check) as placed in the 20 slot
 *  (glyph 24 box at -2, inset -10%), stroke 1.5, ink 15.5 wide. */
export function TaskRowIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="-2.25 -0.25 20 20" strokeWidth="1.5" {...p}>
    <path d="M4.74992 2.24992H3.24991C2.58697 2.24992 1.95107 2.51331 1.48223 2.98215C1.01339 3.45099 0.75 4.08689 0.75 4.74993V16.25C0.75 16.913 1.01339 17.5489 1.48223 18.0178C1.95107 18.4866 2.58697 18.75 3.24991 18.75H12.25C12.9131 18.75 13.549 18.4866 14.0178 18.0178C14.4866 17.5489 14.75 16.913 14.75 16.25V4.74993C14.75 4.08689 14.4866 3.45099 14.0178 2.98215C13.549 2.51331 12.9131 2.24992 12.25 2.24992H10.75"/>
    <path d="M9.54996 0.75H5.94994C5.2872 0.75 4.74994 1.28727 4.74994 1.95001V3.05002C4.74994 3.71275 5.2872 4.25002 5.94994 4.25002H9.54996C10.2127 4.25002 10.75 3.71275 10.75 3.05002V1.95001C10.75 1.28727 10.2127 0.75 9.54996 0.75Z"/>
    <path d="M4.74994 10.95L6.74995 12.9501L10.75 8.75001"/>
  </svg>;
}
