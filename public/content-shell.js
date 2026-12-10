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
language?.addEventListener('change', () => {
  if (language.dataset.localizedRoute !== 'true') return;
  const page = location.pathname.replace(/^\/(en|fr|es|nl)(?=\/)/, '');
  const locale = language.value;
  location.assign((locale === 'de' ? '' : '/' + locale) + page);
});
