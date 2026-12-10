import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {industries} from '../src/editorial/industry-content.mjs';
process.env.NORYVIO_LIVE='true';process.env.NORYVIO_SITE_URL='https://noryvio.dev';
const {entries,documentHtml}=await import('../src/editorial/site.mjs');
const {indexEntries,sitemapXml}=await import('../src/editorial/discovery.mjs');
const {routePath}=await import('../src/editorial/ui.mjs');
assert.equal(industries.length,6);assert.equal(indexEntries.filter(x=>x.route.startsWith('industries/')).length,12);
for(const n of industries)for(const lang of ['uk','en']){
 const route='industries/'+n.id,path=routePath(route,lang),html=documentHtml({route,lang});
 assert(html.includes(`href="${routePath('demo/'+n.project,lang)}"`));
 assert(html.includes(`href="${routePath('works/'+n.project,lang)}"`));
 assert(html.includes(`href="${routePath('industries/'+n.id,lang==='uk'?'en':'uk')}"`));
 assert(documentHtml({route:'services',lang}).includes(`href="${path}"`));
 assert(documentHtml({route:'works/'+n.project,lang}).includes(`href="${path}"`));
 assert(sitemapXml().includes(`<loc>https://noryvio.dev${path}</loc>`));
}
for(const e of entries){const h=documentHtml(e);const og=h.match(/property="og:image" content="([^"]+)"/)[1];assert(existsSync('public'+new URL(og).pathname),og);}
const js=readFileSync('public/editorial/site.js','utf8');assert(js.indexOf("if(!resp.ok||answer?.ok!==true)")<js.indexOf("new CustomEvent('noryvio:lead-confirmed')"));
const events=readFileSync('public/editorial/analytics-events.js','utf8');assert(!/\b(fetch|sendBeacon|localStorage|sessionStorage)\b/.test(events));
console.log('12 industry URLs, reciprocal navigation, all social assets and local analytics contract verified.');
