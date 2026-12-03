/* The Lab: a small neural network (multilayer perceptron) trained with Adam,
   written in plain JavaScript and running live in the visitor's browser.
   The memorable part is the network map: every hidden neuron shows a live picture of
   what it has learned, weights are drawn by sign and strength, and signals pulse through it.
   Hover (or tap) a neuron to show its picture full size in the viewport. */

(() => {
  const root = document.getElementById("lab-app");
  if (!root) return;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DATASETS = { spiral: "Spiral", circles: "Circles", xor: "XOR", moons: "Moons" };
  const LRS = [0.003, 0.01, 0.03, 0.06, 0.1];

  root.innerHTML = `
    <div class="nn">
      <div class="nn-view">
        <canvas class="nn-canvas" role="img" aria-label="Scatter plot of two classes of points, with the network's decision boundary shaded behind them"></canvas>
        <div class="nn-hud" aria-live="polite">
          <span><i>Epoch</i><b data-s="epoch">0</b></span>
          <span><i>Loss</i><b data-s="loss">—</b></span>
          <span><i>Accuracy</i><b data-s="acc">—</b></span>
        </div>
        <p class="nn-peek" hidden></p>
        <p class="nn-tip">Click to add a point</p>
      </div>

      <div class="nn-console">
        <fieldset class="nn-group">
          <legend>Dataset</legend>
          <div class="nn-sets" role="radiogroup" aria-label="Dataset">
            ${Object.entries(DATASETS).map(([k, v], i) => `<button type="button" role="radio" aria-checked="${i === 0}" data-data="${k}"><canvas width="96" height="96" aria-hidden="true"></canvas><span>${v}</span></button>`).join("")}
          </div>
        </fieldset>

        <fieldset class="nn-group">
          <legend>Architecture</legend>
          <div class="nn-row">
            <span class="nn-label">Hidden layers</span>
            <div class="nn-step">
              <button type="button" data-step="-1" aria-label="Remove a hidden layer">&minus;</button>
              <b data-o="layers">2</b>
              <button type="button" data-step="1" aria-label="Add a hidden layer">+</button>
            </div>
          </div>
          <label class="nn-range"><span class="nn-label">Neurons per layer</span><b data-o="neurons">8</b><input type="range" min="2" max="12" value="8" data-i="neurons"></label>
          <label class="nn-range"><span class="nn-label">Learning rate</span><b data-o="lr">0.03</b><input type="range" min="0" max="4" value="2" data-i="lr"></label>
          <div class="nn-row">
            <span class="nn-label">Activation</span>
            <div class="nn-seg" role="radiogroup" aria-label="Activation function">
              <button type="button" role="radio" aria-checked="true" data-act="tanh">Tanh</button>
              <button type="button" role="radio" aria-checked="false" data-act="relu">ReLU</button>
            </div>
          </div>
        </fieldset>

        <fieldset class="nn-group">
          <legend>Training</legend>
          <canvas class="nn-curve" role="img" aria-label="Training loss over time"></canvas>
          <div class="nn-row">
            <span class="nn-label">New points are</span>
            <div class="nn-seg" role="radiogroup" aria-label="Class for new points">
              <button type="button" role="radio" aria-checked="true" data-cls="1"><i class="nn-dot nn-dot--a"></i>Orange</button>
              <button type="button" role="radio" aria-checked="false" data-cls="0"><i class="nn-dot nn-dot--b"></i>Blue</button>
            </div>
          </div>
          <div class="nn-actions">
            <button type="button" class="btn btn--solid" data-a="play">Pause training</button>
            <button type="button" class="btn" data-a="reset">Reset weights</button>
          </div>
        </fieldset>
      </div>

      <div class="nn-net">
        <div class="nn-net-head">
          <h3>Inside the network</h3>
          <p>Each square is one neuron&rsquo;s view of the plane. Lines show the weights: orange adds, blue subtracts, thicker is stronger. <span class="nn-hint">Hover a neuron to see it full size.</span></p>
        </div>
        <canvas class="nn-map" role="img"></canvas>
        <p class="nn-arch" aria-live="polite"></p>
      </div>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const cv = $(".nn-canvas"), ctx = cv.getContext("2d");
  const mapCv = $(".nn-map"), mctx = mapCv.getContext("2d");
  const curveCv = $(".nn-curve"), cctx = curveCv.getContext("2d");

  /* ---------- data ---------- */
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand());
  const GEN = {
    spiral(n) { const p = []; for (let i = 0; i < n; i++) { const c = i % 2, r = (i / n) * 0.9 + 0.05, t = 1.9 * (i / n) * Math.PI * 2 + c * Math.PI; p.push([r * Math.cos(t) + gauss() * 0.03, r * Math.sin(t) + gauss() * 0.03, c]); } return p; },
    circles(n) { const p = []; for (let i = 0; i < n; i++) { const c = i % 2, r = c ? 0.25 + rand() * 0.2 : 0.62 + rand() * 0.25, t = rand() * Math.PI * 2; p.push([r * Math.cos(t), r * Math.sin(t), c]); } return p; },
    xor(n) { const p = []; for (let i = 0; i < n; i++) { const x = rand() * 1.8 - 0.9, y = rand() * 1.8 - 0.9; const xx = x + (x > 0 ? 0.05 : -0.05), yy = y + (y > 0 ? 0.05 : -0.05); p.push([xx, yy, x * y > 0 ? 1 : 0]); } return p; },
    moons(n) { const p = []; for (let i = 0; i < n; i++) { const c = i % 2, t = rand() * Math.PI; p.push(c ? [Math.cos(t) * 0.6 - 0.25 + gauss() * 0.05, Math.sin(t) * 0.6 - 0.15 + gauss() * 0.05, 1] : [0.6 - Math.cos(t) * 0.6 - 0.05 + gauss() * 0.05, -Math.sin(t) * 0.6 + 0.2 + gauss() * 0.05, 0]); } return p; },
  };

  /* ---------- network ---------- */
  const state = { data: "spiral", layers: 2, neurons: 8, lr: 0.03, act: "tanh", cls: 1, running: true, epoch: 0, t: 0, pts: [], hist: [], peek: null };
  let net;
  const actF = (v) => (state.act === "relu" ? (v > 0 ? v : 0.01 * v) : Math.tanh(v));
  const actD = (a) => (state.act === "relu" ? (a > 0 ? 1 : 0.01) : 1 - a * a);

  function build() {
    const sizes = [2, ...Array(state.layers).fill(state.neurons), 1];
    net = sizes.slice(1).map((out, l) => {
      const inn = sizes[l], s = state.act === "relu" ? Math.sqrt(2 / inn) : Math.sqrt(2 / (inn + out));
      const W = Array.from({ length: out * inn }, () => gauss() * s);
      return { inn, out, W, b: new Array(out).fill(state.act === "relu" ? 0.05 : 0), mW: new Array(W.length).fill(0), vW: new Array(W.length).fill(0), mb: new Array(out).fill(0), vb: new Array(out).fill(0) };
    });
    state.epoch = 0; state.t = 0; state.hist = []; state.peek = null; showPeek();
    const params = net.reduce((a, L) => a + L.W.length + L.b.length, 0);
    $(".nn-arch").textContent = `2 inputs, ${state.layers} hidden ${state.layers === 1 ? "layer" : "layers"} of ${state.neurons} neurons, 1 output: ${params.toLocaleString()} weights and biases to learn.`;
    mapCv.setAttribute("aria-label", `Network map: ${sizes.join(", ")} neurons per layer`);
    layoutMap(); pulses.length = 0;
  }
  function forward(x, keep) {
    let a = x; const acts = keep ? [a] : null;
    for (let li = 0; li < net.length; li++) {
      const L = net[li], last = li === net.length - 1, z = new Array(L.out);
      for (let o = 0; o < L.out; o++) { let s = L.b[o]; const off = o * L.inn; for (let i = 0; i < L.inn; i++) s += L.W[off + i] * a[i]; z[o] = last ? 1 / (1 + Math.exp(-s)) : actF(s); }
      a = z; if (keep) acts.push(a);
    }
    return keep ? acts : a[0];
  }
  function trainStep() {
    const gW = net.map((L) => new Float64Array(L.W.length)), gb = net.map((L) => new Float64Array(L.out));
    let loss = 0, correct = 0;
    const P = state.pts;
    for (const [x, y, c] of P) {
      const acts = forward([x, y], true), p = acts[acts.length - 1][0];
      loss += -(c * Math.log(p + 1e-7) + (1 - c) * Math.log(1 - p + 1e-7));
      if ((p > 0.5 ? 1 : 0) === c) correct++;
      let delta = [p - c];
      for (let l = net.length - 1; l >= 0; l--) {
        const L = net[l], a = acts[l];
        for (let o = 0; o < L.out; o++) { gb[l][o] += delta[o]; const off = o * L.inn; for (let i = 0; i < L.inn; i++) gW[l][off + i] += delta[o] * a[i]; }
        if (l > 0) {
          const nd = new Array(L.inn);
          for (let i = 0; i < L.inn; i++) { let s = 0; for (let o = 0; o < L.out; o++) s += L.W[o * L.inn + i] * delta[o]; nd[i] = s * actD(a[i]); }
          delta = nd;
        }
      }
    }
    const n = P.length || 1, b1 = 0.9, b2 = 0.999; state.t++;
    const c1 = 1 - Math.pow(b1, state.t), c2 = 1 - Math.pow(b2, state.t);
    net.forEach((L, l) => {
      for (let k = 0; k < L.W.length; k++) { const g = gW[l][k] / n; L.mW[k] = b1 * L.mW[k] + (1 - b1) * g; L.vW[k] = b2 * L.vW[k] + (1 - b2) * g * g; L.W[k] -= state.lr * (L.mW[k] / c1) / (Math.sqrt(L.vW[k] / c2) + 1e-8); }
      for (let k = 0; k < L.out; k++) { const g = gb[l][k] / n; L.mb[k] = b1 * L.mb[k] + (1 - b1) * g; L.vb[k] = b2 * L.vb[k] + (1 - b2) * g * g; L.b[k] -= state.lr * (L.mb[k] / c1) / (Math.sqrt(L.vb[k] / c2) + 1e-8); }
    });
    state.epoch++;
    return { loss: loss / n, acc: correct / n };
  }

  /* ---------- colour ---------- */
  const A = [255, 122, 69], B = [91, 140, 255], BG = [8, 11, 24];
  /* v in [-1, 1]: positive is orange, negative is blue, 0 is the background */
  const paint = (data, k, v, base = 0.12, gain = 0.62) => {
    const c = v > 0 ? A : B, m = base + (gain - base) * Math.min(1, Math.abs(v));
    data[k] = BG[0] + (c[0] - BG[0]) * m; data[k + 1] = BG[1] + (c[1] - BG[1]) * m; data[k + 2] = BG[2] + (c[2] - BG[2]) * m; data[k + 3] = 255;
  };
  /* normalise one neuron's raw activation to [-1, 1] for drawing */
  const norm = (l, v, scale) => (l === net.length ? v * 2 - 1 : state.act === "relu" ? Math.tanh(v / (scale || 1)) * 2 - 1 : v);

  /* ---------- viewport ---------- */
  const G = 72, off = document.createElement("canvas"); off.width = G; off.height = G;
  const octx = off.getContext("2d"), img = octx.createImageData(G, G), grid = new Float32Array(G * G);
  let dims = null;
  function sizeView() {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    dims = { w: r.width, h: r.height };
  }
  function drawView() {
    if (!dims || !dims.w) sizeView();
    const { w, h } = dims, pk = state.peek;
    let scale = 1;
    if (pk && state.act === "relu") { scale = 0; for (let j = 0; j < G * G; j += 7) { const i = j % G, jj = (j / G) | 0; scale = Math.max(scale, forward([(i / (G - 1)) * 2 - 1, 1 - (jj / (G - 1)) * 2], true)[pk.l][pk.j]); } scale = scale / 2 || 1; }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const x = (i / (G - 1)) * 2 - 1, y = 1 - (j / (G - 1)) * 2, k = j * G + i;
      let v;
      if (pk) v = norm(pk.l, forward([x, y], true)[pk.l][pk.j], scale);
      else { const p = forward([x, y]); grid[k] = p; v = (p - 0.5) * 2; }
      paint(img.data, k * 4, v, 0.1, pk ? 0.7 : 0.42);
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, w, h);

    /* faint coordinate grid */
    ctx.strokeStyle = "rgb(255 255 255 / 0.06)"; ctx.lineWidth = 1;
    for (let q = 1; q < 4; q++) { const gx = (q / 4) * w, gy = (q / 4) * h; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

    if (!pk) contour(w, h);
    for (const [x, y, c] of state.pts) {
      const px = ((x + 1) / 2) * w, py = ((1 - y) / 2) * h;
      ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fillStyle = c ? "#ff7a45" : "#5b8cff"; ctx.globalAlpha = pk ? 0.35 : 1; ctx.fill();
      ctx.lineWidth = 1.3; ctx.strokeStyle = "rgb(255 255 255 / 0.9)"; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /* the decision boundary (p = 0.5) as a glowing line, traced with marching squares */
  function contour(w, h) {
    const sx = w / (G - 1), sy = h / (G - 1);
    ctx.beginPath();
    for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) {
      const a = grid[j * G + i] - 0.5, b = grid[j * G + i + 1] - 0.5, c = grid[(j + 1) * G + i + 1] - 0.5, d = grid[(j + 1) * G + i] - 0.5;
      const e = [];
      if ((a > 0) !== (b > 0)) e.push([i + a / (a - b), j]);
      if ((b > 0) !== (c > 0)) e.push([i + 1, j + b / (b - c)]);
      if ((d > 0) !== (c > 0)) e.push([i + d / (d - c), j + 1]);
      if ((a > 0) !== (d > 0)) e.push([i, j + a / (a - d)]);
      for (let q = 0; q + 1 < e.length; q += 2) { ctx.moveTo(e[q][0] * sx, e[q][1] * sy); ctx.lineTo(e[q + 1][0] * sx, e[q + 1][1] * sy); }
    }
    ctx.save();
    ctx.shadowColor = "rgb(255 255 255 / 0.8)"; ctx.shadowBlur = 8;
    ctx.strokeStyle = "rgb(255 255 255 / 0.85)"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }

  /* ---------- network map ---------- */
  const NG = 22;   // resolution of each neuron's picture
  const thumbs = document.createElement("canvas"), tctx = thumbs.getContext("2d");
  let M = null;    // layout of the map: node positions and sizes
  const MAXROWS = () => (innerWidth < 600 ? 6 : 8);
  function layoutMap() {
    if (!net) return;
    const W = mapCv.clientWidth || 600;
    const sizes = [2, ...net.map((L) => L.out)], cols = sizes.length, maxRows = MAXROWS();
    const shown = sizes.map((n) => Math.min(n, maxRows));
    const t = Math.round(Math.max(22, Math.min(46, W / (cols * 2.6)))), gap = Math.round(t * 0.28);
    const rows = Math.max(...shown), H = rows * t + (rows - 1) * gap + 40;
    const padX = t / 2 + 6, xs = sizes.map((_, i) => padX + (i * (W - padX * 2)) / (cols - 1));
    const nodes = shown.map((n, l) => Array.from({ length: n }, (_, j) => ({ l, j, x: xs[l], y: 14 + (H - 40) / 2 + (j - (n - 1) / 2) * (t + gap) })));
    M = { W, H, t, sizes, shown, nodes };
    const d = Math.min(devicePixelRatio || 1, 2);
    mapCv.style.height = `${H}px`;
    mapCv.width = Math.round(W * d); mapCv.height = Math.round(H * d);
    mctx.setTransform(d, 0, 0, d, 0, 0);
    thumbs.width = NG * (Math.max(...shown) || 1); thumbs.height = NG * cols;
  }
  /* each neuron's picture: one forward pass over a small grid, keeping every layer's activations */
  const tImg = () => tctx.createImageData(thumbs.width, thumbs.height);
  let tData = null;
  function renderThumbs() {
    if (!M) return;
    if (!tData || tData.width !== thumbs.width || tData.height !== thumbs.height) tData = tImg();
    const cols = M.sizes.length, raw = [];
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) raw.push(forward([(i / (NG - 1)) * 2 - 1, 1 - (j / (NG - 1)) * 2], true));
    for (let l = 0; l < cols; l++) {
      for (let n = 0; n < M.shown[l]; n++) {
        let scale = 1;
        if (state.act === "relu" && l > 0 && l < cols - 1) { scale = 0; for (const r of raw) scale = Math.max(scale, r[l][n]); scale = scale / 2 || 1; }
        for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
          const v = l === 0 ? (n === 0 ? (i / (NG - 1)) * 2 - 1 : 1 - (j / (NG - 1)) * 2) : norm(l, raw[j * NG + i][l][n], scale);
          paint(tData.data, ((l * NG + j) * thumbs.width + n * NG + i) * 4, v, 0.14, 0.78);
        }
      }
    }
    tctx.putImageData(tData, 0, 0);
  }
  const pulses = [];
  function drawMap(dt) {
    if (!M) return;
    const { W, H, t, nodes } = M;
    mctx.clearRect(0, 0, W, H);
    /* weights */
    for (let l = 0; l < nodes.length - 1; l++) {
      const L = net[l];
      for (const a of nodes[l]) for (const b of nodes[l + 1]) {
        const w = L.W[b.j * L.inn + a.j], m = Math.min(1, Math.abs(w) / 2);
        const pk = state.peek, lit = pk && ((pk.l === l && pk.j === a.j) || (pk.l === l + 1 && pk.j === b.j));
        mctx.strokeStyle = w > 0 ? `rgb(255 122 69 / ${(lit ? 0.5 : 0.08) + m * 0.5})` : `rgb(91 140 255 / ${(lit ? 0.5 : 0.08) + m * 0.5})`;
        mctx.lineWidth = 0.4 + m * 2.6;
        mctx.beginPath(); mctx.moveTo(a.x + t / 2, a.y); mctx.bezierCurveTo(a.x + t / 2 + 30, a.y, b.x - t / 2 - 30, b.y, b.x - t / 2, b.y); mctx.stroke();
      }
    }
    /* signals: small lights that travel along the strongest weights while the network trains */
    if (state.running && !reduce() && dt) {
      if (pulses.length < 36 && Math.random() < 0.7) {
        const l = Math.floor(Math.random() * (nodes.length - 1)), a = nodes[l][Math.floor(Math.random() * nodes[l].length)], b = nodes[l + 1][Math.floor(Math.random() * nodes[l + 1].length)];
        const w = net[l].W[b.j * net[l].inn + a.j];
        if (Math.abs(w) > 0.35) pulses.push({ a, b, p: 0, w, sp: 0.6 + Math.random() * 0.6 });
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const q = pulses[i]; q.p += dt * q.sp;
        if (q.p >= 1) { pulses.splice(i, 1); continue; }
        const u = q.p, x0 = q.a.x + t / 2, x3 = q.b.x - t / 2, x1 = x0 + 30, x2 = x3 - 30;
        const bz = (p0, p1, p2, p3) => (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u * u * p2 + u ** 3 * p3;
        const x = bz(x0, x1, x2, x3), y = bz(q.a.y, q.a.y, q.b.y, q.b.y);
        const g = mctx.createRadialGradient(x, y, 0, x, y, 7);
        g.addColorStop(0, q.w > 0 ? "rgb(255 190 150 / 0.95)" : "rgb(170 200 255 / 0.95)"); g.addColorStop(1, "rgb(0 0 0 / 0)");
        mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, 7, 0, Math.PI * 2); mctx.fill();
      }
    }
    /* neurons */
    mctx.imageSmoothingEnabled = true;
    nodes.forEach((col, l) => {
      col.forEach((n) => {
        const x = n.x - t / 2, y = n.y - t / 2, r = Math.max(4, t * 0.18), on = state.peek && state.peek.l === l && state.peek.j === n.j;
        mctx.save();
        mctx.beginPath(); mctx.roundRect(x, y, t, t, r); mctx.clip();
        mctx.drawImage(thumbs, n.j * NG, l * NG, NG, NG, x, y, t, t);
        mctx.restore();
        mctx.beginPath(); mctx.roundRect(x, y, t, t, r);
        mctx.lineWidth = on ? 2 : 1; mctx.strokeStyle = on ? "#f3f1ea" : "rgb(255 255 255 / 0.22)"; mctx.stroke();
      });
      const total = M.sizes[l];
      mctx.fillStyle = "#8d91a0"; mctx.font = "600 11px 'Hanken Grotesk', system-ui, sans-serif"; mctx.textAlign = "center";
      const label = l === 0 ? "Input x, y" : l === nodes.length - 1 ? "Output" : `Layer ${l}${total > col.length ? ` (+${total - col.length})` : ""}`;
      mctx.fillText(label, col[0].x, H - 8);
    });
  }
  function hitMap(e) {
    if (!M) return null;
    const r = mapCv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, h = M.t / 2 + 3;
    for (const col of M.nodes) for (const n of col) if (Math.abs(x - n.x) < h && Math.abs(y - n.y) < h && n.l > 0) return { l: n.l, j: n.j };
    return null;
  }
  function showPeek() {
    const el = $(".nn-peek");
    if (!state.peek) { el.hidden = true; return; }
    const { l, j } = state.peek, out = net && l === net.length;
    el.hidden = false;
    el.textContent = out ? "Showing the output neuron: the network's final answer" : `Showing neuron ${j + 1} of layer ${l}: what it responds to`;
  }

  /* ---------- training curve ---------- */
  function drawCurve() {
    const r = curveCv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    if (curveCv.width !== Math.round(r.width * d)) { curveCv.width = Math.round(r.width * d); curveCv.height = Math.round(r.height * d); }
    cctx.setTransform(d, 0, 0, d, 0, 0);
    const w = r.width, h = r.height, H = state.hist;
    cctx.clearRect(0, 0, w, h);
    cctx.strokeStyle = "rgb(255 255 255 / 0.08)"; cctx.lineWidth = 1;
    for (let q = 1; q < 3; q++) { cctx.beginPath(); cctx.moveTo(0, (q / 3) * h); cctx.lineTo(w, (q / 3) * h); cctx.stroke(); }
    if (H.length < 2) { cctx.fillStyle = "#8d91a0"; cctx.font = "500 12px 'Hanken Grotesk', system-ui"; cctx.fillText("The loss curve appears as the network trains", 10, h / 2 + 4); return; }
    const max = Math.max(0.1, ...H.map((p) => p[0])) * 1.08, X = (i) => (i / (H.length - 1)) * w;
    const Y = (v) => h - 4 - (v / max) * (h - 22);
    const g = cctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgb(255 122 69 / 0.28)"); g.addColorStop(1, "rgb(255 122 69 / 0)");
    cctx.beginPath(); H.forEach((p, i) => (i ? cctx.lineTo(X(i), Y(p[0])) : cctx.moveTo(0, Y(p[0])))); cctx.lineTo(w, h); cctx.lineTo(0, h); cctx.fillStyle = g; cctx.fill();
    cctx.beginPath(); H.forEach((p, i) => (i ? cctx.lineTo(X(i), Y(p[0])) : cctx.moveTo(0, Y(p[0])))); cctx.strokeStyle = "#ff7a45"; cctx.lineWidth = 1.6; cctx.stroke();
    cctx.beginPath(); H.forEach((p, i) => { const y = h - 4 - p[1] * (h - 22); i ? cctx.lineTo(X(i), y) : cctx.moveTo(0, y); }); cctx.strokeStyle = "rgb(243 241 234 / 0.55)"; cctx.setLineDash([3, 3]); cctx.lineWidth = 1; cctx.stroke(); cctx.setLineDash([]);
    cctx.font = "600 11px 'Hanken Grotesk', system-ui"; cctx.textAlign = "left";
    cctx.fillStyle = "#ff9a70"; cctx.fillText("Loss", 8, 13);
    cctx.fillStyle = "rgb(243 241 234 / 0.75)"; cctx.fillText("- - Accuracy", 44, 13);
  }

  /* ---------- dataset thumbnails ---------- */
  root.querySelectorAll(".nn-sets button").forEach((b) => {
    const c = b.querySelector("canvas").getContext("2d");
    seed = 7; const pts = GEN[b.dataset.data](160);
    c.fillStyle = "#0a0d1c"; c.fillRect(0, 0, 96, 96);
    for (const [x, y, k] of pts) { c.beginPath(); c.arc(((x + 1) / 2) * 96, ((1 - y) / 2) * 96, 2, 0, Math.PI * 2); c.fillStyle = k ? "#ff7a45" : "#5b8cff"; c.fill(); }
  });

  /* ---------- loop ---------- */
  const out = (k, v) => { $(`[data-s="${k}"]`).textContent = v; };
  let raf = 0, visible = false, lastStat = 0, lastT = 0, frameN = 0;
  function loop(t) {
    raf = 0;
    if (!visible) return;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t;
    if (state.running) {
      let r;
      for (let s = 0; s < 3; s++) r = trainStep();
      if (state.epoch % 6 < 3) { state.hist.push([r.loss, r.acc]); if (state.hist.length > 240) state.hist.splice(0, state.hist.length - 240); }
      if (t - lastStat > 140) { lastStat = t; out("epoch", state.epoch.toLocaleString()); out("loss", r.loss.toFixed(3)); out("acc", Math.round(r.acc * 100) + "%"); drawCurve(); }
    }
    if (state.running || frameN % 4 === 0) drawView();
    if (frameN++ % 3 === 0) renderThumbs();
    drawMap(dt);
    if (state.running || pulses.length) raf = requestAnimationFrame(loop);
    else { lastT = 0; }
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
  const redraw = () => { drawView(); renderThumbs(); drawMap(0); drawCurve(); };

  function load() { seed = 7; state.pts = GEN[state.data](220); build(); redraw(); out("epoch", 0); out("loss", "—"); out("acc", "—"); kick(); }

  /* ---------- controls ---------- */
  const radio = (sel, b) => root.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-checked", String(x === b)));
  root.querySelectorAll("[data-data]").forEach((b) => b.addEventListener("click", () => { radio("[data-data]", b); state.data = b.dataset.data; load(); }));
  root.querySelectorAll("[data-cls]").forEach((b) => b.addEventListener("click", () => { radio("[data-cls]", b); state.cls = +b.dataset.cls; }));
  root.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => { radio("[data-act]", b); state.act = b.dataset.act; build(); redraw(); kick(); }));
  root.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => {
    state.layers = Math.max(1, Math.min(4, state.layers + +b.dataset.step));
    $('[data-o="layers"]').textContent = state.layers;
    root.querySelector('[data-step="-1"]').disabled = state.layers === 1;
    root.querySelector('[data-step="1"]').disabled = state.layers === 4;
    build(); redraw(); kick();
  }));
  root.querySelectorAll("[data-i]").forEach((inp) => inp.addEventListener("input", () => {
    const k = inp.dataset.i, v = +inp.value;
    if (k === "lr") { state.lr = LRS[v]; $('[data-o="lr"]').textContent = LRS[v]; return; }
    state[k] = v; $(`[data-o="${k}"]`).textContent = v; build(); redraw(); kick();
  }));
  const playBtn = $('[data-a="play"]');
  playBtn.addEventListener("click", () => { state.running = !state.running; playBtn.textContent = state.running ? "Pause training" : "Resume training"; kick(); });
  $('[data-a="reset"]').addEventListener("click", () => { build(); redraw(); out("epoch", 0); kick(); });
  cv.addEventListener("click", (e) => {
    const r = cv.getBoundingClientRect();
    state.pts.push([((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, state.cls]);
    drawView(); kick();
  });
  const setPeek = (p) => {
    const same = p && state.peek && p.l === state.peek.l && p.j === state.peek.j;
    if (same || (!p && !state.peek)) return;
    state.peek = p; showPeek(); drawView(); drawMap(0);
  };
  mapCv.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const h = hitMap(e); mapCv.style.cursor = h ? "pointer" : "default"; setPeek(h); } });
  mapCv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") setPeek(null); });
  mapCv.addEventListener("click", (e) => {
    const h = hitMap(e);
    if (e.pointerType !== "mouse") setPeek(h && state.peek && h.l === state.peek.l && h.j === state.peek.j ? null : h);
  });
  if (!matchMedia("(hover: hover)").matches) $(".nn-hint").textContent = "Tap a neuron to see it full size; tap it again to go back.";

  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { dims = null; layoutMap(); redraw(); }, 120); });

  if (reduce()) { state.running = false; playBtn.textContent = "Start training"; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { lastT = 0; kick(); } }, { threshold: 0.05 }).observe(root);
  load();
})();
