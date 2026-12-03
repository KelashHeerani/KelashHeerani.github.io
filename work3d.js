/* Selected work: six projects, each on its own rotating 3D planet.
   Flow (as in the reference): overview (title centred, planet rising from the
   bottom, neighbours at the edges) -> explore (planet moves right, details on
   the left) -> dive (into the planet's surface, with the live demo). */

(() => {
  const stage = document.getElementById("stage");
  if (!stage) return;
  const canvas = stage.querySelector(".stage-canvas");
  const q = (s) => stage.querySelector(s);
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = PROJECTS.length;
  let index = 0, state = "overview";

  /* ---------------- text layers ---------------- */
  const pager = q("[data-pager]");
  pager.innerHTML = PROJECTS.map((p, i) => `<button type="button" role="tab" aria-label="${esc(p.name)}" data-go="${i}"><i></i></button>`).join("");
  q("[data-total]").textContent = N;

  const exHTML = (p) => `
    <p class="ex-domain">${esc(DOMAINS[p.domain])}${draftTag()}</p>
    <h3 class="ex-title">${esc(p.name)}</h3>
    <p class="ex-summary">${esc(p.summary)}</p>
    <ol class="ex-steps">${p.steps.map(([l, t]) => `<li><span>${esc(l)}</span><p>${esc(t)}</p></li>`).join("")}</ol>
    <ul class="ex-stack" aria-label="Built with">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    <div class="ex-actions">
      <button type="button" class="btn btn--primary" data-dive>${icon("play")}See it working</button>
      ${p.links.code ? `<a class="btn" href="${esc(p.links.code)}" target="_blank" rel="noopener">${icon("code")}Source</a>` : ""}
      ${p.links.demo ? `<a class="btn" href="${esc(p.links.demo)}" target="_blank" rel="noopener">${icon("link")}Live site</a>` : ""}
      <button type="button" class="btn btn--quiet" data-overview>Back</button>
    </div>`;

  const previews = {};
  const dvHTML = (p) => `
    <div class="dv-copy">
      <p class="ex-domain">${esc(DOMAINS[p.domain])}</p>
      <h3 class="dv-title">${esc(p.name)}</h3>
      <p class="dv-line">${esc(p.line)}</p>
      <p class="dv-note">Interactive demo with synthetic data.</p>
    </div>
    <div class="dv-demo" data-slot></div>`;
  const mountDemo = (p) => {
    if (!previews[p.id]) {
      const fig = document.createElement("figure");
      fig.className = "window";
      fig.innerHTML = `<div class="window-bar"><span class="window-title">${esc(p.name)}</span><span class="window-tag">Demo · synthetic data</span></div><div class="window-body"></div>`;
      previews[p.id] = { fig, mounted: false };
    }
    const pv = previews[p.id];
    q("[data-dv] [data-slot]").append(pv.fig);
    if (!pv.mounted) { pv.mounted = true; window.mountPreview?.(pv.fig.querySelector(".window-body"), p.preview); }
  };

  function renderText(animate) {
    const p = PROJECTS[index];
    const prev = PROJECTS[(index - 1 + N) % N], next = PROJECTS[(index + 1) % N];
    const ov = q(".ov");
    const apply = () => {
      q("[data-title]").textContent = p.name;
      q("[data-domain]").textContent = DOMAINS[p.domain];
      q("[data-line]").textContent = p.line;
      q("[data-count]").textContent = index + 1;
      q("[data-prev-name]").textContent = prev.name;
      q("[data-next-name]").textContent = next.name;
      q("[data-ex]").innerHTML = exHTML(p);
      q("[data-dv]").innerHTML = dvHTML(p);
      $$("[data-go]", pager).forEach((b, i) => b.setAttribute("aria-selected", String(i === index)));
      ov.classList.remove("is-swap");
    };
    if (animate && !reduce()) { ov.classList.add("is-swap"); setTimeout(apply, 280); } else apply();
  }

  function setState(s) {
    state = s;
    stage.dataset.state = s;
    if (s === "dive") mountDemo(PROJECTS[index]);
    const focusEl = s === "explore" ? q(".ex") : s === "dive" ? q(".dv") : null;
    if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), 450);
  }
  function go(i) {
    const n = ((i % N) + N) % N;
    if (n === index && state === "overview") return;
    index = n;
    if (state !== "overview") setState("overview");
    renderText(true);
  }
  window.workGo = (i) => { index = (i + N) % N; renderText(false); setState("explore"); };

  stage.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.matches("[data-explore]")) setState("explore");
    else if (t.matches("[data-dive]")) setState("dive");
    else if (t.matches("[data-overview]")) setState("overview");
    else if (t.matches("[data-back]")) setState("explore");
    else if (t.matches("[data-prev]")) go(index - 1);
    else if (t.matches("[data-next]")) go(index + 1);
    else if (t.matches("[data-go]")) go(+t.dataset.go);
  });
  addEventListener("keydown", (e) => {
    const r = stage.getBoundingClientRect();
    const inView = r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5;
    if (!inView || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector("dialog[open]")) return;
    if (e.key === "Escape" && state !== "overview") { e.preventDefault(); setState(state === "dive" ? "explore" : "overview"); }
    else if (state === "overview" && e.key === "ArrowRight") go(index + 1);
    else if (state === "overview" && e.key === "ArrowLeft") go(index - 1);
  });
  /* swipe between projects on touch screens */
  let sx = null;
  stage.addEventListener("touchstart", (e) => { if (state === "overview") sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1)); });

  renderText(false);

  /* ---------------- 3D ---------------- */
  if (!window.THREE || !window.PLANET_TEX) { q(".stage-fallback").hidden = false; stage.classList.add("no-3d"); return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { q(".stage-fallback").hidden = false; stage.classList.add("no-3d"); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 200);
  camera.position.set(0, 0, 10);
  scene.add(new THREE.AmbientLight(0xffffff, 0.16));
  const sun = new THREE.DirectionalLight(0xfff4e6, 3.1);
  sun.position.set(-6, 3.5, 7);
  scene.add(sun);

  /* deep-space backdrop that parallaxes during the dive */
  {
    const g = new THREE.BufferGeometry(), n = 1800, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 40 + Math.random() * 40, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th); pos[i * 3 + 2] = -Math.abs(r * Math.cos(ph)) - 5;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.8 })));
  }

  const loader = new THREE.TextureLoader();
  const tex = (key) => { const t = loader.load(PLANET_TEX[key]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  const LOOK = {
    mars: { tilt: 0.44, spin: 0.16, glow: 0xff9a6b, glowPow: 0.55 },
    venus: { tilt: 0.06, spin: -0.07, glow: 0xffe1a8, glowPow: 0.9 },
    earth: { tilt: 0.41, spin: 0.14, glow: 0x6fa8ff, glowPow: 1.0, clouds: true },
    neptune: { tilt: 0.49, spin: 0.18, glow: 0x5d8bff, glowPow: 0.9 },
    jupiter: { tilt: 0.05, spin: 0.24, glow: 0xffd9b0, glowPow: 0.5 },
    saturn: { tilt: 0.47, spin: 0.22, glow: 0xffe6b8, glowPow: 0.5, ring: true },
  };
  const glowMat = (color, power) => new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, p: { value: power } },
    vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 c; uniform float p; varying vec3 vN; varying vec3 vV; void main(){ float d = abs(dot(vN, vV)); float f = pow(d, 5.0); gl_FragColor = vec4(c, f * p * 0.55); }",
    transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false,
  });

  const sphereGeo = new THREE.SphereGeometry(1, 128, 128);
  const planets = PROJECTS.map((p) => {
    const L = LOOK[p.planet] || LOOK.mars;
    const root = new THREE.Group();         // position + scale (layout)
    const tilt = new THREE.Group();         // axial tilt
    tilt.rotation.z = L.tilt;
    root.add(tilt);
    const body = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ map: tex(p.planet), roughness: 1, metalness: 0 }));
    tilt.add(body);
    let clouds = null;
    if (L.clouds) {
      clouds = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ alphaMap: tex("earth-clouds"), color: 0xffffff, transparent: true, depthWrite: false, roughness: 1 }));
      clouds.scale.setScalar(1.012);
      tilt.add(clouds);
    }
    if (L.ring) {
      const geo = new THREE.RingGeometry(1.24, 2.25, 160, 1);
      const pos = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - 1.24) / (2.25 - 1.24), 0.5); }
      const ringTex = tex("saturn-ring");
      const ring = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ringTex, alphaMap: ringTex, transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }
    const glow = new THREE.Mesh(sphereGeo, glowMat(L.glow, L.glowPow));
    glow.scale.setScalar(1.09);
    root.add(glow);
    root.userData = { body, clouds, spin: L.spin, ringScale: L.ring ? 2.25 : 1 };
    root.scale.setScalar(0.001);
    root.position.set(0, -12, -20);
    scene.add(root);
    return root;
  });

  /* ---------------- layout per state ---------------- */
  let W = 1, Hh = 1, Wd = 1;
  const resize = () => {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    W = r.width; Hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z; Wd = Hh * camera.aspect;
  };
  addEventListener("resize", resize); resize();

  const target = (i) => {
    const rel = ((i - index) % N + N + Math.floor(N / 2)) % N - Math.floor(N / 2); // -3..2
    const narrow = camera.aspect < 0.9;
    const P = planets[i], ringK = P.userData.ringScale > 1 ? 1.75 : 1;
    if (state === "overview") {
      if (rel === 0) { const R = Math.min(narrow ? Wd * 0.82 : Wd * 0.45, Hh * 1.1) / ringK; return { x: 0, y: -Hh - R * 0.18 * ringK + (ringK > 1 ? R * 0.6 : 0), z: 0, s: R }; }
      if (Math.abs(rel) === 1) { const R = (narrow ? Wd * 0.2 : Hh * 0.17) / ringK; return { x: rel * (Wd + R * 0.15), y: narrow ? Hh * 0.05 : -Hh * 0.02, z: 0, s: R }; }
      return { x: Math.sign(rel || 1) * Wd * 2.2, y: 0, z: -6, s: 0.001 };
    }
    if (rel !== 0) return { x: Math.sign(rel || 1) * Wd * 2.4, y: 0, z: -4, s: 0.001 };
    if (state === "explore") {
      if (narrow) { const R = Wd * 0.5 / ringK; return { x: 0, y: Hh - R * ringK * 1.25, z: 0, s: R }; }
      const R = Math.min(Hh * 0.66, Wd * 0.36) / ringK; return { x: Wd * 0.45, y: -Hh * 0.02, z: 0, s: R };
    }
    if (narrow) return { x: 0, y: Hh * 0.9, z: 0, s: Wd * 1.6 / ringK };
    return { x: -Wd * 0.62, y: -Hh * 0.08, z: 0, s: Hh * 1.55 / (ringK > 1 ? 1.15 : 1) };   // dive: close over the planet, curve still visible
  };

  /* pointer: hover the main planet to show it is clickable; click to explore */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let mx = 0, my = 0;
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    for (let i = 0; i < N; i++) { const h = ray.intersectObject(planets[i].userData.body, false); if (h.length) return i; }
    return -1;
  };
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
    if (e.target === canvas || e.target.closest(".ov") === null) {
      const i = state === "dive" ? -1 : hit(e);
      stage.classList.toggle("is-pointing", i >= 0);
    }
  });
  stage.addEventListener("click", (e) => {
    if (e.target.closest("button, a, .ex-in, .dv-in, .window")) return;
    if (state === "dive") return;
    const i = hit(e);
    if (i < 0) return;
    if (i === index) setState(state === "overview" ? "explore" : "dive");
    else go(i);
  });

  /* ---------------- loop ---------------- */
  let visible = false, raf = 0, last = performance.now();
  const tmp = new THREE.Vector3();
  const frame = (t) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const k = reduce() ? 1 : 1 - Math.exp(-dt * 3.4);
    planets.forEach((P, i) => {
      const g = target(i);
      tmp.set(g.x, g.y, g.z);
      P.position.lerp(tmp, k);
      const s = P.scale.x + (g.s - P.scale.x) * k;
      P.scale.setScalar(Math.max(0.001, s));
      if (!reduce()) {
        const boost = state === "dive" && i === index ? 0.35 : 1;
        P.userData.body.rotation.y += dt * P.userData.spin * boost;
        if (P.userData.clouds) P.userData.clouds.rotation.y += dt * P.userData.spin * 1.25 * boost;
      }
    });
    if (!reduce()) { camera.position.x += (mx * 0.5 - camera.position.x) * 0.04; camera.position.y += (-my * 0.35 - camera.position.y) * 0.04; camera.lookAt(0, 0, 0); }
    renderer.render(scene, camera);
    if (visible) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }, { threshold: 0.01 }).observe(stage);
  /* first frame lands the layout immediately so nothing flies in from nowhere */
  planets.forEach((P, i) => { const g = target(i); P.position.set(g.x, g.y, g.z); P.scale.setScalar(Math.max(0.001, g.s)); });
  renderer.render(scene, camera);
})();
