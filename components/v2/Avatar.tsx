import type {CSSProperties} from 'react';

export type AvatarSize = 'row' | 'sm' | 'md' | 'lg';
/** A single photo (object-fit: cover) or one cell of a sprite sheet (the demo portraits are 4x4). */
export type AvatarImage = string | {src: string; index: number; cols?: number; rows?: number};

export interface AvatarProps {
  name: string;
  image?: AvatarImage | null;
  /** row 19.5 (brief-row owner, = the clock ink), sm 22 (cards, menus), md 24 (on the red dashboard button), lg 60 (side menu). */
  size?: AvatarSize;
  /** 1px ring outside the circle: default #666, white on red surfaces, or none. */
  ring?: 'default' | 'white' | 'none';
  className?: string;
}

const initials = (name: string) => name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('');

export function Avatar({name, image, size = 'sm', ring = 'default', className}: AvatarProps) {
  let img = null;
  if (typeof image === 'string') img = <img src={image} alt="" draggable={false}/>;
  else if (image) {
    const cols = image.cols ?? 4, rows = image.rows ?? 4;
    const style = {'--bv2-sprite-cols': cols, '--bv2-sprite-rows': rows, '--bv2-sprite-x': image.index % cols, '--bv2-sprite-y': Math.floor(image.index / cols)} as CSSProperties;
    img = <img src={image.src} alt="" draggable={false} data-sprite="" style={style}/>;
  }
  return (
    <span className={'bv2-avatar' + (className ? ' ' + className : '')} data-size={size} data-ring={ring} role="img" aria-label={name} title={name}>
      {img ?? (name === 'טרם שובץ' ? null : <span className="bv2-avatar-initials" aria-hidden>{initials(name)}</span>)/* unassigned: an empty circle (Yosi, 25.10) */}
    </span>
  );
}
