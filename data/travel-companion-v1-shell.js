/* Travel Companion V1 — hybrid navigation shell.
   Reuses every canonical DATA destination/experience and Vietnam live bank.
   Browsing NEVER changes state.here; only the explicit I'M HERE NOW action does. */
(()=>{
'use strict';
if(window.__TC_V1_SHELL__)return;window.__TC_V1_SHELL__=true;

const V={country:null,dest:null,countryTab:'overview',destTab:'overview',filter:'All',passType:'food',planMode:'2',last:'main'};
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
 if(laos&&tab==='route')body=laosRoute();
 else if(laos&&tab==='adventure')body=laosAdventure();
 else if(laos&&tab==='prep')body=laosPrep();
 else if(laos&&tab==='food')body=`<div class="tc1Section"><h2>Laos Food &amp; Drink Passport</h2><p>Record dishes against the destination shown on each card.</p>${laosFoodEntries().map(({i,it})=>`<div><p>${esc(destinations(id)[i].name)}</p>${foodPassportCard(id,i,it)}</div>`).join('')}</div>`;
 else if(tab==='overview'){
  body=`<div class="tc1Section"><div class="tc1Head"><h2>Your ${esc(c.name)}</h2><small>${esc(COUNTRY_DATES[id]||'2027')}</small></div><p class="tc1Context">${esc(INTRO[id]||c.subtitle||'')}</p>${laos?'<button class="btn primary" data-local-tab="route">Open provisional itinerary · 4 protected experiences</button>':''}<div class="tc1RouteCard"><div class="tc1Scope" style="color:#fff">Route story</div><h3>${groups.length} route ${groups.length===1?'chapter':'chapters'}</h3><div class="tc1RouteLine">${groups.map(([r])=>`<div class="tc1RouteStop">${esc(r)}</div>`).join('')}</div></div></div>`;
 }else if(tab==='route'){
  body=`<div class="tc1Section"><div class="tc1Head"><h2>Route</h2><small>${cc.places} places</small></div></div>${groups.map(([r,a])=>`<div class="tc1Region"><div class="tc1RegionLabel">${esc(r)}</div><div class="tc1RouteCard" style="margin:0 0 14px"><div class="tc1RouteLine">${a.map(({d,i})=>`<div class="tc1RouteStop"><b>${String(i+1).padStart(2,'0')} · ${esc(d.name)}</b><br><small>${esc(stayLabel(d))}</small></div>`).join('')}</div></div></div>`).join('')}`;
 }else if(tab==='places'){
  body=groups.map(([r,a])=>`<div class="tc1Region"><div class="tc1RegionLabel">${esc(r)}</div>${a.map(({d,i})=>{const its=getItems(id,i),must=its.filter(x=>(x.tags||[]).includes('Must Do')||x.tier==='S+'||x.tier==='S').length;return `<button class="tc1Place" data-open-dest="${i}">${photoDiv(id,d.name,'tc1PlacePhoto')}<span class="tc1PlaceCopy"><small>${String(i+1).padStart(2,'0')} · ${esc(stayLabel(d))}</small><h3>${esc(d.name)}</h3><p>${esc(d.context||d.summary||d.orientation?.comeFor||its[0]?.summary||'Open this stop to see the complete experience bank.')}</p><span class="tc1Counts"><span>✦ ${its.length} experiences</span><span>🔥 ${must} priority</span>${status(id,i)}</span></span></button>`}).join('')}</div>`).join('');
 }else{
  const saved=countryEntries(id).filter(x=>x.saved),savedFood=foodSavedEntries(id);body=(saved.length||savedFood.length)?`<div class="tc1GlobalList">${saved.map(globalCard).join('')}${savedFood.map(foodGlobalCard).join('')}</div>`:`<div class="tc1Empty">Nothing saved in ${esc(c.name)} yet. Saving an experience or passport item will place it here without removing it from its destination.</div>`;
 }
 setApp(`<section class="tc1Screen"><div class="tc1CountryHero" style="background-image:url('${esc(img)}')">${topButtons('data-back-main')}<div class="tc1CountryBody"><div class="tc1Scope" style="color:#fff">${FLAGS2[id]||''} Country chapter</div><h1>${esc(c.name.toUpperCase())}</h1><p>${esc(INTRO[id]||c.subtitle||'')}</p><div class="tc1CountryStats"><div class="tc1CountryStat"><strong>${cc.places}</strong><small>Places</small></div><div class="tc1CountryStat"><strong>${cc.experiences}+</strong><small>Experiences</small></div><div class="tc1CountryStat"><strong>${laos?laosNights(state.laos2027?.entry||LAOS_DATES.entry,state.laos2027?.departure||LAOS_DATES.departure):destinations(id).reduce((n,d)=>n+(parseFloat(String(d.stay||0))||0),0)+'+'}</strong><small>Route nights</small></div></div></div></div>${localTabs([['overview','OVERVIEW'],['route','ROUTE'],['places',laos?'EXPERIENCE BANK':'PLACES'],...(laos?[['adventure','ADVENTURE PASSPORT'],['food','FOOD PASSPORT'],['prep','PREPARATION']]:[]),['saved','SAVED']],tab)}${body}${drawer()}</section>`);
 if(laos)wireLaosCountry(tab);
 document.querySelectorAll('[data-local-tab]').forEach(b=>b.onclick=()=>renderCountry(id,b.dataset.localTab));
 document.querySelectorAll('[data-open-dest]').forEach(b=>b.onclick=()=>renderDestination(id,Number(b.dataset.openDest),'overview'));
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
function destinationTabs(id,i){return [['overview','OVERVIEW'],['experiences','EXPERIENCES'],['food','FOOD & DRINK'],['plan','PLAN'],['map','MAP']]}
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
 else if(tab==='plan')body=scheduleView(id,i,V.planMode);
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
 document.querySelectorAll('[data-plan-action]').forEach(b=>b.onclick=()=>{scheduleCommand(id,i,Number(b.dataset.planExp),b.dataset.planAction,V.planMode);renderDestination(id,i,'plan',filter,passType)});
 const nx=document.querySelector('[data-next-dest]');if(nx&&next)nx.onclick=()=>renderDestination(next.id,next.i,'overview');
 wireExperienceActions(id,i,tab,filter,passType);
 wirePassport(id,i,passType);
 document.querySelectorAll('[data-neighbour]').forEach(b=>b.onclick=()=>renderDestination(id,Number(b.dataset.neighbour),'map'));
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
 document.querySelectorAll('[data-rate-value]').forEach(b=>b.onclick=()=>{setPersonalRating(id,i,it,j,b.dataset.rateValue);renderRatingDeck(id,i,pos)});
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
function mapView(id,i){const ds=destinations(id),prev=ds[i-1],next=ds[i+1],d=ds[i];return `<div class="tc1MapPanel"><div class="tc1MapCard"><div class="tc1Scope" style="color:#fff">Route context</div><h2>${esc(d.name)}</h2><p>The redesigned map tab keeps geography contextual. Browsing this page does not change your current location.</p><div class="tc1MapNeighbours">${prev?`<button data-neighbour="${i-1}">← ${esc(prev.name)}</button>`:''}<button disabled>● ${esc(d.name)}</button>${next?`<button data-neighbour="${i+1}">${esc(next.name)} →</button>`:''}</div></div></div>`}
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

/* V2: context-first navigation. All experience and food keys remain canonical. */
const T2={tab:'today',filter:'Must-do',scope:null,limit:4,loop:0};
const t2Style=document.createElement('style');
t2Style.textContent='.t2{padding:16px 0 92px;max-width:720px;margin:auto}.t2 h1{font:800 32px/1.1 Manrope,Arial,sans-serif;margin:8px 0 12px}.t2 h2{font:800 20px Manrope,Arial,sans-serif;margin:20px 0 10px}.t2 p{line-height:1.45}.t2 small{color:var(--muted)}.t2 .card{margin:8px 0}.t2 button{min-height:44px;cursor:pointer}.t2nav{position:fixed;inset:auto 0 0;z-index:90;background:#fffaf1;border-top:1px solid #d8cebd;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:4px 6px max(8px,env(safe-area-inset-bottom));box-shadow:0 -4px 18px #0001}.t2nav button{border:0;background:none;color:#47564f;min-height:52px;font:600 11px Inter,Arial,sans-serif;border-radius:10px}.t2nav button[aria-current=page]{color:#10372f;background:#e6e0d4}.t2nav span{display:block;font-size:20px;margin-bottom:3px}.t2hero{background:#10372f;color:white;border-radius:18px;padding:18px}.t2hero small{color:#f0dcb5}.t2row{display:flex;align-items:center;justify-content:space-between;gap:8px}.t2item{width:100%;display:grid;grid-template-columns:88px 1fr;gap:12px;text-align:left;border:1px solid #d8cebd;background:#fffaf1;border-radius:14px;margin:8px 0;padding:8px;color:#18221f}.t2photo{min-height:88px;border-radius:9px;background:#e4ddcf;object-fit:cover;width:88px;height:100%}.t2item b{display:block;font-size:16px;margin:4px 0}.t2item small{display:block;font-size:12px;line-height:1.4}.t2chips{display:flex;gap:6px;overflow:auto;padding:4px 0 8px}.t2chips button{white-space:nowrap;border:1px solid #d8cebd;background:#fffaf1;border-radius:99px;padding:8px 13px}.t2chips .on{background:#10372f;color:white}.t2 details summary{cursor:pointer;font-weight:700;padding:8px 0;min-height:44px}.t2 details[open] summary{margin-bottom:8px}.t2 .btn{width:100%;text-align:left}.t2 .warn{background:#fff4dd}.t2 select{margin:6px 0}.t2 .card input[type=number],.t2 .card input[type=text],.t2 .card input[type=date]{width:100%;padding:10px;border:1px solid #d8cebd;border-radius:8px;margin:4px 0 8px}.t2 .t2muted{color:#68726e;font-size:13px}';
document.head.appendChild(t2Style);

const t3Style=document.createElement('style');
t3Style.textContent='.t3 [hidden],.t2 [hidden]{display:none!important}.t3hero{position:relative;min-height:190px;border-radius:19px;background:#10372f center/cover;color:white;display:flex;align-items:flex-end;overflow:hidden;margin:8px 0}.t3hero .t3copy{width:100%;padding:18px;background:linear-gradient(transparent,#102d27e8);padding-top:48px}.t3hero h1{margin:4px 0;font-size:32px}.t3hero small{color:#fff}.t3hero p{margin:4px 0 0}.t3bar{display:flex;justify-content:space-between;align-items:center;gap:8px}.t3bar h2{margin:14px 0 8px}.t3link{background:none;border:0;color:#10372f;text-decoration:underline;font-size:13px;font-weight:700;padding:4px}.t3grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.t3tile{padding:0!important;overflow:hidden;border:1px solid #d8cebd;background:#fffaf1;border-radius:14px;text-align:left;color:#18221f}.t3visual{display:block;aspect-ratio:4/3;width:100%;object-fit:cover;background:#e4ddcf center/cover}.t3fallback{display:grid;place-items:center;text-align:center;color:#68726e;font-size:11px;background:#e6e0d5}.t3tile .t3info{padding:10px}.t3tile b{display:block;line-height:1.25;font-size:15px;margin:5px 0}.t3tile small{font-size:11px;line-height:1.4;display:block}.t3alert{border-left:3px solid #c86b3d;padding:10px 12px;background:#fff4dd;border-radius:10px;margin:8px 0;font-size:13px}.t3alert p{margin:5px 0}.t3next{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px;border-radius:12px;background:#e6e0d5;margin:10px 0}.t3next p{margin:4px 0}.t3next button{width:auto!important;white-space:nowrap}.t3detailimg{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:15px;background:#e6e0d5 center/cover}.t3facts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.t3facts div{background:#e8e1d5;border-radius:10px;padding:10px}.t3facts b{display:block;margin-top:4px;font-size:14px}.t3actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t3actions button{text-align:center!important;margin:0}.t3section{margin:8px 0;background:#fffaf1;border:1px solid #d8cebd;border-radius:12px;padding:8px 12px}.t3section summary{display:flex;align-items:center;justify-content:space-between;list-style:none}.t3section summary:after{content:"+";font-size:18px;color:#68726e}.t3section[open] summary:after{content:"−"}.t3section p{font-size:14px;line-height:1.55}.t3head{margin:4px 0 12px}.t3head h1{margin:0}.t3compact .t2item{grid-template-columns:74px 1fr;padding:7px;gap:10px}.t3compact .t2photo{width:74px;height:74px;min-height:74px}.t3compact .t2item small{font-size:11px}.t3compact .t2item b{font-size:14px;margin:3px 0}.t3map{height:235px;border-radius:14px;background:#e4ddcf;overflow:hidden}.t3noimg{background:#e4ddcf;display:grid;place-items:center;color:#68726e;font-size:11px;text-align:center}.t3hero.t3noimg{display:flex;background:#10372f;color:white}.t3hero.t3noimg .t3copy{background:none;padding-top:18px}.t3toggle{display:flex;gap:5px}.t3toggle button{flex:1;border:1px solid #d8cebd;background:#fffaf1;border-radius:10px;color:#18221f;font-weight:700;font-size:12px}.t3toggle button.on{background:#10372f;color:white}.t3sticky{position:sticky;top:0;background:var(--bg);z-index:4;padding:4px 0}.t3selector{margin:6px 0}.t3selector summary{font-size:14px}.t3section ul{padding-left:20px}.t3section .btn{margin:4px 0}';
document.head.appendChild(t3Style);
function t3Photo(x,it){const raw=it?.raw||{};if(it)return window.TC1RaterPhoto?.(x.id,x.d,it)||it.photo||raw.photo||'';return x.d.photo||x.d.image||window.VN_PHOTO_MANIFEST?.[x.d.name]?.local||(x.id==='vietnam'&&typeof window.destLocalPhoto==='function'?window.destLocalPhoto(x.d.name):'')||''}
function t3Visual(x,it,cls){const photo=t3Photo(x,it);return photo?'<img class="'+cls+'" loading="lazy" alt="" src="'+esc(photo)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div hidden class="'+cls+' t3fallback">Photo unavailable</div>':x.id==='vietnam'?'<div class="'+cls+' vnFallback t3fallback" data-vnimg="'+esc(it?.title||x.d.name)+'" data-label="'+esc(it?.title||x.d.name)+'"></div>':'<div class="'+cls+' t3fallback">Photo to verify</div>'}
function t3Tile(x,it){const raw=it.raw||{};return '<button class="t3tile" data-t2exp="'+it.index+'">'+t3Visual(x,it,'t3visual')+'<div class="t3info"><small>'+esc(t2Priority(x,it))+'</small><b>'+esc(it.title)+'</b><small>'+esc(it.time||raw.time||raw.duration||'Time to check')+' · '+esc(it.cost||raw.cost||'Cost to check')+'</small></div></button>'}
function t3DateText(day){if(!day)return '';return new Date(day+'T12:00:00').toLocaleDateString('en-AU',{day:'numeric',month:'short'})}
function t3Stay(x){const day=t2Date(),key=x.id+':'+slug(x.d.name),manual=state.t3Stays?.[key];if(x.id==='laos'&&/luang prabang/i.test(x.d.name))return {arrival:'2027-04-10',departure:'2027-04-21',protected:true};return manual||null}
function t3StayText(x){const s=t3Stay(x),day=t2Date();if(!s)return esc(stayLabel(x.d));const start=Date.parse(s.arrival),end=Date.parse(s.departure),now=Date.parse(day);if(now>=start&&now<end)return 'Day '+(Math.floor((now-start)/86400000)+1)+' of '+Math.round((end-start)/86400000)+' · '+Math.round((end-now)/86400000)+' nights remaining';return t3DateText(s.arrival)+' – '+t3DateText(s.departure)+' · '+(s.protected?'protected':'planned')}
function t3Hero(x){const p=t3Photo(x,null),attrs=p?'style="background-image:url(&quot;'+esc(p)+'&quot;)"':x.id==='vietnam'?'data-vnimg="'+esc(x.d.name)+'" data-label="'+esc(x.d.name)+'"':'';return '<div class="t3hero '+(!p&&x.id==='vietnam'?'vnFallback':'')+'" '+attrs+'><div class="t3copy"><small>'+esc(x.c.name)+' · '+esc(x.source||'Planning preview')+'</small><h1>'+esc(x.d.name)+'</h1><p>'+t3StayText(x)+'</p></div></div>'}
function t3Context(){const x=current();if(x)return {...x,source:'Current location'};const day=t2Date();if(day>='2027-04-10'&&day<'2027-04-21'&&window.TCLaos2027){const i=window.TCLaos2027.festivalIndex;return{id:'laos',i,c:country('laos'),d:destinations('laos')[i],source:'Planned location'}}for(const c of DATA.countries){for(let i=0;i<destinations(c.id).length;i++){const d=destinations(c.id)[i],s=state.t3Stays?.[c.id+':'+slug(d.name)];if(s&&day>=s.arrival&&day<s.departure)return{id:c.id,i,c,d,source:'Planned location'}}}return null}
function t3DateOptions(x){const s=t3Stay(x);return '<details class="t3section"><summary>Location and stay dates</summary>'+t2Button('I am here now','here')+(s?.protected?'<p>10–21 April 2027 · protected festival window.</p>':'<form id="t3stay"><label>Arrival <input type="date" name="arrival" required value="'+esc(s?.arrival||'')+'"></label><label>Departure <input type="date" name="departure" required value="'+esc(s?.departure||'')+'"></label><button class="btn">Save planned dates</button><p id="t3stayerror" role="status"></p></form>')+'</details>'}
function t3WireStay(x){t2Wire({here:()=>{setCurrentLocation(x.id,x.i);T2.scope=null;t2Render('today')}});const f=document.getElementById('t3stay');if(f)f.onsubmit=e=>{e.preventDefault();const a=f.elements.arrival.value,b=f.elements.departure.value;if(a>=b){document.getElementById('t3stayerror').textContent='Departure must follow arrival.';return}const key=x.id+':'+slug(x.d.name);state.t3Stays=state.t3Stays||{};if(Object.entries(state.t3Stays).some(([k,s])=>k!==key&&a<s.departure&&b>s.arrival)||!(x.id==='laos'&&/luang prabang/i.test(x.d.name))&&a<'2027-04-21'&&b>'2027-04-10'){document.getElementById('t3stayerror').textContent='These dates overlap another stay or the protected Lao New Year window.';return}state.t3Stays[key]={arrival:a,departure:b};save();t2Render(T2.tab)}}
function t3Alert(x,it){const parts=[];if(it?.raw?.protectedLaos)parts.push('Protected experience');if(it&&isBookAhead(it))parts.push('Check advance booking');if(x.id==='laos'&&/cave|trek|motorbike|loop|safari|zipline|kayak/i.test(it?.title||''))parts.push('Verify access, conditions and insurance before going');if(it?.flags?.some(f=>/UXO|border|safety/i.test(f)))parts.push(...it.flags.filter(f=>/UXO|border|safety/i.test(f)));return parts.length?'<div class="t3alert"><b>Before you go</b><p>'+esc([...new Set(parts)].join(' · '))+'</p></div>':''}
function t3Section(title,body){return '<details class="t3section"><summary>'+esc(title)+'</summary>'+body+'</details>'}

function t2Nav(){
 let el=document.getElementById('t2nav');
 if(!el){el=document.createElement('div');el.id='t2nav';el.className='t2nav';el.setAttribute('role','navigation');el.setAttribute('aria-label','Primary navigation');document.body.appendChild(el)}
 el.innerHTML=[['today','⌂','Today'],['route','⌖','Route'],['explore','✦','Explore'],['passport','▤','Passport'],['manage','▣','Manage']].map(([id,ic,label])=>'<button data-t2tab="'+id+'" '+(T2.tab===id?'aria-current="page"':'')+'><span aria-hidden="true">'+ic+'</span>'+label+'</button>').join('');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{T2.limit=4;t2Render(b.dataset.t2tab)});
}
function t2Date(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function t2Context(){const x=current();if(x)return {...x,source:'Your selected location'};const day=t2Date();if(day>='2027-04-10'&&day<'2027-04-21'&&window.TCLaos2027){const i=window.TCLaos2027.festivalIndex;return {id:'laos',i,c:country('laos'),d:destinations('laos')[i],source:'Planned location · not confirmed'}}return null}
function t2Browse(){if(T2.scope){const [id,n]=T2.scope.split(':');const i=Number(n),d=destinations(id)[i];if(d)return{id,i,c:country(id),d}}return t3Context()||{id:'vietnam',i:0,c:country('vietnam'),d:destinations('vietnam')[0]}}
function t2Heading(title,sub){return '<div class="t2row"><small>TRAVEL COMPANION · ASIA 2027</small></div><h1>'+esc(title)+'</h1>'+(sub?'<p class="t2muted">'+esc(sub)+'</p>':'')}
function t2Page(html){setApp('<section class="t2">'+html+'</section>');t2Nav();window.scrollTo(0,0)}
function t2Button(label,action){return '<button class="btn wide" data-t2act="'+esc(action)+'">'+esc(label)+'</button>'}
function t2Wire(actions){document.querySelectorAll('[data-t2act]').forEach(b=>{if(actions[b.dataset.t2act])b.onclick=()=>actions[b.dataset.t2act]()})}
function t2Priority(x,it){const j=it.index;const personal=personalRating(x.id,x.i,it,j);return it.raw?.protectedLaos?'Essential · protected':personal?RATING_LABELS[personal]:it.tier||'Optional'}
function t2Must(it){return !!it.raw?.protectedLaos||/^S/.test(it.tier||'')||(it.tags||[]).includes('Must Do')}
function t2List(x){return getItems(x.id,x.i).filter(it=>!hasState('done',x.id,x.i,it,it.index)&&(!hasState('skip',x.id,x.i,it,it.index)||it.raw?.protectedLaos)&&(personalRating(x.id,x.i,it,it.index)!=='pass'||it.raw?.protectedLaos)).sort((a,b)=>Number(!!b.raw?.protectedLaos)-Number(!!a.raw?.protectedLaos)||planScore(x.id,x.i,b)-planScore(x.id,x.i,a))}
function t2Card(x,it){
 const raw=it.raw||{},photo=window.TC1RaterPhoto?.(x.id,x.d,it)||it.photo||raw.photo||'';
 const picture=photo?'<img class="t2photo" alt="" loading="lazy" src="'+esc(photo)+'">':x.id==='vietnam'?'<div class="t2photo vnFallback" data-vnimg="'+esc(it.title)+'" data-label="'+esc(it.title)+'"></div>':'<div class="t2photo" aria-label="Photograph unavailable"></div>';
 return '<button class="t2item" data-t2exp="'+it.index+'">'+picture+'<div><small>'+esc(t2Priority(x,it))+'</small><b>'+esc(it.title)+'</b><small>'+esc(it.time||raw.time||raw.duration||'Duration to check')+' · '+esc(it.cost||raw.cost||'Cost to check')+'</small></div></button>';
}
function t2Warnings(x){if(!x||x.id!=='laos')return '';return '<div class="card warn"><b>Safety and access</b><p>Stay on cleared routes in UXO areas. Avoid unsafe alcohol; confirm licence, insurance and conditions before riding or adventure activities.</p><a href="https://www.smartraveller.gov.au/destinations/asia/laos" target="_blank" rel="noopener">Current Australian travel advice</a></div>'}
function t2Detail(x,j){
 const it=getItems(x.id,x.i).find(a=>a.index===j);if(!it)return;const r=it.raw||{},extra=x.id==='vietnam'&&x.i===0?hcmExtra(it.title):null;const time=it.time||extra?.time||r.time||r.duration||'To verify',cost=it.cost||extra?.cost||r.cost||'To verify',booking=it.booking||r.booking||'Check locally';
 const facts='<div class="t3facts"><div><small>Duration</small><b>'+esc(time)+'</b></div><div><small>Indicative cost</small><b>'+esc(cost)+'</b></div><div><small>Priority</small><b>'+esc(t2Priority(x,it))+'</b></div><div><small>Booking</small><b>'+esc(booking)+'</b></div></div>';
 const para=v=>v?'<p>'+esc(v)+'</p>':'';
 t2Page('<button class="t3link" data-t2act="back">← '+esc(T2.tab==='today'?'Today':'Explore')+'</button>'+t3Visual(x,it,'t3detailimg')+'<div class="t3head"><small>'+esc(x.d.name)+'</small><h1>'+esc(it.title)+'</h1></div>'+para(it.summary)+facts+t3Alert(x,it)+'<div class="t3actions">'+t2Button(hasState('saved',x.id,x.i,it,j)?'♥ Saved':'♡ Save','save')+t2Button(hasState('done',x.id,x.i,it,j)?'✓ Completed':'Mark complete','done')+'</div>'+t3Section('What makes it special',para(it.why||it.summary||x.d.context||x.d.summary||'More details to verify.')+para(it.action)+(extra?.do?.length?'<ul>'+extra.do.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':''))+t3Section('Getting there',para(r.transport||it.transport||'Local transport and exact location to verify.')+'<a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(it.title+' '+x.d.name+' '+x.c.name)+'" target="_blank" rel="noopener">Search on maps</a>')+t3Section('Booking and logistics',para(booking)+para(it.best||extra?.best||r.best||'Check opening times and seasonal conditions.')+para(r.content||''))+t3Section('Safety and preparation',para((it.flags||[]).join(' · '))+t2Warnings(x)+para(r.safety||'Check applicable local conditions and insurance.'))+t2Button('Back to '+T2.tab,'back'));
 t2Wire({save:()=>{toggleSaved(x.id,x.i,it,j);t2Detail(x,j)},done:()=>{toggleDone(x.id,x.i,it,j);t2Detail(x,j)},back:()=>t2Render(T2.tab)});
}
function t2BindCards(x){document.querySelectorAll('[data-t2exp]').forEach(b=>b.onclick=()=>t2Detail(x,Number(b.dataset.t2exp)))}
function t2Selector(x){return '<details class="t3section t3selector" '+(T2.scope?'open':'')+'><summary>Browse another destination</summary><label>Country<select id="t2country">'+DATA.countries.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===x.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label><label>Destination<select id="t2dest">'+destinations(x.id).map((d,i)=>'<option value="'+i+'" '+(i===x.i?'selected':'')+'>'+esc(d.name)+'</option>').join('')+'</select></label>'+ '</details>'}
function t2WireSelector(x){const c=document.getElementById('t2country'),d=document.getElementById('t2dest');if(!c||!d)return;c.onchange=()=>{T2.scope=c.value+':0';T2.limit=4;T2.filter='Must-do';t2Render('explore')};d.onchange=()=>{T2.scope=c.value+':'+d.value;T2.limit=4;t2Render('explore')};t2Wire({here:()=>{setCurrentLocation(x.id,x.i);T2.scope=null;t2Render('today')}})}
function t2Today(){
 const x=t3Context(),day=t2Date(),left=Math.ceil((Date.parse('2027-04-14')-Date.parse(day))/86400000);
 const upcoming=left>=0&&left<=30?'<div class="t3alert"><b>Pi Mai Lao · '+(left===0?'today':left+' days away')+'</b><p>10–21 April protected · official programme pending.</p></div>':day>='2027-04-15'&&day<='2027-04-16'?'<div class="t3alert"><b>Pi Mai Lao celebrations today</b><p>Check the local programme.</p></div>':'';
 if(!x){const d=destinations('vietnam')[0],p={id:'vietnam',i:0,c:country('vietnam'),d,source:'First planned destination'};t2Page('<div class="t3head"><small>TRAVEL COMPANION · PRE-DEPARTURE</small><h1>Today</h1></div>'+t3Hero(p)+'<div class="t3next"><div><small>NEXT DEPARTURE</small><b style="display:block">28 January 2027</b></div>'+t2Button('Route','route')+'</div>'+upcoming+'<div class="t3bar"><h2>First stop inspiration</h2><button class="t3link" data-t2act="explore">Explore</button></div><div class="t3compact">'+t2List(p).slice(0,3).map(it=>t2Card(p,it)).join('')+'</div><div class="t3alert"><b>Plan ahead</b><p>Luang Prabang 10–21 April · protect Lao New Year.</p></div>'+t2Button('Review bookings','book'));t2BindCards(p);t2Wire({route:()=>t2Render('route'),explore:()=>{T2.scope='vietnam:0';t2Render('explore')},book:()=>t2Render('manage')});return}
 const n=nextJourneyDestination(x.id,x.i),items=t2List(x).slice(0,3),books=countryEntries(x.id).filter(e=>e.i===x.i&&e.book&&!e.done&&!e.skip&&!['Confirmed','Paid'].includes(bookStatus(e))).slice(0,2),s=n?t3Stay(n):null;
 t2Page('<div class="t3head"><small>'+esc(new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'}))+'</small><h1>Today</h1></div>'+t3Hero(x)+upcoming+(books.length?'<div class="t3alert"><b>Booking attention</b><p>'+esc(books.map(e=>e.it.title+' · '+bookStatus(e)).join(' / '))+'</p><button class="t3link" data-t2act="book">Manage bookings</button></div>':'')+(n?'<div class="t3next"><div><small>NEXT STOP</small><b style="display:block">'+esc(n.d.name)+'</b><small>'+esc(s?t3DateText(s.arrival):'Date to confirm')+'</small></div>'+t2Button('Route','route')+'</div>':'')+'<div class="t3bar"><h2>What to do here</h2><button class="t3link" data-t2act="explore">Explore all</button></div><div class="t3compact">'+(items.length?items.map(it=>t2Card(x,it)).join(''):'<div class="card">No unfinished recommendations.</div>')+'</div>'+t3DateOptions(x)+t3Section('Local safety and travel advice',t2Warnings(x)||'<p>Check current official travel advice and local conditions before departure.</p>'));
 t2BindCards(x);t2Wire({explore:()=>{T2.scope=x.id+':'+x.i;t2Render('explore')},route:()=>t2Render('route'),book:()=>t2Render('manage')});t3WireStay(x);
}
function t2Explore(){
 const x=t2Browse();if(!x.d)return;const filters=['Must-do','Adventure','Culture','Nature','History','Food','All'],re={Adventure:/adventure|outdoor|trek|climb|kayak|motorbike|cave|zipline|camp/i,Culture:/culture|local|craft|village|temple|festival|weav/i,Nature:/nature|wildlife|forest|waterfall|mountain|river/i,History:/history|war|museum|archae|heritage/i,Food:/food|drink|coffee|tea|cook|market/i};const all=getItems(x.id,x.i).slice().sort((a,b)=>Number(t2Must(b))-Number(t2Must(a))||planScore(x.id,x.i,b)-planScore(x.id,x.i,a)),items=all.filter(it=>T2.filter==='All'||(T2.filter==='Must-do'?(t2Must(it)||personalRating(x.id,x.i,it,it.index)==='must'):re[T2.filter].test([it.title,it.raw?.type,...(it.tags||[])].join(' '))));
 const maps=window.TCLaos2027?.stops.flat()||[],point=x.id==='laos'?maps.find(([name])=>window.TCLaos2027.placeIndex(name)===x.i):null;
 t2Page('<div class="t3head"><small>'+esc(x.c.name)+'</small><h1>Explore '+esc(x.d.name)+'</h1></div>'+t2Selector(x)+'<div class="t3sticky"><div class="t2chips">'+filters.map(f=>'<button class="'+(T2.filter===f?'on':'')+'" data-t2filter="'+f+'">'+f+'</button>').join('')+'</div><div class="t3toggle"><button data-t2act="cards" class="on">Experiences</button><button data-t2act="map">Map</button></div></div><p class="t2muted">'+items.length+' matching experiences</p><div class="t3grid">'+items.slice(0,T2.limit).map(it=>t3Tile(x,it)).join('')+'</div>'+(items.length?'':'<div class="card">No matching entries. Try All.</div>')+(items.length>T2.limit?t2Button('Show more ('+(items.length-T2.limit)+')','more'):'')+t3Section('More tools',t2Button('Rate experiences','rate')+t2Button('Food and drink passport','food'))+t3DateOptions(x));
 t2WireSelector(x);t2BindCards(x);document.querySelectorAll('[data-t2filter]').forEach(b=>b.onclick=()=>{T2.filter=b.dataset.t2filter;T2.limit=4;t2Render('explore')});
 t2Wire({cards:()=>t2Explore(),more:()=>{T2.limit+=4;t2Explore()},map:()=>{t2Page(t2Heading('Map',x.d.name)+(point?'<div class="t3map" id="t3map"></div><p class="t2muted">Destination marker only; experience locations not yet verified.</p>':'<div class="card">Verified experience coordinates are not yet available for this destination.</div>')+'<a class="btn" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.d.name+' '+x.c.name)+'" target="_blank" rel="noopener">Open destination in maps</a>'+t2Button('Back to experiences','back'));if(point&&window.L){const m=L.map('t3map').setView([point[1],point[2]],12);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}).addTo(m);L.marker([point[1],point[2]]).addTo(m)}t2Wire({back:()=>t2Explore()})},rate:()=>renderRatingDeck(x.id,x.i),food:()=>renderDestination(x.id,x.i,'food')});t3WireStay(x);
}
function t2Route(){
 const x=t3Context(),id=x?.id||'vietnam';
 t2Page(t2Heading('Route','Choose a country to see its route and map.')+'<div class="card"><b>Protected: Luang Prabang</b><p>10–21 April 2027 · Pi Mai Lao, 14–16 April · programme pending.</p>'+t2Button('Laos route and map','laos')+'</div><h2>Country chapters</h2>'+DATA.countries.map(c=>'<details class="card" '+(c.id===id?'open':'')+'><summary>'+esc(c.name)+'</summary><p>'+esc(COUNTRY_DATES[c.id]||'2027')+'</p>'+t2Button('Open route and destinations','route-'+c.id)+(c.id==='laos'?'<p>Three protected loops</p>':'')+'</details>').join('')+'<h2>Motorbike loops</h2>'+ (window.TCLaos2027?.loops||[]).map((l,i)=>'<div class="card"><b>'+esc(l.title)+'</b><p>'+esc(l.duration)+' · '+esc(l.base)+'</p>'+t2Button('Daily route and map','loop-'+i)+'</div>').join(''));
 const actions={laos:()=>renderCountry('laos','route')};DATA.countries.forEach(c=>actions['route-'+c.id]=()=>renderCountry(c.id,'route'));(window.TCLaos2027?.loops||[]).forEach((l,i)=>actions['loop-'+i]=()=>t2Loop(i));t2Wire(actions);
}
function t2Loop(i){const l=window.TCLaos2027.loops[i];t2Page(t2Heading(l.title,l.duration+' · protected itinerary experience')+t2Warnings({id:'laos'})+'<div class="card"><b>'+esc(l.base)+'</b><p>'+esc(l.estimate)+'</p>'+laosMap(l.points,'t2loop')+'</div><h2>Daily route</h2>'+l.route.map((d,n)=>'<details class="card" '+(n===0?'open':'')+'><summary>Day '+(n+1)+'</summary><p>'+esc(d)+'</p></details>').join('')+'<details class="card"><summary>Planning notes</summary><p>'+esc(l.note)+'</p><p>Illustrative route. Check local roads, accommodation and fuel; licensed driver is an alternative.</p></details>'+t2Button('Back to route','back'));mountLaosMap(l.points,'t2loop');t2Wire({back:()=>t2Render('route')})}
function t2Passport(){const x=t2Browse(),p=progress(x.id,x.i);t2Page(t2Heading('Passport','Your saved and completed experiences')+'<div class="card"><b>'+esc(x.d.name)+'</b><p>'+p.done+' of '+p.total+' experiences complete</p><div class="progress"><i style="width:'+p.pct+'%"></i></div>'+t2Button('Food & drink passport','food')+t2Button('Completed experiences','completed')+'</div>'+t2Button('Saved experiences across the journey','saved')+t2Button('Laos adventure passport','laos')+t2Button('Choose destination','choose'));t2Wire({food:()=>renderDestination(x.id,x.i,'food'),completed:()=>renderDestination(x.id,x.i,'experiences','Done'),saved:renderGlobalSaved,laos:()=>renderCountry('laos','adventure'),choose:()=>t2Render('explore')})}
function t2Manage(){const x=t3Context(),entries=(x?countryEntries(x.id):countryEntries('laos')).filter(e=>e.book&&!e.done&&!e.skip&&!['Confirmed','Paid'].includes(bookStatus(e))).slice(0,3),budget=state.t2Budget||{monthly:2500,expenses:[]},total=(budget.expenses||[]).reduce((s,e)=>s+Number(e.amount||0),0);
 t2Page(t2Heading('Manage','Bookings, spending and preparation')+'<h2>Booking attention</h2>'+entries.map(e=>'<div class="card"><b>'+esc(e.it.title)+'</b><p>'+esc(e.d.name)+' · '+esc(bookStatus(e))+'</p></div>').join('')+t2Button('All bookings','book')+'<h2>Budget</h2><div class="card"><b>A$'+total.toFixed(2)+' recorded</b><p>Monthly target: A$'+Number(budget.monthly).toFixed(2)+'</p><details><summary>Record expense or change target</summary><form id="t2expense"><label>Description<input name="note" type="text" required></label><label>AUD amount<input name="amount" type="number" min="0.01" step="0.01" required></label><button class="btn">Record expense</button></form><form id="t2target"><label>Monthly target AUD<input name="monthly" type="number" min="1" value="'+esc(budget.monthly)+'" required></label><button class="btn">Save target</button></form></details><details><summary>Recorded expenses</summary>'+(budget.expenses||[]).map(e=>'<p>'+esc(e.date)+' · '+esc(e.note)+' · A$'+Number(e.amount).toFixed(2)+'</p>').join('')+'</details></div>'+t2Button('Laos preparation and visa checks','prep')+t2Button('Travel commitments','journey'));
 t2Wire({book:renderBookAhead,prep:()=>renderCountry('laos','prep'),journey:renderJourney});document.getElementById('t2expense').onsubmit=e=>{e.preventDefault();const f=e.target;state.t2Budget={...budget,expenses:[...(budget.expenses||[]),{date:t2Date(),note:f.elements.note.value,amount:Number(f.elements.amount.value),country:x?.id||null,destination:x?.d?.name||null}]};save();t2Manage()};document.getElementById('t2target').onsubmit=e=>{e.preventDefault();state.t2Budget={...budget,monthly:Number(e.target.elements.monthly.value)};save();t2Manage()}
}
async function t2Render(tab='today'){T2.tab=tab;await readyCountry('vietnam');({today:t2Today,route:t2Route,explore:t2Explore,passport:t2Passport,manage:t2Manage}[tab]||t2Today)()}

/* compatibility entry points: old app actions enter the V1 shell rather than legacy screens */
window.tc1Main=()=>t2Render('today');window.tc1Country=renderCountry;window.tc1Destination=renderDestination;
window.landing=()=>t2Render("today");
window.countrySelector=renderMain;
window.destinationSelector=function(id){return renderCountry(id,'places')};
window.home=function(){const x=current();return x?renderDestination(x.id,x.i,'overview'):renderMain()};
window.doHere=function(){const x=current();return x?renderDestination(x.id,x.i,'experiences'):renderMain()};
window.goNext=function(){const x=current();if(!x)return renderMain();const n=nextJourneyDestination(x.id,x.i);return n?renderDestination(n.id,n.i,'overview'):renderJourney()};
window.dontMiss=renderDontMiss;

/* Shell owns first paint, but underlying data/state stays untouched. */
setTimeout(()=>t2Render("today"),0);
})();
