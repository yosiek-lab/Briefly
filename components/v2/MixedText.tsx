import type {ReactNode} from 'react';

// Rule (Yosi, 22.10): in text that mixes Hebrew and digits, the digits are 2px smaller than the Hebrew (1px when the Hebrew is 13px or less),
// at a whole pixel size (not a percentage, so Windows renders them sharp). Polin's digits are taller than
// its Hebrew letters; this evens them out. Digit-only strings (times, counts, row numbers) keep their own style.
const HEBREW = /[֐-׿]/;
const DIGITS = /(\d+(?:[.,:/]\d+)*)/;

export function mixed(text: ReactNode): ReactNode {
  if (typeof text !== 'string' || !HEBREW.test(text) || !/\d/.test(text)) return text;
  return text.split(DIGITS).map((part, i) => i % 2 ? <span key={i} className="bv2-num">{part}</span> : part);
}
