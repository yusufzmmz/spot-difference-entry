// main.js — Pipit Twinlight v2 game flow: 24 twin scenes, 317 differences.
// Judge clicks on either panel, light lanterns, move the shared moon (a
// miss slips it back), run six modes, hold B for the blink flash, hunt
// through the x2 lens, track eighteen goals, stage four screenshots.

import { SCENES, KEEPERS, MODES, GOALS, TOTAL_DIFFS } from "./scenes.js";
import { buildScene, duskItem, appearTwin, makeRng } from "./world.js";
import { drawBackdrop, drawItem, ring, circle } from "./draw.js";
import { playFind, playMiss, playHint, playWin, playLose, setMuted, isMuted } from "./audio.js";
import { stageShot } from "./shots.js";

const $ = (id) => document.getElementById(id);
const left = $("panel-left"), right = $("panel-right");
const W = 560, H = 420;
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

const state = {
  sceneIndex: 0, modeIndex: 0, world: null, seed: 7,
  found: 0, score: 0, combo: 1, bestCombo: 1, lastFindAt: 0,
  misses: 0, hintsUsed: 0, hintsLeft: 5, secondsLeft: 0, playing: false,
  startedAt: 0, cursor: { panel: 1, x: W / 2, y: H / 2, show: false },
  hintRing: null, missMarks: [], popups: [], shakeUntil: 0,
  cleared: new Set(), goalsDone: new Set(), stars: {}, endlessStreak: 0,
  blink: false, moonSlip: 0, totalFinds: 0, lens: false,
};
try {
  const saved = JSON.parse(localStorage.getItem("pipit-twinlight") || "{}");
  state.cleared = new Set(saved.cleared || []);
  state.goalsDone = new Set(saved.goals || []);
  state.stars = saved.stars || {};
} catch { /* fresh keeper */ }

function save() {
  try {
    localStorage.setItem("pipit-twinlight", JSON.stringify({
      cleared: [...state.cleared], goals: [...state.goalsDone], stars: state.stars }));
  } catch { /* private mode: play on */ }
}
function scene() { return SCENES[state.sceneIndex]; }
function mode() { return MODES[state.modeIndex]; }
function diffsLeft() { return state.world.diffs.filter((d) => !d.found).length; }

function awardGoal(id) {
  if (state.goalsDone.has(id)) return;
  state.goalsDone.add(id); save();
  const goal = GOALS.find((g) => g.id === id);
  setCallout(`★ Goal complete: ${goal.name} — ${goal.how}`, "good");
}

// --- scene lifecycle -------------------------------------------------------
function loadScene(index, seedBump = 0) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.seed = 1000 + state.sceneIndex * 131 + seedBump * 7919;
  state.world = buildScene(scene(), state.seed);
  state.found = 0; state.combo = 1; state.bestCombo = 1; state.misses = 0;
  state.hintsUsed = 0; state.hintsLeft = mode().hints;
  state.secondsLeft = mode().seconds; state.playing = true;
  state.hintRing = null; state.missMarks = []; state.popups = [];
  state.blink = false; state.moonSlip = 0;
  state.startedAt = performance.now();
  const keeper = KEEPERS[scene().keeper];
  $("scene-name").textContent =
    `Scene ${state.sceneIndex + 1} of ${SCENES.length} · ${scene().name} · ${scene().diffs} differences`;
  $("keeper-line").textContent =
    `Keeper ${keeper.name} ${keeper.line}`;
  setCallout(`${scene().diffs} differences hide between the twins. Click either picture where they disagree.`);
  syncHud(); draw();
}

function setMode(index) {
  state.modeIndex = index;
  document.querySelectorAll("#mode-tabs button").forEach((b, i) =>
    b.classList.toggle("active", i === index));
  loadScene(state.sceneIndex);
  setCallout(`${mode().name}: ${mode().blurb}. ${scene().diffs} differences to find.`);
}

