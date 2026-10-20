// Static icons copied from the Figma Design System (Icons frame 3861:804), drawn with currentColor so the
// colour comes from tokens. Geometry (paths, stroke widths) is the Figma export, unchanged.
import type {SVGProps} from 'react';

type P = SVGProps<SVGSVGElement>;
const base = {fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'bv2-svg'} as const;

/** Icon/Chevron card (3861:808): chevUp rotated 180deg, 20x20. */
export function ChevronCardIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="0 0 20 20" strokeWidth="1.66667" {...p}><path d="M5.4165 8.4999L9.99984 13.0832L14.5832 8.4999"/></svg>;
}
/** Icon/X and Icon/X update (3861:814, 3861:818), 19x19. */
export function CloseIcon(p: P) {
  return <svg {...base} width="19" height="19" viewBox="0 0 19 19" strokeWidth="1.58333" {...p}><path d="M5.54167 5.54167L9.5 9.5M9.5 9.5L13.4583 13.4583M9.5 9.5L13.4583 5.54167M9.5 9.5L5.54167 13.4583"/></svg>;
}
/** Icon/Chat (3861:822), 18.04x17.55 frame. */
export function ChatIcon(p: P) {
  return <svg {...base} width="18.04" height="17.55" viewBox="0 0 19.5348 19.0493" strokeWidth="1.5" {...p}><path d="M5.52398 0.75H14.0109C15.277 0.75 16.4913 1.25426 17.3865 2.15184C18.2818 3.04942 18.7848 4.26681 18.7848 5.53618V10.3224C18.7848 11.5917 18.2818 12.8091 17.3865 13.7067C16.4913 14.6043 15.277 15.1085 14.0109 15.1085H9.237L4.99355 18.2993V15.0022C3.83954 14.873 2.77207 14.3265 1.99098 13.4651C1.20988 12.6037 0.768727 11.4864 0.750096 10.3224V5.53618C0.750096 4.26681 1.25306 3.04942 2.14833 2.15184C3.04361 1.25426 4.25787 0.75 5.52398 0.75Z"/><path d="M6.05404 6.59991H11.3584M6.05404 10.3225H9.23663"/></svg>;
}
/** Icon/Chevron down (3861:805), 19.6 icon centred in the 20 row slot. */
export function ChevronDownIcon(p: P) {
  return <svg {...base} width="20" height="20" viewBox="-0.2 -0.2 20 20" strokeWidth="1.63334" {...p}><path d="M5.30837 7.75834L9.80001 12.25L14.2917 7.75834"/></svg>;
}
/** Icon/Dot (3861:915), 5.39. */
export function DotIcon(p: P) {
  return <svg className="bv2-svg bv2-row-dot" aria-hidden viewBox="0 0 5.39 5.39" {...p}><circle cx="2.695" cy="2.695" r="2.695" fill="currentColor"/></svg>;
}
/** Icon/Brief doc (3926:2104), 14.5. */
export function BriefDocIcon(p: P) {
  return <svg {...base} width="14.5" height="14.5" viewBox="0 0 14.5 14.5" strokeWidth="1.5" {...p}><path d="M3 1H9L12.5 4.5V13.5H3V1Z"/><path d="M9 1V4.5H12.5"/><path d="M5.5 8H10M5.5 10.75H10"/></svg>;
}
/** Icon/Swap (3926:2108), 14.5. */
export function SwapIcon(p: P) {
  return <svg {...base} width="14.5" height="14.5" viewBox="0 0 14.5 14.5" strokeWidth="1.5" {...p}><path d="M2 4.5H12.5M9.5 7.5L12.5 4.5L9.5 1.5"/><path d="M12.5 10H2M5 13L2 10L5 7"/></svg>;
}
