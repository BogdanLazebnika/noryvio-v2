// Public brand information retained from the original SocialLinks component.
export const email = 'noryvio.dev@gmail.com';
export const profiles = [
 { name:'Instagram', url:'https://www.instagram.com/noryvio.dev/', icon:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.8" r="1" fill="currentColor" stroke="none"/>' },
 { name:'TikTok', url:'https://www.tiktok.com/@noryvio.dev', icon:'<path fill="currentColor" stroke="none" d="M15.8 2h-3.2v13.1a3 3 0 1 1-2.6-3V8.9a6.1 6.1 0 1 0 5.8 6.1V8.3a8.4 8.4 0 0 0 5 1.6V6.7c-2.7-.1-4.7-1.9-5-4.7Z"/>' },
 { name:'YouTube', url:'https://www.youtube.com/channel/UC09TN4XFNVOd3yU7Wiilr4Q', icon:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>' }
];
export function socialMarkup(lang){return `<div class="editorial-social"><p class="editorial-social-title">${lang==='uk'?'На зв’язку':'Stay connected'}</p><a class="editorial-email" href="mailto:${email}">${email}</a><nav class="editorial-social-nav" aria-label="${lang==='uk'?'Соціальні мережі':'Social media'}">${profiles.map(p=>`<a href="${p.url}" aria-label="${p.name} Noryvio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p.icon}</svg><span>${p.name}</span><span aria-hidden="true">↗</span></a>`).join('')}</nav></div>`}