// --- painting ---------------------------------------------------------------
function paintScene(g, isDusk) {
  drawBackdrop(g, scene(), W, H, makeRng(state.seed ^ 0x5eed));
  const diffByItem = new Map(state.world.diffs.map((d) => [d.itemId, d]));
  for (const item of state.world.items) {
    const diff = diffByItem.get(item.id);
    if (!isDusk) { drawItem(g, item); continue; }
    const shown = duskItem(item, diff);
    if (shown) drawItem(g, shown);
    if (diff && diff.type === "appear") drawItem(g, appearTwin(item));
  }
}
function paintPanel(canvas, isDusk) {
  const g = canvas.getContext("2d");
  // Blink flash: holding B paints dawn over the dusk panel, so every
  // changed thing visibly jumps when the flash lets go.
  const flashing = isDusk && state.blink;
  g.save();
  if (performance.now() < state.shakeUntil) g.translate((Math.random() - 0.5) * 7, 0);
  paintScene(g, isDusk && !flashing);
  // found markers: gold ring + check on BOTH panels, numbered in find order
  let n = 0;
  for (const d of state.world.diffs) {
    if (!d.found) continue;
    n++;
    const x = isDusk && d.type === "nudge" ? d.x + d.dx : d.x;
    const y = isDusk && d.type === "lift" ? d.y + d.dy : d.y;
    ring(g, x, y, d.r, "#ffc94d", 5);
    ring(g, x, y, d.r + 4, "#fff7e6", 2);
    circle(g, x + d.r * 0.72, y - d.r * 0.72, 13, "#37e0c8");
    g.fillStyle = "#083b34"; g.font = "900 15px Trebuchet MS, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(String(d.order), x + d.r * 0.72, y - d.r * 0.72 + 1);
  }
  if (state.hintRing && performance.now() < state.hintRing.until) {
    const pulse = 30 + Math.sin(performance.now() / 130) * 7;
    ring(g, state.hintRing.x, state.hintRing.y, pulse, "#37e0c8", 5);
    ring(g, state.hintRing.x, state.hintRing.y, pulse + 12, "#37e0c877", 3);
  }
  for (const m of state.missMarks) {
    if (m.panel !== (isDusk ? 1 : 0)) continue;
    const a = Math.max(0, 1 - (performance.now() - m.at) / 900);
    g.strokeStyle = `rgba(255,84,112,${a})`; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath();
    g.moveTo(m.x - 13, m.y - 13); g.lineTo(m.x + 13, m.y + 13);
    g.moveTo(m.x + 13, m.y - 13); g.lineTo(m.x - 13, m.y + 13); g.stroke();
  }
  for (const p of state.popups) {
    if (p.panel !== (isDusk ? 1 : 0)) continue;
    const age = SHOT ? 0.22 : (performance.now() - p.at) / 1400;
    if (age > 1) continue;
    g.globalAlpha = 1 - age;
    g.fillStyle = "#ffe9ad"; g.strokeStyle = "#3a2403"; g.lineWidth = 4;
    g.font = "900 25px Trebuchet MS, sans-serif"; g.textAlign = "center";
    const py = Math.max(30, p.y - age * 46);
    g.strokeText(p.text, p.x, py); g.fillText(p.text, p.x, py);
    g.globalAlpha = 1;
  }
  if (flashing) {
    g.fillStyle = "#160b30d9"; g.fillRect(150, 8, 260, 40);
    g.strokeStyle = "#ffc94d"; g.lineWidth = 3; g.strokeRect(150, 8, 260, 40);
    g.fillStyle = "#ffe9ad"; g.font = "900 21px Trebuchet MS, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("BLINK! dawn over dusk", 280, 29);
  }
  if (state.cursor.show && state.cursor.panel === (isDusk ? 1 : 0)) {
    if (state.lens) {
      // The keeper lens: a real x2 magnified crop of this panel's own
      // painting, clipped to a gold-rimmed circle that follows the hunt.
      const { x: cx, y: cy } = state.cursor;
      g.save();
      g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.clip();
      g.translate(cx, cy); g.scale(2, 2); g.translate(-cx, -cy);
      paintScene(g, isDusk && !flashing);
      g.restore();
      ring(g, cx, cy, 52, "#ffc94d", 5);
      ring(g, cx, cy, 57, "#fff7e6", 2);
      g.fillStyle = "#3a2403"; g.fillRect(cx - 34, cy + 48, 68, 22);
      g.fillStyle = "#ffe9ad"; g.font = "900 14px Trebuchet MS, sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("LENS x2", cx, cy + 60);
      ring(g, cx, cy, 4, "#ff5470", 3);
    } else {
      ring(g, state.cursor.x, state.cursor.y, 26, "#ffffff", 3.5);
      ring(g, state.cursor.x, state.cursor.y, 4, "#ffc94d", 3);
    }
  }
  g.restore();
}
function draw() { paintPanel(left, false); paintPanel(right, true); }

