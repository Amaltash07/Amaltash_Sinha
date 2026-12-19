/* One script drives every page. Page type comes from <body data-page="...">.
   Layout never needs editing to add content — edit files in /data instead. */
const P = window.PROFILE, $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ph = t => `<div class="ph">${esc(t)}</div>`;
const img = (src, alt, fallback = "Add image") => src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : ph(fallback);
const gdoc = d => d.url ? { view: d.url, pdf: d.url, embed: "" } : d.docId ? { view: `https://docs.google.com/document/d/${d.docId}/edit`, embed: `https://docs.google.com/document/d/${d.docId}/preview`, pdf: `https://docs.google.com/document/d/${d.docId}/export?format=pdf` } : null;
const ORN = "";
/* The 8 drives shown on the landing octagon. Optional: add  drives: [...]  (8 short names) to data/profile.js to change them. */
const DRIVES = (P.drives && P.drives.length === 8) ? P.drives : ["Epic Meaning", "Accomplishment", "Creativity", "Ownership", "Social Influence", "Scarcity", "Curiosity", "Loss & Avoidance"];
/* Octagon with 8 segments. labels=true draws the big landing version, false the small logo mark. */
function oct(labels) {
  const pt = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
  const f = ([x, y]) => x.toFixed(1) + "," + y.toFixed(1);
  const Ro = 270 / Math.cos(Math.PI / 8), Ri = 135 / Math.cos(Math.PI / 8);
  let s = "";
  for (let k = 0; k < 8; k++) {
    const c = -90 + 45 * k, a = c - 22.5, b = c + 22.5;
    s += `<polygon class="seg" points="${f(pt(Ri, a))} ${f(pt(Ro, a))} ${f(pt(Ro, b))} ${f(pt(Ri, b))}"/>`;
    if (labels) { const [x, y] = pt(202, c); s += `<text class="seg-num" x="${x.toFixed(1)}" y="${(y - 6).toFixed(1)}">${k + 1}</text><text class="seg-lab" x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}">${esc(DRIVES[k])}</text>`; }
  }
  return `<svg viewBox="-300 -300 600 600" aria-hidden="true">${s}</svg>`;
}


/* ---------- shared header / footer ---------- */
const BLUEPRINT = `<svg viewBox="0 0 480 540" role="img" aria-label="Top-down level blockout showing the player route, a landmark, a sightline, and an optional reward room">
<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path class="bp-gridline" d="M20 0H0V20"/></pattern>
<marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path class="bp-arrow" d="M0 0L8 4L0 8z"/></marker></defs>
<rect width="480" height="540" fill="url(#g)"/>
<g class="bp-room-g"><rect class="bp-room" x="50" y="390" width="110" height="90"/><rect class="bp-room" x="90" y="250" width="30" height="140"/>
<rect class="bp-room" x="60" y="130" width="220" height="120"/><rect class="bp-room" x="280" y="170" width="90" height="30"/><rect class="bp-room" x="370" y="110" width="80" height="110"/>
<rect class="bp-room" x="160" y="40" width="160" height="70"/><rect class="bp-room" x="230" y="110" width="20" height="20"/></g>
<polygon class="bp-sight" points="105,235 235,140 265,235"/>
<polyline class="route bp-route" pathLength="1" points="105,470 105,300 105,200 170,190 240,150 240,70" marker-end="url(#ar)"/>
<polyline class="bp-opt" points="240,190 330,185 410,165"/>
<circle class="bp-start" cx="105" cy="470" r="6"/><circle class="bp-ring" cx="170" cy="165" r="16"/><circle class="bp-dot" cx="170" cy="165" r="4"/>
<g class="bp-text"><text x="58" y="408">START</text><text x="66" y="148">HUB</text><text class="hi" x="192" y="162">LANDMARK</text>
<text x="378" y="130">OPTIONAL</text><text x="378" y="147">REWARD</text><text x="172" y="62">GOAL</text><text class="acc" x="118" y="292">SIGHTLINE</text>
<text x="20" y="28">LEVEL BLOCKOUT</text><text x="350" y="28">PORTFOLIO 2026</text><text x="20" y="518">DESIGN WITH INTENT</text></g></svg>`;

