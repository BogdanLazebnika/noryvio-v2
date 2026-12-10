import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {entries,documentHtml} from '../src/editorial/site.mjs';
const ID='G-EF13RELSXB', key='noryvio-analytics-consent-v1';
const code=readFileSync(new URL('../public/editorial/analytics-consent.js',import.meta.url),'utf8');
function run({host='noryvio.dev',protocol='https:',saved=null,search='?email=private@example.org'}={}){
 const handlers={}, scripts=[], cookieWrites=[], events={}, store=new Map();let reloads=0;
 if(saved)store.set(key,JSON.stringify(saved));
 const buttons=['allow','deny'].map(consent=>({dataset:{consent},focus(){},addEventListener(type,fn){handlers[consent]=fn;}}));
 const panel={hidden:true,querySelectorAll:()=>buttons,querySelector:()=>buttons[1],addEventListener(){}};
 const settings={focus(){},addEventListener(type,fn){handlers.settings=fn;}};
 const document={getElementById:id=>id==='noryvio-consent'?panel:settings,documentElement:{lang:'en'},referrer:'https://example.org/path?email=private@example.org',head:{append:s=>scripts.push(s)},createElement:()=>({}),get cookie(){return '_ga=example; _ga_ABC=example; other=keep';},set cookie(v){cookieWrites.push(v);}};
 const location={protocol,hostname:host,origin:protocol+'//'+host,pathname:'/en/contact/',search,reload(){reloads++;}};
 const window={addEventListener(type,fn){events[type]=fn;}};
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 vm.runInNewContext(code,{window,document,location,localStorage,URL,URLSearchParams,Date,Number,JSON,Set});
 return {window,panel,scripts,handlers,store,cookieWrites,events,get reloads(){return reloads;},emit:event=>events['noryvio:analytics']({detail:{event,route:'contact',email:'private@example.org'}})};
}
let t=run();assert.equal(t.panel.hidden,false);t.emit('generate_lead');assert.equal(t.scripts.length,0);assert.equal(t.window.dataLayer,undefined);
t.handlers.deny();assert.equal(t.panel.hidden,true);assert.equal(t.scripts.length,0);assert.equal(JSON.parse(t.store.get(key)).choice,'deny');t.handlers.settings();assert.equal(t.panel.hidden,false);
t.handlers.allow();assert.equal(t.scripts.length,1);assert.equal(t.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+ID);const commands=()=>t.window.dataLayer.map(x=>Array.from(x));let cmds=commands();assert.equal(cmds[0][2].analytics_storage,'denied');assert.equal(cmds[1][2].analytics_storage,'granted');assert.equal(cmds[1][2].ad_user_data,'denied');assert.equal(cmds[3][2].send_page_view,false);assert.equal(cmds[4][1],'page_view');
for(const ev of ['demo_open','calculator_start','calculator_complete','contact_start','generate_lead','social_click','language_switch','telegram_click'])t.emit(ev);
assert.equal(commands().length,13);assert(!JSON.stringify(commands()).includes('private@example.org'));t.emit('unknown');assert.equal(commands().length,13);
t.handlers.allow();assert.equal(t.scripts.length,1);t.handlers.deny();assert.equal(t.window['ga-disable-'+ID],true);assert.equal(t.reloads,1);assert(t.cookieWrites.every(x=>x.startsWith('_ga')));let n=commands().length;t.emit('generate_lead');assert.equal(commands().length,n);
for(const choice of ['deny','allow']){const a=run({saved:{choice,at:Date.now()}});assert.equal(a.panel.hidden,true);assert.equal(a.scripts.length,choice==='allow'?1:0);}
const expired=run({saved:{choice:'allow',at:Date.now()-181*86400000}});assert.equal(expired.panel.hidden,false);assert.equal(expired.scripts.length,0);
for(const host of ['localhost','preview.pages.dev']){const a=run({host});a.handlers.allow();assert.equal(a.scripts.length,0);}
const a=run({saved:{choice:'allow',at:Date.now()}});a.store.set(key,JSON.stringify({choice:'deny',at:Date.now()}));a.events.storage({key});assert.equal(a.reloads,1);assert.equal(a.window['ga-disable-'+ID],true);
const campaign=run({search:'?utm_source=instagram&utm_medium=social&utm_campaign=beauty_ua&email=private@example.org&utm_content=private%40example.org&token=secret'});
campaign.handlers.allow();
const campaignCommands=campaign.window.dataLayer.map(x=>Array.from(x));
assert.equal(campaignCommands[4][2].page_location,'https://noryvio.dev/en/contact/?utm_source=instagram&utm_medium=social&utm_campaign=beauty_ua');
assert(!JSON.stringify(campaignCommands).includes('private@example.org'));
assert(!JSON.stringify(campaignCommands).includes('token=secret'));
for(const e of entries){const html=documentHtml(e);assert(html.includes('id="noryvio-consent"'));assert(html.includes('id="noryvio-consent-settings"'));assert(html.includes('/editorial/analytics-consent.js?v=3'));assert(!html.includes('googletagmanager.com'));}
console.log('Consent, refusal, withdrawal, expiry, cross-tab withdrawal, 8 event allowlist, no raw form data, preview isolation and all page models verified (mock browser).');
