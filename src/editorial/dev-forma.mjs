import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Only handle the FORMA demo's known HTML documents; Vite serves other assets.
const pages = new Set(['index','architecture','brief-guide','contact','daylight','forest','gallery','interior','interiors','journal','light','materials','projects','services','studio','support']);
const prefix = '/demo/forma';

export function localFormaMiddleware(publicDir) {
  const root = resolve(publicDir, 'demo', 'forma');
  return async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const [pathname, query] = (req.url || '').split(/\?(.*)/s, 2);
    if (pathname !== prefix && !pathname.startsWith(prefix + '/')) return next();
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
    if (!pages.has(page)) return next();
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
