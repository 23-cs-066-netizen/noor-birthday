// ================= SETTINGS =================
   // test ke liye true, ASLI USE se pehle FALSE kar dena
const REAL_DATE = new Date("2026-12-10T00:00:00");   // 10 Dec raat 12 bje
const PASSWORD  = "noor";
const SKIP_TIMER = false;
const TEST_MODE  = false;
// ============================================

const TARGET_DATE = TEST_MODE ? new Date(Date.now() + 12000) : REAL_DATE;

const countdownScreen = document.getElementById("countdown-screen");
const passwordScreen  = document.getElementById("password-screen");
const mainPage = document.getElementById("main");
const curtain  = document.getElementById("curtain");
const input    = document.getElementById("password");
const field    = document.getElementById("field");
const errorEl  = document.getElementById("error");
const hintEl   = document.getElementById("hint");
const progress = document.getElementById("progress");
let unlocked = false;

/* ---------- Curtain transition ---------- */
function curtainTo(change, after) {
  curtain.classList.add("closed");
  setTimeout(() => {
    change();
    curtain.classList.remove("closed");
    if (after) setTimeout(after, 700);
  }, 1000);
}

/* ---------- Countdown ---------- */
const pad = n => String(n).padStart(2, "0");
const els = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds")
};
function setNum(el, val) {
  if (el.textContent !== val) {
    el.textContent = val;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }
}
let timerInterval;
function showPassword() {
  curtainTo(() => {
    countdownScreen.classList.add("hidden");
    passwordScreen.classList.remove("hidden");
  }, () => input.focus());
}
function updateTimer() {
  const diff = TARGET_DATE - new Date();
  if (diff <= 0) {
    clearInterval(timerInterval);
    setNum(els.days, "00"); setNum(els.hours, "00"); setNum(els.minutes, "00"); setNum(els.seconds, "00");
    showPassword();
    return;
  }
  setNum(els.days,    pad(Math.floor(diff / 86400000)));
  setNum(els.hours,   pad(Math.floor(diff / 3600000) % 24));
  setNum(els.minutes, pad(Math.floor(diff / 60000) % 60));
  setNum(els.seconds, pad(Math.floor(diff / 1000) % 60));
}
if (SKIP_TIMER || new Date() >= TARGET_DATE)  {
  countdownScreen.classList.add("hidden");
  passwordScreen.classList.remove("hidden");
} else {
  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);
}

/* ---------- Password ---------- */
function checkPassword() {
  if (input.value.trim().toLowerCase() === PASSWORD) {
    errorEl.textContent = "";
    curtainTo(() => {
      passwordScreen.classList.add("hidden");
      mainPage.classList.remove("hidden");
      progress.classList.remove("hidden");
      window.scrollTo(0, 0);
      unlocked = true;
    }, () => { initReveal(); startFireworks(); });
  } else {
    errorEl.textContent = "Incorrect password";
    field.classList.remove("shake");
    void field.offsetWidth;
    field.classList.add("shake");
    input.value = "";
    hintEl.classList.remove("hidden");   // pehli galti ke baad hint
  }
}
document.getElementById("unlock-btn").addEventListener("click", checkPassword);
input.addEventListener("keydown", e => { if (e.key === "Enter") checkPassword(); });

/* ---------- Text splitting ---------- */
function splitNode(node, state) {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "wd";
        [...part].forEach(c => {
          const s = document.createElement("span");
          s.className = "ch"; s.textContent = c;
          s.style.setProperty("--i", state.i++);
          w.appendChild(s);
        });
        frag.appendChild(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== "BR") splitNode(n, state);
  });
}
document.querySelectorAll(".split").forEach(el => splitNode(el, { i: 0 }));

/* message words */
const wordsEl = document.querySelector(".words");
wordsEl.innerHTML = wordsEl.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
const wordSpans = [...wordsEl.querySelectorAll(".w")];

/* marquees */
document.querySelectorAll(".marquee").forEach(m => {
  const items = m.dataset.items.split("|");
  let html = "";
  for (let k = 0; k < 4; k++) items.forEach((t, i) => { html += `<span class="${i % 2 ? "fill" : ""}">${t}</span><i></i>`; });
  m.querySelector(".track").innerHTML = html;
});

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll(".obs").forEach(el => io.observe(el));
}

/* ---------- Scroll effects: progress, parallax, words ---------- */
const parallax = [...document.querySelectorAll("[data-speed]")];
const msgSection = document.querySelector(".message");
let ticking = false;
function onScroll() {
  if (!unlocked) return;
  const vh = innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

  parallax.forEach(el => {
    const speed = parseFloat(el.dataset.speed);
    const y = (scrollY + vh / 2 - (el.offsetTop + el.offsetHeight / 2)) * speed;
    el.style.transform = `translateY(${y}px)`;
  });

  const r = msgSection.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.35)));
  const n = Math.round(p * wordSpans.length * 1.05);
  wordSpans.forEach((w, i) => w.classList.toggle("on", i < n));
}
addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); }
});

