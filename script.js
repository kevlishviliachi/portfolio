// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Day / night mode (choice is saved in the browser)
const root = document.documentElement;
const toggle = document.getElementById("theme");
function syncToggle() {
  const light = root.dataset.theme === "light";
  toggle.textContent = light ? "☾ DARK" : "☀ LIGHT";
  toggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
}
syncToggle();
toggle.addEventListener("click", () => {
  document.body.classList.add("theme-anim");
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  localStorage.setItem("theme", root.dataset.theme);
  syncToggle();
  setTimeout(() => document.body.classList.remove("theme-anim"), 350);
});

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Text "decode" effect: random characters resolve into the real text
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>%#*+=-_:;?!$@~";
function scramble(el) {
  // collect text nodes so <br> line breaks are kept
  const nodes = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) nodes.push({ node: walk.currentNode, text: walk.currentNode.textContent });
  const duration = 900;
  const start = performance.now();
  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    nodes.forEach(({ node, text }) => {
      const fixed = Math.floor(text.length * p);
      let out = text.slice(0, fixed);
      for (let i = fixed; i < text.length; i++) {
        out += /\s/.test(text[i]) ? text[i] : CHARS[(Math.random() * CHARS.length) | 0];
      }
      node.textContent = out;
    });
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    if (e.target.classList.contains("scramble")) scramble(e.target);
    else e.target.classList.add("visible");
    io.unobserve(e.target);
  });
}, { threshold: 0.2 });

// Case videos always play. If the browser blocks autoplay (e.g. Low Power Mode),
// try again on the visitor's first tap, click or scroll.
const vids = document.querySelectorAll("video[autoplay]");
function playAll() { vids.forEach((v) => { v.muted = true; if (v.paused) v.play().catch(() => {}); }); }
playAll();
["pointerdown", "touchstart", "scroll", "keydown"].forEach((ev) =>
  addEventListener(ev, playAll, { once: true, passive: true }));

if (reduceMotion) {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
} else {
  document.querySelectorAll(".reveal, .scramble").forEach((el) => io.observe(el));
}
