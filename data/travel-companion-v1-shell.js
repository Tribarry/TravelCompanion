/* Travel Companion V1 — hybrid navigation shell.
   Reuses every canonical DATA destination/experience and Vietnam live bank.
   Browsing NEVER changes state.here; only the explicit I'M HERE NOW action does. */
(()=>{
'use strict';
if(window.__TC_V1_SHELL__)return;window.__TC_V1_SHELL__=true;
try{if(typeof state==='object'&&state&&state.rankResetAt!=='2026-12-08'){state.ratings={};state.rankResetAt='2026-12-08';if(typeof save==='function')save();}}catch(e){}


const V={country:null,dest:null,countryTab:'overview',destTab:'overview',filter:'All',passType:'food',planMode:'2',hcmcDay:0,hcmcView:'daily',last:'main'};
const INTRO={
 vietnam:'A long south-to-north chapter built around food, local life, history, highlands, caves and the northern mountains.',
 laos:'A slower chapter of river journeys, mountain towns, conservation, caves and the southern plateau.',
 cambodia:'Khmer history, local culture, jungle conservation, coastal food and the transition into your teaching chapter.',
 thailand:'Northern Thailand, Bangkok and the fixed TESOL training block before Central Asia.',
 kazakhstan:'A compact Almaty-based mountain circuit through canyon and alpine-lake country.',
 kyrgyzstan:'Horse trekking, yurt country, mountain landscapes and the fixed travel window with friends.'
};
const COUNTRY_DATES={vietnam:'28 JAN → APRIL 2027',laos:'MAR → MAY 2027 · PROVISIONAL',cambodia:'MAY → JUNE / FROM 14 AUG 2027',thailand:'JUNE → 21 JUL 2027',kazakhstan:'22 → 29 JUL 2027',kyrgyzstan:'30 JUL → 12 AUG 2027'};
const JOURNEY_ORDER=['vietnam','laos','thailand','kazakhstan','kyrgyzstan','cambodia'];
const FLAGS2={vietnam:'🇻🇳',laos:'🇱🇦',cambodia:'🇰🇭',thailand:'🇹🇭',kazakhstan:'🇰🇿',kyrgyzstan:'🇰🇬'};
const COUNTRY_IMAGES={
 vietnam:'assets/images/generated/remote/photo-1583417319070-4a69db38a482-d27b8465-1600.webp',
 laos:'assets/images/generated/remote/photo-1500530855697-b586d89ba3ee-ba73f954-1600.webp',
 cambodia:'assets/images/generated/remote/photo-1562602833-0f4ab2fc46e3-b5305e41-1600.webp',
 thailand:'assets/images/generated/remote/photo-1598970605070-a38a6ccd3a2d-dca2b1ab-1600.webp',
 kazakhstan:'https://putidorogi-nn.ru/images/stories/aziya/kazahstan/kazahstan_2.jpg',
 kyrgyzstan:'assets/images/generated/remote/photo-1500534314209-a25ddb2bd429-94319b7a-1600.webp'
};
const MAIN_COVER_IMAGE='assets/images/generated/remote/photo-1559592413-7cec4d0cae2b-38f74c54-1600.webp';
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const slug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
function country(id){return DATA.countries.find(c=>c.id===id)}
function destinations(id){return DATA.destinations[id]||[]}
function destinationStableId(id,i){return slug(destinations(id)[i]?.name||'')}
function current(){
 const loc=state.currentLocation;if(loc?.country&&loc?.destination){const id=loc.country,i=destinations(id).findIndex(d=>slug(d.name)===loc.destination);if(i>=0&&country(id))return {id,i,c:country(id),d:destinations(id)[i]}}
 if(!state.here||state.here==='pre')return null;const [id,n]=String(state.here).split(':');const i=Number(n);if(!country(id)||!destinations(id)[i])return null;state.currentLocation={country:id,destination:destinationStableId(id,i)};save();return {id,i,c:country(id),d:destinations(id)[i]}
}
function setCurrentLocation(id,i){const d=destinations(id)[i];if(!d)return;state.currentLocation={country:id,destination:slug(d.name)};state.here=id+':'+i;save()}
function isCurrent(id,i){const x=current();return !!x&&x.id===id&&x.i===Number(i)}
function countryImage(id){return COUNTRY_IMAGES[id]||''}
function mainImage(){return MAIN_COVER_IMAGE}
function setApp(html){
 try{if(nav){nav.hidden=true;nav.style.display='none'}}catch(e){}
 app.innerHTML=html;
 wireCommon();
 if(typeof window.hydrateVN==='function')setTimeout(()=>window.hydrateVN(),0);
}
async function readyCountry(id){if(id==='vietnam'&&window.VN_LIVE_READY){try{await window.VN_LIVE_READY}catch(e){}}}
function countryCounts(id){const ds=destinations(id);return {places:ds.length,experiences:ds.reduce((n,d)=>n+(d.experiences||[]).length,0)}}
function rawTags(e){const t=[];if(e?.tier)t.push(e.tier);if(e?.type)t.push(String(e.type).replace(/(^|\s)\S/g,m=>m.toUpperCase()));return t}
function itemFlags(raw,it){return [...new Set(it?.flags||[])]}
function enrichItem(id,d,it){try{return window.TC1ExperienceCopy?.enrich?window.TC1ExperienceCopy.enrich(id,d,it):it}catch(e){return it}}
function getItems(id,i){
 const d=destinations(id)[i];if(!d)return[];
 if(id==='vietnam'&&typeof window.vnBaseItems==='function'){
   try{return window.vnBaseItems({c:country(id),d,i,id:id+'-'+i}).map((it,j)=>enrichItem(id,d,{id:it.id||'e'+j,title:it.title||it.name||d.experiences?.[j]?.name||'Experience',summary:it.summary||d.experiences?.[j]?.summary||'',tags:it.tags||rawTags(d.experiences?.[j]),flags:itemFlags(d.experiences?.[j],it),tier:it.tier||d.experiences?.[j]?.tier||'',raw:d.experiences?.[j]||{},index:j,photo:it.photo||d.experiences?.[j]?.photo||(typeof window.TC1RaterPhoto==='function'&&window.TC1RaterPhoto(id,d,{title:it.title||it.name,name:it.title||it.name}))||''}))}catch(e){}
 }
 return (d.experiences||[]).map((e,j)=>enrichItem(id,d,{id:e.id||'e'+j,title:e.name||e.title||'Experience',summary:e.summary||'',tags:e.tags||rawTags(e),flags:itemFlags(e,e),tier:e.tier||'',raw:e,index:j}));
}
function canonicalKey(id,i,it,j){
 if(id==='vietnam'&&typeof window.vnSavedKey==='function'){
  try{return window.vnSavedKey({c:country(id),d:destinations(id)[i],i,id:id+'-'+i},it)}catch(e){}
 }
 return id+'-'+i+'-'+j;
}
function stableExperienceKey(id,i,it){return 'exp:'+id+':'+slug(destinations(id)[i]?.name||String(i))+':'+slug(it?.id||it?.title||'experience')}
function allKeys(id,i,it,j){const a=[stableExperienceKey(id,i,it),canonicalKey(id,i,it,j),id+'-'+i+'-'+j];if(id==='vietnam'&&i===0)a.push('hcm-'+j);return [...new Set(a)]}
function hasState(bucket,id,i,it,j){const obj=state[bucket]||{};return allKeys(id,i,it,j).some(k=>!!obj[k])}
function setBucket(bucket,id,i,it,j,value){state[bucket]=state[bucket]||{};allKeys(id,i,it,j).forEach(k=>state[bucket][k]=value);save()}
function toggleSaved(id,i,it,j){setBucket('saved',id,i,it,j,!hasState('saved',id,i,it,j))}
function toggleDone(id,i,it,j){const v=!hasState('done',id,i,it,j);setBucket('done',id,i,it,j,v);if(v)setBucket('skip',id,i,it,j,false)}
function toggleSkip(id,i,it,j){const v=!hasState('skip',id,i,it,j);setBucket('skip',id,i,it,j,v);if(v)setBucket('done',id,i,it,j,false)}
const RATING_LABELS={must:"CAN'T MISS",keen:'KEEN',maybe:'MAYBE',pass:'PASS'};
function personalRating(id,i,it,j){const obj=state.ratings||{};for(const k of allKeys(id,i,it,j)){if(obj[k])return obj[k]}return''}
function ratingScore(v){return({must:4,keen:3,maybe:2,'':1,pass:0})[v]??1}
function setPersonalRating(id,i,it,j,value){state.ratings=state.ratings||{};allKeys(id,i,it,j).forEach(k=>state.ratings[k]=value);save()}
function ratingBadge(id,i,it,j){const r=personalRating(id,i,it,j);return r?`<span class="tc1PersonalRating ${r}">YOUR PRIORITY · ${RATING_LABELS[r]}</span>`:''}
function status(id,i){if(isCurrent(id,i))return'<span class="tc1Status here">YOU ARE HERE</span>';const items=getItems(id,i),done=items.filter((it,j)=>hasState('done',id,i,it,j)).length;if(items.length&&done===items.length)return'<span class="tc1Status">COMPLETE</span>';return'<span class="tc1Status">UPCOMING</span>'}
function heroAttrs(id,label,extra=''){if(id==='vietnam')return `class="${extra} vnFallback" data-vnimg="${esc(label)}" data-label="${esc(label)}"`;return `class="${extra}"`}
function photoDiv(id,label,cls){if(id==='vietnam')return `<div class="${cls} vnFallback" data-vnimg="${esc(label)}" data-label="${esc(label)}"></div>`;const ready=!!window.TC1_EXPERIENCE_PHOTO_COMPLETE?.[id];if(!ready&&/tc1ExpPhoto|tc1RatePhoto/.test(cls))return'';return `<div class="${cls} tc1NoPhoto" data-label="${esc(label)}"></div>`}
function drawer(){return `<div class="tc1Drawer" id="tc1Drawer" hidden><div class="tc1DrawerTop"><div class="tc1Brand">Travel Companion</div><button class="tc1Round" data-drawer-close>×</button></div><h2>Global</h2><p>Whole-trip utilities stay here instead of competing with the page you are using.</p><button class="tc1DrawerBtn" data-global="journey"><small>Whole year</small><b>Journey</b></button><button class="tc1DrawerBtn" data-global="saved"><small>Across all countries</small><b>Saved</b></button><button class="tc1DrawerBtn" data-global="book"><small>Lead-time items</small><b>Book Ahead</b></button><button class="tc1DrawerBtn" data-global="miss"><small>Highest-priority unfinished</small><b>Don't Miss</b></button><button class="tc1DrawerBtn" data-global="main"><small>Top level</small><b>Main Journey</b></button></div>`}
function wireCommon(){
 document.querySelectorAll('[data-drawer-open]').forEach(b=>b.onclick=()=>{const d=document.getElementById('tc1Drawer');if(d)d.hidden=false});
 document.querySelectorAll('[data-drawer-close]').forEach(b=>b.onclick=()=>{const d=document.getElementById('tc1Drawer');if(d)d.hidden=true});
 document.querySelectorAll('[data-global]').forEach(b=>b.onclick=()=>{const x=b.dataset.global;if(x==='main')renderMain();else if(x==='journey')renderJourney();else if(x==='saved')renderGlobalSaved();else if(x==='book')renderBookAhead();else if(x==='miss')renderDontMiss()});
 document.querySelectorAll('[data-back-main]').forEach(b=>b.onclick=renderMain);
}
function topButtons(backAction){return `<div class="tc1Top"><button class="tc1Round" ${backAction}>←</button><button class="tc1Round" data-drawer-open>☰</button></div>`}
function localTabs(tabs,on){return `<div class="tc1Tabs">${tabs.map(([k,l])=>`<button class="tc1Tab ${on===k?'on':''}" data-local-tab="${k}">${l}</button>`).join('')}</div>`}

/* MAIN — no persistent bottom navigation */
async function renderMain(){
 V.last='main';V.country=null;V.dest=null;
 await readyCountry('vietnam');
 const cur=current();
 setApp(`<section class="tc1Screen"><div class="tc1MainHero" style="background-image:url('${esc(mainImage())}')"><div class="tc1Top"><div class="tc1Brand">Travel Companion</div><button class="tc1Round" data-drawer-open>☰</button></div><div class="tc1MainCopy"><div class="tc1Eyebrow">Travel Companion</div><h1>Asia<br>2027.</h1></div></div><div class="tc1Countries"><h2>Choose a chapter</h2><div class="tc1CountryStack">${JOURNEY_ORDER.map((cid,n)=>{const c=country(cid),cc=countryCounts(c.id);return `<button class="tc1CountryCard" data-open-country="${c.id}" style="background-image:url('${esc(countryImage(c.id))}')"><span><small>Chapter ${String(n+1).padStart(2,'0')} · ${esc(COUNTRY_DATES[c.id]||'2027')}</small><b>${esc(c.name)}</b><em>${cc.places} places · ${cc.experiences}+ experiences</em></span></button>`}).join('')}</div></div>${cur?`<button class="tc1CurrentBanner" data-open-current><span><small>Current location</small><b>${esc(cur.c.name)} · ${esc(cur.d.name)}</b></span><span style="font-size:25px">→</span></button>`:''}${drawer()}</section>`);
 document.querySelectorAll('[data-open-country]').forEach(b=>b.onclick=()=>renderCountry(b.dataset.openCountry,'overview'));
 const c=document.querySelector('[data-open-current]');if(c)c.onclick=()=>{const x=current();if(x)renderDestination(x.id,x.i,'overview')};
}

function vietnamRegion(ds,i){
 const q=ds.findIndex(d=>d.name==='Quy Nhơn'),p=ds.findIndex(d=>d.name==='Phong Nha / Quảng Bình'),h=ds.findIndex(d=>d.name==='Đồng Xoài / Bình Phước');
 if(h<0||i<h)return'South & Mekong';if(q<0||i<q)return'Highlands & Ho Chi Minh Road';if(p<0||i<p)return'Central Coast & Imperial Vietnam';return'Caves & the North';
}
function countryRegion(id,name){const q=slug(name);if(id==='laos'){const chapter=window.TCLaos2027?.chapterByPlace[name];if(chapter)return chapter;if(/huay-xai|luang-prabang|nong-khiaw|muang-ngoi|nam-et/.test(q))return'Northern Laos';if(/phonsavan|vang-vieng|vientiane/.test(q))return'Heritage & Central Corridor';if(/thakhek|savannakhet/.test(q))return'Central Laos';return'Southern Laos'}if(id==='cambodia'){if(/siem-reap|battambang/.test(q))return'Angkor & Northwest';if(/phnom-penh|cardamom/.test(q))return'Capital & Forest';return'South Coast & Islands'}if(id==='thailand'){if(/bangkok/.test(q))return'Bangkok';if(/chiang-mai|chiang-rai|pai/.test(q))return'Northern Thailand';if(/mae-hong-son/.test(q))return'Mae Hong Son Mountains';if(/southern-islands/.test(q))return'Southern Islands';return'Training Block'}if(id==='kazakhstan'){if(q==='almaty')return'Almaty';if(/charyn|altyn-emel/.test(q))return'Canyon & Desert';return'Alpine Lakes'}if(id==='kyrgyzstan'){if(/bishkek/.test(q))return'Bishkek';if(/tian-shan|song-kol/.test(q))return'Horse Trek & Jailoo';return'Issyk-Kul & Karakol'}return'Your route'}
function groupedPlaces(id){const ds=destinations(id);const m=new Map();ds.forEach((d,i)=>{const r=id==='vietnam'?vietnamRegion(ds,i):countryRegion(id,d.name);if(!m.has(r))m.set(r,[]);m.get(r).push({d,i})});return [...m.entries()]}

const ROUTE_PINS=[
['western-ho-chi-minh',[17.05,106.45]],['ho-chi-minh-city',[10.78,106.70]],['cai-be',[10.34,105.97]],['sa-dec',[10.29,105.76]],['can-tho',[10.05,105.75]],['long-xuyen',[10.39,105.44]],['chau-doc',[10.71,105.12]],['tra-su',[10.58,105.08]],['tinh-bien',[10.61,105.01]],['bac-lieu',[9.29,105.72]],['ha-tien',[10.38,104.49]],['kien-luong',[10.28,104.63]],['rach-gia',[10.01,105.08]],['nam-du',[9.72,104.35]],['ben-tre',[10.24,106.38]],['tra-vinh',[9.94,106.35]],['vinh-long',[10.25,105.96]],['phu-quoc',[10.29,103.98]],['con-dao',[8.69,106.61]],['vung-tau',[10.35,107.08]],['cat-tien',[11.42,107.43]],['dong-xoai',[11.53,106.88]],['gia-nghia',[12.00,107.69]],['da-lat',[11.94,108.46]],['buon-ma-thuot',[12.67,108.04]],['yok-don',[12.87,107.71]],['lak-lake',[12.42,108.18]],['pleiku',[13.97,108.02]],['kon-tum',[14.35,108.00]],['mang-den',[14.61,108.17]],['kham-duc',[15.43,107.78]],['prao',[15.88,107.65]],['a-luoi',[16.28,107.18]],['khe-sanh',[16.62,106.73]],['quy-nhon',[13.77,109.22]],['phu-yen',[13.09,109.31]],['nha-trang',[12.25,109.20]],['hoi-an',[15.88,108.34]],['da-nang',[16.05,108.20]],['hai-van',[16.20,108.13]],['hue',[16.46,107.59]],['bach-ma',[16.19,107.85]],['hang-en',[17.45,106.15]],['son-doong',[17.45,106.28]],['pygmy',[17.50,106.20]],['phong-nha',[17.59,106.28]],['ninh-binh',[20.25,105.97]],['pu-luong',[20.46,105.17]],['ha-noi-return',[21.03,105.85]],['ha-noi',[21.03,105.85]],['ha-long',[20.91,107.18]],['cat-ba',[20.73,107.05]],['ba-be',[22.42,105.62]],['cao-bang',[22.67,106.25]],['ha-giang',[22.83,104.98]],['hoang-su-phi',[22.75,104.67]],['mu-cang-chai',[21.85,104.08]],['y-ty',[22.63,103.62]],['bac-ha',[22.54,104.29]],['sa-pa',[22.34,103.84]],
['northern-laos-entry',[20.45,101.00]],['muang-ngoi',[20.58,102.62]],['nong-khiaw',[20.57,102.61]],['nam-et',[20.40,103.40]],['luang-prabang',[19.89,102.13]],['huay-xai',[20.27,100.41]],['mekong-slow',[20.05,101.80]],['phonsavan',[19.45,103.22]],['vang-vieng',[18.93,102.45]],['thakhek',[17.40,104.81]],['kong-lor',[17.95,104.65]],['bolaven',[15.20,106.30]],['sekong',[15.35,106.73]],['4000-islands',[14.10,105.83]],
['siem-reap',[13.36,103.86]],['battambang',[13.10,103.20]],['phnom-penh',[11.56,104.93]],['cardamom',[11.80,103.30]],['kampot',[10.61,104.18]],['koh-rong',[10.73,103.23]],
['chiang-rai',[19.91,99.84]],['chiang-mai',[18.79,98.99]],['mae-hong-son',[19.30,97.97]],['pai',[19.36,98.44]],['tesol',[13.76,100.50]],['bangkok',[13.76,100.50]],
['charyn',[43.35,79.08]],['kolsai',[42.98,78.32]],['almaty',[43.24,76.95]],
['tian-shan',[42.30,75.50]],['song-kol',[41.83,75.15]],['issyk-kul',[42.15,77.00]],['altyn-arashan',[42.55,78.55]],['karakol',[42.49,78.39]],['bishkek',[42.87,74.57]]
];
function pinSlug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');}
function pinFor(name){const q=pinSlug(name);const hit=ROUTE_PINS.find(([frag])=>q.includes(frag));return hit?[name,hit[1][0],hit[1][1]]:null;}
function countryPins(id){return destinations(id).map(d=>pinFor(d.name)).filter(Boolean);}
function countryTabList(id){const tabs=[['overview','OVERVIEW'],['route','ROUTE'],['map','MAP'],['places','PLACES']];if(id==='laos')tabs.push(['adventure','ADVENTURE PASSPORT'],['food','FOOD PASSPORT'],['prep','PREPARATION']);tabs.push(['saved','SAVED']);return tabs;}
const COUNTRY_POSTERS={vietnam:'assets/maps/vietnam-adventure.jpg',laos:'assets/maps/laos-adventure.jpg',cambodia:'assets/maps/cambodia-adventure.jpg',kazakhstan:'assets/maps/kazakhstan-adventure.jpg',kyrgyzstan:'assets/maps/kyrgyzstan-adventure.jpg'};
function wireMekongPoster(){
 document.querySelectorAll('[data-open-mekong]').forEach(b=>b.onclick=()=>{
  const fig=b.closest('.tc1Poster'); if(!fig)return;
  const img=fig.querySelector('img'); if(!img)return;
  if(!img.dataset.countrySrc)img.dataset.countrySrc=img.getAttribute('src');
  img.src='assets/maps/mekong-delta.jpg';
  img.alt='Mekong Delta A to Z route';
  fig.classList.add('tc1MekongOpen');
  fig.querySelectorAll('[data-open-mekong]').forEach(x=>x.hidden=true);
  let back=fig.querySelector('[data-close-mekong]');
  if(!back){back=document.createElement('button');back.type='button';back.className='tc1MekongBack';back.dataset.closeMekong='1';back.textContent='← Vietnam map';fig.prepend(back)}
  back.hidden=false;
  back.onclick=()=>{img.src=img.dataset.countrySrc;img.alt='Vietnam adventure map';fig.classList.remove('tc1MekongOpen');back.hidden=true;fig.querySelectorAll('[data-open-mekong]').forEach(x=>x.hidden=false)};
 });
}
function routeMapArt(id,pins,active,title){
 const src=COUNTRY_POSTERS[id];
 if(src&&id==='vietnam')return `<figure class="tc1Poster tc1PosterTap"><img src="${src}" alt="${esc(title||id)} adventure map"><button type="button" class="tc1MekongHit land" data-open-mekong aria-label="Open the Mekong Delta map"></button><button type="button" class="tc1MekongHit label" data-open-mekong aria-label="Open the Mekong Delta map"></button></figure>`;
 if(src)return `<figure class="tc1Poster"><img src="${src}" alt="${esc(title||id)} adventure map"></figure>`;
 return `<div class="tc1RouteCard"><div class="tc1Scope" style="color:#fff">Route map</div><h3>${esc(title||'')}</h3><div class="tc1MapFrame">${routeMapSvg(pins,active)}</div><p>Numbers follow the route. The line is the order of the trip, not the road.</p></div>`;
}
function routeMapSvg(points,active){
 if(!points.length)return '<p>No pins for this route yet.</p>';
 const lats=points.map(p=>p[1]),lngs=points.map(p=>p[2]);
 let minLa=Math.min(...lats),maxLa=Math.max(...lats),minLn=Math.min(...lngs),maxLn=Math.max(...lngs);
 if(maxLa-minLa<0.4){minLa-=0.3;maxLa+=0.3;}
 if(maxLn-minLn<0.4){minLn-=0.3;maxLn+=0.3;}
 const W=320,H=460,pad=28;
 const x=ln=>pad+(ln-minLn)/(maxLn-minLn)*(W-pad*2);
 const y=la=>pad+(maxLa-la)/(maxLa-minLa)*(H-pad*2);
 const line=points.map((p,i)=>`${i?'L':'M'}${x(p[2]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(' ');
 const dots=points.map((p,i)=>{
  const on=p[0]===active;
  return `<g><circle cx="${x(p[2]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="${on?8:5}" fill="${on?'#d66a45':'#e2b657'}" stroke="#1b202b" stroke-width="2"/><text x="${(x(p[2])+8).toFixed(1)}" y="${(y(p[1])-8).toFixed(1)}" fill="#fff" font-size="10" font-family="Georgia,serif">${i+1}</text></g>`;
 }).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Route map"><rect width="${W}" height="${H}" fill="#171c27"/><path d="${line}" fill="none" stroke="#ffffff66" stroke-width="2" stroke-linejoin="round"/><g>${dots}</g></svg>`;
}

const LAOS_DATES = { entry: '2027-03-29', festivalStart: '2027-04-10', festivalEnd: '2027-04-21', northEnd: '2027-05-02', departure: '2027-05-23' };
function laosNights(start,end){return (Date.parse(end)-Date.parse(start))/86400000}
function laosDate(value){return new Intl.DateTimeFormat('en-AU',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value))}
function laosMap(points,key){
 return `<div id="laos-map-${key}" aria-label="Illustrative Laos route map" style="height:280px"></div><p>Approximate pins and straight-line connections. Use local directions for transfers.</p>`;
}
function mountLaosMap(points,key){
 const el=document.getElementById('laos-map-'+key);
 if(!el)return;
 if(!window.L){el.style.height='auto';el.textContent='Interactive map unavailable. The stops are listed below.';return;}
 const coordinates=points.map(([,lat,lng])=>[lat,lng]);
 const map=L.map(el,{scrollWheelZoom:false}).fitBounds(coordinates,{padding:[20,20],maxZoom:12});
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
 L.polyline(coordinates,{dashArray:'6 7'}).addTo(map);
 points.forEach(([name,lat,lng],n)=>{
  if(n===points.length-1&&name===points[0][0]&&n>0)return;
  const label=document.createElement('span');
  label.textContent=(n+1)+'. '+name;
  L.marker([lat,lng]).addTo(map).bindPopup(label);
 });
}
function laosPlaceButton(name){
 const i=window.TCLaos2027.placeIndex(name);
 return i<0?esc(name):`<button class="btn" data-open-dest="${i}">${esc(name)}</button>`;
}
function laosRoute(){
 const {chapters,stops,loops}=window.TCLaos2027;
 const {entry=LAOS_DATES.entry,departure=LAOS_DATES.departure}=state.laos2027||{};
 const {northEnd}=LAOS_DATES;
 const windows=[
  laosDate(entry)+' → 10 Apr · provisional',
  '10–21 April · protected',
  '21 April – 2 May · provisional',
  'From 2 May · provisional',
  'May → '+laosDate(departure)+' · provisional'
 ];
 return `<div class="tc1Section">
  <h2>Laos 2027 itinerary</h2><p>${laosNights(entry,departure)} nights · provisional · onward to Cambodia</p>
  <div class="card warn"><h3>Pi Mai Lao</h3><p>Protected stay in Luang Prabang, 10–21 April 2027. Traditional festival dates are 14–16 April. The official 2027 programme is pending.</p></div>
  <form id="laos-dates" class="card">
   <p><label>Provisional entry <input type="date" name="entry" required min="2027-01-01" max="2027-04-09" value="${esc(entry)}"></label></p>
   <p><label>Provisional Cambodia departure <input type="date" name="departure" required min="2027-05-13" max="2027-06-18" value="${esc(departure)}"></label></p>
   <button class="btn">Save dates</button><p role="status" id="laos-date-status"></p>
  </form>
  ${laosMap(stops.flat(),'route')}
  ${chapters.map((chapter,n)=>{
   const planned=stops[n].map(([name])=>name);
   const optional=chapter.places.filter(name=>!planned.includes(name));
   return `<section class="card"><h3>${esc(chapter.title)}</h3><p>${esc(windows[n])}</p>
    <ol>${planned.map(name=>`<li>${laosPlaceButton(name)}</li>`).join('')}</ol>
    ${optional.length?`<details><summary>Optional stops and side trips</summary><ul>${optional.map(name=>`<li>${laosPlaceButton(name)}</li>`).join('')}</ul></details>`:''}</section>`;
  }).join('')}
  <p>May allows ${laosNights(northEnd,departure)} nights across the central and southern chapters. The three loops alone take about 11–15 days. Verify transfer time before allocating optional stops.</p>
  <h2>Protected motorbike loops</h2>
  ${loops.map((loop,n)=>`<details class="card" data-laos-loop="${n}"><summary><strong>${esc(loop.title)}</strong> · ${esc(loop.duration)}</summary>
   <p>Base: ${esc(loop.base)} · ${esc(loop.estimate)}</p>
   ${laosMap(loop.points,'loop-'+n)}
   <ol>${loop.route.map(day=>`<li>${esc(day)}</li>`).join('')}</ol>
   <p>${esc(loop.note)}</p><p>Check road conditions, fuel, lodging, licensing and insurance before booking. A licensed local driver is an option.</p>${laosPlaceButton(loop.base)}</details>`).join('')}
  <div class="card"><h3>Other festivals</h3><p>Boun Bang Fai rocket festival · May or June, local dates pending.</p><p>Lai Heua Fai Festival of Lights · typically October, saved for a future trip.</p></div>
 </div>`;
}
function laosAdventure(){
 const entries=countryEntries('laos');
 const protectedItems=entries.filter(x=>x.it.raw?.protectedLaos);
 return `<div class="tc1Section"><h2>Laos Adventure Passport</h2><p>${entries.filter(x=>x.done).length} of ${entries.length} experiences completed.</p>
 <h3>Protected experiences</h3>${protectedItems.map(x=>`<article class="card"><strong>${esc(x.it.title)}</strong><p>${esc(x.d.name)}</p><button class="btn" data-laos-done="${x.i}:${x.j}">${x.done?'✓ Completed':'Mark complete'}</button></article>`).join('')}
 <h3>Track experiences by destination</h3>
 ${groupedPlaces('laos').map(([chapter,places])=>`<details class="card"><summary>${esc(chapter)}</summary>${places.map(({d,i})=>`<p><button class="btn" data-open-dest="${i}">${esc(d.name)}</button> ${progress('laos',i).done}/${progress('laos',i).total} complete</p>`).join('')}</details>`).join('')}</div>`;
}
function laosPrep(){
 return `<div class="tc1Section"><h2>Laos preparation</h2><p>Check off arrangements as you verify them.</p>
  ${window.TCLaos2027.preparation.map((task,i)=>`<p><label><input type="checkbox" data-laos-prep="${i}" ${state.laos2027?.preparation?.[task]?'checked':''}> ${esc(task)}</label></p>`).join('')}
  <h3>Indicative budget</h3><p>A$2,500 per month target. The original 55-night plan allowed A$48 per day plus A$1,700 for specialist activities (A$4,340 indicative total).</p>
 </div>`;
}
function laosFoodEntries(){
 return window.TC1FoodPassport.catalog('laos').flatMap(it=>{
  const i=destinations('laos').findIndex((_,index)=>foodPassportItems('laos',index).some(dish=>dish.id===it.id));
  return i<0?[]:[{it,i}];
 });
}
function wireLaosCountry(tab){
 if(tab==='route'){
  const {stops,loops}=window.TCLaos2027;
  mountLaosMap(stops.flat(),'route');
  document.querySelectorAll('[data-laos-loop]').forEach(el=>el.addEventListener('toggle',()=>{
   if(!el.open||el.dataset.mapMounted)return;
   el.dataset.mapMounted='true';
   const i=Number(el.dataset.laosLoop);
   mountLaosMap(loops[i].points,'loop-'+i);
  }));
  const form=document.getElementById('laos-dates');
  form.onsubmit=event=>{
   event.preventDefault();
   if(!form.reportValidity())return;
   state.laos2027={...state.laos2027,entry:form.elements.entry.value,departure:form.elements.departure.value};
   save();
   renderCountry('laos','route').then(()=>{const status=document.getElementById('laos-date-status');if(status)status.textContent='Dates saved.'});
  };
 }
 if(tab==='adventure'){
  document.querySelectorAll('[data-laos-done]').forEach(el=>el.onclick=()=>{
   const [i,j]=el.dataset.laosDone.split(':').map(Number);
   const it=getItems('laos',i).find(item=>item.index===j);
   toggleDone('laos',i,it,j);
   renderCountry('laos','adventure');
  });
 }
 if(tab==='prep'){
  document.querySelectorAll('[data-laos-prep]').forEach(el=>el.onchange=()=>{
   const task=window.TCLaos2027.preparation[Number(el.dataset.laosPrep)];
   state.laos2027 ||= {};
   state.laos2027.preparation ||= {};
   state.laos2027.preparation[task]=el.checked;
   save();
  });
 }
 if(tab==='food'){
  const entries=laosFoodEntries();
  document.querySelectorAll('[data-food-save],[data-food-tried]').forEach(el=>el.onclick=()=>{
   const {i,it}=entries.find(({it})=>it.id===(el.dataset.foodSave||el.dataset.foodTried));
   if(el.dataset.foodSave)toggleFoodSaved('laos',i,it);
   else toggleFoodTried('laos',i,it);
   renderCountry('laos','food');
  });
 }
}