function shell() {
  const home = document.body.dataset.page === "home" ? "" : "index.html";
  $("#header").outerHTML = `<header class="site-header"><div class="wrap bar">
    <a class="brand" href="index.html"><span class="brand-name">${esc(P.name)}</span><span class="brand-mark">${oct(false)}</span></a>
    <button class="menu-btn" aria-expanded="false">Menu +</button>
    <nav aria-label="Main"><a href="${home}#projects">Projects</a>
    <div class="dd"><button class="dd-btn" type="button" aria-expanded="false" aria-haspopup="true">Portfolio <span aria-hidden="true">▾</span></button>
      <div class="dd-menu"><a href="games.html">Games</a><a href="${home}#documents">GDD / LDD</a></div></div>
    <a href="${home}#about">About</a><a href="${home}#experience">Experience</a><a href="${home}#contact" class="nav-cta">Contact ↗</a></nav></div></header>`;
  $("#footer").outerHTML = `<footer class="footer wrap"><span>${esc(P.name)}. ${esc(P.title)}</span><a href="#top">Back to top ↑</a></footer>`;
  const b = $(".menu-btn"), n = $("nav");
  b.onclick = () => b.setAttribute("aria-expanded", n.classList.toggle("open"));
  n.onclick = e => { if (e.target.closest("a")) n.classList.remove("open"); };
  const dd = $(".dd"), db = $(".dd-btn");
  const setDD = on => { dd.classList.toggle("open", on); db.setAttribute("aria-expanded", on); };
  db.onclick = e => { e.stopPropagation(); setDD(!dd.classList.contains("open")); };
  document.addEventListener("click", () => setDD(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setDD(false); });
}

/* ---------- reusable pieces ---------- */
const projectCard = p => `<a class="card" href="project.html?id=${esc(p.id)}">
  <div class="thumb">${img(p.cover || p.images[0], p.title, "Add cover image")}</div>
  <div class="body"><span class="meta tag">${esc(p.kind)} · ${esc(p.year)}</span><h3>${esc(p.title)}</h3>
  <p>${esc(p.summary)}</p><span class="meta">${esc(p.roles.join(" / "))} · ${esc(p.engine)}</span></div></a>`;