/* ---------- Cursor glow ---------- */
const cursor = document.getElementById("cursor");
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; });
(function glow() {
  cx += (mx - cx) * 0.08; cy += (my - cy) * 0.08;
  cursor.style.transform = `translate(${cx - 170}px, ${cy - 170}px)`;
  requestAnimationFrame(glow);
})();

/* ---------- Stars ---------- */
const sc = document.getElementById("stars"), sx = sc.getContext("2d");
let stars = [];
function sizeStars() {
  sc.width = innerWidth; sc.height = innerHeight;
  stars = Array.from({ length: Math.min(150, Math.floor(innerWidth / 8)) }, () => ({
    x: Math.random() * sc.width, y: Math.random() * sc.height,
    r: Math.random() * 1.3 + 0.2, s: Math.random() * 0.25 + 0.05, t: Math.random() * 6.28
  }));
}
sizeStars();
(function drawStars() {
  sx.clearRect(0, 0, sc.width, sc.height);
  stars.forEach(s => {
    s.t += 0.02; s.y -= s.s;
    if (s.y < 0) { s.y = sc.height; s.x = Math.random() * sc.width; }
    sx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(s.t));
    sx.fillStyle = "#f2ebe3";
    sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
  });
  requestAnimationFrame(drawStars);
})();

/* ---------- Fireworks ---------- */
const fc = document.getElementById("fireworks"), fx = fc.getContext("2d");
function sizeFw() { fc.width = innerWidth; fc.height = innerHeight; }
sizeFw();
addEventListener("resize", () => { sizeFw(); sizeStars(); });

const palette = [[40,70,65],[345,75,75],[280,60,75],[200,70,70],[45,100,85]];
let rockets = [], sparks = [], fwRunning = false, launcher;

function launch(x, y) {
  rockets.push({
    x: x ?? Math.random() * fc.width * 0.8 + fc.width * 0.1,
    y: fc.height,
    ty: y ?? Math.random() * fc.height * 0.4 + fc.height * 0.08,
    v: 9 + Math.random() * 3,
    col: palette[Math.floor(Math.random() * palette.length)],
    trail: []
  });
}
function burst(x, y, col) {
  const n = 110, ring = Math.random() < 0.35;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
    const sp = ring ? 4.2 : Math.random() * 5.5 + 1;
    sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1,
      decay: Math.random() * 0.012 + 0.008, col, size: Math.random() * 1.6 + 0.8 });
  }
}
function fwFrame() {
  fx.globalCompositeOperation = "destination-out";
  fx.fillStyle = "rgba(0,0,0,.18)";
  fx.fillRect(0, 0, fc.width, fc.height);
  fx.globalCompositeOperation = "lighter";

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.y -= r.v; r.v *= 0.985;
    r.trail.push([r.x, r.y]); if (r.trail.length > 8) r.trail.shift();
    fx.strokeStyle = `hsla(${r.col[0]},${r.col[1]}%,${r.col[2]}%,.8)`;
    fx.lineWidth = 2; fx.beginPath();
    r.trail.forEach((p, k) => k ? fx.lineTo(p[0], p[1]) : fx.moveTo(p[0], p[1]));
    fx.stroke();
    if (r.y <= r.ty || r.v < 1.5) { burst(r.x, r.y, r.col); rockets.splice(i, 1); }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985; p.life -= p.decay;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    fx.fillStyle = `hsla(${p.col[0]},${p.col[1]}%,${p.col[2]}%,${p.life})`;
    fx.beginPath(); fx.arc(p.x, p.y, p.size, 0, 6.283); fx.fill();
  }
  requestAnimationFrame(fwFrame);
}
function startFireworks() {
  if (!fwRunning) { fwRunning = true; fwFrame(); }
  for (let i = 0; i < 10; i++) setTimeout(() => launch(), i * 180);   // shuru me bohat saare
  clearInterval(launcher);
  launcher = setInterval(() => launch(), 450);
  setTimeout(() => { clearInterval(launcher); launcher = setInterval(() => launch(), 2400); }, 14000);
}
document.getElementById("more-fireworks").addEventListener("click", () => {
  for (let i = 0; i < 12; i++) setTimeout(() => launch(), i * 160);
});
document.addEventListener("click", e => {
  if (unlocked && !e.target.closest("button")) launch(e.clientX, e.clientY);
});