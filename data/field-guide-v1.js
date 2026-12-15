/* Field guide — four views of the audited Saigon plan. Loaded after the shell. */
(function(){
  const KEY = "guide-live-ticks-v1";
  const FILM = {
    cross:"My first day in Vietnam", post:"My first day in Vietnam",
    notre:"Five churches", "tan-dinh":"Five churches", "cha-tam":"Five churches", "cho-quan":"Five churches", "huyen-sy":"Five churches",
    phin:"Melbourne vs Saigon coffee", locals:"Melbourne vs Saigon coffee", egg:"Melbourne vs Saigon coffee",
    war:"Secret Saigon", bunker:"Secret Saigon",
    fito:"Chợ Lớn", "binh-tay":"Chợ Lớn", cholon:"Chợ Lớn", herbal:"Chợ Lớn",
    "cu-chi":"Củ Chi",
    boats:"Tết floating flower market",
    "bo-ne":"What I ate in a day", "banh-mi":"What I ate in a day",
    "banh-tet":"Making bánh tét",
    "flower-street":"My first Tết", "tet-eve":"My first Tết", "tet-day":"My first Tết",
    park:"Quiet Chaos", jade:"Quiet Chaos", landmark:"Quiet Chaos", "bach-dang":"Quiet Chaos", haircut:"Quiet Chaos",
    "can-gio":"Cần Giờ", "thanh-an":"Cần Giờ"
  };
  const BOARD = {
    phin:"coffee", locals:"coffee", egg:"coffee",
    cross:"chaos", park:"chaos", "bach-dang":"chaos", landmark:"chaos",
    boats:"flowers", "flower-street":"flowers", "tet-eve":"flowers",
    "binh-tay":"cholon", cholon:"cholon", herbal:"cholon",
    "bo-ne":"ate", "banh-mi":"ate"
  };
  const STILL = {
    cross:{src:"assets/images/studio/chaos-traffic.jpg", source:"generated"},
    notre:{src:"assets/images/originals/remote/saigon-notre-dame-basilica-b5318673.jpg", source:"location"},
    phin:{src:"assets/images/studio/coffee-phin.jpg", source:"generated"},
    locals:{src:"assets/images/studio/coffee-street.jpg", source:"generated"},
    "binh-tay":{src:"assets/images/studio/cholon-hall.jpg", source:"generated"},
    cholon:{src:"assets/images/studio/cholon-street.jpg", source:"generated"},
    herbal:{src:"assets/images/studio/cholon-herbs.jpg", source:"generated"},
    boats:{src:"assets/images/studio/flowers-boats.jpg", source:"location"},
    "flower-street":{src:"assets/images/studio/flowers-street.jpg", source:"location"},
    "tet-eve":{src:"assets/images/studio/flowers-street.jpg", source:"location"},
    egg:{src:"assets/images/originals/vietnam-resolved/egg-coffee-00ef771a.jpg", source:"location"}
  };
  const PIN = {
    cross:[10.7797,106.6994], post:[10.7798,106.6999], notre:[10.7796,106.699], books:[10.7805,106.6996],
    "tan-dinh":[10.7887,106.6903], "cafe-42":[10.7736,106.7034],
    war:[10.7794,106.6921], landmark:[10.7949,106.7218],
    "binh-tay":[10.7498,106.6512], "cha-tam":[10.7547,106.6561],
    palace:[10.777,106.6953], jade:[10.7917,106.698], park:[10.776,106.693],
    "ben-thanh":[10.7725,106.698], "bach-dang":[10.7742,106.7063],
    "cu-chi":[11.142,106.462]
  };
  const CHURCHES = ["notre","tan-dinh","cha-tam","cho-quan","huyen-sy"];
  const state = { mode:"week", index:0, openId:null, ticks:{}, on:false };
  try { state.ticks = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch(e) { state.ticks = {}; }

  function save(){ try { localStorage.setItem(KEY, JSON.stringify(state.ticks)); } catch(e) {} }
  function days(){ return typeof window.tcHcmcDays === "function" ? window.tcHcmcDays() : []; }
  function e(s){ var t = s == null ? "" : String(s); return t.replace(/[&<>"']/g, function(c){ return "&#" + c.charCodeAt(0) + ";"; }); }
  function shortTitle(t){ return String(t || "").replace(/ \(.*\)/, ""); }
  function optional(item){ return /^optional/i.test(item.note || ""); }
  function part(time){
    var t = String(time || "").toLowerCase();
    if (/evening|night|blue/.test(t)) return "Evening";
    if (t.indexOf("afternoon") >= 0) return "Afternoon";
    if (/morning|early|8 am|midday/.test(t)) return "Morning";
    return "Day";
  }
  function shortDate(iso){
    return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday:"short", day:"numeric" });
  }
  function longDate(iso){
    return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday:"long", day:"numeric", month:"long" });
  }
  function maps(q){ return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }
  function filmOf(day){
    var items = day.items || [];
    for (var i = 0; i < items.length; i++) if (FILM[items[i].id] && !optional(items[i])) return FILM[items[i].id];
    for (var j = 0; j < items.length; j++) if (FILM[items[j].id]) return FILM[items[j].id];
    return "";
  }
  function weeks(list){
    var groups = [], current = [];
    list.forEach(function(day){
      if (new Date(day.date + "T12:00:00").getDay() === 1 && current.length) { groups.push(current); current = []; }
      current.push(day);
    });
    if (current.length) groups.push(current);
    return groups;
  }
  function nextOf(day){
    var items = day.items || [];
    return items.find(function(item){ return !optional(item) && !state.ticks["stop:" + item.id]; })
      || items.find(function(item){ return !state.ticks["stop:" + item.id]; })
      || null;
  }

  function host(){
    var el = document.getElementById("tcGuideHost");
    if (!el) {
      el = document.createElement("div");
      el.id = "tcGuideHost";
      document.body.appendChild(el);
    }
    return el;
  }
  function closeGuide(){
    var el = document.getElementById("tcGuideHost");
    if (el) el.remove();
    state.on = false;
    if ((location.hash || "").indexOf("#guide") === 0) history.replaceState(null, "", location.pathname + location.search);
  }
  function openGuide(){
    state.on = true;
    if ((location.hash || "") !== "#guide") history.replaceState(null, "", location.pathname + location.search + "#guide");
    paint();
  }
  window.TCOpenGuide = openGuide;

  function weekHtml(list){
    return `<div class="tcGuidePad">
      <p class="tcGuideKicker">Field guide</p>
      <h1>The real 21 days</h1>
      <p class="tcGuideMuted">Sunday evening. What each day is actually for.</p>
      ${weeks(list).map(function(group){
        return `<section class="tcGuideWeek"><h2>${e(shortDate(group[0].date))} – ${e(shortDate(group[group.length - 1].date))}</h2><div class="tcGuideGrid">${group.map(function(day){
          var n = list.indexOf(day);
          var places = (day.items || []).filter(function(item){ return !optional(item); }).slice(0, 3).map(function(item){ return shortTitle(item.title); });
          var film = filmOf(day);
          return `<button type="button" class="tcGuideDayCard" data-guide-day="${n}">
            <span class="tcGuideKicker">${e(shortDate(day.date))}</span>
            <b>${e(day.title)}</b>
            <p>${e(places.join(" · "))}</p>
            ${film ? `<div class="tcGuideReel"><span class="tcGuideKicker">Primary</span><p>${e(film)}</p></div>` : ""}
            ${day.protect ? `<p>${e(day.protect)}</p>` : ""}
          </button>`;
        }).join("")}</div></section>`;
      }).join("")}
    </div>`;
  }

  function dayHtml(list){
    var day = list[state.index] || list[0];
    if (!day) return "";
    var items = day.items || [];
    var next = nextOf(day);
    var shown = items.find(function(item){ return item.id === state.openId; }) || next || items[0];
    var done = items.filter(function(item){ return state.ticks["stop:" + item.id]; }).length;
    var pct = items.length ? Math.round(done / items.length * 100) : 0;
    var order = ["Morning","Afternoon","Evening","Day"];
    var grouped = order.map(function(name){
      return { name:name, items: items.filter(function(item){ return part(item.time) === name; }) };
    }).filter(function(group){ return group.items.length; });
    var chips = list.map(function(d, n){
      return `<button type="button" class="tcGuideChip ${n===state.index?"on":""}" data-guide-day="${n}">${e(shortDate(d.date))}</button>`;
    }).join("");
    var still = shown && STILL[shown.id];
    var board = shown && BOARD[shown.id];
    var lead = shown ? (shown.note || day.objective || "") : "";
    return `<div class="tcGuidePad">
      <div class="tcGuideChips">${chips}</div>
      <article class="tcGuidePath">
        <p class="tcGuideMuted">${e(longDate(day.date))} · ${e(day.title)}</p>
        ${grouped.map(function(group){
          return `<p class="tcGuidePart">${e(group.name)}</p>` + group.items.map(function(item){
            var on = shown && item.id === shown.id;
            var marked = !!state.ticks["stop:" + item.id];
            return `<button type="button" class="tcGuideStop ${on?"on":""} ${marked?"done":""}" data-guide-open="${e(item.id)}"><i class="tcGuideDot"></i><span>${e(shortTitle(item.title))}</span></button>`;
          }).join("");
        }).join("")}
      </article>
      ${shown ? `<article class="tcGuideHero">
        <div class="tcGuideHeroBody">
          <p class="tcGuideKicker">This stop</p>
          <h3>${e(shown.title)}</h3>
          ${lead ? `<p class="tcGuideLead">${e(lead)}</p>` : ""}
        </div>
        ${still ? `<img class="tcGuidePic" alt="" src="${e(still.src)}"><p class="tcGuideKicker" style="padding:8px 16px 0">${still.source === "generated" ? "Generated reference" : "Location photograph"}</p>` : ""}
        <div class="tcGuideHeroBody">
          <div class="tcGuideLinks">
            ${board ? `<button type="button" data-guide-board="${e(board)}">Storyboard</button>` : ""}
            ${shown.map ? `<a href="${e(maps(shown.map))}" target="_blank" rel="noreferrer">Map</a>` : ""}
          </div>
          <button type="button" class="tcGuideDone" data-guide-done="${e(shown.id)}">${state.ticks["stop:" + shown.id] ? "Mark not done" : "Done, next stop"}</button>
        </div>
      </article>` : ""}
      ${items.map(function(item, n){
        if (shown && item.id === shown.id) return "";
        return `<button type="button" class="tcGuideLater" data-guide-open="${e(item.id)}"><span class="tcGuideNum">${n + 1}</span><span><b>${e(item.title)}</b><small>${e(item.time)}${optional(item) ? " · Optional" : ""}</small></span>${state.ticks["stop:" + item.id] ? `<small>Done</small>` : ""}</button>`;
      }).join("")}
    </div>
    <div class="tcGuideNext" data-guide-next hidden>
      <p class="tcGuideKicker">${next ? "Next" : "Done"}</p>
      <div class="tcGuideRow"><h2>${e(next ? shortTitle(next.title) : "Nothing left today")}</h2><span class="tcGuideCount">${done} of ${items.length}</span></div>
      <div class="tcGuideBarLine"><i style="width:${pct}%"></i></div>
    </div>`;
  }

  function mapHtml(list){
    var day = list[state.index] || list[0];
    if (!day) return "";
    var pins = (day.items || []).map(function(item, n){ return PIN[item.id] ? { item:item, n:n, ll:PIN[item.id] } : null; }).filter(Boolean);
    var chips = list.map(function(d, n){
      return `<button type="button" class="tcGuideChip ${n===state.index?"on":""}" data-guide-day="${n}">${e(shortDate(d.date))}</button>`;
    }).join("");
    var canvas = "";
    if (pins.length) {
      var lats = pins.map(function(p){ return p.ll[0]; });
      var lngs = pins.map(function(p){ return p.ll[1]; });
      var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
      var minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
      var latSpan = Math.max(0.01, maxLat - minLat), lngSpan = Math.max(0.01, maxLng - minLng);
      canvas = `<div class="tcGuideMap">${pins.map(function(pin){
        var x = ((pin.ll[1] - minLng) / lngSpan) * 76 + 12;
        var y = (1 - (pin.ll[0] - minLat) / latSpan) * 76 + 12;
        var href = pin.item.map ? maps(pin.item.map) : "#";
        return `<a class="tcGuidePin" style="left:${x}%;top:${y}%" href="${e(href)}" target="_blank" rel="noreferrer">${pin.n + 1}</a>`;
      }).join("")}</div>`;
    }
    return `<div class="tcGuidePad">
      <div class="tcGuideChips">${chips}</div>
      <p class="tcGuideMuted">${e(longDate(day.date))}. Pins are approximate, and only for landmarks.</p>
      ${canvas || `<p class="tcGuideMuted">Nothing on this day has a landmark pin. The stops below still open in Maps.</p>`}
      ${(day.items || []).map(function(item, n){
        return `<article class="tcGuideStopCard"><p>${n + 1} · ${e(item.time)}${PIN[item.id] ? "" : " · No pin"}</p><b>${e(item.title)}</b>${item.map ? `<div class="tcGuideLinks"><a href="${e(maps(item.map))}" target="_blank" rel="noreferrer">Open in Maps</a></div>` : ""}</article>`;
      }).join("")}
    </div>`;
  }

  function filmsHtml(list){
    var churches = CHURCHES.map(function(id){
      var hit = null;
      list.forEach(function(day){ (day.items || []).forEach(function(item){ if (item.id === id) hit = { day:day, item:item }; }); });
      return hit;
    }).filter(Boolean);
    var done = churches.filter(function(hit){ return state.ticks["church:" + hit.item.id]; }).length;
    var labels = [];
    list.forEach(function(day){ (day.items || []).forEach(function(item){ if (FILM[item.id] && labels.indexOf(FILM[item.id]) < 0) labels.push(FILM[item.id]); }); });
    return `<div class="tcGuidePad">
      <p class="tcGuideMuted">A film that takes more than one day. Dates come from the plan.</p>
      <article class="tcGuideFilm">
        <div class="tcGuideRow"><h2>Five churches</h2><span class="tcGuideCount">${done}/5</span></div>
        ${churches.map(function(hit){
          return `<div class="tcGuideCheck"><label><input type="checkbox" data-guide-church="${e(hit.item.id)}" ${state.ticks["church:" + hit.item.id] ? "checked" : ""}> ${e(shortTitle(hit.item.title))}</label><span class="tcGuideCount">${e(shortDate(hit.day.date))}</span></div>`;
        }).join("")}
        <p class="tcGuideMuted">Notre-Dame is 28 Jan. The pink church is 29 Jan. Cha Tam and Chợ Quán are 31 Jan. Huyện Sỹ is 12 Feb.</p>
      </article>
      ${labels.map(function(label){
        var hits = [];
        list.forEach(function(day){ (day.items || []).forEach(function(item){ if (FILM[item.id] === label) hits.push({ day:day, item:item }); }); });
        var open = state.openId === "film:" + label;
        return `<article class="tcGuideFilm">
          <button type="button" class="tcGuideStop on" data-guide-film="${e(label)}"><span><b>${e(label)}</b><small class="tcGuideCount">${hits.length} visits</small></span></button>
          ${open ? hits.map(function(hit){ return `<div class="tcGuideCheck"><span>${e(hit.item.title)}</span><span class="tcGuideCount">${e(shortDate(hit.day.date))}</span></div>`; }).join("") + (BOARD[hits[0].item.id] ? `<div class="tcGuideLinks"><button type="button" data-guide-board="${e(BOARD[hits[0].item.id])}">Storyboard</button></div>` : "") : ""}
        </article>`;
      }).join("")}
    </div>`;
  }

  function paint(){
    var list = days();
    var mode = state.mode;
    var body = mode === "day" ? dayHtml(list) : mode === "map" ? mapHtml(list) : mode === "films" ? filmsHtml(list) : weekHtml(list);
    var next = "";
    if (mode === "day") {
      var holder = document.createElement("div");
      holder.innerHTML = body;
      var block = holder.querySelector("[data-guide-next]");
      if (block) { block.hidden = false; next = block.outerHTML; block.remove(); }
      body = holder.innerHTML;
    }
    host().innerHTML = `<div class="tcGuideBar">
      <button type="button" class="tcGuideBack" data-guide-back aria-label="Back">←</button>
      <div class="tcGuideModes">
        ${[["week","Week"],["day","Day"],["map","Map"],["films","Films"]].map(function(pair){
          return `<button type="button" class="tcGuideMode ${mode===pair[0]?"on":""}" data-guide-mode="${pair[0]}">${pair[1]}</button>`;
        }).join("")}
      </div>
      ${next}
    </div>${body}`;
    wire();
  }

  function wire(){
    var root = document.getElementById("tcGuideHost");
    if (!root) return;
    var back = root.querySelector("[data-guide-back]");
    if (back) back.onclick = closeGuide;
    root.querySelectorAll("[data-guide-mode]").forEach(function(b){ b.onclick = function(){ state.mode = b.dataset.guideMode; state.openId = null; paint(); }; });
    root.querySelectorAll("[data-guide-day]").forEach(function(b){ b.onclick = function(){ state.index = Number(b.dataset.guideDay); state.mode = state.mode === "map" ? "map" : "day"; state.openId = null; paint(); }; });
    root.querySelectorAll("[data-guide-open]").forEach(function(b){ b.onclick = function(){ state.openId = b.dataset.guideOpen; paint(); }; });
    root.querySelectorAll("[data-guide-done]").forEach(function(b){ b.onclick = function(){ var id = "stop:" + b.dataset.guideDone; state.ticks[id] = !state.ticks[id]; state.openId = null; save(); paint(); }; });
    root.querySelectorAll("[data-guide-church]").forEach(function(box){ box.onchange = function(){ state.ticks["church:" + box.dataset.guideChurch] = box.checked; save(); paint(); }; });
    root.querySelectorAll("[data-guide-film]").forEach(function(b){ b.onclick = function(){ var id = "film:" + b.dataset.guideFilm; state.openId = state.openId === id ? null : id; paint(); }; });
    root.querySelectorAll("[data-guide-board]").forEach(function(b){ b.onclick = function(){ closeGuide(); if (window.TCOpenStudio) window.TCOpenStudio(b.dataset.guideBoard); }; });
  }

  function enhance(){
    if (document.getElementById("tcGuideHost")) return;
    var studio = document.getElementById("openStudio");
    var views = document.querySelector(".tc1DayViews");
    if (!document.getElementById("openGuide") && (studio || views)) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "openGuide";
      btn.className = "tcStudioEntry";
      btn.textContent = "Field guide";
      btn.onclick = openGuide;
      if (studio) studio.insertAdjacentElement("afterend", btn);
      else views.insertAdjacentElement("beforebegin", btn);
    }
    var drawer = document.getElementById("tc1Drawer");
    if (drawer && !drawer.querySelector("[data-guide-menu]")) {
      var main = drawer.querySelector('[data-global="main"]');
      if (main) {
        var b = document.createElement("button");
        b.className = "tc1DrawerBtn";
        b.dataset.guideMenu = "1";
        b.innerHTML = "<small>21 days</small><b>Field guide</b>";
        b.onclick = function(){ drawer.hidden = true; openGuide(); };
        var studioMenu = drawer.querySelector("[data-studio-menu]");
        if (studioMenu) studioMenu.insertAdjacentElement("afterend", b);
        else main.parentNode.insertBefore(b, main);
      }
    }
  }

  var obs = new MutationObserver(enhance);
  if (document.body) obs.observe(document.body, { childList:true, subtree:true });
  enhance();
  window.addEventListener("hashchange", function(){
    if ((location.hash || "") === "#guide") { state.on = true; paint(); }
    else closeGuide();
  });
  if ((location.hash || "") === "#guide") setTimeout(openGuide, 0);
})();
