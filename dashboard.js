/* =========================================================
   ANSTH Music — artist dashboard (dashboard.html)
   Data lives in Supabase (see supabase/schema.sql). Reuses SITE, esc, fmtDate,
   releaseCards, paintCovers, spotifyThumb… from script.js, which loads first.
   ========================================================= */
(() => {
  const CFG = window.ANSTH_AUTH || {};
  const CONNECTED = !!(CFG.url && CFG.anonKey && window.supabase);
  const PREVIEW = !CONNECTED;                 // no backend yet -> sample data, clearly labelled
  const sb = CONNECTED ? window.supabase.createClient(CFG.url, CFG.anonKey) : null;

  const main = $("#main");
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const daysUntil = (iso) => Math.round((new Date(iso + "T00:00:00") - new Date(todayISO() + "T00:00:00")) / 864e5);
  let me = null;          // logged-in profile
  let viewed = null;      // profile being shown (admins can switch)
  let data = { releases: [], demos: [], statements: [], payouts: [], activity: [] };

  $("#contactLink").href = "mailto:" + SITE.email;
  $("#contactLink").textContent = SITE.email;

  /* ---------- formatting ---------- */
  // amount + currency code ("23.54 EUR"): Michroma draws € and $ badly
  const money = (n) => new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(+n || 0) + " " + ((viewed && viewed.currency) || "EUR");
  const dateLong = (d) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d).toUpperCase();
  const monthYear = (iso) => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(iso.slice(0, 10) + "T00:00:00"));
  const day = (iso) => (iso ? fmtDate(String(iso).slice(0, 10)) : "");

  const REL_STATUS = {
    draft: ["Draft", "dim"], in_review: ["In review", ""], awaiting_signature: ["Sign your contract", "action"],
    scheduled: ["Scheduled", ""], delivered: ["Delivered to stores", ""], live: ["Live", "on"],
  };
  const DEMO_STATUS = {
    submitted: ["Submitted", ""], listening: ["Listening", ""], shortlisted: ["Shortlisted", "on"],
    accepted: ["Accepted", "on"], declined: ["Not this time", "dim"],
  };
  const PAY_STATUS = { pending: ["Pending", ""], paid: ["Paid", "on"], rejected: ["Rejected", "dim"] };
  const pill = (map, s) => { const [label, tone] = map[s] || [s, ""]; return `<span class="pill ${tone}">${esc(label)}</span>`; };

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 4200);
  }

  /* ---------- views (#overview / #releases / #demos / #royalties) ---------- */
  const VIEWS = ["overview", "releases", "demos", "royalties"];
  function showView() {
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "overview";
    document.querySelectorAll(".dash-view").forEach((s) => (s.hidden = s.dataset.view !== v));
    document.querySelectorAll(".dash-nav a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.view === v));
    document.querySelectorAll(".dash-nav a[aria-current]").forEach((a) => a.setAttribute("aria-current", "page"));
    scrollTo(0, 0);
  }
  addEventListener("hashchange", showView);

  /* ---------- data ---------- */
  async function loadFor(profile) {
    viewed = profile;
    if (PREVIEW) { data = sampleData(); return; }
    const q = (t, order, asc = false) => sb.from(t).select("*").eq("artist_id", profile.id).order(order, { ascending: asc });
    const [r, d, s, p, a] = await Promise.all([
      q("releases", "release_date", true), q("demos", "created_at"), q("statements", "period"),
      q("payout_requests", "created_at"), q("activity", "created_at").limit(10),
    ]);
    const err = [r, d, s, p, a].find((x) => x.error);
    if (err) throw err.error;
    data = { releases: r.data, demos: d.data, statements: s.data, payouts: p.data, activity: a.data };
  }

  /* ---------- render ---------- */
  function render() {
    const artist = SITE.artists.find((a) => a.slug === viewed.artist_slug);
    const name = viewed.display_name || (artist && artist.name) || "artist";
    const R = data.releases;
    const upcoming = R.filter((r) => r.status !== "live");
    const live = R.filter((r) => r.status === "live");
    const openDemos = data.demos.filter((d) => !["accepted", "declined"].includes(d.status));

    // header account chip
    $("#meName").textContent = me.display_name || name;
    $("#meRole").textContent = me.role === "admin" ? "Label admin" : "Artist";
    const meArtist = SITE.artists.find((a) => a.slug === me.artist_slug);
    $("#meAvatar").innerHTML = meArtist && meArtist.photo ? `<img src="${esc(meArtist.photo)}" alt="" />` : esc((me.display_name || "?").trim().charAt(0).toUpperCase());

    // hello
    $("#today").textContent = dateLong(new Date());
    $("#helloTitle").textContent = `Hello, ${name}.`;

    // next release countdown
    const next = R.filter((r) => r.release_date && r.status !== "live" && daysUntil(r.release_date) >= 0)
      .sort((a, b) => (a.release_date < b.release_date ? -1 : 1))[0];
    $("#nextRelease").innerHTML = next
      ? `<p class="side-label">Next release</p>
         <p class="countdown"><span class="cd-num">${daysUntil(next.release_date)}</span><span class="cd-unit">${daysUntil(next.release_date) === 1 ? "day" : "days"}</span></p>
         <p class="side-text"><b>${esc(next.title)}</b> · ${esc(next.type)} · ${esc(day(next.release_date))}</p>`
      : `<p class="side-label">Nothing scheduled</p>
         <p class="side-text">Once a release has a date, the countdown to it lives here.</p>`;

    const lastStmt = data.statements[0];
    $("#lastStmtLabel").textContent = lastStmt ? `Latest statement · ${monthYear(lastStmt.period)}` : "Latest statement";
    $("#lastStmt").textContent = lastStmt ? money(lastStmt.amount) : "—";
    $("#available").textContent = money(viewed.balance);

    // things that need the artist
    const actions = R.filter((r) => r.status === "awaiting_signature").map((r) => `
      <div class="action">
        <span class="action-dot" aria-hidden="true"></span>
        <p><b>Sign your contract</b> for “${esc(r.title)}” so we can schedule it.</p>
        ${r.contract_url ? `<a class="btn btn-solid btn-sm" href="${esc(r.contract_url)}" target="_blank" rel="noopener">Review and sign</a>` : `<span class="muted-sm">The label will send you the contract.</span>`}
      </div>`);
    $("#actionList").innerHTML = actions.join("");

    // in flight: unreleased releases + open demos
    const flight = [
      ...upcoming.map((r) => ({ kind: r.type, title: r.title, when: r.release_date ? "Out " + day(r.release_date) : "No date yet", status: pill(REL_STATUS, r.status), view: "releases" })),
      ...openDemos.map((d) => ({ kind: "Demo", title: d.title, when: "Sent " + day(d.created_at), status: pill(DEMO_STATUS, d.status), view: "demos" })),
    ];
    $("#inFlightCount").textContent = flight.length ? flight.length : "";
    $("#inFlight").innerHTML = flight.length
      ? flight.map((f) => `<li><a class="row" href="#${f.view}">
          <span class="row-ico" aria-hidden="true">♪</span>
          <span class="row-main"><b>${esc(f.title)}</b><small>${esc(f.kind)} · ${esc(f.when)}</small></span>
          ${f.status}<span class="row-arrow" aria-hidden="true">&rarr;</span></a></li>`).join("")
      : `<li class="empty">Nothing in flight. Submit a demo and it shows up here until it's live on the stores.</li>`;

    // recent activity
    $("#activity").innerHTML = data.activity.length
      ? data.activity.map((a, i) => `<li class="${i ? "" : "latest"}"><p>${esc(a.message)}</p><time datetime="${esc(a.created_at)}">${esc(day(a.created_at))}</time></li>`).join("")
      : `<li class="empty">Updates from the label will appear here.</li>`;

    renderReleases();
    renderDemos();
    renderRoyalties();
    renderCatalog(artist);
  }

  let relFilter = "upcoming";
  function renderReleases() {
    const R = data.releases;
    const up = R.filter((r) => r.status !== "live"), live = R.filter((r) => r.status === "live").reverse();
    $("#cntUpcoming").textContent = up.length;
    $("#cntLive").textContent = live.length;
    const list = relFilter === "live" ? live : up;
    $("#releaseRows").innerHTML = list.length
      ? list.map((r) => `<tr>
          <td><span class="cell-title"><b>${esc(r.title)}</b><small>${esc(r.type)}${r.catalog_no ? " · " + esc(r.catalog_no) : ""}</small></span></td>
          <td>${pill(REL_STATUS, r.status)}</td>
          <td>${r.release_date ? esc(day(r.release_date)) : '<span class="muted-sm">Not set</span>'}</td>
          <td class="links">
            ${r.status === "awaiting_signature" && r.contract_url ? `<a href="${esc(r.contract_url)}" target="_blank" rel="noopener">Contract</a>` : ""}
            ${r.listen_url ? `<a href="${esc(r.listen_url)}" target="_blank" rel="noopener">Listen</a>` : ""}
          </td></tr>`).join("")
      : `<tr><td colspan="4" class="empty">${relFilter === "live" ? "No released tracks here yet." : "No upcoming releases. Accepted demos become releases."}</td></tr>`;
  }
  document.querySelectorAll("[data-rel-filter]").forEach((b) => b.addEventListener("click", () => {
    relFilter = b.dataset.relFilter;
    document.querySelectorAll("[data-rel-filter]").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    renderReleases();
  }));

  function renderDemos() {
    $("#demoRows").innerHTML = data.demos.length
      ? data.demos.map((d) => `<tr>
          <td><span class="cell-title"><b>${esc(d.title)}</b><small><a href="${esc(d.link)}" target="_blank" rel="noopener">Open link</a></small></span></td>
          <td>${pill(DEMO_STATUS, d.status)}</td>
          <td>${esc(day(d.created_at))}</td>
          <td class="note">${d.label_note ? esc(d.label_note) : '<span class="muted-sm">—</span>'}</td></tr>`).join("")
      : `<tr><td colspan="4" class="empty">No demos yet. Send your first one.</td></tr>`;
  }

  function renderRoyalties() {
    const y = new Date().getFullYear();
    $("#yearLabel").textContent = y;
    $("#balanceBig").textContent = money(viewed.balance);
    $("#yearTotal").textContent = money(data.statements.filter((s) => s.period.startsWith(String(y))).reduce((n, s) => n + +s.amount, 0));
    $("#paidTotal").textContent = money(data.payouts.filter((p) => p.status === "paid").reduce((n, p) => n + +p.amount, 0));

    const pending = data.payouts.some((p) => p.status === "pending");
    const canRequest = viewed.id === me.id && +viewed.balance > 0 && !pending;
    $("#payoutBtn").disabled = !canRequest;
    const hint = pending ? "A payout is already pending." : +viewed.balance <= 0 ? "Nothing to request yet." : viewed.id !== me.id ? "Only the artist can request a payout." : "";
    $("#payoutHint").textContent = hint; $("#payoutHint").hidden = !hint;

    $("#stmtRows").innerHTML = data.statements.length
      ? data.statements.map((s) => `<tr><td>${esc(monthYear(s.period))}</td><td class="num">${esc(money(s.amount))}</td>
          <td class="links">${s.pdf_url ? `<a href="${esc(s.pdf_url)}" target="_blank" rel="noopener">PDF</a>` : ""}</td></tr>`).join("")
      : `<tr><td colspan="3" class="empty">No statements yet.</td></tr>`;
    $("#payoutRows").innerHTML = data.payouts.length
      ? data.payouts.map((p) => `<tr><td>${esc(day(p.created_at))}</td><td class="num">${esc(money(p.amount))}</td><td>${pill(PAY_STATUS, p.status)}</td></tr>`).join("")
      : `<tr><td colspan="3" class="empty">No payouts yet.</td></tr>`;
  }

  /* ---------- live catalogue from Apple Music (same source as the home page) ---------- */
  async function renderCatalog(artist) {
    const panel = $("#catalogPanel"), mq = $("#marquee");
    if (!artist || !artist.apple) { panel.hidden = true; mq.hidden = true; return; }
    const key = "ansth-catalog-" + artist.apple;
    let list = null;
    try { const c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.t < 6 * 3600e3) list = c.list; } catch (e) {}
    if (!list) {
      try {
        const j = await (await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(artist.apple)}&entity=album&sort=recent&limit=50&country=${SITE.releaseCountry || "PL"}`)).json();
        list = (j.results || []).filter((al) => al.wrapperType === "collection").map((al) => {
          const raw = al.collectionName || "";
          const title = raw.replace(/ - (Single|EP)$/, "");
          const type = / - Single$/.test(raw) ? "Single" : / - EP$/.test(raw) ? "EP" : al.trackCount <= 3 ? "Single" : "Album";
          const r = { title, artist: al.artistName, type, date: String(al.releaseDate || "").slice(0, 10),
            cover: (al.artworkUrl100 || "").replace("100x100bb", "600x600bb") };
          r.url = SITE.spotifyLinks[title] || spotifySearch(r);
          return r;
        }).filter((r) => !(SITE.hideVersions && VERSION_RE.test(r.title)))
          .sort((a, b) => (a.date < b.date ? 1 : -1));
        localStorage.setItem(key, JSON.stringify({ t: Date.now(), list }));
      } catch (e) { list = []; }
    }
    if (!list.length) { panel.hidden = true; mq.hidden = true; return; }
    panel.hidden = false;
    $("#catalogCount").textContent = list.length;
    $("#catalog").innerHTML = releaseCards(list.slice(0, 10));
    // marquee of release titles, like a ticker of the catalogue
    const items = list.slice(0, 8).map((r) => `<span class="mq-item">${esc(r.title)}<small>${esc(day(r.date))}</small></span>`).join("");
    $("#marqueeTrack").innerHTML = items + items;
    mq.hidden = false;
  }

  /* ---------- modals ---------- */
  document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => {
    const m = $("#" + b.dataset.open);
    m.querySelectorAll(".field-error").forEach((e) => (e.textContent = ""));
    if (m.id === "payoutModal") {
      $("#pAmount").max = viewed.balance;
      $("#pAmount").value = (+viewed.balance).toFixed(2);
      $("#pHint").textContent = `Up to ${money(viewed.balance)}. Paid out by the label, usually within 14 days.`;
    }
    m.showModal();
  }));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

  // tell the label by e-mail as well (same FormSubmit inbox as the public demo form)
  const notifyLabel = (subject, fields) =>
    fetch("https://formsubmit.co/ajax/" + SITE.email, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: subject, _template: "table", artist: viewed.display_name, ...fields }),
    }).catch(() => {});

  const TRACK_HOSTS = /(^|\.)(soundcloud\.com|on\.soundcloud\.com|youtube\.com|youtu\.be|wetransfer\.com|we\.tl|drive\.google\.com)$/i;
  $("#dashDemoForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#dError"), btn = $("#dSend");
    const title = $("#dTitle").value.trim(), link = $("#dLink").value.trim(), note = $("#dNote").value.trim();
    err.textContent = "";
    if (!title) { err.textContent = "Give the demo a working title."; $("#dTitle").focus(); return; }
    try {
      const u = new URL(link);
      if (!/^https?:$/.test(u.protocol) || !TRACK_HOSTS.test(u.hostname)) { err.textContent = "Use a SoundCloud, YouTube, WeTransfer or Google Drive link."; return; }
    } catch (x) { err.textContent = "Paste the full link, starting with https://"; return; }

    btn.disabled = true; btn.textContent = "Sending…";
    const row = { title, link, note: note || null };
    if (PREVIEW) {
      const now = new Date().toISOString();
      data.demos.unshift({ ...row, id: "p" + Date.now(), status: "submitted", created_at: now });
      data.activity.unshift({ message: `Demo “${title}” sent to the label.`, created_at: now });
    } else {
      const { error } = await sb.from("demos").insert({ ...row, artist_id: me.id });
      if (error) { btn.disabled = false; btn.textContent = "Send demo"; err.textContent = error.message; return; }
      notifyLabel("New demo from a label artist — ANSTH Music", { title, track_link: link, message: note });
      await loadFor(viewed);
    }
    btn.disabled = false; btn.textContent = "Send demo";
    e.target.reset();
    $("#demoModal").close();
    render();
    toast("Demo sent. You can follow it under Demos.");
  });

  $("#payoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#pError"), btn = $("#pSend"), amount = Math.round(+$("#pAmount").value * 100) / 100;
    err.textContent = "";
    if (!(amount > 0)) { err.textContent = "Enter an amount."; return; }
    if (amount > +viewed.balance) { err.textContent = `You can request up to ${money(viewed.balance)}.`; return; }
    btn.disabled = true;
    if (PREVIEW) {
      const now = new Date().toISOString();
      data.payouts.unshift({ amount, status: "pending", created_at: now });
      data.activity.unshift({ message: `Payout of ${amount} requested.`, created_at: now });
    } else {
      const { error } = await sb.from("payout_requests").insert({ amount, artist_id: me.id });
      if (error) { btn.disabled = false; err.textContent = "Couldn't request this payout. Is one already pending?"; return; }
      notifyLabel("Payout request — ANSTH Music", { amount: money(amount) });
      await loadFor(viewed);
    }
    btn.disabled = false;
    $("#payoutModal").close();
    render();
    toast("Payout requested. The label will confirm it.");
  });

  /* ---------- session ---------- */
  $("#logoutBtn").addEventListener("click", async () => {
    if (sb) await sb.auth.signOut();
    location.replace("login.html");
  });

  async function boot() {
    if (PREVIEW) {
      $("#previewBar").hidden = false;
      me = { id: "preview", display_name: "VNXIOUS", artist_slug: "vnxious", role: "artist", currency: "EUR", balance: 23.54 };
      $("#logoutBtn").textContent = "Exit preview";
    } else {
      const { data: s } = await sb.auth.getSession();
      if (!s.session) { location.replace("login.html"); return; }
      const { data: p, error } = await sb.from("profiles").select("*").eq("id", s.session.user.id).single();
      if (error || !p) { $("#dashLoading").textContent = "Your account isn't set up yet. Ask the label to finish it."; return; }
      me = p;
      sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") location.replace("login.html"); });

      // admins: switch between artists
      if (me.role === "admin") {
        const { data: all } = await sb.from("profiles").select("*").order("display_name");
        if (all && all.length) {
          const sel = $("#viewAs");
          sel.innerHTML = all.map((x) => `<option value="${esc(x.id)}">${esc(x.display_name || x.id)}${x.role === "admin" ? " (you)" : ""}</option>`).join("");
          sel.value = me.id;
          $("#viewAsWrap").hidden = false;
          sel.addEventListener("change", async () => {
            main.setAttribute("aria-busy", "true");
            await loadFor(all.find((x) => x.id === sel.value));
            render();
            main.setAttribute("aria-busy", "false");
          });
        }
      }
    }
    try {
      await loadFor(me);
    } catch (e) {
      $("#dashLoading").textContent = "Couldn't load your dashboard. Refresh to try again.";
      return;
    }
    $("#dashLoading").hidden = true;
    main.setAttribute("aria-busy", "false");
    render();
    showView();
  }
  boot();

  /* ---------- preview data ---------- */
  function sampleData() {
    const t = new Date();
    const iso = (d) => d.toISOString();
    const ago = (n) => iso(new Date(t - n * 864e5));
    const ahead = (n) => new Date(+t + n * 864e5).toISOString().slice(0, 10);
    const month = (n) => { const d = new Date(t.getFullYear(), t.getMonth() - n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`; };
    return {
      releases: [
        { id: 1, title: "Falling down", type: "Single", status: "awaiting_signature", release_date: ahead(26), contract_url: "#", catalog_no: "ANSTH043" },
        { id: 2, title: "Nightfall", type: "Single", status: "scheduled", release_date: ahead(12), catalog_no: "ANSTH042" },
        { id: 3, title: "coldwave", type: "Single", status: "live", release_date: "2026-08-14", listen_url: "https://open.spotify.com/artist/6SmNrya3nBDrvGCIe0ODyD", catalog_no: "ANSTH038" },
      ],
      demos: [
        { id: 1, title: "Digital Breeze", link: "https://soundcloud.com/", status: "submitted", created_at: ago(2) },
        { id: 2, title: "glass halo", link: "https://soundcloud.com/", status: "shortlisted", created_at: ago(19), label_note: "Love the second drop. Can you send a version without the vocal chop?" },
        { id: 3, title: "untitled 04", link: "https://drive.google.com/", status: "declined", created_at: ago(60), label_note: "Not for this season, keep sending." },
      ],
      statements: [
        { period: month(1), amount: 1.14, pdf_url: "" },
        { period: month(2), amount: 8.40, pdf_url: "" },
        { period: month(3), amount: 14.00, pdf_url: "" },
      ],
      payouts: [{ amount: 40, status: "paid", created_at: ago(95) }],
      activity: [
        { message: "Demo “Digital Breeze” sent to the label.", created_at: ago(2) },
        { message: "“Falling down” is waiting for your signature.", created_at: ago(4) },
        { message: "“Nightfall” is scheduled.", created_at: ago(9) },
        { message: "Demo “glass halo”: shortlisted.", created_at: ago(12) },
        { message: `New statement for ${monthYear(month(1))}.`, created_at: ago(20) },
      ],
    };
  }
})();
