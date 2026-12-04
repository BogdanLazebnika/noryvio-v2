import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Only handle the FORMA demo's known HTML documents; Vite serves other assets.
const pages = new Set(['index','architecture','brief-guide','contact','daylight','forest','gallery','interior','interiors','journal','light','materials','projects','services','studio','support']);
const wavePages = new Set(['index','about','air','cart','catalog','checkout','compare','delivery','dock','favorites','glide','link','mono','nova','orbit','pulse','volt']);

const apexPages = new Set(['index','services','polishing','ceramic','interior','complete','works','studio','booking','wash','ppf']);

const linoPages = new Set(['index','services','regular','deep','move','office','pricing','calculator','booking','about','gallery','faq']);
const cleaningLegacy = new Map([['',''],['services','services.html'],['prices','pricing.html'],['pricing','pricing.html'],['booking','booking.html'],['about','about.html'],['contacts','about.html'],['reviews','faq.html'],['gallery','gallery.html']]);
const elanPages = new Set(['index','services','hair','nails','brows','care','pricing','team','studio','gallery','booking','contact']);
const beautyLegacy = new Map([['',''],['services','services.html'],['price','pricing.html'],['pricing','pricing.html'],['masters','team.html'],['team','team.html'],['about','studio.html'],['gallery','gallery.html'],['booking','booking.html'],['contacts','contact.html'],['contact','contact.html']]);
const mokaPages = new Set(['index','menu','studio','events','gallery','booking','order','contact']);
const coffeeLegacy = new Map([['', ''], ['menu', 'menu.html'], ['about', 'studio.html'], ['events', 'events.html'], ['gallery', 'gallery.html'], ['checkout', 'order.html'], ['contacts', 'contact.html']]);

export function localFormaMiddleware(publicDir) {
  return async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const [pathname, query] = (req.url || '').split(/\?(.*)/s, 2);
    if (pathname === '/demo/commerce' || pathname === '/demo/commerce/') { res.writeHead(302, { Location: '/demo/wave/' + (query === undefined ? '' : '?' + query), 'Cache-Control': 'no-store' }); return res.end(); }
    if (pathname === '/demo/detailing' || pathname === '/demo/detailing/') { res.writeHead(302, { Location: '/demo/apex/' + (query === undefined ? '' : '?' + query), 'Cache-Control': 'no-store' }); return res.end(); }
    const coffee = /^\/demo\/coffee(?:\/([a-z]+)(?:\.html|\/)?)?\/?$/.exec(pathname);
    if(coffee && coffeeLegacy.has(coffee[1] || '')) { res.writeHead(302,{Location:'/demo/moka/'+coffeeLegacy.get(coffee[1]||'')+(query===undefined?'':'?'+query),'Cache-Control':'no-store'}); return res.end(); }
    const beauty = /^\/demo\/beauty(?:\/([a-z-]+)(?:\.html|\/)?)?\/?$/.exec(pathname);
    if(beauty && beautyLegacy.has(beauty[1] || '')) { res.writeHead(302,{Location:'/demo/elan/'+beautyLegacy.get(beauty[1]||'')+(query===undefined?'':'?'+query),'Cache-Control':'no-store'}); return res.end(); }
    const cleaning = /^\/demo\/cleaning(?:\/([a-z-]+)(?:\.html|\/)?)?\/?$/.exec(pathname);
    if(cleaning && cleaningLegacy.has(cleaning[1] || '')) { res.writeHead(302,{Location:'/demo/lino/'+cleaningLegacy.get(cleaning[1]||'')+(query===undefined?'':'?'+query),'Cache-Control':'no-store'}); return res.end(); }
    const demo = ['forma','wave','apex','moka','elan','lino'].find(d => pathname === '/demo/' + d || pathname.startsWith('/demo/' + d + '/'));
    if (!demo) return next();
    const prefix = '/demo/' + demo;
    const root = resolve(publicDir, 'demo', demo);
    const allowed = demo === 'lino' ? linoPages : demo === 'elan' ? elanPages : demo === 'moka' ? mokaPages : demo === 'apex' ? apexPages : demo === 'wave' ? wavePages : pages;
    const search = query === undefined ? '' : '?' + query;
    const relative = pathname.slice(prefix.length);
    if (relative === '' || relative === '/en') {
      res.writeHead(302, { Location: pathname + '/' + search, 'Cache-Control': 'no-store' });
      return res.end();
    }
    const match = /^\/(en\/)?(?:([a-z-]+)(\.html|\/)?|)$/.exec(relative);
    if (!match) return next();
    const lang = match[1] || '';
    const page = match[2] || 'index';
    if (!allowed.has(page)) return next();
    // Relative links in the standalone HTML need the document's real directory.
    if (match[2] && match[3] !== '.html') {
      const target = page === 'index' ? `${prefix}/${lang}` : `${prefix}/${lang}${page}.html`;
      res.writeHead(302, { Location: target + search, 'Cache-Control': 'no-store' });
      return res.end();
    }
    let html;
    try { html = await readFile(resolve(root, lang, page + '.html')); }
    catch (err) { if (err.code === 'ENOENT') return next(); return next(err); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': html.length, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
    return res.end(req.method === 'HEAD' ? undefined : html);
  };
}
