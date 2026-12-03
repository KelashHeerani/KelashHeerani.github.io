/* Phones: the floating section dock. It appears once the visitor scrolls past the hero
   and highlights the section in view. */
(() => {
  const dock = document.querySelector(".dock");
  if (!dock) return;
  const links = [...dock.querySelectorAll("a")];
  const home = document.getElementById("home");
  new IntersectionObserver(([e]) => dock.classList.toggle("is-in", !e.isIntersecting || e.intersectionRatio < 0.35), { threshold: [0, 0.35] }).observe(home);
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const seen = new Map();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.intersectionRect.height : 0));
    let best = null, bh = 0;
    seen.forEach((h, id) => { if (h > bh) { bh = h; best = id; } });
    links.forEach((a) => { const on = a.getAttribute("href") === `#${best}`; a.classList.toggle("is-active", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
  }, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
  sections.forEach((s) => io.observe(s));
})();