async function renderCountry(id,tab='overview'){
 await readyCountry(id);V.country=id;V.dest=null;V.countryTab=tab;V.last='country';const c=country(id),cc=countryCounts(id),img=countryImage(id),groups=groupedPlaces(id);
 const laos=id==='laos'&&window.TCLaos2027;
 let body='';
 if(laos&&tab==='adventure')body=laosAdventure();
 else if(laos&&tab==='prep')body=laosPrep();
 else if(laos&&tab==='food')body=`<div class="tc1Section"><h2>Laos Food &amp; Drink Passport</h2><p>Record dishes against the destination shown on each card.</p>${laosFoodEntries().map(({i,it})=>`<div><p>${esc(destinations(id)[i].name)}</p>${foodPassportCard(id,i,it)}</div>`).join('')}</div>`;
 else if(tab==='overview'){
  body=`<div class="tc1Section"><div class="tc1Head"><h2>Your ${esc(c.name)}</h2><small>${esc(COUNTRY_DATES[id]||'2027')}</small></div><p class="tc1Context">${esc(INTRO[id]||c.subtitle||'')}</p>${laos?'<button class="btn primary" data-local-tab="route">Open provisional itinerary · 4 protected experiences</button>':''}<div class="tc1RouteCard"><div class="tc1Scope" style="color:#fff">Route story</div><h3>${groups.length} route ${groups.length===1?'chapter':'chapters'}</h3><div class="tc1RouteLine">${groups.map(([r])=>`<div class="tc1RouteStop">${esc(r)}</div>`).join('')}</div></div></div>`;
 }else if(tab==='route'){
  body=`<div class="tc1Section"><div class="tc1Head"><h2>Route</h2><small>${cc.places} places</small></div></div>${groups.map(([r,a])=>`<div class="tc1Region"><div class="tc1RegionLabel">${esc(r)}</div><div class="tc1RouteCard" style="margin:0 0 14px"><div class="tc1RouteLine">${a.map(({d,i})=>`<div class="tc1RouteStop"><b>${String(i+1).padStart(2,'0')} · ${esc(d.name)}</b><br><small>${esc(stayLabel(d))}</small></div>`).join('')}</div></div></div>`).join('')}`;
  if(laos)body+=laosRoute();
 }else if(tab==='map'){
  const pins=countryPins(id);
  body=`<div class="tc1Section"><div class="tc1Head"><h2>Map</h2><small>${cc.places} places</small></div></div>${routeMapArt(id,pins,null,c.name)}${groups.map(([r,a])=>`<div class="tc1Region"><div class="tc1RegionLabel">${esc(r)}</div>${a.map(({d,i})=>{const its=getItems(id,i);return `<button class="tc1Place" data-open-dest="${i}">${photoDiv(id,d.name,'tc1PlacePhoto')}<span class="tc1PlaceCopy"><small>${String(i+1).padStart(2,'0')} · ${esc(stayLabel(d))}</small><h3>${esc(d.name)}</h3><p>${esc(d.context||d.summary||'')}</p></span></button>`}).join('')}</div>`).join('')}`;
 }else if(tab==='places'){
  body=groups.map(([r,a])=>`<div class="tc1Region"><div class="tc1RegionLabel">${esc(r)}</div>${a.map(({d,i})=>{const its=getItems(id,i),must=its.filter(x=>(x.tags||[]).includes('Must Do')||x.tier==='S+'||x.tier==='S').length;return `<button class="tc1Place" data-open-dest="${i}">${photoDiv(id,d.name,'tc1PlacePhoto')}<span class="tc1PlaceCopy"><small>${String(i+1).padStart(2,'0')} · ${esc(stayLabel(d))}</small><h3>${esc(d.name)}</h3><p>${esc(d.context||d.summary||d.orientation?.comeFor||its[0]?.summary||'Open this stop to see the complete experience bank.')}</p><span class="tc1Counts"><span>✦ ${its.length} experiences</span><span>🔥 ${must} priority</span>${status(id,i)}</span></span></button>`}).join('')}</div>`).join('');
 }else{
  const saved=countryEntries(id).filter(x=>x.saved),savedFood=foodSavedEntries(id);body=(saved.length||savedFood.length)?`<div class="tc1GlobalList">${saved.map(globalCard).join('')}${savedFood.map(foodGlobalCard).join('')}</div>`:`<div class="tc1Empty">Nothing saved in ${esc(c.name)} yet. Saving an experience or passport item will place it here without removing it from its destination.</div>`;
 }
 setApp(`<section class="tc1Screen"><div class="tc1CountryHero" style="background-image:url('${esc(img)}')">${topButtons('data-back-main')}<div class="tc1CountryBody"><div class="tc1Scope" style="color:#fff">${FLAGS2[id]||''} Country chapter</div><h1>${esc(c.name.toUpperCase())}</h1><p>${esc(INTRO[id]||c.subtitle||'')}</p><div class="tc1CountryStats"><div class="tc1CountryStat"><strong>${cc.places}</strong><small>Places</small></div><div class="tc1CountryStat"><strong>${cc.experiences}+</strong><small>Experiences</small></div><div class="tc1CountryStat"><strong>${laos?laosNights(state.laos2027?.entry||LAOS_DATES.entry,state.laos2027?.departure||LAOS_DATES.departure):destinations(id).reduce((n,d)=>n+(parseFloat(String(d.stay||0))||0),0)+'+'}</strong><small>Route nights</small></div></div></div></div>${localTabs(countryTabList(id),tab)}${body}${drawer()}</section>`);
 if(laos)wireLaosCountry(tab);
 document.querySelectorAll('[data-local-tab]').forEach(b=>b.onclick=()=>renderCountry(id,b.dataset.localTab));
 document.querySelectorAll('[data-open-dest]').forEach(b=>b.onclick=()=>renderDestination(id,Number(b.dataset.openDest),'overview'));
 wireMekongPoster();
}