// --- HUD --------------------------------------------------------------------
function setCallout(text, kind = "") {
  const el = $("callout"); el.textContent = text; el.className = kind;
}
function fmtTime(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; }
function syncHud() {
  const total = state.world.diffs.length, leftCount = diffsLeft();
  $("left-count").textContent = leftCount;
  $("found-count").textContent = `${state.found}/${total}`;
  $("score").textContent = state.score.toLocaleString("en-US");
  $("combo").textContent = `×${state.combo}`;
  $("hints-left").textContent = `(${state.hintsLeft})`;
  $("goals-count").textContent = `${state.goalsDone.size}/${GOALS.length}`;
  const timed = mode().seconds > 0;
  $("timer").textContent = timed ? fmtTime(Math.max(0, state.secondsLeft)) : "--:--";
  $("timer-label").textContent = timed ? "TIME LEFT" : "NO CLOCK";
  $("timer").parentElement.classList.toggle("danger", timed && state.secondsLeft <= 20 && state.playing);
  $("timebar-fill").style.width = timed
    ? `${Math.max(0, Math.min(100, state.secondsLeft / mode().seconds * 100))}%` : "100%";
  // lanterns light and the shared moon crosses with every find
  const row = $("lantern-row"); row.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const el = document.createElement("span");
    el.className = "lantern" + (i < state.found ? " lit" : "");
    row.appendChild(el);
  }
  $("moon").style.left = `${Math.max(2, 2 + (total ? state.found / total : 0) * 90 - state.moonSlip * 4)}%`;
  const names = state.world.diffs.filter((d) => d.found)
    .sort((a, b) => a.order - b.order).map((d) => d.name);
  $("found-list").textContent = names.length
    ? names.join(" · ") : "nothing yet — the lanterns are dark";
}

