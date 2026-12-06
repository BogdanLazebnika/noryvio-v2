// GA4 basic Consent Mode: no Google tag or analytics requests before opt-in.
const ID = 'G-EF13RELSXB';
const KEY = 'noryvio-analytics-consent-v1';
const MAX_AGE = 180 * 86400000;
const production = location.protocol === 'https:' && location.hostname === 'noryvio.dev';
const panel = document.getElementById('noryvio-consent');
const settings = document.getElementById('noryvio-consent-settings');
const allowed = new Set(['demo_open','calculator_start','calculator_complete','contact_start','generate_lead','social_click','language_switch','telegram_click']);
const denied = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
let choice = readChoice(), started = false;
function readChoice(){try{const x=JSON.parse(localStorage.getItem(KEY));return x && ['allow','deny'].includes(x.choice) && Number.isFinite(x.at) && Date.now()-x.at>=0 && Date.now()-x.at<MAX_AGE ? x.choice : null;}catch{return null;}}
function saveChoice(value){choice=value;try{localStorage.setItem(KEY,JSON.stringify({choice:value,at:Date.now()}));}catch{}}
function cleanUrl() {
  const url = new URL(location.origin + location.pathname);
  const params = new URLSearchParams(location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term', 'utm_source_platform'];
  for (const key of keys) {
    const value = params.get(key);
    if (value && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) {
      url.searchParams.set(key, value);
    }
  }
  return url.href;
}
function cleanReferrer(){try{const u=new URL(document.referrer);return ['http:','https:'].includes(u.protocol)?u.origin+'/':'';}catch{return '';}}
function clearCookies(){for(const item of document.cookie.split(';')){const name=item.split('=')[0].trim();if(name!=='_ga'&&!name.startsWith('_ga_'))continue;for(const domain of ['', '; Domain=noryvio.dev', '; Domain=.noryvio.dev'])document.cookie=`${name}=; Max-Age=0; Path=/${domain}; SameSite=Lax; Secure`;}}
function tag(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};return window.gtag;}
function activate(){
 if(!production||choice!=='allow'||started)return;
 started=true;window['ga-disable-'+ID]=false;
 const g=tag();g('consent','default',denied);g('consent','update',{...denied,analytics_storage:'granted'});
 g('js',new Date());
 g('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:cleanUrl(),page_referrer:cleanReferrer(),cookie_expires:15552000,cookie_update:false});
 g('event','page_view',{send_to:ID,page_location:cleanUrl(),page_referrer:cleanReferrer()});
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ID;script.referrerPolicy='no-referrer';document.head.append(script);
}
function show(){panel.hidden=false;panel.querySelector('[data-consent="deny"]').focus({preventScroll:true});}
function hide(){panel.hidden=true;}
function decide(value){
 const revoke=choice==='allow'&&started&&value==='deny';
 saveChoice(value);hide();
 if(value==='allow'){activate();return;}
 window['ga-disable-'+ID]=true;
 if(revoke){window.gtag?.('consent','update',denied);clearCookies();location.reload();}
 else if(production){clearCookies();}
}
if(panel&&settings){
 panel.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{decide(b.dataset.consent);if(!panel.hidden)return;if(document.activeElement===b)settings.focus({preventScroll:true});}));
 settings.addEventListener('click',show);
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&choice!==null){hide();settings.focus({preventScroll:true});}});
 if(choice===null)panel.hidden=false;else if(choice==='allow')activate();else{window['ga-disable-'+ID]=true;if(production)clearCookies();}
}
window.addEventListener('noryvio:analytics',e=>{
 if(!started||choice!=='allow'||!production||!allowed.has(e.detail?.event))return;
 // Do not forward raw event details, input values, unapproved URL parameters or contact data.
 window.gtag('event',e.detail.event,{send_to:ID,site_language:document.documentElement.lang==='en'?'en':'uk',page_location:cleanUrl(),page_referrer:cleanReferrer()});
});

// Apply a withdrawal in other open tabs too.
window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;const next=readChoice();if(next===choice)return;if(started&&next!=='allow'){choice=next;window['ga-disable-'+ID]=true;window.gtag?.('consent','update',denied);clearCookies();location.reload();}else{choice=next;if(next===null)panel.hidden=false;else{hide();if(next==='allow')activate();}}});
