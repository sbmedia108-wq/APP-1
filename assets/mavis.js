// Ask Mavis: the hero phone flicks through real screens with speech bubbles,
// and sections ease in as they scroll into view. Holds still for reduced motion.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("mv-js");

// scroll reveals (once each)
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
}, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll("[data-rise], #photo .frame-phone, #scams .frame-phone, .family-photo, #how article").forEach((el) => io.observe(el));
document.querySelectorAll("[data-rise-group]").forEach((g) => [...g.children].forEach((c, i) => { c.style.setProperty("--d", `${i * 120}ms`); c.setAttribute("data-rise", ""); io.observe(c); }));
document.querySelectorAll("#how article").forEach((a, i) => a.style.setProperty("--d", `${i * 220}ms`));

// the hero story: someone says what's wrong, Mavis answers, the fix appears
const device = document.querySelector(".hero .device");
if (device) {
  const scenes = [
    { src: "img/home.jpg", them: "My telly's gone blue!", mavis: null },
    { src: "img/netflix-picker.jpg", them: null, mavis: "No problem. Let's sort it out." },
    { src: "img/tv-step.jpg", them: null, mavis: "One small step at a time." },
    { src: "img/photo.jpg", them: "What's this message?", mavis: "Take a photo. I'll help." },
  ];
  const stage = device.parentElement;
  device.classList.add("mv-float");
  const first = device.querySelector("img");
  const imgs = scenes.map((s, i) => {
    const im = i === 2 ? first : Object.assign(new Image(), { src: s.src, alt: "", decoding: "async" });
    im.classList.add("mv-screen");
    if (im !== first) device.appendChild(im);
    return im;
  });
  const bubble = (cls) => { const b = document.createElement("div"); b.className = `mv-bubble ${cls}`; b.setAttribute("aria-hidden", "true"); stage.appendChild(b); return b; };
  const them = bubble("mv-bubble--them"), mavis = bubble("mv-bubble--mavis");
  for (const [cls, text] of [["a", "Big writing"], ["b", "Reads it out loud"], ["c", "No jargon"]]) {
    const s = document.createElement("span"); s.className = `mv-sticker mv-sticker--${cls}`; s.textContent = text; s.setAttribute("aria-hidden", "true"); stage.appendChild(s);
  }
  const say = (b, text) => { if (text) { b.textContent = text; b.classList.add("is-on"); } else b.classList.remove("is-on"); };
  let i = still ? 2 : 0, timer = null;
  const show = (n) => {
    imgs.forEach((im, k) => { im.classList.toggle("is-on", k === n); im.classList.toggle("is-off", k !== n && im.classList.contains("is-on")); });
    say(them, scenes[n].them); setTimeout(() => say(mavis, scenes[n].mavis), still ? 0 : 700);
  };
  show(i);
  if (!still) {
    const tick = () => { i = (i + 1) % scenes.length; show(i); };
    const start = () => { if (!timer) timer = setInterval(tick, 3600); };
    const stop = () => { clearInterval(timer); timer = null; };
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(stage);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }
}

// Until the waitlist has somewhere to go, say so kindly instead of pretending to save it.
document.querySelectorAll("form[data-not-open]").forEach((f) => {
  if (f.dataset.endpoint) return;
  f.addEventListener("submit", (e) => {
    e.preventDefault(); e.stopImmediatePropagation();
    let note = f.querySelector(".mv-note");
    if (!note) { note = document.createElement("p"); note.className = "mv-note"; note.setAttribute("role", "status"); f.appendChild(note); }
    note.textContent = f.dataset.notOpen;
  }, true);
});

/* Sound: tap a "Hear Mavis" button to play; tap again to stop. Only one plays at a time. */
(function () {
  var buttons = document.querySelectorAll('.mv-listen[data-audio]');
  if (!buttons.length) return;
  var audio = null, current = null;
  function reset() { if (current) { current.classList.remove('is-playing'); current.setAttribute('aria-pressed', 'false'); } current = null; }
  buttons.forEach(function (btn) {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () {
      if (current === btn && audio && !audio.paused) { audio.pause(); audio.currentTime = 0; reset(); return; }
      if (audio) { audio.pause(); reset(); }
      audio = new Audio(btn.getAttribute('data-audio'));
      current = btn; btn.classList.add('is-playing'); btn.setAttribute('aria-pressed', 'true');
      audio.addEventListener('ended', reset);
      audio.addEventListener('error', reset);
      var p = audio.play(); if (p && p.catch) p.catch(reset);
    });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && audio) { audio.pause(); reset(); } });
})();