// --- judging a click ---------------------------------------------------------
function judge(panel, x, y) {
  if (!state.playing) return;
  let best = null, bestDist = 1e9;
  for (const d of state.world.diffs) {
    if (d.found) continue;
    const dx = panel === 1 && d.type === "nudge" ? d.x + d.dx : d.x;
    const dy = panel === 1 && d.type === "lift" ? d.y + d.dy : d.y;
    const dist = Math.hypot(x - dx, y - dy);
    const reach = d.type === "appear" && panel === 1 ? d.r + 26 : d.r + 8;
    if (dist < reach && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 7000 && state.found > 0
      ? Math.min(8, state.combo + 1) : 1;
    state.lastFindAt = now;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    best.found = true; best.order = ++state.found;
    const gained = 100 * state.combo;
    state.score += gained;
    state.popups.push({ panel, x: best.x, y: best.y - best.r, text: `+${gained}`, at: now });
    playFind(state.combo);
    if (state.found === 1) awardGoal("first");
    if (state.found >= 5) awardGoal("five");
    if (state.bestCombo >= 3) awardGoal("combo3");
    if (state.bestCombo >= 5) awardGoal("combo5");
    if (state.bestCombo >= 8) awardGoal("combo8");
    if (state.blink) awardGoal("blink");
    state.totalFinds++;
    if (state.totalFinds >= 100) awardGoal("hundred");
    const leftCount = diffsLeft();
    setCallout(leftCount
      ? `✦ Found it — ${best.name}! +${gained} · combo ×${state.combo} · ${leftCount} still hiding`
      : `✦ Found it — ${best.name}! The twins agree again.`, "good");
    syncHud(); draw();
    if (!leftCount) winScene();
  } else {
    state.misses++; state.combo = 1; state.moonSlip++;
    state.shakeUntil = performance.now() + 260;
    state.missMarks.push({ panel, x, y, at: performance.now() });
    if (mode().missPenalty) state.secondsLeft -= mode().missPenalty;
    playMiss();
    setCallout(mode().missPenalty
      ? `✕ The twins agree there — miss! −${mode().missPenalty}s, the moon slips back. ${diffsLeft()} still hiding`
      : `✕ The twins agree there — miss! The moon slips back. ${diffsLeft()} still hiding`, "bad");
    syncHud(); draw();
  }
}

function winScene() {
  state.playing = false;
  playWin();
  const secs = Math.round((performance.now() - state.startedAt) / 1000);
  const accuracy = Math.round(state.found / Math.max(1, state.found + state.misses) * 100);
  const stars = state.misses === 0 && state.hintsUsed === 0 ? 3
    : state.misses <= 3 ? 2 : 1;
  state.cleared.add(state.sceneIndex);
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex] || 0, stars);
  awardGoal("clear1");
  if (!state.hintsUsed) awardGoal("nohint");
  if (!state.misses) awardGoal("nomiss");
  if (mode().id === "rush") awardGoal("rush");
  if (mode().id === "expert") awardGoal("expert");
  if (mode().id === "gauntlet") awardGoal("gauntlet");
  if (state.cleared.size >= 3) awardGoal("three");
  if (state.cleared.size >= 6) awardGoal("six");
  if (state.cleared.size >= 12) awardGoal("all");
  if (state.cleared.size >= 18) awardGoal("eighteen");
  if (state.cleared.size >= SCENES.length) awardGoal("all24");
  save(); syncHud();
  if (mode().id === "endless") {
    state.endlessStreak++;
    setCallout(`✦ Twins restored! Streak ${state.endlessStreak} — fresh twins arrive with +20s.`, "good");
    setTimeout(() => { const keep = state.secondsLeft + 20;
      loadScene(state.sceneIndex + 1, state.endlessStreak);
      state.secondsLeft = Math.min(mode().seconds, keep); syncHud(); }, 1600);
    return;
  }
  showOverlay(`
    <div class="center"><h2>✦ ${scene().name} — restored!</h2>
    <p class="sub">All ${scene().diffs} differences found · every lantern lit · the moon has crossed</p>
    <div class="win-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
    <div class="win-stats">
      <div><b>${state.score.toLocaleString("en-US")}</b><small>SCORE</small></div>
      <div><b>${fmtTime(secs)}</b><small>TIME</small></div>
      <div><b>${accuracy}%</b><small>ACCURACY</small></div>
      <div><b>×${state.bestCombo}</b><small>BEST COMBO</small></div>
      <div><b>${state.cleared.size}/${SCENES.length}</b><small>SCENES CLEAR</small></div>
    </div>
    <button id="win-next">Next twin scene ›</button>
    <button id="win-replay">↻ Replay for 3 stars</button></div>`);
  $("win-next").onclick = () => { hideOverlay(); loadScene(state.sceneIndex + 1); };
  $("win-replay").onclick = () => { hideOverlay(); loadScene(state.sceneIndex, 1); };
}

