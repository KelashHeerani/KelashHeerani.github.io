/* =========================================================================
   EDIT YOUR PORTFOLIO HERE
   Everything on the page comes from this block. Replace the placeholder
   projects, skills and links with your own, then set DRAFT to false to
   remove the "placeholder" labels.
   ========================================================================= */

const DRAFT = false;

const NAME = "Kelash";   // the intro spells this, then turns it into PORTFOLIO
const ROLES = ["Machine Learning Engineer", "Data Scientist", "Full-Stack Developer"];
const STATUS = "Available for internships";   // "" hides it

const CONTACT = {
  email: "heeranikelash1@gmail.com",
  github: "https://github.com/KelashHeerani",
  linkedin: "https://www.linkedin.com/in/kelash-heerani/",
  cv: "",   // e.g. "kelash-heerani-cv.pdf"
};

const DOMAINS = {
  ai: "AI / Machine Learning",
  data: "Data Science",
  fullstack: "Full-Stack Development",
};

/* Six projects, two per area. Each one is shown on its own planet.
   planet:  mars | venus | earth | neptune | jupiter | saturn
   preview: chat | hand | bars | line | editor | queue  (live demo inside the planet) */
const PROJECTS = [
  {
    id: "lecture-lens", name: "Lecture Lens", domain: "ai", planet: "mars", preview: "chat",
    line: "Answers questions from a course's own slides and lecture recordings, with a citation for every answer.",
    summary: "A study assistant that indexes a course's slides and lecture audio, then answers questions using only that material and links each answer to the slide it came from.",
    steps: [
      ["Data", "PDF slides are parsed and lecture audio is transcribed with Whisper, then split into chunks and embedded."],
      ["Model", "Retrieval-augmented generation: FAISS finds the relevant chunks and the LLM answers strictly from them."],
      ["Product", "A FastAPI service with a React chat interface, one workspace per course and clickable citations."],
    ],
    stack: ["Python", "Whisper", "FAISS", "LangChain", "FastAPI", "React"],
    links: { code: "https://github.com/KelashHeerani", demo: "" },
  },
  {
    id: "signspeak", name: "SignSpeak", domain: "ai", planet: "venus", preview: "hand",
    line: "Recognises the sign-language alphabet from a webcam, in real time and entirely in the browser.",
    summary: "Real-time fingerspelling recognition that runs on the user's device. Video never leaves the browser, so it works offline and keeps footage private.",
    steps: [
      ["Data", "Hand-landmark samples captured with MediaPipe and normalised for hand size, position and rotation."],
      ["Model", "A compact classifier trained in PyTorch and exported to ONNX for fast in-browser inference."],
      ["Product", "A web app that spells words as you sign, with a practice mode that checks each letter."],
    ],
    stack: ["Python", "MediaPipe", "PyTorch", "ONNX Runtime Web", "JavaScript"],
    links: { code: "https://github.com/KelashHeerani", demo: "" },
  },
  {
    id: "canteen-forecast", name: "Canteen Forecast", domain: "data", planet: "earth", preview: "bars",
    line: "Forecasts daily meal demand for a campus canteen so the kitchen prepares less food that goes to waste.",
    summary: "A demand forecast for each dish on the menu, built from sales history, the academic calendar and the weather, and delivered as a dashboard the kitchen checks each evening.",
    steps: [
      ["Data", "Sales history cleaned and joined with the academic calendar, weather and exam dates in pandas."],
      ["Model", "Seasonal baselines, Prophet and gradient-boosted trees compared by back-testing on held-out weeks."],
      ["Product", "A Streamlit dashboard with tomorrow's forecast per dish and the factors behind it."],
    ],
    stack: ["Python", "pandas", "scikit-learn", "XGBoost", "Prophet", "Streamlit"],
    links: { code: "https://github.com/KelashHeerani", demo: "" },
  },
  {
    id: "aircast", name: "AirCast", domain: "data", planet: "neptune", preview: "line",
    line: "Forecasts PM2.5 air quality 48 hours ahead from public sensor and weather data.",
    summary: "Hourly air-quality forecasts for the next two days, with uncertainty bands and plain-language guidance on what the numbers mean for outdoor plans.",
    steps: [
      ["Data", "An hourly ingestion job collects sensor readings and weather, fills gaps and stores them in PostgreSQL."],
      ["Model", "An LSTM evaluated against a gradient-boosting baseline, with SHAP explaining each forecast."],
      ["Product", "A map dashboard with hourly forecasts per neighbourhood and health guidance."],
    ],
    stack: ["Python", "PostgreSQL", "PyTorch", "SHAP", "Plotly", "Docker"],
    links: { code: "https://github.com/KelashHeerani", demo: "" },
  },
  {
    id: "devboard", name: "DevBoard", domain: "fullstack", planet: "jupiter", preview: "editor",
    line: "A real-time board where a team writes, runs and reviews code snippets together.",
    summary: "A shared, live code board: teammates see each other's cursors, edits merge instead of overwriting, and any line can carry a review thread.",
    steps: [
      ["Backend", "Next.js API routes over PostgreSQL with Prisma migrations and GitHub sign-in."],
      ["Real-time", "WebSocket presence and live cursors; simultaneous edits are merged, not overwritten."],
      ["Interface", "A syntax-highlighted editor, sandboxed snippet runs and comment threads on any line."],
    ],
    stack: ["TypeScript", "Next.js", "PostgreSQL", "Prisma", "WebSockets"],
    links: { code: "https://github.com/KelashHeerani", demo: "" },
  },
  {
    id: "queueless", name: "QueueLess", domain: "fullstack", planet: "saturn", preview: "queue",
    line: "A clinic queue system: patients take a number from their phone and get a text when it is nearly their turn.",
    summary: "Replaces the crowded waiting room with a live queue. Reception calls the next patient from a dashboard, and patients wait wherever they like until their phone tells them to come in.",
    steps: [
      ["Backend", "A Node.js and Express REST API on MongoDB with separate roles for reception and doctors."],
      ["Real-time", "Socket.IO pushes each patient's position live; an SMS goes out two places before their turn."],
      ["Interface", "A mobile-first React app for patients and a reception dashboard for calling the next person."],
    ],
    stack: ["React", "Node.js", "Express", "MongoDB", "Socket.IO"],
    links: { code: "https://github.com/KelashHeerani", demo: "" },
  },
];

