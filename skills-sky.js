/* Skills as one star chart: four constellations in a single sky, with a faint celestial grid.
   Wide screens get one large chart; narrow screens get one chart per constellation so labels stay readable. */
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CENTERS = { ai: [270, 215], data: [930, 200], fullstack: [300, 505], core: [925, 500] };
  const WORDS = { ai: "Machine learning", data: "Data science", fullstack: "Full-stack", core: "Foundations" };

  function cluster(g, gi) {
    let seed = 7 + gi * 911;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const n = g.items.length;
    // stars on a loose ring with jitter: organic, never overlapping
    const pts = g.items.map((_, i) => {
      const a = (i / n) * Math.PI * 2 + gi * 0.7 + (rnd() - 0.5) * 0.45;
      const r = 78 + rnd() * 62;
      return [Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.82];
    });
    // connect each star to its nearest unvisited neighbour (a path), plus one closing chord
    const order = [0], left = new Set(pts.map((_, i) => i).slice(1));
    while (left.size) {
      const p = pts[order[order.length - 1]];
      let best = null, bd = Infinity;
      for (const j of left) { const d = Math.hypot(pts[j][0] - p[0], pts[j][1] - p[1]); if (d < bd) { bd = d; best = j; } }
      order.push(best); left.delete(best);
    }
    const edges = order.slice(1).map((j, k) => [order[k], j]);
    if (n > 4) edges.push([order[0], order[Math.floor(n / 2)]]);
    return { pts, edges, size: g.items.map((_, i) => (i % 3 === 0 ? 4.6 : i % 3 === 1 ? 3.4 : 2.8)) };
  }

  function groupSVG(g, c, ox, oy, k0) {
    const P = c.pts.map(([x, y]) => [x + ox, y + oy]);
    const lines = c.edges.map(([a, b], k) => `<line class="c-line" pathLength="1" style="--k:${k + k0}" data-a="${a}" data-b="${b}" x1="${P[a][0].toFixed(1)}" y1="${P[a][1].toFixed(1)}" x2="${P[b][0].toFixed(1)}" y2="${P[b][1].toFixed(1)}"/>`).join("");
    /* place each label right, left, above or below its star: the first spot that overlaps no earlier label */
    const boxes = [], hit = (a) => boxes.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
    const stars = g.items.map((s, i) => {
      const [x, y] = P[i], w = String(s).length * 7.4 + 4, right = x >= ox;
      const spots = [right ? "r" : "l", right ? "l" : "r", "t", "b"].map((k) => (
        k === "r" ? { tx: x + 12, ty: y + 4.5, a: "start", box: [x + 10, y - 9, x + 12 + w, y + 8] }
        : k === "l" ? { tx: x - 12, ty: y + 4.5, a: "end", box: [x - 12 - w, y - 9, x - 10, y + 8] }
        : k === "t" ? { tx: x, ty: y - 11, a: "middle", box: [x - w / 2, y - 25, x + w / 2, y - 8] }
        : { tx: x, ty: y + 22, a: "middle", box: [x - w / 2, y + 8, x + w / 2, y + 25] }));
      const pick = spots.find((sp) => !hit(sp.box)) || spots[0];
      boxes.push(pick.box);
      return `<g class="c-star" data-i="${i}" tabindex="0" role="listitem" aria-label="${esc(s)}">
        <circle class="c-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13"/>
        <circle class="c-core" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${c.size[i]}"/>
        <text x="${pick.tx.toFixed(1)}" y="${pick.ty.toFixed(1)}" text-anchor="${pick.a}">${esc(s)}</text></g>`;
    }).join("");
    const top = Math.min(...P.map((p) => p[1]));
    return `<g class="constellation ink-${g.domain}" data-domain="${g.domain}" role="list" aria-label="${esc(g.title)} skills">
      <text class="c-title" x="${ox}" y="${(top - 34).toFixed(1)}" text-anchor="middle">${esc(g.title)}</text>
      <text class="c-sub" x="${ox}" y="${(top - 16).toFixed(1)}" text-anchor="middle">${g.items.length} stars</text>
      ${lines}${stars}</g>`;
  }

  function backdrop(W, H, count) {
    let seed = 99, g = "";
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    // celestial grid: a few great-circle arcs and parallels
    for (let i = 1; i <= 3; i++) g += `<ellipse class="grid" cx="${W / 2}" cy="${H * 1.55}" rx="${W * 0.45 * i}" ry="${H * 0.62 * i}"/>`;
    for (let i = -2; i <= 2; i++) g += `<path class="grid" d="M ${W / 2 + i * W * 0.22} ${-20} Q ${W / 2 + i * W * 0.12} ${H / 2} ${W / 2 + i * W * 0.22} ${H + 20}"/>`;
    for (let i = 0; i < count; i++) g += `<circle class="bg-star" cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * H).toFixed(1)}" r="${(0.4 + rnd() * 1.1).toFixed(2)}" style="opacity:${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
    return `<g aria-hidden="true">${g}</g>`;
  }

  function wire(root) {
    root.querySelectorAll(".constellation").forEach((c) => {
      const light = (i) => {
        c.querySelectorAll(".c-star").forEach((s) => s.classList.toggle("is-on", s.dataset.i === i));
        c.querySelectorAll(".c-line").forEach((l) => l.classList.toggle("is-on", l.dataset.a === i || l.dataset.b === i));
        c.classList.toggle("is-hover", i != null);
      };
      c.addEventListener("pointerover", (e) => { const s = e.target.closest(".c-star"); light(s ? s.dataset.i : null); });
      c.addEventListener("pointerleave", () => light(null));
      c.addEventListener("focusin", (e) => { const s = e.target.closest(".c-star"); if (s) light(s.dataset.i); });
      c.addEventListener("focusout", () => light(null));
    });
    /* the lines trace in every time the chart comes into view, and reset once it is fully out of view */
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.2) e.target.classList.add("is-drawn");
      else if (!e.isIntersecting) e.target.classList.remove("is-drawn");
    }), { threshold: [0, 0.2] });
    root.querySelectorAll(".sky, .sky-mini").forEach((s) => io.observe(s));
  }

  let lastWide = null;
  window.renderSky = (SKILLS, opts = {}) => {
    const box = document.getElementById("constellations");
    const wide = box.clientWidth >= 780 || (box.clientWidth === 0 && innerWidth >= 860);
    if (wide === lastWide) return;
    lastWide = wide;
    const clusters = SKILLS.map(cluster);
    const tabs = `<div class="sky-tabs" role="group" aria-label="Highlight a constellation">
      <button type="button" aria-pressed="true" data-focus="all">All</button>
      ${SKILLS.map((g) => `<button type="button" aria-pressed="false" data-focus="${g.domain}"><i class="dot dot--${g.domain}"></i>${esc(WORDS[g.domain] || g.title)}</button>`).join("")}</div>`;
    let k = 0;
    const body = wide
      ? `<svg class="sky" viewBox="0 0 1200 700" data-focus="all">${backdrop(1200, 700, 160)}${SKILLS.map((g, i) => { const [x, y] = CENTERS[g.domain] || [600, 350]; const s = groupSVG(g, clusters[i], x, y, k); k += clusters[i].edges.length; return s; }).join("")}</svg>`
      : `<div class="sky-stack" data-focus="all">${SKILLS.map((g, i) => {
          /* narrow screens: pull the stars toward the middle so every label fits inside the chart */
          const c = { ...clusters[i], pts: clusters[i].pts.map(([x, y]) => [x * 0.5, y * 0.95]) };
          return `<svg class="sky-mini" viewBox="0 0 420 330">${backdrop(420, 330, 40)}${groupSVG(g, c, 210, 190, 0)}</svg>`;
        }).join("")}</div>`;
    box.innerHTML = tabs + body + (opts.draft ? `<p class="skill-note">${opts.draft} Keep only the skills you can discuss in an interview.</p>` : "");
    const stack = box.querySelector(".sky-stack");
    const press = (b) => box.querySelectorAll(".sky-tabs button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    box.querySelectorAll("[data-focus]").forEach((b) => b.tagName === "BUTTON" && b.addEventListener("click", () => {
      press(b);
      if (stack && b.dataset.focus !== "all") {
        /* narrow screens: the tabs swipe the carousel to that constellation */
        const i = SKILLS.findIndex((g) => g.domain === b.dataset.focus), card = stack.children[i];
        if (card) stack.scrollTo({ left: card.getBoundingClientRect().left - stack.getBoundingClientRect().left + stack.scrollLeft - parseFloat(getComputedStyle(stack).paddingLeft), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        return;
      }
      box.querySelector(".sky, .sky-stack").dataset.focus = b.dataset.focus;
    }));
    if (stack) {
      /* keep the tabs and dots in step with the card in view */
      stack.insertAdjacentHTML("afterend", `<div class="sky-dots" aria-hidden="true">${SKILLS.map((_, i) => `<i class="${i ? "" : "is-on"}"></i>`).join("")}</div>`);
      const dots = [...box.querySelectorAll(".sky-dots i")], tabs = [...box.querySelectorAll(".sky-tabs button")].slice(1);
      const sync = () => {
        const c = stack.children, step = c[1] ? c[1].getBoundingClientRect().left - c[0].getBoundingClientRect().left : 1;
        const i = Math.min(c.length - 1, Math.round(stack.scrollLeft / (step || 1)));
        dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
        if (getComputedStyle(stack).display === "flex" && tabs[i]) { press(tabs[i]); const row = tabs[i].parentElement; row.scrollTo({ left: tabs[i].offsetLeft - row.offsetLeft - 16, behavior: "smooth" }); }
      };
      let st = 0; stack.addEventListener("scroll", () => { cancelAnimationFrame(st); st = requestAnimationFrame(sync); }, { passive: true });
      if (getComputedStyle(stack).display === "flex" && tabs[0]) press(tabs[0]);
    }
    wire(box);
  };
  let t = 0;
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => window.renderSky && window.__skills && window.renderSky(window.__skills.items, window.__skills.opts), 200); });
  const orig = window.renderSky;
  window.renderSky = (items, opts) => { window.__skills = { items, opts }; return orig(items, opts); };
})();