function loseScene() {
  state.playing = false; playLose();
  setCallout(`☾ The lanterns dimmed with ${diffsLeft()} differences still hiding.`, "bad");
  showOverlay(`
    <div class="center"><h2>☾ The moon set on ${scene().name}</h2>
    <p class="sub">You found ${state.found} of ${scene().diffs} — ${diffsLeft()} still hide between the twins</p>
    <div class="win-stats">
      <div><b>${state.score.toLocaleString("en-US")}</b><small>SCORE</small></div>
      <div><b>${state.found}/${scene().diffs}</b><small>FOUND</small></div>
      <div><b>×${state.bestCombo}</b><small>BEST COMBO</small></div>
    </div>
    <button id="lose-retry">↻ Hunt again</button>
    <button id="lose-stroll">Switch to Dawn Stroll</button></div>`);
  $("lose-retry").onclick = () => { hideOverlay(); loadScene(state.sceneIndex, 2); };
  $("lose-stroll").onclick = () => { hideOverlay(); setMode(0); };
}

function useHint() {
  if (!state.playing) return;
  if (state.hintsLeft <= 0) { setCallout("No hints left — trust the keeper and your eyes.", "bad"); return; }
  const hiding = state.world.diffs.filter((d) => !d.found);
  if (!hiding.length) return;
  const d = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft--; state.hintsUsed++; state.score = Math.max(0, state.score - 50);
  state.hintRing = { x: d.x, y: d.y, until: performance.now() + 2600 };
  playHint();
  setCallout(`◉ The keeper circles one hiding place… (−50) ${state.hintsLeft} hints left, ${diffsLeft()} to find.`);
  syncHud(); draw();
}

// --- overlays: twin map + goals ----------------------------------------------
function showOverlay(html) { $("overlay-body").innerHTML = html; $("overlay").hidden = false; }
function hideOverlay() { $("overlay").hidden = true; }
function showMap() {
  const cards = SCENES.map((s, i) => `
    <button class="scene-card ${i === state.sceneIndex ? "current" : ""}" data-scene="${i}">
      <span class="stars">${"★".repeat(state.stars[i] || 0)}${"☆".repeat(3 - (state.stars[i] || 0))}</span>
      <b>${i + 1}. ${s.name}</b>
      <small>${s.diffs} differences · keeper ${KEEPERS[s.keeper].name}</small>
      <small>${state.cleared.has(i) ? "✓ restored" : "still hiding"}</small>
    </button>`).join("");
  showOverlay(`<h2>▦ The Twin Map — ${SCENES.length} scenes, ${TOTAL_DIFFS} differences</h2>
    <p class="sub">Twelve animal keepers guard the map · ${state.cleared.size}/${SCENES.length} scenes restored ·
    every find lights a lantern and moves the shared moon</p>
    <div class="scene-grid">${cards}</div>`);
  document.querySelectorAll("[data-scene]").forEach((b) =>
    b.onclick = () => { hideOverlay(); loadScene(Number(b.dataset.scene)); });
}
function showGoals() {
  const cards = GOALS.map((g) => `
    <div class="goal-card ${state.goalsDone.has(g.id) ? "done" : ""}">
      <b>${state.goalsDone.has(g.id) ? "★" : "☆"} ${g.name}</b><small>${g.how}</small>
    </div>`).join("");
  showOverlay(`<h2>★ Keeper Goals — ${state.goalsDone.size}/${GOALS.length} complete</h2>
    <p class="sub">Six modes press the same twins six ways: Dawn Stroll · Lantern Rush ·
    Moonlight Expert · Endless Twins · Blink Hunt · Keeper Gauntlet</p>
    <div class="goal-grid">${cards}</div>`);
}