/* One rich card used on BOTH the home page and the Games page, so they always match. */
const pointLI = s => { const i = s.indexOf(": "); return i > 0 ? `<li><b>${esc(s.slice(0, i))}:</b> ${esc(s.slice(i + 2))}</li>` : `<li>${esc(s)}</li>`; };
const gameCard = p => {
  const url = `project.html?id=${esc(p.id)}`, store = (p.links || []).find(l => l.url);
  const facts = [["Role", (p.roles || []).join(", ")], ["Engine", p.engine], ["Team", p.team], ["Duration", p.duration]].filter(([, v]) => v && !String(v).startsWith("Add"));
  return `<article class="card gcard"><a class="thumb" href="${url}" aria-label="${esc(p.title)} case study">${img(p.cover || p.images[0], p.title, "Add cover image")}</a>
  <div class="body"><span class="meta tag">${esc(p.kind)} · ${esc(p.year)}</span>
  <h3><a href="${url}">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p>
  ${facts.length ? `<dl class="gfacts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
  ${(p.points || []).length ? `<ul class="gpoints">${p.points.map(pointLI).join("")}</ul>` : ""}
  <div class="btns">${store ? `<a class="btn primary" href="${esc(store.url)}" target="_blank" rel="noreferrer">${esc(store.label)} ↗</a>` : ""}<a class="btn" href="${url}">Case study →</a></div></div></article>`;
};

function docRow(d) {
  const g = gdoc(d), ok = d.status === "Complete";
  return `<div><div class="doc">
    <div><span class="tag meta">${esc(d.type)}</span> <span class="status ${ok ? "ok" : ""}">${esc(d.status)}</span>
    <h3 style="font-size:1.05rem;margin:.2rem 0">${esc(d.title)}</h3><span class="meta">${esc(d.desc)}</span></div>
    <div class="btns">${g ? `${g.embed ? `<button class="btn" data-embed="${esc(g.embed)}">Read now</button><a class="btn" href="${g.pdf}">Download PDF</a>` : ""}
    <a class="btn" href="${g.view}" target="_blank" rel="noreferrer">${g.embed ? "Open" : "Open PDF"}</a>` : `<span class="meta">Coming soon</span>`}</div></div></div>`;
}
function wireEmbeds(root = document) {
  root.querySelectorAll("[data-embed]").forEach(b => b.onclick = () => {
    const slot = b.closest(".doc").parentElement, open = slot.querySelector(".embed");
    if (open) { open.remove(); b.textContent = "Read now"; return; }
    slot.insertAdjacentHTML("beforeend", `<iframe class="embed" src="${b.dataset.embed}" title="Document viewer"></iframe>`);
    b.textContent = "Close";
  });
}

/* ---------- HOME ---------- */
const DOC_GROUPS = [["Game Breakdowns", "Breakdown", "Breakdowns are on the way."], ["Game Design Documents", "GDD", "GDDs are on the way."], ["Level Design Documents", "LDD", "LDDs are on the way."]];
/* Home page groups. A project's  home: "released" | "personal"  (in data/projects.js) decides where it appears; no home = not shown on the home page. */
const HOME_FALLBACK = { "multiverse-legends": "released", "stack-out": "released", "wedding-of-the-dragons": "personal", "tag": "personal", "undefined-realm": "personal" };
const homeGroup = (title, key, cols, note) => {
  const ps = PROJECTS.filter(p => (p.home || HOME_FALLBACK[p.id]) === key);
  return `<div class="doc-group"><div class="group-head"><h3>${title}</h3><span class="meta">${ps.length || "Coming soon"}</span></div>${
    ps.length ? `<div class="grid flat c${cols}">${ps.map(gameCard).join("")}</div>` : `<div class="empty">${note}</div>`}</div>`;
};
/* Side quests. Optional: add  sideQuests: [{title:"...", text:"..."}]  to data/profile.js to change them. */
const QUESTS = (P.sideQuests && P.sideQuests.length) ? P.sideQuests : [
  { title: "Dungeon Master", text: "I run tabletop campaigns and write the stories behind the worlds my players explore." },
  { title: "Football", text: "I play football. Reading space, timing, and teamwork on the pitch feeds how I think about movement and flow in a level." },
  { title: "Storyteller", text: "I build characters, conflicts, and worlds, then let players discover them in their own order." }
];
const head = (t, note = "") => `<div class="sec-head"><h2>${t}</h2><span class="meta">${esc(note)}</span></div>`;
function home() {
  const links = P.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ↗</a>`).join("");
  $("#app").innerHTML = `
  <section class="hero wrap" id="top"><div class="hero-copy">
    <p class="label"><i class="dot"></i>${esc(P.subtitle)}</p>
    <h1>${esc(P.heroLine)} <em>${esc(P.heroAccent)}</em></h1>
    <p class="intro">${esc(P.intro)}</p>
    <div class="actions"><a class="btn primary" href="#projects">See the work now ↘</a><a class="btn ghost" href="#contact">Let's talk now ↗</a></div>
    <div class="hero-meta"><div><span class="label">Focus</span>${esc(P.focus)}</div><div><span class="label">Tools</span>${esc(P.tools)}</div></div>
  </div><figure class="hero-art">${P.heroImage ? `<img src="${esc(P.heroImage)}" alt="Featured level">` : BLUEPRINT}</figure></section>

  <section class="wrap stats" aria-label="At a glance">
    ${[[P.yearsExperience || "2+", "years in game design"], [PROJECTS.filter(p => p.group === "steam").length, "titles on Steam"], [DOCUMENTS.length, "design documents"], [EXPERIENCE.length, "roles held"]]
      .map(([n, l]) => `<div class="stat"><strong>${esc(n)}</strong><span class="meta">${esc(l)}</span></div>`).join("")}</section>

  <section id="projects" class="wrap">${head("Built with <em>purpose.</em>", "Selected work")}
    ${homeGroup("Released / In development", "released", 2, "Released titles are on the way.")}
    ${homeGroup("Personal projects", "personal", 3, "Personal projects are on the way.")}
    <p style="text-align:center"><a class="btn" href="games.html">Browse all games</a></p></section>

  <section id="documents" class="wrap">${head("Design <em>documents.</em>", "GDD / LDD. Read now or download.")}${DOC_GROUPS.map(([title, type, note]) => { const ds = DOCUMENTS.filter(d => d.type === type);
      return `<div class="doc-group"><div class="group-head"><h3>${title}</h3><span class="meta">${ds.length ? ds.length + (ds.length > 1 ? " documents" : " document") : "Coming soon"}</span></div>${ds.length ? ds.map(docRow).join("") : `<div class="empty">${note}</div>`}</div>`; }).join("")}</section>

  <section id="about" class="wrap">${head("The <em>designer.</em>", "About")}<div class="about">
    <div class="bio"><blockquote class="pullquote"><p>“${esc(P.quote || P.tagline)}”</p></blockquote>${P.bio.map((t, i) => `<p class="${i ? "" : "lead"}">${esc(t)}</p>`).join("")}
      ${P.education.map(e => `<div class="edu"><span class="label">Education</span><strong>${esc(e.degree)}</strong><br><span class="meta">${esc(e.school)} ${esc(e.year)}</span></div>`).join("")}</div>
    <div>${P.skills.map(s => `<div class="skill-row"><span class="label">${esc(s.group)}</span><div>${s.items.map(([n, l]) => `<span class="chip">${esc(n)}${l ? ` <small>${esc(l)}</small>` : ""}</span>`).join("")}</div></div>`).join("")}</div></div></section>

  <section id="sidequests" class="wrap">${head("Side <em>quests.</em>", "Off the clock")}
    <div class="quests">${QUESTS.map((q, i) => `<div class="quest"><span class="label">Side quest 0${i + 1}</span><h3>${esc(q.title)}</h3><p>${esc(q.text)}</p></div>`).join("")}</div></section>

  <section id="process" class="wrap">${head("How I <em>work.</em>", "Process")}
    <div class="steps">${P.process.map(([t, d], i) => `<div class="step"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></section>

  <section id="experience" class="wrap">${head("Experience", "Newest first")}
    <div class="timeline">${EXPERIENCE.map(j => `<div class="tl-item"><div class="tl-date">${esc(j.dates)}</div><div class="tl-body">
      <h3>${esc(j.role)}</h3><span class="meta">${j.link ? `<a href="${esc(j.link)}" target="_blank" rel="noreferrer">${esc(j.company)} ↗</a>` : esc(j.company)}</span>
      ${(j.points || []).length ? `<ul>${j.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${(j.tags || []).length ? `<div class="tl-tags">${j.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}</div></div>`).join("")}</div></section>

  <section id="contact" class="wrap contact">${head("Have a world to <em>build?</em>", "Contact")}
    <div class="contact-grid"><div><p class="intro">Open to game design and level design roles right now. Write to me today and I will reply fast.</p>
    <a class="big-mail" href="mailto:${esc(P.email)}">${esc(P.email)} ↗</a><p class="links">${links}</p>
    <a class="btn ghost" href="${esc(P.resume)}">Get my résumé now ↓</a></div>
    <form id="cf">
      <input type="hidden" name="_subject" value="[Portfolio] New message">
      <input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off">
      <input name="name" placeholder="Your name" aria-label="Your name" required><input name="email" type="email" placeholder="Your email" aria-label="Your email" required>
      <textarea name="message" rows="5" placeholder="Your message" aria-label="Your message" required></textarea>
      <button class="btn primary" type="submit">Send it now ↗</button><p id="cf-note" class="meta" role="status"></p></form></div></section>`;

  wireEmbeds();
  const form = $("#cf");
  form.onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(form), btn = form.querySelector("button"), note = $("#cf-note");
    if (!P.formAction) {   // fallback: opens the visitor's email app
      location.href = `mailto:${P.email}?subject=${encodeURIComponent("Portfolio message from " + f.get("name"))}&body=${encodeURIComponent(f.get("message") + "\n\n" + f.get("email"))}`;
      return;
    }
    btn.disabled = true; btn.textContent = "Sending...";
    try {
      const r = await fetch(P.formAction, { method: "POST", body: f, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error("failed");
      form.reset(); note.textContent = "Message sent. Thank you, I'll reply soon.";
    } catch (err) {
      note.textContent = "Could not send. Please email me directly at " + P.email;
    }
    btn.disabled = false; btn.textContent = "Send it now ↗";
  };
}

/* ---------- PROJECT PAGE (project.html?id=...) ---------- */
function project() {
  const p = PROJECTS.find(x => x.id === new URLSearchParams(location.search).get("id"));
  if (!p) { $("#app").innerHTML = `<section><div class="wrap empty">Project not found. <a class="tag" href="index.html#projects">Back to projects</a></div></section>`; return; }
  document.title = `${p.title} — ${P.name}`;
  const shot = (s, i) => `<div class="thumb">${img(s, `${p.title} screenshot ${i + 1}`)}</div>`;
  const imgs = p.images.length ? p.images : [""];
  const parts = {
    head: `<div class="p-hero wrap"><span class="tag meta">${esc(p.kind)} · ${esc(p.year)}</span><h1>${esc(p.title)}</h1>
      <p class="meta" >${esc(p.summary)}</p>
      <div class="facts"><div><small>ROLE</small>${esc(p.roles.join(", "))}</div><div><small>ENGINE</small>${esc(p.engine)}</div>
      <div><small>TEAM</small>${esc(p.team)}</div><div><small>DURATION</small>${esc(p.duration)}</div></div>
      ${p.links.filter(l => l.url).map((l, i) => `<a class="btn${i === 0 ? " primary" : ""}" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ↗</a>`).join("")}</div>`,
    video: p.video ? `<iframe class="video" src="${esc(p.video)}" title="${esc(p.title)} video" allowfullscreen></iframe>` : "",
    text: `<div class="prose">${(p.mechanics || []).length ? `<h3>Core mechanics</h3><ul>${p.mechanics.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}${(p.points || []).length ? `<h3>What I did</h3><ul>${p.points.map(pointLI).join("")}</ul>` : ""}${[["The world", p.world], ["The problem", p.problem], ["What I built", p.solution], ["What I learned", p.learned]].filter(x => x[1]).map(([t, v]) => `<h3>${t}</h3><p>${esc(v)}</p>`).join("")}</div>`,
    gallery: `<div class="shots g2">${imgs.map(shot).join("")}</div>`,
    story: imgs.map((s, i) => `<div class="story-block">${shot(s, i)}<div class="prose" style="margin:0"><h3>${["The problem", "The solution", "What I learned"][i % 3]}</h3><p>${esc([p.problem, p.solution, p.learned][i % 3])}</p></div></div>`).join(""),
    docs: `<div class="sec-title" style="margin-top:3rem"><h2>Documentation</h2></div>${(p.docs || []).map(id => DOCUMENTS.find(d => d.id === id)).filter(Boolean).map(docRow).join("") || `<div class="empty">Add document ids to this project's "docs" list.</div>`}`
  };
  const order = { gallery: ["video", "gallery", "text", "docs"], story: ["video", "story", "docs"], docs: ["text", "docs", "gallery", "video"] }[p.layout] || ["gallery", "text"];
  $("#app").innerHTML = parts.head + `<div class="wrap" style="padding-bottom:4rem">${order.map(k => parts[k]).join("")}
    <p style="text-align:center"><a class="btn" href="index.html#projects">Back to projects</a></p></div>`;
  wireEmbeds();
}

/* ---------- GAMES PAGE ---------- */
function games() {
  // [title, group name in projects.js, empty message, number of columns]
  const groups = [
    ["Released / In development",      "steam",  "Steam releases are on the way.", 2],
    ["Major projects",         "major",  "Projects are on the way.",       3],
    ["Systems I've developed", "system", "Systems are on the way.",        3]
  ];
  $("#app").innerHTML = `<section class="wrap">${head("Games &amp; <em>systems.</em>", "Released titles, major projects, and systems")}` +
    groups.map(([t, g, note, cols]) => {
      const ps = PROJECTS.filter(p => p.group === g);
      return `<div class="doc-group"><div class="group-head"><h3>${t}</h3><span class="meta">${ps.length || "Coming soon"}</span></div>${
        ps.length ? `<div class="grid flat c${cols}">${ps.map(gameCard).join("")}</div>` : `<div class="empty">${note}</div>`
      }</div>`;
    }).join("") + `</section>`;
}

/* fade each section in as ONE group (never child by child, so overlaps never show through) */
function reveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .06 });
  document.querySelectorAll("main section:not(.hero)").forEach(s => { s.classList.add("reveal"); io.observe(s); });
}

try {
  shell();
  ({ home, project, games })[document.body.dataset.page]();
  reveal();
} catch (err) {
  console.error(err);
  $("#app").innerHTML = `<section class="wrap"><div class="empty">Something went wrong: ${esc(err.message)}.<br>Make sure every file in /js and /data was uploaded from the latest zip, then hard refresh (Ctrl+Shift+R).</div></section>`;
}
