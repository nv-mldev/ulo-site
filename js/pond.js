/* ULO · Kulam theme (prototype): ripples on tap, and the bath as a copper
   kindi that fills with water as products are added. Loaded after app.js. */
(function () {
  "use strict";
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* A ripple spreads from where a button or card was tapped. */
  document.addEventListener("pointerdown", function (e) {
    if (REDUCE || !e.target.closest) return;
    var el = e.target.closest(".btn, .pick__c, .rw__or, .flow__swap, .switch__b");
    if (!el) return;
    var r = el.getBoundingClientRect(), s = document.createElement("span");
    s.className = "rip"; s.setAttribute("aria-hidden", "true");
    s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px";
    el.appendChild(s);
    setTimeout(function () { s.remove(); }, 750);
  });

  /* The kindi: a copper water pot. Its water rises with each product, full at eight. */
  var n = 0;
  function kindi() {
    n += 1;
    var id = "kb" + n, body = "M17 13h10c0 2 1 3 4 5c5 3 7 7 7 11c0 7-7 11-16 11S6 36 6 29c0-4 2-8 7-11c3-2 4-3 4-5Z";
    return '<svg class="kindi" viewBox="0 0 44 44" aria-hidden="true" focusable="false"><defs><clipPath id="' + id + '"><path d="' + body + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + ')"><rect class="kindi__w" x="0" y="0" width="44" height="44" style="transform:translateY(44px)"/>' +
      '<path class="kindi__s" d="M0 0Q5 -2 10 0T20 0T30 0T40 0T50 0V2H0Z" style="transform:translateY(44px)"/></g>' +
      '<path class="kindi__o" d="' + body + '"/><path class="kindi__o" d="M15 13h14M16.5 8.5h11M18 8.5v4.5M26 8.5v4.5"/>' +
      '<path class="kindi__o" d="M36.5 23.5c2.5-1.5 4-5 5.5-9"/></svg>';
  }
  function fill() {
    document.querySelectorAll(".bath-ring, .tab-ico--count").forEach(function (ring) {
      if (!ring.querySelector(".kindi")) ring.insertAdjacentHTML("afterbegin", kindi());
      var c = parseInt((ring.querySelector("[data-count]") || {}).textContent, 10) || 0;
      var level = Math.min(c, 8) / 8;                 /* 0 empty ... 1 full */
      var y = c ? 40 - (8 + level * 20) : 44;          /* water top: the pot is y 13..40 */
      ring.querySelectorAll(".kindi__w, .kindi__s").forEach(function (w) { w.style.transform = "translateY(" + y + "px)"; });
      var was = +ring.getAttribute("data-was") || 0;
      if (c > was && !REDUCE) { ring.classList.remove("is-pour"); void ring.offsetWidth; ring.classList.add("is-pour"); }
      ring.setAttribute("data-was", c);
    });
  }
  fill();
  document.querySelectorAll("[data-count]").forEach(function (el) {
    new MutationObserver(fill).observe(el, { childList: true, characterData: true, subtree: true });
  });
})();
