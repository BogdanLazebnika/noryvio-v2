import assert from 'node:assert/strict';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {entries, documentHtml, isIndexable} from '../src/editorial/site.mjs';
const paths=new Set(entries.map(p=>p.path));let links=0, assets=0;
for(const entry of entries){const html=documentHtml({...entry,forcePreview:true});assert.match(html,/<h1[ >]/);assert.match(html,/name="robots" content="noindex,nofollow"/);assert(!html.includes('undefined'),entry.path+' contains undefined');for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)){const p=match[1];if(/\.(?:webp|svg|png|jpg|jpeg|css|js|ico)$/.test(p)){assert(existsSync(join('public',p)),`Missing asset ${p} on ${entry.path}`);assets++}else{assert(paths.has(p)||p.startsWith('/demo/'),`Missing route ${p} on ${entry.path}`);links++}}if(process.argv.includes('--render')){const folder=join('.editorial-preview',entry.path);mkdirSync(folder,{recursive:true});writeFileSync(join(folder,'index.html'),html)}}
assert.equal(isIndexable('legal/terms','uk'),false);assert.equal(isIndexable('blog/seo-dlya-novoho-saytu','en'),false);console.log(`${entries.length} page models; ${links} internal links; ${assets} asset references verified.`);
