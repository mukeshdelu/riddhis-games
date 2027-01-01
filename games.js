"use strict";

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (list) => list[rand(0, list.length - 1)];
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* Stars and colourings stay in this browser and are never sent anywhere */
const KEY = "riddhi-games";
let save = {};
try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { save = {}; }
save.art = save.art || {};
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };

let audio;
function note(freq, len = 0.15, type = "triangle", vol = 0.15) {
  if (save.mute) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + len);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + len);
  } catch { /* the games still work without sound */ }
}
const tune = (...f) => f.forEach((x, i) => setTimeout(() => note(x, 0.25), i * 110));
const pop = () => { note(rand(500, 900), 0.09, "square", 0.08); };

/* She can't read yet, so every instruction is spoken */
function say(text) {
  if (save.mute || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices();
  u.voice = v.find((x) => /en[-_]IN/i.test(x.lang)) || v.find((x) => /^en/i.test(x.lang)) || null;
  u.lang = u.voice ? u.voice.lang : "en-IN";
  u.rate = 0.85; u.pitch = 1.2;
  speechSynthesis.speak(u);
}
if ("speechSynthesis" in window) speechSynthesis.getVoices();

function confetti() {
  for (let i = 0; i < 50; i++) {
    const b = document.createElement("i");
    b.className = "bit";
    b.style.cssText = `left:${rand(0, 98)}vw;background:${pick(["#d6246e", "#ffce3a", "#35b6c9", "#6fcf7c", "#8b5bd6"])};animation-duration:${rand(18, 38) / 10}s;animation-delay:${rand(0, 8) / 10}s`;
    b.onanimationend = () => b.remove();
    document.body.append(b);
  }
}

/* ---------- Home and navigation ---------- */
const GAMES = [
  { id: "colour", icon: "👸", name: "Colour the Princess", c: "#ffe08a", start: colour },
  { id: "pop", icon: "🎈", name: "Pop the Balloons", c: "#9be0ec", start: popGame },
  { id: "fight", icon: "👾", name: "Balloon Fight", c: "#cdb4f5", start: fight },
  { id: "car", icon: "🚗", name: "Drive the Car", c: "#b5e8a8", start: car },
  { id: "pairs", icon: "🦋", name: "Find the Pair", c: "#b5e8a8", start: pairs },
  { id: "find", icon: "🌈", name: "Find the Colour", c: "#cdb4f5", start: find },
  { id: "count", icon: "🍓", name: "Count with Me", c: "#9be0ec", start: count },
  { id: "piano", icon: "🎹", name: "Animal Piano", c: "#ffe08a", start: piano }
];
let cleanup = null, current = null;
function stop() {
  if (cleanup) cleanup();
  cleanup = null;
  document.querySelectorAll(".bit").forEach((b) => b.remove());
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function open(g) {
  stop();
  current = g;
  $("title").textContent = g.name;
  $("stage").innerHTML = "";
  cleanup = g.start($("stage")) || null;
}
function route() {
  const g = GAMES.find((x) => "#" + x.id === location.hash);
  $("home").hidden = !!g;
  $("game").hidden = !g;
  if (g) open(g); else { stop(); current = null; $("total").textContent = save.stars || 0; }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
const showSound = () => { $("sound").textContent = save.mute ? "🔇" : "🔊"; $("sound").setAttribute("aria-label", save.mute ? "Turn sound on" : "Turn sound off"); };
$("sound").onclick = () => {
  save.mute = !save.mute; store(); showSound();
  if (save.mute && "speechSynthesis" in window) speechSynthesis.cancel();
};

/* Nobody loses here: finishing any game wins a star */
function win(icon, text) {
  if (cleanup) cleanup();
  cleanup = null;
  save.stars = (save.stars || 0) + 1; store();
  tune(523, 659, 784, 1047); confetti(); say(text + " You win a star!");
  const box = document.createElement("div"), game = current;
  box.className = "win";
  box.innerHTML = `<span class="pic">${icon}</span><p>${text}<br>⭐ ${save.stars}</p>
    <div><button class="big" type="button">🔁 Again</button><a class="big" href="#">🏠 Home</a></div>`;
  box.querySelector("button").onclick = () => open(game);
  $("stage").append(box);
}

/* A canvas that fills the stage. step(dt) moves things, paint(c) draws them. */
function board(stage, label, step, paint) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  const b = { cv, W: 300, H: 300, over: false };
  cv.setAttribute("aria-label", label);
  stage.append(cv);
  const fit = () => {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    b.W = cv.clientWidth || 300; b.H = cv.clientHeight || 300;
    cv.width = b.W * d; cv.height = b.H * d; c.setTransform(d, 0, 0, d, 0, 0);
  };
  fit();
  window.addEventListener("resize", fit);
  let last = 0, raf;
  const loop = (t) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((t - (last || t)) / 1000, 0.05); last = t;
    step(dt);
    if (!b.over) paint(c);
  };
  raf = requestAnimationFrame(loop);
  b.at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  b.stop = () => { b.over = true; cancelAnimationFrame(raf); window.removeEventListener("resize", fit); };
  return b;
}
const emoji = (c, s, x, y, size) => { c.font = `${size}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(s, x, y); };
const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, 7); c.fill(); };
function balloon(c, x, y, r, col) {
  c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + r * 1.2);
  c.quadraticCurveTo(x + r * 0.3, y + r * 1.7, x, y + r * 2.1); c.stroke();
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 1.18, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x, y + r * 1.1); c.lineTo(x - r * 0.18, y + r * 1.36); c.lineTo(x + r * 0.18, y + r * 1.36); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.45, r * 0.16, r * 0.3, 0.5, 0, 7); c.fill();
}
function bigText(c, t, x, y, size) {
  c.font = `800 ${size}px 'Baloo 2',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  c.lineWidth = size / 5; c.strokeStyle = "#fff"; c.strokeText(t, x, y); c.fillStyle = "#4a1942"; c.fillText(t, x, y);
}
const BRIGHT = ["#e8336d", "#ffb81f", "#2fa9e0", "#43b75d", "#8b5bd6", "#ff7a33"];
/* Bursting bits shared by the canvas games */
function burst(bits, x, y, col) {
  for (let i = 0; i < 14; i++) { const a = Math.random() * 6.3, v = rand(80, 320); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(4, 11), col, life: 0.6 }); }
}
function moveBits(bits, dt) {
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 500 * dt; b.life -= dt; }
  for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
}
const paintBits = (c, bits) => bits.forEach((b) => disc(c, b.x, b.y, b.r * Math.min(1, b.life * 3), b.col));

