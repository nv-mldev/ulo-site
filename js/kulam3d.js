/* ULO · the kulam in 3D (Kulam theme).
   A Kerala bathing tank built from laterite terraces, lit by a low morning
   sun, with moving water and lily pads. Drag (or use the arrows) to walk
   around it; it drifts slowly on its own while nobody touches it. Each
   terrace is a ritual: its name floats on the wall that faces you, and a tap
   on the terrace or the name opens the ritual (the name is a button with
   data-rw, so app.js opens it as it does any ritual button).

   window.kulam3d(host, data): data = { steps: [{ id, name, when, drops: [css colours] }] }.
   Loads three.js on first use; does nothing if WebGL is missing, so the
   drawing already in host stays as it is. */
(function () {
  "use strict";
  var THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var loading = null;

  function load() {
    if (window.THREE) return Promise.resolve();
    if (!loading) loading = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = THREE_URL; s.async = true; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
    return loading;
  }
  function hasWebGL() {
    try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); }
    catch (e) { return false; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* Laterite, drawn once: pitted red-brown blocks with pale joints. */
  function laterite(T) {
    var c = document.createElement("canvas"); c.width = c.height = 512;
    var g = c.getContext("2d"), rnd = mulberry(7);
    g.fillStyle = "#a9603d"; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 260; i++) {             /* mottling */
      g.fillStyle = rnd() < .5 ? "rgba(120,50,25," + (.08 + rnd() * .12) + ")" : "rgba(215,140,95," + (.06 + rnd() * .1) + ")";
      g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 6 + rnd() * 30, 4 + rnd() * 18, rnd() * 3, 0, 7); g.fill();
    }
    for (i = 0; i < 2200; i++) {                 /* the pits that make laterite laterite */
      var r = .6 + rnd() * 2.2;
      g.fillStyle = "rgba(55,20,8," + (.35 + rnd() * .4) + ")";
      g.beginPath(); g.arc(rnd() * 512, rnd() * 512, r, 0, 7); g.fill();
    }
    g.strokeStyle = "rgba(226,206,174,.85)"; g.lineWidth = 4;  /* block joints, running bond */
    for (var y = 0; y < 512; y += 128) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
      for (var x = (y / 128) % 2 ? 96 : 0; x < 512; x += 192) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); }
    }
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.55, .55);
    return t;
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function squareRing(T, outer, inner) {
    var s = new T.Shape();
    s.moveTo(-outer, -outer); s.lineTo(outer, -outer); s.lineTo(outer, outer); s.lineTo(-outer, outer); s.lineTo(-outer, -outer);
    var hole = new T.Path();
    hole.moveTo(-inner, -inner); hole.lineTo(-inner, inner); hole.lineTo(inner, inner); hole.lineTo(inner, -inner); hole.lineTo(-inner, -inner);
    s.holes.push(hole);
    return s;
  }

  window.kulam3d = function (host, data) {
    if (!host || host._k3 || !hasWebGL()) return;
    host._k3 = "loading";
    load().then(function () { build(host, data); }, function () { host._k3 = null; });
  };

  function build(host, data) {
    var T = window.THREE, steps = data.steps, N = steps.length;
    var narrow = (host.clientWidth || 600) < 640;
    var S = 4.3, w = narrow ? 0.62 : 0.44, h = 0.6;   /* wider terraces on a phone, so each is easy to tap */              /* half-width at the top, terrace width, step height */
    var a = [], z = [];
    for (var k = 0; k <= N; k++) { a.push(S - k * w); z.push(-k * h); }
    var floor = z[N] - 0.3, zw = z[N] + h * 0.5;  /* the water stands halfway up the lowest wall */

    /* ---- stage ---- */
    var wrap = document.createElement("div"); wrap.className = "k3";
    var canvas = document.createElement("canvas"); canvas.className = "k3__c";
    canvas.setAttribute("aria-hidden", "true");
    var labels = document.createElement("div"); labels.className = "k3__lbls";
    var ctr = document.createElement("div"); ctr.className = "k3__ctr";
    ctr.innerHTML = '<button type="button" class="k3__turn" data-turn="-1" aria-label="Walk around the kulam to the left">←</button>' +
      '<span class="k3__tip">Drag to walk around the kulam</span>' +
      '<button type="button" class="k3__turn" data-turn="1" aria-label="Walk around the kulam to the right">→</button>';
    wrap.appendChild(canvas); wrap.appendChild(labels); wrap.appendChild(ctr);

    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); }
    catch (e) { host._k3 = null; return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(34, 1.6, 0.1, 100);
    scene.add(new T.HemisphereLight(0xfff1dc, 0x3a2416, 0.62));
    var sun = new T.DirectionalLight(0xffe2bd, 0.95);
    sun.position.set(6, 10, 4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    var sc = sun.shadow.camera; sc.left = sc.bottom = -7; sc.right = sc.top = 7; sc.near = 1; sc.far = 30;
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    var kulam = new T.Group(); scene.add(kulam);
    var tex = laterite(T);

    /* the ground: a block of earth cut away round the kulam, grass on top, like a model of it */
    var G = S + 1.25, base = floor - 0.25;
    var earth = new T.Mesh(new T.ExtrudeGeometry(squareRing(T, G, S + 0.3), { depth: -base - 0.02, bevelEnabled: false }),
      new T.MeshLambertMaterial({ color: 0x5e3b26 }));
    earth.rotation.x = -Math.PI / 2; earth.position.y = base; earth.receiveShadow = true; kulam.add(earth);
    var grass = new T.Mesh(new T.ExtrudeGeometry(squareRing(T, G + 0.02, S + 0.3), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }),
      new T.MeshLambertMaterial({ color: 0x5d7a3a }));
    grass.rotation.x = -Math.PI / 2; grass.position.y = -0.06; grass.receiveShadow = true; kulam.add(grass);
    var under = new T.Mesh(new T.BoxGeometry(2 * (S + 0.3), 0.3, 2 * (S + 0.3)), new T.MeshLambertMaterial({ color: 0x5e3b26 }));
    under.position.y = base + 0.15; kulam.add(under);
    var cope = new T.Mesh(new T.ExtrudeGeometry(squareRing(T, S + 0.34, S - 0.02), { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }),
      new T.MeshStandardMaterial({ color: 0xa8916c, roughness: 0.95 }));
    cope.rotation.x = -Math.PI / 2; cope.position.y = -0.06; cope.castShadow = cope.receiveShadow = true; kulam.add(cope);

    /* the terraces: one per ritual, laterite, each a solid ring down to the floor */
    var terraces = [];
    for (k = 0; k < N; k++) {
      var geo = new T.ExtrudeGeometry(squareRing(T, a[k] + (k ? 0.05 : -0.02), a[k + 1]), { depth: z[k] - floor, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 1 });
      var mat = new T.MeshStandardMaterial({ map: tex, color: k % 2 ? 0xd9b9a8 : 0xe6c6b4, roughness: 0.95, metalness: 0, emissive: 0x000000 });
      var m = new T.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2; m.position.y = floor - (k ? 0 : 0.01);
      m.castShadow = m.receiveShadow = true;
      m.userData.id = steps[k].id; m.userData.k = k;
      kulam.add(m); terraces.push(m);
    }
    var bed = new T.Mesh(new T.PlaneGeometry(a[N] * 2, a[N] * 2), new T.MeshLambertMaterial({ color: 0x2b3b2c }));
    bed.rotation.x = -Math.PI / 2; bed.position.y = floor + 0.01; kulam.add(bed);

    /* the water: a sheet that moves */
    var wgeo = new T.PlaneGeometry(a[N] * 2 - 0.01, a[N] * 2 - 0.01, 36, 36);
    wgeo.rotateX(-Math.PI / 2);
    var water = new T.Mesh(wgeo, new T.MeshPhongMaterial({ color: 0x1f5444, specular: 0xbfe3d2, shininess: 80, transparent: true, opacity: 0.88 }));
    water.position.y = zw; water.receiveShadow = true; kulam.add(water);
    var wpos = wgeo.attributes.position, wbase = new Float32Array(wpos.array);

    /* lily pads, each with a pink flower */
    var lilies = [];
    [[-0.45, 0.25, 0.42], [0.42, -0.3, 0.34], [0.15, 0.48, 0.26]].forEach(function (L, n) {
      var g = new T.Group();
      var pad = new T.Mesh(new T.CylinderGeometry(L[2], L[2], 0.025, 28, 1, false, 0.35, Math.PI * 2 - 0.35), new T.MeshLambertMaterial({ color: 0x3f6a2c }));
      pad.castShadow = true; g.add(pad);
      if (n < 2) {
        var fl = new T.Mesh(new T.ConeGeometry(0.11, 0.12, 8, 1, true), new T.MeshLambertMaterial({ color: 0xe48fa3, side: T.DoubleSide }));
        fl.rotation.x = Math.PI; fl.position.set(L[2] * 0.25, 0.08, 0); g.add(fl);
      }
      g.position.set(L[0] * a[N], zw + 0.015, L[1] * a[N]); g.rotation.y = n * 1.7;
      g.userData.base = g.position.clone(); g.userData.n = n;
      kulam.add(g); lilies.push(g);
    });

    /* ---- the names: buttons that float on the wall facing you ---- */
    var lbls = steps.map(function (s, n) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "k3__lbl"; b.setAttribute("data-rw", s.id); b.setAttribute("aria-haspopup", "dialog");
      b.tabIndex = -1;                           /* the plain list under the kulam carries the keyboard */
      b.setAttribute("aria-label", s.name + ", " + (s.when || ""));
      b.innerHTML = '<span class="k3__no">' + (n + 1) + '</span><span class="k3__nm">' + esc(s.name) + "</span>";
      b.addEventListener("pointerenter", function () { hover = n; });
      b.addEventListener("pointerleave", function () { if (hover === n) hover = -1; });
      labels.appendChild(b);
      return b;
    });

    host.innerHTML = ""; host.appendChild(wrap); host._k3 = "on";
    host.classList.add("kulam--3d");

    /* ---- looking at it: an orbit around the centre ---- */
    var view = { th: 0.62, ph: 0.95, dist: 14 }, target = new T.Vector3(0, -1.25, 0);
    var aim = { th: view.th, ph: view.ph }, lastTouch = 0, hover = -1, W = 0, H = 0;
    function size() {
      W = host.clientWidth || 600;
      H = Math.round(W < 640 ? W * 0.98 : Math.min(W * 0.6, 640));
      renderer.setSize(W, H, false); canvas.style.width = W + "px"; canvas.style.height = H + "px";
      camera.aspect = W / H;
      var f = Math.tan(camera.fov * Math.PI / 360), need = S + 1.6;
      view.dist = Math.max(need * (camera.aspect < 1.25 ? 1.36 : 1.06) / (f * camera.aspect), need * 0.98 / f);
      camera.updateProjectionMatrix(); draw(true);
    }
    function place() {
      var sp = Math.sin(view.ph);
      camera.position.set(view.dist * sp * Math.sin(view.th), view.dist * Math.cos(view.ph) + target.y, view.dist * sp * Math.cos(view.th));
      camera.lookAt(target);
    }

    /* drag to walk round; on a phone only sideways, so the page still scrolls */
    var drag = null, moved = 0;
    canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, th: aim.th, ph: aim.ph, mouse: e.pointerType === "mouse" }; moved = 0; lastTouch = Date.now(); });
    window.addEventListener("pointermove", function (e) {
      if (!drag) {
        if (e.target === canvas) { var hit = pick(e); hover = hit; canvas.style.cursor = hit > -1 ? "pointer" : "grab"; }
        return;
      }
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      aim.th = drag.th - dx * 0.008;
      if (drag.mouse) aim.ph = Math.max(0.5, Math.min(1.22, drag.ph - dy * 0.005));
      lastTouch = Date.now(); wake();
    });
    window.addEventListener("pointerup", function (e) {
      if (drag && moved < 6 && e.target === canvas) { var hit = pick(e); if (hit > -1) lbls[hit].click(); }
      drag = null;
    });
    ctr.addEventListener("click", function (e) {
      var b = e.target.closest("[data-turn]"); if (!b) return;
      aim.th += +b.getAttribute("data-turn") * Math.PI / 4; lastTouch = Date.now(); wake();
    });
    var ray = new T.Raycaster(), mv = new T.Vector2();
    function pick(e) {
      var r = canvas.getBoundingClientRect();
      mv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mv, camera);
      var hits = ray.intersectObjects(terraces, false);
      return hits.length ? hits[0].object.userData.k : -1;
    }

    /* ---- every frame ---- */
    var v = new T.Vector3(), running = false, visible = true, t0 = performance.now();
    function draw(force) {
      var now = performance.now(), t = (now - t0) / 1000;
      if (!REDUCE && !drag && Date.now() - lastTouch > 4000) aim.th += 0.0016;   /* a slow drift while nobody touches it */
      view.th += (aim.th - view.th) * 0.12; view.ph += (aim.ph - view.ph) * 0.12;
      place();
      if (!REDUCE) {                              /* the water moves, the lilies bob */
        for (var i = 0; i < wpos.count; i++) {
          var x = wbase[i * 3], zz = wbase[i * 3 + 2];
          wpos.array[i * 3 + 1] = 0.018 * Math.sin(x * 2.6 + t * 1.3) + 0.014 * Math.cos(zz * 3.1 + t * 1.05) + 0.008 * Math.sin((x + zz) * 5 + t * 2.2);
        }
        wpos.needsUpdate = true; wgeo.computeVertexNormals();
        lilies.forEach(function (g) { var n = g.userData.n; g.position.x = g.userData.base.x + 0.05 * Math.sin(t * 0.4 + n); g.position.z = g.userData.base.z + 0.04 * Math.cos(t * 0.33 + n * 2); g.rotation.y += 0.0008; });
      }
      /* the markers: one per terrace, on its tread at the corner to your left
         (across your line of sight, so the steps are not foreshortened and the
         numbers step down the diagonal without crowding) */
      var cx = camera.position.x, cz = camera.position.z, best = null;
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (c) {
        var side = Math.abs(c[0] * cx + c[1] * cz), left = c[0] * cz - c[1] * cx;   /* left of the view when > 0 */
        var score = side - (left > 0 ? 0.001 : 0);
        if (!best || score < best.s) best = { s: score, c: c };
      });
      var sx = best.c[0], sz = best.c[1];
      lbls.forEach(function (b, n) {
        var sel = b.classList.contains("is-sel"), on = n === hover || sel;
        terraces[n].material.emissive.setHex(on ? (sel ? 0x3a1a10 : 0x2a1208) : 0x000000);
        var am = (a[n] + a[n + 1]) / 2;
        v.set(sx * am, z[n] + 0.12, sz * am).project(camera);
        b.style.transform = "translate(" + ((v.x + 1) / 2 * W).toFixed(1) + "px," + ((1 - v.y) / 2 * H).toFixed(1) + "px) translate(-50%,-50%)";
        b.classList.toggle("is-hot", n === hover);
      });
      renderer.render(scene, camera);
      if (!force && running && visible) requestAnimationFrame(function () { draw(); });
    }
    function wake() { if (!running && visible) { running = true; requestAnimationFrame(function () { draw(); }); } }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); else running = false; }).observe(wrap);
    }
    if (window.ResizeObserver) new ResizeObserver(function () { if (host.clientWidth !== W) size(); }).observe(host);
    size(); wake();
  }
})();
