import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
process.env.NORYVIO_LIVE='true';
process.env.NORYVIO_SITE_URL='https://noryvio.dev';
const {blogPosts,englishBlogPosts,localizedBlogPost}=await import('../src/editorial/blog.mjs');
const {entries,documentHtml,isIndexable}=await import('../src/editorial/site.mjs');
const {indexEntries,sitemapXml}=await import('../src/editorial/discovery.mjs');
const {routePath}=await import('../src/editorial/ui.mjs');
const {telegramManagerUrl}=await import('../src/editorial/brand.mjs');
assert.equal(blogPosts.length,6);assert.equal(englishBlogPosts.length,6);
assert.equal(entries.length,62);assert.equal(indexEntries.length,59);
for(const p of blogPosts)for(const lang of ['uk','en']){
 const route='blog/'+p.slug, path=routePath(route,lang), post=localizedBlogPost(p.slug,lang),h=documentHtml({route,lang});
 assert(post.sections.length>=4 && post.sections.every(s=>s.paragraphs.length>0));
 assert(isIndexable(route,lang));assert(h.includes('index,follow,max-image-preview:large'));
 assert(h.includes(`rel="canonical" href="https://noryvio.dev${path}"`));
 assert(h.includes(`hreflang="${lang==='en'?'uk':'en'}" href="https://noryvio.dev${routePath(route,lang==='en'?'uk':'en')}"`));
 assert(sitemapXml().includes(`<loc>https://noryvio.dev${path}</loc>`));
 assert(documentHtml({route:'blog',lang}).includes(`href="${path}"`));
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 const article=graph.find(x=>x['@type']==='BlogPosting');assert.equal(article.headline,post.title);assert.equal(article.inLanguage,lang);
 assert(existsSync('public'+new URL(article.image[0]).pathname));
 assert(h.includes(telegramManagerUrl));
}
for(const lang of ['uk','en'])for(const slug of ['vartist-korporatyvnoho-saytu','pidtrymka-saytu-pislya-zapusku']){
 for(const route of ['pricing','services/corporate-website'])assert(documentHtml({route,lang}).includes(`href="${routePath('blog/'+slug,lang)}"`));
}
assert(!isIndexable('legal/terms','uk'));assert(!isIndexable('legal/payment-terms','uk'));
assert(!sitemapXml().includes('/demo/'));
console.log('Growth V2: 12 complete article variants, reciprocal localization, article schema, social assets, commercial links, Telegram widget and 59 indexable URLs verified.');