function destinationFood(id,i){const its=getItems(id,i);return its.filter(x=>(x.tags||[]).some(t=>/food/i.test(t))||/food/i.test(x.raw?.type||''))}
function destinationDrinks(id,i){const its=getItems(id,i);return its.filter(x=>(x.tags||[]).some(t=>/^(drink|coffee)$/i.test(String(t).trim()))||/^(drink|coffee)$/i.test(String(x.raw?.type||'').trim()))}
function foodPassportItems(id,i){
 const d=destinations(id)[i];if(!d)return[];
 if(id==='vietnam'&&i===0&&typeof SAIGON_FOOD_PASSPORT!=='undefined')return SAIGON_FOOD_PASSPORT;
 try{return window.TC1FoodPassport?.get(id,d.name)||[]}catch(e){return[]}
}
function foodOccurrenceKey(id,i,it){const d=destinations(id)[i];return 'foodpass:'+id+':'+slug(d?.name||String(i))+':'+(it.dishId||it.id)}
function foodTryKey(id,i,it){const d=destinations(id)[i];return 'foodtry:'+id+':'+slug(d?.name||String(i))+':'+(it.dishId||it.id)}
function foodSaved(id,i,it){return !!state.saved?.[foodOccurrenceKey(id,i,it)]}
function foodTriedHere(id,i,it){return !!state.foodTried?.[foodTryKey(id,i,it)]}
function foodTriedAnywhere(it){const suffix=':'+(it.dishId||it.id);return Object.entries(state.foodTried||{}).some(([k,v])=>v&&k.endsWith(suffix))}
function foodSeenEarlier(id,i,it){for(let n=0;n<i;n++)if(foodPassportItems(id,n).some(x=>(x.dishId||x.id)===(it.dishId||it.id)))return true;return false}
function foodPassportStatus(id,i,it){if(foodTriedHere(id,i,it))return['TRIED HERE','tried'];if(foodTriedAnywhere(it))return['ALREADY TRIED','already'];if(foodSeenEarlier(id,i,it))return['STILL MISSING','missing'];return['NEW HERE','new']}
function toggleFoodSaved(id,i,it){state.saved=state.saved||{};const k=foodOccurrenceKey(id,i,it);state.saved[k]=!state.saved[k];save()}
function toggleFoodTried(id,i,it){state.foodTried=state.foodTried||{};const k=foodTryKey(id,i,it);state.foodTried[k]=!state.foodTried[k];save()}
function foodPassportCard(id,i,it){const st=foodPassportStatus(id,i,it),saved=foodSaved(id,i,it),tried=foodTriedHere(id,i,it),photoEligible=id==='vietnam'&&i>=1&&i<=12;return `<article class="tc1Pass tc1FoodPass">${photoEligible?`<div class="tc1PassPhoto vnFallback" data-vnimg="${esc(it.name)}" data-label="${esc(it.name)}"></div>`:''}<div class="tc1PassBody"><div class="tc1FoodStatus ${st[1]}">${st[0]}</div><div class="en">${esc(it.en||'Local / regional dish')}</div><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p><div class="tc1PassMeta">${esc(it.price)} · ${esc(it.when||'Any time')} · ESTIMATE</div><div class="tc1PassBtns"><button class="${saved?'on':''}" data-food-save="${esc(it.dishId||it.id)}">${saved?'♥ SAVED':'♡ SAVE'}</button><button class="${tried?'on':''}" data-food-tried="${esc(it.dishId||it.id)}">${tried?'✓ TRIED HERE':'I TRIED THIS'}</button></div></div></article>`}
function foodSavedEntries(countryId=null){const out=[];for(const c of DATA.countries){if(countryId&&c.id!==countryId)continue;destinations(c.id).forEach((d,i)=>{if(c.id==='vietnam'&&i===0)return;foodPassportItems(c.id,i).forEach(it=>{if(foodSaved(c.id,i,it))out.push({country:c.id,c,d,i,it})})})}return out}
function foodGlobalCard(x){return `<article class="tc1GlobalCard"><small>${FLAGS2[x.country]||''} ${esc(x.c.name)} · ${esc(x.d.name)} · FOOD PASSPORT</small><h3>${esc(x.it.name)}</h3><p>${esc(x.it.desc)} · ${esc(x.it.price)}</p></article>`}
function progress(id,i){const its=getItems(id,i),done=its.filter((it,j)=>hasState('done',id,i,it,j)).length;return {done,total:its.length,pct:its.length?Math.round(done/its.length*100):0}}
function destinationFinished(id,i){const its=getItems(id,i);return !!its.length&&its.every((it,j)=>hasState('done',id,i,it,it.index??j)||hasState('skip',id,i,it,it.index??j))}
function nextJourneyDestination(id,i){
 if(id==='laos'&&window.TCLaos2027){
  const route=window.TCLaos2027.stops.flat().map(([name])=>window.TCLaos2027.placeIndex(name));
  const currentPosition=route.indexOf(i);
  if(currentPosition>=0){
   const next=route.slice(currentPosition+1).find(index=>!destinationFinished(id,index));
   if(next!==undefined)return {id,i:next,c:country(id),d:destinations(id)[next]};
   const onward=destinations('cambodia').findIndex((_,index)=>!destinationFinished('cambodia',index));
   return onward<0?null:{id:'cambodia',i:onward,c:country('cambodia'),d:destinations('cambodia')[onward]};
  }
 }
 const ci=JOURNEY_ORDER.indexOf(id);for(let cix=Math.max(0,ci);cix<JOURNEY_ORDER.length;cix++){const cid=JOURNEY_ORDER[cix],start=cid===id?i+1:0;for(let n=start;n<destinations(cid).length;n++)if(!destinationFinished(cid,n))return {id:cid,i:n,c:country(cid),d:destinations(cid)[n]}}return null}
