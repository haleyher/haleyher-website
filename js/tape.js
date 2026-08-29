/* ==========================================================================
   Tape deck: side flip, tracklist accordion, film-roll loop, live data.
   Plain DOM, no framework, no build step.
   ========================================================================== */

(function () {
  "use strict";

  var ROOT = document.currentScript.src.replace(/js\/[^/]+$/, "");
  var S = window.SITE;

  /* ---- helpers --------------------------------------------------------- */

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* Only allow URLs we're willing to put in an href (blocks javascript: etc). */
  function safeUrl(u) {
    if (!u) return "";
    return /^(https?:|mailto:|\/|\.\/|\.\.\/|#)/i.test(u) ? u : "";
  }

  /* Pages live at different depths, so a site-relative url like "architecture/"
     has to resolve against the site root, not the current page. */
  function resolve(u) {
    if (!u) return "";
    return /^(https?:|mailto:|#|\/)/i.test(u) ? u : ROOT + u;
  }

  function slug(s) {
    return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function tiltAttr(t) { return t ? ' style="--tilt:' + esc(t) + '"' : ""; }

  var TILTS = ["-.4deg", ".3deg", "-.2deg", ".4deg", "-.3deg", ".2deg"];

  /* Trim to `max` characters on a word boundary where there is one. */
  function trim(s, max) {
    var t = String(s || "").trim();
    if (max < 4) return t.slice(0, Math.max(1, max));
    if (t.length <= max) return t;
    var cut = t.slice(0, max - 1);
    var sp = cut.lastIndexOf(" ");
    return (sp > max * 0.55 ? cut.slice(0, sp) : cut).replace(/[\s,;:.]+$/, "") + "…";
  }

  function starsFor(rating) {
    var r = Number(rating) || 0;
    var full = Math.floor(r);
    return "★".repeat(full) + (r - full >= 0.5 ? "½" : "");
  }

  /* ---- state ----------------------------------------------------------- */

  var state = { side: "A", open: null };

  /* live data, seeded with the design placeholders until the JSON loads */
  var live = {
    spotify: { tracks: S.fallback.spotify, note: "refreshes monthly · spotify web api hook goes here" },
    books: { books: S.fallback.books, note: null },
    films: { films: S.fallback.films, note: "ticket stubs from the last month · api hook later" }
  };

  var el = {
    sideTitle: document.querySelector("[data-side-title]"),
    cassetteSide: document.querySelector("[data-cassette-side]"),
    cassetteTitle: document.querySelector("[data-cassette-title]"),
    flipBtn: document.querySelector("[data-flip]"),
    flipOther: document.querySelector("[data-flip-other]"),
    listTitle: document.querySelector("[data-list-title]"),
    rows: document.querySelector("[data-tracks]")
  };

  /* ==========================================================================
     panels
     ========================================================================== */

  function panelAbout(t) {
    var stats = (t.stats || []).map(function (s) {
      return '<div class="stat">' +
        '<span class="stat__k">' + esc(s.k) + "</span>" +
        '<span class="stat__leader"></span>' +
        '<span class="stat__v">' + esc(s.v) + "</span>" +
        "</div>";
    }).join("");

    return '<div class="about">' +
        '<figure class="photo-card">' +
          '<div class="photo-card__img"><img src="' + ROOT + 'assets/headshot-pixel.png" alt="Haley Hernandez" loading="lazy"></div>' +
          '<figcaption class="photo-card__cap">hi, it\'s me ~</figcaption>' +
        "</figure>" +
        '<div class="stats">' + stats + "</div>" +
      "</div>";
  }

  function panelWork() {
    return '<div class="work-grid">' + S.workCards.map(function (w) {
      var href = safeUrl(resolve(w.url));
      // a card can link to a write-up here while previewing the real site
      var frameSrc = safeUrl(resolve(w.liveSrc || w.url));
      var inner =
        '<div class="preview">' +
          (w.live
            ? '<iframe src="' + esc(frameSrc) + '" title="' + esc(w.t) + '" tabindex="-1" scrolling="no" loading="lazy" aria-hidden="true"></iframe>' +
              '<span class="preview__live">● live</span>'
            : w.thumb
              ? '<img class="preview__img" src="' + ROOT + esc(w.thumb) + '"'
          + (w.thumbPos ? ' style="object-position:' + esc(w.thumbPos) + '"' : '')
          + ' alt="" loading="lazy">'
              : '<span class="preview__tag">project shot</span>') +
        "</div>" +
        '<div class="work-tile__title">' + esc(w.t) + "</div>" +
        '<div class="work-tile__tag">' + esc(w.tag) + "</div>";

      // pages on this site open in the same tab; other people's sites get a new one
      var ext = href.indexOf(ROOT) === 0 ? "" : ' target="_blank" rel="noopener"';

      return href
        ? '<a class="work-tile" href="' + esc(href) + '"' + ext + tiltAttr(w.tilt) + ">" + inner + "</a>"
        : '<div class="work-tile"' + tiltAttr(w.tilt) + ">" + inner + "</div>";
    }).join("") + "</div>";
  }

  function chipRow(items, variant) {
    return '<div class="chip-row">' + items.map(function (c, i) {
      var dir = variant === "filled" ? (i % 2 ? -1 : 1) : (i % 2 ? 1 : -1);
      var tilt = (dir * (0.4 + (i % 3) * 0.45)).toFixed(2) + "deg";
      return '<span class="chip chip--' + variant + '" style="--tilt:' + tilt + '">' + esc(c.trim()) + "</span>";
    }).join("") + "</div>";
  }

  function webringRow() {
    var r = S.webring;
    if (!r) return "";
    var nav = function (dir) {
      return r.hub + "?nav=" + dir + "&from=" + encodeURIComponent(r.from);
    };
    return '<div class="chip-label">webring</div>' +
      '<div class="webring">' +
        '<a class="webring__arrow" href="' + esc(nav("prev")) + '" title="previous site" rel="noopener">←</a>' +
        '<a class="webring__name" href="' + esc(r.hub) + '" rel="noopener">' + esc(r.name) + "</a>" +
        '<a class="webring__arrow" href="' + esc(nav("next")) + '" title="next site" rel="noopener">→</a>' +
      "</div>";
  }

  function panelToolkit() {
    return "<div>" +
      '<div class="chip-label">languages</div>' + chipRow(S.chips.languages, "outline") +
      '<div class="chip-label">software &amp; tools</div>' + chipRow(S.chips.software, "filled") +
      '<div class="chip-label">affiliations</div>' + chipRow(S.chips.affiliations, "outline") +
      '<div class="chip-label">programs</div>' + chipRow(S.chips.programs, "filled") +
      webringRow() +
      "</div>";
  }

  function panelSpotify() {
    var rows = live.spotify.tracks.slice(0, 5).map(function (s, i) {
      var rank = s.rank || i + 1;
      var art = s.art
        ? '<img src="' + esc(s.art) + '" alt="" loading="lazy">'
        : "art";
      var right = i === 0
        ? '<span class="eq" aria-hidden="true"><span></span><span></span><span></span></span>'
        : '<span class="song__len">' + esc(s.duration || "") + "</span>";

      var inner =
        '<span class="song__rank">' + esc(rank) + "</span>" +
        '<span class="song__art">' + art + "</span>" +
        '<span class="song__meta">' +
          '<span class="song__title">' + esc(s.title) + "</span>" +
          '<span class="song__artist">' + esc(s.artist) + "</span>" +
        "</span>" + right;

      var href = safeUrl(s.url);
      return href
        ? '<a class="song" href="' + esc(href) + '" target="_blank" rel="noopener">' + inner + "</a>"
        : '<div class="song">' + inner + "</div>";
    }).join("");

    return '<div class="repeat">' +
        '<div class="repeat__head">' +
          '<span class="repeat__title">top 5 · last 4 weeks</span>' +
          '<span class="repeat__src">synced from spotify</span>' +
        "</div>" + rows +
        '<div class="repeat__foot">' + esc(live.spotify.note) + "</div>" +
      "</div>";
  }

  function panelFilm() {
    var frames = S.roll.concat(S.roll, S.roll).map(function (f, i) {
      return '<div class="frame">' +
          '<div class="frame__img"><img src="' + ROOT + esc(f.src) + '" alt="' + esc(f.cap) + '" loading="lazy"></div>' +
          '<div class="frame__cap">' + esc(f.cap) + "</div>" +
        "</div>";
    }).join("");

    return '<div class="roll" data-roll tabindex="0" aria-label="film roll, scroll sideways">' +
        '<div class="roll__inner">' +
          '<div class="roll__sprockets roll__sprockets--top"></div>' +
          '<div class="roll__frames">' + frames + "</div>" +
          '<div class="roll__sprockets roll__sprockets--bottom"></div>' +
        "</div>" +
      "</div>" +
      '<div class="roll__hint">⟵ scroll the roll — it never ends, just like the photo dump</div>';
  }

  function panelShelf() {
    var books = live.books.books.slice(0, 9);
    var spines = books.map(function (b, i) {
      var st = S.spineStyles[i % S.spineStyles.length];

      // Spines are 30px wide, so the title runs vertically and only as much of
      // it fits as the spine is tall. Trim to that instead of letting the
      // overflow chop a word in half.
      var perChar = 5.44; // 8px Courier Prime + .08em tracking
      var room = Math.floor((st.h - 10) / perChar);
      var reading = b.reading && !/^\[/.test(b.title || "");
      var suffix = reading ? " · reading" : "";
      var label = trim(b.title || "", room - suffix.length) + suffix;
      // +2 for the 1px border: the design sized spines with content-box
      var style = 'style="height:' + (st.h + 2) + "px;background:" + st.bg + '"';
      var inner = '<span style="color:' + st.fg + '">' + esc(label) + "</span>";
      var href = safeUrl(b.url);
      var titleAttr = b.author ? ' title="' + esc(b.title + " — " + b.author) + '"' : ' title="' + esc(b.title) + '"';
      return href
        ? '<a class="spine" ' + style + titleAttr + ' href="' + esc(href) + '" target="_blank" rel="noopener">' + inner + "</a>"
        : '<span class="spine" ' + style + titleAttr + ">" + inner + "</span>";
    }).join("");

    var stubs = live.films.films.slice(0, 3).map(function (f, i) {
      var stars = f.stars || starsFor(f.rating);
      var inner =
        '<span class="stub__title">' + esc(f.title) + "</span>" +
        '<span class="stub__stars">' + esc(stars) + "</span>" +
        '<span class="stub__note">' + esc(f.note || "") + "</span>";
      var href = safeUrl(f.url);
      var tilt = ' style="--tilt:' + S.stubTilts[i % S.stubTilts.length] + '"';
      return href
        ? '<a class="stub"' + tilt + ' href="' + esc(href) + '" target="_blank" rel="noopener">' + inner + "</a>"
        : '<div class="stub"' + tilt + ">" + inner + "</div>";
    }).join("");

    return '<div class="shelf-panel">' +
        '<div class="shelf-col shelf-col--books">' +
          '<div class="shelf-col__head">' +
            '<span class="shelf-col__title">the bookshelf</span>' +
            '<a class="shelf-col__src" href="' + esc(S.profiles.goodreads) + '" target="_blank" rel="noopener">via goodreads ↗</a>' +
          "</div>" +
          '<div class="shelf">' + spines + "</div>" +
          '<div class="shelf__note">pull one off the shelf ~</div>' +
        "</div>" +
        '<div class="shelf-col shelf-col--films">' +
          '<div class="shelf-col__head">' +
            '<span class="shelf-col__title">the film log</span>' +
            '<a class="shelf-col__src" href="' + esc(S.profiles.letterboxd) + '" target="_blank" rel="noopener">via letterboxd ↗</a>' +
          "</div>" +
          '<div class="stubs">' + stubs + "</div>" +
          '<div class="shelf-col__foot">' + esc(live.films.note) + "</div>" +
        "</div>" +
      "</div>";
  }

  function panelDrafts() {
    return '<div class="corkboard">' + S.drafts.map(function (d) {
        return '<div class="sticky" style="--bg:' + esc(d.bg) + ";--tilt:" + esc(d.tilt) + ";--pin:" + esc(d.pin) + '">' +
            '<span class="sticky__pin"></span>' +
            '<div class="sticky__txt">' + esc(d.txt) + "</div>" +
            '<div class="sticky__tag">' + esc(d.tag) + "</div>" +
          "</div>";
      }).join("") + "</div>" +
      '<div class="corkboard__cap">pinned to the corkboard until they\'re real. no promises.</div>';
  }

  /* default panel: dashed plum frame with prose, entries, and/or link rows */
  function panelDefault(t) {
    var body = t.more ? '<div class="paper-note__body">' + esc(t.more) + "</div>" : "";

    var items = (t.items || []).map(function (it) {
      var parts = String(it.h || "").split(/\s+—\s+/);
      return '<div class="entry">' +
          '<div class="entry__head">' +
            '<span class="entry__org">' + esc(parts[0] || "") + "</span>" +
            '<span class="entry__role">' + esc(parts.slice(1).join(" — ")) + "</span>" +
          "</div>" +
          '<div class="entry__detail">' + esc(it.b) + "</div>" +
        "</div>";
    }).join("");

    var links = (t.links || []).map(function (l) {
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

    var button = "";
    if (t.button && safeUrl(resolve(t.button.href))) {
      var bhref = resolve(t.button.href);
      var bext = /^https?:/i.test(bhref) ? "" : ' target="_blank" rel="noopener"';
      button = '<div class="panel-actions">' +
          '<a class="doc-btn doc-btn--ghost" href="' + esc(bhref) + '"' + bext + ">" +
            esc(t.button.label) +
          "</a>" +
        "</div>";
    }

    return '<div class="paper-note">' + body + items + links + button + "</div>";
  }

  var PANELS = {
    about: panelAbout,
    work: panelWork,
    toolkit: panelToolkit,
    spotify: panelSpotify,
    film: panelFilm,
    shelf: panelShelf,
    drafts: panelDrafts
  };

  function renderPanel(t) {
    var fn = PANELS[t.panel];
    return fn ? fn(t) : panelDefault(t);
  }

  /* ==========================================================================
     tracklist
     ========================================================================== */

  function render() {
    var data = state.side === "A" ? S.A : S.B;

    el.sideTitle.textContent = data.title;
    el.cassetteTitle.textContent = data.title;
    el.cassetteSide.textContent = state.side;
    el.flipOther.textContent = state.side === "A" ? "B" : "A";
    el.listTitle.textContent = "tracklist — side " + state.side;

    el.rows.innerHTML = data.tracks.map(function (t, i) {
      var open = state.open === i;
      var id = slug(t.name);
      return '<div class="track' + (t.fav ? " track--fav" : "") + '" id="track-' + esc(id) + '">' +
          '<button class="track__row" type="button" data-i="' + i + '"' +
            ' style="--tilt:' + TILTS[i % TILTS.length] + '"' +
            ' aria-expanded="' + open + '" aria-controls="panel-' + esc(id) + '">' +
            '<span class="track__n">' + esc(String(Number(t.n))) + "</span>" +
            '<span class="track__mid">' +
              '<span class="track__name">' + esc(t.name) + "</span>" +
              (t.fav ? '<span class="track__fav">← my fav</span>' : "") +
              '<span class="track__desc">' + esc(t.desc) + "</span>" +
            "</span>" +
            '<span class="track__len">' + esc(t.len) + "</span>" +
            '<span class="track__caret" aria-hidden="true">' + (open ? "▴" : "▾") + "</span>" +
          "</button>" +
          '<div class="track__panel" id="panel-' + esc(id) + '"' + (open ? "" : " hidden") + ">" +
            (open ? renderPanel(t) : "") +
          "</div>" +
        "</div>";
    }).join("");

    if (state.open != null && data.tracks[state.open].panel === "film") initRoll();
  }

  function toggle(i) {
    state.open = state.open === i ? null : i;
    render();
    if (state.open === i) {
      var row = el.rows.querySelectorAll(".track__row")[i];
      if (row) row.focus({ preventScroll: true });
    }
  }

  function flip() {
    state.side = state.side === "A" ? "B" : "A";
    state.open = null;
    render();
  }

  /* ==========================================================================
     film roll — three copies, wrap the scroll so it never ends
     ========================================================================== */

  function initRoll() {
    var roll = el.rows.querySelector("[data-roll]");
    if (!roll) return;

    var jump = function () {
      var one = roll.scrollWidth / 3;
      if (!one) return;
      if (roll.scrollLeft <= one * 0.5) roll.scrollLeft += one;
      else if (roll.scrollLeft >= one * 2) roll.scrollLeft -= one;
    };

    var start = function () { roll.scrollLeft = roll.scrollWidth / 3; };
    start();
    // images load after first paint and change scrollWidth — re-centre once done
    var imgs = roll.querySelectorAll("img");
    var left = imgs.length;
    Array.prototype.forEach.call(imgs, function (img) {
      if (img.complete) { if (--left === 0) start(); return; }
      img.addEventListener("load", function () { if (--left === 0) start(); }, { once: true });
      img.addEventListener("error", function () { if (--left === 0) start(); }, { once: true });
    });

    roll.addEventListener("scroll", jump, { passive: true });
  }

  /* ==========================================================================
     live data
     ========================================================================== */

  function loadJSON(name) {
    return fetch(ROOT + "data/" + name + ".json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function stamp(prefix, iso, fallbackNote) {
    if (!iso) return fallbackNote;
    var d = new Date(iso);
    if (isNaN(d)) return fallbackNote;
    return prefix + d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toLowerCase();
  }

  function hydrate() {
    var openPanel = function (kind) {
      var data = state.side === "A" ? S.A : S.B;
      if (state.open != null && data.tracks[state.open].panel === kind) render();
    };

    loadJSON("spotify").then(function (d) {
      if (!d || !d.tracks || !d.tracks.length) return;
      live.spotify = { tracks: d.tracks, note: stamp("synced ", d.updated, live.spotify.note) };
      openPanel("spotify");
    });

    Promise.all([loadJSON("books"), loadJSON("films")]).then(function (r) {
      var b = r[0], f = r[1], changed = false;
      if (b && b.books && b.books.length) { live.books = { books: b.books }; changed = true; }
      if (f && f.films && f.films.length) {
        live.films = { films: f.films, note: stamp("last watched · ", f.updated, live.films.note) };
        changed = true;
      }
      if (changed) openPanel("shelf");
    });
  }

  /* ==========================================================================
     deep links — /tape/#about-me, #media-i-consume, … open that track directly
     ========================================================================== */

  function applyHash() {
    var want = (location.hash || "").replace(/^#/, "").replace(/^track-/, "");
    if (!want) return false;
    var sides = [["A", S.A], ["B", S.B]];
    for (var i = 0; i < sides.length; i++) {
      var tracks = sides[i][1].tracks;
      for (var j = 0; j < tracks.length; j++) {
        if (slug(tracks[j].name) === want) {
          state.side = sides[i][0];
          state.open = j;
          return true;
        }
      }
    }
    if (want === "side-b") { state.side = "B"; return true; }
    return false;
  }

  /* ---- boot ------------------------------------------------------------ */

  el.rows.addEventListener("click", function (e) {
    var btn = e.target.closest(".track__row");
    if (btn) toggle(Number(btn.dataset.i));
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-flip]"), function (b) {
    b.addEventListener("click", flip);
  });

  var jumped = applyHash();
  render();
  hydrate();

  if (jumped) {
    var target = document.getElementById("track-" + slug((state.side === "A" ? S.A : S.B).tracks[state.open || 0].name));
    if (target) target.scrollIntoView({ block: "center" });
  }

  window.addEventListener("hashchange", function () {
    if (applyHash()) render();
  });
})();
