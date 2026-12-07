// Public brand information retained from the original SocialLinks component.
export const email = 'noryvio.dev@gmail.com';
export const telegramUrl = 'https://t.me/noryvio';
export const telegramManagerUrl = 'https://t.me/NoryvioStudioBot';
const telegramIcon = '<path d="m22 3-7 19-5-9-9-4 21-6ZM10 13 22 3"/>';
export const profiles = [
 { name:'Telegram', url:telegramUrl, icon:telegramIcon },
 { name:'Instagram', url:'https://www.instagram.com/noryvio.dev/', icon:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.8" r="1" fill="currentColor" stroke="none"/>' },
 { name:'TikTok', url:'https://www.tiktok.com/@noryvio.dev', icon:'<path fill="currentColor" stroke="none" d="M15.8 2h-3.2v13.1a3 3 0 1 1-2.6-3V8.9a6.1 6.1 0 1 0 5.8 6.1V8.3a8.4 8.4 0 0 0 5 1.6V6.7c-2.7-.1-4.7-1.9-5-4.7Z"/>' },
 { name:'YouTube', url:'https://www.youtube.com/channel/UC09TN4XFNVOd3yU7Wiilr4Q', icon:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>' }
];
export function socialMarkup(lang){return `<div class="editorial-social"><p class="editorial-social-title">${lang==='uk'?'На зв’язку':'Stay connected'}</p><a class="editorial-email" href="mailto:${email}">${email}</a><nav class="editorial-social-nav" aria-label="${lang==='uk'?'Соціальні мережі':'Social media'}">${profiles.map(p=>`<a href="${p.url}" aria-label="${p.name} Noryvio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p.icon}</svg><span>${p.name}</span><svg class="nory-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 19 19 5M5 5h14v14"/></svg></a>`).join('')}</nav></div>`}

// A native disclosure remains usable without JavaScript. No third-party widget.
const widgetIcon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
export function contactWidget(lang, contactPath){
 const L=(uk,en)=>lang==='uk'?uk:en;
 return `<details class="nory-contact-widget" id="nory-contact-widget"><summary class="nory-contact-trigger"><span class="nory-contact-chat-icon">${widgetIcon('<path d="M20 11.5a8 8 0 0 1-8 8 8 8 0 0 1-3.4-.8L4 20l1.3-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 11.5h.01m3 0h.01m3 0h.01" stroke-width="2.5"/>')}</span><span class="nory-contact-close-icon">${widgetIcon('<path d="m6 6 12 12M18 6 6 18"/>')}</span><span>${L('На зв’язку','Let’s talk')}</span></summary><div class="nory-contact-panel"><p class="nory-contact-kicker">NORYVIO / DIGITAL STUDIO</p><p class="nory-contact-title">${L('Обговоримо ваш проєкт?','Let’s discuss your project.')}</p><p class="nory-contact-description">${L('Напишіть нам у Telegram або залиште заявку — оберіть зручний спосіб.','Message us on Telegram or send an inquiry — whichever works for you.')}</p><a class="nory-contact-link nory-contact-primary" href="${contactPath}">${widgetIcon('<path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8m-8 4h5"/>')}<span>${L('Залишити заявку','Start a project')}</span>${widgetIcon('<path d="M7 17 17 7M7 7h10v10"/>')}</a><a class="nory-contact-link" href="${telegramManagerUrl}" target="_blank" rel="noopener noreferrer">${widgetIcon(telegramIcon)}<span>${L('Написати менеджеру','Message us on Telegram')}</span>${widgetIcon('<path d="M7 17 17 7M7 7h10v10"/>')}</a></div></details>`;
}
