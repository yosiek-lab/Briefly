// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.

export function routeParams() {
  let e = new URLSearchParams(window.location.search),
    t = window.location.hash.slice(1);
  return (
    t.startsWith('user.') && e.set('user', decodeURIComponent(t.slice(5))),
    t.startsWith('form.') && e.set('formPreview', decodeURIComponent(t.slice(5))),
    e
  );
}

export const helper = (e) =>
  window.location.pathname.replace(/admin\/(index\.html)?$/, 'page.html') + '#form.' + encodeURIComponent(e);

export function isAdminRoute() {
  return window.location.pathname.replace(/\/$/, '').endsWith('/admin') || window.location.hash === '#admin';
}

export const adminHref = () => '#admin';

export const userHref = (e) => '#user.' + encodeURIComponent(e);

export const homeHref = () => '#home';

export const ROOT_PATH = RegExp(
  '"/(assign-icons|backgrounds|brief-status-icons|client-logos|design-icons|figma-icons|figma-refresh|file-icons|fonts|pastel-icons|rail-icons|staff|summary-icons|task-icons)/',
  'g',
);

export function readStored(e) {
  let t = localStorage.getItem(e);
  return t && t.replace(ROOT_PATH, '"./$1/');
}