function planScore(id,i,it){const r=personalRating(id,i,it,it.index);return ratingScore(r)*10+((it.tags||[]).includes('Must Do')||it.tier==='S+'?4:it.tier==='S'?3:it.tier==='A'?2:1)}
function planStateKey(id,i,it){return stableExperienceKey(id,i,it)}
function planState(id,i,it){return state.schedule?.[planStateKey(id,i,it)]||{status:'auto',day:null}}
function setPlanState(id,i,it,val){state.schedule=state.schedule||{};state.schedule[planStateKey(id,i,it)]={...(state.schedule[planStateKey(id,i,it)]||{}),...val};save()}
function planItems(id,i){return getItems(id,i).filter((it,j)=>personalRating(id,i,it,it.index??j)!=='pass'&&!hasState('done',id,i,it,it.index??j)&&!hasState('skip',id,i,it,it.index??j)).sort((a,b)=>planScore(id,i,b)-planScore(id,i,a))}
function scheduleModel(id,i,mode){const all=planItems(id,i),days=mode==='custom'?Math.max(1,Math.ceil(all.length/3)):Number(mode)||2,capacity=mode==='custom'?all.length:days*3,active=all.filter(it=>!['remove','swap'].includes(planState(id,i,it).status)),selected=active.slice(0,capacity),reserve=active.slice(capacity);return {all,days,selected,reserve}}
function scheduleCommand(id,i,j,cmd,mode){const it=getItems(id,i).find(x=>x.index===j);if(!it||(it.raw?.protectedLaos&&['remove','swap'].includes(cmd)))return;const model=scheduleModel(id,i,mode),current=model.selected.findIndex(x=>x.index===j),assigned=planState(id,i,it).day||Math.floor(Math.max(0,current)/3)+1;if(cmd==='keep')setPlanState(id,i,it,{status:'keep'});else if(cmd==='remove')setPlanState(id,i,it,{status:'remove',day:null});else if(cmd==='move')setPlanState(id,i,it,{status:'keep',day:assigned%model.days+1});else if(cmd==='swap'){const replacement=model.reserve[0];setPlanState(id,i,it,{status:'swap',day:null});if(replacement)setPlanState(id,i,replacement,{status:'keep',day:assigned})}}
function scheduleView(id,i,mode='2'){const d=destinations(id)[i],m=scheduleModel(id,i,mode),tabs=[['1','1 DAY'],['2','2 DAYS'],['3','3 DAYS'],['custom','BUILD MY OWN']],byDay=Array.from({length:m.days},()=>[]);m.selected.forEach((it,n)=>{const st=planState(id,i,it),day=Math.max(1,Math.min(m.days,st.day||Math.floor(n/3)+1));byDay[day-1].push(it)});return `<div class="tc1Plan"><div class="tc1PassHead"><h2>Proposed schedule</h2><p>Built from your ratings first, then the locked priority. Adjust it without changing Saved, Done or your ratings.</p></div><div class="tc1PlanModes">${tabs.map(([k,l])=>`<button class="${mode===k?'on':''}" data-plan-mode="${k}">${l}</button>`).join('')}</div>${byDay.map((items,di)=>`<section class="tc1PlanDay"><div class="tc1Scope">DAY ${di+1}</div>${items.length?items.map(it=>{const st=planState(id,i,it);return `<article class="tc1PlanItem"><div><small>${esc((it.tags||[]).slice(0,2).join(' · ')||it.tier||'Experience')}</small><h3>${esc(it.title)}</h3><p>${esc(it.summary)}</p></div><div class="tc1PlanActions"><button class="${st.status==='keep'?'on':''}" data-plan-action="keep" data-plan-exp="${it.index}">KEEP</button><button data-plan-action="swap" data-plan-exp="${it.index}">SWAP</button><button data-plan-action="move" data-plan-exp="${it.index}">MOVE</button><button data-plan-action="remove" data-plan-exp="${it.index}">REMOVE</button></div></article>`}).join(''):'<div class="tc1Empty" style="margin:8px 0">Leave this day open.</div>'}</section>`).join('')}${m.reserve.length?`<div class="tc1PlanReserve"><div class="tc1Scope">RESERVE / SWAP IN</div>${m.reserve.slice(0,6).map(it=>`<div>${esc(it.title)}</div>`).join('')}</div>`:''}</div>`}

