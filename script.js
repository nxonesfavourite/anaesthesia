/* =========================================================
   ANSTH Music — CONTENT
   Edit everything below to fill the site with real data.
   ========================================================= */
const SITE = {
  email: "contact@ansthmusic.com",            // <- your contact e-mail

  // Label playlists. cover: path to an image; leave empty for a generative smoke cover.
  playlists: [
    { title: "Nightdrive",                  mood: "Late-night drive",  url: "https://www.submithub.com/link/ansth-nightdrive",           cover: "assets/playlists/nightdrive.jpg" },
    { title: "Breakcore Mix to Dissociate", mood: "Breakcore",         url: "https://www.submithub.com/link/breakcore-mix-to-dissociate", cover: "assets/playlists/breakcore.jpg" },
    { title: "Angelcore",                   mood: "Ethereal, hazy",    url: "https://www.submithub.com/link/ansth-angelcore",            cover: "assets/playlists/angelcore.jpg" },
    { title: "Outsider House",              mood: "Lo-fi house",       url: "https://www.submithub.com/link/ansth-outsider-house",       cover: "assets/playlists/outsider-house.jpg" },
  ],

  socials: [
    { name: "YouTube",    url: "https://www.youtube.com/@anaesthesia700" },
    { name: "Instagram",  url: "https://www.instagram.com/ansth.music/" },
  ],

  // ARTISTS: one entry per artist. Used by the Artists list, the artist page
  // (artist.html?a=<slug>) and the Releases carousel.
  //   slug:      the artist page address, e.g. artist.html?a=vnxious
  //   bio:       short description on the artist page
  //   photo:     local copy of the profile photo (refreshed from Spotify automatically)
  //   spotify:   Spotify profile link
  //   apple:     Apple Music artist ID (number at the end of their music.apple.com/.../artist/... link);
  //              the Releases carousel shows the newest releases of every artist that has one
  //   socials:   links shown as buttons on the artist page; leave "" to hide a button
  //   topTracks: Spotify track IDs (from the track's share link) in order; title + cover load from Spotify
  artists: [
    {
      slug: "nakedleisure",
      name: "Nakedleisure",
      bio: "Short bio goes here. Edit it in script.js (SITE.artists).",
      photo: "assets/artists/nakedleisure.jpg",
      spotify: "https://open.spotify.com/artist/5OLmsQfU0LeTBlOv5IhDRi",
      apple: "1589307876",
      socials: { instagram: "https://www.instagram.com/nakedleisure/", tiktok: "https://www.tiktok.com/@nakedleisure",
                 soundcloud: "https://soundcloud.com/nakedleisure",
                 bandcamp: "https://nakedleisure.bandcamp.com",
                 youtube: "https://www.youtube.com/channel/UChdsQjbq6SXK7xgT-rC-Vkg",
                 appleMusic: "https://music.apple.com/pl/artist/nakedleisure/1589307876" },
      topTracks: [
        { id: "42GDki3EddPSkIZzuZrzSf", title: "losing touch", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "7Hxo29O74hy1baShCmS9Uj", title: "shattered love heart", artists: "witxoutessence, Nakedleisure" },
        { id: "4Cq1MwoRZZpsNJ8MlWNVCb", title: "ok, i can love u.", artists: "witxoutessence, Nakedleisure" },
        { id: "2hEJpPMPKP4kuWbyaMNRZt", title: "voiceless", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "3ZsrYtNJUX6pyIpg1q1Q2P", title: "ur last text.", artists: "witxoutessence, Nakedleisure" },
        { id: "1qx32ePvPkKthPQHHfR5Uu", title: "e t e r n i t y 永遠に", artists: "Nakedleisure" },
        { id: "1ixFm9c1ql0fkZeWJM9X0u", title: "I Hate Myself", artists: "Nakedleisure" },
        { id: "4KY4gTDl4sdBkcIyNNw3r0", title: "Midnight in Prague", artists: "Nakedleisure, witxoutessence" },
        { id: "3U8DCexwPrv5XWylKsQXjT", title: "Lost Soul", artists: "witxoutessence, Nakedleisure" },
        { id: "7qMLsPBNxzom39EFk8nyX1", title: "Beautiful Life", artists: "Nakedleisure, VNXIOUS" },
      ],
    },
    {
      slug: "nxones-favourite",
      name: "NXONE'S FAVOURITE",
      bio: "Short bio goes here. Edit it in script.js (SITE.artists).",
      photo: "assets/artists/nxones-favourite.jpg",
      spotify: "https://open.spotify.com/artist/00CVsjk9A8SUdeQVsPaPPD",
      apple: "1713642920",
      socials: { instagram: "https://www.instagram.com/nxonesfavourite", tiktok: "https://www.tiktok.com/@nxonesfavourite",
                 soundcloud: "https://soundcloud.com/nxonesfavourite",
                 bandcamp: "https://nxonesfavourite.bandcamp.com/",
                 youtube: "https://www.youtube.com/@NXONESFAVOURITE",
                 appleMusic: "https://music.apple.com/pl/artist/nxones-favourite/1713642920" },
      topTracks: [
        { id: "49iWi68WPEvKxB51zyRE5H", title: "IMPULSE", artists: "SILXNCE, NXONE'S FAVOURITE" },
        { id: "3DyJULrRfvCBmdBvRbHhGj", title: "VEILED", artists: "NXONE'S FAVOURITE" },
        { id: "0AxMnujzM3TdxksR98gHVw", title: "MATTER", artists: "NXONE'S FAVOURITE" },
        { id: "54ARyb1KDKN6yYlBZqdpEA", title: "At Night", artists: "NXONE'S FAVOURITE" },
        { id: "0KUdolyvJ3m4ATreXrm4fi", title: "GHOSTLANE", artists: "NXONE'S FAVOURITE" },
        { id: "0NCV4ot5uiUJsJNWvR2OTz", title: "ON THE HUNT", artists: "NXONE'S FAVOURITE" },
        { id: "2WK8WVRD14FOggaRU2IogY", title: "LIKE WE'VE NEVER MET", artists: "NXONE'S FAVOURITE" },
        { id: "1F6GetbAeEeyKzusS0HBS5", title: "AIN'T NO KILLA", artists: "NXONE'S FAVOURITE" },
        { id: "4BZPJ5bpPAkx24YQXD3enJ", title: "REALIZE", artists: "NXONE'S FAVOURITE" },
        { id: "3vSQGGM1eHoHKHz0Jseamh", title: "BACK OF MY MIND", artists: "NXONE'S FAVOURITE" },
      ],
    },
    {
      slug: "vnxious",
      name: "VNXIOUS",
      bio: "Short bio goes here. Edit it in script.js (SITE.artists).",
      photo: "assets/artists/vnxious.jpg",
      spotify: "https://open.spotify.com/artist/6SmNrya3nBDrvGCIe0ODyD",
      apple: "1616379993",
      socials: { instagram: "https://www.instagram.com/prodvnxious/", tiktok: "https://www.tiktok.com/@prod.vnxious",
                 soundcloud: "https://soundcloud.com/prodvnxious",
                 bandcamp: "https://vnxious.bandcamp.com",
                 youtube: "https://www.youtube.com/@vnxious_music",
                 appleMusic: "https://music.apple.com/pl/artist/vnxious/1616379993" },
      topTracks: [
        { id: "42GDki3EddPSkIZzuZrzSf", title: "losing touch", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "5pRyl6HX02tf1oNpofolfu", title: "coldwave", artists: "VNXIOUS" },
        { id: "2hEJpPMPKP4kuWbyaMNRZt", title: "voiceless", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "0kRy25ifKIs1s0vMNseCqn", title: "serotonin", artists: "VNXIOUS" },
        { id: "400ZTZsmSyXW2RKaxawb4T", title: "feel alive - slowed", artists: "VNXIOUS" },
        { id: "08BSEDU3ivwXJGuOituVpm", title: "stardust", artists: "VNXIOUS, vitruxs" },
        { id: "1S0QVRIyNUOJoIFo4uYu18", title: "lonely heart", artists: "VNXIOUS" },
        { id: "3fdD1oLTHQxPaRvj6kSaPy", title: "Gwynevere", artists: "VNXIOUS" },
        { id: "5aaBGFUD0EfYVKxYovVL8W", title: "Promise", artists: "VNXIOUS" },
        { id: "5tqJcn5tvdUclQJfNkJuOu", title: "feel alive", artists: "VNXIOUS" },
      ],
    },
    {
      slug: "angeltears",
      name: "angeltears",
      bio: "Short bio goes here. Edit it in script.js (SITE.artists).",
      photo: "assets/artists/angeltears.jpg",
      spotify: "https://open.spotify.com/artist/17wXQXPwHz03fWikzxKrGM",
      apple: "1754028880",
      socials: { instagram: "https://www.instagram.com/angeltears.xd/", tiktok: "https://www.tiktok.com/@witxoutessence",
                 soundcloud: "https://soundcloud.com/angeltearss",
                 bandcamp: "",
                 youtube: "https://www.youtube.com/@internet.shelter",
                 appleMusic: "https://music.apple.com/pl/artist/angeltears/1754028880" },
      topTracks: [
        { id: "42GDki3EddPSkIZzuZrzSf", title: "losing touch", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "2hEJpPMPKP4kuWbyaMNRZt", title: "voiceless", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "0pZdDs20Gaz6lRqMVEQwRs", title: "Laura Moser", artists: "VNXIOUS, angeltears" },
        { id: "1XflqyLCvNH4mlqlYAblC1", title: "FACECARD", artists: "VNXIOUS, angeltears" },
        { id: "4M5X309QtyAqtyExSreGoE", title: "losing touch - slowed", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "6dtnzYAyWxMPnAhbAjp308", title: "still see you", artists: "angeltears, VNXIOUS" },
        { id: "09AWI0tElDpBU3jj0MI96e", title: "voiceless - slowed", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "6HMdpvNONe42RCwUVhVTR5", title: "nobody else", artists: "angeltears" },
        { id: "0ouPJA1Dxz9eowvxwARu81", title: "Nightfall", artists: "VNXIOUS, angeltears, Nakedleisure" },
        { id: "7kmHazAa9YvK0IRuAJgq6d", title: "strangers - slowed", artists: "VNXIOUS, angeltears" },
      ],
    },
  ],

  // RELEASES ARE AUTOMATIC: on every visit the site asks Apple Music (iTunes API, free, no key)
  // for the newest releases of the artists above and shows them in the carousel, linked to Spotify.
  releaseCount: 16,        // how many newest releases the carousel shows
  hideVersions: true,      // skip slowed / sped up / reverb / nightcore versions
  releaseCountry: "PL",    // store the data is read from

  // Optional: exact Spotify links for single releases. Without one, the card opens Spotify
  // search for "artist title". Key = release title exactly as shown on the card.
  //   "Overload": "https://open.spotify.com/album/...",
  spotifyLinks: {
  },

  // FALLBACK only: shown if Apple Music can't be reached on someone's very first visit.
  // Newest first. cover: path to an image (e.g. "assets/covers/release1.jpg");
  // leave empty and a generative smoke cover is drawn automatically.
  // cat: catalogue number; leave it out and ANSTH001… is numbered from the oldest release.
  releases: [
    { title: "Release Title 01", artist: "Artist Name", year: 2025, type: "Single", url: "#", cover: "" },
    { title: "Release Title 02", artist: "Artist Name", year: 2025, type: "EP",     url: "#", cover: "" },
    { title: "Release Title 03", artist: "Artist Name", year: 2024, type: "Single", url: "#", cover: "" },
    { title: "Release Title 04", artist: "Artist Name", year: 2024, type: "Album",  url: "#", cover: "" },
    { title: "Release Title 05", artist: "Artist Name", year: 2023, type: "Single", url: "#", cover: "" },
    { title: "Release Title 06", artist: "Artist Name", year: 2023, type: "Single", url: "#", cover: "" },
    { title: "Release Title 07", artist: "Artist Name", year: 2022, type: "EP",     url: "#", cover: "" },
    { title: "Release Title 08", artist: "Artist Name", year: 2022, type: "Single", url: "#", cover: "" },
  ],
};
const releaseArtists = () => SITE.artists.filter((a) => a.apple);

