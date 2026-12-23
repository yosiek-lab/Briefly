// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((e) => e[0])
    .slice(0, 2)
    .join('');

export function Avatar({ name: name, image: image, size = 'sm', ring = 'default', className: className, tip = false }) {
  let img = null;
  if (typeof image == 'string') img = <img src={image} alt="" draggable={false} />;
  else if (image) {
    let cols = image.cols ?? 4,
      style = {
        '--bv2-sprite-cols': cols,
        '--bv2-sprite-rows': image.rows ?? 4,
        '--bv2-sprite-x': image.index % cols,
        '--bv2-sprite-y': Math.floor(image.index / cols),
      };
    img = <img src={image.src} alt="" draggable={false} data-sprite="" style={style} />;
  }
  return (
    <span
      className={'bv2-avatar' + (className ? ' ' + className : '')}
      data-size={size}
      data-ring={ring}
      role="img"
      aria-label={name}
      title={tip ? void 0 : name}
      data-icontip={tip ? name : void 0}
      data-person={name === 'טרם שובץ' ? void 0 : name}
    >
      {img ??
        (name === 'טרם שובץ' ? null : (
          <span className="bv2-avatar-initials" aria-hidden>
            {initials(name)}
          </span>
        ))}
    </span>
  );
}