function hcmcUi(){state.hcmcDays=state.hcmcDays||{done:{},moved:{},shots:{},index:0,view:'daily'};return state.hcmcDays}
function hcmcDays(){return [
{date:'2027-01-28',title:'Arrive in District 1',place:'District 1',span:'Afternoon',cost:'Free',free:'If the flight is late, keep Bùi Viện and drop the walk.',shots:[],items:[{id:'post',time:'3:00 pm',title:'Central Post Office',note:'First stop. Notre-Dame is next door.'},{id:'notre',time:'4:00 pm',title:'Notre-Dame precinct',note:'Check whether the inside is open.'},{id:'tan-dinh',time:'5:15 pm',title:'Tân Định Church',note:'A short ride from the cathedral.'},{id:'bui-vien',time:'8:00 pm',title:'Bùi Viện',note:'Only if you are not already in bed.'}]},
{date:'2027-01-29',title:'Museums, then the tower',place:'District 3 · Bình Thạnh',span:'Full day',cost:'A$15–25',shots:['The palace facade, once, from the gate.'],items:[{id:'war',time:'9:00 am',title:'War Remnants Museum',note:'Give it the morning. It is a heavy visit.'},{id:'bunker',time:'2:00 pm',title:'Secret Commando bunker',note:'The network and the bunker are one visit.'},{id:'landmark',time:'5:30 pm',title:'Landmark 81',note:'Dusk. One view, then leave.'}]},
{date:'2027-01-30',title:'Discover Chợ Lớn',place:'Districts 5–6',span:'Full day',cost:'A$20–32',free:'Hồ Thị Kỷ is the night. You are already in the district.',shots:['Wide market hall','Temple roof and incense','A hand making the noodles'],items:[{id:'fito',time:'9:30 am',title:'FITO museum',note:'Traditional medicine. This is the must.'},{id:'cholon',time:'11:30 am',title:'Chợ Lớn streets',note:'Stay in District 5.'},{id:'binh-tay',time:'2:00 pm',title:'Bình Tây Market',note:'The wholesale halls.'},{id:'herbal',time:'3:30 pm',title:'Herbal pharmacy street',note:'Same neighbourhood as FITO.'},{id:'ho-thi-ky',time:'7:00 pm',title:'Hồ Thị Kỷ',note:'The flower market after dark.'}]},
{date:'2027-01-31',title:'VinWonders',place:'Quận 9',span:'Full day',cost:'From A$6',free:'Nothing else. The ride back is the evening.',shots:[],items:[{id:'vin',time:'8:30 am',title:'VinWonders Grand Park',note:'Four to six hours inside. Ticket not bought.'}]},
{date:'2027-02-01',title:'Cần Giờ and Rừng Sác',place:'Cần Giờ',span:'Full day',cost:'A$25–40',free:'You will be tired. Do not add a night.',shots:['Mangrove from the boat','The Rừng Sác base, wide'],items:[{id:'can-gio',time:'7:00 am',title:'Cần Giờ',note:'Mangroves, Monkey Island, the waterways and Rừng Sác. One day.'}]},
{date:'2027-02-02',title:'The walking street',place:'District 1',span:'Afternoon into night',cost:'A$19 for the Flyover',shots:['Nguyễn Huệ while the flowers are up'],items:[{id:'books',time:'10:00 am',title:'Book Street',note:'Nguyễn Văn Bình, beside the cathedral.'},{id:'cafe-42',time:'11:30 am',title:'42 Nguyễn Huệ',note:'The café apartment. Same block.'},{id:'ben-thanh',time:'2:00 pm',title:'Bến Thành',note:'One walk through.'},{id:'flyover',time:'3:45 pm',title:'Flyover, Bitexco',note:'Floor 4, 2 Hải Triều. About an hour.'},{id:'nguyen-hue',time:'5:15 pm',title:'Nguyễn Huệ',note:'The flowers are up this week.'},{id:'bus',time:'7:00 pm',title:'Night bus',note:'One circuit is enough.'}]},
{date:'2027-02-03',title:'Last day before the break',place:'District 1',span:'Full day',cost:'A$30–50',shots:['The river from the boat, after dark'],items:[{id:'fish-sauce',time:'10:00 am',title:'Fish-sauce tasting',note:'A short morning.'},{id:'palace',time:'1:30 pm',title:'Reunification Palace',note:'Before the holiday shutdown.'},{id:'jade',time:'3:30 pm',title:'Jade Emperor Pagoda',note:'On the way back.'},{id:'cruise',time:'7:00 pm',title:'Saigon River cruise',note:'The must for this night.'}]},
{date:'2027-02-04',title:'Củ Chi',place:'Củ Chi',span:'Full day',cost:'A$20–35',free:'First day of the Tết break. Whether the site opens is not confirmed.',shots:[],items:[{id:'cu-chi',time:'7:00 am',title:'Củ Chi tunnels',note:'The whole day. The live-fire range is optional and not booked.'}]},
{date:'2027-02-05',title:'Shoot the streets',place:'District 1, then District 4',span:'Morning and night',cost:'A$30 for the bar',free:'The middle of the day is free if District 4 is shut.',shots:['Five frames from the walk','One alley before you leave'],reel:'Only if the morning gives you a sequence.',items:[{id:'photo-walk',time:'7:00 am',title:'Street photography',note:'Cafe Linh, 77 Hàm Nghi. The meeting point can move.'},{id:'d4',time:'12:00 pm',title:'District 4',note:'Only if the family kitchens are open.',eat:1},{id:'skybar',time:'6:30 pm',title:'Chill Skybar',note:'Floor 26, 76A Lê Lai. Tết hours are not confirmed.'}]},
{date:'2027-02-06',title:'Tết',place:'Sài Gòn',span:'The day',cost:'Nothing planned',rest:1,shots:['Empty street at breakfast','Áo dài, if a family is out','An altar, from the street'],reel:'Tết Reel. This is the one.',items:[{id:'tet',time:'Morning',title:'Be in the city',note:'No museum. No ticket. This day cannot be moved.',locked:1}]},
{date:'2027-02-07',title:'One evening out',place:'Wherever the guide confirms',span:'Evening',cost:'Tour price',free:'The day itself is empty.',shots:[],items:[{id:'moto',time:'6:00 pm',title:'Motorbike food tour',note:'Only if a guide confirms the stops are open.',eat:1}]},
{date:'2027-02-08',title:'Water puppets',place:'District 1',span:'Evening',cost:'A$15–25',free:'Nothing in the day. Book the show if you want a seat.',shots:[],items:[{id:'puppet',time:'7:00 pm',title:'Water puppet show',note:'An hour. Opening this week is not confirmed.'}]},
{date:'2027-02-09',title:'Nothing booked',place:'Sài Gòn',span:'Rest',cost:'—',rest:1,shots:[],items:[]},
{date:'2027-02-10',title:'Last day in the city',place:'Sài Gòn',span:'Rest',cost:'—',rest:1,free:'The Mekong does not start before tomorrow.',shots:[],items:[]}
]}
function hcmcMove(id){const days=hcmcDays(),ui=hcmcUi(),home=days.findIndex(d=>d.items.some(it=>it.id===id));if(home<0)return;const cur=ui.moved[id]!=null?ui.moved[id]:home;const nxt=Math.min(days.length-1,cur+1);if(nxt!==cur)ui.moved[id]=nxt}
function hcmcDatedPlan(){
 if(!document.getElementById('hcmcDayCss')){const s=document.createElement('style');s.id='hcmcDayCss';s.textContent='.tc1Day{padding:4px 16px 28px}.tc1DayHead{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:6px}.tc1DayHead button{width:44px;height:44px;border-radius:50%;border:1px solid var(--tc-line);background:var(--tc-paper2);color:var(--tc-ink);font-size:22px}.tc1DayHead button:disabled{opacity:.3}.tc1DayHead p{margin:0;text-align:center;font-size:11px;color:var(--tc-muted)}.tc1DayHead h2{margin:2px 0 0;text-align:center;font:700 26px/1 Georgia,serif}.tc1DayViews{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#171717;border-radius:999px;padding:4px;margin:12px 0}.tc1DayViews button{min-height:40px;border:0;border-radius:999px;background:transparent;color:var(--tc-muted);font-size:12px;font-weight:800}.tc1DayViews button.on{background:#d66a45;color:#fff}.tc1DayHero{height:180px;border-radius:18px;overflow:hidden;position:relative;background:#222 center/cover no-repeat}.tc1DayCard{background:var(--tc-paper2);border:1px solid var(--tc-line);border-radius:18px;overflow:hidden}.tc1DayCard h3{font:700 30px/1 Georgia,serif;margin:14px 16px 0}.tc1DayMeta{display:flex;flex-wrap:wrap;gap:8px 12px;margin:8px 16px 14px;font-size:12px;color:var(--tc-muted)}.tc1DayBlock{border-top:1px solid var(--tc-line);padding:14px 16px}.tc1DayBlock h4{margin:0 0 10px;font-size:15px}.tc1DayItem{display:flex;gap:10px;margin:0 0 14px}.tc1DayItem b{display:block;font-size:15px}.tc1DayItem p{margin:3px 0 0;font-size:12px;line-height:1.35;color:var(--tc-muted)}.tc1DayWhen{min-width:52px;height:52px;padding:0 6px;border-radius:12px;background:#1c1c1c;display:grid;place-items:center;font-size:10px;font-weight:800;flex:none;text-align:center;line-height:1.1}.tc1DayRow{display:flex;gap:8px;align-items:center;margin-top:8px}.tc1DayRow button{min-height:40px;border-radius:999px;border:0;padding:0 12px;font-size:13px;font-weight:800}.tc1DayTick{background:#1c1c1c;color:var(--tc-muted)}.tc1DayTick.on{background:#243f36;color:#e8f3ee}.tc1DayMove{background:transparent;color:var(--tc-orange)}.tc1DayLock{font-size:11px;font-weight:800;color:var(--tc-mustard)}.tc1DayList{display:flex;flex-direction:column;gap:8px}.tc1DayList button{text-align:left;border:0;background:var(--tc-paper2);color:var(--tc-ink);border-radius:14px;padding:12px;min-height:52px}.tc1DayList button.on{background:#1c1c1c}.tc1DayList small{display:block;color:var(--tc-muted);font-size:12px;margin-top:2px}.tc1DayShot{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;border:0;background:transparent;color:var(--tc-ink);text-align:left;font-size:14px}.tc1DayShot i{width:18px;height:18px;border:1px solid var(--tc-line);border-radius:50%;display:inline-block;flex:none}.tc1DayShot.on{color:var(--tc-muted);text-decoration:line-through}.tc1DayShot.on i{background:#243f36}';document.head.appendChild(s)}
 const days=hcmcDays(),ui=hcmcUi(),i=Math.max(0,Math.min(days.length-1,ui.index||0)),view=ui.view||'daily',day=days[i];
 const months={ '01':'Jan','02':'Feb' };
 const photo={'2027-01-28':'Notre-Dame Cathedral Basilica of Saigon','2027-01-29':'War Remnants Museum','2027-01-30':'Binh Tay Market','2027-01-31':'Landmark 81','2027-02-01':'Can Gio Biosphere Reserve','2027-02-02':'Nguyen Hue Walking Street','2027-02-03':'Saigon River','2027-02-04':'Cu Chi tunnels','2027-02-05':'District 1 Ho Chi Minh City','2027-02-06':'Tet Ho Chi Minh City','2027-02-07':'Saigon street food','2027-02-08':'Vietnamese water puppetry','2027-02-09':'Bitexco Financial Tower','2027-02-10':'Ho Chi Minh City'}[day.date]||day.title;
 const label=new Date(day.date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const head=`<div class="tc1Day"><div class="tc1DayHead"><button type="button" data-hcmc-shift="-1" ${i===0?'disabled':''} aria-label="Previous day">‹</button><div><p>${esc(label)}</p><h2>Day ${i+1} of Saigon</h2></div><button type="button" data-hcmc-shift="1" ${i===days.length-1?'disabled':''} aria-label="Next day">›</button></div><div class="tc1DayViews">${[['daily','Daily'],['overview','Overview'],['content','Content']].map(([k,l])=>`<button type="button" data-hcmc-view="${k}" class="${view===k?'on':''}">${l}</button>`).join('')}</div>`;
 if(view==='overview')return head+`<p class="tc1Context">Fourteen days, 28 Jan to 10 Feb. Tap a day. Tết cannot leave 6 Feb.</p><div class="tc1DayList">${days.map((d,n)=>`<button type="button" data-hcmc-pick="${n}" class="${n===i?'on':''}">${esc(d.date.slice(8))} ${months[d.date.slice(5,7)]}<b style="display:block;font:700 18px Georgia,serif">${esc(d.title)}</b><small>${esc(d.place)}</small></button>`).join('')}</div><p class="tc1Context">Every must is already on a day.</p></div>`;
 if(view==='content'){const shots=day.shots||[];return head+`<article class="tc1DayCard"><div class="tc1DayBlock"><h3 style="margin:0 0 8px">${esc(day.title)}</h3>${shots.length?shots.map(s=>{const k=day.date+':'+s,on=!!ui.shots[k];return `<button type="button" class="tc1DayShot ${on?'on':''}" data-hcmc-shot="${esc(k)}"><i></i>${esc(s)}</button>`}).join(''):'<p class="tc1Context">Nothing to shoot today. The day is for being there.</p>'}<p class="tc1Context">${esc(day.reel||'No reel today.')}</p></div></article></div>`}
 const here=days.flatMap((d,n)=>d.items.filter(it=>(ui.moved[it.id]!=null?ui.moved[it.id]:n)===i).map(it=>({...it,home:n})));
 const items=here.length?here.map(it=>{const on=!!ui.done[it.id];return `<div class="tc1DayItem"><div class="tc1DayWhen">${esc(it.time.replace(':00 ',''))}</div><div><p style="margin:0;font-size:11px;color:var(--tc-muted)">${esc(it.time)}</p><b>${esc(it.title)}</b><p>${esc(it.note)}</p><div class="tc1DayRow"><button type="button" class="tc1DayTick ${on?'on':''}" data-hcmc-done="${esc(it.id)}">${on?'✓ ':''}${it.eat?'Tried':'Visited'}</button>${it.locked?'<span class="tc1DayLock">Protected</span>':`<button type="button" class="tc1DayMove" data-hcmc-move="${esc(it.id)}">Move</button>`}</div></div></div>`}).join(''):'<p class="tc1Context">Nothing is booked. The musts stay on their own days.</p>';
 return head+`<article class="tc1DayCard"><div class="tc1DayHero vnFallback" data-vnimg="${esc(photo)}" data-label="${esc(day.title)}"></div><h3>${esc(day.title)}</h3><div class="tc1DayMeta"><span>${esc(day.place)}</span><span>${esc(day.span)}</span><span>${esc(day.cost)}</span></div><div class="tc1DayBlock"><h4>Today's experiences</h4>${items}</div>${day.free?`<div class="tc1DayBlock"><h4>The rest of the day</h4><p class="tc1Context">${esc(day.free)}</p></div>`:''}</article></div>`;
}

function destinationTabs(id,i){return [['overview','OVERVIEW'],['plan','PLAN'],['experiences','EXPERIENCES'],['food','FOOD & DRINK'],['map','MAP']]}
function stayLabel(d){const s=String(d?.stay||d?.days||'Flexible');return s==='1'?'1 day/night':s==='Flexible'?'Flexible stay':s+' days/nights'}

async function renderDestination(id,i,tab='overview',filter='All',passType='food'){
 await readyCountry(id);V.country=id;V.dest=i;V.destTab=tab;V.filter=filter;V.passType=passType;V.last='destination';window.TC1BrowseDest=destinations(id)[i]?.name||'';const c=country(id),d=destinations(id)[i];if(!d)return renderCountry(id,'places');const its=getItems(id,i),p=progress(id,i),foods=foodPassportItems(id,i),drinks=id==='vietnam'&&i===0&&typeof SAIGON_DRINK_PASSPORT!=='undefined'?SAIGON_DRINK_PASSPORT:destinationDrinks(id,i),must=its.filter(x=>(x.tags||[]).includes('Must Do')||x.tier==='S+'||x.tier==='S'),miss=(must.length?must:its).filter((it,j)=>!hasState('done',id,i,it,it.index??j)&&!hasState('skip',id,i,it,it.index??j)).slice(0,3),next=nextJourneyDestination(id,i);
 let body='';
 if(tab==='overview'){
  const o=d.orientation||{},available=its.filter((it,j)=>!hasState('done',id,i,it,it.index??j)&&!hasState('skip',id,i,it,it.index??j)),canonicalScore=x=>((x.tags||[]).includes('Must Do')?3:x.tier==='S+'?3:x.tier==='S'?2:1),ranked=[...available].filter(x=>personalRating(id,i,x,x.index)!=='pass').sort((a,b)=>ratingScore(personalRating(id,i,b,b.index))-ratingScore(personalRating(id,i,a,a.index))||canonicalScore(b)-canonicalScore(a)),spotlight=ranked.slice(0,3);
  const spot=(it,large=false)=>{if(!it)return'';const j=it.index??its.indexOf(it),photo=(window.TC1RaterPhoto?.(id,d,it)||it.photo||''),tag=esc((it.tags||[]).slice(0,2).join(' · ')||it.tier||'Experience'),summary=esc(it.summary||'Open for the details, timing and what makes this worth doing.');return large?`<button class="tc1Feature tc1SpotlightHero ${id==='vietnam'&&!photo?'vnFallback':''}" data-open-exp="${j}" ${photo?`style="background-image:url('${esc(photo)}')"`:(id==='vietnam'?`data-vnimg="${esc(it.title)}" data-label="${esc(it.title)}"`:`data-label="${esc(it.title)}"`)}><span><small>${tag}</small><b>${esc(it.title)}</b><em>${summary}</em></span></button>`:`<button class="tc1SpotlightCard ${id==='vietnam'&&!photo?'vnFallback':(!photo?'tc1TextOnly':'')}" data-open-exp="${j}" data-label="${esc(it.title)}" ${photo?`style="background-image:url('${esc(photo)}')"`:(id==='vietnam'?`data-vnimg="${esc(it.title)}"`:'')}><span><small>${tag}</small><b>${esc(it.title)}</b></span></button>`};
  body=`<div class="tc1DestOverview tc1ExperienceFirst"><div class="tc1Head tc1ExperienceHead"><div><div class="tc1Scope">THE EXPERIENCES</div><h2>Do these first</h2></div><small>${p.done}/${p.total} complete</small></div>${spotlight.length?`${spot(spotlight[0],true)}${spotlight.length>1?`<div class="tc1SpotlightGrid">${spotlight.slice(1).map(x=>spot(x)).join('')}</div>`:''}`:'<div class="tc1Empty" style="margin:0">Everything in your current priority set is complete or skipped.</div>'}<button class="tc1RateAll" data-rate-deck><span><b>Rate these experiences</b><small>Swipe through them one by one — your ratings set the priorities</small></span><span>→</span></button><button class="tc1ExploreAll" data-dest-tab="experiences"><span><b>Explore all ${its.length} experiences</b><small>Must do · local life · history · unique</small></span><span>→</span></button><div class="tc1Progress tc1OverviewProgress"><div class="tc1ProgressTop"><span>Trip progress</span><span>${p.pct}%</span></div><div class="tc1Bar"><i style="width:${p.pct}%"></i></div></div><div class="tc1PassportSection"><div class="tc1Head"><h2>Food & drink passport</h2><small>Keep tasting</small></div><div class="tc1ModuleGrid tc1PassportModules"><button class="tc1Module" data-dest-tab="food" data-pass="food"><strong>${foods.length}</strong><small>Food</small></button><button class="tc1Module" data-dest-tab="food" data-pass="drink"><strong>${drinks.length}</strong><small>Drinks</small></button></div></div>${next?`<button class="tc1Next" data-next-dest><span><small>Next unfinished · ${esc(next.c.name)}</small><b>${esc(next.d.name)}</b></span><span style="font-size:26px">→</span></button>`:''}</div>`;
 }else if(tab==='experiences')body=experienceList(id,i,filter);
 else if(tab==='food')body=passportView(id,i,passType);
 else if(tab==='plan')body=/ho chi minh/i.test(d.name)?hcmcDatedPlan():scheduleView(id,i,V.planMode);
 else body=mapView(id,i);
 const attrs=id==='vietnam'?`${heroAttrs(id,d.name,'tc1DestHero')}`:`class="tc1DestHero"`;
 setApp(`<section class="tc1Screen"><div ${attrs}>${topButtons(`data-back-country="${id}"`)}<div class="tc1DestBody"><div class="tc1Eyebrow">${FLAGS2[id]||''} ${esc(c.name)} · ${String(i+1).padStart(2,'0')}</div><h1>${esc(d.name.toUpperCase())}</h1><div class="tc1DestMeta">${esc(stayLabel(d))} · ${its.length} experiences</div>${!isCurrent(id,i)?'<button class="tc1HereButton" data-set-here>I\'M HERE NOW</button>':'<button class="tc1HereButton current" disabled>✓ YOU ARE HERE</button>'}</div></div>${localTabs(destinationTabs(id,i),tab)}${body}${drawer()}</section>`);
 document.querySelector('[data-back-country]').onclick=()=>renderCountry(id,'places');
 const sh=document.querySelector('[data-set-here]');if(sh)sh.onclick=()=>{setCurrentLocation(id,i);renderDestination(id,i,tab,filter,passType)};
 document.querySelectorAll('[data-local-tab]').forEach(b=>b.onclick=()=>renderDestination(id,i,b.dataset.localTab,'All',b.dataset.localTab==='food'?passType:'food'));
 document.querySelectorAll('[data-dest-tab]').forEach(b=>b.onclick=()=>renderDestination(id,i,b.dataset.destTab,'All',b.dataset.pass||'food'));
document.querySelectorAll('[data-rate-deck]').forEach(b=>b.onclick=()=>renderRatingDeck(id,i));
 document.querySelectorAll('[data-open-exp]').forEach(b=>b.onclick=()=>renderDetail(id,i,Number(b.dataset.openExp)));
 document.querySelectorAll('[data-plan-mode]').forEach(b=>b.onclick=()=>{V.planMode=b.dataset.planMode;renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-hcmc-shift]').forEach(b=>b.onclick=()=>{const ui=hcmcUi();ui.index=Math.max(0,Math.min(hcmcDays().length-1,(ui.index||0)+Number(b.dataset.hcmcShift)));ui.view='daily';save();renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-hcmc-view]').forEach(b=>b.onclick=()=>{hcmcUi().view=b.dataset.hcmcView;save();renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-hcmc-pick]').forEach(b=>b.onclick=()=>{const ui=hcmcUi();ui.index=Number(b.dataset.hcmcPick);ui.view='daily';save();renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-hcmc-done]').forEach(b=>b.onclick=()=>{const ui=hcmcUi();ui.done[b.dataset.hcmcDone]=!ui.done[b.dataset.hcmcDone];save();renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-hcmc-move]').forEach(b=>b.onclick=()=>{hcmcMove(b.dataset.hcmcMove);save();renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-hcmc-shot]').forEach(b=>b.onclick=()=>{const ui=hcmcUi();ui.shots[b.dataset.hcmcShot]=!ui.shots[b.dataset.hcmcShot];save();renderDestination(id,i,'plan',filter,passType)});
 document.querySelectorAll('[data-plan-action]').forEach(b=>b.onclick=()=>{scheduleCommand(id,i,Number(b.dataset.planExp),b.dataset.planAction,V.planMode);renderDestination(id,i,'plan',filter,passType)});
 const nx=document.querySelector('[data-next-dest]');if(nx&&next)nx.onclick=()=>renderDestination(next.id,next.i,'overview');
 wireExperienceActions(id,i,tab,filter,passType);
 wirePassport(id,i,passType);
 document.querySelectorAll('[data-neighbour]').forEach(b=>b.onclick=()=>renderDestination(id,Number(b.dataset.neighbour),'map'));
 wireMekongPoster();
}
function ratingFacts(it){
 const r=it?.raw||{};
 const facts=[['TIME','◷',it?.time||r.time||r.duration||'Flexible'],['INDICATIVE COST','◉',it?.cost||r.cost||'Check locally'],['BOOKING','▣',it?.booking||r.booking||'Usually flexible']];
 return `<div class="tc1RateFacts">${facts.map(([a,icon,b])=>`<div><span class="tc1RateFactIcon">${icon}</span><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>`;
}
async function renderRatingDeck(id,i,pos=0){
 await readyCountry(id);const c=country(id),d=destinations(id)[i],its=getItems(id,i);if(!d||!its.length)return renderDestination(id,i,'experiences');V.last='rater';
 const counts={must:0,keen:0,maybe:0,pass:0,unrated:0};its.forEach((x,n)=>{const r=personalRating(id,i,x,x.index??n);if(r&&counts[r]!==undefined)counts[r]++;else counts.unrated++});
 if(pos>=its.length){
  setApp(`<section class="tc1Screen tc1RaterScreen">${topButtons(`data-back-rater="${id}:${i}"`)}<div class="tc1RaterSummary"><div class="tc1Scope">${esc(d.name)} · priorities</div><h1>Ratings complete.</h1><p>Your choices now drive the experience spotlights and proposed schedule. Nothing was deleted or marked Done/Skipped.</p><div class="tc1RatingSummaryGrid"><div><b>${counts.must}</b><small>CAN'T MISS</small></div><div><b>${counts.keen}</b><small>KEEN</small></div><div><b>${counts.maybe}</b><small>MAYBE</small></div><div><b>${counts.pass}</b><small>PASS</small></div></div><button class="tc1RatePrimary" data-rate-review>REVIEW AGAIN</button><button class="tc1RateSecondary" data-rate-back>BACK TO ${esc(d.name.toUpperCase())}</button></div>${drawer()}</section>`);
  document.querySelector('[data-back-rater]').onclick=()=>renderDestination(id,i,'overview');document.querySelector('[data-rate-review]').onclick=()=>renderRatingDeck(id,i,0);document.querySelector('[data-rate-back]').onclick=()=>renderDestination(id,i,'overview');return;
 }
 pos=Math.max(0,Math.min(pos,its.length-1));const it=its[pos],j=it.index??pos,r=personalRating(id,i,it,j),rated=its.length-counts.unrated;
 const directPhoto=typeof window.TC1RaterPhoto==='function'?window.TC1RaterPhoto(id,d,it):'';
 const showPhoto=!!directPhoto||!!window.TC1_EXPERIENCE_PHOTO_COMPLETE?.[id];
 const photo=showPhoto?(directPhoto?`<div class="tc1RatePhoto tc1RatePhotoDirect" style="background-image:url('${esc(directPhoto)}')" data-direct-photo="true"></div>`:`<div class="tc1RatePhoto ${id==='vietnam'?'vnFallback':''}" ${id==='vietnam'?`data-vnimg="${esc(it.title)}" data-label="${esc(it.title)}"`:''}></div>`):'';
 const area=it.area||d.name;
 setApp(`<section class="tc1Screen tc1RaterScreen">${topButtons(`data-back-rater="${id}:${i}"`)}<div class="tc1RaterHead"><div><div class="tc1Scope">RATE · ${esc(d.name)}</div><h1>How does this sound?</h1></div><small>${rated}/${its.length} rated</small></div><div class="tc1RateProgress"><i style="width:${Math.round((rated/its.length)*100)}%"></i></div><div class="tc1RateStage"><article class="tc1RateCard" data-rate-card>${photo}<div class="tc1RateCopy"><div class="tc1RateMeta"><div class="tc1Tags">${(it.tags||[]).slice(0,3).map(t=>`<i>${esc(t)}</i>`).join('')}</div><div class="tc1RateArea"><b>📍</b>${esc(area)}</div></div><h2>${esc(it.title)}</h2><p>${esc(it.summary||'Open the full experience later for practical details.')}</p>${it.action?`<div class="tc1RateAction"><small>WHAT YOU'LL ACTUALLY DO</small><p>${esc(it.action)}</p></div>`:''}${ratingFacts(it)}${r?`<div class="tc1CurrentRating ${r}">${RATING_LABELS[r]}</div>`:'<div class="tc1CurrentRating unrated">Not rated yet</div>'}</div></article></div><div class="tc1RatingButtons"><button data-rate-value="must" class="${r==='must'?'on':''}"><b>🔥</b><span>CAN'T MISS</span></button><button data-rate-value="keen" class="${r==='keen'?'on':''}"><b>👍</b><span>KEEN</span></button><button data-rate-value="maybe" class="${r==='maybe'?'on':''}"><b>🤔</b><span>MAYBE</span></button><button data-rate-value="pass" class="${r==='pass'?'on':''}"><b>×</b><span>PASS</span></button></div><div class="tc1RateNav"><button data-rate-prev ${pos===0?'disabled':''}>← PREV</button><button data-rate-later>RATE LATER</button><button data-rate-next>NEXT →</button></div>${drawer()}</section>`);
 const back=document.querySelector('[data-back-rater]');if(back)back.onclick=()=>renderDestination(id,i,'overview');
 document.querySelectorAll('[data-rate-value]').forEach(b=>b.onclick=()=>{setPersonalRating(id,i,it,j,b.dataset.rateValue);renderRatingDeck(id,i,pos+1)});
 const prev=document.querySelector('[data-rate-prev]');if(prev)prev.onclick=()=>renderRatingDeck(id,i,Math.max(0,pos-1));
 const next=document.querySelector('[data-rate-next]');if(next)next.onclick=()=>renderRatingDeck(id,i,pos+1);
 const later=document.querySelector('[data-rate-later]');if(later)later.onclick=()=>renderRatingDeck(id,i,pos+1);
 const card=document.querySelector('[data-rate-card]');if(card){let x0=null;card.addEventListener('touchstart',e=>{x0=e.changedTouches?.[0]?.clientX??null},{passive:true});card.addEventListener('touchend',e=>{if(x0===null)return;const x1=e.changedTouches?.[0]?.clientX??x0,dx=x1-x0;x0=null;if(Math.abs(dx)<55)return;if(dx<0)renderRatingDeck(id,i,pos+1);else if(pos>0)renderRatingDeck(id,i,pos-1)},{passive:true})}
}

function experienceListFacts(it){const r=it?.raw||{};const time=it?.time||r.time||r.duration||'Flexible',cost=it?.cost||r.cost||'Check locally',booking=it?.booking||r.booking||'Usually flexible';return `<div class="tc1ExpMeta"><span>${esc(time)}</span><span>${esc(cost)}</span><span>${esc(booking)}</span></div>`}
function experienceList(id,i,filter){let its=getItems(id,i);const filters=['All','Must Do','Food','Drink','History','Culture','Local Life','Book Ahead','Saved','Done','Skipped'];if(filter==='Saved')its=its.filter((it,j)=>hasState('saved',id,i,it,it.index??j));else if(filter==='Done')its=its.filter((it,j)=>hasState('done',id,i,it,it.index??j));else if(filter==='Skipped')its=its.filter((it,j)=>hasState('skip',id,i,it,it.index??j));else if(filter==='Book Ahead')its=its.filter(it=>isBookAhead(it));else if(filter!=='All')its=its.filter(it=>(it.tags||[]).some(t=>String(t).toLowerCase()===filter.toLowerCase())||(filter==='Must Do'&&(it.tier==='S+'||it.tier==='S'))||(filter==='Drink'&&(it.tags||[]).some(t=>/drink|coffee/i.test(t))));return `<button class="tc1RateAll tc1RateListLaunch" data-rate-deck><span><b>Rate ${getItems(id,i).length} experiences</b><small>One card at a time · ratings drive your destination priorities</small></span><span>→</span></button><div class="tc1FilterLabel">FILTER EXPERIENCES</div><div class="tc1Filters">${filters.map(f=>`<button class="tc1Filter ${f===filter?'on':''}" data-filter="${esc(f)}">${esc(f).toUpperCase()}</button>`).join('')}</div><div class="tc1ExpList">${its.length?its.map(it=>{const j=it.index;return `<article class="tc1Exp">${it.photo?`<div class="tc1ExpPhoto tc1ExpPhotoDirect" style="background-image:url('${esc(it.photo)}')"></div>`:photoDiv(id,it.title,'tc1ExpPhoto')}<div class="tc1ExpCopy"><div class="tc1Tags">${(it.tags||[]).map(t=>`<i>${esc(t)}</i>`).join('')}</div><h3>${esc(it.title)}</h3>${ratingBadge(id,i,it,j)}<p>${esc(it.summary||'Open for the saved context and practical details.')}</p>${experienceListFacts(it)}${it.flags?.length?`<div class="tc1Flags">${it.flags.map(f=>`<span>${esc(f)}</span>`).join('')}</div>`:''}<div class="tc1Actions"><button class="${hasState('saved',id,i,it,j)?'on':''}" data-save-exp="${j}">${hasState('saved',id,i,it,j)?'♥ SAVED':'♡ SAVE'}</button><button class="${hasState('done',id,i,it,j)?'on':''}" data-done-exp="${j}">${hasState('done',id,i,it,j)?'✓ DONE':'DONE'}</button><button class="${hasState('skip',id,i,it,j)?'on':''}" data-skip-exp="${j}">${hasState('skip',id,i,it,j)?'SKIPPED':'SKIP'}</button><button class="detail" data-open-exp="${j}">DETAILS →</button></div></div></article>`}).join(''):`<div class="tc1Empty">No matching experiences in this destination.</div>`}</div>`}
function wireExperienceActions(id,i,tab,filter,passType){
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>renderDestination(id,i,'experiences',b.dataset.filter,passType));
 document.querySelectorAll('[data-save-exp]').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.saveExp),it=getItems(id,i).find(x=>x.index===j);if(it){toggleSaved(id,i,it,j);renderDestination(id,i,tab,filter,passType)}});
 document.querySelectorAll('[data-done-exp]').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.doneExp),it=getItems(id,i).find(x=>x.index===j);if(it){toggleDone(id,i,it,j);renderDestination(id,i,tab,filter,passType)}});
 document.querySelectorAll('[data-skip-exp]').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.skipExp),it=getItems(id,i).find(x=>x.index===j);if(it){toggleSkip(id,i,it,j);renderDestination(id,i,tab,filter,passType)}});
}
function passportView(id,i,type){
 if(id==='vietnam'&&i===0&&typeof SAIGON_FOOD_PASSPORT!=='undefined'&&typeof SAIGON_DRINK_PASSPORT!=='undefined'){
  const arr=type==='drink'?SAIGON_DRINK_PASSPORT:SAIGON_FOOD_PASSPORT;const done=arr.filter(x=>typeof passTried==='function'&&passTried(type,x.id)).length;return `<div class="tc1PassHead"><h2>${type==='drink'?'Coffee & Drink':'Saigon Food'} Passport</h2><p>${done} / ${arr.length} tried · your original curated ${arr.length}-item collection is preserved.</p></div><div class="tc1PassSwitcher"><button class="${type==='food'?'on':''}" data-pass-type="food">FOOD · ${SAIGON_FOOD_PASSPORT.length}</button><button class="${type==='drink'?'on':''}" data-pass-type="drink">DRINKS · ${SAIGON_DRINK_PASSPORT.length}</button></div><div class="tc1PassGrid">${arr.map(x=>{const tried=typeof passTried==='function'&&passTried(type,x.id),saved=!!(state.saved&&state.saved['passport-'+type+'-'+x.id]);return `<article class="tc1Pass"><div class="tc1PassPhoto vnFallback" data-vnimg="${esc(x.name)}" data-label="${esc(x.name)}"></div><div class="tc1PassBody"><div class="en">${esc(x.en)}</div><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p><div class="tc1PassMeta">${esc(x.price)} · ${esc(x.when)}</div>${tried?'<div class="tc1Stamp">✓ TRIED IN SAIGON</div>':''}<div class="tc1PassBtns"><button class="${saved?'on':''}" data-pass-save="${esc(x.id)}">${saved?'♥ SAVED':'♡ SAVE'}</button><button class="${tried?'on':''}" data-pass-tried="${esc(x.id)}">${tried?'✓ TRIED':'I TRIED THIS'}</button></div></div></article>`}).join('')}</div>`;
 }
 const food=foodPassportItems(id,i),drink=destinationDrinks(id,i);
 if(type==='food')return `<div class="tc1PassHead"><h2>Food Passport</h2><p>${food.length} local or regional dishes selected for ${esc(destinations(id)[i]?.name||'this stop')}. Costs are planning estimates in AUD.</p></div><div class="tc1PassSwitcher"><button class="on" data-pass-type="food">FOOD · ${food.length}</button><button data-pass-type="drink">DRINKS · ${drink.length}</button></div><div class="tc1PassGrid tc1FoodPassGrid${id==='vietnam'&&i>=1&&i<=12?' tc1ReferenceFoodGrid':''}">${food.map(it=>foodPassportCard(id,i,it)).join('')}</div>`;
 const arr=drink;return `<div class="tc1PassHead"><h2>Drink Passport</h2><p>${arr.length?arr.length+' destination-specific drink or coffee experiences from the experience bank.':'No separate drink passport has been curated here yet. The food passport remains complete.'}</p></div><div class="tc1PassSwitcher"><button data-pass-type="food">FOOD · ${food.length}</button><button class="on" data-pass-type="drink">DRINKS · ${drink.length}</button></div>${arr.length?`<div class="tc1ExpList">${arr.map(it=>{const j=it.index;return `<article class="tc1Exp">${it.photo?`<div class="tc1ExpPhoto tc1ExpPhotoDirect" style="background-image:url('${esc(it.photo)}')"></div>`:photoDiv(id,it.title,'tc1ExpPhoto')}<div class="tc1ExpCopy"><h3>${esc(it.title)}</h3><p>${esc(it.summary)}</p><div class="tc1Actions"><button class="${hasState('saved',id,i,it,j)?'on':''}" data-save-exp="${j}">${hasState('saved',id,i,it,j)?'♥ SAVED':'♡ SAVE'}</button><button class="${hasState('done',id,i,it,j)?'on':''}" data-done-exp="${j}">${hasState('done',id,i,it,j)?'✓ TRIED':'MARK TRIED'}</button><button class="detail" data-open-exp="${j}">DETAILS →</button></div></div></article>`}).join('')}</div>`:'<div class="tc1Empty">No separate drink items here yet. This does not affect the destination food passport.</div>'}`;
}
function wirePassport(id,i,type){
 document.querySelectorAll('[data-pass-type]').forEach(b=>b.onclick=()=>renderDestination(id,i,'food','All',b.dataset.passType));
 document.querySelectorAll('[data-pass-tried]').forEach(b=>b.onclick=()=>{if(typeof togglePass==='function'){togglePass(type,b.dataset.passTried);renderDestination(id,i,'food','All',type)}});
 document.querySelectorAll('[data-pass-save]').forEach(b=>b.onclick=()=>{state.saved=state.saved||{};const k='passport-'+type+'-'+b.dataset.passSave;state.saved[k]=!state.saved[k];save();renderDestination(id,i,'food','All',type)});
 document.querySelectorAll('[data-food-tried]').forEach(b=>b.onclick=()=>{const it=foodPassportItems(id,i).find(x=>(x.dishId||x.id)===b.dataset.foodTried);if(it){toggleFoodTried(id,i,it);renderDestination(id,i,'food','All','food')}});
 document.querySelectorAll('[data-food-save]').forEach(b=>b.onclick=()=>{const it=foodPassportItems(id,i).find(x=>(x.dishId||x.id)===b.dataset.foodSave);if(it){toggleFoodSaved(id,i,it);renderDestination(id,i,'food','All','food')}});
}
function mapView(id,i){const ds=destinations(id),prev=ds[i-1],next=ds[i+1],d=ds[i],pins=countryPins(id);return `<div class="tc1MapPanel">${routeMapArt(id,pins,d.name,d.name)}<div class="tc1MapCard"><div class="tc1Scope" style="color:#fff">Route context</div><h2>${esc(d.name)}</h2><p>Looking at the map does not change where you are.</p><div class="tc1MapNeighbours">${prev?`<button data-neighbour="${i-1}">← ${esc(prev.name)}</button>`:''}<button disabled>● ${esc(d.name)}</button>${next?`<button data-neighbour="${i+1}">${esc(next.name)} →</button>`:''}</div></div></div>`}
function hcmExtra(title){try{if(typeof HCMC30==='undefined')return null;const n=slug(title);return HCMC30.find(x=>slug(x.title)===n||n.includes(slug(x.title))||slug(x.title).includes(n))||null}catch(e){return null}}
async function renderDetail(id,i,j){await readyCountry(id);const d=destinations(id)[i],it=getItems(id,i).find(x=>x.index===j);if(!it)return renderDestination(id,i,'experiences');V.last='detail';const extra=id==='vietnam'&&i===0?hcmExtra(it.title):null,raw=it.raw||{},facts=[['Priority',it.tier||'Saved'],['Booking',it.booking||raw.booking||it.flags?.join(' · ')||'Usually flexible'],['Time',it.time||extra?.time||raw.time||raw.duration||'Flexible'],['Indicative cost',it.cost||extra?.cost||raw.cost||'Check locally'],['Best time',it.best||extra?.best||raw.best||'Depends on conditions'],['Content value',raw.content||'Optional']];const attrs='class="tc1DetailHero tc1DetailTextHero"';setApp(`<section class="tc1Screen"><div ${attrs}>${topButtons(`data-back-dest="${id}:${i}"`)}<div class="tc1DetailTitle"><div class="tc1Scope" style="color:#fff">${esc(d.name)} · ${esc((it.tags||[]).slice(0,2).join(' · ')||it.tier||'Experience')}</div><h1>${esc(it.title)}</h1><p>${esc(it.summary||'')}</p></div></div><div class="tc1DetailBody"><div class="tc1DetailBlock"><h2>Why go</h2><p>${esc(it.why||it.summary||d.context||d.summary||'This experience is part of the saved destination bank.')}</p></div>${it.action?`<div class="tc1DetailBlock"><h2>What you'll actually do</h2><p>${esc(it.action)}</p></div>`:''}${extra?.do?.length?`<div class="tc1DetailBlock"><h2>Do</h2><ul>${extra.do.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}<div class="tc1DetailBlock"><h2>Good to know</h2><div class="tc1FactGrid">${facts.map(([a,b])=>`<div class="tc1Fact"><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}</div></div>${d.context?``:''}<div class="tc1DetailActions"><button class="save" data-detail-save>${hasState('saved',id,i,it,j)?'♥ SAVED':'♡ SAVE'}</button><button class="done" data-detail-done>${hasState('done',id,i,it,j)?'✓ COMPLETED':'MARK COMPLETE'}</button></div></div>${drawer()}</section>`);document.querySelector('[data-back-dest]').onclick=()=>renderDestination(id,i,'experiences');document.querySelector('[data-detail-save]').onclick=()=>{toggleSaved(id,i,it,j);renderDetail(id,i,j)};document.querySelector('[data-detail-done]').onclick=()=>{toggleDone(id,i,it,j);renderDetail(id,i,j)};}

function countryEntries(id){const out=[];destinations(id).forEach((d,i)=>getItems(id,i).forEach((it,j)=>{const idx=it.index??j;out.push({country:id,c:country(id),d,i,it,j:idx,saved:hasState('saved',id,i,it,idx),done:hasState('done',id,i,it,idx),skip:hasState('skip',id,i,it,idx),book:isBookAhead(it)})}));return out}
function allEntries(){let a=[];DATA.countries.forEach(c=>a=a.concat(countryEntries(c.id)));return a}
function isBookAhead(it){const s=[...(it.flags||[]),it.raw?.booking||''].join(' ');return /BOOK AHEAD|advance booking|seasonal booking|fixed|pass\/guide|vet operator|book weather|plan transport|verify border/i.test(s)}
const BOOK_STATES=['Not started','Enquired','Booked','Paid','Confirmed'];
function bookStatus(x){const k=stableExperienceKey(x.country,x.i,x.it);return state.bookStatus?.[k]||'Not started'}
function cycleBookStatus(x){state.bookStatus=state.bookStatus||{};const k=stableExperienceKey(x.country,x.i,x.it),now=bookStatus(x),n=(BOOK_STATES.indexOf(now)+1)%BOOK_STATES.length;state.bookStatus[k]=BOOK_STATES[n];save()}
function bookCard(x){const st=bookStatus(x);return `<article class="tc1GlobalCard"><small>${FLAGS2[x.country]||''} ${esc(x.c.name)} · ${esc(x.d.name)}</small><h3>${esc(x.it.title)}</h3><p>${esc(x.it.summary||'')}</p><button class="tc1BookStatus" data-book-key="${esc(stableExperienceKey(x.country,x.i,x.it))}"><small>STATUS</small><b>${esc(st)} →</b></button></article>`}
function globalCard(x){return `<article class="tc1GlobalCard"><small>${FLAGS2[x.country]||''} ${esc(x.c.name)} · ${esc(x.d.name)}</small><h3>${esc(x.it.title)}</h3><p>${esc(x.it.summary||x.it.flags?.join(' · ')||'Saved experience')}</p></article>`}
async function renderGlobalSaved(){await readyCountry('vietnam');const a=allEntries().filter(x=>x.saved),foods=foodSavedEntries();let pass=[];try{if(typeof SAIGON_FOOD_PASSPORT!=='undefined')SAIGON_FOOD_PASSPORT.forEach(x=>{if(state.saved?.['passport-food-'+x.id])pass.push({type:'Food Passport',x})});if(typeof SAIGON_DRINK_PASSPORT!=='undefined')SAIGON_DRINK_PASSPORT.forEach(x=>{if(state.saved?.['passport-drink-'+x.id])pass.push({type:'Drink Passport',x})})}catch(e){}setApp(`<section class="tc1Screen"><div class="tc1GlobalHead"><button class="tc1Round" data-global-back>←</button><div class="tc1Scope" style="color:#fff;margin-top:18px">Global collection</div><h1>Saved</h1><p>Everything you saved across the whole journey.</p></div><div class="tc1GlobalList">${a.map(globalCard).join('')}${foods.map(foodGlobalCard).join('')}${pass.map(p=>`<article class="tc1GlobalCard"><small>🇻🇳 Saigon · ${esc(p.type)}</small><h3>${esc(p.x.name)}</h3><p>${esc(p.x.en)} · ${esc(p.x.desc)}</p></article>`).join('')}${!a.length&&!foods.length&&!pass.length?'<div class="tc1Empty" style="margin:0">Nothing saved yet.</div>':''}</div>${drawer()}</section>`);document.querySelector('[data-global-back]').onclick=restoreContext;}
async function renderBookAhead(){await readyCountry('vietnam');const a=allEntries().filter(x=>x.book&&!x.done&&!x.skip);setApp(`<section class="tc1Screen"><div class="tc1GlobalHead"><button class="tc1Round" data-global-back>←</button><div class="tc1Scope" style="color:#fff;margin-top:18px">Lead-time workflow</div><h1>Book Ahead</h1><p>Track each booking from first enquiry through confirmation.</p></div><div class="tc1GlobalList">${a.length?a.map(bookCard).join(''):'<div class="tc1Empty" style="margin:0">No outstanding Book Ahead items in the current content bank.</div>'}</div>${drawer()}</section>`);document.querySelector('[data-global-back]').onclick=restoreContext;document.querySelectorAll('[data-book-key]').forEach(b=>b.onclick=()=>{const x=a.find(v=>stableExperienceKey(v.country,v.i,v.it)===b.dataset.bookKey);if(x){cycleBookStatus(x);renderBookAhead()}});}
async function renderDontMiss(){await readyCountry('vietnam');const a=allEntries().filter(x=>!x.done&&!x.skip&&(x.it.tier==='S+'||x.it.tier==='S')&&personalRating(x.country,x.i,x.it,x.j)!=='pass').sort((a,b)=>planScore(b.country,b.i,b.it)-planScore(a.country,a.i,a.it));setApp(`<section class="tc1Screen"><div class="tc1GlobalHead"><button class="tc1Round" data-global-back>←</button><div class="tc1Scope" style="color:#fff;margin-top:18px">FOMO CONTROL</div><h1>Don't Miss</h1><p>${a.length} high-priority unfinished experiences remain. Passed, Done and Skipped items stay out of this list.</p></div><div class="tc1GlobalList">${DATA.constraints.map(x=>`<article class="tc1GlobalCard tc1Constraint"><small>FIXED COMMITMENT · ${esc(x.date)}</small><h3>${esc(x.label)}</h3></article>`).join('')}${a.slice(0,80).map(globalCard).join('')}</div>${drawer()}</section>`);document.querySelector('[data-global-back]').onclick=restoreContext;}
async function renderJourney(){await readyCountry('vietnam');const cur=current();setApp(`<section class="tc1Screen"><div class="tc1GlobalHead"><button class="tc1Round" data-global-back>←</button><div class="tc1Scope" style="color:#fff;margin-top:18px">Whole year</div><h1>Journey</h1><p>One timeline. Countries remain chapters; destinations remain inside them.</p></div><div class="tc1GlobalList">${DATA.constraints.map(x=>`<article class="tc1GlobalCard tc1Constraint"><small>FIXED COMMITMENT · ${esc(x.date)}</small><h3>${esc(x.label)}</h3></article>`).join('')}${JOURNEY_ORDER.map(cid=>{const c=country(cid);return `<article class="tc1GlobalCard"><small>${FLAGS2[c.id]||''} ${esc(COUNTRY_DATES[c.id]||'2027')}</small><h3>${esc(c.name)}</h3><p>${destinations(c.id).map((d,i)=>`${isCurrent(c.id,i)?'●':'○'} ${d.name}`).join(' · ')}</p></article>`}).join('')}</div>${drawer()}</section>`);document.querySelector('[data-global-back]').onclick=restoreContext;}
function restoreContext(){if(V.last==='detail'&&V.country!=null&&V.dest!=null)return renderDestination(V.country,V.dest,'experiences');if(V.country!=null&&V.dest!=null)return renderDestination(V.country,V.dest,V.destTab,V.filter,V.passType);if(V.country)return renderCountry(V.country,V.countryTab);renderMain()}

/* compatibility entry points: old app actions enter the V1 shell rather than legacy screens */
window.tc1Main=renderMain;window.tc1Country=renderCountry;window.tc1Destination=renderDestination;
window.landing=renderMain;
window.countrySelector=renderMain;
window.destinationSelector=function(id){return renderCountry(id,'places')};
window.home=function(){const x=current();return x?renderDestination(x.id,x.i,'overview'):renderMain()};
window.doHere=function(){const x=current();return x?renderDestination(x.id,x.i,'experiences'):renderMain()};
window.goNext=function(){const x=current();if(!x)return renderMain();const n=nextJourneyDestination(x.id,x.i);return n?renderDestination(n.id,n.i,'overview'):renderJourney()};
window.dontMiss=renderDontMiss;

/* Shell owns first paint, but underlying data/state stays untouched. */
setTimeout(()=>renderMain(),0);
})();