/* =========================================================
   RENDERING
   ========================================================= */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ext = (url) => (url && url !== "#" ? ' target="_blank" rel="noopener"' : "");

const IS_HOME = !!$("#playlistGrid");
const IS_ARTIST = !!$("#artistPage");
$("#year").textContent = new Date().getFullYear();

// contact + socials
if (IS_HOME) {
$("#contactEmail").textContent = SITE.email;
$("#contactEmail").href = "mailto:" + SITE.email;
$("#socials").innerHTML = SITE.socials
  .map((s) => `<li><a href="${esc(s.url)}"${ext(s.url)}>${esc(s.name)}</a></li>`)
  .join("");

// playlists (same card layout as releases)
$("#playlistGrid").innerHTML = SITE.playlists
  .map(
    (p, i) => `<a class="release" href="${esc(p.url)}"${ext(p.url)}>
      <div class="cover">
        ${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" />` : `<canvas data-seed="${101 + i}" width="600" height="600" aria-hidden="true"></canvas>`}
      </div>
      <div class="release-meta">
        <span class="cat">PLAYLIST ${pad(i + 1)}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.mood)}</p>
      </div>
    </a>`
  )
  .join("");
}

// releases: live Apple Music data with SITE.releases as fallback
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const fmtDate = (d) => {
  const [y, m, day] = String(d).split("-");
  if (!m) return y;
  return (day ? +day + " " : "") + MONTHS[+m - 1] + " " + y;
};
function releaseCards(list) {
  const total = list.length;
  return list
    .map((r, i) => {
      const cat = r.cat || (r.date ? fmtDate(r.date) : "ANSTH" + String(total - i).padStart(3, "0"));
      const meta = r.date ? `${r.artist}, ${r.type}` : `${r.artist}, ${r.type}, ${r.year}`;
      return `<a class="release" href="${esc(r.url)}"${ext(r.url)} draggable="false">
      <div class="cover">
        ${r.cover ? `<img src="${esc(r.cover)}" alt="" loading="lazy" draggable="false" />` : `<canvas data-seed="${total - i}" width="600" height="600" aria-hidden="true"></canvas>`}
      </div>
      <div class="release-meta">
        <span class="cat">${esc(cat)}</span>
        <h3>${esc(r.title)}</h3>
        <p>${esc(meta)}</p>
      </div>
    </a>`;
    })
    .join("");
}
// live releases from the iTunes / Apple Music API, cached per visitor for a few hours
const RELEASE_CACHE = "ansth-releases-v2";
const VERSION_RE = /\b(slowed|sped[\s-]*up|speed[\s-]*up|reverb|nightcore)\b/i;
const CACHE_HOURS = 6;
const spotifySearch = (r) =>
  "https://open.spotify.com/search/" +
  encodeURIComponent(`${r.artist} ${r.title}`.replace(/[([](feat|with|ft)\.?[^)\]]*[)\]]/gi, " ").replace(/[\/&\\#?%,]/g, " ").replace(/\s+/g, " ").trim());

async function fetchAppleReleases() {
  const country = SITE.releaseCountry || "PL";
  const lookups = releaseArtists().map((a) =>
    fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(a.apple)}&entity=album&sort=recent&limit=15&country=${country}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  );
  const seen = new Set();
  const list = [];
  for (const res of await Promise.allSettled(lookups)) {
    if (res.status !== "fulfilled") continue;
    for (const al of res.value.results || []) {
      if (al.wrapperType !== "collection" || seen.has(al.collectionId)) continue;
      seen.add(al.collectionId);
      const raw = al.collectionName || "";
      const type = / - Single$/.test(raw) ? "Single" : / - EP$/.test(raw) ? "EP" : al.trackCount <= 3 ? "Single" : "Album";
      const title = raw.replace(/ - (Single|EP)$/, "");
      if (SITE.hideVersions && VERSION_RE.test(title)) continue;
      const date = String(al.releaseDate || "").slice(0, 10);
      const r = { title, artist: al.artistName, date, year: +date.slice(0, 4), type,
        cover: (al.artworkUrl100 || "").replace("100x100bb", "600x600bb") };
      r.url = SITE.spotifyLinks[title] || spotifySearch(r);
      list.push(r);
    }
  }
  return list.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, SITE.releaseCount || 16);
}

async function loadReleases() {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(RELEASE_CACHE)); } catch (e) {}
  const key = JSON.stringify([releaseArtists().map((a) => a.apple), SITE.releaseCount, SITE.spotifyLinks, SITE.hideVersions]);
  if (cached && cached.key === key && Date.now() - cached.t < CACHE_HOURS * 3600e3) return cached.list;
  try {
    const list = await fetchAppleReleases();
    if (list.length) {
      try { localStorage.setItem(RELEASE_CACHE, JSON.stringify({ t: Date.now(), key, list })); } catch (e) {}
      return list;
    }
  } catch (e) { /* offline or Apple down */ }
  if (cached && cached.list && cached.list.length) return cached.list;   // stale beats nothing
  return SITE.releases;
}

// artists list -> each opens its own page
if (IS_HOME) {
  $("#artistList").innerHTML = SITE.artists
    .map((a) => `<li><a class="artist" href="artist.html?a=${encodeURIComponent(a.slug)}">
      <span class="who">
        <span class="avatar">${a.photo ? `<img src="${esc(a.photo)}" alt="" loading="lazy" data-photo="${esc(a.slug)}" />` : ""}</span>
        <span class="name">${esc(a.name)}</span>
      </span>
      <span class="arrow" aria-hidden="true">&rarr;</span>
    </a></li>`)
    .join("");
}

/* ---------- Spotify oEmbed (public, no key): artist photos + track covers, cached ---------- */
const OEMBED_CACHE = "ansth-oembed-v1";
let oembedCache = {};
try { oembedCache = JSON.parse(localStorage.getItem(OEMBED_CACHE)) || {}; } catch (e) {}
const saveOembed = () => { try { localStorage.setItem(OEMBED_CACHE, JSON.stringify(oembedCache)); } catch (e) {} };
async function spotifyThumb(url, maxAgeHours) {
  const c = oembedCache[url];
  if (c && Date.now() - c.t < maxAgeHours * 3600e3) return c.src;
  try {
    const j = await (await fetch("https://open.spotify.com/oembed?url=" + encodeURIComponent(url))).json();
    if (j.thumbnail_url) { oembedCache[url] = { t: Date.now(), src: j.thumbnail_url }; saveOembed(); return j.thumbnail_url; }
  } catch (e) {}
  return c ? c.src : "";   // stale beats nothing
}
// swap an <img> to a new source only once it has loaded, never to a broken image
function swapImg(imgs, src) {
  if (!src) return;
  const probe = new Image();
  probe.onload = () => imgs.forEach((img) => { if (img.src !== src) img.src = src; });
  probe.src = src;
}
// oEmbed gives 300px images; Spotify serves the same picture at 640px under a sibling id
const hiRes = (src) => src.replace("ab67616100005174", "ab6761610000e5eb").replace("ab67616d00001e02", "ab67616d0000b273");
// artist profile photos stay in sync with Spotify (checked once a day)
async function syncPhoto(a) {
  const imgs = document.querySelectorAll(`img[data-photo="${a.slug}"]`);
  if (!imgs.length || !a.spotify) return;
  const src = await spotifyThumb(a.spotify.split("?")[0], 24);
  if (src) swapImg([...imgs], hiRes(src));
}
if (IS_HOME) SITE.artists.forEach(syncPhoto);

/* ---------- generative smoke covers ---------- */
function rng(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const paintCovers = (root) => root.querySelectorAll(".cover canvas").forEach(paintCover);
function paintCover(c) {
  const ctx = c.getContext("2d");
  const W = c.width, H = c.height;
  const r = rng(+c.dataset.seed * 7919);
  ctx.fillStyle = "#020202";
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  const strands = 3 + Math.floor(r() * 3);
  for (let s = 0; s < strands; s++) {
    let x0 = -50, y0 = r() * H;
    const amp = 80 + r() * 220, freq = 0.004 + r() * 0.008, ph = r() * 6.28, drift = (r() - 0.5) * 1.2;
    for (let k = 0; k < 140; k++) {
      ctx.beginPath();
      const off = (k - 70) * (0.6 + r() * 0.8);
      const alpha = 0.012 + 0.03 * Math.exp(-Math.pow((k - 70) / 30, 2));
      ctx.strokeStyle = `rgba(235,235,235,${alpha})`;
      ctx.lineWidth = 1;
      for (let x = x0; x <= W + 50; x += 6) {
        const y = y0 + drift * x + Math.sin(x * freq + ph + k * 0.015) * amp * (0.6 + 0.4 * Math.sin(x * 0.003 + s)) + off;
        x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  // dust
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(255,255,255,${r() * 0.08})`;
    ctx.fillRect(r() * W, r() * H, 1, 1);
  }
  ctx.globalCompositeOperation = "source-over";
  const g = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,.75)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
