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

/* Bigger text: tap to go Normal → Big → Bigger → Normal. Remembered on this device. */
(function () {
  var sizes = ["", "big", "bigger"], labels = ["Bigger text", "Even bigger", "Normal text"];
  var root = document.documentElement, btns = document.querySelectorAll("[data-textsize]");
  var cur = 0; try { cur = Math.max(0, sizes.indexOf(localStorage.getItem("mv-text") || "")); } catch (e) {}
  function apply() {
    if (sizes[cur]) root.setAttribute("data-text", sizes[cur]); else root.removeAttribute("data-text");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", cur ? "true" : "false");
      b.setAttribute("aria-label", cur === 2 ? "Make the writing normal size" : "Make the writing bigger");
      var l = b.querySelector(".mv-textsize__label"); if (l) l.textContent = labels[cur];
    });
  }
  apply();
  btns.forEach(function (b) { b.addEventListener("click", function () { cur = (cur + 1) % 3; try { localStorage.setItem("mv-text", sizes[cur]); } catch (e) {} apply(); }); });
})();

/* Guide search: every guide in the app, searchable by word, filterable by topic. */
(function () {
  var box = document.querySelector("[data-guides]"); if (!box) return;
  var input = box.querySelector(".guides__search"), chips = box.querySelector(".guides__chips"), list = box.querySelector(".guides__list"),
      count = box.querySelector(".guides__count"), more = box.querySelector(".guides__more");
  var data = null, cat = "", showAll = false, LIMIT = 12;
  // Everyday words people use, and what the guides call them.
  var SAME = {
    telly: ["tv", "telly", "television"], television: ["tv", "television", "telly"], tele: ["tv"], box: ["tv", "box"],
    mobile: ["phone", "mobile"], mobiles: ["phone"], smartphone: ["phone"], cellphone: ["phone"], iphone: ["phone", "iphone"],
    ipad: ["tablet", "ipad"], tab: ["tablet"], computer: ["computer", "laptop", "email", "internet"], laptop: ["laptop", "computer", "internet"],
    doctor: ["doctor", "gp"], doctors: ["doctor", "gp"], surgery: ["gp", "doctor"], chemist: ["prescription", "pharmacy"], pharmacy: ["prescription", "pharmacy"], tablets: ["prescription", "tablet"],
    pictures: ["photo", "picture"], pics: ["photo"], camera: ["camera", "photo"], video: ["video", "facetime", "zoom"],
    internet: ["internet", "wifi", "online"], broadband: ["wifi", "internet", "broadband"], router: ["wifi", "router"],
    message: ["message", "text", "whatsapp"], messages: ["message", "text", "whatsapp"], texts: ["text", "message"], sms: ["text"],
    bank: ["bank"], banking: ["bank"], money: ["bank", "pay", "money"], card: ["card", "pay"],
    fraud: ["scam"], scammer: ["scam"], scams: ["scam"], dodgy: ["scam"], suspicious: ["scam"],
    sound: ["sound", "volume", "loud", "quiet"], volume: ["volume", "sound"], quiet: ["quiet", "sound", "volume", "silent"], loud: ["loud", "volume", "sound"],
    writing: ["text size", "bigger", "writing"], bigger: ["bigger", "text size"], font: ["text size"],
    battery: ["battery", "charg"], charger: ["charg"], charging: ["charg"],
    netflix: ["netflix"], iplayer: ["iplayer"], bbc: ["iplayer", "bbc"], youtube: ["youtube"],
    password: ["password"], pin: ["pin", "password", "code"], login: ["sign in", "password", "log in"], "sign-in": ["sign in"]
  };
  var STOP = ["my", "the", "a", "an", "is", "it", "its", "to", "on", "in", "of", "how", "do", "i", "with", "and", "not", "wont", "doesnt", "cant", "working", "help"];
  var esc = function (t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var norm = function (t) { return t.toLowerCase().replace(/[’']/g, "").replace(/wi-?fi/g, "wifi"); };
  function render() {
    var words = norm(input.value).replace(/\bwhats app\b/g, "whatsapp").split(/\s+/).filter(function (w) { return w && STOP.indexOf(w) === -1; }), emoji = {};
    data.cats.forEach(function (c) { emoji[c.id] = c.emoji; });
    var hits = data.guides.filter(function (g) {
      if (cat && g.c !== cat) return false;
      var hay = norm(g.t + " " + g.k + " " + (data.label[g.c] || ""));
      return words.every(function (w) { return (SAME[w] || [w]).some(function (x) { return hay.indexOf(x) !== -1; }); });
    });
    var shown = (showAll || words.length || cat) ? hits : hits.slice(0, LIMIT);
    list.innerHTML = shown.map(function (g) {
      var t = esc(g.t);
      words.forEach(function (w) { if (w.length > 1) t = t.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
      return '<li><span aria-hidden="true">' + (emoji[g.c] || "📘") + "</span>" + t + "</li>";
    }).join("") || '<li class="guides__empty">Nothing with that word yet. Mavis may still be able to help: in the app, just tell her what’s wrong in your own words.</li>';
    count.textContent = hits.length === data.guides.length && !words.length ? "All " + hits.length + " guides" : hits.length + (hits.length === 1 ? " guide" : " guides") + " found";
    more.hidden = shown.length >= hits.length;
    more.textContent = "Show all " + hits.length + " guides";
  }
  fetch("data/guides.json").then(function (r) { return r.json(); }).then(function (d) {
    data = d; data.label = {};
    d.cats.forEach(function (c) { data.label[c.id] = c.label; });
    var html = '<button type="button" class="guides__chip" aria-pressed="true" data-cat="">All</button>';
    d.cats.forEach(function (c) { html += '<button type="button" class="guides__chip" aria-pressed="false" data-cat="' + c.id + '"><span aria-hidden="true">' + c.emoji + "</span> " + esc(c.label) + "</button>"; });
    chips.innerHTML = html;
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".guides__chip"); if (!b) return;
      cat = b.getAttribute("data-cat");
      chips.querySelectorAll(".guides__chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      render();
    });
    input.addEventListener("input", render);
    more.addEventListener("click", function () { showAll = true; render(); });
    render();
  }).catch(function () { count.textContent = "Ask Mavis has 156 guides, from the TV to the GP."; });
})();

/* Share: copy the link, and use the phone's own share sheet where there is one. */
(function () {
  var card = document.querySelector(".share-card"); if (!card) return;
  var status = card.querySelector(".share-card__status"), url = "https://askmavis.online";
  var copy = card.querySelector("[data-share-copy]");
  copy.addEventListener("click", function () {
    var done = function () { status.textContent = "Link copied. Paste it into a message."; };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { status.textContent = "The link is: " + url; });
    else status.textContent = "The link is: " + url;
  });
})();
