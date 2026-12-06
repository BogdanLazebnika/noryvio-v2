// Dependency-free verification of SEO models. --dist also checks the real Astro build.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const dist=process.argv.includes('--dist');
const variant=process.argv.includes('--preview')?'preview':'production';
process.env.NORYVIO_LIVE='true';process.env.NORYVIO_SITE_URL='https://noryvio.dev';process.env.CF_PAGES='1';process.env.CF_PAGES_BRANCH=variant==='production'?'main':'noryvio-v3';
const {entries,origin,documentHtml,isIndexable,live}=await import('../src/editorial/site.mjs');
const {indexEntries,sitemapXml,robotsText,llmsText,serviceCatalog}=await import('../src/editorial/discovery.mjs');
const {profiles,email}=await import('../src/editorial/brand.mjs');
const {routePath}=await import('../src/editorial/ui.mjs');
const file=p=>readFileSync(p,'utf8');
const titles=new Set(), descriptions=new Set();let jsonGraphs=0,alternateLinks=0;
const get=(html,regex)=>html.match(regex)?.[1];
for(const entry of entries){
 const expected=live&&isIndexable(entry.route,entry.lang);
 const html=documentHtml(entry);
 const actual=dist?file(entry.route==='404'?'dist/404.html':join('dist',entry.path,'index.html')):html;
 assert.match(actual,/<html[^>]*lang="(?:uk|en)"/);
 const title=get(actual,/<title>([^<]+)<\/title>/), desc=get(actual,/<meta name="description" content="([^"]+)"/);
 assert(title&&desc,entry.path+' missing meta');assert(!titles.has(title),`Duplicate title ${title}`);titles.add(title);assert(!descriptions.has(desc),`Duplicate description ${entry.path}`);descriptions.add(desc);
 assert.equal((actual.match(/<h1(?:\s|>)/g)||[]).length,1,entry.path+' H1 count');
 assert.equal(get(actual,/<meta name="robots" content="([^"]+)"/),expected?'index,follow,max-image-preview:large':'noindex,nofollow',entry.path);
 const canon=get(actual,/<link rel="canonical" href="([^"]+)"/);assert.equal(canon,expected?origin+entry.path:undefined);
 const alt=[...actual.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
 const other=indexEntries.some(p=>p.route===entry.route&&p.lang!==entry.lang);
 assert.equal(alt.length,expected&&other?3:0,entry.path+' hreflang');for(const [,l,u] of alt){assert(indexEntries.some(p=>origin+p.path===u&&p.lang===(l==='x-default'?'uk':l)));alternateLinks++;}
 const ld=get(actual,/<script type="application\/ld\+json">([^<]+)<\/script>/);assert.equal(Boolean(ld),expected);if(ld){const graph=JSON.parse(ld)['@graph'];assert(graph.some(x=>x['@type']==='Organization'&&x.sameAs.length===profiles.length&&profiles.every(p=>x.sameAs.includes(p.url))));jsonGraphs++;}
 for(const p of profiles)assert(actual.includes(`href="${p.url}"`),entry.path+' missing social');assert(actual.includes(`mailto:${email}`));
}
const sitemap=dist?file('dist/sitemap.xml'):sitemapXml();const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);assert.deepEqual(urls,live?indexEntries.map(x=>origin+x.path):[]);
const robots=dist?file('dist/robots.txt'):robotsText();assert(robots.includes(live?'Allow: /':'Disallow: /'));
const llms=dist?file('dist/llms.txt'):llmsText();assert(llms.startsWith('# Noryvio\n\n> '));for(const [,path] of llms.matchAll(/\(https:\/\/noryvio\.dev(\/[^)]*)\)/g))assert(entries.some(e=>e.path===path)||path==='/service-catalog.json',path);
const catalog=dist?JSON.parse(file('dist/service-catalog.json')):serviceCatalog();assert.equal(catalog.services.length,3);for(const s of catalog.services)assert.equal(s.basePrice,s.deposit+s.monthlyPayment*s.paymentMonths);
const prefix=dist?'dist':'public';const ard=JSON.parse(file(prefix+'/.well-known/ard.json'));assert.equal(ard.entries.length,1);for(const entry of ard.entries){assert.match(entry.identifier,/^urn:air:noryvio\.dev:/);assert(entry.displayName&&entry.type&&entry.url);assert(!entry.data);assert(entry.representativeQueries.length>=2);assert(entry.url.startsWith(origin+'/'));const openapi=JSON.parse(file(prefix+new URL(entry.url).pathname));assert(openapi.paths['/service-catalog.json'].get);assert(!openapi.paths['/service-catalog.json'].post);}
if(dist)for(const path of ['/editorial/mark-48.png','/editorial/mark-180.png','/editorial/mark-512.png','/editorial/social-preview.jpg','/_headers','/_redirects'])assert(existsSync(prefix+path),path);
console.log(`${variant}: ${entries.length} ${dist?'built pages':'page models'}, ${urls.length} sitemap URLs, ${jsonGraphs} JSON-LD graphs, ${alternateLinks} alternate links. Social links, pricing, ARD references and llms.txt verified.`);