if (IS_HOME) paintCovers($("#playlistGrid"));

/* ---------- releases carousel: one row, endless loop, drag/swipe + auto-scroll ---------- */
function initCarousel(root) {
  const viewport = root.querySelector(".carousel-viewport");
  const track = root.querySelector(".carousel-track");
  const section = root.closest("section");
  const toggleBtn = section.querySelector("[data-toggle]");
  const originals = [...track.children];
  if (!originals.length) return;

  const SPEED = 32;                 // auto-scroll, px per second
  const RESUME_AFTER = 2500;        // ms of no interaction before auto-scroll resumes
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let x = 0, setW = 1, step = 1;
  let userPaused = reduced, hovering = false, focused = false, visible = true;
  let resumeAt = 0, inertia = 0, tween = null;
  let drag = null, suppressUntil = 0;

  // clones so the row never runs out; canvases are copied pixel-for-pixel
  function build() {
    track.querySelectorAll("[data-clone]").forEach((n) => n.remove());
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const first = originals[0].getBoundingClientRect().width;
    step = first + gap;
    setW = originals.length * step;
    const copies = Math.max(1, Math.ceil(viewport.clientWidth / setW) + 1);
    for (let k = 0; k < copies; k++) {
      originals.forEach((node) => {
        const cl = node.cloneNode(true);
        cl.dataset.clone = "";
        cl.setAttribute("aria-hidden", "true");
        cl.setAttribute("tabindex", "-1");   // clickable, but skipped by keyboard and screen readers
        const src = node.querySelectorAll("canvas"), dst = cl.querySelectorAll("canvas");
        dst.forEach((c, i) => c.getContext("2d").drawImage(src[i], 0, 0));
        track.appendChild(cl);
      });
    }
  }
  build();
  let rw = viewport.clientWidth;
  new ResizeObserver(() => { if (viewport.clientWidth !== rw) { rw = viewport.clientWidth; build(); } }).observe(viewport);

  const poke = () => { resumeAt = performance.now() + RESUME_AFTER; };
  const autoOn = () => !userPaused && !hovering && !focused && !drag && visible && !document.hidden && performance.now() > resumeAt;

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!drag) {
      if (tween) {
        const t = Math.min((now - tween.t0) / tween.dur, 1);
        const e = 1 - Math.pow(1 - t, 3);
        x = tween.from + (tween.to - tween.from) * e;
        if (t === 1) tween = null;
      } else if (Math.abs(inertia) > 4) {
        x += inertia * dt;
        inertia *= Math.exp(-dt * 4.5);
      } else {
        inertia = 0;
        if (autoOn()) x += SPEED * dt;
      }
    }
    const xm = ((x % setW) + setW) % setW;
    track.style.transform = `translate3d(${-xm}px,0,0)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // pointer drag (mouse + touch; vertical page scroll still works thanks to touch-action: pan-y)
  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    tween = null; inertia = 0;
    drag = { id: e.pointerId, sx: e.clientX, sxOff: x, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false };
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      viewport.setPointerCapture(e.pointerId);
      root.classList.add("is-dragging");
    }
    if (!drag.moved) return;
    x = drag.sxOff - dx;
    const dtm = e.timeStamp - drag.lt;
    if (dtm > 0) drag.v = 0.8 * ((drag.lx - e.clientX) / dtm) * 1000 + 0.2 * drag.v;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) {
      // swallow only the click that ends this drag (if the browser sends one at all)
      suppressUntil = performance.now() + 80;
      inertia = e.timeStamp - drag.lt < 80 ? Math.max(-4000, Math.min(4000, drag.v)) : 0;
      root.classList.remove("is-dragging");
    }
    drag = null;
    poke();
  };
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  viewport.addEventListener("lostpointercapture", endDrag);
  viewport.addEventListener("click", (e) => {
    if (performance.now() < suppressUntil) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  viewport.addEventListener("dragstart", (e) => e.preventDefault());

  // horizontal trackpad / shift+wheel
  viewport.addEventListener("wheel", (e) => {
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!dx) return;
    e.preventDefault();
    tween = null; inertia = 0;
    x += dx;
    poke();
  }, { passive: false });

  // arrows: glide one card, snapped to the grid
  section.querySelectorAll("[data-dir]").forEach((b) =>
    b.addEventListener("click", () => {
      const to = Math.round(x / step) * step + +b.dataset.dir * step;
      tween = { from: x, to, t0: performance.now(), dur: 650 };
      inertia = 0;
      poke();
    })
  );

  // pause / play
  const syncToggle = () => {
    toggleBtn.setAttribute("aria-pressed", String(userPaused));
    toggleBtn.setAttribute("aria-label", userPaused ? "Resume auto-scroll" : "Pause auto-scroll");
    toggleBtn.innerHTML = `<span class="${userPaused ? "ico-play" : "ico-pause"}" aria-hidden="true"></span>`;
  };
  toggleBtn.addEventListener("click", () => { userPaused = !userPaused; syncToggle(); });
  syncToggle();

  // hover / focus pause; keep a keyboard-focused card in view
  viewport.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
  viewport.addEventListener("pointerleave", () => { hovering = false; });
  root.addEventListener("focusin", (e) => {
    focused = true;
    viewport.scrollLeft = 0;     // undo the browser's own scroll-into-view
    const card = e.target.closest(".release");
    if (!card) return;
    const xm = ((x % setW) + setW) % setW;
    const left = card.offsetLeft - xm;
    const w = card.offsetWidth, vw = viewport.clientWidth;
    if (left < 0 || left + w > vw) {
      tween = { from: x, to: x + (left < 0 ? left : left + w - vw), t0: performance.now(), dur: 450 };
    }
  });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { focused = false; poke(); } });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(root);
}

if (IS_HOME) {
  loadReleases().then((list) => {
    const grid = $("#releaseGrid");
    grid.innerHTML = releaseCards(list);
    paintCovers(grid);
    initCarousel($("#releaseCarousel"));
  });
}

/* ---------- artist page: artist.html?a=<slug> ---------- */
// [key in socials, label (screen readers + tooltip), Simple Icons slug for the logo]
const SOCIAL_LABELS = [
  ["spotify", "Spotify", "spotify"], ["appleMusic", "Apple Music", "applemusic"],
  ["instagram", "Instagram", "instagram"], ["tiktok", "TikTok", "tiktok"],
  ["soundcloud", "SoundCloud", "soundcloud"], ["bandcamp", "Bandcamp", "bandcamp"],
  ["youtube", "YouTube", "youtube"],
];
const ICON_CDN = "https://cdn.jsdelivr.net/npm/simple-icons@13/icons/";
if (IS_ARTIST) {
  const slug = new URLSearchParams(location.search).get("a");
  const a = SITE.artists.find((x) => x.slug === slug);
  if (!a) {
    location.replace("index.html#artists");
  } else {
    document.title = `${a.name} — ANSTH Music`;
    const links = { spotify: a.spotify, ...(a.socials || {}) };
    const socials = SOCIAL_LABELS.filter(([k]) => links[k])
      .map(([k, label, icon]) => `<li><a class="btn btn-icon" href="${esc(links[k])}" target="_blank" rel="noopener" aria-label="${label}" title="${label}"><span class="social-ico" style="--ico:url('${ICON_CDN}${icon}.svg')" aria-hidden="true"></span></a></li>`)
      .join("");
    const tracks = (a.topTracks || []).filter((t) => !(SITE.hideVersions && VERSION_RE.test(t.title)));

    $("#artistPage").innerHTML = `
      <section class="artist-hero" aria-labelledby="artistName">
        <a class="back" href="index.html#artists">&larr; All artists</a>
        <div class="artist-hero-grid">
          <div class="artist-photo">${a.photo ? `<img src="${esc(a.photo)}" alt="${esc(a.name)}" data-photo="${esc(a.slug)}" />` : ""}</div>
          <div class="artist-intro">
            <p class="eyebrow-sm">ANSTH Music artist</p>
            <h1 id="artistName">${esc(a.name)}</h1>
            ${a.bio ? `<p class="artist-bio">${esc(a.bio)}</p>` : ""}
            ${socials ? `<ul class="artist-socials" aria-label="${esc(a.name)} links">${socials}</ul>` : ""}
          </div>
        </div>
      </section>
      ${tracks.length ? `
      <section class="section" id="top-tracks">
        <div class="section-head">
          <h2>Top tracks</h2>
          <div class="carousel-controls" aria-label="Carousel controls">
            <button type="button" class="carousel-btn" data-dir="-1" aria-label="Previous tracks">&larr;</button>
            <button type="button" class="carousel-btn" data-toggle aria-label="Pause auto-scroll" aria-pressed="false"><span class="ico-pause" aria-hidden="true"></span></button>
            <button type="button" class="carousel-btn" data-dir="1" aria-label="Next tracks">&rarr;</button>
          </div>
        </div>
        <div class="carousel" id="trackCarousel" role="region" aria-roledescription="carousel" aria-label="${esc(a.name)} top tracks">
          <div class="carousel-viewport">
            <div class="carousel-track">${tracks.map((t, i) => `
              <a class="release" href="https://open.spotify.com/track/${esc(t.id)}" target="_blank" rel="noopener" draggable="false">
                <div class="cover"><img alt="" draggable="false" data-track="${esc(t.id)}" /></div>
                <div class="release-meta">
                  <span class="cat">${pad(i + 1)}</span>
                  <h3>${esc(t.title)}</h3>
                  <p>${esc(t.artists || a.name)}</p>
                </div>
              </a>`).join("")}
            </div>
          </div>
        </div>
      </section>` : ""}`;

    if (tracks.length) {
      initCarousel($("#trackCarousel"));
      // covers come from Spotify; looked up once a week per track
      tracks.forEach(async (t) => {
        const src = await spotifyThumb("https://open.spotify.com/track/" + t.id, 24 * 7);
        if (src) swapImg([...document.querySelectorAll(`img[data-track="${t.id}"]`)], hiRes(src));
      });
    }
    syncPhoto(a);
  }
}

/* ---------- demo submission: submit.html ---------- */
// The site is static, so the form posts to FormSubmit (formsubmit.co), which e-mails
// every submission (with the cover attached) to SITE.email. The very first submission
// sends an activation e-mail to that address; click it once and the form is live.
const demoForm = $("#demoForm");
if (demoForm) {
  const TRACK_HOSTS = /(^|\.)(soundcloud\.com|on\.soundcloud\.com|youtube\.com|youtu\.be|wetransfer\.com|we\.tl|drive\.google\.com)$/i;
  const MAX_COVER = 5 * 1024 * 1024;
  const cover = $("#fCover"), drop = $("#coverDrop"), note = $("#coverLabelNote");
  const coverErr = drop.parentElement.querySelector(".field-error");
  const here = location.href.split(/[?#]/)[0];

  if (new URLSearchParams(location.search).get("sent")) {
    demoForm.hidden = true;
    $("#formDone").hidden = false;
  }
  demoForm.action = "https://formsubmit.co/" + SITE.email;
  demoForm.querySelector('input[name="cover"]:checked').closest(".choice").classList.add("is-on");
  $("#formNext").value = here + "?sent=1";

  const setErr = (input, msg) => {
    const box = input.closest(".field").querySelector(".field-error");
    box.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  };
  const labelMakesCover = () => demoForm.querySelector('input[name="cover"]:checked').dataset.cover === "label";

  // cover choice: own file vs. label makes it
  demoForm.querySelectorAll('input[name="cover"]').forEach((r) =>
    r.addEventListener("change", () => {
      const label = labelMakesCover();
      demoForm.querySelectorAll(".choice").forEach((c) => c.classList.toggle("is-on", c.querySelector("input").checked));
      drop.hidden = label;
      note.hidden = !label;
      cover.disabled = label; // disabled inputs are not sent
      coverErr.textContent = "";
    })
  );

  // preview chosen image
  cover.addEventListener("change", () => {
    const f = cover.files[0];
    const prev = $("#coverPreview");
    coverErr.textContent = "";
    if (!f) { $("#coverName").textContent = "Choose an image"; prev.style.backgroundImage = ""; drop.classList.remove("has-file"); return; }
    if (f.size > MAX_COVER) coverErr.textContent = "That image is over 5 MB, please pick a smaller one.";
    $("#coverName").textContent = f.name;
    prev.style.backgroundImage = `url("${URL.createObjectURL(f)}")`;
    drop.classList.add("has-file");
  });

  const checks = {
    fArtist: (v) => (v.trim() ? "" : "Tell us your artist name."),
    fEmail: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid e-mail so we can reply."),
    fTrack: (v) => {
      try {
        const u = new URL(v.trim());
        if (!/^https?:$/.test(u.protocol)) throw 0;
        return TRACK_HOSTS.test(u.hostname) ? "" : "Use a SoundCloud, YouTube, WeTransfer or Google Drive link.";
      } catch (e) { return "Paste the full link, starting with https://"; }
    },
  };
  Object.keys(checks).forEach((id) =>
    $("#" + id).addEventListener("blur", (e) => e.target.value && setErr(e.target, checks[id](e.target.value)))
  );

  demoForm.addEventListener("submit", (e) => {
    let ok = true, first = null;
    Object.keys(checks).forEach((id) => {
      const el = $("#" + id);
      if (!setErr(el, checks[id](el.value))) { ok = false; first = first || el; }
    });
    if (!labelMakesCover()) {
      const f = cover.files[0];
      const msg = !f ? "Attach your cover, or choose “Make one for me”." : f.size > MAX_COVER ? "That image is over 5 MB, please pick a smaller one." : "";
      coverErr.textContent = msg;
      if (msg) { ok = false; first = first || cover; }
    }
    if (!ok) { e.preventDefault(); first.focus(); return; }
    const btn = $("#formSubmit");
    btn.disabled = true;
    btn.textContent = "Sending…";
  });
}

/* ---------- header state + current section in nav ---------- */
const header = $(".site-header");
const navLinks = [...document.querySelectorAll(".main-nav a")].filter((a) => a.getAttribute("href").startsWith("#"));
const targets = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
const onScroll = () => {
  header.classList.toggle("scrolled", scrollY > 40);
  if (!navLinks.length) return;
  const line = header.offsetHeight + innerHeight * 0.3;
  let current = -1;
  targets.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) current = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = targets.length - 1;
  navLinks.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
};
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