const SKILLS = [
  { domain: "ai", title: "Machine learning", items: ["PyTorch", "TensorFlow", "scikit-learn", "Transformers", "LangChain", "RAG & FAISS", "OpenCV", "LLM APIs"] },
  { domain: "data", title: "Data science", items: ["Python", "pandas", "NumPy", "SQL", "Statistics", "Forecasting", "Plotly", "Streamlit"] },
  { domain: "fullstack", title: "Full-stack", items: ["TypeScript", "React", "Next.js", "Node.js", "FastAPI", "MongoDB", "Docker", "Git"] },
  { domain: "core", title: "Foundations", items: ["Algorithms", "Data structures", "OOP", "Databases", "Networks", "Linear algebra"] },
];

const ABOUT = {
  text: [
    "I'm Kelash Heerani, a computer science student who enjoys the full path from a messy dataset to a product people use.",
    "Most of my projects start as a question, become a model, and end up as a web application, so I work across every layer: cleaning data, training and evaluating models, and building the backend and interface around them.",
  ],
  facts: [
    ["Education", "BS Computer Science"],
    ["Focus", "Machine learning, data science, full-stack development"],
    ["Looking for", "Internships and junior roles"],
  ],
};

/* ========================================================================= */

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const draftTag = () => (DRAFT ? '<span class="draft" title="Placeholder content: replace with your own">Placeholder</span>' : "");
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* unavailable */ } },
  sget(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset(k, v) { try { sessionStorage.setItem(k, v); } catch { /* unavailable */ } },
};
const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  hash: '<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
};
const icon = (name, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

/* ======================= starfield ======================= */
function starfield() {
  const cv = $("#space"), ctx = cv.getContext("2d");
  let W = 0, H = 0, stars = [], mx = 0, my = 0, raf = 0;
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.round((W * H) / 3200) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() ** 2.2, tw: Math.random() * 6.3, sp: 0.5 + Math.random() * 1.4 }));
  };
  const draw = (t) => {
    raf = 0;
    const light = document.documentElement.dataset.theme === "light";
    ctx.clearRect(0, 0, W, H);
    const sy = scrollY * 0.04;
    for (const s of stars) {
      const depth = 0.25 + s.z * 0.75;
      const x = s.x + mx * depth * 12;
      let y = s.y - sy * depth * 4 + my * depth * 8;
      y = ((y % H) + H) % H;
      const tw = reduceMotion() ? 1 : 0.7 + 0.3 * Math.sin(s.tw + (t / 1000) * s.sp);
      ctx.globalAlpha = (light ? 0.22 + s.z * 0.35 : 0.3 + s.z * 0.6) * tw;
      ctx.fillStyle = light ? "#20232d" : "#e9ecf7";
      ctx.beginPath(); ctx.arc(x, y, 0.35 + s.z * 1.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduceMotion()) raf = requestAnimationFrame(draw);
  };
  addEventListener("resize", () => { resize(); if (!raf) draw(performance.now()); });
  addEventListener("pointermove", (e) => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) raf = requestAnimationFrame(draw); });
  resize(); draw(performance.now());
  return { redraw: () => { if (!raf) draw(performance.now()); } };
}

