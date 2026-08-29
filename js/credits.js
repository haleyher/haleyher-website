/* Credits page: renders the contact rows from js/data.js. */

(function () {
  "use strict";

  var S = window.SITE;
  var ROOT = document.currentScript.src.replace(/js\/[^/]+$/, "");
  var mount = document.querySelector("[data-contact]");
  if (!mount || !S.contact) return;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function safeUrl(u) {
    if (!u) return "";
    return /^(https?:|mailto:|\/|\.\/|\.\.\/|#)/i.test(u) ? u : "";
  }

  mount.innerHTML = S.contact.map(function (l) {
    var chip = l.icon
      ? '<i style="--icon:url(' + ROOT + "assets/icons/" + esc(l.icon) + ')"></i>'
      : esc(l.chip || "");

    var inner =
      '<span class="contact-row__chip" aria-hidden="true">' + chip + "</span>" +
      '<span class="contact-row__label">' + esc(l.label) + "</span>" +
      '<span class="contact-row__value">' + esc(l.v) + "</span>";

    var href = safeUrl(l.href);
    if (!href) return '<div class="contact-row">' + inner + "</div>";

    var ext = /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : "";
    return '<a class="contact-row" href="' + esc(href) + '"' + ext + ">" + inner + "</a>";
  }).join("");
})();
