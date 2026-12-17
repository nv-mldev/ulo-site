/*
  ULO — prototype front end.
  Vanilla JS, no build step. Everything shown comes from window.ULO (data.js):
  no product, ritual, step, ingredient or caution is named in this file.
  Sections: helpers · colour · seals · cart · components · views · router.
*/
(function () {
  "use strict";

  var D = window.ULO;
  var LOGO = window.ULO_LOGO;
  var B = D.brand;
  var LANG = B.localLang || "ml";
  var CART = B.cartName.toLowerCase();
  /* Launch stage: the current stage's wording over the defaults. */
  var STAGES = D.launch.stages;
  var STAGE_I = Math.max(0, STAGES.map(function (x) { return x.id; }).indexOf(D.launch.stage));
  var L = {};
  [D.launch.defaults || {}, STAGES[STAGE_I]].forEach(function (src) { Object.keys(src).forEach(function (k) { L[k] = src[k]; }); });
  B.priceNote = L.priceNote || "";
  B.notice = L.notice || [];
  var main = document.getElementById("main");

  /* ============================== helpers ============================== */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function find(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }
  function product(id) { return find(D.products, id); }
  function ritual(id) { return find(D.rituals, id); }
  function collectionOf(p) { return find(D.collections, p.collection); }
  function collectionLabel(c) { var i = (D.collections || []).indexOf(c); return c.label || "Collection " + words(i + 1); }
  function collectionPanel(c) {
    var n = D.products.filter(function (p) { return p.collection === c.id; }).length;
    if (c.showTitle === false) {   // title block hidden in data.js: only the mark and the note
      return '<section class="coll coll--plain" aria-label="' + esc(c.name) + '">' + LOGO.mark("mark--ink") + '<p class="coll__note">' + esc(c.note || "") + "</p></section>";
    }
    return '<section class="coll" aria-labelledby="coll-' + c.id + '">' + LOGO.mark("mark--ink") +
      '<div class="coll__head"><p class="label">' + esc(collectionLabel(c)) + '</p><h2 class="coll__name" id="coll-' + c.id + '">' + esc(c.name) + "</h2>" +
      '<p class="coll__meta">' + [c.meaning ? "“" + esc(c.meaning) + "”" : "", esc(c.origin || ""), n + (n === 1 ? " product" : " products")].filter(Boolean).join(' <span aria-hidden="true">·</span> ') + "</p></div>" +
      '<p class="coll__note">' + esc(c.note || "") + "</p></section>";
  }
  function buyable(p) { return p && p.status !== "coming"; }
  function isOne(r) { return r.pick === "one"; }
  function ritualProducts(r) { return (r.products || []).map(product).filter(Boolean); }
  function ritualBuyable(r) { return ritualProducts(r).filter(buyable); }
  function ritualsOf(pid) { return D.rituals.filter(function (r) { return (r.products || []).indexOf(pid) > -1; }); }
  function befores(r) { return D.rituals.filter(function (x) { return x.then === r.id; }); }
  function sequence() { return (D.home.sequence || []).map(ritual).filter(Boolean); }
  function words(n) { return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function listNames(ps, joiner) {
    var n = ps.map(function (p) { return p.name; });
    return n.length < 2 ? n.join("") : n.slice(0, -1).join(", ") + " " + (joiner || "and") + " " + n[n.length - 1];
  }
  function local(text, cls) {
    return text ? '<span class="local ' + (cls || "") + '" lang="' + LANG + '">' + esc(text) + "</span>" : "";
  }
  function price(p) {
    return p.price != null
      ? '<span class="price">₹ ' + esc(p.price) + "</span>"
      : '<span class="price price--tbd" title="' + esc(B.priceNote) + '">' + esc(B.pricePlaceholder) + " <small>price to come</small></span>";
  }
  function whenName(p) { var w = find(D.whens, p.when); return w ? w.name : ""; }
  function scentName(p) { var s = find(D.scents, p.scent); return s ? s.name : ""; }
  function verbs(p) { return (p.steps || []).map(function (s) { return s.verb; }); }
  function ingredient(id) { return find(D.ingredients, id); }
  function mainOf(p) { return (p.main || []).map(ingredient).filter(Boolean); }
  function productsWith(i) { return D.products.filter(function (p) { return (p.main || []).indexOf(i.id) > -1; }); }

  /* ============================== colour ===============================
     A stock is a paper colour. Text colour, and the highlight and shadow
     used for embossing, are derived so any hex in data.js stays legible. */

  var PAPER = "#f6f1e6", INK = "#1b1812";
  function rgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
  }
  function toHex(c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function lum(c) {
    var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  var stockNames = Object.keys(D.stocks || {});
  var stockCache = {};
  function stockVars(nameOrHex, fallbackIndex) {
    var key = nameOrHex || "#" + (fallbackIndex || 0);
    if (stockCache[key]) return stockCache[key];
    var base = (D.stocks && D.stocks[nameOrHex]) ||
               (/^#/.test(nameOrHex || "") ? nameOrHex : D.stocks[stockNames[(fallbackIndex || 0) % stockNames.length]]);
    var bg = rgb(base), light = rgb(PAPER), dark = rgb(INK);
    var useLight = contrast(bg, light) >= contrast(bg, dark);
    var on = useLight ? light : dark, guard = 0;
    /* Mid-tones pass with neither ink: nudge the stock until text reaches 5:1. */
    while (contrast(bg, on) < 5 && guard++ < 20) {
      bg = bg.map(function (v) { return useLight ? v * 0.94 : v + (255 - v) * 0.06; });
    }
    var isDark = lum(bg) < 0.18;
    var out = "--stock:" + toHex(bg) + ";--on:" + (useLight ? PAPER : INK) +
              ";--hi:rgba(255,255,255," + (isDark ? 0.16 : 0.4) + ");--lo:rgba(0,0,0," + (isDark ? 0.5 : 0.28) + ");";
    stockCache[key] = out;
    return out;
  }
  function pStock(p) { return stockVars(p.stock, D.products.indexOf(p)); }
  function rStock(r) {
    if (r.stock) return stockVars(r.stock);
    var lead = isOne(r) ? pickOf(r) : ritualProducts(r)[0];
    return lead ? pStock(lead) : stockVars(null, D.rituals.indexOf(r));
  }

  /* ============================== seals ================================
     Each product gets a blind-embossed seal: rings plus a drawn motif.
     `art` in data.js picks the motif; unknown values fall back to rings. */

  function rng(seedText) {
    var h = 1779033703;
    for (var i = 0; i < seedText.length; i++) { h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }

  var motifs = {
    grain: function (r) {
      var out = "", pts = [], tries = 0;
      while (pts.length < 30 && tries++ < 600) {
        var a = r() * 6.283, d = Math.sqrt(r()) * 52, x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d;
        if (pts.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > 15; })) pts.push([x, y]);
      }
      pts.forEach(function (p) {
        out += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" rx="8" ry="3.2" transform="rotate(' + Math.round(r() * 180) + " " + f(p[0]) + " " + f(p[1]) + ')"/>';
      });
      return out;
    },
    flower: function (r) {
      var out = "", n = 7, off = r() * 50;
      for (var i = 0; i < n; i++) out += '<ellipse cx="100" cy="68" rx="10" ry="27" transform="rotate(' + f(off + i * 360 / n) + ' 100 100)"/>';
      return out + '<circle cx="100" cy="100" r="6"/>';
    },
    hibiscus: function (r) {
      var out = "", off = r() * 72;
      for (var i = 0; i < 5; i++) {
        out += '<path d="M100 96C78 84 74 58 100 44C126 58 122 84 100 96Z" transform="rotate(' + f(off + i * 72) + ' 100 100)"/>';
      }
      return out + '<path d="M100 100L128 72"/><circle cx="131" cy="69" r="3"/><circle cx="124" cy="66" r="2.4"/><circle cx="134" cy="76" r="2.4"/>';
    },
    wood: function (r) {
      var out = "";
      for (var k = 0; k < 6; k++) {
        var R = 8 + k * 9.5, ph = r() * 6.28, amp = 1 + r() * 2.2, d = "";
        for (var t = 0; t <= 36; t++) {
          var a = t / 36 * 6.283, rr = R + Math.sin(a * 3 + ph) * amp + Math.sin(a * 5 + ph * 2) * amp * 0.5;
          d += (t ? "L" : "M") + f(104 + Math.cos(a) * rr) + " " + f(98 + Math.sin(a) * rr);
        }
        out += '<path d="' + d + 'Z"/>';
      }
      return out;
    },
    bark: function (r) {
      var out = "";
      for (var x = -50; x <= 50; x += 10) {
        var h = Math.sqrt(58 * 58 - x * x), ph = r() * 6.28, d = "";
        for (var t = 0; t <= 12; t++) {
          var y = -h + (2 * h) * t / 12;
          d += (t ? "L" : "M") + f(100 + x + Math.sin(y / 14 + ph) * 2.6) + " " + f(100 + y);
        }
        out += '<path d="' + d + '"/>';
      }
      return out;
    },
    leaf: function (r) {
      var tilt = Math.round(-30 + r() * 20), v = "";
      for (var i = 0; i < 5; i++) {
        var y = 70 + i * 14, w = 30 - Math.abs(i - 2) * 7;
        v += '<path d="M100 ' + (y + 8) + "L" + (100 - w) + " " + (y - 4) + "M100 " + (y + 8) + "L" + (100 + w) + " " + (y - 4) + '"/>';
      }
      return '<g transform="rotate(' + tilt + ' 100 100)"><path d="M100 42C140 66 140 128 100 160C60 128 60 66 100 42Z"/><path d="M100 42V160"/>' + v + "</g>";
    },
    drop: function () {
      return '<path d="M100 44C124 78 136 96 136 116a36 36 0 0 1-72 0C64 96 76 78 100 44Z"/>' +
             '<path d="M100 70C114 92 120 103 120 116a20 20 0 0 1-40 0C80 103 86 92 100 70Z"/>';
    },
    wave: function (r) {
      var out = "";
      for (var y = -40; y <= 40; y += 16) {
        var w = Math.sqrt(58 * 58 - y * y), ph = r() * 6.28, d = "";
        for (var t = 0; t <= 16; t++) {
          var x = -w + (2 * w) * t / 16;
          d += (t ? "L" : "M") + f(100 + x) + " " + f(100 + y + Math.sin(x / 9 + ph) * 4);
        }
        out += '<path d="' + d + '"/>';
      }
      return out;
    },
    seed: function (r) {
      var out = "", n = 9 + Math.floor(r() * 4);
      for (var i = 0; i < n; i++) {
        var a = i / n * 6.283;
        out += '<ellipse cx="' + f(100 + Math.cos(a) * 40) + '" cy="' + f(100 + Math.sin(a) * 40) + '" rx="6" ry="10" transform="rotate(' + f(a * 57.3 + 90) + " " + f(100 + Math.cos(a) * 40) + " " + f(100 + Math.sin(a) * 40) + ')"/>';
      }
      return out + '<circle cx="100" cy="100" r="14"/><circle cx="100" cy="100" r="5"/>';
    },
    rings: function () {
      return '<circle cx="100" cy="100" r="52"/><circle cx="100" cy="100" r="34"/><circle cx="100" cy="100" r="16"/>';
    }
  };

  function embossed(shapes, off) {
    return '<g class="e-lo" transform="translate(-' + off + " -" + off + ')">' + shapes + "</g>" +
           '<g class="e-hi" transform="translate(' + off + " " + off + ')">' + shapes + "</g>" +
           '<g class="e-mid">' + shapes + "</g>";
  }
  var sealCache = {};
  function seal(p) {
    if (sealCache[p.id]) return sealCache[p.id];
    var draw = motifs[p.art] || motifs.rings;
    var shapes = '<circle cx="100" cy="100" r="95"/><circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="70"/>' + draw(rng(p.id));
    return (sealCache[p.id] = '<svg class="seal" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + embossed(shapes, 1.1) + "</svg>");
  }
  /* Small version for rows: rings only, heavier line. */
  function sealSmall() {
    return '<svg class="seal seal--sm" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
      embossed('<circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="10.5"/><circle cx="20" cy="20" r="5"/>', 0.7) + "</svg>";
  }
  function ring(n, cls) { return '<span class="ring ' + (cls || "") + '" aria-hidden="true">' + (n != null ? "<span>" + n + "</span>" : "") + "</span>"; }

  /* ============================== cart =================================
     { productId: quantity }, kept in localStorage so it survives reload.
     `picks` remembers which alternative the visitor chose for each ritual. */

  var CART_KEY = "ulo.bath.v1", PILOT_KEY = "ulo.pilot.v1", PICK_KEY = "ulo.picks.v1";
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: lasts for the visit */ } }
  var cart = read(CART_KEY) || {};
  var picks = read(PICK_KEY) || {};
  function cleanCart() { Object.keys(cart).forEach(function (id) { if (!buyable(product(id)) || !(cart[id] > 0)) delete cart[id]; }); }
  cleanCart();

  /* For a choose-one ritual: something already in the cart, else the saved pick, else the first. */
  function pickOf(r) {
    var ps = ritualBuyable(r);
    var saved = ps.filter(function (p) { return p.id === picks[r.id]; })[0];
    var inCart = ps.filter(function (p) { return cart[p.id]; })[0];
    return saved || inCart || ps[0];
  }
  /* What "add this ritual" means: the pick for choose-one, everything otherwise. */
  function chosen(r) { return isOne(r) ? [pickOf(r)].filter(Boolean) : ritualBuyable(r); }
  function chosenForSequence() {
    var all = [];
    sequence().forEach(function (r) { chosen(r).forEach(function (p) { if (all.indexOf(p) < 0) all.push(p); }); });
    return all;
  }

  function count() { return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0); }
  function setQty(id, q) {
    q = Math.max(0, Math.min(20, q));
    if (q === 0) delete cart[id]; else cart[id] = q;
    write(CART_KEY, cart);
    paintCount(true);
  }
  function addMany(ids) {
    ids.forEach(function (id) { if (buyable(product(id))) cart[id] = Math.min(20, (cart[id] || 0) + 1); });
    write(CART_KEY, cart);
    paintCount(true);
    paintButtons();
  }
  /* Cart lines come out in the order they are used: ritual by ritual. */
  function cartLines() {
    var order = [];
    sequence().concat(D.rituals).forEach(function (r) {
      (r.products || []).forEach(function (id) { if (order.indexOf(id) < 0) order.push(id); });
    });
    D.products.forEach(function (p) { if (order.indexOf(p.id) < 0) order.push(p.id); });
    return order.filter(function (id) { return cart[id]; }).map(product);
  }
  function paintCount(bump) {
    var n = count();
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = n;
      var holder = el.parentNode;
      holder.classList.toggle("has", n > 0);
      if (bump) { holder.classList.remove("stamp"); void holder.offsetWidth; holder.classList.add("stamp"); }
    });
    document.querySelectorAll("[data-count-sr]").forEach(function (el) { el.textContent = n + (n === 1 ? " item" : " items"); });
  }
  function paintButtons() {
    document.querySelectorAll("[data-add]").forEach(function (btn) {
      var p = product(btn.getAttribute("data-add"));
      if (!p) return;
      var n = cart[p.id];
      btn.innerHTML = btn.hasAttribute("data-long")
        ? (n ? "Add another <small>" + n + " in " + esc(CART) + "</small>" : "Add " + esc(p.name) + " to " + esc(CART))
        : (n ? "Add <small>· " + n + "</small>" : "Add");
      btn.setAttribute("aria-label", "Add " + p.name + " to " + CART + (n ? ", " + n + " already in" : ""));
      btn.classList.toggle("is-in", !!n);
    });
  }
  var toastTimer;
  function toast(html) {
    var t = document.getElementById("toast");
    t.innerHTML = html;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3600);
  }

  /* ============================ components ============================= */

  function addBtn(p, opts) {
    opts = opts || {};
    if (!buyable(p)) return '<span class="tag">Coming</span>';
    return '<button class="btn ' + (opts.cls || "") + '" type="button" data-add="' + p.id + '"' + (opts.long ? " data-long" : "") +
           ' aria-label="Add ' + esc(p.name) + " to " + esc(CART) + '">Add</button>';
  }
  function addRitualBtn(r, cls) {
    var ps = chosen(r);
    if (!ps.length) return "";
    var label = ps.length === 1 ? "Add " + esc(ps[0].name) : "Add all " + words(ps.length);
    return '<button class="btn ' + (cls || "") + '" type="button" data-add-ritual="' + r.id + '" aria-label="Add ' + esc(listNames(ps)) +
           " to " + esc(CART) + '">' + label + "</button>";
  }
  function ritualLinks(p) {
    var rs = ritualsOf(p.id);
    if (!rs.length) return "";
    return '<p class="uses"><span class="uses__ico" aria-hidden="true"></span><span class="sr">Used in </span>' +
      rs.map(function (r) { return '<a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a>"; }).join('<span aria-hidden="true"> · </span>') + "</p>";
  }

  /* Shop card: a plate of coloured stock with the seal pressed into it. */
  function card(p) {
    var href = "#/product/" + p.id;
    var meta = [scentName(p), whenName(p)].filter(Boolean).join(" · ");
    return '<article class="card' + (buyable(p) ? "" : " card--coming") + '" style="' + pStock(p) + '">' +
      '<a class="card__plate stock" href="' + href + '" tabindex="-1" aria-hidden="true">' + seal(p) +
        local(p.local, "card__local emboss") +
        (buyable(p) ? "" : '<span class="tag tag--on">Coming</span>') +
      "</a>" +
      '<div class="card__body">' +
        '<h3 class="card__name"><a href="' + href + '">' + esc(p.name) + "</a></h3>" +
        '<p class="card__desc">' + esc(p.descriptor) + "</p>" +
        (mainOf(p).length ? '<p class="card__ings"><span class="sr">Main ingredients: </span>' + mainOf(p).map(function (i) { return esc(i.name); }).join(" · ") + "</p>" : "") +
        (meta ? '<p class="card__meta">' + esc(meta) + "</p>" : "") +
        ritualLinks(p) +
        '<div class="card__buy">' + (buyable(p) ? price(p) + addBtn(p) : '<span class="card__later">Not yet for sale</span>') + "</div>" +
      "</div></article>";
  }

  /* Compact product line, used inside rituals and suggestions. */
  function row(p, opts) {
    opts = opts || {};
    var href = "#/product/" + p.id, v = verbs(p);
    return '<li class="row' + (opts.current ? " is-current" : "") + '">' +
      '<a class="row__seal stock" style="' + pStock(p) + '" href="' + href + '" tabindex="-1" aria-hidden="true">' + sealSmall() + "</a>" +
      '<div class="row__txt"><a class="row__name" href="' + href + '">' + esc(p.name) + local(p.local) + "</a>" +
      '<span class="row__desc">' + esc(p.descriptor) + (scentName(p) ? " · " + esc(scentName(p)) : "") + "</span>" +
      (opts.verbs && v.length ? '<span class="row__verbs">' + v.map(esc).join(' <span aria-hidden="true">›</span> ') + "</span>" : "") + "</div>" +
      addBtn(p, { cls: "btn--sm" }) + "</li>";
  }

  /* A ritual as a chapter: what it is, and what you do it with. */
  function chapter(r, i, total, h) {
    h = h || "h3";
    var ps = ritualProducts(r);
    var lead = isOne(r) ? pickOf(r) : ps[0];
    var label = (total > 1 ? cap(words(i + 1)) + " · " : "") + esc(r.when || "");
    return '<section class="chapter stock" style="' + rStock(r) + '">' +
      (lead ? '<div class="chapter__bg">' + seal(lead) + "</div>" : "") +
      '<p class="label">' + label + "</p>" +
      "<" + h + ' class="chapter__name"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a></" + h + ">" +
      (r.intro ? '<p class="chapter__intro">' + esc(r.intro) + "</p>" : "") +
      '<p class="label label--rule">' + (ps.length > 1 ? (isOne(r) ? "Choose one of " + words(ps.length) : "You use all " + words(ps.length)) : "You do it with") + "</p>" +
      '<ul class="rows">' + ps.map(function (p) { return row(p, { verbs: true }); }).join("") + "</ul>" +
      '<div class="chapter__act">' + (!isOne(r) && ritualBuyable(r).length > 1 ? addRitualBtn(r) : "") +
        '<a class="more" href="#/ritual/' + r.id + '">Every step <span aria-hidden="true">→</span></a></div>' +
      "</section>";
  }

  /* The steps of one product. This is the ritual. */
  function stepsList(p, cls) {
    return '<ol class="steps ' + (cls || "") + '">' + (p.steps || []).map(function (s, n) {
      return '<li class="step">' + ring(n + 1) + '<div class="step__txt"><h4 class="step__verb">' + esc(s.verb) + "</h4><p>" + esc(s.text) + "</p></div></li>";
    }).join("") + "</ol>";
  }

  /* Choose-one switch for a ritual. Used on the ritual page and in the builder. */
  function pickSwitch(r, label) {
    var cur = pickOf(r);
    return '<div class="switch" role="group" aria-label="' + esc(label || "Choose one for " + r.name) + '">' + ritualBuyable(r).map(function (p) {
      return '<button type="button" class="switch__b" data-pick="' + r.id + ":" + p.id + '" aria-pressed="' + (cur === p) + '" style="' + pStock(p) + '">' +
        '<span class="dot stock" aria-hidden="true"></span>' + esc(p.name) + "</button>";
    }).join("") + "</div>";
  }

  function builder() {
    var seq = sequence(), all = chosenForSequence();
    if (all.length < 2) return "";
    return '<section class="whole" id="builder" tabindex="-1" aria-labelledby="builder-h"><header class="whole__head"><p class="label">' + cap(words(seq.length)) + ' rituals, one basket</p>' +
      '<h3 class="h-serif" id="builder-h">' + esc(D.home.builderTitle) + '</h3><p class="lede">' + esc(D.home.builderIntro) + "</p></header>" +
      '<ol class="build">' + seq.map(function (r, i) {
        return "<li>" + ring(i + 1) + '<div class="build__txt"><p class="build__r"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a> <span>" + esc(r.when || "") + "</span></p>" +
          (isOne(r) && ritualBuyable(r).length > 1 ? pickSwitch(r)
            : '<p class="build__fixed">' + ritualBuyable(r).map(function (p) { return '<span style="' + pStock(p) + '"><span class="dot stock" aria-hidden="true"></span>' + esc(p.name) + "</span>"; }).join("") + "</p>") +
          "</div></li>";
      }).join("") + "</ol>" +
      '<div class="whole__act"><button class="btn btn--lg" type="button" data-add-seq>Add ' + esc(listNames(all)) + "</button>" +
      '<p class="fine">' + cap(words(all.length)) + " products, in the order you use them. " + esc(B.priceNote) + "</p></div></section>";
  }

  /* ======================= the order, as a map =========================
     Home page. The rituals are stamped discs joined by arrows: daily rituals
     on the main line, a weekly one on a branch between the first two.
     Choosing a disc stamps its products in, one after another, in the
     order they are used. Motion only runs on entering view or on a click,
     and is off under prefers-reduced-motion (the end state is the base style). */

  var flowSel = null;
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function flowShape(seq) {
    var weekly = function (r) { return r.perWeek && r.perWeek < 7; };
    var mainLine = seq.filter(function (r) { return !weekly(r); }), branch = seq.filter(weekly);
    return mainLine.length === 2 && branch.length === 1 ? { main: mainLine, branch: branch[0] } : { main: seq, branch: null };
  }

  /* Geometry in viewBox units: w = wide map (1000 across), t = tall map (360 across). */
  function flowGeometry(shape) {
    if (shape.branch) {
      var a = shape.main[0], b = shape.main[1], p = shape.branch;
      return {
        W: [1000, 400], T: [360, 570],
        nodes: [[a, 170, 130, 110, 85], [p, 500, 300, 250, 285], [b, 830, 130, 110, 485]],
        paths: [
          { to: b.id, w: "M262 130 L738 130", wh: [738, 130, 0], t: "M110 157 L110 413", th: [110, 413, 90],
            label: "every day", lw: [500, 114, 0], lt: [92, 285, -90] },
          { to: p.id, w: "M236 196 C290 290 340 300 408 300", wh: [408, 300, 0], t: "M165 105 C235 115 250 160 250 213", th: [250, 213, 90],
            label: "once a week", lw: [300, 330, 0], lt: [305, 140, 0] },
          { to: b.id, w: "M592 300 C660 300 710 290 764 196", wh: [764, 196, -60], t: "M250 357 C250 410 225 455 172 478", th: [172, 478, 156] }
        ]
      };
    }
    var n = shape.main.length, g = { W: [1000, 260], T: [360, 95 * 2 + (n - 1) * 230], nodes: [], paths: [] };
    shape.main.forEach(function (r, i) {
      var x = 1000 * (i + 0.5) / n, y = 95 + i * 230;
      g.nodes.push([r, x, 130, 180, y]);
      if (i) {
        var px = 1000 * (i - 0.5) / n;
        g.paths.push({ to: r.id, w: "M" + (px + 92) + " 130 L" + (x - 92) + " 130", wh: [x - 92, 130, 0],
                       t: "M180 " + (y - 230 + 72) + " L180 " + (y - 72), th: [180, y - 72, 90] });
      }
    });
    return g;
  }

  function flowSvg(g, wide) {
    var V = wide ? g.W : g.T, k = wide ? "w" : "t";
    return '<svg class="flow__svg flow__svg--' + k + '" viewBox="0 0 ' + V[0] + " " + V[1] + '" aria-hidden="true" focusable="false">' +
      g.paths.map(function (p, i) {
        var h = p[k + "h"], l = p["l" + k];
        return '<g class="flow__arrow" data-to="' + p.to + '" style="--d:' + (i * 0.28) + 's">' +
          '<path class="flow__line" pathLength="1" d="' + p[k] + '"/>' +
          '<path class="flow__head" d="M-11,-6 L0,0 L-11,6" transform="translate(' + h[0] + " " + h[1] + ") rotate(" + h[2] + ')"/>' +
          (p.label ? '<text class="flow__lbl" transform="translate(' + l[0] + " " + l[1] + ") rotate(" + l[2] + ')">' + esc(p.label) + "</text>" : "") +
          "</g>";
      }).join("") + "</svg>";
  }

  function flowMap(seq) {
    var g = flowGeometry(flowShape(seq));
    var nodes = g.nodes.map(function (nd) {
      var r = nd[0], i = seq.indexOf(r), lead = isOne(r) ? pickOf(r) : ritualProducts(r)[0];
      var pos = "--x:" + (nd[1] / g.W[0] * 100) + "%;--y:" + (nd[2] / g.W[1] * 100) + "%;--tx:" + (nd[3] / g.T[0] * 100) + "%;--ty:" + (nd[4] / g.T[1] * 100) + "%;";
      return '<button type="button" class="flow__node stock" data-flow="' + r.id + '" aria-pressed="' + (r.id === flowSel) + '" aria-controls="flow-stage" style="' + rStock(r) + pos + "--n:" + i + '">' +
        (lead ? '<span class="flow__bg" aria-hidden="true">' + seal(lead) + "</span>" : "") +
        '<span class="flow__no" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="flow__nm">' + esc(r.name) + '</span><span class="flow__wh">' + esc(r.when || "") + "</span></button>";
    }).join("");
    return '<div class="flow__map" style="--wa:' + g.W[0] + "/" + g.W[1] + ";--ta:" + g.T[0] + "/" + g.T[1] + '">' +
      flowSvg(g, true) + flowSvg(g, false) + nodes + "</div>";
  }

  function stepLine(s) {
    if (!s) return "";
    var t = s.text, v = s.verb;
    var rest = t.toLowerCase().indexOf(v.toLowerCase()) === 0 ? t.slice(v.length) : " " + t.charAt(0).toLowerCase() + t.slice(1);
    return '<p class="flow__step"><b>' + esc(v) + "</b>" + esc(rest) + "</p>";
  }

  function flowStage(r) {
    var seq = sequence(), ps = ritualProducts(r), one = isOne(r), solo = ps.length === 1, n = seq.indexOf(r);
    var items = ps.map(function (p, i) {
      var href = "#/product/" + p.id;
      return (one && i ? '<li class="flow__or" style="--i:' + i + '" aria-hidden="true"><span>or</span></li>' : "") +
        '<li class="flow__item" style="' + pStock(p) + "--i:" + i + '">' +
          '<a class="flow__disc stock" href="' + href + '" tabindex="-1" aria-hidden="true">' + seal(p) +
            (one || solo ? "" : '<span class="flow__num">' + (i + 1) + "</span>") + "</a>" +
          '<div class="flow__txt"><a class="flow__name" href="' + href + '">' + esc(p.name) + "</a>" + local(p.local, "flow__local") +
            '<p class="flow__desc">' + esc(p.descriptor) + "</p>" + stepLine((p.steps || [])[0]) +
            (one || solo ? '<div class="flow__add">' + addBtn(p, { cls: "btn--sm" }) + "</div>" : "") + "</div>" +
          (!one && i < ps.length - 1 ? '<span class="flow__link" aria-hidden="true"></span>' : "") +
        "</li>";
    }).join("");
    return '<header class="flow__head"><p class="label">' + (n > -1 ? cap(words(n + 1)) + " · " : "") + esc(r.when || "") + "</p>" +
        '<h3 class="flow__title">' + esc(r.name) + "</h3>" + (r.intro ? '<p class="flow__intro">' + esc(r.intro) + "</p>" : "") + "</header>" +
      '<p class="label label--rule flow__count">' + (ps.length > 1 ? (one ? "Choose one of " + words(ps.length) : "You use all " + words(ps.length) + ", in this order") : "You do it with") + "</p>" +
      '<ol class="flow__track' + (one ? " flow__track--one" : "") + '" style="--k:' + ps.length + '">' + items + "</ol>" +
      '<div class="flow__act">' + (!one && ritualBuyable(r).length > 1 ? addRitualBtn(r, "btn--lg") : "") +
        '<a class="more" href="#/ritual/' + r.id + '">Every step of ' + esc(r.name.toLowerCase()) + ' <span aria-hidden="true">→</span></a></div>';
  }

  function flow(seq) {
    if (!seq.length) return "";
    if (!flowSel || !ritual(flowSel)) flowSel = seq[0].id;
    return '<div class="flow">' + flowMap(seq) +
      '<p class="flow__hint"><span aria-hidden="true">↑</span> Choose a ritual to see what goes in</p>' +
      '<div class="flow__stage" id="flow-stage">' + flowStage(ritual(flowSel)) + "</div>" +
      '<p class="sr" aria-live="polite" id="flow-say"></p></div>';
  }

  function flowPlay(el, lead) {
    if (!el || REDUCE) return;
    el.style.setProperty("--lead", (lead || 0) + "ms");
    el.classList.remove("is-playing"); void el.offsetWidth; el.classList.add("is-playing");
  }
  function flowLight(root) {
    root.querySelectorAll(".flow__arrow").forEach(function (a) { a.classList.toggle("is-lit", a.getAttribute("data-to") === flowSel); });
  }
  /* A dot runs along each arrow into the chosen ritual, then its products stamp in. */
  function flowRun(root) {
    var svg = Array.prototype.filter.call(root.querySelectorAll(".flow__svg"), function (s) { return s.getBoundingClientRect().width > 0; })[0];
    if (!svg || REDUCE) return 0;
    var ran = 0;
    svg.querySelectorAll('.flow__arrow[data-to="' + flowSel + '"] .flow__line').forEach(function (line) {
      var NS = "http://www.w3.org/2000/svg", dot = document.createElementNS(NS, "circle"), mv = document.createElementNS(NS, "animateMotion");
      dot.setAttribute("r", svg.classList.contains("flow__svg--w") ? 7 : 6); dot.setAttribute("class", "flow__dot");
      mv.setAttribute("dur", "0.5s"); mv.setAttribute("fill", "freeze"); mv.setAttribute("begin", "indefinite");
      mv.setAttribute("path", line.getAttribute("d")); mv.setAttribute("calcMode", "spline");
      mv.setAttribute("keyTimes", "0;1"); mv.setAttribute("keySplines", ".4 0 .2 1");
      dot.appendChild(mv); svg.appendChild(dot); mv.beginElement(); ran = 1;
      setTimeout(function () { dot.remove(); }, 900);
    });
    return ran ? 420 : 0;
  }

  var flowIo;
  function watchFlow() {
    var root = main.querySelector(".flow");
    if (!root) return;
    flowLight(root);
    if (REDUCE || !("IntersectionObserver" in window)) { root.classList.add("is-in"); return; }
    if (flowIo) flowIo.disconnect();
    flowIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        root.classList.add("is-in");
        flowPlay(root.querySelector(".flow__stage"), 900);
        flowIo.disconnect();
      });
    }, { threshold: 0.25 });
    flowIo.observe(root);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-flow]");
    if (!t) return;
    var root = t.closest(".flow"), r = ritual(t.getAttribute("data-flow"));
    if (!root || !r) return;
    flowSel = r.id;
    root.querySelectorAll("[data-flow]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === t)); });
    flowLight(root);
    t.classList.remove("is-hit"); void t.offsetWidth; t.classList.add("is-hit");
    var stage = root.querySelector(".flow__stage");
    stage.innerHTML = flowStage(r);
    paintButtons();
    var said = root.querySelector("#flow-say");
    if (said) said.textContent = r.name + ": " + listNames(ritualProducts(r), isOne(r) ? "or" : "and") + ".";
    flowPlay(stage, flowRun(root));
    /* On a phone the stage is below the map: bring it up so the stamping is seen. */
    if (stage.getBoundingClientRect().top > window.innerHeight * 0.62) setTimeout(function () { scrollToId("flow-stage"); }, REDUCE ? 0 : 260);
  });

  function safetyBlock() {
    if (!D.safety) return "";
    return '<aside class="safety" aria-labelledby="safety-h">' + LOGO.mark("mark--ink") + '<div><h3 class="label" id="safety-h">' + esc(D.safety.title) + "</h3><ul>" +
      D.safety.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></aside>";
  }
  function cautionList(p) {
    return '<ul class="caut">' + (p.cautions || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  function thenLink(next, big) {
    var ps = ritualBuyable(next);
    return '<a class="then' + (big ? " then--big stock" : "") + '" href="#/ritual/' + next.id + '" style="' + rStock(next) + '"><span class="label">Then</span><span class="then__name">' + esc(next.name) +
      '</span><span class="then__with">' + esc(listNames(ps, isOne(next) ? "or" : "and")) + '</span><span aria-hidden="true" class="then__arrow">→</span></a>';
  }

  function figure(ph, cls) {
    if (!ph) return "";
    return '<figure class="fig ' + (cls || "") + '"><img src="' + esc(ph.src) + '" alt="' + esc(ph.alt) + '" width="' + ph.w + '" height="' + ph.h +
      '" loading="lazy" decoding="async"><figcaption>' + esc(ph.caption || "") + "</figcaption></figure>";
  }

  /* A main ingredient: its photograph, its name, and where it is used.
     Full ingredient lists are not shown anywhere on the site. */
  function credit(ph) {
    if (!ph || !ph.credit) return "";
    return ph.href ? '<a href="' + esc(ph.href) + '" rel="noopener">' + esc(ph.credit) + "</a>" : esc(ph.credit);
  }
  function ingPhoto(i, cls) {
    var ph = i.photo;
    if (!ph) return '<span class="ingt__none ' + (cls || "") + '" aria-hidden="true">' + ring(null, "ring--empty") + "</span>";
    return '<img class="' + (cls || "") + '" src="' + esc(ph.src) + '" alt="' + esc(ph.alt || "") + '" width="' + ph.w + '" height="' + ph.h + '" loading="lazy" decoding="async">';
  }
  function usedIn(i, except) {
    var ps = productsWith(i).filter(function (p) { return p !== except; });
    if (!ps.length) return "";
    return '<p class="ingt__in"><span class="label">' + (except ? "Also in" : "In") + "</span> " +
      ps.map(function (p) { return '<a href="#/product/' + p.id + '">' + esc(p.name) + "</a>"; }).join('<span aria-hidden="true"> · </span>') + "</p>";
  }
  function ingTile(i, opts) {
    opts = opts || {};
    return '<li class="ingt"><a class="ingt__img" href="#/ingredients#ing-' + i.id + '" tabindex="-1" aria-hidden="true">' + ingPhoto(i) + "</a>" +
      '<h3 class="ingt__name"><a href="#/ingredients#ing-' + i.id + '">' + esc(i.name) + "</a>" + local(i.local) + "</h3>" +
      (opts.note && i.note ? '<p class="ingt__note">' + esc(i.note) + "</p>" : "") +
      (opts.used ? usedIn(i, opts.except) : "") + "</li>";
  }
  function ingStrip(list, opts) {
    return '<ul class="ings" data-n="' + list.length + '">' + list.map(function (i) { return ingTile(i, opts); }).join("") + "</ul>";
  }

  function atlas(intro) {
    if (!(D.future || []).length) return "";
    return '<section class="sec wrap atlas"><header class="sec__head"><p class="label">Future chapters</p><h2 class="h-serif">Other baths, later</h2>' +
      '<p class="lede">' + esc(intro) + '</p></header><ul class="atlas__list">' +
      D.future.map(function (x) {
        return "<li>" + ring(null, "ring--empty") + '<span class="atlas__place">' + esc(x.place) + '</span><span class="atlas__name">' + esc(x.name) + '</span><span class="atlas__note">' + esc(x.note) + "</span></li>";
      }).join("") + "</ul></section>";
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
      "<p>" + esc(L.bandText) + '</p><a class="btn btn--lg" href="#/list">' + esc(L.cta) + "</a></div>" +
      stageTrack() + "</div></section>";
  }

  /* ============================== views ================================ */

  var views = {};

  views.home = function () {
    var seq = sequence();
    var coming = D.products.filter(function (p) { return !buyable(p); });
    var rhythm = seq.filter(function (r) { return r.perWeek; });

    var html = '<section class="hero stock"><div class="wrap hero__in">' +
        LOGO.lockup(B.name, B.triad) +
        '<div class="hero__txt"><p class="label hero__line">' + esc(B.line || "") + '</p><h1 class="hero__h">' + esc(B.tagline) + "</h1>" +
        '<p class="hero__sub">' + esc(D.home.sub) + "</p>" +
        '<div class="hero__act"><button class="btn btn--lg" type="button" data-scroll="sequence">Start with the rituals</button>' +
        '<a class="btn btn--ghost btn--lg" href="#/shop">Shop all ' + words(D.products.length) + "</a></div></div>" +
      "</div></section>";

    if ((D.ingredients || []).length) {
      html += '<section class="sec wrap" id="ingredients" aria-labelledby="ings-h"><header class="sec__head"><p class="label">' + cap(words(D.ingredients.length)) + " main ingredients</p>" +
        '<h2 class="h-serif" id="ings-h">What it is made from</h2><p class="lede">' + esc(D.ingredientsIntro || "") + "</p></header>" +
        ingStrip(D.ingredients, { used: true }) +
        '<p class="ings__more"><a class="more" href="#/ingredients">About each ingredient <span aria-hidden="true">→</span></a></p></section>';
    }

    html += '<section class="sec wrap" id="sequence" tabindex="-1">' +
      '<header class="sec__head"><p class="label">' + cap(words(seq.length)) + " ritual" + (seq.length === 1 ? "" : "s") + ", in order</p>" +
      '<h2 class="h-serif">' + esc(D.home.sequenceTitle) + '</h2><p class="lede">' + esc(D.home.sequenceIntro) + "</p></header>" +
      flow(seq) + builder() + "</section>";

    if (rhythm.length) {
      html += '<section class="sec wrap week"><header class="sec__head"><p class="label">One week</p><h2 class="h-serif">How often</h2></header>' +
        '<div class="week__rows">' + rhythm.map(function (r) {
          var dots = "";
          for (var d = 0; d < 7; d++) dots += '<span class="day' + (d < r.perWeek ? " on" : "") + '"></span>';
          return '<a class="week__row" href="#/ritual/' + r.id + '" style="' + rStock(r) + '"><span class="week__name">' + esc(r.name) + "</span>" +
            '<span class="week__days" role="img" aria-label="' + r.perWeek + ' of 7 days">' + dots + "</span>" +
            '<span class="week__when">' + esc(r.when) + "</span></a>";
        }).join("") + "</div></section>";
    }

    if (coming.length) {
      html += '<section class="sec wrap"><header class="sec__head"><p class="label">Not yet for sale</p><h2 class="h-serif">Coming later</h2></header>' +
        '<div class="grid grid--small">' + coming.slice(0, 4).map(card).join("") + "</div></section>";
    }

    if ((D.collections || []).length) html += '<section class="sec wrap">' + D.collections.map(collectionPanel).join("") + "</section>";
    html += atlas("These are not products and cannot be ordered.");

    html += '<section class="sec wrap teaser"><div class="teaser__img">' + figure(D.story.portrait) + "</div>" +
      '<div class="teaser__txt"><p class="label">' + esc(D.story.teaserLabel || "") + '</p><h2 class="h-serif">' + esc(D.story.title) + "</h2>" +
      '<p class="lede">' + esc(D.story.teaser) + '</p><a class="more" href="#/story">Read the story <span aria-hidden="true">→</span></a></div></section>';

    return { title: B.name + " — " + B.tagline, html: html + pilotStrip() };
  };

  views.shop = function (arg, q) {
    var filt = q.f || "all";
    function used(list, field) { return (list || []).filter(function (x) { return D.products.some(function (p) { return p[field] === x.id; }); }); }
    var whens = used(D.whens, "when"), scents = used(D.scents, "scent"), cats = used(D.categories, "category"), colls = used(D.collections, "collection");
    var anyComing = D.products.some(function (p) { return !buyable(p); });
    function chip(id, label, n) {
      return '<a class="chip" href="#/shop' + (id === "all" ? "" : "?f=" + encodeURIComponent(id)) + '"' + (filt === id ? ' aria-current="true"' : "") + ">" + esc(label) +
        (n != null ? " <small>" + n + "</small>" : "") + "</a>";
    }
    function group(label, prefix, list) {
      return list.length > 1 ? '<div class="chips__g"><span class="chips__l">' + label + "</span>" + list.map(function (x) { return chip(prefix + x.id, x.name); }).join("") + "</div>" : "";
    }
    var list = D.products.filter(function (p) {
      if (filt === "coming") return !buyable(p);
      if (filt.indexOf("w:") === 0) return p.when === filt.slice(2);
      if (filt.indexOf("s:") === 0) return p.scent === filt.slice(2);
      if (filt.indexOf("c:") === 0) return p.category === filt.slice(2);
      if (filt.indexOf("k:") === 0) return p.collection === filt.slice(2);
      return true;
    }).sort(function (a, b) { return (buyable(b) ? 1 : 0) - (buyable(a) ? 1 : 0); });

    var html = '<section class="page-head wrap"><p class="label">Shop</p><h1 class="h-serif h-serif--xl">Everything we make</h1>' +
      '<p class="lede">' + cap(words(D.products.length)) + " products for the bath, each with its ritual. " + esc(B.priceNote) + "</p></section>" +
      (colls.length === 1 ? '<div class="wrap coll-wrap">' + collectionPanel(colls[0]) + "</div>" : "");

    html += '<section class="wrap" aria-labelledby="all-h"><h2 class="sr" id="all-h">Products</h2>' +
      '<nav class="chips" aria-label="Filter products">' + '<div class="chips__g">' + chip("all", "All", D.products.length) + "</div>" +
      group("Edition", "k:", colls) + group("When", "w:", whens) + group("Scent", "s:", scents) + group("For", "c:", cats) +
      (anyComing ? '<div class="chips__g">' + chip("coming", "Coming later") + "</div>" : "") + "</nav>" +
      '<div class="grid" id="grid">' + (list.length ? list.map(card).join("") : '<p class="empty">Nothing here yet.</p>') + "</div></section>";

    html += '<section class="wrap sets-wrap" aria-labelledby="sets-h"><h2 class="label" id="sets-h">Or shop by ritual</h2><div class="sets">' +
      D.rituals.map(function (r) {
        var ps = ritualBuyable(r);
        return '<article class="set stock" style="' + rStock(r) + '"><p class="label">' + esc(r.when || "") + "</p>" +
          '<h3 class="set__name"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a></h3>" +
          '<p class="set__with">' + (ps.length ? esc(listNames(ps, isOne(r) ? "or" : "and")) : "Nothing for sale yet") + "</p>" +
          '<div class="set__act">' + (isOne(r) && ps.length > 1 ? '<a class="btn btn--sm" href="#/ritual/' + r.id + '">Choose one</a>' : addRitualBtn(r, "btn--sm")) +
          '<a class="more" href="#/ritual/' + r.id + '">The steps <span aria-hidden="true">→</span></a></div></article>';
      }).join("") + "</div></section>";

    return { title: "Shop", html: html + pilotStrip() };
  };

  views.product = function (id) {
    var p = product(id);
    if (!p) return views.missing();
    var rs = ritualsOf(p.id);
    var cat = find(D.categories, p.category);
    var mains = mainOf(p);
    var facts = [["What", p.format], ["Pack", p.pack], ["When", whenName(p)], ["Scent", scentName(p)], ["Edition", (collectionOf(p) || {}).name ? collectionOf(p).name + (collectionOf(p).origin ? ", " + collectionOf(p).origin : "") : ""]].filter(function (x) { return x[1]; });

    var html = '<article class="pdp" style="' + pStock(p) + '">' +
      '<section class="pdp__top"><div class="pdp__plate stock">' + seal(p) + local(p.local, "pdp__local emboss") + "</div>" +
      '<div class="pdp__buy"><p class="crumbs"><a href="#/shop">Shop</a>' + (collectionOf(p) ? ' <span aria-hidden="true">/</span> ' + esc(collectionLabel(collectionOf(p))) + ": " + esc(collectionOf(p).name) : "") + (cat ? ' <span aria-hidden="true">/</span> ' + esc(cat.name) : "") + "</p>" +
      '<h1 class="pdp__name">' + esc(p.name) + "</h1>" +
      '<p class="pdp__desc">' + esc(p.descriptor) + "</p>" +
      '<p class="pdp__short">' + esc(p.short || "") + "</p>" +
      '<ul class="pills">' + [whenName(p), scentName(p), p.pack].filter(Boolean).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      (buyable(p)
        ? '<div class="pdp__cta">' + price(p) + addBtn(p, { cls: "btn--lg", long: true }) + "</div>" +
          '<p class="fine">' + esc(B.priceNote) + " " + esc((L.notice || [])[0] || "") + "</p>"
        : '<div class="pdp__cta"><span class="tag">Coming later</span><a class="btn btn--ghost" href="#/list">Tell me when</a></div><p class="fine">' + esc(p.statusNote || "") + "</p>") +
      "</div></section>";

    html += '<nav class="jump wrap" aria-label="On this page">' +
      ((p.steps || []).length ? '<button type="button" data-scroll="p-use">How to use</button>' : "") +
      '<button type="button" data-scroll="p-ing">' + (mains.length ? "Main ingredients" : "Details") + "</button>" +
      '<button type="button" data-scroll="p-care">Good to know</button></nav>';

    if ((p.steps || []).length || rs.length) {
      html += '<section class="sec wrap" id="p-use" tabindex="-1"><header class="sec__head"><p class="label">The ritual · ' + (p.steps || []).length + ' steps</p>' +
        '<h2 class="h-serif">How to use ' + esc(p.name) + "</h2></header>" +
        '<div class="use">' + stepsList(p, "steps--big") +
        '<div class="ctxs">' + rs.map(function (r) {
          var others = ritualBuyable(r).filter(function (o) { return o.id !== p.id; });
          var before = befores(r), next = r.then && ritual(r.then);
          return '<section class="ctx"><p class="label">Part of</p>' +
            '<h3 class="ctx__name"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a></h3>" +
            '<p class="ctx__when">' + esc(r.when || "") + (before.length ? ". Follows " + before.map(function (b) { return '<a href="#/ritual/' + b.id + '">' + esc(b.name.toLowerCase()) + "</a>"; }).join(" or ") : "") + ".</p>" +
            (others.length ? '<p class="label label--rule">' + (isOne(r) ? "Or, instead of " + esc(p.name) : "Used with") + '</p><ul class="rows">' + others.map(function (o) { return row(o); }).join("") + "</ul>" : "") +
            (next ? thenLink(next) : "") + "</section>";
        }).join("") + "</div></div></section>";
    }

    html += '<section class="sec wrap ing" id="p-ing" tabindex="-1"><header class="sec__head"><p class="label">' + (mains.length ? "Main ingredients" : "Details") + "</p>" +
      '<h2 class="h-serif">' + (mains.length ? "Made around " + esc(listNames(mains).toLowerCase()) : "What it is") + "</h2></header>" +
      (mains.length ? ingStrip(mains, { note: true, used: true, except: p }) : "") +
      '<div class="ing__foot"><dl class="facts">' + facts.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
      '<p class="fine">The full ingredient list is printed on the pack.</p></div></section>';

    html += '<section class="sec wrap care" id="p-care" tabindex="-1"><header class="sec__head"><p class="label">Care and cautions</p><h2 class="h-serif">Good to know</h2></header>' +
      '<div class="care__grid">' + ((p.cautions || []).length ? '<div><h3 class="label">About ' + esc(p.name) + "</h3>" + cautionList(p) + "</div>" : "") + safetyBlock() + "</div></section>";

    html += "</article>";
    return { title: p.name + ", " + p.descriptor.toLowerCase(), html: html + pilotStrip() };
  };

  views.ingredients = function (arg, q) {
    var list = D.ingredients || [];
    var html = '<section class="page-head wrap"><p class="label">Ingredients</p><h1 class="h-serif h-serif--xl">What it is made from</h1>' +
      '<p class="lede">' + esc(D.ingredientsIntro || "") + "</p>" +
      '<nav class="ingnav" aria-label="Ingredients on this page">' + list.map(function (i) {
        return '<button type="button" data-scroll="ing-' + i.id + '">' + esc(i.name) + "</button>";
      }).join("") + "</nav></section>" +
      '<div class="wrap feats">' + list.map(function (i, n) {
        var ps = productsWith(i);
        return '<section class="feat' + (n % 2 ? " feat--flip" : "") + '" id="ing-' + i.id + '" tabindex="-1" aria-labelledby="ing-' + i.id + '-h">' +
          '<figure class="feat__fig">' + ingPhoto(i) + (i.photo && i.photo.credit ? "<figcaption>" + credit(i.photo) + "</figcaption>" : "") + "</figure>" +
          '<div class="feat__txt"><p class="label">' + cap(words(n + 1)) + "</p>" +
          '<h2 class="feat__name" id="ing-' + i.id + '-h">' + esc(i.name) + "</h2>" + local(i.local, "feat__local") +
          (i.note ? '<p class="feat__note">' + esc(i.note) + "</p>" : "") +
          (ps.length ? '<p class="label label--rule">Used in</p><ul class="rows">' + ps.map(function (p) { return row(p); }).join("") + "</ul>" : "") +
          "</div></section>";
      }).join("") + "</div>" +
      '<p class="wrap fine ings__fine">These are the main ingredients. The full ingredient list of each product, including preservatives, is printed on its pack.</p>';
    return { title: "Ingredients", html: html + pilotStrip() };
  };

  views.rituals = function () {
    var html = '<section class="page-head wrap"><p class="label">Rituals</p><h1 class="h-serif h-serif--xl">What to do, and in what order</h1>' +
      '<p class="lede">' + esc(D.story.pull) + "</p></section>" +
      '<section class="wrap"><div class="chapters" data-n="' + D.rituals.length + '">' +
      D.rituals.map(function (r, i) { return chapter(r, i, D.rituals.length, "h2"); }).join("") + "</div></section>" +
      atlas("These are not products and cannot be ordered.");
    return { title: "Rituals", html: html + pilotStrip() };
  };

  views.ritual = function (id) {
    var r = ritual(id);
    if (!r) return views.missing();
    var ps = ritualProducts(r), buy = ritualBuyable(r);
    var one = isOne(r) && buy.length > 1;
    var cur = isOne(r) ? pickOf(r) : null;
    var next = r.then && ritual(r.then), before = befores(r);
    var lead = cur || ps[0];
    var shown = one ? [cur] : ps;

    var html = '<article class="rit" style="' + rStock(r) + '">' +
      '<section class="rit__top stock">' + (lead ? '<div class="chapter__bg">' + seal(lead) + "</div>" : "") +
      '<div class="wrap rit__top-in"><p class="crumbs"><a href="#/rituals">Rituals</a></p>' +
      '<h1 class="rit__name">' + esc(r.name) + "</h1>" + local(r.local, "rit__local emboss") +
      '<p class="rit__intro">' + esc(r.intro || "") + "</p>" +
      '<dl class="rit__meta">' +
        (r.when ? "<div><dt>When</dt><dd>" + esc(r.when) + "</dd></div>" : "") +
        "<div><dt>With</dt><dd>" + esc(listNames(ps, isOne(r) ? "or" : "and")) + "</dd></div>" +
        (before.length ? "<div><dt>Follows</dt><dd>" + before.map(function (b) { return '<a href="#/ritual/' + b.id + '">' + esc(b.name) + "</a>"; }).join(" or ") + "</dd></div>" : "") +
        (r.need ? "<div><dt>From your house</dt><dd>" + esc(r.need) + "</dd></div>" : "") + "</dl></div></section>" +

      '<div class="wrap rit__body"><section class="rit__steps" aria-labelledby="steps-h"><h2 class="label" id="steps-h">The steps</h2>' +
      (one ? '<p class="rit__choose">Choose one. The steps change with it.</p>' + pickSwitch(r) : "") +
      shown.map(function (p) {
        return '<div class="rit__with"><h3 class="rit__with-h"><span class="dot stock" style="' + pStock(p) + '" aria-hidden="true"></span>With ' + esc(p.name) + local(p.local) + "</h3>" +
          '<p class="rit__with-d">' + esc(p.descriptor) + (p.pack ? ". " + esc(p.pack) : "") + ".</p>" +
          stepsList(p, "steps--big") +
          '<div class="rit__with-act">' + addBtn(p, { cls: "btn--lg", long: true }) + '<a class="more" href="#/product/' + p.id + '">Main ingredients and details <span aria-hidden="true">→</span></a></div>' +
          ((p.cautions || []).length ? '<details class="fold"><summary>Good to know about ' + esc(p.name) + "</summary>" + cautionList(p) + "</details>" : "") + "</div>";
      }).join("") + "</section>" +

      '<aside class="rit__kit" aria-labelledby="kit-h"><div class="kit"><h2 class="label" id="kit-h">' + (ps.length > 1 ? (isOne(r) ? "Choose one of " + words(ps.length) : "You use all " + words(ps.length)) : "You do it with") + "</h2>" +
      (ps.length ? '<ul class="rows rows--kit">' + ps.map(function (p) { return row(p, { current: p === cur }); }).join("") + "</ul>" : '<p class="fine">Nothing for sale yet.</p>') +
      (!isOne(r) && buy.length > 1 ? '<div class="kit__act">' + addRitualBtn(r, "btn--lg btn--block") + '<p class="fine">Adds ' + esc(listNames(buy)) + " in one go.</p></div>" : "") +
      '<p class="fine kit__note">' + esc(B.priceNote) + "</p></div>" + safetyBlock() + "</aside></div>";

    if (next) html += '<div class="wrap">' + thenLink(next, true) + "</div>";
    html += "</article>";
    return { title: r.name, html: html + pilotStrip() };
  };

  views.bath = function () {
    var lines = cartLines(), n = count(), seq = sequence();
    var html = '<section class="page-head wrap"><p class="label">' + (n ? n + (n === 1 ? " item" : " items") : "Nothing yet") + '</p><h1 class="h-serif h-serif--xl">' + esc(B.cartName) + "</h1></section>";

    /* The cart knows the rituals: it shows each one and what it still needs. */
    var needs = '<ol class="needs">' + seq.map(function (r, i) {
      var buy = ritualBuyable(r), have = buy.filter(function (p) { return cart[p.id]; });
      var ok = isOne(r) ? have.length > 0 : have.length === buy.length && buy.length > 0;
      var missing = isOne(r) ? chosen(r) : buy.filter(function (p) { return !cart[p.id]; });
      return '<li class="need' + (ok ? " need--ok" : "") + '">' + ring(i + 1, ok ? "ring--full" : "ring--empty") +
        '<div class="need__txt"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a>" +
        "<span>" + (ok ? esc(listNames(have)) : (have.length ? "Still needs " + esc(listNames(missing)) + "." : "Nothing yet." + (isOne(r) && buy.length > 1 ? " " + esc(listNames(buy, "or")) + "." : ""))) + "</span></div>" +
        (ok || !missing.length ? "" : '<button class="btn btn--sm btn--ghost" type="button" data-add-list="' + missing.map(function (p) { return p.id; }).join(",") + '" aria-label="Add ' + esc(listNames(missing)) + '">Add ' +
          (missing.length === 1 ? esc(missing[0].name) : "") + "</button>") + "</li>";
    }).join("") + "</ol>";

    if (!lines.length) {
      html += '<section class="wrap bath-empty"><p class="lede">It is empty. A bath is one thing for each ritual, in order.</p>' + builder() +
        '<p><a class="more" href="#/shop">Or see everything <span aria-hidden="true">→</span></a></p></section>';
      return { title: B.cartName, html: html };
    }

    html += '<div class="wrap bath"><section aria-label="Items"><ul class="lines">' + lines.map(function (p) {
      var rs = ritualsOf(p.id);
      return '<li class="line"><a class="line__seal stock" style="' + pStock(p) + '" href="#/product/' + p.id + '" tabindex="-1" aria-hidden="true">' + seal(p) + "</a>" +
        '<div class="line__txt"><h2 class="line__name"><a href="#/product/' + p.id + '">' + esc(p.name) + '</a></h2><p class="line__desc">' + esc(p.descriptor) + (p.pack ? ". " + esc(p.pack) : "") + ".</p>" +
        (rs.length ? '<p class="line__for">For ' + rs.map(function (r) { return '<a href="#/ritual/' + r.id + '">' + esc(r.name.toLowerCase()) + "</a>"; }).join(", ") + "</p>" : "") + "</div>" +
        '<div class="line__ctl"><div class="qty" role="group" aria-label="Quantity of ' + esc(p.name) + '">' +
        '<button type="button" data-qty="-1" data-id="' + p.id + '" aria-label="One less ' + esc(p.name) + '">−</button>' +
        '<output aria-live="polite">' + cart[p.id] + "</output>" +
        '<button type="button" data-qty="1" data-id="' + p.id + '" aria-label="One more ' + esc(p.name) + '">+</button></div>' +
        price(p) + '<button class="link" type="button" data-remove="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">Remove</button></div></li>';
    }).join("") + "</ul>" +
      (seq.length ? '<h2 class="label label--rule" id="needs-h" tabindex="-1">' + esc(B.cartName) + ", in order</h2>" + needs : "") + "</section>";

    html += '<aside class="sum" aria-labelledby="sum-h"><div class="sum__in"><h2 class="label" id="sum-h">Summary</h2>' +
      '<dl class="sum__dl"><div><dt>Items</dt><dd>' + n + "</dd></div><div><dt>Total</dt><dd>" + esc(B.pricePlaceholder) + "</dd></div></dl>" +
      '<p class="fine">' + esc(B.priceNote) + " " + esc((L.notice || []).join(" ")) + "</p>" +
      '<a class="btn btn--lg btn--block" href="#/list">' + esc(L.cartCta) + "</a>" +
      '<a class="more" href="#/shop">Keep looking <span aria-hidden="true">→</span></a></div></aside></div>';
    return { title: B.cartName, html: html };
  };

  views.list = function () {
    var joined = read(PILOT_KEY), lines = cartLines();
    var summary = lines.length
      ? '<ul class="mini">' + lines.map(function (p) { return '<li><span class="dot stock" style="' + pStock(p) + '" aria-hidden="true"></span>' + cart[p.id] + " × " + esc(p.name) + " <small>" + esc(p.descriptor) + "</small></li>"; }).join("") + "</ul>"
      : '<p class="fine">' + esc(B.cartName) + ' is empty. You can still join the list. <a href="#/shop">See the shop</a>.</p>';
    var msg = "Hi, please add me to the " + B.name + " list." + (lines.length ? " " + B.cartName + ": " + lines.map(function (p) { return cart[p.id] + " x " + p.name; }).join(", ") + "." : "");
    var wa = "https://wa.me/" + B.whatsapp + "?text=" + encodeURIComponent(msg);

    var html = '<section class="pilot wrap"><div class="pilot__txt"><p class="label">' + esc(L.listEyebrow || "") + '</p><h1 class="h-serif h-serif--xl">' + esc(L.listTitle) + "</h1>" +
      '<p class="lede">' + esc(L.listBody) + "</p>" + stageTrack() + '<ul class="terms">' + (L.terms || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";

    if (joined) {
      html += '<div class="pilot__card stock pilot__card--done" tabindex="-1" id="pilot-done">' + LOGO.mark() +
        '<h2 class="h-serif">You are on the list' + (joined.name ? ", " + esc(joined.name) : "") + ".</h2>" +
        "<p>" + esc(L.done || "").replace("{phone}", esc(joined.phone)) + "</p>" +
        '<h3 class="label label--rule">What you asked for</h3>' + summary +
        '<p class="proto">Prototype: nothing was sent. Your details are stored only in this browser.</p>' +
        '<div class="pilot__act"><a class="btn btn--ghost" href="#/shop">Back to the shop</a><button class="link" type="button" data-pilot-reset>Change my details</button></div></div>';
    } else {
      html += '<form class="pilot__card stock" id="pilot-form" novalidate><h2 class="label">' + esc(B.cartName) + "</h2>" + summary +
        '<div class="field"><label for="pf-name">Your name</label><input id="pf-name" name="name" type="text" autocomplete="name" required></div>' +
        '<div class="field"><label for="pf-phone">WhatsApp number</label><input id="pf-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91" required aria-describedby="pf-help pf-err">' +
        '<p class="fine" id="pf-help">Used only to tell you when we open.</p></div>' +
        '<p class="err" id="pf-err" role="alert"></p>' +
        '<button class="btn btn--lg btn--block" type="submit">' + esc(L.submit || "Put me on the list") + "</button>" + '' +
        '<p class="or"><span>or</span></p><a class="btn btn--ghost btn--block" href="' + esc(wa) + '" rel="noopener">Send it on WhatsApp</a>' +
        '<p class="proto">Prototype: the form saves to this browser only, and the WhatsApp number is a placeholder.</p></form>';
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
      '<p class="tale__contact">Questions? Write to <a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a>.</p></article>";
    return { title: S.title, html: html };
  };

  views.missing = function () {
    return { title: "Not found", html: '<section class="page-head wrap"><p class="label">Not found</p><h1 class="h-serif h-serif--xl">That page is not here.</h1><p><a class="more" href="#/shop">Go to the shop <span aria-hidden="true">→</span></a></p></section>' };
  };

  /* ============================== chrome =============================== */

  var ICONS = {
    one: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5"/></svg>',
    two: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.6" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="12" cy="19.4" r="3.6"/></svg>',
    four: '<svg viewBox="0 0 24 24"><path d="M12 21C6 17 4.5 12 6 6c4 0 7.5 1.5 9 5"/><path d="M12 21c0-5 2.5-9.5 7-12 .8 5.5-1.5 10.5-7 12z"/></svg>',
    three: '<svg viewBox="0 0 24 24"><path d="M3.5 11 12 3.5 20.5 11v9.5h-17z"/><circle cx="12" cy="14" r="2.6"/></svg>'
  };
  function paintChrome() {
    stockVars(B.stock || "khaki").split(";").forEach(function (kv) {
      var a = kv.split(":");
      if (a[1]) document.documentElement.style.setProperty(a[0].replace("--", "--b-"), a[1]);
    });
    document.querySelectorAll("[data-ico]").forEach(function (el) { el.innerHTML = ICONS[el.getAttribute("data-ico")] || ""; });
    document.querySelector("[data-logo]").innerHTML = LOGO.wordmark(B.name);
    document.getElementById("notice").innerHTML = esc(B.notice[0]) + " <span>" + esc(B.notice[1] || "") + "</span>";
    document.querySelectorAll("[data-cartname]").forEach(function (el) { el.textContent = B.cartName; });
    document.getElementById("foot").innerHTML =
      '<div class="wrap foot__in"><div class="foot__brand">' + LOGO.lockup(B.name, B.triad) + '<p class="foot__tag">' + esc(B.tagline) + "</p></div>" +
      '<nav class="foot__nav" aria-label="Footer"><a href="#/shop">Shop</a><a href="#/ingredients">Ingredients</a><a href="#/rituals">Rituals</a><a href="#/story">Our story</a><a href="#/bath">' + esc(B.cartName) + '</a><a href="#/list">' + esc(L.cta) + "</a></nav>" + '' +
      '<div class="foot__legal">' + (B.parent ? "<p>" + esc(B.name) + " is a " + esc(B.parent) + " brand." + (B.parentNote ? " " + esc(B.parentNote) : "") + "</p>" : "") + "<p>" + esc(B.name) + "™ · Proprietor: " + esc(B.proprietor) + " · " + esc(B.location) + "</p>" +
      "<p>Write to " + esc(B.proprietor.split(" ")[0]) + ': <a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a></p>" +
      "<p>" + esc(D.legal.disclaimer) + "</p><p>" + esc(D.legal.photos) + "</p>" +
      "<p>© " + B.copyrightYear + " " + esc(B.proprietor) + " · " + esc(B.domain) + "</p></div></div>";
  }

  /* ============================== router =============================== */

  var lastPath = null;
  function parse() {
    var h = location.hash.replace(/^#\/?/, ""), qi = h.indexOf("?"), q = {}, hi = h.indexOf("#"), anchor = null;
    if (hi > -1) { anchor = h.slice(hi + 1); h = h.slice(0, hi); qi = h.indexOf("?"); }
    if (qi > -1) {
      h.slice(qi + 1).split("&").forEach(function (kv) { var a = kv.split("="); q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ""); });
      h = h.slice(0, qi);
    }
    var parts = h.split("/").filter(Boolean);
    return { name: parts[0] || "home", arg: parts[1], q: q, path: parts.join("/"), anchor: anchor };
  }
  function render(keepScroll) {
    var r = parse();
    var view = (views[r.name] || views.missing)(r.arg, r.q);
    main.innerHTML = view.html;
    main.className = "view view--" + (views[r.name] ? r.name : "missing");
    document.title = view.title.indexOf(B.name) === 0 ? view.title : view.title + " — " + B.name;
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      var nav = a.getAttribute("data-nav");
      var on = nav === r.name || (nav === "shop" && r.name === "product") || (nav === "rituals" && r.name === "ritual") || (nav === "bath" && (r.name === "list" || r.name === "pilot"));
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    paintButtons();
    watchSteps();
    watchFlow();
    var samePath = lastPath === r.path;
    if (!keepScroll && !samePath) {
      window.scrollTo(0, 0);
      if (lastPath !== null) main.focus({ preventScroll: true });
      main.classList.remove("enter"); void main.offsetWidth; main.classList.add("enter");
    }
    lastPath = r.path;
    if (r.anchor && document.getElementById(r.anchor)) setTimeout(function () { scrollToId(r.anchor); }, 30);
  }

  /* Step rings press in as they are reached. Unpressed rings are still legible. */
  var io;
  function watchSteps() {
    var els = main.querySelectorAll(".step");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -18% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var top = el.getBoundingClientRect().top + window.pageYOffset - (document.getElementById("top").offsetHeight + 12);
    window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
  }

  function press(btn) {
    var host = btn.closest(".card, .row, .pdp__top, .rit__with, .chapter, .set");
    var target = host && host.querySelector(".seal");
    if (!target) return;
    target.classList.remove("press"); void target.getBoundingClientRect(); target.classList.add("press");
  }
  function refocus(selector) {
    var el = main.querySelector(selector);
    if (el) { if (!/^(A|BUTTON|INPUT)$/.test(el.tagName)) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-add],[data-add-ritual],[data-add-seq],[data-add-list],[data-qty],[data-remove],[data-scroll],[data-pilot-reset],[data-pick]");
    if (!t) return;
    var link = ' <a href="#/bath">See ' + esc(CART) + "</a>";
    var said = function (ps) { return esc(listNames(ps)) + (ps.length > 1 ? " are in " : " is in ") + esc(CART) + "." + link; };
    if (t.hasAttribute("data-add")) {
      var p = product(t.getAttribute("data-add"));
      addMany([p.id]); press(t); toast(said([p]));
    } else if (t.hasAttribute("data-add-ritual")) {
      var ps = chosen(ritual(t.getAttribute("data-add-ritual")));
      addMany(ps.map(function (x) { return x.id; })); press(t); toast(said(ps));
    } else if (t.hasAttribute("data-add-seq")) {
      var all = chosenForSequence();
      addMany(all.map(function (x) { return x.id; })); toast(said(all));
      if (parse().name === "bath") { render(true); refocus("h1"); }
    } else if (t.hasAttribute("data-add-list")) {
      addMany(t.getAttribute("data-add-list").split(","));
      render(true); refocus("#needs-h");
    } else if (t.hasAttribute("data-pick")) {
      var pair = t.getAttribute("data-pick").split(":");
      picks[pair[0]] = pair[1]; write(PICK_KEY, picks);
      render(true); refocus('[data-pick="' + pair.join(":") + '"]');
    } else if (t.hasAttribute("data-qty")) {
      var id = t.getAttribute("data-id"), d = +t.getAttribute("data-qty");
      setQty(id, (cart[id] || 0) + d);
      render(true);
      refocus(main.querySelector('[data-qty="' + d + '"][data-id="' + id + '"]') ? '[data-qty="' + d + '"][data-id="' + id + '"]' : "h1");
    } else if (t.hasAttribute("data-remove")) {
      var gone = product(t.getAttribute("data-remove"));
      setQty(gone.id, 0);
      render(true); toast(esc(gone.name) + " removed."); refocus("h1");
    } else if (t.hasAttribute("data-scroll")) {
      scrollToId(t.getAttribute("data-scroll"));
    } else if (t.hasAttribute("data-pilot-reset")) {
      try { localStorage.removeItem(PILOT_KEY); } catch (err) { /* ignore */ }
      render(true); refocus("#pf-name");
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id !== "pilot-form") return;
    e.preventDefault();
    var name = e.target.elements.name.value.trim(), phone = e.target.elements.phone.value.trim();
    var err = document.getElementById("pf-err");
    if (!name) { err.textContent = "Please give your name."; e.target.elements.name.focus(); return; }
    if (phone.replace(/\D/g, "").length < 10) { err.textContent = "Please give a WhatsApp number with at least 10 digits."; e.target.elements.phone.focus(); return; }
    write(PILOT_KEY, { name: name, phone: phone, at: new Date().toISOString(), items: JSON.parse(JSON.stringify(cart)) });
    render(true);
    var done = document.getElementById("pilot-done");
    if (done) { done.focus({ preventScroll: true }); scrollToId("pilot-done"); }
  });

  window.addEventListener("hashchange", function () { render(false); });
  window.addEventListener("storage", function (e) {
    if (e.key === CART_KEY) { cart = read(CART_KEY) || {}; cleanCart(); paintCount(false); render(true); }
  });

  paintChrome();
  paintCount(false);
  render(false);
})();
