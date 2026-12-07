// Local event contract only. No cookies, storage, external requests or personal data.
// A consent-aware analytics adapter may subscribe to noryvio:analytics later.
const allowed = new Set(['demo_open','calculator_start','calculator_complete','contact_start','generate_lead','social_click','language_switch','telegram_click']);
const route = document.body.dataset.route || '';
const language = document.documentElement.lang === 'en' ? 'en' : 'uk';
const seen = new Set();
function emit(event, once = false) {
  if (!allowed.has(event) || (once && seen.has(event))) return;
  if (once) seen.add(event);
  window.dispatchEvent(new CustomEvent('noryvio:analytics', {detail: {event, route, language}}));
}
document.addEventListener('click', e => {
  const node = e.target instanceof Element ? e.target : null;
  if (!node) return;
  const a = node.closest('a[href]');
  if (a) {
    const url = new URL(a.href, location.href);
    if (url.origin === location.origin && url.pathname.startsWith('/demo/')) emit('demo_open');
    if (a.id === 'lang') emit('language_switch');
    if (url.hostname === 't.me' && ['/noryvio','/noryviostudiobot'].includes(url.pathname.replace(/\/$/, '').toLowerCase())) { emit('social_click'); emit('telegram_click'); }
    if (['www.instagram.com','instagram.com','www.tiktok.com','tiktok.com','www.youtube.com','youtube.com'].includes(url.hostname)) emit('social_click');
    if (a.closest('#result') && /^(\/en)?\/contact\/$/.test(url.pathname)) emit('calculator_complete');
  }
  if (node.closest('[data-estimate-plan],[data-estimate-month],[data-calc],[data-pay],#support')) emit('calculator_start', true);
  if (node.closest('#leadform') && node.closest('input,button,select,textarea,label')) emit('contact_start', true);
}, true);
document.addEventListener('input', e => {
  if (e.target instanceof Element && e.target.closest('#months,#plan,#support')) emit('calculator_start', true);
  if (e.target instanceof Element && e.target.closest('#leadform')) emit('contact_start', true);
}, true);
window.addEventListener('noryvio:lead-confirmed', () => emit('generate_lead'));
