/* One script drives every page. The page type comes from <body data-page="...">.
   To change content, edit the files in /data. You should not need to edit this file. */
const P = window.PROFILE, $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PAGE = document.body.dataset.page;

/* ---------- one icon set, one stroke weight ---------- */
const ICONS = { "arrow-right": "M5 12h14M13 6l6 6-6 6", "arrow-down": "M12 5v14M6 13l6 6 6-6", "arrow-up": "M12 19V5M6 11l6-6 6 6", "arrow-up-right": "M7 17L17 7M8 7h9v9",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14", chevron: "M6 9l6 6 6-6", copy: "M9 9h11v11H9zM5 15V4h11", check: "M5 12.5l4.5 4.5L19 7" };
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
/* Images: paths may contain spaces, and the file extension is optional. Without one, the site tries .jpg, .png, .webp, then .jpeg. */
const EXTS = ["jpg", "png", "webp", "jpeg"], hasExt = s => /\.(jpe?g|png|webp|gif|avif|svg)$/i.test(s);
window.imgFallback = el => {
  const b = el.dataset.base, i = +el.dataset.i + 1;
  if (b && i < EXTS.length) { el.dataset.i = i; el.src = encodeURI(`${b}.${EXTS[i]}`); }
  else if (el.closest(".thumb")) el.closest(".thumb").classList.add("err");
};
const img = (src, alt) => !src ? "" : `<img src="${esc(encodeURI(hasExt(src) ? src : `${src}.${EXTS[0]}`))}"${hasExt(src) ? "" : ` data-base="${esc(src)}" data-i="0"`} alt="${esc(alt)}" loading="lazy" onload="this.classList.add('ld')" onerror="window.imgFallback(this)">`;
const gdoc = d => d.url ? { view: d.url, pdf: d.url, embed: "" } : d.docId ? { view: `https://docs.google.com/document/d/${d.docId}/edit`, embed: `https://docs.google.com/document/d/${d.docId}/preview`, pdf: `https://docs.google.com/document/d/${d.docId}/export?format=pdf` } : null;
const storeOf = p => (p.links || []).find(l => l.url);
const real = v => v && !String(v).startsWith("Add");           // hides "Add ..." placeholders on the public site

function mark() {   // small 8-segment octagon next to the name
  const pt = (r, d) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)].map(v => v.toFixed(1)).join(",");
  const Ro = 270 / Math.cos(Math.PI / 8), Ri = 135 / Math.cos(Math.PI / 8); let s = "";
  for (let k = 0; k < 8; k++) { const c = -90 + 45 * k; s += `<polygon points="${pt(Ri, c - 22.5)} ${pt(Ro, c - 22.5)} ${pt(Ro, c + 22.5)} ${pt(Ri, c + 22.5)}"/>`; }
  return `<svg viewBox="-300 -300 600 600" aria-hidden="true">${s}</svg>`;
}

/* ---------- header and footer ---------- */
function shell() {
  const home = PAGE === "home" ? "" : "index.html";
  $("#header").outerHTML = `<header class="site-header"><div class="wrap bar">
    <a class="brand" href="index.html"><span class="brand-name">${esc(P.name)}</span><span class="brand-mark">${mark()}</span></a>
    <button class="menu-btn" aria-expanded="false">Menu</button>
    <nav aria-label="Main"><a href="${home}#projects">Projects</a>
      <div class="dd"><button class="dd-btn" type="button" aria-expanded="false" aria-haspopup="true">Portfolio ${ic("chevron")}</button>
        <div class="dd-menu"><a href="games.html">Games</a><a href="documents.html">GDD / LDD</a></div></div>
      <a href="${home}#about">About</a><a href="${home}#experience">Experience</a><a href="${home}#contact">Contact</a></nav></div></header>`;
  $("#footer").outerHTML = `<footer class="footer wrap"><span>${esc(P.name)}, ${esc(P.title)}</span><a href="#top">Back to top ${ic("arrow-up")}</a></footer>`;
  const b = $(".menu-btn"), n = $("nav"), dd = $(".dd"), db = $(".dd-btn");
  b.onclick = () => b.setAttribute("aria-expanded", n.classList.toggle("open"));
  n.onclick = e => { if (e.target.closest("a")) n.classList.remove("open"); };
  const setDD = on => { dd.classList.toggle("open", on); db.setAttribute("aria-expanded", on); };
  db.onclick = e => { e.stopPropagation(); setDD(!dd.classList.contains("open")); };
  document.addEventListener("click", () => setDD(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setDD(false); });
}