/* ---------- Colouring ---------- */
function colour(stage) {
  const NAMES = { princess: "Princess", mermaid: "Mermaid princess", castle: "Castle", butterfly: "Butterfly" };
  const POTS = [["Pink", "#ff7eb0"], ["Red", "#e8354a"], ["Orange", "#ff9136"], ["Yellow", "#ffd93b"], ["Green", "#5cc46a"], ["Sky blue", "#8fdcf2"], ["Blue", "#3c7fe0"],
    ["Purple", "#a06be0"], ["Peach", "#ffd3b0"], ["Light brown", "#cf9363"], ["Brown", "#7a4a2b"], ["Black", "#40343f"], ["White", "#ffffff"], ["Magic", "magic"]];
  const fillIn = (svg, art) => svg.querySelectorAll("[data-r]").forEach((s) => s.setAttribute("fill", art[s.dataset.r] || "#fff"));

  const choose = () => {
    $("title").textContent = "Colour the Princess";
    stage.innerHTML = `<div class="pick">${Object.keys(PICTURES).map((k) => `<button type="button" data-k="${k}" aria-label="${NAMES[k]}">${PICTURES[k]}</button>`).join("")}</div>`;
    stage.querySelectorAll("[data-k]").forEach((b) => {
      fillIn(b.querySelector("svg"), save.art[b.dataset.k] || {});
      b.onclick = () => paint(b.dataset.k);
    });
    say("Pick a picture!");
  };

  const paint = (k) => {
    const art = (save.art[k] = save.art[k] || {}), undo = [];
    let now = POTS[0], touched = false;
    $("title").textContent = NAMES[k];
    stage.innerHTML = `<div class="paint"><div class="paper">${PICTURES[k]}</div><div class="side">
      <div class="pots">${POTS.map(([n, c], i) => `<button type="button" class="pot" aria-label="${n}" aria-pressed="${!i}" style="background:${c === "magic" ? "conic-gradient(#ff7eb0,#ffd93b,#5cc46a,#3c7fe0,#a06be0,#ff7eb0)" : c}">${c === "magic" ? "✨" : ""}</button>`).join("")}</div>
      <div class="tools"><button type="button" class="round" id="undo" aria-label="Undo">↩️</button><button type="button" class="round" id="clean" aria-label="Start again">🧽</button>
      <button type="button" class="round" id="photo" aria-label="Save picture">📷</button><button type="button" class="round" id="done" aria-label="Finished">✅</button></div></div></div>`;
    const svg = stage.querySelector(".paper svg"), pots = [...stage.querySelectorAll(".pot")];
    fillIn(svg, art);
    pots.forEach((p, i) => (p.onclick = () => {
      now = POTS[i]; pots.forEach((x) => x.setAttribute("aria-pressed", x === p)); note(400 + i * 40); say(now[0]);
    }));
    svg.onpointerdown = (e) => {
      const r = e.target.dataset && e.target.dataset.r;
      if (!r) return;
      undo.push([r, art[r]]);
      art[r] = now[1] === "magic" ? pick(POTS.slice(0, 9).filter((p) => p[1] !== art[r]))[1] : now[1];
      fillIn(svg, art); store(); pop(); touched = true;
    };
    $("undo").onclick = () => { const u = undo.pop(); if (!u) return; art[u[0]] = u[1]; fillIn(svg, art); store(); note(300); };
    $("clean").onclick = () => { for (const r of Object.keys(art)) { undo.push([r, art[r]]); delete art[r]; } fillIn(svg, art); store(); tune(600, 450, 300); };
    $("photo").onclick = () => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 1520;
        const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, 1200, 1520); c.drawImage(img, 0, 0, 1200, 1520);
        const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `riddhi-${k}.png`; a.click();
        say("Picture saved!");
      };
      const copy = svg.cloneNode(true); copy.setAttribute("width", 1200); copy.setAttribute("height", 1520);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
    };
    $("done").onclick = () => { if (touched) win("👸", "So beautiful!"); else say("Pick a colour and touch the picture!"); };
    say("Pick a colour and touch the picture!");
  };
  choose();
}

/* ---------- Pop the balloons ---------- */
function popGame(stage) {
  const GOAL = 20, all = [], bits = [];
  let n = 0, wait = 0, ending = 0;
  const b = board(stage, "Balloons floating up. Touch them to pop them.", (dt) => {
    wait -= dt;
    if (wait <= 0 && !ending) {
      const r = Math.max(40, Math.min(b.W, b.H) * 0.105);
      all.push({ x: rand(r, Math.max(r, b.W - r)), y: b.H + r * 1.3, r, v: rand(70, 120) + n * 2, col: pick(BRIGHT), w: Math.random() * 6, face: Math.random() < 0.25 ? pick(["🐱", "🐰", "⭐", "🦄"]) : "" });
      wait = 0.75;
    }
    for (const o of all) { o.y -= o.v * dt; o.w += dt * 2; }
    for (let i = all.length - 1; i >= 0; i--) if (all[i].y < -all[i].r * 2.2) all.splice(i, 1);
    moveBits(bits, dt);
    if (ending && (ending -= dt) <= 0) win("🎈", "Twenty balloons!");
  }, (c) => {
    c.fillStyle = "#7fd3ee"; c.fillRect(0, 0, b.W, b.H);
    c.fillStyle = "#8ed67f"; c.beginPath(); c.ellipse(b.W / 2, b.H + 30, b.W * 0.75, 90, 0, 0, 7); c.fill();
    for (const o of all) { const x = o.x + Math.sin(o.w) * 12; balloon(c, x, o.y, o.r, o.col); if (o.face) emoji(c, o.face, x, o.y, o.r); }
    paintBits(c, bits);
    if (n) bigText(c, n, b.W / 2, 52, 72);
  });
  b.cv.onpointerdown = (e) => {
    const [x, y] = b.at(e);
    for (let i = all.length - 1; i >= 0; i--) {
      const o = all[i];
      if (n < GOAL && Math.hypot(x - o.x - Math.sin(o.w) * 12, (y - o.y) / 1.15) < o.r * 1.25) {
        all.splice(i, 1); burst(bits, o.x, o.y, o.col); pop(); say(String(++n));
        if (n === GOAL) ending = 1;
        return;
      }
    }
  };
  say("Pop the balloons!");
  return b.stop;
}

/* ---------- Balloon fight with a silly monster ---------- */
function fight(stage) {
  const GOAL = 10, mine = [], his = [], bits = [], spots = [], splats = [];
  let hits = 0, t = 0, ouch = 0, throwIn = 3, ending = 0;
  const R = () => Math.min(b.W, b.H) * 0.17;
  const mon = () => ({ x: b.W / 2 + Math.sin(t * 0.8) * (b.W / 2 - R() * 1.2), y: R() * 1.55 + Math.sin(t * 3) * 8 });
  const b = board(stage, "A silly monster. Touch him to throw water balloons.", (dt) => {
    if (!ending) t += dt;
    ouch = Math.max(0, ouch - dt);
    const m = mon();
    for (const o of mine) { o.k += dt / 0.4; o.x = o.sx + (o.tx - o.sx) * o.k; o.y = o.sy + (o.ty - o.sy) * o.k - Math.sin(Math.min(o.k, 1) * Math.PI) * 60; }
    for (let i = mine.length - 1; i >= 0; i--) {
      const o = mine[i];
      if (o.k < 1) continue;
      mine.splice(i, 1); burst(bits, o.x, o.y, o.col); note(180, 0.15, "sine", 0.3);
      if (!ending && Math.hypot(o.x - m.x, o.y - m.y) < R() * 1.35) {
        hits++; ouch = 0.6; spots.push({ x: (Math.random() - 0.5) * 1.3, y: (Math.random() - 0.3) * 1.1, col: o.col });
        say(pick(["Splash!", "Got him!", "Ha ha ha!", "Yay!"]));
        if (hits >= GOAL) { ending = 2.2; his.length = 0; tune(523, 659, 784); say("He wants to be friends!"); }
      }
    }
    if (!ending && (throwIn -= dt) <= 0) { his.push({ x: m.x, y: m.y + R(), v: b.H * 0.28, col: pick(BRIGHT) }); throwIn = rand(25, 40) / 10; }
    for (let i = his.length - 1; i >= 0; i--) {
      his[i].y += his[i].v * dt;
      if (his[i].y > b.H - 70) { const o = his[i]; his.splice(i, 1); splats.push({ x: o.x, y: b.H - 90, col: o.col, life: 1.2 }); note(140, 0.2, "sine", 0.3); }
    }
    for (const s of splats) s.life -= dt;
    while (splats.length && splats[0].life <= 0) splats.shift();
    moveBits(bits, dt);
    if (ending && (ending -= dt) <= 0) win("🤗", "You made a friend!");
  }, (c) => {
    c.fillStyle = "#ffe3a3"; c.fillRect(0, 0, b.W, b.H);
    c.fillStyle = "#8ed67f"; c.fillRect(0, b.H * 0.72, b.W, b.H);
    const m = mon(), r = R(), happy = ending > 0;
    c.save(); c.translate(m.x, m.y + (happy ? Math.sin(ending * 14) * 12 : 0)); c.rotate(ouch ? Math.sin(ouch * 30) * 0.15 : 0);
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; disc(c, Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88, r * 0.27, "#8b5bd6"); }
    disc(c, 0, 0, r, "#8b5bd6");
    disc(c, -r * 0.5, -r * 1.15, r * 0.16, "#ffb81f"); disc(c, r * 0.5, -r * 1.15, r * 0.16, "#ffb81f");
    for (const s of spots) disc(c, s.x * r * 0.7, s.y * r * 0.7, r * 0.17, s.col);
    for (const s of [-1, 1]) { disc(c, s * r * 0.36, -r * 0.2, r * 0.27, "#fff"); disc(c, s * r * 0.36 + (ouch ? s * 5 : 0), -r * 0.16, r * (ouch ? 0.07 : 0.13), "#2c1030"); }
    c.fillStyle = "#4a1942"; c.beginPath();
    if (ouch && !happy) c.arc(0, r * 0.42, r * 0.2, 0, 7); else c.arc(0, r * 0.28, r * 0.38, 0, Math.PI);
    c.fill();
    c.fillStyle = "#fff"; if (!ouch) c.fillRect(-r * 0.2, r * 0.28, r * 0.14, r * 0.13);
    c.restore();
    if (happy) emoji(c, "💖", m.x, m.y + r * 1.9, 70);
    for (const o of his) balloon(c, o.x, o.y, 34, o.col);
    for (const s of splats) { c.globalAlpha = Math.min(1, s.life); for (let i = 0; i < 9; i++) disc(c, s.x + Math.cos(i * 0.7) * 46, s.y + Math.sin(i * 0.7) * 30, 20, s.col); disc(c, s.x, s.y, 42, s.col); c.globalAlpha = 1; }
    emoji(c, "👸", b.W / 2, b.H - 64, 96);
    for (const o of mine) balloon(c, o.x, o.y, 26, o.col);
    paintBits(c, bits);
    const gap = Math.min(34, (b.W - 30) / GOAL);
    for (let i = 0; i < GOAL; i++) emoji(c, i < hits ? "💜" : "🤍", b.W / 2 + (i - (GOAL - 1) / 2) * gap, b.H * 0.72 + 22, gap * 0.8);
  });
  b.cv.onpointerdown = (e) => {
    if (ending) return;
    const [x, y] = b.at(e);
    for (let i = his.length - 1; i >= 0; i--) if (Math.hypot(x - his[i].x, y - his[i].y) < 62) { burst(bits, his[i].x, his[i].y, his[i].col); pop(); his.splice(i, 1); return; }
    if (mine.length > 3) return;
    /* Near taps are helped onto the monster, aimed at where he will be */
    const m = mon(); let tx = x, ty = y;
    if (Math.hypot(x - m.x, y - m.y) < R() * 2) { t += 0.4; const q = mon(); t -= 0.4; tx = q.x; ty = q.y; }
    mine.push({ sx: b.W / 2, sy: b.H - 100, tx, ty, x: b.W / 2, y: b.H - 100, k: 0, col: pick(BRIGHT) });
    note(420, 0.12, "sine");
  };
  say("Throw balloons at the silly monster!");
  return b.stop;
}

/* ---------- Car ---------- */
function drawCar(c, x, y, s, col, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  c.fillStyle = "#2c2030"; for (const [a, d] of [[-34, -36], [22, -36], [-34, 22], [22, 22]]) { c.beginPath(); c.roundRect(a, d, 12, 24, 4); c.fill(); }
  c.fillStyle = col; c.beginPath(); c.roundRect(-28, -56, 56, 112, 22); c.fill();
  c.fillStyle = "#c9f1fa"; c.beginPath(); c.roundRect(-20, -28, 40, 20, 7); c.fill(); c.beginPath(); c.roundRect(-18, 28, 36, 13, 6); c.fill();
  disc(c, -17, -49, 6, "#fff6b8"); disc(c, 17, -49, 6, "#fff6b8");
  emoji(c, "👑", 0, 10, 30);
  c.restore();
}
function car(stage) {
  const COLS = [["Pink car", "#ff5c9e"], ["Yellow car", "#ffc21f"], ["Blue car", "#3c9be8"], ["Purple car", "#9a62e0"]];
  let b = null;
  stage.innerHTML = `<div class="pick">${COLS.map(([n, c]) => `<button type="button" aria-label="${n}"><svg viewBox="-60 -70 120 140"><g fill="#2c2030"><rect x="-34" y="-36" width="12" height="24" rx="4"/><rect x="22" y="-36" width="12" height="24" rx="4"/><rect x="-34" y="22" width="12" height="24" rx="4"/><rect x="22" y="22" width="12" height="24" rx="4"/></g><rect x="-28" y="-56" width="56" height="112" rx="22" fill="${c}"/><rect x="-20" y="-28" width="40" height="20" rx="7" fill="#c9f1fa"/><rect x="-18" y="28" width="36" height="13" rx="6" fill="#c9f1fa"/><text y="20" font-size="28" text-anchor="middle">👑</text></svg></button>`).join("")}</div>`;
  stage.querySelectorAll("button").forEach((el, i) => (el.onclick = () => drive(COLS[i][1])));
  say("Pick your car!");
  let onKey = null;

  function drive(col) {
    const GOAL = 12, things = [], bits = [];
    let n = 0, road = 0, want = 0.5, pos = 0.5, wait = 0.6, slow = 0, ending = 0;
    stage.innerHTML = "";
    const rw = () => Math.min(b.W * 0.82, 480), rx = (p) => b.W / 2 + (p - 0.5) * (rw() - 84), cy = () => b.H - 110;
    b = board(stage, "A road. Slide your finger to steer the car.", (dt) => {
      slow = Math.max(0, slow - dt);
      const v = b.H * (slow ? 0.15 : 0.42);
      road += v * dt;
      pos += (want - pos) * Math.min(1, dt * 9);
      if (!ending && (wait -= dt) <= 0) {
        const bad = Math.random() < 0.25 && things.length && !things[things.length - 1].bad;
        things.push({ p: pick([0.05, 0.5, 0.95]), y: -50, bad, s: pick(["⭐", "🍓", "🍦", "🧁", "💎"]) });
        wait = 0.95;
      }
      for (let i = things.length - 1; i >= 0; i--) {
        const o = things[i]; o.y += v * dt;
        if (!o.hit && Math.abs(o.y - cy()) < 66 && Math.abs(rx(o.p) - rx(pos)) < 62) {
          if (o.bad) { o.hit = true; slow = 0.9; note(150, 0.3, "sine", 0.3); burst(bits, rx(o.p), o.y, "#58b8e8"); say("Splash!"); }
          else if (!ending) { things.splice(i, 1); n++; burst(bits, rx(o.p), o.y, "#ffce3a"); note(500 + n * 40, 0.2); if (n >= GOAL) { ending = 1.8; say("Here is the castle!"); } continue; }
        }
        if (o.y > b.H + 60) things.splice(i, 1);
      }
      moveBits(bits, dt);
      if (ending && (ending -= dt) <= 0) win("🏰", "You reached the castle!");
    }, (c) => {
      const w = rw(), l = (b.W - w) / 2;
      c.fillStyle = "#8ed67f"; c.fillRect(0, 0, b.W, b.H);
      for (let i = -1; i < b.H / 150 + 1; i++) { const y = i * 150 + road % 300 - 150; emoji(c, (i & 1) ? "🌳" : "🌷", l / 2 - 4, y, Math.min(56, l)); emoji(c, (i & 1) ? "🌼" : "🌳", b.W - l / 2 + 4, y + 70, Math.min(56, l)); }
      c.fillStyle = "#fff"; c.fillRect(l - 6, 0, w + 12, b.H); c.fillStyle = "#7c7390"; c.fillRect(l, 0, w, b.H);
      c.fillStyle = "#fff"; for (let y = road % 80 - 80; y < b.H; y += 80) { c.fillRect(l + w / 3 - 4, y, 8, 42); c.fillRect(l + w * 2 / 3 - 4, y, 8, 42); }
      for (const o of things) {
        if (o.bad) { c.fillStyle = "#58b8e8"; c.beginPath(); c.ellipse(rx(o.p), o.y, 46, 30, 0, 0, 7); c.fill(); c.fillStyle = "#9fdcf7"; c.beginPath(); c.ellipse(rx(o.p) - 10, o.y - 8, 16, 7, 0, 0, 7); c.fill(); }
        else emoji(c, o.s, rx(o.p), o.y, 58);
      }
      if (ending) emoji(c, "🏰", b.W / 2, Math.min(130, 130 - (ending - 0.9) * 260), 190);
      drawCar(c, rx(pos), cy(), 1.15, col, (want - pos) * 0.7 + (slow ? Math.sin(slow * 30) * 0.12 : 0));
      paintBits(c, bits);
      c.fillStyle = "#fff"; c.beginPath(); c.roundRect(16, 12, b.W - 32, 26, 13); c.fill();
      c.fillStyle = "#ffce3a"; c.beginPath(); c.roundRect(20, 16, Math.max(18, (b.W - 40) * n / GOAL), 18, 9); c.fill();
      emoji(c, "🏰", b.W - 34, 26, 38);
    });
    const steer = (e) => { want = Math.max(0, Math.min(1, (b.at(e)[0] - b.W / 2) / (rw() - 84) + 0.5)); };
    b.cv.onpointerdown = steer;
    b.cv.onpointermove = steer;
    onKey = (e) => { const d = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key]; if (d) { e.preventDefault(); want = Math.max(0, Math.min(1, want + d)); } };
    document.addEventListener("keydown", onKey);
    say("Slide your finger to drive. Catch the treats!");
  }
  return () => { if (b) b.stop(); if (onKey) document.removeEventListener("keydown", onKey); };
}

/* ---------- Find the pair ---------- */
function pairs(stage) {
  const level = save.pairs || 0, size = [3, 4, 6][Math.min(level, 2)];
  const PICS = { "🦋": "Butterfly", "🐱": "Cat", "🐶": "Dog", "🍎": "Apple", "🌸": "Flower", "🦄": "Unicorn", "🐘": "Elephant", "🍌": "Banana", "🐰": "Rabbit", "🦁": "Lion" };
  const some = shuffle(Object.keys(PICS)).slice(0, size), deck = shuffle([...some, ...some]), cols = size === 4 ? 2 : 3;
  const wide = window.innerWidth > window.innerHeight, c = wide ? deck.length / 2 : cols, rows = deck.length / c;
  stage.innerHTML = `<div class="cards" style="grid-template-columns:repeat(${c},min(${Math.floor(92 / c)}vw,${Math.floor(76 / rows)}vh,210px))">${deck.map((p, i) => `<button type="button" class="card" aria-label="Card ${i + 1}"><span>${p}</span></button>`).join("")}</div>`;
  const cards = [...stage.querySelectorAll(".card")];
  let up = [], found = 0, wait;
  cards.forEach((card, i) => (card.onclick = () => {
    if (up.length === 2 || card.classList.contains("open")) return;
    card.classList.add("open"); card.setAttribute("aria-label", PICS[deck[i]]); up.push(i); note(440); say(PICS[deck[i]]);
    if (up.length < 2) return;
    const two = up;
    if (deck[two[0]] === deck[two[1]]) {
      two.forEach((k) => cards[k].classList.add("done")); up = []; tune(600, 800);
      if (++found === size) wait = setTimeout(() => { save.pairs = level + 1; win("🦋", "You found them all!"); }, 1000);
    } else wait = setTimeout(() => { two.forEach((k) => { cards[k].classList.remove("open"); cards[k].setAttribute("aria-label", `Card ${k + 1}`); }); up = []; }, 1300);
  }));
  say("Find two the same!");
  return () => clearTimeout(wait);
}

/* ---------- Find the colour ---------- */
function find(stage) {
  const COLS = { red: "#e5293e", blue: "#2f78e0", yellow: "#ffd42e", green: "#3fae52", pink: "#ff86b8", orange: "#ff8a24", purple: "#8b4fd0", brown: "#8a5530" };
  const ROUNDS = 6;
  let round = 0, last = "", wait;
  const ask = () => {
    const four = shuffle(Object.keys(COLS).filter((k) => k !== last)).slice(0, 4), want = pick(four);
    last = want;
    let solved = false;
    stage.innerHTML = `<div class="ask"><button type="button" class="say">🔈 Find ${want}!</button>
      <div class="blobs">${four.map((k) => `<button type="button" class="blob" data-k="${k}" aria-label="${k}"><svg viewBox="0 0 100 100"><path d="M50 5C78 3 96 24 95 51C94 79 76 96 49 95C22 94 4 77 5 49C6 22 23 7 50 5Z" fill="${COLS[k]}"/><circle cx="35" cy="42" r="9" fill="#fff"/><circle cx="65" cy="42" r="9" fill="#fff"/><circle cx="36" cy="43" r="4.5" fill="#2c1030"/><circle cx="64" cy="43" r="4.5" fill="#2c1030"/><path d="M34 62Q50 78 66 62" fill="none" stroke="#2c1030" stroke-width="5" stroke-linecap="round"/></svg></button>`).join("")}</div>
      <div class="dots">${"⭐".repeat(round)}${"⚪".repeat(ROUNDS - round)}</div></div>`;
    const q = () => say(`Find ${want}!`);
    stage.querySelector(".say").onclick = q;
    stage.querySelectorAll(".blob").forEach((el) => (el.onclick = () => {
      if (solved) return;
      if (el.dataset.k === want) {
        solved = true; tune(600, 800); say(`Yes! ${want}!`); round++;
        stage.querySelectorAll(".blob").forEach((x) => { if (x !== el) x.style.opacity = 0.15; });
        wait = setTimeout(() => (round === ROUNDS ? win("🌈", "You know your colours!") : ask()), 1500);
      } else { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); say(`That is ${el.dataset.k}. Find ${want}!`); }
    }));
    q();
  };
  ask();
  return () => clearTimeout(wait);
}

/* ---------- Counting ---------- */
function count(stage) {
  const THINGS = [["🍓", "strawberries"], ["🐥", "chicks"], ["🎈", "balloons"], ["🍎", "apples"], ["🌻", "flowers"], ["🐟", "fish"]], ROUNDS = 5, nums = shuffle([1, 2, 3, 4, 5]), pics = shuffle(THINGS);
  let round = 0, wait;
  const ask = () => {
    const n = nums[round], [icon, name] = pics[round], opts = new Set([n]);
    while (opts.size < 3) opts.add(rand(1, 5));
    let counted = 0, solved = false;
    stage.innerHTML = `<div class="ask"><button type="button" class="say">🔈 How many?</button>
      <div class="things">${`<button type="button" aria-label="Count">${icon}</button>`.repeat(n)}</div>
      <div class="nums">${[...opts].sort().map((k) => `<button type="button">${k}</button>`).join("")}</div>
      <div class="dots">${"⭐".repeat(round)}${"⚪".repeat(ROUNDS - round)}</div></div>`;
    const q = () => say(`How many ${name}? Touch and count!`);
    stage.querySelector(".say").onclick = q;
    stage.querySelectorAll(".things button").forEach((el) => (el.onclick = () => { if (solved || el.classList.contains("on")) return; el.classList.add("on"); counted++; note(400 + counted * 70); say(String(counted)); }));
    stage.querySelectorAll(".nums button").forEach((el) => (el.onclick = () => {
      if (solved) return;
      if (+el.textContent === n) {
        solved = true; el.style.background = "#8fe0a0"; tune(600, 800); say(`Yes! ${n}!`); round++;
        wait = setTimeout(() => (round === ROUNDS ? win("🍓", "You can count!") : ask()), 1500);
      } else { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); say(`That is ${el.textContent}. Try again!`); }
    }));
    q();
  };
  ask();
  return () => clearTimeout(wait);
}

/* ---------- Piano ---------- */
function piano(stage) {
  const KEYS = [["🐘", "#e8435a", 262], ["🦁", "#ff8a33", 294], ["🐶", "#ffc931", 330], ["🐸", "#5dc46b", 349], ["🐱", "#35b9c9", 392], ["🐰", "#3c86e0", 440], ["🐥", "#8b5bd6", 494], ["🐭", "#ee6bab", 523]];
  stage.innerHTML = `<div class="piano">${KEYS.map(([a, c], i) => `<button type="button" class="key" style="background:${c}" aria-label="Note ${i + 1}">${a}</button>`).join("")}</div>`;
  const box = stage.firstElementChild, keys = [...box.children], held = new Map();
  const play = (k) => { k.classList.add("on"); note(KEYS[keys.indexOf(k)][2], 0.9, "triangle", 0.25); setTimeout(() => k.classList.remove("on"), 180); };
  const over = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest(".key"); };
  box.onpointerdown = (e) => { const k = over(e); if (k) { held.set(e.pointerId, k); play(k); } };
  box.onpointermove = (e) => { if (!held.has(e.pointerId)) return; const k = over(e); if (k && k !== held.get(e.pointerId)) { held.set(e.pointerId, k); play(k); } };
  const up = (e) => held.delete(e.pointerId);
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  box.onkeydown = (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); play(e.target); } };
  say("Play some music!");
  return () => { window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
}

/* ---------- Start ---------- */
$("doors").innerHTML = GAMES.map((g) => `<a class="door" href="#${g.id}" style="--c:${g.c}"><span aria-hidden="true">${g.icon}</span><b>${g.name}</b></a>`).join("");
showSound();
route();
