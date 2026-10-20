import type {HTMLAttributes} from 'react';

/** Root of every v2 surface: turns on the --v2-* tokens, 'Polin V2' and RTL for its subtree only. */
export function V2Scope({className, ...rest}: HTMLAttributes<HTMLDivElement>) {
  return <div dir="rtl" lang="he" {...rest} className={'bv2' + (className ? ' ' + className : '')}/>;
}
