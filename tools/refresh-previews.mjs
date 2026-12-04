/** Refresh portfolio WebP images from the running LOCAL dev site. Node 22+, Chromium/Chrome/Edge. */
import {spawn} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const base = new URL(process.argv[2] || 'http://localhost:4321/');
if (!['localhost','127.0.0.1','[::1]'].includes(base.hostname) || !['http:','https:'].includes(base.protocol)) throw Error('Use the local dev server URL only.');
const pf = process.env.ProgramFiles || 'C:/Program Files', pf86 = process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)';
const browser = [process.env.NORYVIO_BROWSER,join(pf,'Google/Chrome/Application/chrome.exe'),join(pf86,'Microsoft/Edge/Application/msedge.exe'),join(pf,'Microsoft/Edge/Application/msedge.exe'),join(process.env.LOCALAPPDATA||pf,'Google/Chrome/Application/chrome.exe'),'/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p));
if(!browser)throw Error('Chrome / Edge not found. Set NORYVIO_BROWSER to its executable path.');
if(!existsSync('public/images/templates')||!existsSync('src/editorial/ui.mjs'))throw Error('Run from the Noryvio project root.');
const profile=mkdtempSync(join(tmpdir(),'noryvio-previews-'));
const child=spawn(browser,['--headless=new','--remote-debugging-port=0','--remote-debugging-address=127.0.0.1',`--user-data-dir=${profile}`,'--no-first-run','--disable-extensions','--disable-background-networking','about:blank'],{stdio:'ignore'});
const targets=[
 {name:'forma',path:'/demo/forma/',width:1440,height:900},
 {name:'forma-en',path:'/demo/forma/en/',width:1440,height:900},
 {name:'wave-v2',path:'/demo/wave/',width:1440,height:900},
 {name:'wave-v2-en',path:'/demo/wave/en/',width:1440,height:900},
 {name:'apex-v2',path:'/demo/apex/',width:1440,height:900},
 {name:'apex-v2-en',path:'/demo/apex/en/',width:1440,height:900},
 ...['coffee','beauty','cleaning'].map(name=>({name,path:`/demo/${name}/`,width:1672,height:941}))
];
let ws;try{
 let port;for(let i=0;i<100;i++){const f=join(profile,'DevToolsActivePort');if(existsSync(f)){port=readFileSync(f,'utf8').split(/\r?\n/)[0];break}if(child.exitCode!==null)throw Error('Browser exited.');await delay(100)}if(!port)throw Error('Browser debugging port unavailable.');
 const tabs=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();const tab=tabs.find(t=>t.type==='page');if(!tab)throw Error('No browser tab found.');
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true})});
 let seq=0;const pending=new Map();ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(!m.id)return;const job=pending.get(m.id);if(!job)return;pending.delete(m.id);clearTimeout(job.timer);m.error?job.fail(Error(m.error.message)):job.ok(m.result)});
 const call=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);fail(Error('Browser timeout: '+method))},20000);pending.set(id,{ok,fail,timer});ws.send(JSON.stringify({id,method,params}))});
 const evalJS=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error('Browser evaluation failed');return r.result.value};
 await call('Page.enable');
 for(const {name,width,height,path} of targets){
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1.5,mobile:false});
  const target=new URL(path,base).href;const check=await fetch(target);if(!check.ok)throw Error(`${target}: HTTP ${check.status}`);
  const nav=await call('Page.navigate',{url:target});if(nav.errorText)throw Error(nav.errorText);
  let ready=false;for(let i=0;i<100;i++){try{ready=await evalJS(`location.href===${JSON.stringify(target)} && document.readyState==='complete'`)}catch{}if(ready)break;await delay(100)}if(!ready)throw Error('Page did not load: '+target);
  await evalJS(`(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})));window.scrollTo(0,0);return true})()`);await delay(500);
  const shot=await call('Page.captureScreenshot',{format:'webp',quality:95,fromSurface:true,captureBeyondViewport:false});
  const sizes=await evalJS(`(async()=>{const im=new Image();im.src='data:image/webp;base64,${shot.data}';await im.decode();const out={};for(const w of [320,640,960,${width}]){const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*${height}/${width});const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,c.width,c.height);out[w]=c.toDataURL('image/webp',w>=${width}?.94:.88).split(',')[1]}return out})()`);
  for(const w of [320,640,960,width])writeFileSync(resolve('public/images/templates',name+(w===width?'':`-${w}`)+'.webp'),Buffer.from(sizes[w],'base64'));
  console.log('Updated',name,`(up to ${width} px)`);
 }
}finally{ws?.close();child.kill();await delay(500);try{rmSync(profile,{recursive:true,force:true})}catch{}}
