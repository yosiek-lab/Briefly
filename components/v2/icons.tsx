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
