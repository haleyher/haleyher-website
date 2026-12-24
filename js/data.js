/* ==========================================================================
   Site content. This is the file to edit when you want to change words.
   Everything that is NOT pulled from an API lives here.
   (Spotify / Goodreads / Letterboxd come from data/*.json — see scripts/.)
   ========================================================================== */

window.SITE = (function () {
  /* ---- SIDE A: the working half ---------------------------------------- */

  const A = {
    title: "side a — the working half",
    tracks: [
      {
        n: "01", name: "about me", len: "3:14",
        desc: "learn who i am",
        panel: "about",
        // Carried over from the design file, where it likewise isn't displayed:
        // the about panel shows the photo + stat rows only.
        bio: "Hey! I’m Haley Hernandez, a junior at MIT studying AI & Decision-Making. I’m from New Bern, NC, and I’m Colombian-Puerto Rican. I love exploring AI and data, and finding ways to use technology to solve interesting problems.",
        stats: [
          { k: "education", v: "mit '28 · ai + decision-making" },
          { k: "hometown", v: "new bern, north carolina" },
          { k: "roots", v: "colombian–puerto rican" },
          { k: "interests", v: "data science, ai/ml, problems worth solving" }
        ]
      },
      {
        n: "02", name: "selected work", len: "4:02",
        desc: "projects i want you to see",
        panel: "work"
      },
      {
        n: "03", name: "work experiences", len: "2:38",
        desc: "education, jobs, the resume",
        button: { label: "SEE THE RESUME ↗", href: "assets/resume.pdf" },
        items: [
          { h: "liberty mutual insurance — data engineer intern", b: "jun 2026 – now · automated data-pipeline scheduling and rolling 17-quarter retention logic with snowflake, aws + sql for tech finance reporting." },
          { h: "mit senseable city lab — undergrad researcher", b: "sept 2025 – jan 2026 · built a tweet + llm detection system to find and map undocumented landslides in rio de janeiro." },
          { h: "euromonitor international — data science intern", b: "summer 2025 · tuned an image classifier for 7.2m products — 12% more accurate labels on industry-specific containers." },
          { h: "grinding stone collective — impact reporting intern", b: "jan 2025 · info" }
        ]
      },
      {
        n: "04", name: "leadership experiences", len: "3:51",
        desc: "clubs, teams, and the people i wrangle",
        items: [
          { h: "mit shpe — vice president, ex-social chair", b: "2025–now · society of hispanic professional engineers." },
          { h: "wmbr radio — publicity director", b: "walker memorial basement radio, mit’s student station." },
          { h: "mujeres latinas · interphase · latino cultural center · maes — member", b: "i just go to their meetings lol" }
        ]
      },
      {
        n: "05", name: "tools & affiliations", len: "1:47",
        desc: "the software and the people",
        panel: "toolkit"
      }
    ]
  };

  /* ---- contact: lives on the credits page now, not in the tracklist ------
     icon = filename in assets/icons/ (svg or png; used as a CSS mask, so only
     its alpha matters — every chip gets tinted plum).
     ---------------------------------------------------------------------- */

  const contact = [
    { icon: "maildotru.svg", label: "email", v: "haleyher@mit.edu", href: "mailto:haleyher@mit.edu" },
    { icon: "github.svg", label: "github", v: "@haleyher", href: "https://github.com/haleyher" },
    { icon: "linkedin.svg", label: "linkedin", v: "www.linkedin.com/in/haleyher", href: "https://www.linkedin.com/in/haleyher" },
    { icon: "instagram.svg", label: "insta", v: "@_haleyher", href: "https://instagram.com/_haleyher" },
    { icon: "x.svg", label: "twitter", v: "@honiluna", href: "https://twitter.com/honiluna" },
    { icon: "substack.svg", label: "substack", v: "@haleyher", href: "https://substack.com/@haleyher" },
    { icon: "roost.png", label: "roost (snail mail)", v: "@haleyher" }
  ];

  /* ---- SIDE B: the rest of me ------------------------------------------ */

  const B = {
    title: "side b — the rest of me",
    tracks: [
      { n: "01", name: "on repeat this month", len: "3:33", desc: "pulled from my spotify", panel: "spotify" },
      { n: "02", name: "film rolls, undeveloped", len: "4:11", desc: "photo dump, lightly curated", panel: "film" },
      { n: "03", name: "media i consume", len: "2:56", desc: "the bookshelf + my latest movie tickets", panel: "shelf", fav: true },
      { n: "04", name: "unfinished drafts", len: "3:02", desc: "ideas i haven't shipped", panel: "drafts" }
    ]
  };

  /* ---- selected work tiles --------------------------------------------- */

  const workCards = [
    { t: "satbot", tag: "robotics · a third less spill", url: "satbot/", tilt: ".6deg",
      thumb: "assets/satbot-thumb.jpg", thumbPos: "50% 45%" },
    { t: "disappearing third spaces", tag: "data essay · live site ↗", url: "https://haleyher.github.io/Disappearing-Third-Spaces/", tilt: "-1deg", live: true },
    { t: "architectural interpretability", tag: "resnet-50 vs vit · grad-cam", url: "architecture/", tilt: "-.5deg",
      thumb: "assets/architecture-thumb.jpg" },
    { t: "shpe mit website", tag: "react · points database ↗", url: "shpe/", tilt: "1.2deg",
      live: true, liveSrc: "https://shpe.mit.edu/",
      thumb: "assets/shpe-thumb.jpg", thumbPos: "50% 90%" },
    { t: "galaxy classification", tag: "ensemble mlps · 80% acc", url: "galaxies/", tilt: ".8deg",
      thumb: "assets/galaxy-thumb.jpg" }

  ];

  /* ---- toolkit chips ---------------------------------------------------- */

  const chips = {
    languages: ["python", "sql", "r", "java", "typescript", "javascript", "matlab", "julia"],
    software: ["pytorch", "tensorflow", "react", "aws", "gcp", "git", "pandas", "numpy"],
    affiliations: "colorstack · rewriting the code · management leadership for tomorrow · the greenwood project · mites · google code next · hispanic scholarship fund · girls who code · girl scouts of america".split(/\s*[·•]\s*/),
    programs: "goldman sachs possibilities summit · susquehanna discovery day · liberty mutual women in tech summit · d.e. shaw connect · bloomberg women in data forum · meet millennium · capital one analyst summit".split(/\s*[·•]\s*/)
  };

  /* ---- webring ----------------------------------------------------------
     `from` must match this site's canonical url in the ring's members.js —
     it normalises protocol / www / trailing slash, but not the path.
     ---------------------------------------------------------------------- */

  const webring = {
    name: "cybernetics webring",
    hub: "https://cyb3r17.github.io/Cybernetics-Webring/",
    from: "https://haleyher.github.io/haleyher-website"
  };

  /* ---- film roll: edit one line per photo -------------------------------- */

  const roll = [
    { src: "assets/film/06.png", cap: "mit ring delivery" },
    { src: "assets/film/01.png", cap: "klaipėda, lithuania" },
    { src: "assets/film/05.png", cap: "warsaw, poland + kc" },
    { src: "assets/film/02.png", cap: "new york city" },
    { src: "assets/film/04.png", cap: "san francisco" },
    { src: "assets/film/03.png", cap: "world cup boston" },
    { src: "assets/film/07.png", cap: "shpe on a ship + tristan" }
  ];

  /* ---- corkboard ------------------------------------------------------- */

  const drafts = [
    { txt: "24-Hour Clock of the Average person, using The American Time Survey", tag: "data article idea", bg: "#f9dce9", tilt: "-1.8deg", pin: "#e8479b" },
    { txt: "Car Risk Profile — using existing research data on car heights", tag: "data article idea", bg: "#f6f3ea", tilt: "1.2deg", pin: "#8f4a63" },
    { txt: "Interstellar black hole effect on images", tag: "touch designer idea", bg: "#e6e1d3", tilt: "-.5deg", pin: "#e8479b" },
    { txt: "learn to do cross-stitching (for real, not just in css)", tag: "craft idea", bg: "#f9dce9", tilt: "1.6deg", pin: "#8f4a63" },
    { txt: "[your next half-idea goes here]", tag: "???", bg: "#f6f3ea", tilt: "2deg", pin: "#8f4a63" }
  ];

  /* ---- liner notes clippings ------------------------------------------- */

  const posts = [
    {
      title: "disappearing third spaces",
      blurb: "where the hangout spots went — a data essay.",
      url: "https://haleyher.github.io/Disappearing-Third-Spaces/",
      domain: "haleyher.github.io/disappearing-third-spaces",
      tilt: "-.6deg", live: true
    },
    {
      title: "architectural classification & interpretability",
      blurb: "resnet-50 vs vision transformers — what the models actually look at.",
      // lives on this site: a page that embeds the paper
      url: "architecture/",
      domain: "the paper · 9pp pdf",
      tilt: ".8deg", img: "9-page paper · pdf", sameSite: true,
      thumb: "assets/architecture-thumb.jpg"
    },
    {
      title: "galaxy classification with ensemble mlps",
      blurb: "dual-mlp ensemble, 80% test accuracy on elliptical galaxies.",
      // lives on this site: report + julia notebook
      url: "galaxies/",
      domain: "the report · 2pp pdf",
      tilt: "-1.2deg", img: "report + notebook · pdf", sameSite: true,
      thumb: "assets/galaxy-thumb.jpg"
    },
    {
      title: "quantum computing & banking security",
      blurb: "science writing — what quantum does to the encryption behind your bank.",
      // lives on this site
      url: "quantum-banking/",
      domain: "science writing · 4pp pdf",
      tilt: ".4deg", img: "4-page piece · pdf", sameSite: true,
      thumb: "assets/quantum-thumb.jpg"
    }
  ];

  /* ---- profiles the API scripts read ----------------------------------- */

  const profiles = {
    goodreads: "https://www.goodreads.com/profile/haleyher",
    letterboxd: "https://letterboxd.com/haleyher/"
  };

  /* ---- fallbacks --------------------------------------------------------
     Shown when data/*.json hasn't been generated yet (or a fetch fails), so
     the page never renders empty. These match the design placeholders.
     ---------------------------------------------------------------------- */

  const fallback = {
    spotify: [
      { rank: 1, title: "[song title]", artist: "[artist]", duration: "" },
      { rank: 2, title: "[song title]", artist: "[artist]", duration: "3:41" },
      { rank: 3, title: "[song title]", artist: "[artist]", duration: "2:58" },
      { rank: 4, title: "[song title]", artist: "[artist]", duration: "4:07" },
      { rank: 5, title: "[song title]", artist: "[artist]", duration: "3:15" }
    ],
    books: [
      { title: "[book title]" }, { title: "[book title]" },
      { title: "[currently reading]", reading: true },
      { title: "[book title]" }, { title: "[book title]" }, { title: "[book title]" },
      { title: "[book title]" }, { title: "[book title]" }, { title: "[book title]" }
    ],
    films: [
      { title: "[film title]", stars: "★★★★½", note: "[one-line review]" },
      { title: "[film title]", stars: "★★★", note: "[one-line review]" },
      { title: "[film title]", stars: "★★★★★", note: "rewatch no. 4" }
    ]
  };

  /* Spine styling cycles, straight from the design. */
  const spineStyles = [
    { bg: "#8f4a63", fg: "#f2efe6", h: 118 },
    { bg: "#cf7f9d", fg: "#23201d", h: 96 },
    { bg: "#e8479b", fg: "#ffffff", h: 126 },
    { bg: "#23201d", fg: "#efebe0", h: 104 },
    { bg: "#e6e1d3", fg: "#23201d", h: 112 },
    { bg: "#cf7f9d", fg: "#23201d", h: 122 },
    { bg: "#8f4a63", fg: "#f2efe6", h: 92 },
    { bg: "#23201d", fg: "#efebe0", h: 116 },
    { bg: "#e8479b", fg: "#ffffff", h: 100 }
  ];

  const stubTilts = ["-1.4deg", ".9deg", "-.5deg"];

  return { A, B, contact, workCards, chips, roll, drafts, posts, profiles, fallback, spineStyles, stubTilts, webring };
})();
