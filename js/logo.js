/*
  ULO — the logo, in one place.

  The interim mark is redrawn here as type and inline SVG (thin wide capitals,
  three concentric-ring circles in a triangle, pointing up, one for each of SOUL (top), BODY and HOME (13 Dec 2026; was a vertical stack and SKIN). When the final
  logo arrives, replace the three functions below and nothing else changes.
*/
window.ULO_LOGO = (function () {

  /* Three circles of three concentric rings, in a triangle:
     point up: top = Soul, bottom left = Body, bottom right = Home. */
  function mark(cls) {
    var rings = "";
    [[31.5, 16], [16, 42.8], [47, 42.8]].forEach(function (c) {
      [15, 10, 5].forEach(function (r) {
        rings += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '"/>';
      });
    });
    return '<svg class="mark ' + (cls || "") + '" viewBox="-1 -1 65 61" aria-hidden="true" focusable="false">' +
             '<g class="e-lo" transform="translate(-.6 -.6)">' + rings + '</g>' +
             '<g class="e-hi" transform="translate(.6 .6)">' + rings + '</g>' +
             '<g class="e-mid">' + rings + '</g>' +
           '</svg>';
  }

  /* Small header logo: mark + wordmark. */
  function wordmark(name) {
    return mark("mark--ink") + '<span class="wordmark">' + name + '</span>';
  }

  /* The full lockup, as on the embossed card. */
  function lockup(name, triad) {
    return '<div class="lockup" role="img" aria-label="' + name + '. ' + triad.join(", ") + '.">' +
             '<span class="lockup__word emboss">' + name + '</span>' +
             '<span class="lockup__t lockup__t--above emboss">' + triad[1] + '</span>' +
             '<span class="lockup__row">' +
               '<span class="lockup__t emboss">' + triad[0] + '</span>' +
               mark() +
               '<span class="lockup__t emboss">' + triad[2] + '</span>' +
             '</span>' +
           '</div>';
  }

  return { mark: mark, wordmark: wordmark, lockup: lockup };
})();
