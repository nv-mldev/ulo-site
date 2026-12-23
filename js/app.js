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
  /* A ritual is a list of slots, in the order they are used. A slot is one
     product, or a choice between products ("Chembarathi or Enna"). data.js
     gives `slots`; an older ritual with `products` is one slot per product,
     or a single choice slot when `pick` is "one". */
  function slotsOf(r) {
    if (r.slots) return r.slots;
    return r.pick === "one" ? [r.products || []] : (r.products || []).map(function (id) { return [id]; });
  }
  function slotProducts(sl) { return sl.map(product).filter(Boolean); }
  function slotBuyable(sl) { return slotProducts(sl).filter(buyable); }
  /* The whole ritual is one choice (e.g. "Venna or Elam"). */
  function isOne(r) { var sl = slotsOf(r); return sl.length === 1 && sl[0].length > 1; }
  function ritualProducts(r) {
    var out = [];
    slotsOf(r).forEach(function (sl) { slotProducts(sl).forEach(function (p) { if (out.indexOf(p) < 0) out.push(p); }); });
    return out;
  }
  function ritualBuyable(r) { return ritualProducts(r).filter(buyable); }
  function ritualsOf(pid) { return D.rituals.filter(function (r) { return ritualProducts(r).some(function (p) { return p.id === pid; }); }); }
  /* "Mulla, Chembarathi or Enna, and Venna or Elam": a ritual's slots in words. */
  function slotWords(r, skip) {
    var parts = slotsOf(r).map(function (sl) { return slotProducts(sl).filter(function (p) { return p !== skip; }); })
      .filter(function (ps) { return ps.length; })
      .map(function (ps) { return ps.map(function (p) { return p.name; }).join(" or "); });
    if (parts.length < 2) return parts.join("");
    return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
  }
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

  /* A choice is remembered by the products in it, so choosing Enna over
     Chembarathi in one ritual holds in every ritual with the same choice. */
  function slotKey(sl) { return sl.slice().sort().join("|"); }
  /* For a choice: the saved pick, else something already in the cart, else the first. */
  function pickOfSlot(sl) {
    var ps = slotBuyable(sl);
    var saved = ps.filter(function (p) { return p.id === picks[slotKey(sl)]; })[0];
    var inCart = ps.filter(function (p) { return cart[p.id]; })[0];
    return saved || inCart || ps[0];
  }
  /* The ritual's lead product: the pick in its first slot. */
  function pickOf(r) { var sl = slotsOf(r); return sl.length ? pickOfSlot(sl[0]) : null; }
  /* What "add this ritual" means: one product for each slot. */
  function chosen(r) {
    var out = [];
    slotsOf(r).forEach(function (sl) { var p = pickOfSlot(sl); if (p && out.indexOf(p) < 0) out.push(p); });
    return out;
  }
  /* "You use all three", "Choose one of two", or, for a ritual with choices inside it, its steps. */
  function withLabel(r) {
    var n = ritualProducts(r).length, sl = slotsOf(r);
    if (n < 2) return "You do it with";
    if (isOne(r)) return "Choose one of " + words(n);
    if (sl.every(function (x) { return x.length === 1; })) return "You use all " + words(n);
    return cap(words(sl.length)) + " steps; choose one where it says or";
  }
  /* The products of a ritual as rows, an "or" between the choices of a slot. */
  function slotRows(r, opts) {
    opts = opts || {};
    return '<ul class="rows' + (opts.cls ? " " + opts.cls : "") + '">' + slotsOf(r).map(function (sl) {
      return slotProducts(sl).map(function (p, i) {
        return (i ? '<li class="rows__or" aria-hidden="true"><span>or</span></li>' : "") +
          row(p, { verbs: opts.verbs, current: !!opts.current && opts.current.indexOf(p) > -1 });
      }).join("");
    }).join("") + "</ul>";
  }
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
      ritualProducts(r).forEach(function (p) { if (order.indexOf(p.id) < 0) order.push(p.id); });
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
  /* The ritual's one big button: everything in its set, as chosen, in one tap. */
  function addSetBtn(r) {
    var ps = chosen(r);
    return '<button class="btn btn--lg flow__all" type="button" data-add-ritual="' + r.id + '" aria-label="Add ' + esc(listNames(ps)) + " to " + esc(CART) + '">' +
      "Add " + esc(r.name) + " to " + esc(CART.toLowerCase()) + '<span class="flow__all-s">' + esc(listNames(ps)) + "</span></button>";
  }
  function addRitualBtn(r, cls) {
    var ps = chosen(r);
    if (!ps.length) return "";
    var label = ps.length === 1 ? "Add " + esc(ps[0].name) : ps.length === 2 ? "Add both" : "Add all " + words(ps.length);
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
      '<p class="label label--rule">' + esc(withLabel(r)) + "</p>" +
      slotRows(r, { verbs: true }) +
      '<div class="chapter__act">' + (!isOne(r) && chosen(r).length > 1 ? addRitualBtn(r) : "") +
        '<a class="more" href="#/ritual/' + r.id + '">Every step <span aria-hidden="true">→</span></a></div>' +
      "</section>";
  }

  /* The steps of one product. This is the ritual. */
  function stepsList(p, cls) {
    return '<ol class="steps ' + (cls || "") + '">' + (p.steps || []).map(function (s, n) {
      return '<li class="step">' + ring(n + 1) + '<div class="step__txt"><h4 class="step__verb">' + esc(s.verb) + "</h4><p>" + esc(s.text) + "</p></div></li>";
    }).join("") + "</ol>";
  }

  /* Choose-one switch for one choice in a ritual. Used on the ritual page, the home page and in the builder. */
  function pickSwitch(sl, r, label) {
    var cur = pickOfSlot(sl), ps = slotBuyable(sl);
    return '<div class="switch" role="group" aria-label="' + esc(label || "Choose " + listNames(ps, "or") + (r ? " for " + r.name : "")) + '">' + ps.map(function (p) {
      return '<button type="button" class="switch__b" data-pick="' + slotKey(sl) + ":" + p.id + '" aria-pressed="' + (cur === p) + '"' + tipAttr(r, p) + ' style="' + pStock(p) + '">' +
        '<span class="dot stock" aria-hidden="true"></span>' + esc(p.name) + "</button>";
    }).join("") + "</div>";
  }
  /* A short reason to pick this one over the other: a tip, not written on the page. */
  function tipAttr(r, p) { var t = (r && r.chooseTips && r.chooseTips[p.id]) || (D.chooseTips || {})[p.id]; return t ? ' data-tip="' + esc(t) + '"' : ""; }

  function builder() {
    var seq = sequence(), all = chosenForSequence();
    if (all.length < 2) return "";
    return '<section class="whole" id="builder" tabindex="-1" aria-labelledby="builder-h"><header class="whole__head"><p class="label">' + cap(words(seq.length)) + ' rituals, one basket</p>' +
      '<h3 class="h-serif" id="builder-h">' + esc(D.home.builderTitle) + '</h3><p class="lede">' + esc(D.home.builderIntro) + "</p></header>" +
      '<ol class="build">' + (function () {
        /* Rituals share steps (Head to toe is the full bath and Veru): each shows only what it adds. */
        var seen = {};
        return seq.map(function (r, i) {
          var fresh = slotsOf(r).filter(function (sl) { var k = slotKey(sl); if (seen[k]) return false; seen[k] = 1; return slotBuyable(sl).length; });
          var later = fresh.length < slotsOf(r).length;
          return "<li>" + ring(i + 1) + '<div class="build__txt"><p class="build__r"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a> <span>" + esc(r.when || "") + "</span></p>" +
            '<div class="build__slots">' + (later ? '<p class="build__adds">' + (fresh.length ? "Everything above, and" : "Everything above") + "</p>" : "") +
            fresh.map(function (sl) {
              var ps = slotBuyable(sl);
              if (ps.length > 1) return pickSwitch(sl, r);
              return '<p class="build__fixed"><span style="' + pStock(ps[0]) + '"><span class="dot stock" aria-hidden="true"></span>' + esc(ps[0].name) + "</span></p>";
            }).join("") + "</div></div></li>";
        }).join("");
      })() + "</ol>" +
      '<div class="whole__act"><button class="btn btn--lg" type="button" data-add-seq>Add ' + esc(listNames(all)) + "</button>" +
      '<p class="fine">' + cap(words(all.length)) + " products, in the order you use them. " + esc(B.priceNote) + "</p></div></section>";
  }

  /* ======================= the order, as a map =========================
     Home page. The rituals are stamped discs joined by arrows: daily rituals
     on the main line, a weekly one on a branch between the first two.
     Choosing a disc stamps its products in, one after another, in the
     order they are used. Motion only runs on entering view or on a click,
     and is off under prefers-reduced-motion (the end state is the base style). */

  var flowSel = null, flowClicked = false;   /* flowClicked: someone has chosen a ritual themselves */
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
      if (i && shape.main[i - 1].then === r.id) {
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
    function lane(p, num, idx, extra, withAdd, tag) {
      tag = tag || "div";
      var href = "#/product/" + p.id;
      var off = extra.sl && pickOfSlot(extra.sl) !== p;
      return "<" + tag + ' class="flow__item' + (off ? " is-off" : "") + '"' + (extra.tip ? tipAttr(r, p) : "") + ' tabindex="-1" style="' + pStock(p) + "--i:" + idx + '">' +
        '<a class="flow__disc stock" href="' + href + '" tabindex="-1" aria-hidden="true">' + seal(p) +
          (num ? '<span class="flow__num">' + num + "</span>" : "") + "</a>" +
        '<div class="flow__txt"><a class="flow__name" href="' + href + '">' + esc(p.name) + "</a>" + local(p.local, "flow__local") +
          '<p class="flow__desc">' + esc(p.descriptor) + "</p>" + stepLine((p.steps || [])[0]) +
          (withAdd ? '<div class="flow__add">' + addBtn(p, { cls: "btn--sm" }) + "</div>" : "") +
          (extra.sl ? '<div class="flow__add">' + (pickOfSlot(extra.sl) === p
            ? '<span class="flow__chosen">✓ In your set</span>'
            : '<button type="button" class="flow__swap" data-pick="' + slotKey(extra.sl) + ":" + p.id + '">Choose ' + esc(p.name) + " instead</button>") + "</div>" : "") + "</div>" +
        (extra.link || "") + "</" + tag + ">";
    }
    var items, lanes = !one && !solo;
    if (!lanes) {
      /* One choice ("Venna or Elam") or one product: side by side, with "or". */
      items = ps.map(function (p, i) {
        return (one && i ? '<li class="flow__or" style="--i:' + i + '" aria-hidden="true"><span>or</span></li>' : "") +
          lane(p, null, i, { tip: one }, true, "li");
      }).join("");
    } else {
      /* Steps in order, one column each. A choice is two parallel lanes in its
         column ("Chembarathi" over "or" over "Enna"); arrows run along each lane. */
      var cols = slotsOf(r).map(slotProducts).filter(function (c) { return c.length; }), k = 0;
      items = cols.map(function (c, ci) {
        var next = cols[ci + 1], alt = c.length > 1;
        return '<li class="flow__col">' + c.map(function (p, li) {
          var last = li === c.length - 1, link = "";
          if (next) {
            if (alt && !last) link = '<span class="flow__link flow__link--w" aria-hidden="true"></span>';
            else if (alt && last && li > 0) link = '<span class="flow__link' + (next.length > 1 ? "" : " flow__link--t") + '" aria-hidden="true"></span>';
            else link = '<span class="flow__link" aria-hidden="true"></span>';
          }
          return (li ? '<div class="flow__or" style="--i:' + k + '" aria-hidden="true"><span>or</span></div>' : "") +
            lane(p, ci + 1, k++, { tip: alt, link: link, sl: alt ? c.map(function (q) { return q.id; }) : null }, false);
        }).join("") + "</li>";
      }).join("");
    }
    var label = one || solo ? withLabel(r) : cap(words(slotsOf(r).length)) + " steps, in this order";
    return '<header class="flow__head"><p class="label">' + (n > -1 ? cap(words(n + 1)) + " · " : "") + esc(r.when || "") + "</p>" +
        '<h3 class="flow__title">' + esc(r.name) + "</h3>" + (r.intro ? '<p class="flow__intro">' + esc(r.intro) + "</p>" : "") + "</header>" +
      '<p class="label label--rule flow__count">' + esc(label) + "</p>" +
      '<ol class="flow__track' + (one ? " flow__track--one" : "") + (lanes ? " flow__track--lanes" : "") + '" style="--k:' + ps.length + '">' + items + "</ol>" +
      '<div class="flow__act">' + (lanes && chosen(r).length > 1 ? addSetBtn(r) : "") +
        '<a class="more" href="#/ritual/' + r.id + '">Every step of ' + esc(r.name.toLowerCase()) + ' <span aria-hidden="true">→</span></a></div>';
  }

  /* The ritual chooser: the rituals sheet as a table. A column is a ritual,
     a row is a step (a product, or a choice such as "Chembarathi or Enna"),
     a tick is a product in the set. Tapping a column's name or any tick in
     it chooses that ritual; its steps are shown below as the flow. Rows and
     their labels are `ritualRows` in data.js. */
  /* A drop of water in a product's colour: the pond theme's mark for "a product". */
  function drop(p) {
    return '<i class="drop" style="' + pStock(p) + '"><svg viewBox="0 0 20 26" aria-hidden="true" focusable="false">' +
      '<path d="M10 1C10 1 2 11 2 16.6a8 8 0 0 0 16 0C18 11 10 1 10 1Z"/><ellipse cx="7" cy="16" rx="1.8" ry="3" transform="rotate(-20 7 16)"/></svg></i>';
  }
  /* A flowing water arrow: a wave, with water running along it. */
  var WAVE_H = '<svg class="wave wave--h" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    '<path class="wave__b" d="M0 7Q7.5 1 15 7T30 7T45 7T60 7T75 7T90 7T105 7T120 7"/><path class="wave__f" d="M0 7Q7.5 1 15 7T30 7T45 7T60 7T75 7T90 7T105 7T120 7"/></svg>';
  var WAVE_V = '<svg class="wave wave--v" viewBox="0 0 14 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    '<path class="wave__b" d="M7 0Q1 7.5 7 15T7 30T7 45T7 60T7 75T7 90T7 105T7 120"/><path class="wave__f" d="M7 0Q1 7.5 7 15T7 30T7 45T7 60T7 75T7 90T7 105T7 120"/></svg>';

  function chooser(seq) {
    /* The kulam: the rituals as the terraces of a Kerala bathing tank, drawn
       in 3D. The top terrace is the face, the lowest stands in the water.
       Drawn by drawKulams() once the page is in place (it needs the width). */
    var order = (D.home.kadavu || []).map(ritual).filter(Boolean);
    return '<div class="kulam" aria-hidden="true"></div>' +
      '<p class="kulam__hint">' + esc(D.home.kadavuTop || "") + "</p>" +
      /* the same five, as plain buttons, for anyone who would rather not tap the picture */
      '<div class="kulam__list" role="group" aria-label="' + esc(D.home.chooserCaption || "Rituals") + '">' +
      (order.length ? order : seq).map(function (r, n) {
        return '<button type="button" class="kulam__b" data-rw="' + r.id + '" aria-haspopup="dialog"><b class="kulam__no" aria-hidden="true">' + (n + 1) + "</b><span>" + esc(r.name) + "</span><small>" + esc(r.when || "") + "</small></button>";
      }).join("") + "</div>";
  }

  /* -------- the 3D kulam: geometry, projection, drawing -------- */
  function kulamSvg(steps, W) {
    var N = steps.length, phone = W < 640;
    var S = phone ? 200 : 430, w = phone ? 12 : 40, h = phone ? 50 : 60;
    var t = (phone ? 54 : 34) * Math.PI / 180, D = 2400, ct = Math.cos(t), st = Math.sin(t);
    function P(x, y, z) {               /* x right, y away from you, z up */
      var p = D / (D + y * ct - z * st);
      return [x * p, -(y * st + z * ct) * p, p];
    }
    var a = [], z = [];
    for (var k = 0; k <= N; k++) { a.push(S - k * w); z.push(-k * h); }
    var zw = z[N] + h * 0.52;           /* the water stands halfway up the lowest wall */
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    function poly(pts, cls, extra) {
      var d = pts.map(function (q) { var v = P(q[0], q[1], q[2]);
        minX = Math.min(minX, v[0]); maxX = Math.max(maxX, v[0]); minY = Math.min(minY, v[1]); maxY = Math.max(maxY, v[1]);
        return v[0].toFixed(1) + "," + v[1].toFixed(1); }).join(" ");
      return '<polygon class="' + cls + '" points="' + d + '"' + (extra || "") + "/>";
    }
    function ring(a0, a1, zz, cls) {     /* the four trapezoids of a level ring, far, left, right, near */
      return poly([[-a0, a0, zz], [a0, a0, zz], [a1, a1, zz], [-a1, a1, zz]], cls + " kl__far") +
        poly([[-a0, -a0, zz], [-a0, a0, zz], [-a1, a1, zz], [-a1, -a1, zz]], cls + " kl__l") +
        poly([[a0, -a0, zz], [a0, a0, zz], [a1, a1, zz], [a1, -a1, zz]], cls + " kl__r") +
        poly([[-a0, -a0, zz], [a0, -a0, zz], [a1, -a1, zz], [-a1, -a1, zz]], cls + " kl__near");
    }
    function walls(aa, z0, z1) {         /* the walls you can see: far, left, right */
      return poly([[-aa, aa, z0], [aa, aa, z0], [aa, aa, z1], [-aa, aa, z1]], "kl__wall kl__wf") +
        poly([[-aa, -aa, z0], [-aa, aa, z0], [-aa, aa, z1], [-aa, -aa, z1]], "kl__wall kl__wl") +
        poly([[aa, -aa, z0], [aa, aa, z0], [aa, aa, z1], [aa, -aa, z1]], "kl__wall kl__wr");
    }
    var out = ring(S + (phone ? 10 : 22), S, 0, "kl__cope");
    /* the water, with rings on it and two lily pads */
    var c = P(0, 0, zw), wa = a[N];
    var water = poly([[-wa, -wa, zw], [wa, -wa, zw], [wa, wa, zw], [-wa, wa, zw]], "kl__water");
    var rx = wa * 0.5 * c[2], ry = rx * st;
    water += '<g class="kl__rings" aria-hidden="true">' + [0, 1, 2].map(function (n) {
      return '<ellipse class="kl__rip" style="--n:' + n + '" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '"/>'; }).join("") + "</g>";
    [[-0.45, -0.2, 1], [0.5, 0.35, 0.8]].forEach(function (L) {
      var q = P(L[0] * wa, L[1] * wa, zw), r = wa * 0.17 * L[2] * q[2];
      water += '<g class="kl__lily" aria-hidden="true"><ellipse cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" rx="' + r.toFixed(1) + '" ry="' + (r * st).toFixed(1) + '"/>' +
        '<circle class="kl__flower" cx="' + (q[0] + r * 0.2).toFixed(1) + '" cy="' + (q[1] - r * st * 0.5).toFixed(1) + '" r="' + (r * 0.28).toFixed(1) + '"/></g>';
    });
    var groups = "";
    for (k = N - 1; k >= 0; k--) {
      var r = steps[k], on = flowClicked && r.id === flowSel, ps = chosen(r);
      /* everything below the top terrace is seen through the kulam's opening */
      var inside = walls(a[k + 1], z[k], z[k + 1]) + (k === N - 1 ? water : "") + (k ? ring(a[k], a[k + 1], z[k], "kl__tread") : "");
      var g = '<g clip-path="url(#kl-open)">' + inside;
      /* the words, carved on the far wall of this terrace */
      var wet = k === N - 1, zt = wet ? z[k] - h * 0.3 : z[k] - h * 0.42;
      var m = P(0, a[k + 1], zt), sc = m[2] * (phone ? 0.92 : 1.12);
      var right = P(a[k + 1], a[k + 1], zt);
      g += '<text class="kl__nm" x="' + m[0].toFixed(1) + '" y="' + m[1].toFixed(1) + '" font-size="' + (26 * sc).toFixed(1) + '">' + esc(r.name) +
        (phone ? "" : '<tspan class="kl__for" font-size="' + (15 * sc).toFixed(1) + '" dx="' + (10 * sc).toFixed(1) + '">' + esc(r.when || "") + "</tspan>") + "</text>";
      var dx = right[0] - (phone ? 26 : 26) * sc;
      g += ps.slice().reverse().map(function (p, n) {
        var x = dx - n * 15 * sc, y = m[1] - 12 * sc, f = sc * 0.72;
        return '<path class="kl__drop" style="' + pStock(p) + '" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + f.toFixed(2) + ')" d="M10 1C10 1 2 11 2 16.6a8 8 0 0 0 16 0C18 11 10 1 10 1Z"/>';
      }).join("") + "</g>" + (k ? "" : ring(a[0], a[1], z[0], "kl__tread"));
      groups += '<g class="kl__step' + (on ? " is-sel" : "") + (wet ? " kl__step--wet" : "") + '" data-rw="' + r.id + '" style="--i:' + k + '" aria-label="' +
        esc(r.name + ", " + (r.when || "") + ": " + listNames(ps) + ". Opens the ritual.") + '">' + g + "</g>";
    }
    var open = [[-a[1], -a[1]], [a[1], -a[1]], [a[1], a[1]], [-a[1], a[1]]].map(function (q) { var v = P(q[0], q[1], 0); return v[0].toFixed(1) + "," + v[1].toFixed(1); }).join(" ");
    minY = Math.min(minY, P(0, S, 0)[1]); maxY = P(-S - 30, -S - 30, 0)[1];
    var pad = 6, vw = maxX - minX + pad * 2, vh = maxY - minY + pad * 2;
    return '<svg class="kl" viewBox="' + (minX - pad).toFixed(0) + " " + (minY - pad).toFixed(0) + " " + vw.toFixed(0) + " " + vh.toFixed(0) + '" role="presentation">' +
      '<defs><clipPath id="kl-open"><polygon points="' + open + '"/></clipPath><pattern id="kl-pits" width="9" height="7" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="rgba(0,0,0,.22)"/><circle cx="7" cy="5.5" r=".8" fill="rgba(0,0,0,.16)"/></pattern>' +
      '<linearGradient id="kl-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7a66"/><stop offset="1" stop-color="#1f4639"/></linearGradient></defs>' +
      out + groups + "</svg>";
  }
  function drawKulams() {
    document.querySelectorAll(".kulam").forEach(function (el) {
      var order = (D.home.kadavu || []).map(ritual).filter(Boolean);
      var steps = order.length ? order : sequence();
      var W = el.clientWidth || 360;
      if (el._k3 === "on") return;                       /* the 3D kulam has taken over */
      if (el._w !== W || !el.firstChild) { el._w = W; el.innerHTML = kulamSvg(steps, W); }
      /* then the real 3D kulam, where the device can draw it */
      if (window.kulam3d && !el._k3) window.kulam3d(el, { steps: steps.map(function (r) {
        return { id: r.id, name: r.name, when: r.when, drops: chosen(r).map(function (p) { return (D.stocks && D.stocks[p.stock]) || p.stock || ""; }) };
      }) });
      if (!el._ro && window.ResizeObserver) { el._ro = new ResizeObserver(function () { if (el.clientWidth !== el._w) drawKulams(); }); el._ro.observe(el); }
    });
  }
  /* Enter or Space on a terrace opens it, as a click does */
  document.addEventListener("keydown", function (e) {
    var g = e.target.closest && e.target.closest(".kl__step");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });



  /* ============================ the ritual window ========================
     A tap on a ritual card opens it in its own window. Its products stamp in
     one by one, joined by arrows that draw themselves; on each arrow is what
     you do next (the next product's first step). Every product can be added
     from here, or the whole set with one button; where a kstep is a choice,
     the other product is one tap away. */
  function rwStep(p) {
    var s = (p.steps || [])[0];
    if (!s) return "";
    var t = s.text, v = s.verb;
    var rest = t.toLowerCase().indexOf(v.toLowerCase()) === 0 ? t.slice(v.length) : " " + t.charAt(0).toLowerCase() + t.slice(1);
    return "<b>" + esc(v) + "</b>" + esc(rest);
  }
  function ritualWin(r) {
    var sls = slotsOf(r).filter(function (sl) { return slotBuyable(sl).length; });
    var ps = sls.map(pickOfSlot);
    var chain = ps.map(function (p, i) {
      var sl = sls[i], others = slotBuyable(sl).filter(function (q) { return q !== p; });
      var href = "#/product/" + p.id;
      var kstep = '<li class="rw__p" style="' + pStock(p) + "--i:" + i + '">' +
        '<a class="flow__disc stock" href="' + href + '" tabindex="-1" aria-hidden="true">' + seal(p) + '<span class="flow__num">' + (i + 1) + "</span></a>" +
        '<div class="rw__txt"><a class="rw__nm" href="' + href + '">' + esc(p.name) + "</a>" + local(p.local, "rw__local") +
          '<p class="rw__desc">' + esc(p.descriptor) + "</p>" +
          (i === 0 ? '<p class="rw__first">' + rwStep(p) + "</p>" : "") +
          '<div class="rw__btns">' + addBtn(p, { cls: "btn--sm" }) +
          others.map(function (q) {
            return '<button type="button" class="rw__or" style="' + pStock(q) + '" data-rw-pick="' + slotKey(sl) + ":" + q.id + '" aria-label="Or ' + esc(q.name) + ': use it instead">' +
              '<em class="rw__orw" aria-hidden="true">or</em><i class="rw__ord" aria-hidden="true">' + drop(q) + "<b></b></i><span>" + esc(q.name) + "</span></button>";
          }).join("") + "</div></div></li>";
      var next = ps[i + 1];
      var arrow = next ? '<li class="rw__arrow" style="--i:' + i + '" aria-hidden="true"><span class="rw__say">' + rwStep(next) + "</span>" +
        '<span class="rw__line">' + WAVE_H + WAVE_V + "<i></i></span></li>" : "";
      return kstep + arrow;
    }).join("");
    var spoken = ps.map(function (p, i) { return p.name + (ps[i + 1] ? ", then " : "") ; }).join("");
    return '<div class="rw__in">' +
      '<button type="button" class="rw__x" data-rw-close aria-label="Close">Close <span aria-hidden="true">×</span></button>' +
      '<header class="rw__head"><p class="label">' + esc(r.when || "") + "</p>" +
        '<h2 class="rw__title" id="rw-title">' + esc(r.name) + (r.local ? ' <span class="rw__tl" lang="' + esc(B.localLang || "ml") + '">' + esc(r.local) + "</span>" : "") + "</h2>" +
        (r.intro ? '<p class="rw__intro">' + esc(r.intro) + "</p>" : "") + "</header>" +
      '<ol class="rw__chain" style="--k:' + ps.length + '" aria-label="' + esc(spoken) + '">' + chain + "</ol>" +
      rwMade(ps) +
      '<div class="rw__foot">' + (ps.length > 1 ? addSetBtn(r) : "") +
        '<p class="rw__said" role="status" aria-live="polite"></p>' +
        '<a class="more" href="#/ritual/' + r.id + '">Every kstep of ' + esc(r.name.toLowerCase()) + ' <span aria-hidden="true">→</span></a></div></div>';
  }
  /* What this ritual is made from: its products' main ingredients, as niche
     bricks in a short laterite wall; a tap opens the ingredient right here. */
  function rwMade(ps) {
    var seen = {}, ings = [];
    ps.forEach(function (p) { (p.main || []).forEach(function (id) {
      if (seen[id]) return; seen[id] = 1;
      var i = (D.ingredients || []).filter(function (q) { return q.id === id; })[0]; if (i) ings.push(i);
    }); });
    if (!ings.length) return "";
    return '<section class="rw__made" aria-labelledby="rw-made-h"><p class="label" id="rw-made-h">What it is made from</p>' +
      '<p class="rw__madesub">' + cap(words(ings.length)) + " main ingredient" + (ings.length > 1 ? "s" : "") + ". Tap a brick to read about it.</p>" +
      ingWall(ings, { only: ps, panel: "rw-ing-panel", per: Math.ceil(ings.length / Math.ceil(ings.length / 4)) }) + "</section>";
  }
  function rwOpen(r, play) {
    var dlg = document.getElementById("ritual-win");
    if (!dlg || !r) return;
    flowSel = r.id; flowClicked = true;
    document.querySelectorAll(".pick__c, .kstep, .kl__step, .kulam__b, .k3__lbl").forEach(function (c) {
      c.classList.toggle("is-sel", c.getAttribute("data-rw") === r.id);
      var dots = c.querySelector(".pick__dots"), rr = ritual(c.getAttribute("data-rw"));
      if (dots && rr) dots.innerHTML = chosen(rr).map(drop).join("");
    });
    dlg.innerHTML = ritualWin(r);
    dlg.classList.toggle("is-playing", !!play && !REDUCE);
    paintButtons();
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); document.documentElement.classList.add("rw-on"); }
    if (play) { dlg.scrollTop = 0; var x = dlg.querySelector(".rw__x"); if (x) x.focus({ preventScroll: true }); }
  }
  function rwClose() {
    var dlg = document.getElementById("ritual-win");
    if (dlg && dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
    document.documentElement.classList.remove("rw-on");
  }
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-rw]");
    if (o) { rwOpen(ritual(o.getAttribute("data-rw")), true); return; }
    var dlg = e.target.closest("#ritual-win");
    if (!dlg) return;
    if (e.target === dlg || e.target.closest("[data-rw-close]")) { rwClose(); return; }   /* tap outside the window, or Close */
    var pk = e.target.closest("[data-rw-pick]");
    if (pk) {
      var pair = pk.getAttribute("data-rw-pick").split(":");
      picks[pair[0]] = pair[1]; write(PICK_KEY, picks);
      rwOpen(ritual(flowSel), false);
      var said = dlg.querySelector(".rw__said"); if (said) said.textContent = product(pair[1]).name + " is in the set now.";
      return;
    }
    var a = e.target.closest("[data-add],[data-add-ritual]");
    if (a) {
      var got = a.hasAttribute("data-add") ? [product(a.getAttribute("data-add"))] : chosen(ritual(a.getAttribute("data-add-ritual")));
      var sd = dlg.querySelector(".rw__said");
      if (sd) sd.innerHTML = "✓ " + esc(listNames(got)) + (got.length > 1 ? " are" : " is") + ' in your bath. <a href="#/bath">See your bath</a>';
    }
  });
  document.addEventListener("close", function (e) { if (e.target.id === "ritual-win") document.documentElement.classList.remove("rw-on"); }, true);
  window.addEventListener("hashchange", rwClose);

  function flow(seq) {
    if (!seq.length) return "";
    if (!flowSel || !ritual(flowSel)) flowSel = seq[0].id;
    if (D.ritualRows) return '<div class="flow flow--table">' + chooser(seq) +
      '<dialog class="rw" id="ritual-win" aria-labelledby="rw-title"></dialog></div>';
    return '<div class="flow">' + (flowMap(seq) +
      '<p class="flow__hint"><span aria-hidden="true">↑</span> Choose a ritual to see what goes in</p>') +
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
    if (restoring) root.classList.add("is-settled");
    if (flowClicked) root.classList.add("is-used");
    if (REDUCE || restoring || !("IntersectionObserver" in window)) { root.classList.add("is-in"); return; }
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
    root.classList.remove("is-settled");
    flowClicked = true;
    root.classList.add("is-used");   /* the "click me" ripple stops once someone has clicked */
    root.querySelectorAll("button[data-flow]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-flow") === r.id)); });
    root.querySelectorAll("[data-col]").forEach(function (c) { c.classList.toggle("is-sel", c.getAttribute("data-col") === r.id); });
    flowLight(root);
    t.classList.remove("is-hit"); void t.offsetWidth; t.classList.add("is-hit");
    var stage = root.querySelector(".flow__stage");
    stage.innerHTML = flowStage(r);
    paintButtons();
    var said = root.querySelector("#flow-say");
    if (said) said.textContent = r.name + ": " + slotWords(r) + ".";
    flowPlay(stage, flowRun(root));
    /* On a phone the stage is below the map: bring it up so the stamping is seen. */
    if (stage.getBoundingClientRect().top > window.innerHeight * 0.62) setTimeout(function () { scrollToId("flow-stage"); }, REDUCE ? 0 : 260);
  });

  /* ============================ small delights ==========================
     Maakri, drawn in one line, appears where a page would otherwise be empty.
     The drawing draws itself once, on entering view. Words live in data.js. */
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
    if (REDUCE || restoring || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); if (restoring) e.classList.add("is-settled"); }); return; }
    if (revealIo) revealIo.disconnect();
    revealIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIo.unobserve(e.target); } });
    }, { threshold: 0.35 });
    els.forEach(function (e) { revealIo.observe(e); });
  }

  /* Blind emboss under a lamp: on a mouse, the seal's highlight and shadow
     follow the pointer and the plate tilts a little. Touch screens skip it. */
  var LAMP = ".card__plate, .pdp__plate, .flow__node";
  if (!REDUCE && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var lampEl = null, lampFrame = 0, lampEvt = null;
    var lampSet = function () {
      lampFrame = 0;
      if (!lampEl || !lampEvt) return;
      var b = lampEl.getBoundingClientRect();
      var x = Math.max(-1, Math.min(1, ((lampEvt.clientX - b.left) / b.width) * 2 - 1));
      var y = Math.max(-1, Math.min(1, ((lampEvt.clientY - b.top) / b.height) * 2 - 1));
      lampEl.style.setProperty("--lx", x.toFixed(3)); lampEl.style.setProperty("--ly", y.toFixed(3));
      lampEl.style.setProperty("--mx", ((x + 1) * 50).toFixed(1) + "%"); lampEl.style.setProperty("--my", ((y + 1) * 50).toFixed(1) + "%");
    };
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(LAMP);
      if (el !== lampEl) {
        if (lampEl) { lampEl.classList.remove("is-lamp"); ["--lx", "--ly"].forEach(function (k) { lampEl.style.setProperty(k, "0"); }); }
        lampEl = el;
        if (el) el.classList.add("is-lamp");
      }
      lampEvt = e;
      if (el && !lampFrame) lampFrame = requestAnimationFrame(lampSet);
    }, { passive: true });
  }

  function safetyBlock() {
    if (!D.safety) return "";
    return '<aside class="safety" aria-labelledby="safety-h">' + LOGO.mark("mark--ink") + '<div><h3 class="label" id="safety-h">' + esc(D.safety.title) + "</h3><ul>" +
      D.safety.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></aside>";
  }
  function cautionList(p) {
    return '<ul class="caut">' + (p.cautions || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  function thenLink(next, big) {
    return '<a class="then' + (big ? " then--big stock" : "") + '" href="#/ritual/' + next.id + '" style="' + rStock(next) + '"><span class="label">Then</span><span class="then__name">' + esc(next.name) +
      '</span><span class="then__with">' + esc(slotWords(next)) + '</span><span aria-hidden="true" class="then__arrow">→</span></a>';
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
  /* "Goes into": an arrow dropping into a bowl. Stands in for the word "In". */
  function intoIcon() {
    return '<svg class="into" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v9M8.5 8.5 12 12l3.5-3.5"/><path d="M3.5 13.5h17a8.5 7 0 0 1-17 0Z"/></svg>';
  }
  function usedIn(i, except) {
    var ps = productsWith(i).filter(function (p) { return p !== except; });
    if (!ps.length) return "";
    return '<div class="ingt__in"><span class="ingt__into">' + intoIcon() + '<span class="sr">' + (except ? "Also in" : "In") + "</span></span>" +
      '<span class="uchips">' + ps.map(function (p, n) {
        return '<a class="uchip" href="#/product/' + p.id + '" style="' + pStock(p) + "--i:" + n + '"><span class="uchip__s stock" aria-hidden="true">' + sealSmall() + "</span>" + esc(p.name) + "</a>";
      }).join("") + "</span></div>";
  }
  /* Collapsed, a tile shows only a row of coloured dots (one per product), so
     every tile is the same height. Hover, keyboard focus, or a tap on the photo
     raises the list of products over the photo. */
  function usedDots(i, except) {
    var ps = productsWith(i).filter(function (p) { return p !== except; });
    if (!ps.length) return "";
    return '<p class="ingt__dots"><span class="sr">' + (except ? "Also in " : "In ") + esc(listNames(ps)) + ".</span>" +
      '<span aria-hidden="true">' + intoIcon() + ps.map(function (p) { return '<i class="stock" style="' + pStock(p) + '"></i>'; }).join("") + "</span></p>";
  }
  function ingTile(i, opts) {
    opts = opts || {};
    var over = opts.used ? usedIn(i, opts.except) : "";
    return '<li class="ingt' + (over ? " ingt--used" : "") + '"><div class="ingt__media"><a class="ingt__img" href="#/ingredients#ing-' + i.id + '" tabindex="-1" aria-hidden="true">' + ingPhoto(i) + "</a>" +
      over + "</div>" +
      '<h3 class="ingt__name"><a href="#/ingredients#ing-' + i.id + '">' + esc(i.name) + "</a>" + local(i.local) + "</h3>" +
      (opts.note && i.note ? '<p class="ingt__note">' + esc(i.note) + "</p>" : "") +
      (opts.used ? usedDots(i, opts.except) : "") + "</li>";
  }
  /* "What it is made from" as a laterite wall with lamp niches (vilakku
     maadam): each ingredient sits in a niche brick, plain bricks fill the
     courses in a running bond. A tap slides the brick out and opens a stone
     panel below with the photo, the note and the products it goes into. */
  function ingWall(list, opts) {
    opts = opts || {};
    var only = opts.only, pid = opts.panel || "lwall-panel";
    var per = opts.per || 3, rows = [];
    for (var r = 0; r * per < list.length; r++) rows.push(list.slice(r * per, r * per + per));
    var brick = function (i) {
      var ps = productsWith(i).filter(function (p) { return !only || only.indexOf(p) > -1; });
      return '<button type="button" class="lb" data-ing="' + i.id + '" aria-expanded="false" aria-controls="' + pid + '">' +
        '<span class="lb__niche">' + ingPhoto(i) + "</span>" +
        '<span class="lb__nm">' + esc(i.name) + "</span>" + (i.local ? '<span class="lb__local" lang="' + esc(B.localLang || "ml") + '">' + esc(i.local) + "</span>" : "") +
        '<span class="lb__drops" aria-hidden="true">' + ps.map(drop).join("") + "</span></button>";
    };
    var fill = function (cls) { return '<span class="lf' + (cls ? " " + cls : "") + '" aria-hidden="true"></span>'; };
    return '<div class="lwall" role="group" aria-label="Ingredients">' + rows.map(function (row, n) {
      var odd = n % 2 === 1, cells = [];
      if (odd) cells.push(fill("lf--half"));
      row.forEach(function (i, k) { if (k) cells.push(fill()); cells.push(brick(i)); });
      if (row.length < per) for (var e = row.length; e < per; e++) { cells.push(fill()); cells.push(fill("lf--wide")); }
      if (odd) cells.push(fill("lf--half"));
      return '<div class="lwall__row' + (odd ? " lwall__row--odd" : "") + '">' + cells.join("") + "</div>";
    }).join("") + '<div class="lwall__cope" aria-hidden="true"></div></div>' +
      '<div class="lwall__panel" id="' + pid + '" role="region" aria-live="polite" hidden' + (only ? ' data-only="' + only.map(function (p) { return p.id; }).join(",") + '"' : "") + "></div>";
  }
  function ingPanel(i, only) {
    var ps = productsWith(i).filter(function (p) { return !only || only.indexOf(p.id) > -1; }), ph = i.photo;
    return '<div class="lp__photo">' + ingPhoto(i) + (ph && ph.credit ? '<small class="lp__credit">' + (ph.href ? '<a href="' + esc(ph.href) + '" target="_blank" rel="noopener">' + esc(ph.credit) + "</a>" : esc(ph.credit)) + "</small>" : "") + "</div>" +
      '<div class="lp__txt"><p class="label">Ingredient</p><h3 class="lp__nm">' + esc(i.name) + (i.local ? ' <span lang="' + esc(B.localLang || "ml") + '">' + esc(i.local) + "</span>" : "") + "</h3>" +
        (i.note ? '<p class="lp__note">' + esc(i.note) + "</p>" : "") +
        (ps.length ? '<p class="lp__in">Goes into</p><div class="lp__ps">' + ps.map(function (p) {
          return '<a class="lp__p" href="#/product/' + p.id + '" style="' + pStock(p) + '">' + drop(p) + "<span>" + esc(p.name) + "</span><small>" + esc(p.descriptor || "") + "</small></a>";
        }).join("") + "</div>" : "") +
        '<div class="lp__act"><a class="more" href="#/ingredients#ing-' + i.id + '">More about ' + esc(i.name.toLowerCase()) + ' <span aria-hidden="true">→</span></a>' +
        '<button type="button" class="lp__x" data-lwall-close>Put the brick back</button></div></div>';
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var b = e.target.closest(".lb"), x = e.target.closest("[data-lwall-close]");
    if (!b && !x) return;
    var wall = (b || x).closest(".rw, .sec") || document, panel = wall.querySelector(".lwall__panel");
    var cur = wall.querySelector(".lb.is-out");
    if (cur) { cur.classList.remove("is-out"); cur.setAttribute("aria-expanded", "false"); }
    if (x || (b && b === cur)) { if (panel) { panel.hidden = true; panel.innerHTML = ""; } if (cur) cur.focus({ preventScroll: true }); return; }
    var i = (D.ingredients || []).filter(function (q) { return q.id === b.getAttribute("data-ing"); })[0];
    if (!i || !panel) return;
    b.classList.add("is-out"); b.setAttribute("aria-expanded", "true");
    /* on a phone the panel opens right under the brick; wider, under the wall */
    if (window.matchMedia("(max-width: 759px)").matches) b.after(panel);
    else { var lw = wall.querySelector(".lwall"); if (lw && panel.previousElementSibling !== lw) lw.after(panel); }
    panel.innerHTML = ingPanel(i, panel.getAttribute("data-only") ? panel.getAttribute("data-only").split(",") : null); panel.hidden = false;
    panel.classList.remove("is-in"); void panel.offsetWidth; panel.classList.add("is-in");
    var r = panel.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) panel.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "nearest" });
  });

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

    /* The top of the home page: ULO and what it stands for, then the edition, then the details. */
    var ed = (D.collections || []).filter(function (c) { return c.current; })[0] || (D.collections || [])[0];
    var edCount = ed ? D.products.filter(function (p) { return p.collection === ed.id; }).length : 0;
    var ph = D.home.philosophy;
    var html = '<section class="hero stock"><div class="wrap hero__in">' +
        LOGO.lockup(B.name, B.triad) +
        '<div class="hero__txt">' + (ph
          ? '<p class="label hero__line">' + esc(ph.label) + '</p><h1 class="hero__h hero__h--ph"><span class="sr">' + esc(B.name) + ". </span>" + esc(ph.title) + "</h1>" +
            '<p class="hero__sub">' + esc(ph.text) + "</p>" +
            '<a class="hero__story" href="#/story">' + (D.story.portrait ? '<img src="' + esc(D.story.portrait.src) + '" alt="" width="48" height="48" loading="lazy">' : "") +
              '<span>Read our story <span aria-hidden="true">→</span></span></a>'
          : '<p class="label hero__line">' + esc(B.line || "") + '</p><h1 class="hero__h">' + esc(B.tagline) + "</h1>" + '<p class="hero__sub">' + esc(D.home.sub) + "</p>") +
        "</div></div>" +
        (ph && ph.principles ? '<ul class="wrap ethos">' + ph.principles.map(function (x, i) {
          return '<li style="--i:' + i + '"><p class="ethos__t">' + esc(x.title) + '</p><p class="ethos__x">' + esc(x.text) + "</p></li>"; }).join("") + "</ul>" : "") +
      "</section>";

    if (ed) {
      html += '<section class="edition wrap" aria-labelledby="ed-h">' +
        '<p class="label">' + esc(ed.edition || "") + (ed.label ? ' <span aria-hidden="true">·</span> ' + esc(ed.label) : "") + "</p>" +
        '<h2 class="hero__ed" id="ed-h">' + esc(ed.name) + '<span class="sr"> edition</span></h2>' +
        '<p class="hero__edsub">' + (ed.local ? '<span class="hero__local" lang="ml">' + esc(ed.local) + "</span>" : "") +
          [ed.meaning ? "“" + esc(ed.meaning) + "”" : "", esc(ed.origin || ""), cap(words(edCount)) + " products"].filter(Boolean).join(' <span aria-hidden="true">·</span> ') + "</p>" +
        '<p class="edition__note">' + esc(ed.note || "") + "</p>" +
        '<div class="hero__act"><button class="btn btn--lg" type="button" data-scroll="sequence">Start with the rituals</button>' +
        '<a class="btn btn--ghost btn--lg" href="#/shop">Shop all ' + words(edCount) + "</a></div>" +
        (D.moreEditions ? '<p class="hero__more"><span class="hero__dots" aria-hidden="true"><i></i><i></i><i></i></span>' + esc(D.moreEditions) + "</p>" : "") +
        "</section>";
    }

    if ((D.ingredients || []).length) {
      html += '<section class="sec wrap" id="ingredients" aria-labelledby="ings-h"><header class="sec__head"><p class="label">' + cap(words(D.ingredients.length)) + " main ingredients</p>" +
        '<h2 class="h-serif" id="ings-h">What it is made from</h2><p class="lede">' + esc(D.ingredientsIntro || "") + "</p></header>" +
        ingWall(D.ingredients) +
        '<p class="ings__more"><a class="more" href="#/ingredients">About each ingredient <span aria-hidden="true">→</span></a></p></section>';
    }

    html += '<section class="sec wrap" id="sequence" tabindex="-1">' +
      '<header class="sec__head"><p class="label">' + cap(words(seq.length)) + " ritual" + (seq.length === 1 ? "" : "s") + (seq.some(function (r) { return r.then; }) ? ", in order" : "") + "</p>" +
      '<h2 class="h-serif">' + esc(D.home.sequenceTitle) + '</h2><p class="lede">' + esc(D.home.sequenceIntro) + "</p></header>" +
      flow(seq) + builder() + "</section>";

    if (coming.length) {
      html += '<section class="sec wrap"><header class="sec__head"><p class="label">Not yet for sale</p><h2 class="h-serif">Coming later</h2></header>' +
        '<div class="grid grid--small">' + coming.slice(0, 4).map(card).join("") + "</div></section>";
    }

    /* The current edition is already at the top; list only the others, once there are any. */
    var otherEds = (D.collections || []).filter(function (c) { return c !== ed; });
    if (otherEds.length) html += '<section class="sec wrap">' + otherEds.map(collectionPanel).join("") + "</section>";
    html += atlas("These are not products and cannot be ordered.");

    return { title: B.name + " — " + B.tagline, html: html + pilotStrip() };
  };

  /* Touch: the first tap on an ingredient photo opens its product list; a tap elsewhere closes it. */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var img = e.target.closest(".ingt--used .ingt__img"), open = document.querySelector(".ingt.is-open");
    if (img && window.matchMedia("(hover: none)").matches) {
      var tile = img.closest(".ingt");
      if (!tile.classList.contains("is-open")) { e.preventDefault(); if (open) open.classList.remove("is-open"); tile.classList.add("is-open"); return; }
    }
    if (open && !e.target.closest(".ingt.is-open")) open.classList.remove("is-open");
  }, true);

  /* Touch screens have no hover: after a tap on a choice, its tip shows for a moment. */
  document.addEventListener("pointerup", function (e) {
    if (e.pointerType === "mouse") return;
    var t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) return;
    setTimeout(function () {
      var el = document.querySelector('[data-tip="' + t.getAttribute("data-tip").replace(/"/g, '\\"') + '"]') || t;
      document.querySelectorAll(".is-tip").forEach(function (x) { x.classList.remove("is-tip"); });
      el.classList.add("is-tip");
      setTimeout(function () { el.classList.remove("is-tip"); }, 2600);
    }, 60);
  });

  /* Finder: choosing updates the shop in place (no new history entry). */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-find]");
    if (!t) return;
    var v = t.getAttribute("data-find"), sel = v === "clear" ? {} : finderSel(parse().q.f);
    if (v !== "clear") { var k = v.split(":")[0], id = v.slice(k.length + 1); if (sel[k] === id) delete sel[k]; else sel[k] = id; }
    var f = finderStr(sel);
    history.replaceState(history.state, "", "#/shop" + (f ? "?f=" + f : ""));
    render(true);
    var again = main.querySelector('[data-find="' + v + '"]') || main.querySelector("#finder .chip");
    if (again) again.focus({ preventScroll: true });
    var fd = document.getElementById("finder");
    if (fd && fd.getBoundingClientRect().top < 0) fd.scrollIntoView({ block: "start" });
  });

  /* ------------------------------ quick view ------------------------------
     Any product link opens the product in a panel over the page, so a person
     never leaves where they are. Close: the × button, a tap outside, Esc, or
     the browser's Back. "Full details" goes to the product page. */
  var qvEl = null, qvReturn = null;
  function quickHtml(p) {
    var rs = ritualsOf(p.id), mains = mainOf(p), meta = [whenName(p), scentName(p), p.pack].filter(Boolean);
    return '<div class="qv__bg" data-qv-close></div>' +
      '<section class="qv__sheet" style="' + pStock(p) + '" role="dialog" aria-modal="true" aria-labelledby="qv-h">' +
        '<button type="button" class="qv__x" data-qv-close aria-label="Close"><span aria-hidden="true">×</span></button>' +
        '<div class="qv__plate stock">' + seal(p) + local(p.local, "qv__local emboss") + "</div>" +
        '<div class="qv__body">' +
          '<h2 class="qv__name" id="qv-h">' + esc(p.name) + "</h2>" +
          '<p class="qv__desc">' + esc(p.descriptor) + "</p>" +
          (meta.length ? '<ul class="pills">' + meta.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          '<p class="qv__short">' + esc(p.short || "") + "</p>" +
          ((p.steps || []).length ? '<p class="label label--rule">How to use</p><ol class="qv__steps">' + p.steps.map(function (st, n) {
            return "<li>" + ring(n + 1) + "<span><b>" + esc(st.verb) + "</b> " + esc(st.text) + "</span></li>"; }).join("") + "</ol>" : "") +
          (mains.length ? '<p class="qv__made"><span class="label">Made around</span> ' + esc(listNames(mains)) + "</p>" : "") +
          '<div class="qv__cta">' + (buyable(p) ? price(p) + addBtn(p, { cls: "btn--lg", long: true }) : '<span class="tag">Coming later</span>') + "</div>" +
          '<p class="qv__more">' + rs.map(function (r) { return '<a class="more" href="#/ritual/' + r.id + '">Part of ' + esc(r.name) + ' <span aria-hidden="true">→</span></a>'; }).join("") +
            '<a class="more" href="#/product/' + p.id + '">Full details <span aria-hidden="true">→</span></a></p>' +
        "</div></section>";
  }
  function quickOpen(p, from) {
    if (qvEl) quickClose(true);
    qvReturn = from || document.activeElement;
    qvEl = document.createElement("div");
    qvEl.className = "qv";
    qvEl.innerHTML = quickHtml(p);
    document.body.appendChild(qvEl);
    document.documentElement.classList.add("qv-open");
    paintButtons();
    history.pushState({ qv: p.id }, "", location.href);
    requestAnimationFrame(function () { qvEl && qvEl.classList.add("is-open"); });
    var x = qvEl.querySelector(".qv__x"); if (x) x.focus({ preventScroll: true });
  }
  /* silent: remove without touching history (used when history already moved). */
  function quickClose(silent) {
    if (!qvEl) return;
    var el = qvEl; qvEl = null;
    document.documentElement.classList.remove("qv-open");
    el.classList.remove("is-open");
    setTimeout(function () { el.remove(); }, REDUCE ? 0 : 260);
    if (qvReturn && qvReturn.focus) qvReturn.focus({ preventScroll: true });
    if (!silent && history.state && history.state.qv) history.back();
  }
  window.addEventListener("popstate", function () { if (qvEl && !(history.state && history.state.qv)) quickClose(true); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && qvEl) quickClose(false); });
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("[data-qv-close]")) { e.preventDefault(); quickClose(false); return; }
    var a = e.target.closest('a[href^="#/"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var href = a.getAttribute("href");
    if (qvEl && qvEl.contains(a)) {
      /* Leaving the panel for a page: replace the panel's history entry, so Back returns to the page underneath. */
      e.preventDefault();
      quickClose(true);
      navByLink = true;
      location.replace(href);
      return;
    }
    var m = href.match(/^#\/product\/([^/?#]+)$/);
    if (m && product(m[1]) && parse().name !== "product") {
      e.preventDefault();
      navByLink = false;
      quickOpen(product(m[1]), a);
    }
  });

  /* ------------------------------ the finder ----------------------------
     The shop is filtered by what a person is looking for: the ritual (the
     process), when it is used, the scent, and what it is for. One choice per
     group; groups combine. Choosing replaces the address instead of adding to
     history, so Back always leaves the shop and never steps through filters. */
  var FINDER = [
    { key: "r", label: "Ritual", list: function () { return D.rituals; }, has: function (p, id) { return ritualProducts(ritual(id)).indexOf(p) > -1; } },
    { key: "w", label: "When", list: function () { return D.whens; }, has: function (p, id) { return p.when === id; } },
    { key: "s", label: "Scent", list: function () { return D.scents; }, has: function (p, id) { return p.scent === id; } },
    { key: "c", label: "For", list: function () { return D.categories; }, has: function (p, id) { return p.category === id; } }
  ];
  function finderSel(f) {
    var sel = {};
    (f || "").split(",").forEach(function (kv) { var i = kv.indexOf(":"); if (i > 0) sel[kv.slice(0, i)] = kv.slice(i + 1); });
    return sel;
  }
  function finderStr(sel) { return Object.keys(sel).filter(function (k) { return sel[k]; }).map(function (k) { return k + ":" + sel[k]; }).join(","); }
  function finderMatch(p, sel) {
    return FINDER.every(function (g) { return !sel[g.key] || g.has(p, sel[g.key]); }) &&
      (!sel.k || p.collection === sel.k);
  }

  views.shop = function (arg, q) {
    var sel = finderSel(q.f), picked = Object.keys(sel).length;
    var list = D.products.filter(function (p) { return finderMatch(p, sel); })
      .sort(function (a, b) { return (buyable(b) ? 1 : 0) - (buyable(a) ? 1 : 0); });
    var colls = (D.collections || []).filter(function (c) { return D.products.some(function (p) { return p.collection === c.id; }); });

    var groups = FINDER.map(function (g) {
      var opts = g.list().filter(function (x) { return D.products.some(function (p) { return g.has(p, x.id); }); });
      if (opts.length < 2) return "";
      return '<div class="find__g" role="group" aria-label="' + esc(g.label) + '"><span class="find__l">' + esc(g.label) + "</span>" +
        '<div class="find__opts">' + opts.map(function (x) {
          var on = sel[g.key] === x.id;
          var n = D.products.filter(function (p) { return g.has(p, x.id); }).length;
          return '<button type="button" class="chip" data-find="' + g.key + ":" + x.id + '" aria-pressed="' + on + '">' + esc(x.name) + " <small>" + n + "</small></button>";
        }).join("") + "</div></div>";
    }).join("");

    var html = '<section class="page-head wrap"><p class="label">Shop</p><h1 class="h-serif h-serif--xl">Everything we make</h1>' +
      '<p class="lede">' + cap(words(D.products.length)) + " products for the bath. Choose what you are looking for, or tap any product to see it. " + esc(B.priceNote) + "</p></section>";

    html += '<section class="wrap" aria-labelledby="all-h"><h2 class="sr" id="all-h">Products</h2>' +
      '<div class="find" id="finder"><div class="find__groups">' + groups + "</div>" +
      '<p class="find__sum" aria-live="polite"><span>' + (picked ? "Showing " + list.length + " of " + D.products.length : "Showing all " + D.products.length) + "</span>" +
        (picked ? '<button type="button" class="find__clear" data-find="clear">Clear <span aria-hidden="true">×</span></button>' : "") + "</p></div>" +
      '<div class="grid" id="grid">' + (list.length ? list.map(card).join("")
        : '<div class="empty"><p class="lede">Nothing matches all of those.</p><button type="button" class="btn btn--ghost" data-find="clear">Clear the choices</button></div>') + "</div></section>";

    html += '<section class="wrap sets-wrap" aria-labelledby="sets-h"><h2 class="label" id="sets-h">Or shop by ritual</h2><div class="sets">' +
      D.rituals.map(function (r) {
        var ps = ritualBuyable(r);
        return '<article class="set stock" style="' + rStock(r) + '"><p class="label">' + esc(r.when || "") + "</p>" +
          '<h3 class="set__name"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a></h3>" +
          '<p class="set__with">' + (ps.length ? esc(slotWords(r)) : "Nothing for sale yet") + "</p>" +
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

    var html = (buyable(p) ? '<div class="stickyadd stock" style="' + pStock(p) + '" aria-hidden="true"><span class="stickyadd__n">' + esc(p.name) +
        "<small>" + esc(p.pack || "") + "</small></span>" + addBtn(p, { cls: "btn--sm" }).replace("<button ", '<button tabindex="-1" ') + "</div>" : "") +
      '<article class="pdp" style="' + pStock(p) + '">' +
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
          var mine = slotsOf(r).filter(function (sl) { return sl.indexOf(p.id) > -1; })[0] || [];
          var alts = slotBuyable(mine).filter(function (o) { return o !== p; });
          var withs = slotsOf(r).filter(function (sl) { return sl !== mine; });
          var before = befores(r), next = r.then && ritual(r.then);
          return '<section class="ctx"><p class="label">Part of</p>' +
            '<h3 class="ctx__name"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a></h3>" +
            '<p class="ctx__when">' + esc(r.when || "") + (before.length ? ". Follows " + before.map(function (b) { return '<a href="#/ritual/' + b.id + '">' + esc(b.name.toLowerCase()) + "</a>"; }).join(" or ") : "") + ".</p>" +
            (withs.length ? '<p class="ctx__with">With ' + esc(slotWords({ slots: withs })) + ".</p>" : "") +
            (alts.length ? '<p class="label label--rule">Or, instead of ' + esc(p.name) + '</p><ul class="rows">' + alts.map(function (o) { return row(o); }).join("") + "</ul>" : "") +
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
    var ps = ritualProducts(r), buy = ritualBuyable(r), picked = chosen(r);
    var next = r.then && ritual(r.then), before = befores(r);
    var lead = pickOf(r) || ps[0];
    /* Each slot shows its steps; a choice shows its switch, then the chosen product's steps. */
    var shownSlots = slotsOf(r).map(function (sl) {
      var b = slotBuyable(sl);
      return { sl: sl, choice: b.length > 1, p: pickOfSlot(sl) || slotProducts(sl)[0] };
    }).filter(function (x) { return x.p; });

    var html = '<article class="rit" style="' + rStock(r) + '">' +
      '<section class="rit__top stock">' + (lead ? '<div class="chapter__bg">' + seal(lead) + "</div>" : "") +
      '<div class="wrap rit__top-in"><p class="crumbs"><a href="#/rituals">Rituals</a></p>' +
      '<h1 class="rit__name">' + esc(r.name) + "</h1>" + local(r.local, "rit__local emboss") +
      '<p class="rit__intro">' + esc(r.intro || "") + "</p>" +
      '<dl class="rit__meta">' +
        (r.when ? "<div><dt>Ritual</dt><dd>" + esc(r.when) + "</dd></div>" : "") +
        "<div><dt>With</dt><dd>" + esc(slotWords(r)) + "</dd></div>" +
        (before.length ? "<div><dt>Follows</dt><dd>" + before.map(function (b) { return '<a href="#/ritual/' + b.id + '">' + esc(b.name) + "</a>"; }).join(" or ") + "</dd></div>" : "") +
        (r.need ? "<div><dt>From your house</dt><dd>" + esc(r.need) + "</dd></div>" : "") + "</dl></div></section>" +

      '<div class="wrap rit__body"><section class="rit__steps" aria-labelledby="steps-h"><h2 class="label" id="steps-h">The steps</h2>' +
      shownSlots.map(function (x) {
        var p = x.p;
        return (x.choice ? '<p class="rit__choose">Choose one. The steps change with it.</p>' + pickSwitch(x.sl, r) : "") +
          '<div class="rit__with"><h3 class="rit__with-h"><span class="dot stock" style="' + pStock(p) + '" aria-hidden="true"></span>With ' + esc(p.name) + local(p.local) + "</h3>" +
          '<p class="rit__with-d">' + esc(p.descriptor) + (p.pack ? ". " + esc(p.pack) : "") + ".</p>" +
          stepsList(p, "steps--big") +
          '<div class="rit__with-act">' + addBtn(p, { cls: "btn--lg", long: true }) + '<a class="more" href="#/product/' + p.id + '">Main ingredients and details <span aria-hidden="true">→</span></a></div>' +
          ((p.cautions || []).length ? '<details class="fold"><summary>Good to know about ' + esc(p.name) + "</summary>" + cautionList(p) + "</details>" : "") + "</div>";
      }).join("") + "</section>" +

      '<aside class="rit__kit" aria-labelledby="kit-h"><div class="kit"><h2 class="label" id="kit-h">' + esc(withLabel(r)) + "</h2>" +
      (ps.length ? slotRows(r, { cls: "rows--kit", current: ps.length > 1 && picked.length < ps.length ? picked : null }) : '<p class="fine">Nothing for sale yet.</p>') +
      (!isOne(r) && picked.length > 1 ? '<div class="kit__act">' + addRitualBtn(r, "btn--lg btn--block") + '<p class="fine">Adds ' + esc(listNames(picked)) + " in one go.</p></div>" : "") +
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
      var open = slotsOf(r).filter(function (sl) { var b = slotBuyable(sl); return b.length && !b.some(function (p) { return cart[p.id]; }); });
      var ok = buy.length > 0 && !open.length;
      var missing = open.map(pickOfSlot).filter(Boolean);
      return '<li class="need' + (ok ? " need--ok" : "") + '">' + ring(i + 1, ok ? "ring--full" : "ring--empty") +
        '<div class="need__txt"><a href="#/ritual/' + r.id + '">' + esc(r.name) + "</a>" +
        "<span>" + (ok ? esc(listNames(have)) : (have.length ? "Still needs " + esc(listNames(missing)) + "." : "Nothing yet." + (isOne(r) && buy.length > 1 ? " " + esc(listNames(buy, "or")) + "." : ""))) + "</span></div>" +
        (ok || !missing.length ? "" : '<button class="btn btn--sm btn--ghost" type="button" data-add-list="' + missing.map(function (p) { return p.id; }).join(",") + '" aria-label="Add ' + esc(listNames(missing)) + '">Add ' +
          (missing.length === 1 ? esc(missing[0].name) : "") + "</button>") + "</li>";
    }).join("") + "</ol>";

    if (!lines.length) {
      html += '<section class="wrap bath-empty">' + mascot("emptyBath") + '<p class="lede">It is empty. Choose a ritual, and everything it needs comes with it.</p>' + builder() +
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
      family(S.family) +
      '<p class="tale__contact">Questions? Write to <a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a>.</p></article>";
    return { title: S.title, html: html };
  };

  views.missing = function () {
    return { title: "Not found", html: '<section class="page-head wrap"><p class="label">Not found</p><h1 class="h-serif h-serif--xl">That page is not here.</h1>' + mascot("missing") + '<p><a class="more" href="#/shop">Go to the shop <span aria-hidden="true">→</span></a></p></section>' };
  };

  /* ============================== chrome =============================== */

  var ICONS = {
    one: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5"/></svg>',
    two: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.6" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="12" cy="19.4" r="3.6"/></svg>',
    four: '<svg viewBox="0 0 24 24"><path d="M12 21C6 17 4.5 12 6 6c4 0 7.5 1.5 9 5"/><path d="M12 21c0-5 2.5-9.5 7-12 .8 5.5-1.5 10.5-7 12z"/></svg>',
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
      '<nav class="foot__nav" aria-label="Footer"><a href="#/shop">Shop</a><a href="#/ingredients">Ingredients</a><a href="#/rituals">Rituals</a><a href="#/story">Our story</a><a href="#/bath">' + esc(B.cartName) + '</a><a href="#/list">' + esc(L.cta) + "</a></nav>" + guideBlock() +
      '<div class="foot__legal">' + (B.parent ? "<p>" + esc(B.name) + " is a " + esc(B.parent) + " brand." + (B.parentNote ? " " + esc(B.parentNote) : "") + "</p>" : "") + "<p>" + esc(B.name) + "™ · Proprietor: " + esc(B.proprietor) + " · " + esc(B.location) + "</p>" +
      "<p>Write to " + esc(B.proprietor.split(" ")[0]) + ': <a href="mailto:' + esc(B.email) + '">' + esc(B.email) + "</a></p>" +
      "<p>" + esc(D.legal.disclaimer) + "</p><p>" + esc(D.legal.photos) + "</p>" +
      "<p>© " + B.copyrightYear + " " + esc(B.proprietor) + " · " + esc(B.domain) + ' · <a href="privacy.html">Privacy</a></p></div></div>';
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
  /* ---------------------------- getting back ---------------------------
     The site remembers where you came from. Following a link pushes the page
     you were on (and how far down you were) onto a trail; the browser's Back,
     or the "Back to ..." link at the top of every inner page, returns you to
     the same place on that page. */
  var trail = [], scrollMemo = {}, navByLink = false, lastName = null, restoring = false;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey) navByLink = true;
  }, true);
  function placeName(path) {
    var parts = (path || "").split("/"), name = parts[0] || "home", arg = parts[1];
    if (name === "product") { var p = product(arg); return p ? p.name : "the product"; }
    if (name === "ritual") { var r = ritual(arg); return r ? r.name : "the ritual"; }
    return ({ home: "home", shop: "the shop", ingredients: "ingredients", rituals: "the rituals", story: "our story", bath: B.cartName.toLowerCase(), list: "the list", pilot: "the list" })[name] || "the last page";
  }
  function backBar(r) {
    if (r.name === "home") return "";
    var prev = trail[trail.length - 1];
    var fallback = r.name === "product" ? ["#/shop", "the shop"] : r.name === "ritual" ? ["#/rituals", "the rituals"] : ["#/", "home"];
    var label = prev ? placeName(prev.path) : fallback[1];
    return '<nav class="backbar wrap" aria-label="Back">' + (prev
      ? '<button type="button" class="backbar__b" data-back><span aria-hidden="true">←</span> Back to ' + esc(label) + "</button>"
      : '<a class="backbar__b" href="' + fallback[0] + '"><span aria-hidden="true">←</span> ' + esc(cap(label)) + "</a>") + "</nav>";
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-back]")) { e.preventDefault(); history.back(); }
  });

  function render(keepScroll) {
    if (qvEl) quickClose(true);
    var r = parse();
    var samePath = lastPath === r.path, restore = null;
    if (!samePath && lastPath !== null) {
      scrollMemo[lastPath] = window.scrollY;
      var top = trail[trail.length - 1];
      if (navByLink) { trail.push({ path: lastPath }); if (trail.length > 30) trail.shift(); }
      else if (top && top.path === r.path) { trail.pop(); restore = scrollMemo[r.path]; }
      else if (scrollMemo[r.path] != null) { restore = scrollMemo[r.path]; }
    }
    navByLink = false;
    restoring = restore != null && !keepScroll;
    var view = (views[r.name] || views.missing)(r.arg, r.q);
    main.innerHTML = backBar(r) + view.html;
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
    watchReveal();
    drawKulams();
    watchStickyAdd();
    if (!keepScroll && !samePath) {
      if (restore != null) {
        /* Going back: put the reader where they were, without the page-enter fade. */
        window.scrollTo(0, restore);
        requestAnimationFrame(function () { window.scrollTo(0, restore); });
      } else {
        window.scrollTo(0, 0);
        main.classList.remove("enter"); void main.offsetWidth; main.classList.add("enter");
      }
      if (lastPath !== null) main.focus({ preventScroll: true });
    }
    lastPath = r.path; lastName = r.name;
    if (r.anchor && document.getElementById(r.anchor)) setTimeout(function () { scrollToId(r.anchor); }, 30);
  }

  /* Phone product pages: once the main Add button scrolls away, a bar with the
     same button stays at the bottom, above the tabs. */
  var stickyIo;
  function watchStickyAdd() {
    /* The bar must live outside <main>: the page-enter animation gives <main> a
       transform, which would pin a fixed bar to the page instead of the screen. */
    document.querySelectorAll("body > .stickyadd").forEach(function (old) { old.remove(); });
    var bar = main.querySelector(".stickyadd"), cta = main.querySelector(".pdp__cta");
    if (bar) document.body.appendChild(bar);
    if (stickyIo) stickyIo.disconnect();
    if (!bar || !cta || !("IntersectionObserver" in window)) return;
    stickyIo = new IntersectionObserver(function (es) {
      var gone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      bar.classList.toggle("is-on", gone);
      bar.setAttribute("aria-hidden", String(!gone));
      bar.querySelectorAll("button").forEach(function (b) { b.tabIndex = gone ? 0 : -1; });
    });
    stickyIo.observe(cta);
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
      var fl = t.closest(".flow");
      if (fl && t.classList.contains("flow__swap")) {
        var st = fl.querySelector(".flow__stage"), y = window.scrollY;
        st.innerHTML = flowStage(ritual(flowSel));
        fl.querySelectorAll(".pick__c").forEach(function (c) {
          var dots = c.querySelector(".pick__dots"), rr = ritual(c.getAttribute("data-flow"));
          if (dots && rr) dots.innerHTML = chosen(rr).map(drop).join("");
        });
        paintButtons(); window.scrollTo(0, y);
        var nb = st.querySelector(".flow__chosen"); if (nb) nb.closest(".flow__item").focus({ preventScroll: true });
      } else {
        render(true); refocus('[data-pick="' + pair.join(":") + '"]');
      }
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