/* ---------- shared pieces ---------- */
const pointLI = s => { const i = s.indexOf(": "); return i > 0 ? `<li><b>${esc(s.slice(0, i))}:</b> ${esc(s.slice(i + 2))}</li>` : `<li>${esc(s)}</li>`; };
/* The same card is used on the home page and the Games page, so they always match. */
const gameCard = (p, full = true) => {          // full=false: compact card for the home page
  const url = `project.html?id=${esc(p.id)}`, store = storeOf(p), cover = p.cover || (p.images || [])[0];
  const facts = [["Role", (p.roles || []).join(", ")], ["Engine", p.engine], ["Team", p.team], ["Duration", p.duration]].filter(([, v]) => full && real(v));
  return `<article class="card gcard"><a class="thumb${cover ? "" : " blank"}" href="${url}" aria-label="${esc(p.title)} case study">${cover ? img(cover, p.title) : `<span class="ph">${esc(p.title)}</span>`}</a>
  <div class="body"><p class="meta">${esc(p.kind)} · ${esc(p.year)}</p><h3><a href="${url}">${esc(p.title)}</a></h3>${real(p.summary) ? `<p>${esc(p.summary)}</p>` : ""}
  ${facts.length ? `<dl class="gfacts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
  ${full && (p.points || []).length ? `<ul class="gpoints">${p.points.map(pointLI).join("")}</ul>` : ""}
  <div class="btns">${store ? `<a class="btn primary" href="${esc(store.url)}" target="_blank" rel="noreferrer">${esc(store.label)} ${ic("arrow-up-right")}</a>` : ""}<a class="btn" href="${url}">Case study ${ic("arrow-right")}</a></div></div></article>`;
};
const byYear = ps => ps.slice().sort((a, b) => (parseInt(b.year) || 0) - (parseInt(a.year) || 0));   // newest first
const projGroup = (title, ps, cols, empty, full = true) => `<div class="group"><h3 class="group-title">${title}</h3>${ps.length ? `<div class="grid c${cols}">${byYear(ps).map(p => gameCard(p, full)).join("")}</div>` : `<p class="meta">${empty}</p>`}</div>`;

function peekHtml(d, g) {
  const s = d.showcase;
  return `<div class="peek"><div class="peek-clip"><div class="peek-box">
    <div class="peek-shots">${d.images.map((src, i) => `<img src="${esc(src)}" alt="${esc(d.title)}, image ${i + 1}" loading="lazy"${i ? "" : ' class="on"'}>`).join("")}</div>
    ${s ? `<div class="peek-text"><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p><p class="meta">Inspired by: ${esc(s.inspired)}</p><h5>Breakdown &amp; Study</h5>${g ? `<a class="btn" href="${g.view}" target="_blank" rel="noreferrer">Read the document ${ic("arrow-up-right")}</a>` : ""}</div>` : ""}
  </div></div></div>`;
}
function docRow(d) {
  const g = gdoc(d);
  return `<div class="doc-slot"><div class="doc"><div><span class="tag">${esc(d.type)}</span> <span class="status${d.status === "Complete" ? " ok" : ""}">${esc(d.status)}</span><h3>${esc(d.title)}</h3><span class="meta">${esc(d.desc)}</span>${d.images ? `<button type="button" class="peek-btn meta" aria-expanded="false">Preview project</button>` : ""}</div>
    <div class="btns">${g ? (g.embed ? `<button class="btn" data-embed="${esc(g.embed)}">Read now</button><a class="btn" href="${g.pdf}">Download PDF ${ic("download")}</a>` : "") +
    `<a class="btn" href="${g.view}" target="_blank" rel="noreferrer">${g.embed ? "Open" : "Open PDF"} ${ic("arrow-up-right")}</a>` : `<span class="meta">Coming soon</span>`}</div></div>${d.images ? peekHtml(d, g) : ""}</div>`;
}
function wireEmbeds(root = document) {
  root.querySelectorAll("[data-embed]").forEach(b => b.onclick = () => {
    const slot = b.closest(".doc-slot"), open = slot.querySelector(".embed");
    if (open) { open.remove(); b.textContent = "Read now"; return; }
    slot.insertAdjacentHTML("beforeend", `<iframe class="embed" src="${b.dataset.embed}" title="Document viewer"></iframe>`);
    b.disabled = true; b.innerHTML = `<i class="spin"></i> Loading`;                 // loading state until the document is ready
    slot.querySelector(".embed").onload = () => { b.disabled = false; b.textContent = "Close"; };
  });
}

const DOC_GROUPS = [["Game breakdowns", "Breakdown", "No breakdowns yet."], ["Game design documents", "GDD", "No GDDs yet."], ["Level design documents", "LDD", "No level design documents yet."]];
const QUESTS = (P.sideQuests && P.sideQuests.length) ? P.sideQuests : [
  { title: "Dungeon Master", text: "I run tabletop campaigns and write the stories behind the worlds my players explore." },
  { title: "Football", text: "I play football. Reading space, timing, and teamwork on the pitch feeds how I think about movement and flow in a level." },
  { title: "Storyteller", text: "I build characters, conflicts, and worlds, then let players discover them in their own order." }];
const HOME_FALLBACK = { "multiverse-legends": "released", "stack-out": "released", "wedding-of-the-dragons": "personal", "tag": "personal", "undefined-realm": "personal", "psycho-dude": "personal", "soul-bound-odyssey": "personal", "the-last-hue": "personal" };
const onHome = key => PROJECTS.filter(p => (p.home || HOME_FALLBACK[p.id]) === key);

const accent = t => esc(t).replace(/(\S+)$/, "<em>$1</em>");          // the last word of each headline gets the accent
const head = (t, note = "") => `<div class="sec-head"><h2>${accent(t)}</h2><span class="meta">${esc(note)}</span></div>`;
const BLUEPRINT = `<svg viewBox="0 0 480 540" role="img" aria-label="Top-down level blockout showing the player route, a landmark, a sightline, and an optional reward room">
<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path class="bp-gridline" d="M20 0H0V20"/></pattern>
<marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path class="bp-arrow" d="M0 0L8 4L0 8z"/></marker></defs>
<rect width="480" height="540" fill="url(#g)"/>
<g><rect class="bp-room" x="50" y="390" width="110" height="90"/><rect class="bp-room" x="90" y="250" width="30" height="140"/>
<rect class="bp-room" x="60" y="130" width="220" height="120"/><rect class="bp-room" x="280" y="170" width="90" height="30"/><rect class="bp-room" x="370" y="110" width="80" height="110"/>
<rect class="bp-room" x="160" y="40" width="160" height="70"/><rect class="bp-room" x="230" y="110" width="20" height="20"/></g>
<polygon class="bp-sight" points="105,235 235,140 265,235"/>
<polyline class="route bp-route" pathLength="1" points="105,470 105,300 105,200 170,190 240,150 240,70" marker-end="url(#ar)"/>
<polyline class="bp-opt" points="240,190 330,185 410,165"/>
<circle class="bp-start" cx="105" cy="470" r="6"/><circle class="bp-ring" cx="170" cy="165" r="16"/><circle class="bp-dot" cx="170" cy="165" r="4"/>
<g class="bp-text"><text x="58" y="408">START</text><text x="66" y="148">HUB</text><text class="hi" x="192" y="162">LANDMARK</text>
<text x="378" y="130">OPTIONAL</text><text x="378" y="147">REWARD</text><text x="172" y="62">GOAL</text><text class="acc" x="118" y="292">SIGHTLINE</text>
<text x="20" y="28">LEVEL BLOCKOUT</text><text x="350" y="28">PORTFOLIO 2026</text><text x="20" y="518">DESIGN WITH INTENT</text></g></svg>`;

/* each section fades in as ONE group (never child by child, so overlaps never show through) */
function reveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0 });
  document.querySelectorAll("main section:not(.hero)").forEach(s => { s.classList.add("reveal"); io.observe(s); });
}

/* tap or click an experience: opens it, turns it green, and buzzes where the device supports it */
document.addEventListener("click", e => {
  const item = e.target.closest(".tl-item");
  if (!item || e.target.closest("a")) return;
  const open = !item.classList.contains("open");
  document.querySelectorAll(".tl-item").forEach(i => {
    const on = open && i === item;
    i.classList.toggle("open", on);
    i.querySelector(".tl-hint").setAttribute("aria-expanded", on);
  });
  if (!open) item.blur();
  if (navigator.vibrate) navigator.vibrate(30);
});

/* experience entries lean toward the pointer (mouse only) */
function magnet() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || innerWidth < 901 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".tl-item").forEach(item => {
    const body = item.querySelector(".tl-body");
    item.onpointermove = e => {
      const r = item.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      body.style.transform = `translate(${(x * 18).toFixed(1)}px, ${(y * 10).toFixed(1)}px)`;
    };
    item.onpointerleave = () => body.style.transform = "";
  });
}

/* ---------- HOME ---------- */
function home() {
  const links = P.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ${ic("arrow-up-right")}</a>`).join("");
  const stats = [[P.yearsExperience || "2+", "years in game design"], [PROJECTS.filter(p => p.group === "steam").length, "games on Steam"], [DOCUMENTS.length, "design documents"], [EXPERIENCE.length, "roles held"]];
  $("#app").innerHTML = `
  <section class="hero wrap" id="top"><div class="hero-copy">
    <p class="label"><i class="dot"></i>${esc(P.subtitle)}</p>
    <h1>${accent(P.headline || "I design game feel, mechanics, and levels.")}</h1>
    <p class="intro">${esc(P.intro)}</p>
    <div class="actions"><a class="btn primary lg" href="assets/Amaltash%20Sinha_GameDesigner_Resume_.pdf" download>Download Resume ${ic("download")}</a><a class="btn ghost" href="#projects">See the games ${ic("arrow-down")}</a></div>
    <div class="hero-meta"><div><span class="label">Focus</span>${esc(P.focus)}</div><div><span class="label">Tools</span>${esc(P.tools)}</div></div>
  </div><figure class="hero-art">${P.heroImage ? `<img src="${esc(P.heroImage)}" alt="Featured level">` : BLUEPRINT}</figure></section>

  <section class="wrap" aria-label="At a glance"><dl class="stats">${stats.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl></section>

  <section id="projects" class="wrap">${head("Games and personal projects", "Selected work")}
    <div class="reel"><div class="reel-track">${byYear([...onHome("released"), ...onHome("personal")]).map(p => gameCard(p, false)).join("")}</div></div>
    <p class="more"><a class="btn" href="games.html">See all games and systems ${ic("arrow-right")}</a></p></section>

  <section id="experience" class="wrap">${head("Work experience", "Newest first")}
    <div class="timeline">${EXPERIENCE.map(j => `<div class="tl-item" tabindex="0"><div class="tl-date">${esc(j.dates)}</div><div class="tl-body">
      <h3>${esc(j.role)}</h3><span class="meta">${j.link ? `<a href="${esc(j.link)}" target="_blank" rel="noreferrer">${esc(j.company)}</a>` : esc(j.company)}</span><button type="button" class="tl-hint meta" aria-expanded="false"></button><div class="tl-more"><div>
      ${(j.points || []).length ? `<ul>${j.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="meta">Details coming soon.</p>`}
      ${(j.tags || []).length ? `<div class="tl-tags">${j.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}</div></div></div></div>`).join("")}</div></section>

  <section id="about" class="wrap">${head("A game designer focused on feel and mechanics", "About")}<div class="about">
    <div class="bio"><blockquote class="pullquote"><p>“${esc(P.quote || P.tagline)}”</p></blockquote>${P.bio.map((t, i) => `<p class="${i ? "" : "lead"}">${esc(t)}</p>`).join("")}
      ${P.education.map(e => `<div class="edu"><span class="label">Education</span><b>${esc(e.degree)}</b><br><span class="meta">${esc(e.school)} ${esc(e.year)}</span></div>`).join("")}</div>
    <div>${P.skills.map(s => `<div class="skill-row"><span class="label">${esc(s.group)}</span><div>${s.items.map(([n, l]) => `<span class="chip">${esc(n)}${l ? ` <small>${esc(l)}</small>` : ""}</span>`).join("")}</div></div>`).join("")}</div></div></section>

  <section id="sidequests" class="wrap">${head("Side Quest", "Off the clock")}
    <div class="timeline">${QUESTS.map((q, i) => `<div class="sq-item"><div class="tl-date">Side quest 0${i + 1}</div><div class="tl-body"><h3>${esc(q.title)}</h3><p>${esc(q.text)}</p></div></div>`).join("")}</div></section>

  <section id="process" class="wrap">${head("How I take a level from idea to playtest", "Process")}
    <div class="steps">${P.process.map(([t, d], i) => `<div class="step"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></section>

  <section id="contact" class="wrap">${head("Hiring a game or level designer? Email me.", "Contact")}
    <div class="contact-grid"><div><p class="intro">I'm open to game design and level design roles right now. Write to me today and I will reply fast.</p>
      <a class="big-mail" href="mailto:${esc(P.email)}">${esc(P.email)}</a>
      <div class="actions"><button class="btn" id="copy" type="button">Copy email ${ic("copy")}</button><a class="btn" href="${esc(P.resume)}" target="_blank" rel="noreferrer">Résumé ${ic("download")}</a></div>
      <p class="links">${links}</p></div>
    <form id="cf"><input type="hidden" name="_subject" value="[Portfolio] New message"><input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off">
      <input name="name" placeholder="Your name" aria-label="Your name" required><input name="email" type="email" placeholder="Your email" aria-label="Your email" required>
      <textarea name="message" rows="5" placeholder="Your message" aria-label="Your message" required></textarea>
      <button class="btn primary" type="submit">Send it now ${ic("arrow-up-right")}</button><p id="cf-note" class="meta" role="status"></p></form></div></section>`;
  wireEmbeds();
  magnet();
  reel();
  const cp = $("#copy"); cp.onclick = async () => {
    try { await navigator.clipboard.writeText(P.email); cp.innerHTML = `Copied ${ic("check")}`; } catch (e) { cp.textContent = "Select the address above"; }
    setTimeout(() => cp.innerHTML = `Copy email ${ic("copy")}`, 1800);
  };
  const form = $("#cf"), note = $("#cf-note"), idle = `Send it now ${ic("arrow-up-right")}`;
  form.onsubmit = async e => {
    e.preventDefault(); const f = new FormData(form), btn = form.querySelector("button");
    if (!P.formAction) { location.href = `mailto:${P.email}?subject=${encodeURIComponent("Portfolio message from " + f.get("name"))}&body=${encodeURIComponent(f.get("message") + "\n\n" + f.get("email"))}`; return; }
    btn.disabled = true; btn.innerHTML = `<i class="spin"></i> Sending`; note.textContent = "";
    try {
      const r = await fetch(P.formAction, { method: "POST", body: f, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error("failed");
      form.reset(); note.textContent = "Message sent. I'll reply soon."; btn.innerHTML = `Sent ${ic("check")}`;
      setTimeout(() => { btn.disabled = false; btn.innerHTML = idle; }, 2500); return;
    } catch (err) { note.textContent = "Could not send. Please email me directly at " + P.email; }
    btn.disabled = false; btn.innerHTML = idle;
  };
}

/* ---------- home page project reel ---------- */
function reel() {
  const box = $(".reel"), track = $(".reel-track");
  if (!box || !track.children.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // swipe or scroll only
  const cards = [...track.children];
  cards.forEach(c => {                                  // a second set makes the loop seamless
    const copy = c.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a").forEach(a => a.tabIndex = -1);
    track.append(copy);
  });
  let pos = 0, last, hover = false, focus = false, touching = false, wait = 0;
  box.onpointerenter = e => { if (e.pointerType === "mouse") hover = true; };
  box.onpointerleave = e => { if (e.pointerType === "mouse") hover = false; };
  box.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) focus = true; });
  box.addEventListener("focusout", () => focus = false);
  const rest = () => wait = performance.now() + 4000;   // time to pick a card after a swipe
  box.addEventListener("touchstart", () => { touching = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach(t => box.addEventListener(t, () => { touching = false; rest(); }, { passive: true }));
  box.addEventListener("wheel", rest, { passive: true });
  const step = now => {
    const dt = Math.min(now - (last || now), 50); last = now;
    const loop = track.children[cards.length].offsetLeft - cards[0].offsetLeft;
    if (hover || focus || touching || now < wait) pos = box.scrollLeft;
    else {
      pos = (pos + dt * .04) % loop;                    // 40px per second
      box.scrollLeft = pos;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- PROJECT PAGE (project.html?id=...) ---------- */
function project() {
  const p = PROJECTS.find(x => x.id === new URLSearchParams(location.search).get("id"));
  if (!p) { $("#app").innerHTML = `<section class="wrap"><p class="meta">Project not found. <a href="index.html#projects">Back to projects</a></p></section>`; return; }
  document.title = `${p.title} — ${P.name}`;
  const imgs = p.images || [], shot = (s, i) => `<div class="thumb">${img(s, `${p.title} screenshot ${i + 1}`)}</div>`;
  const facts = [["Role", (p.roles || []).join(", ")], ["Engine", p.engine], ["Team", p.team], ["Duration", p.duration]].filter(([, v]) => real(v));
  const pd = (p.docs || []).map(id => DOCUMENTS.find(d => d.id === id)).filter(Boolean);
  const parts = {
    head: `<div class="p-hero wrap"><span class="tag">${esc(p.kind)} · ${esc(p.year)}</span><h1>${esc(p.title)}</h1>${real(p.summary) && !p.description ? `<p class="intro">${esc(p.summary)}</p>` : ""}
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <div class="actions">${(p.links || []).filter(l => l.url).map((l, i) => `<a class="btn${i === 0 ? " primary lg" : ""}" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ${ic("arrow-up-right")}</a>`).join("")}</div></div>`,
    cover: (p.cover || imgs[0]) ? `<div class="thumb banner">${img(p.cover || imgs[0], p.title)}</div>` : "",
    video: p.video ? `<iframe class="video" src="${esc(p.video)}" title="${esc(p.title)} video" allowfullscreen></iframe>` : "",
    text: `<div class="prose">${p.description ? `<h3>About the game</h3><p>${esc(p.description)}</p>` : ""}${(p.points || []).length ? `<h3>What I did</h3><ul>${p.points.map(pointLI).join("")}</ul>` : ""}${(p.mechanics || []).length ? `<h3>Core mechanics</h3><ul>${p.mechanics.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}${[["The world", p.world], ["The problem", p.problem], ["What I built", p.solution], ["What I learned", p.learned]].filter(x => x[1]).map(([t, v]) => `<h3>${t}</h3><p>${esc(v)}</p>`).join("")}</div>`,
    gallery: imgs.length ? `<div class="shots">${imgs.map(shot).join("")}</div>` : "",
    story: imgs.map((s, i) => `<div class="story-block">${shot(s, i)}<div class="prose"><h3>${["The problem", "The solution", "What I learned"][i % 3]}</h3><p>${esc([p.problem, p.solution, p.learned][i % 3])}</p></div></div>`).join(""),
    docs: pd.length ? `<div class="sec-head"><h2>Design documents</h2></div>${pd.map(docRow).join("")}` : ""
  };
  const order = { gallery: ["cover", "video", "gallery", "text", "docs"], story: imgs.length ? ["cover", "video", "story", "docs"] : ["cover", "video", "text", "docs"], docs: ["cover", "text", "docs", "gallery", "video"] }[p.layout] || ["cover", "gallery", "text"];
  $("#app").innerHTML = parts.head + `<div class="wrap project-body">${order.map(k => parts[k]).join("")}<p class="more"><a class="btn" href="index.html#projects">Back to projects ${ic("arrow-right")}</a></p></div>`;
  wireEmbeds(); wirePeeks();
}

/* ---------- image previews on documents: hover with a mouse, or tap "Preview images" ---------- */
function wirePeeks() {
  document.querySelectorAll(".peek").forEach(peek => {
    const slot = peek.closest(".doc-slot"), btn = slot.querySelector(".peek-btn"), shots = peek.querySelectorAll("img");
    let timer, n = 0;
    const show = open => {
      slot.classList.toggle("peeking", open);
      btn.setAttribute("aria-expanded", open);
      btn.textContent = open ? "Hide project" : "Preview project";
      clearInterval(timer);
      if (open) timer = setInterval(() => {
        shots[n].classList.remove("on");
        n = (n + 1) % shots.length;
        shots[n].classList.add("on");
      }, 2000);
    };
    slot.onpointerenter = e => { if (e.pointerType === "mouse") show(true); };
    slot.onpointerleave = e => { if (e.pointerType === "mouse") show(false); };
    btn.onclick = () => show(!slot.classList.contains("peeking"));
  });
}

/* ---------- DOCUMENTS PAGE ---------- */
function documents() {
  $("#app").innerHTML = `<section id="documents" class="wrap">${head("Design documents: GDDs, LDDs, and game breakdowns", "Read here or download")}
    ${DOC_GROUPS.map(([t, type, note]) => { const ds = DOCUMENTS.filter(d => d.type === type); return `<div class="group"><h3 class="group-title">${t}</h3>${ds.length ? ds.map(docRow).join("") : `<p class="meta">${note}</p>`}</div>`; }).join("")}</section>`;
  wireEmbeds();
  wirePeeks();
}

/* ---------- GAMES PAGE ---------- */
function games() {
  const by = g => PROJECTS.filter(p => p.group === g);
  $("#app").innerHTML = `<section class="wrap">${head("Games and systems I've designed", "Released titles, major projects, and systems")}
    ${projGroup("Released / In development", by("steam"), 2, "Released titles are on the way.")}
    ${projGroup("Major projects", by("major"), 3, "Projects are on the way.")}
    ${projGroup("Systems I've developed", by("system"), 3, "Systems are on the way.")}</section>`;
}

try {
  shell();
  ({ home, project, games, documents })[PAGE]();
  reveal();
} catch (err) {
  console.error(err);
  $("#app").innerHTML = `<section class="wrap"><p class="meta">Something went wrong: ${esc(err.message)}.<br>Make sure every file in /js and /data was uploaded from the latest zip, then hard refresh (Ctrl+Shift+R).</p></section>`;
}
