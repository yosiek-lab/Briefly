import {CountPlusIcon} from './icons';
// Count circle (folder pills) and Badge (bell / info). Both use 'Polin V2 Num', whose metrics centre digits
// on their own height, and render the number isolated LTR so "99+" never flips to "+99" in RTL.

export type CountCircleState = 'active' | 'pending' | 'default' | 'plus';

export interface CountCircleProps {
  /** Ignored for state "plus". */
  count?: number;
  /** active: white + red digits, pending: red + white digits, default: white + gray digits,
   *  plus: white + red plus (the "בריף חדש" top button). */
  state?: CountCircleState;
  /** Above this the circle shows "max+". */
  max?: number;
  label?: string;
}

export const formatCount = (count: number, max = 99) => (count > max ? `${max}+` : String(count));

export function CountCircle({count = 0, state = 'default', max = 99, label}: CountCircleProps) {
  return (
    <span className="bv2-count" data-state={state} aria-label={label}>
      {state === 'plus' ? <CountPlusIcon/> : <bdi dir="ltr">{formatCount(count, max)}</bdi>}
    </span>
  );
}

export interface BadgeProps {
  count: number;
  max?: number;
  label?: string;
}

export function Badge({count, max = 99, label}: BadgeProps) {
  return (
    <span className="bv2-badge" aria-label={label}>
      <bdi dir="ltr">{formatCount(count, max)}</bdi>
    </span>
  );
}
