/*
  ULO - front end. Vanilla JS, no build step; everything shown comes from data.js.
  ULO sells a ritual: one bath box plus any add-ons. There are no single
  products to buy, so there is no shop, product page or quantity.
*/
(function () {
  "use strict";

  var D = window.ULO;
  var LOGO = window.ULO_LOGO;
  var B = D.brand;
  var H = D.home;
  var LANG = B.localLang || "ml";
  /* Launch stage: the current stage's wording over the defaults. */
  var STAGES = D.launch.stages;
  var STAGE_I = Math.max(0, STAGES.map(function (x) { return x.id; }).indexOf(D.launch.stage));
  var L = {};
  [D.launch.defaults || {}, STAGES[STAGE_I]].forEach(function (src) { Object.keys(src).forEach(function (k) { L[k] = src[k]; }); });
  var main = document.getElementById("main");
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============================== helpers ============================== */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function find(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }
  function product(id) { return find(D.products, id); }
  function ritual(id) { return find(D.rituals, id); }
  function ingredient(id) { return find(D.ingredients, id); }
  var BOXES = D.rituals.filter(function (r) { return r.kind === "box"; });
  var ADDONS = D.rituals.filter(function (r) { return r.kind === "addon"; });
  function productsOf(r) { return r.slots.map(function (sl) { return product(sl[0]); }); }
  function local(text, cls) {
    return text ? '<span class="local ' + (cls || "") + '" lang="' + LANG + '">' + esc(text) + "</span>" : "";
  }
  function tint(r) { return "--c:" + r.colour + ";"; }

  /* Line icons for the three promises under the hero: a Keralam house (as it
     was done at home), a leaf with a drop (true to the ingredients), a hand. */
  var ETHOS_ICON = (function () {
    var o = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">';
    return {
      home: o + '<path d="M5 24 24 9l19 15"/><path d="M9 21.5 6 27M39 21.5l3 5.5"/><path d="M11 22v18h26V22"/><path d="M20 40V30a4 4 0 0 1 8 0v10"/><path d="M15 26.5h3M30 26.5h3"/></svg>',
      leaf: o + '<path d="M10 38C10 20 22 9 40 8c0 18-11 30-30 30Z"/><path d="M10 38 31 17"/><path d="M19 29h7M23 25v-7"/><path d="M38 31c0 3-2 5-4 5s-4-2-4-5c0-2 4-7 4-7s4 5 4 7Z"/></svg>',
      hand: o + '<path d="M16 26V11a2.5 2.5 0 0 1 5 0v12"/><path d="M21 22V8a2.5 2.5 0 0 1 5 0v14"/><path d="M26 22V10a2.5 2.5 0 0 1 5 0v14"/><path d="M31 24v-8a2.5 2.5 0 0 1 5 0v14c0 8-5 14-13 14h-1c-5 0-8-3-11-7l-5-8a2.6 2.6 0 0 1 4-3l5 5"/></svg>'
    };
  })();
  /* ============================== your bath =============================
     One box (or none yet) and the ticked add-ons, kept in localStorage.
     The old product cart (ulo.bath.v1) is deliberately not read. */
  var BATH_KEY = "ulo.ritual.v2", PILOT_KEY = "ulo.pilot.v1";
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: lasts for the visit */ } }
  function loadBath() {
    var s = read(BATH_KEY) || {};
    return {
      box: BOXES.some(function (r) { return r.id === s.box; }) ? s.box : null,
      addons: ADDONS.map(function (r) { return r.id; }).filter(function (id) { return (s.addons || []).indexOf(id) > -1; })
    };
  }
  var bath = loadBath();
  function chosenBox() { return ritual(bath.box); }
  function chosenAddons() { return ADDONS.filter(function (r) { return bath.addons.indexOf(r.id) > -1; }); }
  /* "Thodi box + Kannaadi, Feet" */
  function bathWords() {
    var box = chosenBox();
    if (!box) return "";
    var extra = chosenAddons().map(function (r) { return r.name; });
    return box.name + " box" + (extra.length ? " + " + extra.join(", ") : "");
  }

  /* ============================== chooser ============================== */

  function boxCard(r) {
    var on = bath.box === r.id;
    return '<button type="button" class="bathpick" data-box="' + r.id + '" aria-pressed="' + on + '" style="' + tint(r) + '">' +
      '<span class="bathpick__nm">' + esc(r.name) + " " + local(r.local) + "</span>" +
      '<span class="bathpick__wh">' + esc(r.when) + "</span>" +
      '<span class="bathpick__in">' + esc(r.intro) + "</span>" +
      '<span class="bathpick__tick" aria-hidden="true">' + (on ? "✓ Chosen" : "Choose") + "</span></button>";
  }
  function stepRow(box, p, i) {
    return '<li class="boxrow"><span class="boxrow__n" aria-hidden="true">' + (i + 1) + "</span>" +
      '<div class="boxrow__step"><b>' + esc(box.steps[i]) + "</b><small>" + esc(p.often) + "</small></div>" +
      '<div class="boxrow__p"><span class="boxrow__title">' + esc(p.descriptor) + '</span><span class="boxrow__sub">' +
        "<i>" + esc(p.name) + "</i> · " + esc(p.note) + (p.flag ? ' · <em>' + esc(p.flag) + "</em>" : "") + "</span></div></li>";
  }
  function addonRow(r) {
    var on = bath.addons.indexOf(r.id) > -1;
    return '<li><label class="addon' + (on ? " is-on" : "") + '"><input type="checkbox" data-addon="' + r.id + '"' + (on ? " checked" : "") + ">" +
      '<span class="addon__txt"><span class="addon__nm">' + esc(r.name) + " " + local(r.local) + " <small>" + esc(r.when) + "</small></span>" +
      '<span class="addon__ps">' + productsOf(r).map(function (p) { return esc(p.descriptor); }).join(" → ") + "</span></span></label></li>";
  }
  function chooser() {
    var box = chosenBox();
    return '<div class="chooser__baths" role="group" aria-label="Choose your bath">' + BOXES.map(boxCard).join("") + "</div>" +
      (box
        ? '<section class="boxin" style="' + tint(box) + '" aria-labelledby="boxin-h"><h2 class="boxin__h" id="boxin-h">' + esc(H.boxTitle) + "</h2>" +
          '<ol class="boxrows">' + productsOf(box).map(function (p, i) { return stepRow(box, p, i); }).join("") + "</ol>" +
          '<a class="more" href="#/ritual/' + box.id + '">How to use it, and what’s in it <span aria-hidden="true">→</span></a></section>'
        : '<p class="boxin boxin--none">Pick one to see its four steps.</p>') +
      '<section class="addons" aria-labelledby="addons-h"><h2 class="boxin__h" id="addons-h">' + esc(H.addonTitle) + " <small>with either bath</small></h2>" +
      "<ul>" + ADDONS.map(addonRow).join("") + "</ul></section>";
  }
  /* The one action, fixed to the bottom of the home page. */
  function actionBar() {
    var box = chosenBox();
    return '<div class="bathbar is-on"><span class="bathbar__n" role="status">' + (box ? "<b>" + esc(bathWords()) + "</b>" : "Choose Thodi or Akam") + "</span>" +
      (box ? '<a class="btn bathbar__go" href="#/list">' + esc(L.cartCta) + "</a>" : "") + "</div>";
  }
  function paintChooser(focus) {
    document.getElementById("chooser").innerHTML = chooser();
    document.getElementById("actionbar").innerHTML = actionBar();
    paintNav();
    var el = focus && main.querySelector(focus);
    if (el) el.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-box]");
    if (!t) return;
    bath.box = t.getAttribute("data-box");
    write(BATH_KEY, bath);
    paintChooser('[data-box="' + bath.box + '"]');
  });
  document.addEventListener("change", function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-addon");
    if (!id) return;
    bath.addons = bath.addons.filter(function (x) { return x !== id; });
    if (e.target.checked) bath.addons.push(id);
    write(BATH_KEY, bath);
    paintChooser('[data-addon="' + id + '"]');
  });

  /* ============================ small delights ========================== */
  function catSvg() {
    return '<svg class="cat__svg" viewBox="0 0 220 130" aria-hidden="true" focusable="false">' +
      '<path class="cat__l" pathLength="1" d="M86 62 C112 44 172 46 186 80 C194 102 178 112 150 112 L86 110"/>' +
      '<path class="cat__l cat__tail" pathLength="1" d="M186 96 C200 112 178 124 140 122 C110 120 92 118 80 110"/>' +
      '<path class="cat__l cat__head" pathLength="1" d="M28 104 C18 96 20 74 36 66 L34 44 L52 58 C58 56 66 56 72 58 L88 46 L86 68 C96 78 94 98 82 106 C68 114 42 114 28 104 Z"/>' +
      '<path class="cat__l cat__face" pathLength="1" d="M42 86 q5 4 10 0 M64 86 q5 4 10 0 M56 95 l2 2 l2 -2"/>' +
      '<path class="cat__l cat__whisk" pathLength="1" d="M40 96 L22 94 M40 99 L24 102 M78 96 L96 94 M78 99 L94 102"/>' +
      '<text class="cat__z" x="104" y="30">z</text><text class="cat__z cat__z2" x="118" y="18">z</text></svg>';
  }
  /* A dog in the same single line, lying down, for the pets on the story page. */
  function dogSvg() {
    return '<svg class="cat__svg" viewBox="0 0 220 130" aria-hidden="true" focusable="false">' +
      '<path class="cat__l" pathLength="1" d="M78 74 C104 62 160 62 182 80 C196 92 194 106 180 110 L78 110"/>' +
      '<path class="cat__l cat__tail" pathLength="1" d="M186 88 C200 82 208 70 202 60"/>' +
      '<path class="cat__l" pathLength="1" d="M34 82 C32 64 46 54 62 56 C78 58 88 72 84 88 C80 102 64 108 50 106 C40 104 35 94 34 82 Z"/>' +
      '<path class="cat__l" pathLength="1" d="M46 60 C34 62 28 78 34 92 C42 88 46 76 50 64"/>' +
      '<path class="cat__l cat__face" pathLength="1" d="M36 88 C26 90 20 96 24 101 C28 105 40 103 44 98 M22 96 l5 0 M56 80 q3 2 6 0"/>' +
      '<path class="cat__l" pathLength="1" d="M70 110 L44 112 C38 112 38 118 44 118 L84 118"/></svg>';
  }
  function mascot(key) {
    var M = B.mascot;
    if (!M || !M[key]) return "";
    return '<figure class="cat" data-reveal>' + catSvg() + '<figcaption class="cat__say">' + esc(M[key]) + "</figcaption></figure>";
  }

  /* "Who's at home": the pets, as a row of square tiles. No photo yet: the cat drawing. */
  function family(F) {
    if (!F || !(F.members || []).length) return "";
    return '<section class="tale__sec home-pets"><h2 class="tale__h">' + esc(F.title) + '</h2><div class="tale__body">' +
      (F.intro ? "<p>" + esc(F.intro) + "</p>" : "") + "</div></section>" +
      '<ul class="pets" aria-label="' + esc(F.title) + '">' + F.members.map(function (m) {
        return '<li class="pet">' + (m.photo
            ? '<img class="pet__img" src="' + esc(m.photo.src) + '" alt="' + esc(m.photo.alt || m.name) + '" width="600" height="600" loading="lazy">'
            : '<span class="pet__img pet__img--drawn cat" data-reveal>' + (m.kind === "dog" ? dogSvg() : catSvg()) + "</span>") +
          '<p class="mate__name">' + esc(m.name) + "</p>" + (m.note ? '<p class="mate__role">' + esc(m.note) + "</p>" : "") + "</li>";
      }).join("") + "</ul>";
  }

  /* Anything marked data-reveal gets .is-in once it is on screen. */
  var revealIo;
  function watchReveal() {
    var els = main.querySelectorAll("[data-reveal]");
    if (REDUCE || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    if (revealIo) revealIo.disconnect();
    revealIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIo.unobserve(e.target); } });
    }, { threshold: 0.35 });
    els.forEach(function (e) { revealIo.observe(e); });
  }


  /* A main ingredient: its photograph, its name, and where it is used. */
  function credit(ph) {
    if (!ph || !ph.credit) return "";
    return ph.href ? '<a href="' + esc(ph.href) + '" rel="noopener">' + esc(ph.credit) + "</a>" : esc(ph.credit);
  }
  function ingPhoto(i, cls) {
    var ph = i.photo;
    if (!ph) return '<span class="ingt__none ' + (cls || "") + '" aria-hidden="true">' + ring(null, "ring--empty") + "</span>";
    return '<img class="' + (cls || "") + '" src="' + esc(ph.src) + '" alt="' + esc(ph.alt || "") + '" width="' + ph.w + '" height="' + ph.h + '" loading="lazy" decoding="async">';
  }
  /* Where we are: the launch stages as a row of rings, the current one pressed in. */
  function stageTrack() {
    return '<div class="track"><p class="label">' + esc(D.launch.trackTitle || "Where we are") + '</p><ol class="track__list">' + STAGES.map(function (st, i) {
      var state = i < STAGE_I ? "done" : i === STAGE_I ? "now" : "next";
      return '<li class="track__s track__s--' + state + '"' + (i === STAGE_I ? ' aria-current="step"' : "") + ">" + ring(i + 1, i === STAGE_I ? "ring--full" : i < STAGE_I ? "" : "ring--empty") +
        '<span class="track__n">' + esc(st.name) + (i === STAGE_I ? ' <span class="track__here">we are here</span>' : i < STAGE_I ? ' <span class="sr">(done)</span>' : "") + "</span>" +
        "</li>";
    }).join("") + "</ol>" + (STAGES[STAGE_I].note ? '<p class="track__note">' + esc(STAGES[STAGE_I].name) + ": " + esc(STAGES[STAGE_I].note.charAt(0).toLowerCase() + STAGES[STAGE_I].note.slice(1)) + "</p>" : "") + "</div>";
  }

  function pilotStrip() {
    return '<section class="band stock band--pilot"><div class="wrap band__in">' +
      '<div class="band__txt"><h2 class="h-serif">' + esc(L.bandTitle) + "</h2>" +
      (L.bandText ? "<p>" + esc(L.bandText) + "</p>" : "") + '<a class="btn btn--lg" href="#/list">' + esc(L.cta) + "</a></div>" +
      stageTrack() + "</div></section>";
  }


  function ring(n, cls) { return '<span class="ring ' + (cls || "") + '" aria-hidden="true">' + (n != null ? "<span>" + n + "</span>" : "") + "</span>"; }
  function ingPhoto(i) {
    var ph = i.photo;
    return ph ? '<img src="' + esc(ph.src) + '" alt="' + esc(ph.alt || "") + '" width="' + ph.w + '" height="' + ph.h + '" loading="lazy" decoding="async">' : "";
  }

  /* ============================== views ================================ */

  var views = {};

  views.home = function () {
    var html = '<div class="pondbg" aria-hidden="true"><canvas class="ripple" data-ripple="page"></canvas></div>' +
      '<header class="wrap intro"><h1 class="h-serif h-serif--xl">' + esc(H.title) + '</h1><p class="intro__lead">' + esc(H.lead) + "</p></header>" +
      '<div class="wrap"><div class="chooser" id="chooser">' + chooser() + "</div></div>" +
      '<ul class="wrap ethos">' + H.principles.map(function (x) {
        return '<li><span class="ethos__i" aria-hidden="true">' + ETHOS_ICON[x.icon] + '</span><div><p class="ethos__t">' + esc(x.title) + "</p></div></li>";
      }).join("") + "</ul>" +
      '<p class="wrap intro__story"><a class="more" href="#/story">Read our story <span aria-hidden="true">→</span></a></p>' +
      '<div id="actionbar">' + actionBar() + "</div>";
    return { title: B.name + " — " + B.tagline, html: html };
  };

  function howTo(r, p, i) {
    var mains = p.main.map(ingredient).filter(Boolean);
    return '<li class="how"><span class="boxrow__n" aria-hidden="true">' + (i + 1) + '</span><div class="how__txt">' +
      '<p class="how__step">' + (r.steps ? esc(r.steps[i]) + " · " : "") + esc(p.often) + "</p>" +
      '<h3 class="how__title">' + esc(p.descriptor) + " <i>" + esc(p.name) + "</i> " + local(p.local) + "</h3>" +
      '<p><b>How to use it:</b> ' + esc(p.how) + "</p>" +
      '<p><b>What’s in it, and why:</b> ' + esc(p.why) + "</p>" +
      (mains.length ? '<p class="how__main">Main ingredients: ' + mains.map(function (m) {
        return '<a href="#/ingredients#ing-' + m.id + '">' + esc(m.name) + "</a>";
      }).join(", ") + "</p>" : "") + "</div></li>";
  }
  function howSection(r, h) {
    return '<section class="howsec" id="how-' + r.id + '" tabindex="-1" style="' + tint(r) + '"><' + h + ' class="howsec__h">' + esc(r.name) + " " + local(r.local) +
      " <small>" + esc(r.when) + '</small></' + h + '><ol class="hows">' + productsOf(r).map(function (p, i) { return howTo(r, p, i); }).join("") + "</ol>" +
      '<p class="howsec__al"><b>If you have allergies.</b> ' + esc(r.allergens) + " Each pack lists everything in it.</p></section>";
  }
  function safetyBlock() {
    return '<aside class="safety" aria-labelledby="safety-h">' + LOGO.mark("mark--ink") + '<div><h2 class="label" id="safety-h">' + esc(D.safety.title) + "</h2><ul>" +
      D.safety.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></aside>";
  }
  views.ritual = function (id) {
    var r = ritual(id);
    if (!r) return views.missing();
    var isBox = r.kind === "box";
    var html = '<div class="wrap howpage">' +
      (isBox ? '<nav class="howtabs" aria-label="Which bath">' + BOXES.map(function (b) {
        return '<a href="#/ritual/' + b.id + '" style="' + tint(b) + '"' + (b === r ? ' aria-current="page"' : "") + ">" + esc(b.name) + "</a>";
      }).join("") + "</nav>" : "") +
      '<header class="howpage__head"><p class="label">How to use</p><h1 class="h-serif h-serif--xl">' + (isBox ? "The " + esc(r.name) + " bath" : esc(r.name)) + "</h1></header>" +
      howSection(r, "h2") +
      (isBox ? '<h2 class="howpage__sub">The add-ons</h2>' + ADDONS.map(function (a) { return howSection(a, "h3"); }).join("") : "") +
      safetyBlock() +
      '<p><a class="btn btn--lg" href="#/">Choose your bath</a></p></div>';
    return { title: isBox ? "The " + r.name + " bath" : r.name, html: html };
  };

  views.ingredients = function () {
    var list = D.ingredients || [];
    var html = '<section class="page-head wrap"><p class="label">Ingredients</p><h1 class="h-serif h-serif--xl">What it is made from</h1>' +
      '<p class="lede">' + esc(D.ingredientsIntro || "") + "</p></section>" +
      '<div class="wrap feats">' + list.map(function (i, n) {
        var uses = D.rituals.filter(function (r) { return productsOf(r).some(function (p) { return p.main.indexOf(i.id) > -1; }); });
        return '<section class="feat' + (n % 2 ? " feat--flip" : "") + '" id="ing-' + i.id + '" tabindex="-1" aria-labelledby="ing-' + i.id + '-h">' +
          '<figure class="feat__fig">' + ingPhoto(i) + (i.photo && i.photo.credit ? "<figcaption>" + credit(i.photo) + "</figcaption>" : "") + "</figure>" +
          '<div class="feat__txt"><h2 class="feat__name" id="ing-' + i.id + '-h">' + esc(i.name) + "</h2>" + local(i.local, "feat__local") +
          (i.note ? '<p class="feat__note">' + esc(i.note) + "</p>" : "") +
          (uses.length ? '<p class="label label--rule">In</p><p class="feat__in">' + uses.map(function (r) {
            return '<a href="#/ritual/' + r.id + '">' + esc(r.name) + (r.kind === "box" ? " box" : " add-on") + "</a>";
          }).join(" · ") + "</p>" : "") + "</div></section>";
      }).join("") + "</div>" +
      '<p class="wrap fine ings__fine">These are the main ingredients. The full ingredient list of each product, including preservatives, is printed on its pack.</p>';
    return { title: "Ingredients", html: html };
  };

  views.list = function () {
    var joined = read(PILOT_KEY), box = chosenBox(), extra = chosenAddons();
    var picked = box ? [box].concat(extra) : [];
    var summary = box
      ? '<ul class="mini">' + picked.map(function (r) {
          return '<li><span class="dot" style="' + tint(r) + '" aria-hidden="true"></span>' + esc(r.name) + (r.kind === "box" ? " box" : " add-on") +
            " <small>" + productsOf(r).map(function (p) { return esc(p.descriptor); }).join(", ") + "</small></li>";
        }).join("") + '</ul><p class="fine"><a href="#/">Change it</a></p>'
      : '<p class="fine">No bath chosen yet. You can still join the list. <a href="#/">Choose your bath</a>.</p>';
    /* The Ulo bot reads these. An order names each product, because the bot
       matches product names; a list message is kept as written. */
    var ordering = ["pilot", "open"].indexOf(D.launch.stage) >= 0 && box;
    var items = [];
    picked.forEach(function (r) { productsOf(r).forEach(function (p) { items.push("1 x " + p.name); }); });
    var msg = ordering ? "ULO order: " + items.join(", ") + ". (" + bathWords() + ")"
      : "ULO list: please tell me when I can order." + (box ? " " + B.cartName + ": " + bathWords() + "." : "");
    var wa = "https://wa.me/" + B.whatsapp + "?text=" + encodeURIComponent(msg);

    var html = '<section class="pilot wrap"><div class="pilot__txt"><p class="label">' + esc(L.listEyebrow || "") + '</p><h1 class="h-serif h-serif--xl">' + esc(L.listTitle) + "</h1>" +
      '<p class="lede">' + esc(L.listBody) + "</p>" + stageTrack() + '<ul class="terms">' + (L.terms || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";

    if (joined) {
      html += '<div class="pilot__card stock pilot__card--done" tabindex="-1" id="pilot-done">' + LOGO.mark() +
        '<h2 class="h-serif">You are on the list' + (joined.name ? ", " + esc(joined.name) : "") + ".</h2>" +
        "<p>" + esc(L.done || "").replace("{phone}", esc(joined.phone)) + "</p>" +
        '<h3 class="label label--rule">What you asked for</h3>' + summary +
        '<p class="proto">Prototype: nothing was sent. Your details are stored only in this browser.</p>' +
        '<div class="pilot__act"><a class="btn btn--ghost" href="#/">Back to your bath</a><button class="link" type="button" data-pilot-reset>Change my details</button></div></div>';
    } else {
      html += '<form class="pilot__card stock" id="pilot-form" novalidate><h2 class="label">' + esc(B.cartName) + "</h2>" + summary +
        '<a class="btn btn--lg btn--block" href="' + esc(wa) + '" rel="noopener">Send it on WhatsApp</a><p class="or"><span>or</span></p>' +
        '<div class="field"><label for="pf-name">Your name</label><input id="pf-name" name="name" type="text" autocomplete="name" required></div>' +
        '<div class="field"><label for="pf-phone">WhatsApp number</label><input id="pf-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91" required aria-describedby="pf-help pf-err">' +
        '<p class="fine" id="pf-help">Used only to tell you when we open.</p></div>' +
        '<p class="err" id="pf-err" role="alert"></p>' +
        '<button class="btn btn--ghost btn--block" type="submit">' + esc(L.submit || "Put me on the list") + "</button>" +
        '<p class="proto">Prototype: the form saves to this browser only. Send it on WhatsApp to reach us.</p></form>';
    }
    return { title: L.listTitle, html: html + "</section>" };
  };
  views.pilot = views.list;

  /* Our story: one plain column of short sections. */
  views.story = function () {
    var S = D.story, T = S.team;
    var html = '<article class="wrap tale"><header class="tale__head"><p class="label">' + esc(S.title) + '</p>' +
      '<h1 class="h-serif h-serif--xl">' + esc(S.heading || "Who we are, plainly") + "</h1>" +
      '<p class="lede">' + esc(S.lede || "") + "</p></header>" +
      (S.sections || []).map(function (x) {
        return '<section class="tale__sec"><h2 class="tale__h">' + esc(x.title) + '</h2><div class="tale__body">' +
          (x.text || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
          ((x.list || []).length ? '<ul class="tale__list">' + x.list.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          (x.track ? stageTrack() + '<p><a class="more" href="#/list">' + esc(L.cta) + ' <span aria-hidden="true">→</span></a></p>' : "") +
          "</div></section>";
      }).join("") +
      (T && (T.members || []).some(function (m) { return m.photo; }) ? '<ul class="tale__team" data-n="' + T.members.filter(function (m) { return m.photo; }).length + '" aria-label="The team">' + T.members.filter(function (m) { return m.photo; }).map(function (m) {
        return '<li class="mate">' + (m.photo ? '<img class="mate__img" src="' + esc(m.photo.src) + '" alt="' + esc(m.photo.alt || m.name) + '" width="600" height="600" loading="lazy">'
            : '<span class="mate__img mate__img--none" aria-hidden="true">' + ring(null, "ring--empty") + "</span>") +
          '<p class="mate__name">' + esc(m.name) + '</p><p class="mate__role">' + esc(m.role || "") + "</p>" +
          (m.areas ? '<p class="mate__areas">' + esc(m.areas) + "</p>" : "") + "</li>";
      }).join("") + "</ul>" : "") +
      family(S.family) +
      '<p class="tale__contact">Questions? Write to <a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a>.</p></article>";
    return { title: S.title, html: html };
  };

  views.missing = function () {
    return { title: "Not found", html: '<section class="page-head wrap"><p class="label">Not found</p><h1 class="h-serif h-serif--xl">That page is not here.</h1>' + mascot("missing") + '<p><a class="more" href="#/">Choose your bath <span aria-hidden="true">→</span></a></p></section>' };
  };

  /* ============================== chrome =============================== */

  var ICONS = {
    one: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5"/></svg>',
    two: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.6" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="12" cy="19.4" r="3.6"/></svg>',
    three: '<svg viewBox="0 0 24 24"><path d="M3.5 11 12 3.5 20.5 11v9.5h-17z"/><circle cx="12" cy="14" r="2.6"/></svg>'
  };
  /* The Ulo guide on WhatsApp: a QR to scan from a computer, a link to tap on a phone. */
  function guideBlock() {
    if (!B.guideWhatsapp) return "";
    var href = "https://wa.me/" + B.guideWhatsapp + "?text=" + encodeURIComponent("Hi ULO");
    var shown = "+" + B.guideWhatsapp.slice(0, 2) + " " + B.guideWhatsapp.slice(2, 7) + " " + B.guideWhatsapp.slice(7);
    return '<div class="foot__wa"><a class="foot__qr" href="' + esc(href) + '" rel="noopener" aria-label="Chat with Ulo on WhatsApp">' +
      '<img src="images/whatsapp-qr.svg" alt="" width="112" height="112"></a>' +
      '<div><p class="foot__wa-h">Questions about a product?</p>' +
      "<p>Scan to chat with the Ulo guide on WhatsApp, or tap " + '<a href="' + esc(href) + '" rel="noopener">' + esc(shown) + "</a>.</p></div></div>";
  }
  /* "How to use" opens the chosen bath. */
  function paintNav() {
    document.querySelectorAll('[data-nav="ritual"]').forEach(function (a) { a.setAttribute("href", "#/ritual/" + (bath.box || BOXES[0].id)); });
  }
  function paintChrome() {
    stockVarsForBrand();
    document.querySelectorAll("[data-ico]").forEach(function (el) { el.innerHTML = ICONS[el.getAttribute("data-ico")] || ""; });
    document.querySelector("[data-logo]").innerHTML = LOGO.wordmark(B.name);
    var notice = L.notice || [];
    document.getElementById("notice").innerHTML = esc(notice[0]) + " <span>" + esc(notice[1] || "") + "</span>";
    document.getElementById("foot").innerHTML =
      '<div class="wrap foot__in"><div class="foot__brand">' + LOGO.lockup(B.name, B.triad) + '<p class="foot__tag">' + esc(B.tagline) + "</p></div>" +
      '<nav class="foot__nav" aria-label="Footer"><a href="#/">Choose your bath</a><a href="#/ritual/thodi" data-nav="ritual">How to use</a><a href="#/ingredients">Ingredients</a><a href="#/story">Our story</a><a href="#/list">' + esc(L.cta) + "</a></nav>" + guideBlock() +
      '<div class="foot__legal">' +
        "<p>" + esc(B.name) + "™ is a brand of " + esc(B.company) + " · " + esc(B.location) + ' · <a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a></p>" +
        '<details class="foot__more"><summary>Disclaimer and credits</summary>' +
          (B.parentNote ? "<p>" + esc(B.parentNote) + "</p>" : "") +
          "<p>" + esc(D.legal.disclaimer) + "</p><p>" + esc(D.legal.photos) + "</p></details>" +
        "<p>© " + B.copyrightYear + " " + esc(B.company) + " · " + esc(B.domain) + ' · <a href="privacy.html">Privacy</a></p></div></div>';
  }
  /* The brand's paper colour, for the khaki surfaces in ulo.css. */
  function stockVarsForBrand() {
    var s = document.documentElement.style;
    s.setProperty("--b-stock", "#8b8354"); s.setProperty("--b-on", "#1b1812");
  }

  /* ============================== router =============================== */

  var lastPath = null;
  function parse() {
    var h = location.hash.replace(/^#\/?/, ""), hi = h.indexOf("#"), anchor = null;
    if (hi > -1) { anchor = h.slice(hi + 1); h = h.slice(0, hi); }
    var parts = h.split("?")[0].split("/").filter(Boolean);
    return { name: parts[0] || "home", arg: parts[1], path: parts.join("/"), anchor: anchor };
  }
  /* Links from the old shop and product pages still land somewhere sensible. */
  function redirect(r) {
    if (r.name === "shop" || r.name === "rituals" || r.name === "bath") return "#/";
    if (r.name === "pilot") return "#/list";
    if (r.name === "ritual" && !ritual(r.arg)) return "#/";
    if (r.name === "product") {
      var has = D.rituals.filter(function (x) { return productsOf(x).some(function (p) { return p.id === r.arg; }); })[0];
      return has ? "#/ritual/" + has.id : "#/";
    }
    return null;
  }
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - (document.getElementById("top").offsetHeight + 12));
    el.focus({ preventScroll: true });
  }
  function render(keepScroll) {
    var r = parse(), to = redirect(r);
    if (to) { location.replace(to); return; }
    var view = (views[r.name] || views.missing)(r.arg);
    main.innerHTML = view.html;
    main.className = "view view--" + (views[r.name] ? r.name : "missing");
    document.body.classList.toggle("has-bathbar", r.name === "home");
    document.title = view.title.indexOf(B.name) === 0 ? view.title : view.title + " — " + B.name;
    document.querySelectorAll(".top__nav [data-nav], .tabs [data-nav]").forEach(function (a) {
      var nav = a.getAttribute("data-nav");
      if (nav === r.name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    paintNav();
    watchReveal();
    if (!keepScroll && lastPath !== r.path) {
      window.scrollTo(0, 0);
      if (lastPath !== null) main.focus({ preventScroll: true });
    }
    lastPath = r.path;
    if (r.anchor) setTimeout(function () { scrollToId(r.anchor); }, 30);
  }

  document.addEventListener("submit", function (e) {
    if (e.target.id !== "pilot-form") return;
    e.preventDefault();
    var name = e.target.elements.name.value.trim(), phone = e.target.elements.phone.value.trim();
    var err = document.getElementById("pf-err");
    if (!name) { err.textContent = "Please give your name."; e.target.elements.name.focus(); return; }
    if (phone.replace(/\D/g, "").length < 10) { err.textContent = "Please give a WhatsApp number with at least 10 digits."; e.target.elements.phone.focus(); return; }
    write(PILOT_KEY, { name: name, phone: phone, at: new Date().toISOString(), items: bathWords() });
    render(true);
    var done = document.getElementById("pilot-done");
    if (done) { done.focus({ preventScroll: true }); scrollToId("pilot-done"); }
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("[data-pilot-reset]")) return;
    try { localStorage.removeItem(PILOT_KEY); } catch (err) { /* ignore */ }
    render(true);
  });
  window.addEventListener("hashchange", function () { render(false); });
  window.addEventListener("storage", function (e) {
    if (e.key === BATH_KEY) { bath = loadBath(); render(true); }
  });

  paintChrome();
  render(false);
})();
