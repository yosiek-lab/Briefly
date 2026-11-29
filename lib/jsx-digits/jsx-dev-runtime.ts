// Dev-mode entry for the digits JSX runtime (the Vite dev server compiles JSX to jsxDEV).
import {jsx, jsxs, Fragment} from './jsx-runtime';
export {Fragment};
export function jsxDEV(type: any, props: any, key: any, isStaticChildren?: boolean) {
  return isStaticChildren ? jsxs(type, props, key) : jsx(type, props, key);
}