// --- input --------------------------------------------------------------------
function panelClick(panel) {
  return (ev) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * W;
    const y = (ev.clientY - rect.top) / rect.height * H;
    state.cursor = { panel, x, y, show: false };
    judge(panel, x, y);
  };
}
left.addEventListener("click", panelClick(0));
right.addEventListener("click", panelClick(1));
for (const [canvas, panel] of [[left, 0], [right, 1]]) {
  canvas.addEventListener("mousemove", (ev) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    state.cursor = { panel, show: true,
      x: (ev.clientX - rect.left) / rect.width * W,
      y: (ev.clientY - rect.top) / rect.height * H };
    state.lens = true; draw();
  });
  canvas.addEventListener("mouseleave", () => {
    state.cursor.show = false; state.lens = false; draw();
  });
}
document.addEventListener("keyup", (ev) => {
  if (ev.key.toLowerCase() === "b" && state.blink) { state.blink = false; draw(); }
});
document.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 8 : 22;
  if (ev.key.startsWith("Arrow")) {
    ev.preventDefault(); state.cursor.show = true;
    if (ev.key === "ArrowLeft") state.cursor.x = Math.max(14, state.cursor.x - step);
    if (ev.key === "ArrowRight") state.cursor.x = Math.min(W - 14, state.cursor.x + step);
    if (ev.key === "ArrowUp") state.cursor.y = Math.max(14, state.cursor.y - step);
    if (ev.key === "ArrowDown") state.cursor.y = Math.min(H - 14, state.cursor.y + step);
    draw();
  } else if (ev.key === "Enter" || ev.key === " ") {
    if (!$("overlay").hidden) return;
    ev.preventDefault(); judge(state.cursor.panel, state.cursor.x, state.cursor.y);
  } else if (ev.key === "Tab") {
    ev.preventDefault(); state.cursor.panel = 1 - state.cursor.panel; state.cursor.show = true; draw();
  } else if (ev.key.toLowerCase() === "h") useHint();
  else if (ev.key.toLowerCase() === "m") $("overlay").hidden ? showMap() : hideOverlay();
  else if (ev.key === "Escape") hideOverlay();
  else if (ev.key === ",") loadScene(state.sceneIndex - 1);
  else if (ev.key === ".") loadScene(state.sceneIndex + 1);
  else if (["1", "2", "3", "4", "5", "6"].includes(ev.key)) setMode(Number(ev.key) - 1);
  else if (ev.key.toLowerCase() === "b" && !state.blink) {
    state.blink = true; draw();
  }
});

// --- wiring + clock -------------------------------------------------------------
MODES.forEach((m, i) => {
  const b = document.createElement("button");
  b.textContent = m.name; b.title = m.blurb;
  b.classList.toggle("active", i === 0);
  b.onclick = () => setMode(i);
  $("mode-tabs").appendChild(b);
});
$("hint-btn").onclick = useHint;
const blinkBtn = $("blink-btn");
blinkBtn.addEventListener("mousedown", () => { state.blink = true; draw(); });
blinkBtn.addEventListener("mouseup", () => { state.blink = false; draw(); });
blinkBtn.addEventListener("mouseleave", () => { state.blink = false; draw(); });
$("map-btn").onclick = showMap;
$("goals-btn").onclick = showGoals;
$("restart-btn").onclick = () => loadScene(state.sceneIndex, 3);
$("prev-scene").onclick = () => loadScene(state.sceneIndex - 1);
$("next-scene").onclick = () => loadScene(state.sceneIndex + 1);
$("overlay-close").onclick = hideOverlay;
$("sound-btn").onclick = () => {
  setMuted(!isMuted());
  $("sound-btn").textContent = isMuted() ? "♪ Sound off" : "♪ Sound on";
};

let lastTick = performance.now();
function tick(now) {
  const dt = (now - lastTick) / 1000; lastTick = now;
  if (state.playing && mode().seconds > 0 && !SHOT) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; syncHud(); loseScene(); }
    else if (Math.floor(state.secondsLeft * 4) !== Math.floor((state.secondsLeft + dt) * 4)) syncHud();
  }
  if (state.hintRing || state.popups.length || state.missMarks.length || now < state.shakeUntil) draw();
  requestAnimationFrame(tick);
}

if (SHOT) stageShot(SHOT, { state, loadScene, setCallout, showMap, syncHud, draw });
else loadScene(0);
requestAnimationFrame(tick);
