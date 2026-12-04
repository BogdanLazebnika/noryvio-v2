'use strict';
const en=document.documentElement.lang==='en';
const tr=(uk,eng)=>en?eng:uk;
const assetRoot=en?'../assets/':'assets/';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const menu=$('.menu'),nav=$('#mobile-nav');
function setMenu(open){menu.setAttribute('aria-expanded',String(open));nav.hidden=!open;}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){setMenu(false);menu.focus()}});
matchMedia('(min-width:1181px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
const slides=$$('.hero-slide');
if(slides.length){let active=0;const data=[['light',tr('Між світлом і каменем','Between Light and Stone')],['interior',tr('Тиша світла','Quiet Light')],['forest',tr('Дім серед сосен','House Among the Pines')]];function select(n){active=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle('active',i===active);s.setAttribute('aria-hidden',String(i!==active))});$('.slide-count').textContent=`0${active+1} / 0${slides.length}`;$('.hero-project strong').textContent=data[active][1];$('.hero-project').href=data[active][0]+'.html';$('.hero-project small').textContent=`0${active+1} / ${tr('ВИБРАНИЙ ПРОЄКТ','SELECTED PROJECT')}`;}
$('.prev').addEventListener('click',()=>select(active-1));$('.next').addEventListener('click',()=>select(active+1));}
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width:801px)');let scheduled=false;const feature=$$('.feature');const progress=$('.progress');function paint(){scheduled=false;const top=scrollY,total=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${Math.min(1,Math.max(0,total>0?top/total:0))})`;if(!reduced.matches&&desktop.matches)for(const el of feature){const r=el.getBoundingClientRect(),h=$('.feature-sticky',el).offsetHeight,header=$('.header').offsetHeight;const t=Math.max(0,Math.min(1,(header-r.top)/Math.max(1,r.height-h)));el.style.setProperty('--feature-scale',String(1.1-.1*t));}}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);schedule();
const filters=$$('[data-filter]');filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));const cards=$$('.catalog-grid .project');for(const c of cards)c.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==c.dataset.category;const count=cards.filter(c=>!c.hidden).length;$('.filter-count').textContent=`0${count} ${count===1?tr('проєкт','project'):tr('проєкти','projects')}`;}));
const lightbox=$('.lightbox');if(lightbox){$$('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{const img=$('img',lightbox);img.src=assetRoot+b.dataset.zoom+'.webp';img.alt=$('img',b).alt;lightbox.showModal()}));$('.close-light').addEventListener('click',()=>lightbox.close());lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()})}
const brief=$('#brief');if(brief){const panels=$$('fieldset',brief),steps=$$('.steps span',brief),types={architecture:tr('Архітектура','Architecture'),interiors:tr('Дизайн інтер’єру','Interior design'),support:tr('Супровід реалізації','Implementation support')};let step=0;const param=new URLSearchParams(location.search).get('type');if(Object.hasOwn(types,param)){const option=$$('[name=type]',brief).find(x=>x.value===param);if(option)option.checked=true;}
function content(){const fd=new FormData(brief);return [tr('FORMA / Бриф проєкту','FORMA / Project brief'),tr('Напрям: ','Service: ')+(types[fd.get('type')]||tr('Не вибрано','Not selected')),tr('Площа: ','Area: ')+fd.get('area')+tr(' м²',' m²'),tr('Етап: ','Stage: ')+brief.elements.stage.selectedOptions[0].textContent.trim(),tr('Термін: ','Timeframe: ')+brief.elements.timing.selectedOptions[0].textContent.trim(),tr('Побажання: ','Preferences: ')+(fd.get('notes')||tr('Не зазначено','Not specified')),'',tr('Демонстраційний концепт. Не є заявкою або договором.','Demonstration concept. This is not an application or contract.')].join('\n')}
function show(n, focus=true){step=n;panels.forEach((p,i)=>p.hidden=i!==n);steps.forEach((p,i)=>p.classList.toggle('on',i<=n));if(n===2) $('.brief-output').textContent=content();const first=$('input,select,button',panels[n]);if(focus)first?.focus({preventScroll:true});}
brief.languageSnapshot=()=>({step,type:new FormData(brief).get('type'),area:brief.elements.area.value,stage:brief.elements.stage.value,timing:brief.elements.timing.value,notes:brief.elements.notes.value});
brief.languageRestore=(state)=>{if(!state)return;for(const radio of $$('[name=type]',brief))radio.checked=radio.value===state.type;for(const key of ['area','stage','timing','notes'])if(typeof state[key]==='string')brief.elements[key].value=state[key];const n=Math.max(0,Math.min(2,Number(state.step)||0));show(n,false);};
$$('.next-step',brief).forEach(b=>b.addEventListener('click',()=>{const invalid=$$('input,select,textarea',panels[step]).find(x=>!x.checkValidity());if(invalid){invalid.reportValidity();return;}show(Math.min(2,step+1))}));$$('.back-step',brief).forEach(b=>b.addEventListener('click',()=>show(Math.max(0,step-1))));brief.addEventListener('submit',e=>{e.preventDefault();if(step!==2)return;const blob=new Blob([content()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='forma-brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('.brief-status').textContent=tr('Файл підготовлено. Дані не передавалися на сервер.','File prepared. No data was sent to a server.');});}


// Real localized URLs, including when JavaScript is disabled.
const languageControl=$('.lang-control');
if(languageControl){
  const options=$$('.lang-option',languageControl),storageKey='forma.language-transfer.v1';
  let store;try{store=sessionStorage}catch{}
  function routeKey(url){return url.origin+url.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/\/+$/,'');}
  function consume(){try{const saved=JSON.parse(store?.getItem(storageKey)||'null');if(!saved)return;if(Date.now()-saved.time>60000){store?.removeItem(storageKey);return;}if(saved.target!==routeKey(location))return;store?.removeItem(storageKey);brief?.languageRestore?.(saved.brief);if(!location.hash&&typeof saved.scroll==='number'){requestAnimationFrame(()=>window.scrollTo({top:Math.max(0,document.documentElement.scrollHeight-innerHeight)*saved.scroll,behavior:'instant'}));}}catch{}}
  consume();
  for(const option of options){
    const current=option.hasAttribute('aria-current');
    const target=new URL(option.getAttribute('href'),location.href);target.search=location.search;target.hash=location.hash;option.href=target.href;
    option.addEventListener('click',event=>{
      if(event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
      if(current){event.preventDefault();return;}
      languageControl.dataset.pending=option.dataset.language;
      try{localStorage.setItem('forma.language',option.dataset.language);}catch{}
      try{store?.setItem(storageKey,JSON.stringify({target:routeKey(target),time:Date.now(),scroll:Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))),brief:brief?.languageSnapshot?.()}));}catch{}
    });
  }
  // Remember preference only on a neutral directory entry, not explicit page links.
  if(!en&&location.protocol!=='file:'&&location.pathname.endsWith('/')&&!location.search&&!location.hash&&(!document.referrer||new URL(document.referrer).origin!==location.origin)){
    try{if(localStorage.getItem('forma.language')==='en'&&document.querySelector('.hero')){const target=options.find(x=>x.dataset.language==='en');if(target)location.replace(target.href);}}catch{}
  }
  addEventListener('pageshow',()=>{delete languageControl.dataset.pending;});
}

// Theme selection is shared by all routes and both languages on the same origin.
const themeToggle=$('.theme-toggle'),systemTheme=matchMedia('(prefers-color-scheme: dark)');
function storedTheme(){try{return localStorage.getItem('forma.theme.v1')}catch{return null}}
function applyTheme(value){const theme=value==='dark'?'dark':'light';document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;const meta=$('meta[name="theme-color"]');if(meta)meta.content=theme==='dark'?'#1c211b':'#f4f1e9';if(themeToggle){themeToggle.setAttribute('aria-pressed',String(theme==='dark'));const label=theme==='dark'?tr('Увімкнути світлу тему','Switch to light theme'):tr('Увімкнути темну тему','Switch to dark theme');themeToggle.setAttribute('aria-label',label);themeToggle.title=label;}}
function syncTheme(){const saved=storedTheme();applyTheme(saved==='dark'||saved==='light'?saved:systemTheme.matches?'dark':'light')}
syncTheme();themeToggle?.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('forma.theme.v1',next)}catch{}applyTheme(next)});systemTheme.addEventListener('change',()=>{if(!storedTheme())syncTheme()});addEventListener('storage',e=>{if(e.key==='forma.theme.v1'||e.key===null)syncTheme()});addEventListener('pageshow',syncTheme);
