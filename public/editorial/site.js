/** Noryvio Editorial — progressive enhancements. Navigation is native HTML. */
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const root=document.documentElement, uk=root.lang==='uk', t=(a,b)=>uk?a:b;
const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const motion=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer: fine)');
const svg=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const icons={sun:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'),moon:svg('<path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.6 8.6 0 1 0 20.5 14Z"/>'),menu:svg('<path d="M4 8h16M4 16h16"/>'),close:svg('<path d="m6 6 12 12M6 18 18 6"/>')};
const theme=$('#theme');
function themeSet(value){root.dataset.theme=value==='light'?'light':'dark';if(theme){theme.innerHTML=root.dataset.theme==='dark'?icons.sun:icons.moon;theme.setAttribute('aria-pressed',String(root.dataset.theme==='light'))}document.querySelector('meta[name="theme-color"]')?.setAttribute('content',root.dataset.theme==='light'?'#f4f0e7':'#191917')}
themeSet(read('nory-editorial-theme','dark'));theme?.addEventListener('click',()=>{const next=root.dataset.theme==='dark'?'light':'dark';themeSet(next);write('nory-editorial-theme',next)});
const menu=$('#menu'), menuBtn=$('#menub'), main=$('#app'), footer=$('#footer');
function menuSet(open,focus=false){if(!menu||!menuBtn)return;menu.classList.toggle('open',open);menu.inert=!open;menu.setAttribute('aria-hidden',String(!open));menuBtn.setAttribute('aria-expanded',String(open));menuBtn.innerHTML=open?icons.close:icons.menu;root.classList.toggle('menu-open',open);if(main)main.inert=open;if(footer)footer.inert=open;if(open&&focus)$('a',menu)?.focus();if(!open&&focus)menuBtn.focus()}
menuBtn?.addEventListener('click',()=>menuSet(menuBtn.getAttribute('aria-expanded')!=='true',true));
menu?.addEventListener('click',e=>{if(e.target.closest('a'))menuSet(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuBtn?.getAttribute('aria-expanded')==='true')menuSet(false,true)});
matchMedia('(min-width: 1101px)').addEventListener('change',e=>{if(e.matches)menuSet(false)});window.addEventListener('pageshow',()=>menuSet(false));
// Continuous, reversible motion: no visibility toggles at viewport boundaries.
let scheduled=false;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const workCards=$$('#home-gallery .work-card'), progress=$('.reading-progress');
const stackMedia=matchMedia('(min-width: 801px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
const entrances=$$('.section-heading > div,.section-heading > p,.delivery-top,.about-principle > svg,.about-timeline .about-stage');
function updateScroll(){
 scheduled=false;const h=innerHeight,available=root.scrollHeight-h;
 if(progress)progress.style.transform=`scaleX(${available>0?clamp(scrollY/available,0,1):0})`;
 for(const c of workCards){
  if(!stackMedia.matches){c.style.removeProperty('--cardScale');continue}
  const top=parseFloat(getComputedStyle(c).top)||0;
  const p=clamp((h-c.getBoundingClientRect().top)/Math.max(1,h-top),0,1);
  const eased=p*p*(3-2*p);
  c.style.setProperty('--cardScale',(0.95+0.05*eased).toFixed(4));
 }
 for(const el of entrances){
  if(motion.matches){el.style.removeProperty('--enter-y');continue}
  // The element's own transform is removed from measurement to avoid feedback jitter.
  const previous=parseFloat(el.style.getPropertyValue('--enter-y'))||0;
  const top=el.getBoundingClientRect().top-previous;
  const p=clamp((h-top)/Math.min(220,h*.35),0,1);
  el.style.setProperty('--enter-y',`${(14*(1-p*p*(3-2*p))).toFixed(2)}px`);
 }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});motion.addEventListener('change',schedule);stackMedia.addEventListener('change',schedule);schedule();
// Cursor position follows the native pointer immediately. Only its appearance transitions.
const cursor=$('#cursor-accent'),cursorToggle=$('#cursor-toggle');let cursorOn=read('nory-cursor','1')==='1';
const desktopPointer=matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
function cursorStop(){cursor?.classList.remove('visible')}
if(cursor&&cursorToggle){
 cursorToggle.checked=cursorOn;
 cursorToggle.addEventListener('change',()=>{cursorOn=cursorToggle.checked;write('nory-cursor',cursorOn?'1':'0');if(!cursorOn)cursorStop()});
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!cursorOn||!desktopPointer.matches||motion.matches){cursorStop();return}cursor.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;cursor.classList.add('visible');cursor.classList.toggle('interactive',!!e.target.closest('a,button,input,select,textarea,label'));cursor.classList.toggle('media-hover',!!e.target.closest('.work-visual,.showcase-main,.showcase-side,.projcard'))},{passive:true});
 document.addEventListener('pointerleave',cursorStop);addEventListener('blur',cursorStop);desktopPointer.addEventListener('change',cursorStop);motion.addEventListener('change',cursorStop);
}
// Damped tilt: frame-rate independent interpolation, never change the hit target.
for(const card of $$('[data-tilt]')){
 const neutral=[0,0,-5,0,0];let target=[...neutral],current=[...neutral],frame=0,previous=0;
 function paint(){for(const [i,key] of ['x','y','z','dx','dy'].entries())card.style.setProperty('--tilt-'+key,current[i].toFixed(3)+(i<3?'deg':'px'))}
 function tick(now){frame=0;const dt=previous?Math.min(now-previous,50):16;previous=now;const k=1-Math.exp(-dt/95);let moving=false;current=current.map((v,i)=>{const d=target[i]-v;if(Math.abs(d)<.025)return target[i];moving=true;return v+d*k});paint();if(moving)frame=requestAnimationFrame(tick);else{previous=0;card.classList.remove('tilting')}}
 function start(){if(!frame){previous=0;frame=requestAnimationFrame(tick)}card.classList.add('tilting')}
 function reset(){target=[...neutral];if(motion.matches||!desktopPointer.matches){if(frame)cancelAnimationFrame(frame);frame=0;current=[...neutral];previous=0;paint();card.classList.remove('tilting')}else start()}
 card.addEventListener('pointermove',e=>{if(!desktopPointer.matches||motion.matches||e.pointerType!=='mouse')return;const r=card.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width*2-1,-1,1),y=clamp((e.clientY-r.top)/r.height*2-1,-1,1);target=[-y*9,x*12,-5+x*2,x*6,y*6];start()},{passive:true});
 card.addEventListener('pointerleave',reset);card.addEventListener('blur',reset);desktopPointer.addEventListener('change',reset);motion.addEventListener('change',reset);
}
// Native swipe gallery on compact screens; vertical sticky stack on desktop.
const gallery=$('#home-gallery');if(gallery){const cards=$$('.work-card',gallery),dots=$$('[data-gallery-index]'),counter=$('.gallery-count'),arrows=$$('[data-gallery-step]');let index=0,queued=false;
 function render(){if(counter)counter.textContent=`${String(index+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===index)));arrows.forEach(b=>b.disabled=Number(b.dataset.galleryStep)<0?index===0:index===cards.length-1)}
 function go(i){if(stackMedia.matches)return;index=clamp(i,0,cards.length-1);gallery.scrollTo({left:cards[index].offsetLeft-cards[0].offsetLeft,behavior:motion.matches?'instant':'smooth'});render()}
 function update(){queued=false;if(stackMedia.matches)return;const left=gallery.scrollLeft;index=cards.reduce((best,c,i)=>Math.abs(c.offsetLeft-cards[0].offsetLeft-left)<Math.abs(cards[best].offsetLeft-cards[0].offsetLeft-left)?i:best,0);render()}
 gallery.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});for(const d of dots)d.addEventListener('click',()=>go(Number(d.dataset.galleryIndex)));for(const b of arrows)b.addEventListener('click',()=>go(index+Number(b.dataset.galleryStep)));gallery.addEventListener('keydown',e=>{if(e.target!==gallery||stackMedia.matches)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))}});function syncMode(){gallery.tabIndex=stackMedia.matches?-1:0;if(stackMedia.matches)gallery.scrollLeft=0;else update()}stackMedia.addEventListener('change',syncMode);gallery.setAttribute('aria-label',t('Галерея проєктів','Project gallery'));render();syncMode();
}
// Seasonal decoration: enabled by default on desktop, mobile opt-in, respects reduced motion.
const canvas=$('#season-canvas'),seasonToggle=$('#season-toggle'),ctx=canvas?.getContext('2d');const seasonButtons=$$('[data-season-button]');let seasonOn=read('nory-season',desktopPointer.matches?'1':'0')==='1',flakes=[],seasonFrame=0,last=0,w=0,h=0;const snowPointer={x:-1000,y:-1000};document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){snowPointer.x=e.clientX;snowPointer.y=e.clientY}},{passive:true});document.addEventListener('pointerleave',()=>{snowPointer.x=-1000;snowPointer.y=-1000});
const season=(()=>{const m=new Date().getMonth();return m===11||m<=1?'snow':m>=8&&m<=10?'autumn':m>=5&&m<=7?'summer':'spring'})();
function resizeSeason(){if(!canvas||!ctx)return;const dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);flakes=Array.from({length:w<768?22:Math.min(80,Math.round(w/23))},()=>({x:Math.random()*w,y:Math.random()*h,r:1+Math.random()*2.2,v:18+Math.random()*26,vx:0,vy:0,phase:Math.random()*Math.PI*2}))}
function seasonTick(now){seasonFrame=0;if(!seasonOn||motion.matches||document.hidden||!ctx)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;ctx.clearRect(0,0,w,h);for(const p of flakes){const dx=p.x-snowPointer.x,dy=p.y-snowPointer.y,d=Math.hypot(dx,dy),range=135;if(d<range&&d>1){const push=(1-d/range)*170;p.vx+=dx/d*push*dt;p.vy+=dy/d*push*dt}p.vx*=Math.exp(-dt*2.6);p.vy*=Math.exp(-dt*2.6);p.y+=(p.v+p.vy)*dt;p.x+=(Math.sin(now/1700+p.phase)*10+p.vx)*dt;if(p.y< -20)p.y=h+10;if(p.y>h+10){p.y=-10;p.x=Math.random()*w}if(p.x<0)p.x=w;if(p.x>w)p.x=0;ctx.save();ctx.globalAlpha=.25+(p.r/5)*.36;ctx.fillStyle=season==='snow'?(root.dataset.theme==='light'?'#8b9cac':'#e3edf8'):season==='autumn'?'#d68147':season==='summer'?'#7ba66b':'#ce9c8e';ctx.translate(p.x,p.y);if(season==='snow'){ctx.beginPath();ctx.arc(0,0,p.r*.85,0,Math.PI*2);ctx.fill()}else{ctx.rotate(Math.sin(now/1300+p.phase));ctx.beginPath();ctx.ellipse(0,0,p.r*1.5,p.r*.6,0,0,Math.PI*2);ctx.fill()}ctx.restore()}seasonFrame=requestAnimationFrame(seasonTick)}
function syncSeason(){if(!canvas||!ctx)return;if(seasonFrame)cancelAnimationFrame(seasonFrame);seasonFrame=0;last=0;canvas.hidden=!seasonOn||motion.matches||document.hidden;if(!canvas.hidden){resizeSeason();seasonFrame=requestAnimationFrame(seasonTick)}else ctx.clearRect(0,0,w,h)}
function seasonPreference(value){seasonOn=value;write('nory-season',value?'1':'0');if(seasonToggle)seasonToggle.checked=value;for(const b of seasonButtons)b.setAttribute('aria-pressed',String(value&&!motion.matches));syncSeason()}
if(seasonToggle){seasonToggle.checked=seasonOn;seasonToggle.addEventListener('change',()=>seasonPreference(seasonToggle.checked));for(const b of seasonButtons){b.setAttribute('aria-pressed',String(seasonOn&&!motion.matches));b.addEventListener('click',()=>seasonPreference(!seasonOn))}motion.addEventListener('change',()=>{for(const b of seasonButtons)b.setAttribute('aria-pressed',String(seasonOn&&!motion.matches));syncSeason()});document.addEventListener('visibilitychange',syncSeason);addEventListener('resize',()=>{if(!canvas.hidden)resizeSeason()},{passive:true});syncSeason()}
// Portfolio filtering.
for(const button of $$('[data-filter]')){button.setAttribute('aria-pressed',String(button.classList.contains('active')));button.addEventListener('click',()=>{for(const b of $$('[data-filter]')){const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))}for(const card of $$('[data-category]'))card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter})}
// Calculator data comes from the server-rendered package data, not duplicated hard-coded prices.
const params=new URLSearchParams(location.search);const money=value=>new Intl.NumberFormat(uk?'uk-UA':'en-US').format(value)+' ₴';const asInt=(v,lo,hi,fallback)=>{const n=Number(v);return v!==null&&v!==''&&Number.isInteger(n)?clamp(n,lo,hi):fallback};
const selectWidgets=new Map();
const pricingData=$('#pricing-data');
if(pricingData){const plans=JSON.parse(pricingData.textContent),planInput=$('#plan'),monthsInput=$('#months'),supportInput=$('#support'),result=$('#result');let selected=asInt(params.get('plan'),0,plans.length-1,0),months=12,support=false,mode='monthly';
 function updatePrice(){const p=plans[selected],dev=Math.min(months,12)*p.monthly,sup=support?Math.max(0,months-12)*p.support:0,total=p.deposit+dev+sup,full=p.deposit+12*p.monthly;planInput.value=String(selected);selectWidgets.get(planInput)?.sync();monthsInput.value=String(months);supportInput.checked=support;$('#monthValue').textContent=String(months);const num=$('.calc-number',result);num.textContent=money(total);$('.payment-bar span',result).style.width=`${(p.deposit+dev)/full*100}%`;const lines=$$('.statline',result);for(const [i,v] of [p.deposit,dev,sup,full-p.deposit-dev].entries())lines[i].lastChild.textContent=money(v);const link=$('a',result);link.href=`${uk?'/':'/en/'}contact/?type=${['landing','business','commerce'][selected]}&months=${months}&support=${support?1:0}`;for(const [i,card] of $$('.price-card').entries()){card.classList.toggle('featured',i===selected);const action=$('[data-calc]',card);action.classList.toggle('primary',i===selected);action.setAttribute('aria-pressed',String(i===selected));$('.price',card).textContent=money(mode==='full'?plans[i].deposit+12*plans[i].monthly:plans[i].monthly);$('.price-note',card).textContent=mode==='full'?t('повна вартість','total price'):t('на місяць × 12','per month × 12')}}
 for(const b of $$('[data-pay]')){b.setAttribute('aria-pressed',String(b.dataset.pay===mode));b.addEventListener('click',()=>{mode=b.dataset.pay;for(const x of $$('[data-pay]')){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))}updatePrice()})}for(const b of $$('[data-calc]'))b.addEventListener('click',()=>{selected=Number(b.dataset.calc);updatePrice();$('.estimate')?.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'})});for(const [i,card] of $$('.price-card').entries())card.addEventListener('click',e=>{if(e.target.closest('a,button,input,select,textarea,label'))return;selected=i;updatePrice()});planInput.addEventListener('change',()=>{selected=Number(planInput.value);updatePrice()});monthsInput.addEventListener('input',()=>{months=Number(monthsInput.value);updatePrice()});supportInput.addEventListener('change',()=>{support=supportInput.checked;updatePrice()});updatePrice();}
// Design lab: three distinct miniature websites. All controls are local, no network requests.
const lab=$('#lab-site');if(lab){
 const defaults={type:'landing',color:'#a7462c',layout:'split',theme:'light',device:'desktop'},state={...defaults};
 const render=$('#lab-render');let basket=0;
 const designs={
 landing:{brand:'SLOW.',tag:t('КАВА / ПЕКАРНЯ','COFFEE / BAKERY'),head:t('Повільні ранки.','Slow mornings.'),sub:t('Свіжа випічка, добра кава і час для себе.','Fresh pastries, good coffee and time for yourself.'),cta:t('Дивитися меню','Explore menu'),nav:[t('Меню','Menu'),t('Атмосфера','Space'),t('Про нас','About')],image:'lab-cafe.webp',items:[[t('Капучино','Cappuccino'),'85 ₴','lab-cafe.webp'],[t('Круасан','Croissant'),'95 ₴','lab-coffee.webp'],[t('Наш простір','Our space'),t('Заходьте на каву','Come for coffee'),'lab-interior.webp']]},
 business:{brand:'FORMA',tag:t('АРХІТЕКТУРА / ІНТЕР’ЄРИ','ARCHITECTURE / INTERIORS'),head:t('Простір для життя.','Space for living.'),sub:t('Архітектура, що поєднує світло, матеріал і людину.','Architecture that connects light, material and people.'),cta:t('Наші проєкти','Our projects'),nav:[t('Проєкти','Projects'),t('Підхід','Approach'),t('Студія','Studio')],image:'architecture-960.webp',items:[[t('Приватна резиденція','Private residence'),t('Архітектура','Architecture'),'architecture-960.webp'],[t('Тихий інтер’єр','Quiet interior'),t('Інтер’єр','Interior'),'lab-interior.webp']]},
 commerce:{brand:'WAVE®',tag:t('АУДІО / НОВА КОЛЕКЦІЯ','AUDIO / NEW COLLECTION'),head:t('Відчуйте звук.','Feel the sound.'),sub:t('Бездротові навушники. Чистий звук, вільний рух.','Wireless headphones. Pure sound, free movement.'),cta:t('До колекції','Shop collection'),nav:[t('Колекція','Collection'),t('Деталі','Details'),t('Про бренд','About')],image:'lab-audio.webp',items:[[t('Wave Studio','Wave Studio'),'4 899 ₴','lab-audio.webp'],[t('Wave Studio / Blue','Wave Studio / Blue'),'4 899 ₴','lab-audio.webp']]}
 };
 const palette={ '#a7462c':['#f7eee4','#211a16','#f0c5ac','#28201c'], '#244d9c':['#eff4fb','#182438','#c5d5f5','#151e31'], '#416346':['#eef2e7','#202b20','#c7d8b9','#1d2821'], '#85435f':['#f7edf1','#34212e','#e7bace','#2b2029'], '#292c33':['#f0f1f3','#20232a','#d2d5dc','#212329'], '#986c32':['#f7f1df','#342b20','#ebd6ad','#2d281e']};
 if(Object.hasOwn(designs,params.get('type')||''))state.type=params.get('type');
 const img=(file)=>`<img src="/editorial/images/${file}" alt="" loading="eager" decoding="async">`;
 function applyLab(){const d=designs[state.type],p=palette[state.color]||palette[defaults.color];for(const key of ['type','layout','theme','device'])lab.dataset[key]=state[key];const dark=state.theme==='dark';lab.style.setProperty('--demo-bg',dark?p[3]:p[0]);lab.style.setProperty('--demo-text',dark?p[0]:p[1]);lab.style.setProperty('--demo-panel',dark?p[1]:p[2]);lab.style.setProperty('--demo-accent',dark?p[2]:state.color);lab.style.setProperty('--demo-on',dark?p[1]:'#fff');lab.style.setProperty('--demo-line',dark?'#ffffff28':'#00000024');
 const nav=d.nav.map((v,i)=>`<button type="button" data-lab-jump="${i===2?'story':'collection'}">${v}</button>`).join('');
 const shop=state.type==='commerce', business=state.type==='business';
 render.innerHTML=`<header class="demo-nav"><b class="demo-brand">${d.brand}</b><nav>${nav}</nav><button class="demo-nav-action" type="button" ${shop?'data-lab-cart':'data-lab-menu'} aria-label="${shop?t('Кошик','Cart'):t('Меню','Menu')}">${shop?`<span>${t('Кошик','Cart')}</span> <b data-cart-count>${basket}</b>`:icons.menu.replace('<svg ', '<svg class="nory-glyph" focusable="false" ')}</button></header><div class="demo-mobile-nav" hidden>${nav}</div><div class="demo-hero"><div class="demo-copy"><small>${d.tag}</small><h2>${d.head}</h2><p>${d.sub}</p><button type="button" class="demo-action" data-lab-jump="collection">${d.cta} ${svg('<path d="M5 19 19 5M5 5h14v14"/>').replace('<svg ', '<svg class="nory-glyph" focusable="false" ')}</button></div><div class="demo-image">${img(d.image)}<span>${business?'FORMA / 01':shop?'WAVE / 01':'SLOW / 01'}</span></div></div><section class="demo-collection" data-lab-section="collection"><div class="demo-title"><h3>${shop?t('Колекція','Collection'):business?t('Вибрані проєкти','Selected projects'):t('Сьогодні в меню','On the menu today')}</h3><small>01 — 0${d.items.length}</small></div><div class="demo-items">${d.items.map(([name,desc,file])=>`<article>${img(file)}<div><b>${name}</b><span>${desc}</span>${shop?`<button type="button" data-lab-add aria-label="${t('Додати в кошик','Add to cart')}">+</button>`:''}</div></article>`).join('')}</div></section><section class="demo-story" data-lab-section="story"><small>${d.brand} / 02</small><h3>${business?t('Дизайн з увагою до деталей.','Design with attention to detail.'):shop?t('Звук, що підлаштовується під вас.','Sound that fits you.'):t('Маленька пауза у великому місті.','A small pause in a big city.')}</h3><p>${d.sub}</p></section><div class="demo-cart-status" role="status" hidden></div>`;
 $('#lab-size').textContent=state.device==='mobile'?'MOBILE':'DESKTOP';$('#lab-apply').href=`${uk?'/':'/en/'}contact/?`+new URLSearchParams({type:state.type,color:state.color,layout:state.layout,theme:state.theme});for(const key of Object.keys(state))for(const b of $$(`[data-lab-${key}]`))b.setAttribute('aria-pressed',String(b.getAttribute('data-lab-'+key)===state[key]));
 }
 render.addEventListener('click',e=>{const jump=e.target.closest('[data-lab-jump]');if(jump){const el=$(`[data-lab-section="${jump.dataset.labJump}"]`,render);if(el){const viewport=lab.closest('.lab-viewport');viewport.scrollTo({top:el.getBoundingClientRect().top-viewport.getBoundingClientRect().top+viewport.scrollTop,behavior:motion.matches?'instant':'smooth'})}const nav=$('.demo-mobile-nav',render);if(nav)nav.hidden=true;return}if(e.target.closest('[data-lab-menu]')){const nav=$('.demo-mobile-nav',render);nav.hidden=!nav.hidden;return}const status=$('.demo-cart-status',render);if(e.target.closest('[data-lab-add]')){basket++;$('[data-cart-count]',render).textContent=basket;status.hidden=false;status.textContent=t('Додано в демо-кошик: ','Added to demo cart: ')+basket;return}if(e.target.closest('[data-lab-cart]')){status.hidden=false;status.textContent=t('Демо-кошик: ','Demo cart: ')+basket+t(' товар(ів). Без оплати.',' item(s). No payment.')}});
 for(const key of Object.keys(state))for(const b of $$(`[data-lab-${key}]`))b.addEventListener('click',()=>{state[key]=b.getAttribute('data-lab-'+key);if(key==='type')basket=0;applyLab()});$('#lab-reset')?.addEventListener('click',()=>{Object.assign(state,defaults);basket=0;applyLab()});applyLab();
}
// Native select remains the form value and fallback. Styled disclosure uses native buttons and keyboard.
for(const select of $$('select')){
 const wrap=document.createElement('div');wrap.className='editorial-select';const trigger=document.createElement('button');trigger.type='button';trigger.className='select-trigger';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-haspopup','listbox');const label=$(`label[for="${select.id}"]`);if(label){label.id=select.id+'-label';trigger.setAttribute('aria-labelledby',label.id+' '+select.id+'-value')};const value=document.createElement('span');value.id=select.id+'-value';trigger.append(value);const caret=document.createElement('span');caret.className='select-caret';caret.innerHTML=svg('<path d="m6 9 6 6 6-6"/>');trigger.append(caret);const list=document.createElement('div');list.className='select-options';list.id=select.id+'-options';list.setAttribute('role','listbox');if(label)list.setAttribute('aria-labelledby',label.id);list.hidden=true;trigger.setAttribute('aria-controls',list.id);select.before(wrap);wrap.append(select,trigger,list);select.classList.add('enhanced-native');select.tabIndex=-1;
 const opts=[...select.options].map((o,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.textContent=o.textContent;b.disabled=o.disabled;b.dataset.index=i;b.addEventListener('click',()=>{select.selectedIndex=i;select.dispatchEvent(new Event('change',{bubbles:true}));close(true)});list.append(b);return b});
 function sync(){value.textContent=select.selectedOptions[0]?.textContent||t('Оберіть','Choose');opts.forEach((b,i)=>b.setAttribute('aria-selected',String(i===select.selectedIndex)));trigger.setAttribute('aria-invalid',String(!select.validity.valid&&wrap.classList.contains('invalid')))}
 function close(focus=false){list.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus()}
 function open(){for(const widget of selectWidgets.values())widget.close();list.hidden=false;trigger.setAttribute('aria-expanded','true');(opts[select.selectedIndex]?.disabled?opts.find(b=>!b.disabled):opts[select.selectedIndex])?.focus()}
 trigger.addEventListener('click',()=>list.hidden?open():close());trigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}});list.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(true)}else if(e.key==='Tab'){close()}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const available=opts.filter(b=>!b.disabled);let i=available.indexOf(document.activeElement);i=e.key==='Home'?0:e.key==='End'?available.length-1:clamp(i+(e.key==='ArrowDown'?1:-1),0,available.length-1);available[i]?.focus()}});document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close()});select.addEventListener('change',()=>{wrap.classList.remove('invalid');sync()});select.form?.addEventListener('reset',()=>queueMicrotask(sync));label?.addEventListener('click',e=>{e.preventDefault();trigger.focus()});selectWidgets.set(select,{close,sync,invalid(){wrap.classList.add('invalid');sync();trigger.focus();open()}});sync();
}
// Contact: preserve Worker field names and submit through the same configured endpoint.
const form=$('#leadform');if(form){const steps=$$('[data-step]',form),prev=$('#prevstep'),next=$('#nextstep'),send=$('#sendlead'),status=$('#form-status'),summary=$('#lead-summary');let current=0,widget=null,loadingWidget=false,busy=false,token='';const endpoint=form.dataset.endpoint,sitekey=form.dataset.sitekey,configured=!!(endpoint&&sitekey);
 const selected=()=>form.querySelector('[name="website_type"]:checked');const phone=$('#phone'),email=$('#email'),method=$('#contact_method'),telegram=$('#telegram_username');
 const chosenType=params.get('type');if(['landing','business','commerce','unsure'].includes(chosenType))form.querySelector(`[name="website_type"][value="${chosenType}"]`).checked=true;
 const notes=[];const typeNames={landing:t('Лендінг','Landing'),business:t('Корпоративний сайт','Business website'),commerce:t('Інтернет-магазин','Store'),unsure:t('Консультація','Consultation')};if(params.has('months')){const m=asInt(params.get('months'),0,24,12);notes.push(t('Період розрахунку: ','Estimate period: ')+m+t(' міс.',' months'));notes.push(t('Супровід після року: ','Optional support: ')+(params.get('support')==='1'?t('так','yes'):t('ні','no')))}const colour=params.get('color');if(/^#[0-9a-f]{6}$/i.test(colour||'')&&['split','cover'].includes(params.get('layout'))&&['light','dark'].includes(params.get('theme'))){notes.push(t('Дизайн: ','Design: ')+[colour,params.get('layout'),params.get('theme')].join(' / '))}
 function summaryUpdate(){if(!summary)return;summary.replaceChildren();const lines=[selected()?typeNames[selected().value]:t('Тип сайту ще не обрано','Website type not selected'),...notes];for(const text of lines){const p=document.createElement('p');p.textContent=text;summary.append(p)}}
 function setStatus(text,ok=false,kind='request'){status.textContent=text;status.dataset.kind=kind;status.classList.toggle('success',ok)}
 function stepTo(i,focus=false){current=clamp(i,0,2);steps.forEach((s,j)=>s.hidden=j!==current);$$('.stepbar i',form).forEach((s,j)=>s.classList.toggle('on',j<=current));$('#step-label').textContent=`0${current+1} / 03`;prev.hidden=current===0;next.hidden=current===2;send.hidden=current!==2;send.disabled=!configured||busy||!token;summaryUpdate();if(current===2&&configured)loadWidget();if(focus){const el=$('legend',steps[current]);el.tabIndex=-1;el.focus({preventScroll:true})}}
 function stepValid(i){const fields=$$('input,textarea,select',steps[i]);for(const f of fields){if(!f.checkValidity()){if(selectWidgets.has(f))selectWidgets.get(f).invalid();else f.reportValidity();return false}}return true}
 function validateContacts(){email.required=method.value==='email';const digits=phone.value.replace(/\D/g,'');phone.setCustomValidity(/^\+?[0-9\s()\-]{9,25}$/.test(phone.value.trim())&&digits.length>=9&&digits.length<=15?'':t('Введіть коректний номер телефону.','Enter a valid phone number.'));telegram.setCustomValidity(!telegram.value.trim()||/^@?[a-zA-Z0-9_]{5,32}$/.test(telegram.value.trim())?'':t('Введіть коректний Telegram username.','Enter a valid Telegram username.'))}
 function loadWidget(){if(widget!==null||loadingWidget)return;loadingWidget=true;const mount=()=>{try{widget=window.turnstile.render('#turnstile-box',{sitekey,theme:'auto',size:'flexible',callback:v=>{token=v;send.disabled=busy;if(!busy&&status.dataset.kind==='verification')setStatus('')},'expired-callback':()=>{token='';send.disabled=true;if(!busy&&status.dataset.kind!=='request')setStatus(t('Перевірка завершилася. Пройдіть її ще раз.','Verification expired. Please try again.'),false,'verification')},'error-callback':()=>{token='';send.disabled=true;if(!busy&&status.dataset.kind!=='request')setStatus(t('Не вдалося пройти перевірку безпеки. Оновіть сторінку.','Security verification failed. Reload the page.'),false,'verification')}})}catch{setStatus(t('Перевірка безпеки недоступна.','Security verification is unavailable.'),false,'verification')}finally{loadingWidget=false}};if(window.turnstile?.render){mount();return}const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=mount;script.onerror=()=>{loadingWidget=false;script.remove();setStatus(t('Не вдалося завантажити перевірку безпеки.','Could not load security verification.'),false,'verification')};document.head.append(script)}
 // Use precisely the same fields and multipart request as the original working form.
 function refreshChallenge(){token='';send.disabled=true;if(widget!==null){try{window.turnstile?.reset(widget)}catch{setStatus(t('Оновіть сторінку, щоб повторити перевірку.','Reload to retry verification.'),false,'verification')}}}
 function rejectionMessage(code){if(code===400||code===422)return t('Сервер відхилив дані або перевірку безпеки.','The server rejected the form or verification.');if(code===401||code===403)return t('Сервер не дозволив запит.','The server did not authorize this request.');if(code===429)return t('Забагато запитів. Спробуйте пізніше.','Too many requests. Try again later.');if(code>=500)return t('Сервер заявок тимчасово недоступний.','The submission server is temporarily unavailable.');return t('Сервер не підтвердив прийняття заявки.','The server did not confirm receipt.')}
 form.noValidate=true;
 form.addEventListener('change',()=>{summaryUpdate();email.required=method.value==='email'});
 phone.addEventListener('input',()=>phone.setCustomValidity(''));
 telegram.addEventListener('input',()=>telegram.setCustomValidity(''));
 next.addEventListener('click',()=>{if(stepValid(current))stepTo(current+1,true)});
 prev.addEventListener('click',()=>stepTo(current-1,true));
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  if(current!==2){if(stepValid(current))stepTo(current+1,true);return}
  validateContacts();
  for(let i=0;i<3;i++){if($$('input,textarea,select',steps[i]).some(f=>!f.checkValidity())){stepTo(i);stepValid(i);return}}
  if(!configured){setStatus(t('Форма не налаштована.','The form is not configured.'));return}
  // Read the current response immediately before submission (never reuse a spent token).
  const original=new FormData(form);let fresh='';
  try{fresh=window.turnstile?.getResponse?.(widget)||''}catch{}
  fresh=String(fresh||original.get('cf-turnstile-response')||token).trim();
  if(!fresh){setStatus(t('Пройдіть перевірку безпеки ще раз.','Complete security verification again.'),false,'verification');refreshChallenge();return}
  const data=original;data.delete('budget');
  data.set('cf-turnstile-response',fresh);
  const budget=$('#budget');const details=[...(budget.value?[t('Бюджет: ','Budget: ')+budget.selectedOptions[0].textContent]:[]),...notes];
  data.set('message',$('#message').value.trim()+(details.length?'\n\n'+details.join('\n'):''));
  if(String(data.get('message')).length>3000){stepTo(1);setStatus(t('Скоротіть опис проєкту до 3000 символів разом із параметрами.','Shorten the brief to 3000 characters including options.'));return}
  busy=true;send.disabled=true;prev.disabled=true;form.setAttribute('aria-busy','true');setStatus(t('Надсилаємо заявку…','Sending your request…'));
  try{
   const destination=new URL(endpoint,location.href);console.info('[Noryvio contact] POST', {url:destination.origin+destination.pathname,origin:location.origin});
   const resp=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});console.info('[Noryvio contact] HTTP',resp.status);
   let answer=null;try{answer=await resp.json()}catch{}
   if(!resp.ok||answer?.ok!==true){
    // Show diagnostic HTTP status. Never expose form contents or security tokens.
    const raw=answer?.error;const safeCode=typeof raw==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(raw)?raw:'';
    console.warn('Noryvio form: server did not confirm success', {httpStatus:resp.status,errorCode:safeCode||undefined});
    setStatus(rejectionMessage(resp.status)+` (HTTP ${resp.status}${safeCode?' / '+safeCode:''})`);return;
   }
   form.reset();stepTo(0);setStatus(t('Заявку надіслано! Дякуємо за звернення.','Your request was sent. Thank you!'),true);
  }catch(error){
   console.warn('[Noryvio contact] POST failed',error?.name||'Error');
   setStatus(t('Не отримано відповіді на POST (мережа або CORS). Перевірте Telegram перед повтором. Деталі запиту: F12 → Console → [Noryvio contact].','No POST response (network or CORS). Check receipt before retrying. See F12 → Console → [Noryvio contact].'));
  }finally{busy=false;prev.disabled=false;form.removeAttribute('aria-busy');refreshChallenge()}
 });
 stepTo(0);}
