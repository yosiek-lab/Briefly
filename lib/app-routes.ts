// URLs for switching between the demo's screens. On a normal server the app uses paths and a query string
// (/admin, /?user=…). The hosted copy is one page that only keeps a plain #anchor, so it uses #admin and
// #user.<id> instead and reloads when the anchor changes (see client.tsx).
export const HASH_ROUTES=(import.meta as unknown as {env?:Record<string,string>}).env?.VITE_HASH_ROUTES==='1';
export function routeParams(){const p=new URLSearchParams(window.location.search),h=window.location.hash.slice(1);if(h.startsWith('user.'))p.set('user',decodeURIComponent(h.slice(5)));return p;}
export function isAdminRoute(){return window.location.pathname.replace(/\/$/,'').endsWith('/admin')||window.location.hash==='#admin';}
export const adminHref=()=>HASH_ROUTES?'#admin':'/admin';
export const userHref=(id:string)=>HASH_ROUTES?'#user.'+encodeURIComponent(id):'/?user='+encodeURIComponent(id)+'&preview=1';
export const homeHref=()=>HASH_ROUTES?'#home':'/';
