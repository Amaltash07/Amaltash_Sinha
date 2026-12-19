/* One script drives every page. The page type comes from <body data-page="...">.
   To change content, edit the files in /data. You should not need to edit this file. */
const P = window.PROFILE, $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PAGE = document.body.dataset.page;

/* ---------- one icon set, one stroke weight ---------- */
const ICONS = { "arrow-right": "M5 12h14M13 6l6 6-6 6", "arrow-down": "M12 5v14M6 13l6 6 6-6", "arrow-up": "M12 19V5M6 11l6-6 6 6", "arrow-up-right": "M7 17L17 7M8 7h9v9",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14", chevron: "M6 9l6 6 6-6", copy: "M9 9h11v11H9zM5 15V4h11", check: "M5 12.5l4.5 4.5L19 7" };
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const img = (src, alt) => src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onload="this.classList.add('ld')" onerror="this.closest('.thumb')&&this.closest('.thumb').classList.add('err')">` : "";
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
        <div class="dd-menu"><a href="games.html">Games</a><a href="${home}#documents">GDD / LDD</a></div></div>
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
  return `<article class="card gcard">${cover ? `<a class="thumb" href="${url}" aria-label="${esc(p.title)} case study">${img(cover, p.title)}</a>` : ""}
  <div class="body"><p class="meta">${esc(p.kind)} · ${esc(p.year)}</p><h3><a href="${url}">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p>
  ${facts.length ? `<dl class="gfacts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
  ${full && (p.points || []).length ? `<ul class="gpoints">${p.points.map(pointLI).join("")}</ul>` : ""}
  <div class="btns">${store ? `<a class="btn solid" href="${esc(store.url)}" target="_blank" rel="noreferrer">${esc(store.label)} ${ic("arrow-up-right")}</a>` : ""}<a class="btn" href="${url}">Case study ${ic("arrow-right")}</a></div></div></article>`;
};
const projGroup = (title, ps, cols, empty, full = true) => `<div class="group"><h3 class="group-title">${title}</h3>${ps.length ? `<div class="grid c${cols}">${ps.map(p => gameCard(p, full)).join("")}</div>` : `<p class="meta">${empty}</p>`}</div>`;

function docRow(d) {
  const g = gdoc(d);
  return `<div class="doc-slot"><div class="doc"><div><h3>${esc(d.title)}</h3><p class="meta">${esc(d.desc)}${d.status === "In progress" ? " · In progress" : ""}</p></div>
    <div class="btns">${g ? (g.embed ? `<button class="btn" data-embed="${esc(g.embed)}">Read now</button><a class="btn" href="${g.pdf}">Download PDF ${ic("download")}</a>` : "") +
    `<a class="btn" href="${g.view}" target="_blank" rel="noreferrer">${g.embed ? "Open" : "Open PDF"} ${ic("arrow-up-right")}</a>` : `<span class="meta">Coming soon</span>`}</div></div></div>`;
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
const HOME_FALLBACK = { "multiverse-legends": "released", "stack-out": "released", "wedding-of-the-dragons": "personal", "tag": "personal", "undefined-realm": "personal" };
const onHome = key => PROJECTS.filter(p => (p.home || HOME_FALLBACK[p.id]) === key);
const head = t => `<div class="sec-head"><h2>${t}</h2></div>`;

/* The actual product, front and centre: the featured game (first Steam title). Add a cover image to show a screenshot. */
function heroFeature() {
  const f = PROJECTS.find(p => p.group === "steam") || PROJECTS[0]; if (!f) return "";
  const src = P.heroImage || f.cover || (f.images || [])[0], store = storeOf(f), url = `project.html?id=${esc(f.id)}`;
  return `<figure class="hero-art${src ? "" : " noimg"}">${src ? `<a class="thumb" href="${url}" aria-label="${esc(f.title)} case study">${img(src, f.title)}</a>` : ""}
    <figcaption><h2><a href="${url}">${esc(f.title)}</a></h2><p>${esc(f.summary)}</p>
    <p class="meta">${esc([(f.roles || []).join(", "), real(f.engine) ? f.engine : ""].filter(Boolean).join(" · "))}</p>
    <div class="btns">${store ? `<a class="btn solid" href="${esc(store.url)}" target="_blank" rel="noreferrer">${esc(store.label)} ${ic("arrow-up-right")}</a>` : ""}<a class="btn" href="${url}">Case study ${ic("arrow-right")}</a></div></figcaption></figure>`;
}

/* ---------- HOME ---------- */
function home() {
  const links = P.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ${ic("arrow-up-right")}</a>`).join("");
  const stats = [[P.yearsExperience || "2+", "years in game design"], [PROJECTS.filter(p => p.group === "steam").length, "games on Steam"], [DOCUMENTS.length, "design documents"], [EXPERIENCE.length, "roles held"]];
  $("#app").innerHTML = `
  <section class="hero wrap" id="top"><div class="hero-copy">
    <h1>${esc(P.headline || "I design game feel, mechanics, and levels.")}</h1>
    <p class="intro">${esc(P.intro)}</p>
    <div class="actions"><a class="btn primary lg" href="mailto:${esc(P.email)}?subject=Role%20enquiry">Email me now ${ic("arrow-up-right")}</a><a class="btn ghost" href="#projects">See the games ${ic("arrow-down")}</a></div>
    <dl class="hero-meta"><div><dt>Focus</dt><dd>${esc(P.focus)}</dd></div><div><dt>Tools</dt><dd>${esc(P.tools)}</dd></div></dl></div>
    ${heroFeature()}</section>

  <section class="wrap" aria-label="At a glance"><dl class="stats">${stats.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl></section>

  <section id="projects" class="wrap">${head("Games and personal projects")}
    ${projGroup("Released / In development", onHome("released"), 2, "Released titles are on the way.", false)}
    ${projGroup("Personal projects", onHome("personal"), 3, "Personal projects are on the way.", false)}
    <p class="more"><a class="btn" href="games.html">See all games and systems ${ic("arrow-right")}</a></p></section>

  <section id="documents" class="wrap">${head("Design documents: GDDs, LDDs, and game breakdowns")}
    ${DOC_GROUPS.map(([t, type, note]) => { const ds = DOCUMENTS.filter(d => d.type === type); return `<div class="group"><h3 class="group-title">${t}</h3>${ds.length ? ds.map(docRow).join("") : `<p class="meta">${note}</p>`}</div>`; }).join("")}</section>

  <section id="about" class="wrap">${head("A game designer focused on feel and mechanics")}<div class="about">
    <div class="bio">${P.bio.map((t, i) => `<p class="${i ? "" : "lead"}">${esc(t)}</p>`).join("")}
      ${P.education.map(e => `<p class="edu"><b>${esc(e.degree)}</b><br><span class="meta">${esc(e.school)} ${esc(e.year)}</span></p>`).join("")}</div>
    <div>${P.skills.map(s => `<div class="skill-row"><span class="label">${esc(s.group)}</span><div>${s.items.map(([n, l]) => `<span class="chip">${esc(n)}${l ? ` <small>${esc(l)}</small>` : ""}</span>`).join("")}</div></div>`).join("")}</div></div></section>

  <section id="sidequests" class="wrap">${head("Outside work: " + QUESTS.map(q => q.title).join(", "))}
    <div class="quests">${QUESTS.map(q => `<div class="quest"><h3>${esc(q.title)}</h3><p>${esc(q.text)}</p></div>`).join("")}</div></section>

  <section id="process" class="wrap">${head("How I take a level from idea to playtest")}
    <div class="steps">${P.process.map(([t, d], i) => `<div class="step"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></section>

  <section id="experience" class="wrap">${head("Work experience")}
    <div class="timeline">${EXPERIENCE.map(j => `<div class="tl-item"><div class="tl-date mono">${esc(j.dates)}</div><div class="tl-body">
      <h3>${esc(j.role)}</h3><p class="meta">${j.link ? `<a href="${esc(j.link)}" target="_blank" rel="noreferrer">${esc(j.company)}</a>` : esc(j.company)}</p>
      ${(j.points || []).length ? `<ul>${j.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${(j.tags || []).length ? `<p class="meta">${j.tags.map(esc).join(" · ")}</p>` : ""}</div></div>`).join("")}</div></section>

  <section id="contact" class="wrap">${head("Hiring a game or level designer? Email me.")}
    <div class="contact-grid"><div><p class="intro">I'm open to game design and level design roles right now. Write to me today and I will reply fast.</p>
      <a class="big-mail" href="mailto:${esc(P.email)}">${esc(P.email)}</a>
      <div class="actions"><button class="btn" id="copy" type="button">Copy email ${ic("copy")}</button><a class="btn" href="${esc(P.resume)}" target="_blank" rel="noreferrer">Résumé ${ic("download")}</a></div>
      <p class="links">${links}</p></div>
    <form id="cf"><input type="hidden" name="_subject" value="[Portfolio] New message"><input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off">
      <input name="name" placeholder="Your name" aria-label="Your name" required><input name="email" type="email" placeholder="Your email" aria-label="Your email" required>
      <textarea name="message" rows="5" placeholder="Your message" aria-label="Your message" required></textarea>
      <button class="btn primary" type="submit">Send it now ${ic("arrow-up-right")}</button><p id="cf-note" class="meta" role="status"></p></form></div></section>`;
  wireEmbeds();
  const cp = $("#copy"); cp.onclick = async () => {         // feedback: the button confirms the copy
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

/* ---------- PROJECT PAGE (project.html?id=...) ---------- */
function project() {
  const p = PROJECTS.find(x => x.id === new URLSearchParams(location.search).get("id"));
  if (!p) { $("#app").innerHTML = `<section class="wrap"><p class="meta">Project not found. <a href="index.html#projects">Back to projects</a></p></section>`; return; }
  document.title = `${p.title} — ${P.name}`;
  const imgs = p.images || [], shot = (s, i) => `<div class="thumb">${img(s, `${p.title} screenshot ${i + 1}`)}</div>`;
  const facts = [["Role", (p.roles || []).join(", ")], ["Engine", p.engine], ["Team", p.team], ["Duration", p.duration]].filter(([, v]) => real(v));
  const pd = (p.docs || []).map(id => DOCUMENTS.find(d => d.id === id)).filter(Boolean);
  const parts = {
    head: `<div class="p-hero wrap"><p class="meta">${esc(p.kind)} · ${esc(p.year)}</p><h1>${esc(p.title)}</h1><p class="intro">${esc(p.summary)}</p>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <div class="actions">${(p.links || []).filter(l => l.url).map((l, i) => `<a class="btn${i === 0 ? " primary lg" : ""}" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ${ic("arrow-up-right")}</a>`).join("")}</div></div>`,
    video: p.video ? `<iframe class="video" src="${esc(p.video)}" title="${esc(p.title)} video" allowfullscreen></iframe>` : "",
    text: `<div class="prose">${(p.points || []).length ? `<h3>What I did</h3><ul>${p.points.map(pointLI).join("")}</ul>` : ""}${(p.mechanics || []).length ? `<h3>Core mechanics</h3><ul>${p.mechanics.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}${[["The world", p.world], ["The problem", p.problem], ["What I built", p.solution], ["What I learned", p.learned]].filter(x => x[1]).map(([t, v]) => `<h3>${t}</h3><p>${esc(v)}</p>`).join("")}</div>`,
    gallery: imgs.length ? `<div class="shots">${imgs.map(shot).join("")}</div>` : "",
    story: imgs.map((s, i) => `<div class="story-block">${shot(s, i)}<div class="prose"><h3>${["The problem", "The solution", "What I learned"][i % 3]}</h3><p>${esc([p.problem, p.solution, p.learned][i % 3])}</p></div></div>`).join(""),
    docs: pd.length ? `<div class="sec-head"><h2>Design documents</h2></div>${pd.map(docRow).join("")}` : ""
  };
  const order = { gallery: ["video", "gallery", "text", "docs"], story: imgs.length ? ["video", "story", "docs"] : ["video", "text", "docs"], docs: ["text", "docs", "gallery", "video"] }[p.layout] || ["gallery", "text"];
  $("#app").innerHTML = parts.head + `<div class="wrap project-body">${order.map(k => parts[k]).join("")}<p class="more"><a class="btn" href="index.html#projects">Back to projects ${ic("arrow-right")}</a></p></div>`;
  wireEmbeds();
}

/* ---------- GAMES PAGE ---------- */
function games() {
  const by = g => PROJECTS.filter(p => p.group === g);
  $("#app").innerHTML = `<section class="wrap">${head("Games and systems I've designed")}
    ${projGroup("Released / In development", by("steam"), 2, "Released titles are on the way.")}
    ${projGroup("Major projects", by("major"), 3, "Projects are on the way.")}
    ${projGroup("Systems I've developed", by("system"), 3, "Systems are on the way.")}</section>`;
}

try {
  shell();
  ({ home, project, games })[PAGE]();
} catch (err) {
  console.error(err);
  $("#app").innerHTML = `<section class="wrap"><p class="meta">Something went wrong: ${esc(err.message)}.<br>Make sure every file in /js and /data was uploaded from the latest zip, then hard refresh (Ctrl+Shift+R).</p></section>`;
}
