/* ULO · Kulam theme (prototype): ripples on tap,. Loaded after app.js. */
(function () {
  "use strict";
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* A ripple spreads from where a button or card was tapped. */
  document.addEventListener("pointerdown", function (e) {
    if (REDUCE || !e.target.closest) return;
    var el = e.target.closest(".btn, .door, .extra__btn");
    if (!el) return;
    var r = el.getBoundingClientRect(), s = document.createElement("span");
    s.className = "rip"; s.setAttribute("aria-hidden", "true");
    s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px";
    el.appendChild(s);
    setTimeout(function () { s.remove(); }, 750);
  });

})();

/* ======================= living water: ripples =======================
   A small height-field simulation (each point pulled by its neighbours,
   slowly calming), drawn as light and shade on a canvas over the water.
   Drops fall now and then; a pointer moving over the water trails soft
   ripples; a tap drops a stone. Used by the hero and by the kulam's water.
   Runs only while on screen; off when reduced motion is asked for. */
(function () {
  "use strict";
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (REDUCE) return;

  function Water(canvas, opts) {
    var self = this, host = canvas.parentElement;
    var scale = opts.scale || 4, cols = 0, rows = 0, a, b, img, ctx = canvas.getContext("2d");
    var running = false, visible = false, last = 0, rainAt = 0;
    function size() {
      var r = host.getBoundingClientRect();
      var c = Math.max(24, Math.round(r.width / scale)), rw = Math.max(24, Math.round(r.height / scale));
      if (c === cols && rw === rows) return;
      cols = c; rows = rw; canvas.width = cols; canvas.height = rows;
      a = new Float32Array(cols * rows); b = new Float32Array(cols * rows);
      img = ctx.createImageData(cols, rows);
    }
    function drop(x, y, r, s) {                    /* x, y in 0..1 */
      var cx = Math.round(x * cols), cy = Math.round(y * rows);
      for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
        var px = cx + i, py = cy + j;
        if (px < 1 || py < 1 || px >= cols - 1 || py >= rows - 1) continue;
        var d = Math.sqrt(i * i + j * j); if (d > r) continue;
        a[py * cols + px] -= s * (Math.cos(d / r * Math.PI) + 1) / 2;
      }
    }
    var soft = opts.soft || 1;
    self.drop = function (x, y, big, rad) { if (cols) { drop(x, y, rad || (big ? 4 : 2), (big ? 260 : 90) * soft); wake(); } };
    function step() {
      var damp = opts.damp || 0.986;
      for (var y = 1; y < rows - 1; y++) for (var x = 1, i = y * cols + 1; x < cols - 1; x++, i++) {
        b[i] = ((a[i - 1] + a[i + 1] + a[i - cols] + a[i + cols]) / 2 - b[i]) * damp;
      }
      var t = a; a = b; b = t;
    }
    function paint() {
      var d = img.data, k = opts.light || 0.9, max = opts.max || 70;
      for (var y = 1; y < rows - 1; y++) for (var x = 1, i = y * cols + 1; x < cols - 1; x++, i++) {
        var sl = (a[i - 1] - a[i + 1]) + (a[i - cols] - a[i + cols]), o = i * 4;
        if (sl > 0) { d[o] = 255; d[o + 1] = 255; d[o + 2] = 245; d[o + 3] = Math.min(max, sl * k); }
        else { d[o] = 8; d[o + 1] = 30; d[o + 2] = 22; d[o + 3] = Math.min(max * 0.8, -sl * k * 0.8); }
      }
      ctx.putImageData(img, 0, 0);
    }
    function frame(now) {
      if (!running) return;
      if (!canvas.isConnected) { self.stop(); return; }     /* the page moved on */
      if (now - last > (opts.tick || 15)) {
        last = now;
        if (now > rainAt) { var big = opts.rad || 0; drop(0.08 + Math.random() * 0.84, 0.1 + Math.random() * 0.8, big ? big + (Math.random() * 3 | 0) : 2 + (Math.random() * 2 | 0), (70 + Math.random() * 120) * soft); rainAt = now + (opts.rain || 1400) * (0.5 + Math.random()); }
        step(); paint();
      }
      requestAnimationFrame(frame);
    }
    function wake() { if (!running && visible) { running = true; requestAnimationFrame(frame); } }
    size();
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); else running = false; }).observe(host);
    if (window.ResizeObserver) new ResizeObserver(size).observe(host);
    /* the page's water hears the pointer anywhere; a smaller pond only over itself */
    var ear = opts.everywhere ? document : host, lastMove = 0;
    function onMove(e) {
      if (!canvas.isConnected) return;
      var now = performance.now(); if (now - lastMove < (opts.every || 40)) return; lastMove = now;
      var r = host.getBoundingClientRect(); self.drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, false);
    }
    function onDown(e) {
      if (!canvas.isConnected) return;
      var r = host.getBoundingClientRect(); self.drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true);
    }
    if (!opts.still) { ear.addEventListener("pointermove", onMove); ear.addEventListener("pointerdown", onDown); }
    self.stop = function () { running = false; ear.removeEventListener("pointermove", onMove); ear.removeEventListener("pointerdown", onDown); };
  }

  /* Start the water on any new canvas the page draws. */
  var pond = null, pageW = null;
  /* Rings also open out from the ULO emblem in the hero, slowly, one at a
     time, while it is on screen: the brand at the centre of the water. */
  setInterval(function () {
    var m = document.querySelector(".hero .lockup .mark") || document.querySelector(".hero .lockup");
    if (!pageW || !m || !m.isConnected || document.hidden) return;
    var r = m.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    var x = (r.left + r.width / 2) / W, y = (r.top + r.height / 2) / H;
    if (y < 0 || y > 1) return;
    pageW.drop(x, y, true, 7);
  }, 4200);
  function scan() {
    document.querySelectorAll("canvas[data-ripple]:not([data-on])").forEach(function (c) {
      c.setAttribute("data-on", "");
      var kind = c.getAttribute("data-ripple");
      var w = kind === "page" ? new Water(c, { scale: 6, rain: 3400, light: .6, max: 46, soft: 1.1, rad: 5, damp: .984, tick: 40, still: true })   /* the page's water: only its own slow drops, never the pointer */
        : new Water(c, { scale: 3, rain: 1100, light: .9, max: 80 });
      if (c.getAttribute("data-ripple") === "pond") pond = w;
      if (kind === "page") pageW = w;
    });
  }
  scan();
  new MutationObserver(scan).observe(document.getElementById("main"), { childList: true, subtree: true });

})();
