/* Live project previews. Each one is a small, self-contained demo that only
   animates while it is on screen. All data shown is synthetic demo data. */

(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const sleep = (ms, tok) => new Promise((res, rej) => { const t = setTimeout(() => (tok.dead ? rej(0) : res()), ms); tok.timers.push(t); });
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /* runs an async scene in a loop while visible; restarts cleanly after pausing */
  function looped(scene) {
    let tok = null;
    return {
      play() { if (tok) return; tok = { dead: false, timers: [] }; const me = tok; (async () => { try { while (!me.dead) await scene(me); } catch { /* cancelled */ } })(); },
      pause() { if (!tok) return; tok.dead = true; tok.timers.forEach(clearTimeout); tok = null; },
    };
  }

  function sizeCanvas(cv) {
    const r = cv.getBoundingClientRect();
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * d));
    cv.height = Math.max(1, Math.round(r.height * d));
    const ctx = cv.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }

  /* ---------------- Lecture Lens: RAG chat with citations ---------------- */
  function chat(root) {
    const convos = [
      { q: "What's the difference between TCP and UDP?", a: "TCP sets up a connection and guarantees ordered, reliable delivery with acknowledgements and retransmission. UDP just sends datagrams: no handshake and no guarantees, but lower latency, which is why video calls and games use it.", cite: ["Week 3 · Slide 14", "Lecture 6 · 12:40"] },
      { q: "When does Dijkstra's algorithm fail?", a: "With negative edge weights. Dijkstra finalises a node the first time it is popped, so a later negative edge can't lower that distance. For graphs with negative weights, use Bellman–Ford instead.", cite: ["Week 7 · Slide 22"] },
      { q: "Explain overfitting in one line.", a: "The model memorises noise in the training data, so training accuracy keeps rising while validation accuracy falls.", cite: ["Week 10 · Slide 5", "Lab 4 notes"] },
    ];
    root.innerHTML = `<div class="pv-chat">
      <div class="pv-course"><span>CS-301 · Networks &amp; Algorithms</span><span class="pv-docs">42 slides · 9 lectures indexed</span></div>
      <div class="pv-msgs" aria-hidden="true"></div>
      <div class="pv-input"><span>Ask anything about this course…</span><span class="pv-send"></span></div>
    </div>`;
    const msgs = root.querySelector(".pv-msgs");
    let i = 0;
    const scene = async (tok) => {
      const c = convos[i++ % convos.length];
      msgs.innerHTML = "";
      const q = h("div", "pv-bubble pv-bubble--me", ""); msgs.append(q);
      for (let k = 0; k <= c.q.length; k += 2) { q.textContent = c.q.slice(0, k); await sleep(22, tok); }
      q.textContent = c.q;
      await sleep(450, tok);
      const a = h("div", "pv-bubble pv-bubble--ai", '<span class="pv-writing">Writing answer…</span>'); msgs.append(a);
      const step = h("div", "pv-retrieve", "Searching 3 matching chunks…"); msgs.insertBefore(step, a);
      await sleep(1100, tok);
      step.textContent = "Found in " + c.cite.join(", ");
      const words = c.a.split(" ");
      a.textContent = "";
      for (let k = 1; k <= words.length; k++) { a.textContent = words.slice(0, k).join(" "); await sleep(55, tok); }
      const chips = h("div", "pv-cites", c.cite.map((x) => `<span>${x}</span>`).join(""));
      a.append(chips);
      await sleep(3600, tok);
    };
    const loop = looped(scene);
    if (reduce.matches) { // static frame
      const c = convos[0];
      msgs.innerHTML = `<div class="pv-bubble pv-bubble--me">${c.q}</div><div class="pv-retrieve">Found in ${c.cite.join(", ")}</div><div class="pv-bubble pv-bubble--ai">${c.a}<div class="pv-cites">${c.cite.map((x) => `<span>${x}</span>`).join("")}</div></div>`;
      return { play() {}, pause() {} };
    }
    return loop;
  }

  /* ---------------- SignSpeak: hand landmarks + live prediction ---------------- */
  function hand(root) {
    root.innerHTML = `<div class="pv-cam"><canvas aria-hidden="true"></canvas>
      <div class="pv-pred"><span class="pv-letter">A</span><ol class="pv-conf"></ol></div>
      <div class="pv-spelled"><span class="pv-spelled-label">Spelled</span><span class="pv-word"></span></div>
      <span class="pv-rec"><i></i>On-device · 30 fps</span></div>`;
    const cv = root.querySelector("canvas");
    const letterEl = root.querySelector(".pv-letter");
    const confEl = root.querySelector(".pv-conf");
    const wordEl = root.querySelector(".pv-word");
    // finger: base point, base angle (rad from up), segment lengths
    const F = [
      { b: [-0.34, -0.12], a: -0.95, L: [0.3, 0.26, 0.22] },
      { b: [-0.22, -0.74], a: -0.12, L: [0.38, 0.24, 0.2] },
      { b: [-0.03, -0.79], a: 0, L: [0.42, 0.27, 0.21] },
      { b: [0.16, -0.74], a: 0.11, L: [0.39, 0.25, 0.2] },
      { b: [0.32, -0.6], a: 0.24, L: [0.3, 0.2, 0.17] },
    ];
    const POSES = {
      A: { bend: [0.15, 1, 1, 1, 1], ang: [-0.35] },
      B: { bend: [0.95, 0, 0, 0, 0] },
      L: { bend: [0, 0, 1, 1, 1], ang: [-1.45] },
      O: { bend: [0.6, 0.62, 0.62, 0.62, 0.62], ang: [-0.6] },
      V: { bend: [0.95, 0, 0, 1, 1], ang: [null, -0.3, 0.16] },
      Y: { bend: [0, 1, 1, 1, 0], ang: [-1.4, null, null, null, 0.55] },
    };
    const order = ["A", "B", "L", "O", "V", "Y"];
    const pose = (k) => ({ bend: POSES[k].bend, ang: F.map((f, i) => POSES[k].ang?.[i] ?? f.a) });
    let cur = pose("A"), from = cur, to = cur, t0 = 0, idx = 0, raf = 0, spelled = "", last = 0;
    const lerp = (a, b, t) => a + (b - a) * t;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let dims = null;

    function points(p, time) {
      const pts = [[0, 0]];
      F.forEach((f, i) => {
        const bend = p.bend[i];
        let ang = p.ang[i] + (i === 0 ? bend * 1.1 : 0);
        let [x, y] = f.b;
        pts.push([x, y]);
        f.L.forEach((len, j) => {
          const scale = i === 0 ? 1 - bend * 0.35 : 1 - bend * 0.78;
          ang += i === 0 ? bend * 0.35 : bend * 0.12 * (j + 1);
          const n = Math.sin(time / 380 + i * 1.7 + j) * 0.006;
          x += Math.sin(ang) * len * scale + n;
          y -= Math.cos(ang) * len * scale;
          pts.push([x, y]);
        });
      });
      return pts;
    }

    function setPrediction(k) {
      letterEl.textContent = k;
      const r = rng(k.charCodeAt(0) * 97 + idx);
      const top = 0.86 + r() * 0.11;
      const others = order.filter((o) => o !== k).sort(() => r() - 0.5).slice(0, 2);
      const second = (1 - top) * (0.55 + r() * 0.3);
      const rows = [[k, top], [others[0], second], [others[1], 1 - top - second]];
      confEl.innerHTML = rows.map(([l, v]) => `<li><span>${l}</span><b style="--v:${v.toFixed(3)}"></b><em>${Math.round(v * 100)}%</em></li>`).join("");
    }

    function frame(time) {
      raf = requestAnimationFrame(frame);
      if (!dims) dims = sizeCanvas(cv);
      const { ctx, w, h: hh } = dims;
      const tt = Math.min(1, (time - t0) / 650);
      cur = { bend: from.bend.map((b, i) => lerp(b, to.bend[i], ease(tt))), ang: from.ang.map((a, i) => lerp(a, to.ang[i], ease(tt))) };
      if (time - last > 2100) {
        last = time; idx++;
        const k = order[idx % order.length];
        from = cur; to = pose(k); t0 = time;
        setTimeout(() => { setPrediction(k); spelled = (spelled + k).slice(-9); wordEl.textContent = spelled; }, 420);
      }
      ctx.clearRect(0, 0, w, hh);
      // camera grain + grid
      ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, hh); ctx.stroke(); }
      for (let y = 0; y < hh; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      const s = Math.min(w * 0.5, hh * 0.4);
      const ox = w * 0.38, oy = hh * 0.86;
      const P = points(cur, time).map(([x, y]) => [ox + x * s, oy + y * s]);
      // bounding box
      const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
      const pad = 14;
      ctx.setLineDash([5, 5]); ctx.strokeStyle = "rgba(198,242,58,0.55)"; ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2);
      ctx.setLineDash([]);
      // bones
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
      const palm = [1, 5, 9, 13, 17];
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); palm.forEach((i) => ctx.lineTo(P[i][0], P[i][1])); ctx.closePath(); ctx.stroke();
      for (let f = 0; f < 5; f++) {
        ctx.beginPath(); ctx.moveTo(P[1 + f * 4][0], P[1 + f * 4][1]);
        for (let j = 1; j < 4; j++) ctx.lineTo(P[1 + f * 4 + j][0], P[1 + f * 4 + j][1]);
        ctx.stroke();
      }
      P.forEach(([x, y], i) => {
        ctx.beginPath(); ctx.arc(x, y, i % 4 === 0 && i ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 4 === 0 && i ? "#ff6b2c" : "#c6f23a"; ctx.fill();
      });
    }
    setPrediction("A"); wordEl.textContent = "A";
    addEventListener("resize", () => { dims = null; });
    return {
      play() { if (!raf && !reduce.matches) raf = requestAnimationFrame((t) => { last = t; t0 = t; frame(t); }); else if (reduce.matches) { dims = null; frame(0); cancelAnimationFrame(raf); raf = 0; } },
      pause() { cancelAnimationFrame(raf); raf = 0; },
    };
  }

  /* ---------------- Canteen Forecast: demand chart with dish tabs ---------------- */
  function bars(root) {
    const dishes = [["Chicken biryani", 1], ["Daal chawal", 2], ["Pasta", 3]];
    root.innerHTML = `<div class="pv-dash">
      <div class="pv-dash-top"><div class="pv-tabs" role="tablist" aria-label="Dish">${dishes.map(([n], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${n}</button>`).join("")}</div>
      <div class="pv-kpi"><span>Tomorrow</span><b class="pv-tomorrow">0</b><em>plates</em></div></div>
      <svg class="pv-chart" viewBox="0 0 560 250" role="img" aria-label="Synthetic chart of daily plates sold over three weeks and a seven-day forecast"></svg>
      <div class="pv-legend"><span><i class="sw sw--actual"></i>Sold</span><span><i class="sw sw--fc"></i>Forecast</span><span><i class="sw sw--band"></i>80% range</span></div>
    </div>`;
    const svg = root.querySelector("svg");
    const tom = root.querySelector(".pv-tomorrow");
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    function data(seed) {
      const r = rng(seed * 1013);
      const base = 120 + seed * 25;
      const week = [1, 1.05, 1.1, 1.0, 1.18, 0.55, 0.42];
      return Array.from({ length: 28 }, (_, d) => {
        const exam = d >= 15 && d <= 19 ? 1.22 : 1;
        return Math.round(base * week[d % 7] * exam * (0.9 + r() * 0.2));
      });
    }
    let shown = 0;
    function draw(i, animate) {
      const v = data(dishes[i][1]);
      const max = Math.max(...v) * 1.25;
      const W = 560, H = 250, L = 34, B = 26, T = 10;
      const bw = (W - L - 8) / 28;
      const y = (n) => H - B - ((H - B - T) * n) / max;
      let g = "";
      for (let k = 0; k <= 4; k++) {
        const val = Math.round((max / 4) * k / 10) * 10;
        g += `<line x1="${L}" x2="${W}" y1="${y(val)}" y2="${y(val)}" class="grid"/><text x="${L - 6}" y="${y(val) + 4}" class="ax" text-anchor="end">${val}</text>`;
      }
      g += `<rect x="${L + 21 * bw}" y="${T}" width="${7 * bw}" height="${H - B - T}" class="future"/>`;
      g += `<text x="${L + 21 * bw + 6}" y="${T + 14}" class="ax ax--strong">Next 7 days</text>`;
      v.forEach((n, d) => {
        const x = L + d * bw + bw * 0.18, wd = bw * 0.64;
        const delay = animate ? (d * 18) : 0;
        if (d < 21) g += `<rect class="bar" style="--d:${delay}ms" x="${x}" y="${y(n)}" width="${wd}" height="${H - B - y(n)}" rx="2"/>`;
        else {
          const lo = n * 0.86, hi = n * 1.14;
          g += `<rect class="band" x="${x - 2}" y="${y(hi)}" width="${wd + 4}" height="${y(lo) - y(hi)}" rx="3"/>`;
          g += `<rect class="bar bar--fc${d === 21 ? " is-tomorrow" : ""}" style="--d:${delay}ms" x="${x}" y="${y(n)}" width="${wd}" height="${H - B - y(n)}" rx="2"/>`;
        }
        if (d % 7 === 0 || d === 21) g += `<text x="${x + wd / 2}" y="${H - 8}" class="ax" text-anchor="middle">${d === 21 ? "Tmrw" : "Wk " + (d / 7 + 1)}</text>`;
      });
      svg.innerHTML = g;
      svg.classList.toggle("is-grow", !!animate);
      const target = v[21];
      const start = performance.now(), from = shown;
      const tick = (t) => { const k = Math.min(1, (t - start) / 700); shown = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3))); tom.textContent = shown; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    root.querySelectorAll('[role="tab"]').forEach((b) => b.addEventListener("click", () => {
      root.querySelectorAll('[role="tab"]').forEach((x) => x.setAttribute("aria-selected", x === b));
      draw(+b.dataset.i, !reduce.matches);
    }));
    let done = false;
    return { play() { if (!done) { done = true; draw(0, !reduce.matches); } }, pause() {} };
  }

  /* ---------------- AirCast: forecast line with scrubber ---------------- */
  function line(root) {
    root.innerHTML = `<div class="pv-dash pv-dash--air">
      <div class="pv-dash-top"><div class="pv-place">Riverside sensor · PM2.5 µg/m³</div><div class="pv-readout" aria-live="off"><b>—</b><span></span></div></div>
      <svg class="pv-chart" viewBox="0 0 560 250" role="img" aria-label="Synthetic chart of PM2.5 over the past 48 hours and a 48-hour forecast with an uncertainty band"></svg>
      <div class="pv-legend"><span><i class="sw sw--actual"></i>Measured</span><span><i class="sw sw--fc"></i>Forecast</span><span><i class="sw sw--band"></i>Uncertainty</span><span class="pv-hint">Hover the chart</span></div>
    </div>`;
    const svg = root.querySelector("svg");
    const out = root.querySelector(".pv-readout");
    const r = rng(42);
    const N = 96;
    const vals = Array.from({ length: N }, (_, i) => {
      const daily = Math.sin(((i % 24) - 8) / 24 * Math.PI * 2) * 14;
      const trend = i > 60 ? (i - 60) * 0.35 : 0;
      return Math.max(6, 34 + daily + trend + (r() - 0.5) * (i < 48 ? 9 : 3));
    });
    const W = 560, H = 250, L = 34, B = 26, T = 10, max = 80;
    const x = (i) => L + ((W - L - 6) * i) / (N - 1);
    const y = (v) => H - B - ((H - B - T) * v) / max;
    const zones = [[0, 15, "z-good", "Good"], [15, 35, "z-mod", "Moderate"], [35, 55, "z-usg", "Sensitive groups"], [55, 80, "z-bad", "Unhealthy"]];
    const path = (a, b) => vals.slice(a, b + 1).map((v, k) => `${k ? "L" : "M"}${x(a + k).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const bandTop = vals.slice(47).map((v, k) => `${k ? "L" : "M"}${x(47 + k).toFixed(1)},${y(v + 3 + k * 0.22).toFixed(1)}`).join("");
    const bandBot = vals.slice(47).reverse().map((v, k) => `L${x(N - 1 - k).toFixed(1)},${y(Math.max(0, v - 3 - (48 - k) * 0.22)).toFixed(1)}`).join("");
    let g = zones.map(([a, b, c]) => `<rect class="${c}" x="${L}" y="${y(b)}" width="${W - L}" height="${y(a) - y(b)}"/>`).join("");
    zones.forEach(([a, , , n]) => { g += `<text class="ax" x="${L - 6}" y="${y(a) + 4}" text-anchor="end">${a}</text>`; });
    g += zones.map(([a, b, , n]) => `<text class="zone-l" x="${W - 6}" y="${y(b) + 13}" text-anchor="end">${n}</text>`).join("");
    g += `<line class="now" x1="${x(47)}" x2="${x(47)}" y1="${T}" y2="${H - B}"/><text class="ax ax--strong" x="${x(47) + 6}" y="${T + 12}">Now</text>`;
    g += `<path class="air-band" d="${bandTop}${bandBot}Z"/>`;
    g += `<path class="air-line" d="${path(0, 47)}"/><path class="air-line air-line--fc" d="${path(47, N - 1)}"/>`;
    ["−48h", "−24h", "Now", "+24h", "+48h"].forEach((t, k) => { g += `<text class="ax" x="${x(k * 24 - (k === 4 ? 1 : 0))}" y="${H - 8}" text-anchor="middle">${t}</text>`; });
    g += `<g class="scrub" opacity="0"><line y1="${T}" y2="${H - B}"/><circle r="5"/></g>`;
    svg.innerHTML = g;
    const scrub = svg.querySelector(".scrub");
    const label = (v) => zones.find(([a, b]) => v >= a && v < b)?.[3] ?? "Unhealthy";
    const show = (i) => {
      const v = vals[i];
      scrub.setAttribute("opacity", 1);
      scrub.querySelector("line").setAttribute("x1", x(i)); scrub.querySelector("line").setAttribute("x2", x(i));
      scrub.querySelector("circle").setAttribute("cx", x(i)); scrub.querySelector("circle").setAttribute("cy", y(v));
      const hrs = i - 47;
      out.querySelector("b").textContent = v.toFixed(0);
      out.querySelector("span").textContent = `${hrs === 0 ? "now" : (hrs > 0 ? "+" : "−") + Math.abs(hrs) + "h"} · ${label(v)}${hrs > 0 ? " · forecast" : ""}`;
    };
    svg.addEventListener("pointermove", (e) => {
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      show(Math.max(0, Math.min(N - 1, Math.round(((px - L) / (W - L - 6)) * (N - 1)))));
    });
    svg.addEventListener("pointerleave", () => { scrub.setAttribute("opacity", 0); show(47); scrub.setAttribute("opacity", 0); });
    show(47); scrub.setAttribute("opacity", 0);
    let done = false;
    return { play() { if (!done) { done = true; if (!reduce.matches) svg.classList.add("is-draw"); } }, pause() {} };
  }

  /* ---------------- DevBoard: collaborative editor ---------------- */
  function editor(root) {
    const code = [
      [["k", "import"], ["p", " { "], ["v", "WebSocketServer"], ["p", " } "], ["k", "from"], ["s", ' "ws"'], ["p", ";"]],
      [],
      [["k", "const"], ["v", " boards"], ["p", " = "], ["k", "new"], ["f", " Map"], ["p", "<"], ["t", "string"], ["p", ", "], ["t", "Set"], ["p", "<"], ["t", "Client"], ["p", ">>();"]],
      [],
      [["k", "export function"], ["f", " join"], ["p", "("], ["v", "boardId"], ["p", ": "], ["t", "string"], ["p", ", "], ["v", "client"], ["p", ": "], ["t", "Client"], ["p", ") {"]],
      [["p", "  "], ["k", "const"], ["v", " peers"], ["p", " = "], ["v", "boards"], ["p", "."], ["f", "get"], ["p", "("], ["v", "boardId"], ["p", ") ?? "], ["k", "new"], ["f", " Set"], ["p", "();"]],
      [["p", "  "], ["v", "peers"], ["p", "."], ["f", "add"], ["p", "("], ["v", "client"], ["p", ");"]],
      [["p", "  "], ["f", "broadcast"], ["p", "("], ["v", "peers"], ["p", ", { "], ["v", "type"], ["p", ": "], ["s", '"presence"'], ["p", ", "], ["v", "user"], ["p", ": "], ["v", "client"], ["p", "."], ["v", "name"], ["p", " });"]],
      [["p", "  "], ["k", "return"], ["p", " () => "], ["v", "peers"], ["p", "."], ["f", "delete"], ["p", "("], ["v", "client"], ["p", ");"]],
      [["p", "}"]],
    ];
    root.innerHTML = `<div class="pv-editor">
      <div class="pv-tabsbar"><span class="pv-file is-active">presence.ts</span><span class="pv-file">board.tsx</span><span class="pv-peers"><i class="pv-av pv-av--you">K</i><i class="pv-av pv-av--mate">T</i>2 editing</span></div>
      <div class="pv-code" aria-hidden="true"></div>
    </div>`;
    const box = root.querySelector(".pv-code");
    const lines = code.map((toks, i) => {
      const row = h("div", "pv-line", `<span class="pv-ln">${i + 1}</span><span class="pv-src"></span>`);
      box.append(row);
      return { row, src: row.querySelector(".pv-src"), toks };
    });
    const text = (toks) => toks.map(([c, s]) => `<span class="c-${c}">${s.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span>`).join("");
    const caret = (who, name) => `<span class="pv-caret pv-caret--${who}"><em>${name}</em></span>`;
    const scene = async (tok) => {
      lines.forEach((l) => { l.src.innerHTML = ""; l.row.classList.remove("has-thread"); });
      box.querySelectorAll(".pv-thread").forEach((t) => t.remove());
      lines.slice(0, 4).forEach((l) => { l.src.innerHTML = text(l.toks); });
      for (let i = 4; i < lines.length; i++) {
        const full = lines[i].toks;
        const plain = full.map((t) => t[1]).join("");
        for (let k = 0; k <= plain.length; k += 3) {
          let left = k, partial = [];
          for (const [c, s] of full) { if (left <= 0) break; partial.push([c, s.slice(0, left)]); left -= s.length; }
          lines[i].src.innerHTML = text(partial) + caret("you", "Kelash");
          const mateLine = lines[Math.max(0, i - 3)];
          mateLine.src.innerHTML = text(mateLine.toks) + caret("mate", "Teammate");
          await sleep(28, tok);
        }
        lines[i].src.innerHTML = text(full);
        lines[Math.max(0, i - 3)].src.innerHTML = text(lines[Math.max(0, i - 3)].toks);
      }
      lines[7].row.classList.add("has-thread");
      const th = h("div", "pv-thread", '<b>Teammate</b> Throttle presence to every 50 ms? <span>Reply</span>');
      lines[7].row.after(th);
      await sleep(3200, tok);
    };
    return looped(scene);
  }

  /* ---------------- QueueLess: patient phone ---------------- */
  function queue(root) {
    root.innerHTML = `<div class="pv-queue">
      <div class="pv-phone">
        <div class="pv-sms" role="presentation"><b>QueueLess</b><span>2 people ahead of you. Please head to reception.</span></div>
        <p class="pv-clinic">Northside Clinic · General OPD</p>
        <p class="pv-small">Your number</p>
        <p class="pv-num">A42</p>
        <div class="pv-serving"><span>Now serving</span><b class="pv-now">A36</b></div>
        <div class="pv-track" aria-hidden="true"></div>
        <p class="pv-eta">About <b class="pv-min">12</b> min</p>
      </div>
      <div class="pv-desk">
        <p class="pv-desk-h">Reception</p>
        <ol class="pv-list"></ol>
        <span class="pv-call">Call next</span>
      </div>
    </div>`;
    const now = root.querySelector(".pv-now"), min = root.querySelector(".pv-min"), sms = root.querySelector(".pv-sms");
    const track = root.querySelector(".pv-track"), list = root.querySelector(".pv-list"), phone = root.querySelector(".pv-phone"), call = root.querySelector(".pv-call");
    const render = (n) => {
      now.textContent = "A" + n;
      min.textContent = Math.max(0, (42 - n) * 2);
      track.innerHTML = Array.from({ length: 7 }, (_, k) => `<i class="${36 + k <= n ? "is-done" : ""}${36 + k === 42 ? " is-you" : ""}"></i>`).join("");
      list.innerHTML = Array.from({ length: 4 }, (_, k) => `<li class="${k === 0 ? "is-current" : ""}"><b>A${n + k}</b><span>${["Walk-in", "Booked", "Booked", "Walk-in"][(n + k) % 4]}</span></li>`).join("");
    };
    const scene = async (tok) => {
      phone.classList.remove("is-turn"); sms.classList.remove("is-in");
      for (let n = 36; n <= 42; n++) {
        render(n);
        call.classList.add("is-press"); await sleep(160, tok); call.classList.remove("is-press");
        if (n === 40) sms.classList.add("is-in");
        if (n === 42) { sms.classList.remove("is-in"); phone.classList.add("is-turn"); }
        await sleep(n === 40 ? 2200 : 1100, tok);
      }
      await sleep(2400, tok);
    };
    render(36);
    if (reduce.matches) { render(40); sms.classList.add("is-in"); return { play() {}, pause() {} }; }
    return looped(scene);
  }

  const KINDS = { chat, hand, bars, line, editor, queue };

  window.mountPreview = (el, kind) => {
    const api = KINDS[kind]?.(el);
    if (!api) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? api.play() : api.pause()), { threshold: 0.25 });
    io.observe(el);
  };
})();