/* ======================= intro ======================= */
function loadImage(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
function intro() {
  const el = $("#loader");
  const done = () => {
    el.classList.add("is-out");
    document.documentElement.classList.remove("is-loading");
    setTimeout(() => el.remove(), 900);
    startHomeMotion();
  };
  if (store.sget("kh-intro") || reduceMotion()) { el.remove(); startHomeMotion(); return; }
  store.sset("kh-intro", "1");
  document.documentElement.classList.add("is-loading");

  const cv = $(".loader-canvas", el), ctx = cv.getContext("2d");
  const word = $("[data-word]", el), sub = $(".loader-sub", el);
  let W, H, cancelled = false, raf = 0;
  const D = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const setLetters = (text) => { word.innerHTML = [...text].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join(""); return $$("span", word); };
  const portraitP = loadImage(window.PLANET_TEX?.["portrait-sample"] || "assets/kelash-bw.webp");

  const sampleText = (text) => {
    const o = document.createElement("canvas"); o.width = W; o.height = H;
    const c = o.getContext("2d");
    const r = word.getBoundingClientRect(), fs = parseFloat(getComputedStyle(word).fontSize);
    c.font = `500 ${fs}px "Bodoni Moda", serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff";
    c.fillText(text, r.left + r.width / 2, r.top + r.height / 2);
    const d = c.getImageData(0, 0, W, H).data, pts = [], step = W < 700 ? 3 : 4;
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    return pts.length ? pts : [[W / 2, H / 2]];
  };
  const samplePortrait = (img) => {
    const o = document.createElement("canvas"); o.width = W; o.height = H;
    const c = o.getContext("2d");
    let d;
    try {
      if (!img) throw 0;
      const h = H * 0.8, w = h * (img.naturalWidth / img.naturalHeight);
      c.filter = "contrast(1.3)";
      c.drawImage(img, W / 2 - w / 2, H * 0.06, w, h);
      d = c.getImageData(0, 0, W, H).data;
    } catch {
      c.clearRect(0, 0, W, H); c.filter = "none";
      const R = Math.min(W, H) * 0.22; c.fillStyle = "#fff"; c.beginPath(); c.arc(W / 2, H * 0.45, R, 0, Math.PI * 2); c.fill();
      d = c.getImageData(0, 0, W, H).data;
    }
    const pts = [], step = W < 700 ? 4 : 5;
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      const k = (y * W + x) * 4, a = d[k + 3] / 255, v = (d[k] / 255) * a;
      if (a > 0.5 && Math.random() < v * 0.9 + 0.05) pts.push([x + (Math.random() - 0.5) * 2, y + (Math.random() - 0.5) * 2, 0.3 + v * 0.75]);
    }
    return pts.length ? pts : [[W / 2, H / 2, 1]];
  };

  let parts = [];
  const render = () => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#fff"; for (const p of parts) { ctx.globalAlpha = p.a; ctx.fillRect(p.x, p.y, p.s, p.s); } ctx.globalAlpha = 1; };
  const animate = (dur, step) => new Promise((res) => {
    const t0 = performance.now();
    const tick = (t) => { if (cancelled) return res(); const k = Math.min(1, (t - t0) / dur); step(k); render(); if (k < 1) raf = requestAnimationFrame(tick); else res(); };
    raf = requestAnimationFrame(tick);
  });
  const easeIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const finish = () => { if (cancelled) return; cancelled = true; cancelAnimationFrame(raf); done(); };
  $(".loader-skip", el).addEventListener("click", finish);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !cancelled) finish(); });

  (async () => {
    await document.fonts.ready.catch(() => {});
    await wait(500);
    if (cancelled) return;
    el.classList.add("is-name");
    setLetters(NAME.toUpperCase());
    await wait(1700);
    if (cancelled) return;
    const target = "PORTFOLIO", from = NAME.toUpperCase();
    const spans = setLetters(target);
    spans.forEach((s, i) => { s.textContent = from[i] || ""; s.classList.add("is-still"); });
    const t0 = performance.now();
    await new Promise((res) => {
      const tick = (t) => {
        if (cancelled) return res();
        const k = (t - t0) / 1100;
        spans.forEach((s, i) => {
          const at = (i / spans.length) * 0.6;
          if (k > at + 0.35) { if (s.textContent !== target[i]) { s.textContent = target[i]; s.classList.add("is-set"); } }
          else if (k > at) s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
        });
        if (k < 1) requestAnimationFrame(tick); else res();
      };
      requestAnimationFrame(tick);
    });
    if (cancelled) return;
    await wait(450);
    const textPts = sampleText(target), portPts = samplePortrait(await portraitP);
    const N = Math.min(9000, Math.max(textPts.length, portPts.length));
    parts = Array.from({ length: N }, (_, i) => {
      const s = textPts[i % textPts.length], e = portPts[i % portPts.length];
      const ang = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 7;
      return { sx: s[0], sy: s[1], x: s[0], y: s[1], ex: e[0], ey: e[1], ea: e[2], a: i < textPts.length ? 1 : 0, s: 1.6, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, bx: 0, by: 0 };
    });
    word.classList.add("is-gone");
    await animate(850, (k) => { for (const p of parts) { p.x = p.sx + p.vx * k * 40; p.y = p.sy + p.vy * k * 40; p.bx = p.x; p.by = p.y; p.a = Math.max(p.a, k * 0.6) * (1 - k * 0.2); } });
    if (cancelled) return;
    await animate(1500, (k) => { const e = easeIO(k); for (const p of parts) { p.x = p.bx + (p.ex - p.bx) * e; p.y = p.by + (p.ey - p.by) * e; p.a = 0.5 + (p.ea - 0.5) * e; p.s = 1.6 - 0.2 * e; } });
    if (cancelled) return;
    word.innerHTML = `<span class="final">PORTFOLIO</span>`;
    word.classList.remove("is-gone"); word.classList.add("is-final");
    sub.classList.add("is-in");
    await animate(1700, (k) => { for (const p of parts) p.x = p.ex + Math.sin(k * 6 + p.ey * 0.05) * 0.6; });
    finish();
  })();
}

/* ======================= theme ======================= */
function theme(stars) {
  const root = document.documentElement;
  const sync = () => {
    const dark = root.dataset.theme !== "light";
    $$("[data-theme-toggle]").forEach((b) => { b.setAttribute("aria-pressed", String(!dark)); b.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme"); });
    $("[data-theme-label]").textContent = dark ? "Light theme" : "Dark theme";
    $('meta[name="theme-color"]').setAttribute("content", dark ? "#05060b" : "#f3f2ee");
  };
  const flip = (e) => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    const apply = () => { root.dataset.theme = next; store.set("kh-theme", next); sync(); stars.redraw(); };
    const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!document.startViewTransition || reduceMotion()) { apply(); return; }
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  };
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", flip));
  sync();
}

/* ======================= home ======================= */
function home() {
  const st = $("[data-status]");
  if (STATUS) st.textContent = STATUS; else st.parentElement.remove();
  const role = $("[data-role]");
  role.textContent = ROLES[0];
  let i = 0;
  home.roles = () => {
    if (reduceMotion() || ROLES.length < 2) return;
    setInterval(() => {
      role.classList.add("is-out");
      setTimeout(() => { i = (i + 1) % ROLES.length; role.textContent = ROLES[i]; role.classList.remove("is-out"); }, 420);
    }, 3000);
  };
  /* keep the background video paused while it is off screen */
  const v = $(".home-video");
  if (reduceMotion()) { v.removeAttribute("autoplay"); v.pause(); }
  else new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe($("#home"));
}
function startHomeMotion() { document.documentElement.classList.add("is-ready"); home.roles?.(); }

/* ======================= skills ======================= */
function constellations() {
  if (window.renderSky) return window.renderSky(SKILLS, { draft: DRAFT ? draftTag() : "" });   // skills-sky.js
  const box = $("#constellations");
  box.innerHTML = SKILLS.map((g, gi) => {
    let seed = 31 + gi * 977;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const n = g.items.length, cols = 2;
    const pts = g.items.map((_, i) => {
      const row = Math.floor(i / cols), col = row % 2 ? cols - 1 - (i % cols) : i % cols;
      return [40 + col * 150 + rnd() * 46, 34 + row * 62 + rnd() * 16];
    });
    const H = 34 + Math.ceil(n / cols) * 62 + 10;
    const edges = pts.slice(1).map((p, i) => [i, i + 1]);
    if (n > 4) edges.push([0, 3]);
    if (n > 6) edges.push([3, 6]);
    const lines = edges.map(([a, b], k) => `<line class="c-line" pathLength="1" style="--k:${k}" data-a="${a}" data-b="${b}" x1="${pts[a][0].toFixed(1)}" y1="${pts[a][1].toFixed(1)}" x2="${pts[b][0].toFixed(1)}" y2="${pts[b][1].toFixed(1)}"/>`).join("");
    const stars = g.items.map((s, i) => {
      const [x, y] = pts[i];
      return `<g class="c-star" data-i="${i}" tabindex="0" role="listitem" aria-label="${esc(s)}">
        <circle class="c-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11"/>
        <circle class="c-core" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 3 === 0 ? 4 : 3}"/>
        <text x="${(x + 11).toFixed(1)}" y="${(y + 4).toFixed(1)}">${esc(s)}</text>
      </g>`;
    }).join("");
    return `<figure class="constellation ink-${g.domain}">
      <figcaption><span class="c-name">${esc(g.title)}</span><span class="c-count">${n} stars</span></figcaption>
      <svg viewBox="0 0 330 ${H}" role="list" aria-label="${esc(g.title)} skills">${lines}${stars}</svg>
    </figure>`;
  }).join("") + (DRAFT ? `<p class="skill-note">${draftTag()} Keep only the skills you can discuss in an interview.</p>` : "");

  /* lines trace in once, the first time the sky scrolls into view */
  const sky = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-drawn"); sky.unobserve(e.target); } }), { threshold: 0.3 });
  $$(".constellation").forEach((c) => sky.observe(c));
  $$(".constellation").forEach((c) => {
    const light = (i) => {
      $$(".c-star", c).forEach((s) => s.classList.toggle("is-on", s.dataset.i === i));
      $$(".c-line", c).forEach((l) => l.classList.toggle("is-on", l.dataset.a === i || l.dataset.b === i));
      c.classList.toggle("is-hover", i != null);
    };
    c.addEventListener("pointerover", (e) => { const s = e.target.closest(".c-star"); light(s ? s.dataset.i : null); });
    c.addEventListener("pointerleave", () => light(null));
    c.addEventListener("focusin", (e) => { const s = e.target.closest(".c-star"); if (s) light(s.dataset.i); });
    c.addEventListener("focusout", () => light(null));
  });
}

/* ======================= about + contact ======================= */
function rest() {
  const bracket = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="fill">$1</span>');
  $("#about-body").innerHTML = `
    <div class="about-text">${ABOUT.text.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
    <dl class="facts">${ABOUT.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${bracket(v)}</dd></div>`).join("")}</dl>
    <div class="about-actions"><a class="btn btn--primary" href="#contact">Get in touch</a><a class="btn" href="#work">See my work</a></div>`;
  const cv = CONTACT.cv
    ? `<a class="btn btn--big" href="${esc(CONTACT.cv)}" download>${icon("file")}Download CV</a>`
    : (DRAFT ? `<span class="btn btn--big is-missing" title="Add your CV path in app.js">${icon("file")}CV coming soon</span>` : "");
  $("#contact-actions").innerHTML = `
    <div class="contact-row">
      <a class="btn btn--primary btn--big" href="mailto:${esc(CONTACT.email)}">${icon("mail")}Email me</a>
    </div>
    <div class="contact-row">
      <a class="btn btn--big" href="${esc(CONTACT.github)}" target="_blank" rel="noopener">${icon("code")}GitHub</a>
      <a class="btn btn--big" href="${esc(CONTACT.linkedin)}" target="_blank" rel="noopener">${icon("link")}LinkedIn</a>
      ${cv}
    </div>
    `;
  $("#year").textContent = new Date().getFullYear();
  $$("[data-draft]").forEach((n) => { n.hidden = !DRAFT; });
}

/* ======================= chrome ======================= */
let toastTimer = 0;
function toast(msg) { const t = $(".toast"); t.textContent = msg; t.classList.add("is-in"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("is-in"), 2200); }
function chrome() {
  const header = $("#site-header"), bar = $(".progress i");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      header.classList.toggle("is-stuck", scrollY > 8);
      header.classList.toggle("over-hero", scrollY < innerHeight * 0.85);
    });
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const links = $$('.top nav a[href^="#"]');
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => { const on = a.getAttribute("href") === `#${e.target.id}`; a.classList.toggle("is-active", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.map((a) => $(a.getAttribute("href"))).filter(Boolean).forEach((s) => io.observe(s));
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Email address copied"); } catch { toast(b.dataset.copy); }
  });
}
function palette() {
  const dlg = $("#palette"), input = $("#palette-input"), list = $("#palette-list"), btn = $(".kbar-btn");
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $(".kbar-key").textContent = isMac ? "⌘K" : "Ctrl K";
  const go = (sel) => () => $(sel)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" });
  const items = [
    ...PROJECTS.map((p, i) => ({ label: p.name, hint: DOMAINS[p.domain], icon: "globe", run: () => { $("#work").scrollIntoView({ behavior: "smooth" }); window.workGo?.(i); }, keys: `${p.line} ${p.stack.join(" ")}` })),
    { label: "Selected work", hint: "Section", icon: "hash", run: go("#work") },
    { label: "Neural network lab", hint: "Section", icon: "hash", run: go("#lab") },
    { label: "Skills", hint: "Section", icon: "hash", run: go("#skills") },
    { label: "About", hint: "Section", icon: "hash", run: go("#about") },
    { label: "Contact", hint: "Section", icon: "hash", run: go("#contact") },
    { label: "Switch theme", hint: "Light / dark", icon: "sun", run: () => $(".theme-btn").click() },
    { label: "Copy email address", hint: "Clipboard", icon: "copy", run: () => navigator.clipboard?.writeText(CONTACT.email).then(() => toast("Email address copied"), () => toast(CONTACT.email)) },
    { label: "Open GitHub", hint: "New tab", icon: "code", run: () => open(CONTACT.github, "_blank", "noopener") },
    { label: "Open LinkedIn", hint: "New tab", icon: "link", run: () => open(CONTACT.linkedin, "_blank", "noopener") },
    ...(CONTACT.cv ? [{ label: "Download CV", hint: "PDF", icon: "file", run: () => { location.href = CONTACT.cv; } }] : []),
  ];
  let shown = items, active = 0;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = items.filter((it) => !q || `${it.label} ${it.hint} ${it.keys || ""}`.toLowerCase().includes(q));
    active = Math.min(active, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length
      ? shown.map((it, i) => `<li role="option" id="pal-${i}" aria-selected="${i === active}" data-i="${i}">${icon(it.icon)}<span>${esc(it.label)}</span><em>${esc(it.hint)}</em></li>`).join("")
      : `<li class="palette-empty">No results for “${esc(input.value)}”. Try a project name or a technology such as React.</li>`;
    input.setAttribute("aria-activedescendant", shown.length ? `pal-${active}` : "");
  };
  const openIt = () => { input.value = ""; active = 0; render(); dlg.showModal(); input.focus(); };
  const run = (i) => { const it = shown[i]; if (!it) return; dlg.close(); setTimeout(it.run, 30); };
  btn.addEventListener("click", openIt);
  addEventListener("keydown", (e) => {
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg.open ? dlg.close() : openIt(); }
    else if (e.key === "/" && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openIt(); }
  });
  input.addEventListener("input", () => { active = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === "Enter") { e.preventDefault(); run(active); }
  });
  list.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) run(+li.dataset.i); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
}

/* ======================= boot ======================= */
const stars = starfield();
theme(stars);
home();
constellations();
rest();
chrome();
palette();
intro();
