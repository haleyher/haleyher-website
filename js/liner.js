/* Liner notes: renders the clipping cards from js/data.js. */

(function () {
  "use strict";

  var S = window.SITE;
  var ROOT = document.currentScript.src.replace(/js\/[^/]+$/, "");

  function resolve(u) {
    return /^(https?:|mailto:|#|\/)/i.test(u) ? u : ROOT + u;
  }
  var mount = document.querySelector("[data-clippings]");
  if (!mount) return;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  mount.innerHTML = S.posts.map(function (p) {
    var href = resolve(p.url);
    // cards that live on this site open in the same tab
    var tgt = p.sameSite ? "" : ' target="_blank" rel="noopener"';
    var cta = p.sameSite ? "read the paper →" : "read the full piece ↗";
    var preview = p.live
      ? '<iframe src="' + esc(href) + '" title="' + esc(p.title) + '" tabindex="-1" scrolling="no" loading="lazy" aria-hidden="true"></iframe>' +
        '<span class="preview__live">● live</span>'
      : p.thumb
        ? '<img class="preview__img" src="' + ROOT + esc(p.thumb) + '"'
          + (p.thumbPos ? ' style="object-position:' + esc(p.thumbPos) + '"' : '')
          + ' alt="" loading="lazy">' +
          (p.img ? '<span class="preview__tag">' + esc(p.img) + "</span>" : "")
        : '<span class="preview__tag">' + esc(p.img || "preview still / gif") + "</span>";

    return '<a class="clip" href="' + esc(href) + '"' + tgt + ' style="--tilt:' + esc(p.tilt) + '">' +
        '<div class="clip__chrome">' +
          '<span class="clip__dot clip__dot--first"></span>' +
          '<span class="clip__dot"></span>' +
          '<span class="clip__dot"></span>' +
          '<span class="clip__url">' + esc(p.domain) + "</span>" +
        "</div>" +
        '<div class="clip__body">' +
          '<div class="preview">' + preview + "</div>" +
          '<div class="clip__text">' +
            '<div class="clip__title">' + esc(p.title) + "</div>" +
            '<div class="clip__blurb">' + esc(p.blurb) + "</div>" +
            '<div class="clip__cta">' + cta + "</div>" +
          "</div>" +
        "</div>" +
      "</a>";
  }).join("");
})();
