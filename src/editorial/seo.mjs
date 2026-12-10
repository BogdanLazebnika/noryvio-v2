import {industries,serviceContent} from './industry-content.mjs';
import {profiles,email} from './brand.mjs';
export const origin='https://noryvio.dev';
export const live=process.env.NORYVIO_LIVE==='true' && process.env.NORYVIO_SITE_URL?.replace(/\/$/,'')===origin && (!process.env.CF_PAGES || process.env.CF_PAGES_BRANCH==='main');
const orgId=origin+'/#organization', siteId=origin+'/#website';
const descriptions={
 home:['Розробка сайтів під ключ в Україні: лендінги, корпоративні сайти та інтернет-магазини. Перегляньте живі демо, базові ціни й калькулятор Noryvio.','Custom web design and development by an independent Ukrainian studio. Explore live landing page, business website and store demos, base prices and the Noryvio calculator.'],
 services:['Послуги веброзробки Noryvio: дизайн, адаптивна верстка, форми, базове SEO та запуск. Порівняйте лендінг, корпоративний сайт та магазин.','Explore Noryvio web development services: design, responsive layouts, forms, basic SEO and launch. Compare landing pages, business sites and stores.'],
 'services/landing-page':['Створення лендінгу під ключ для реклами та заявок. Адаптивний дизайн, до 7 базових секцій, форма, запуск і калькулятор вартості.','Custom landing page development for campaigns and enquiries. Responsive design, up to seven base sections, lead form and launch. Explore pricing.'],
 'services/corporate-website':['Розробка корпоративного сайту від 14 670 грн за базовий пакет: до 6 сторінок, адаптивний дизайн, форми й базове SEO. Розрахуйте бюджет.','Business website development: base package UAH 14,670, up to six standard pages, responsive design, forms and basic SEO. Explore scope and pricing.'],
 'services/online-store':['Розробка інтернет-магазину з каталогом, картками товарів, кошиком та замовленнями. Перегляньте демонстрацію і базову вартість.','Online store development with a catalog, product pages, cart and ordering. Explore the live demo and base package pricing.'],
 works:['Портфоліо дизайн-концептів Noryvio: інтерактивні демосайти архітектурного бюро, магазину, кав’ярні, салону краси, клінінгу та автодетейлінгу.','Explore Noryvio design concepts and interactive demos for architecture, e-commerce, coffee, beauty, cleaning and auto detailing.'],
 pricing:['Скільки коштує створити сайт? Базові пакети Noryvio, повна ціна, аванс, щомісячні платежі та інтерактивний калькулятор.','How much does a website cost? Explore base Noryvio packages, full costs, deposits, monthly instalments and an interactive estimate calculator.'],
 blog:['Блог Noryvio для бізнесу: вартість веброзробки, вибір формату сайту, підготовка матеріалів та SEO нового сайту.','Noryvio journal for businesses: website costs, choosing the right format, preparing materials and SEO for new websites.'],
 about:['Ідея Noryvio, принципи вебдизайну та розробки, демонстраційні проєкти, етапи співпраці й відповіді на поширені запитання.','Discover the idea behind Noryvio, design and development principles, demo projects, collaboration process and frequently asked questions.'],
 contact:['Обговоріть створення сайту з Noryvio. Виберіть формат, опишіть завдання й залиште контакти або напишіть на пошту.','Discuss your website project with Noryvio. Choose a format, describe your brief and leave your contact details, or email us directly.'],
 lab:['Інтерактивна дизайн-лабораторія Noryvio: приміряйте кольори, тему, композицію та формат майбутнього сайту на комп’ютері й телефоні.','Try website styles in the Noryvio design lab. Compare colours, themes, layouts and website formats in desktop and mobile previews.'],
 'legal/privacy':['Політика конфіденційності Noryvio: обробка контактних даних, форми звернень, захист від спаму та права користувачів.',''],
 'legal/terms':['Умови співпраці з Noryvio: статус проєкту, погодження робіт, запуск і супровід сайту.',''],
 'legal/payment-terms':['Умови оплати Noryvio: запланована модель розрахунків, аванс, щомісячні платежі та супровід.',''],
 '404':['Сторінку не знайдено. Поверніться на головну Noryvio.','Page not found. Return to Noryvio.']
};
export function metadata(ui,route,lang){
 const original=ui.meta();const idx=lang==='uk'?0:1;
 let title=original.title, description=descriptions[route]?.[idx]||original.description;
 if(route.startsWith('industries/')){const n=industries.find(x=>x.id===route.split('/')[1]);title=n.title[idx]+' | Noryvio';description=n.intro[idx];}
 if(route.startsWith('services/'))title=serviceContent[route.split('/')[1]].heading[idx]+' | Noryvio';
 if(route==='services/corporate-website')title=idx?'Business website development & pricing | Noryvio':'Розробка корпоративного сайту — ціна та послуги | Noryvio';
 if(route==='home')title=idx?'Small business web design & development — Noryvio':'Розробка сайтів під ключ в Україні — Noryvio';
 if(route==='services')title=idx?'Website development services — Noryvio':'Послуги створення сайтів — Noryvio';
 if(route==='pricing')title=idx?'Website pricing & cost calculator — Noryvio':'Вартість створення сайту — ціни та калькулятор | Noryvio';
 if(route.startsWith('works/')){const p=ui.projects.find(x=>x.id===route.split('/')[1]);description=idx?`${p.en}: ${p.feature[1]}. Explore the responsive Noryvio design concept and open the interactive demonstration website.`:`${p.uk}: ${p.feature[0]}. Перегляньте адаптивний дизайн-концепт Noryvio та відкрийте інтерактивний демонстраційний сайт.`;}
 if(route==='works/forma'){title=idx?'Architecture studio website — FORMA concept | Noryvio':'Сайт архітектурного бюро — FORMA | Noryvio';description=idx?'Explore FORMA, an original 32-page architecture studio website concept by Noryvio, with two languages, light and dark themes, project galleries and an interactive brief.':'FORMA — концепт сайту архітектурного бюро від Noryvio: 32 сторінки, українська й англійська, дві теми, галереї проєктів та інтерактивний бриф.';}
 if(route==='works/coffee'){title=idx?'Coffee shop website — MOKA concept | Noryvio':'Сайт кав’ярні — MOKA | Noryvio';description=idx?'Explore MOKA, a 16-page bilingual café concept with menu search, ordering, reservation demo and two themes.':'MOKA — демонстраційний сайт кав’ярні: 16 сторінок, меню з цінами, пошук, кошик, бронювання та дві мови й теми.';}
 if(route==='works/cleaning'){title=idx?'Cleaning company website — LINO concept | Noryvio':'Сайт клінінгової компанії — LINO | Noryvio';description=idx?'Explore LINO, a bilingual 24-page cleaning company concept with four services, five extras, an area-based calculator and demo booking.':'LINO — демонстраційний сайт клінінгової компанії: 24 сторінки, 4 послуги, 5 додаткових робіт, калькулятор площі й демозамовлення.';}
 if(route==='works/beauty'){title=idx?'Beauty studio website — ÉLAN concept | Noryvio':'Сайт салону краси — ÉLAN | Noryvio';description=idx?'Explore ÉLAN, a bilingual 24-page beauty studio concept with twelve treatments, pricing, specialist selection and demo appointments.':'ÉLAN — демонстраційний сайт студії краси: 24 сторінки, 12 процедур, прайс, вибір майстра, дві мови та теми.';}
 if(route==='works/commerce'){title=idx?'Electronics store website — WAVE concept | Noryvio':'Сайт інтернет-магазину електроніки — WAVE | Noryvio';description=idx?'Explore WAVE, a 34-page bilingual e-commerce concept with nine products, collapsible filters, swipe galleries, comparison and demo checkout.':'WAVE — демонстраційний інтернет-магазин електроніки від Noryvio: 34 сторінки, дев’ять товарів, фільтри, галереї, порівняння, кошик та дві мови.';}
 return {title,description};
}
export function structuredData({route,lang,ui,meta,canonical,routePath,blogPosts,image}){
 const idx=lang==='uk'?0:1;const organization={'@type':'Organization','@id':orgId,name:'Noryvio',url:origin,logo:{'@type':'ImageObject',url:origin+'/editorial/mark-512.png'},email,sameAs:profiles.map(p=>p.url)};
 const website={'@type':'WebSite','@id':siteId,name:'Noryvio',url:origin,inLanguage:['uk','en'],publisher:{'@id':orgId}};
 const page={'@type':route==='about'?'AboutPage':route==='contact'?'ContactPage':['services','works','blog'].includes(route)?'CollectionPage':'WebPage','@id':canonical+'#webpage',url:canonical,name:meta.title,description:meta.description,inLanguage:lang,isPartOf:{'@id':siteId},about:{'@id':orgId},primaryImageOfPage:{'@type':'ImageObject',url:image}};
 const graph=[organization,website,page];
 if(route!=='home'){
 const root=route.split('/')[0];const crumbs=[{name:idx?'Home':'Головна',item:origin+routePath('home',lang)}];
 if(route.includes('/')&&['services','works','blog'].includes(root))crumbs.push({name:({services:idx?'Services':'Послуги',works:idx?'Work':'Роботи',blog:idx?'Journal':'Блог'})[root],item:origin+routePath(root,lang)});
 crumbs.push({name:meta.title.replace(/\s+[—|]\s+Noryvio$/,''),item:canonical});
 const breadcrumb={'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))};graph.push(breadcrumb);page.breadcrumb={'@id':breadcrumb['@id']};
 }
 if(route.startsWith('services/')){const service=ui.services.find(s=>s.id===route.split('/')[1]);graph.push({'@type':'Service','@id':canonical+'#service',name:idx?service.en:service.uk,description:meta.description,url:canonical,provider:{'@id':orgId},areaServed:{'@type':'Country',name:'Ukraine'},serviceType:idx?service.en:service.uk});page.mainEntity={'@id':canonical+'#service'};}
 if(route.startsWith('industries/')){const n=industries.find(x=>x.id===route.split('/')[1]);graph.push({'@type':'Service','@id':canonical+'#service',name:n.title[idx],description:meta.description,url:canonical,provider:{'@id':orgId},serviceType:n.title[idx]});page.mainEntity={'@id':canonical+'#service'};}
 if(route.startsWith('blog/')){const post=blogPosts.find(p=>p.slug===route.split('/')[1]);if(post){graph.push({'@type':'BlogPosting','@id':canonical+'#article',headline:post.title,description:post.description,image:[image],datePublished:post.publishedAt,dateModified:post.updatedAt,inLanguage:lang,mainEntityOfPage:{'@id':page['@id']},author:{'@id':orgId},publisher:{'@id':orgId}});page.mainEntity={'@id':canonical+'#article'};}}
 return {'@context':'https://schema.org','@graph':graph};
}
