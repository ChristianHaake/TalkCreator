// Reading routes share the app shell without mounting an editor or acquiring its lock.
const menu = document.querySelector('details[data-creator-menu]');
function dismiss(focus = false) {
  if (!menu?.open) return;
  menu.open = false;
  if (focus) menu.querySelector('summary')?.focus();
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.open) { event.preventDefault(); dismiss(true); }
});
document.addEventListener('pointerdown', event => { if (!menu?.contains(event.target)) dismiss(); });
document.addEventListener('focusin', event => { if (!menu?.contains(event.target)) dismiss(); });
menu?.addEventListener('click', event => { if (event.target.closest('a')) dismiss(); });
const language = document.querySelector('[data-creator-language] select');
if (language?.dataset.localizedRoute === 'true') language.disabled = false;
try { localStorage.setItem('interview-creator-locale', document.documentElement.lang); } catch { /* Reading remains available without storage. */ }
// Navigation is assembled only from fixed, implemented locale and page paths.
// A modified select or URL must never become an arbitrary navigation target.
function readingLocalePrefix(value) {
  switch (value) {
    case 'de': return '';
    case 'en': return '/en';
    case 'fr': return '/fr';
    case 'es': return '/es';
    case 'nl': return '/nl';
    default: return null;
  }
}
function readingPagePath(pathname) {
  switch (pathname.replace(/^\/(en|fr|es|nl)(?=\/)/, '').replace(/\/+$/, '')) {
    case '/hilfe': return '/hilfe';
    case '/beispiele': return '/beispiele';
    case '/ueber': return '/ueber';
    case '/unterstuetzung': return '/unterstuetzung';
    default: return null;
  }
}
language?.addEventListener('change', () => {
  if (language.dataset.localizedRoute !== 'true') return;
  const page = readingPagePath(location.pathname);
  const prefix = readingLocalePrefix(language.value);
  if (page === null || prefix === null) return;
  location.assign(prefix + page);
});
