// Boot, state, input and the render loop for the press room.
import { MODES, POSTERS_PER_SERIES, dawnTone, posterTitle } from "./catalog.js";
import { catalogueSentence } from "./catalogue-proof.js";
import { posterWithFaults } from "./fault-plan.js";
import { drawPoster } from "./draw-poster.js";
import { drawRack } from "./screen-rack.js";
import { drawLedger } from "./screen-ledger.js";
import { buildHud, updateHud, showOverlay, hideOverlay } from "./hud.js";
import { loadProgress, recordResult } from "./progress.js";
import { shotFromQuery } from "./shots-stage.js";
import { makeRng, dailySeed } from "./rng.js";
import {
  stampSound,
  blotSound,
  loupeSound,
  savedSound,
  setMuted,
  isMuted,
} from "./sound.js";

const PANEL = { leftX: 32, rightX: 656, y: 152, w: 592, h: 444, scale: 0.925 };
const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const hud = buildHud(document.getElementById("hud"));
const progress = loadProgress();

const state = {
  screen: "menu",
  seriesIndex: 0,
  posterIndex: 0,
  mode: "hunt",
  poster: null,
  activeFaults: [],
  found: new Set(),
  blots: [],
  saved: 0,
  caption: "",
  loupes: 3,
  loupeFault: null,
  loupeUntil: 0,
  startedAt: 0,
  elapsed: 0,
  stackFraction: 0,
  paused: false,
  finished: false,
  latest: -1,
  cursor: { x: 320, y: 240 },
  shakeUntil: 0,
  lastResult: null,
};

function modeConfig() {
  return MODES.find((m) => m.id === state.mode) || MODES[0];
}

function startPoster(seriesIndex, posterIndex, mode) {
  state.seriesIndex = seriesIndex;
  state.posterIndex = posterIndex;
  state.mode = mode;
  state.poster = posterWithFaults(seriesIndex, posterIndex);
  const config = modeConfig();
  if (config.faults < state.poster.faults.length) {
    const rng = makeRng("rush-" + seriesIndex + "-" + posterIndex);
    state.activeFaults = rng.shuffle(state.poster.faults).slice(0, config.faults);
  } else {
    state.activeFaults = state.poster.faults.slice();
  }
  state.found = new Set();
  state.blots = [];
  state.saved = 0;
  state.loupes = 3;
  state.loupeFault = null;
  state.elapsed = 0;
  state.stackFraction = 0;
  state.paused = false;
  state.finished = false;
  state.latest = -1;
  state.caption =
    posterTitle(seriesIndex, posterIndex) +
    " — stamp " +
    state.activeFaults.length +
    " faults before the stack hits the line.";
  state.screen = "hunt";
  hideOverlay(hud);
}

function applyStage(stage) {
  if (stage.screen === "rack") {
    state.screen = "rack";
    return;
  }
  if (stage.screen === "ledger") {
    state.screen = "ledger";
    if (stage.progress) Object.assign(progress, stage.progress);
    state.lastResult = stage.lastResult || null;
    return;
  }
  startPoster(stage.seriesIndex, stage.posterIndex, stage.mode);
  state.activeFaults.slice(0, stage.foundCount).forEach((fault) => {
    state.found.add(fault.index);
    state.latest = fault.index;
  });
  state.stackFraction = stage.stackFraction;
  state.saved = stage.saved;
  state.caption = stage.caption;
  state.blots = stage.blots || [];
  state.elapsed = modeConfig().seconds * stage.stackFraction;
  if (stage.loupe) {
    state.loupeFault =
      state.activeFaults.find(
        (f) => f.kind === stage.loupe && !state.found.has(f.index)
      ) ||
      state.activeFaults.find((f) => !state.found.has(f.index)) ||
      null;
    state.loupeUntil = performance.now() + 60000;
    state.loupes = 2;
  }
  state.finished = true; // staged frames hold still for the camera
}

function panelLabel(x, text, ink) {
  ctx.fillStyle = ink;
  ctx.fillRect(x, 120, 250, 30);
  ctx.fillStyle = "#f8f1de";
  ctx.font = "900 21px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(text, x + 14, 142);
}

function drawLoupe() {
  if (!state.loupeFault) return;
  if (performance.now() > state.loupeUntil) {
    state.loupeFault = null;
    return;
  }
  const fault = state.loupeFault;
  const cx = Math.min(PANEL.rightX + PANEL.w - 74, PANEL.rightX + (fault.x + 26) * PANEL.scale);
  const cy = PANEL.y + (fault.y - 18) * PANEL.scale;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 68, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#f4ead3";
  ctx.fillRect(cx - 70, cy - 70, 140, 140);
  ctx.translate(cx, cy);
  ctx.scale(1.55, 1.55);
  ctx.translate(-fault.x, -fault.y);
  drawPoster(ctx, state.poster, {
    mutated: true,
    found: state.found,
    latest: state.latest,
  });
  ctx.restore();
  ctx.strokeStyle = "#0c2152";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 48, cy + 48);
  ctx.lineTo(cx + 92, cy + 96);
  ctx.lineWidth = 13;
  ctx.stroke();
}

function drawHunt() {
  ctx.fillStyle = dawnTone(state.stackFraction);
  ctx.fillRect(0, 0, 1280, 800);
  const shake =
    performance.now() < state.shakeUntil
      ? Math.sin(performance.now() / 18) * 4
      : 0;
  panelLabel(PANEL.leftX, "THE PROOF", "#14666b");
  panelLabel(PANEL.rightX, "THE PRESS SHEET", "#a52a3a");
  [
    { x: PANEL.leftX, mutated: false },
    { x: PANEL.rightX, mutated: true },
  ].forEach((panel) => {
    ctx.save();
    ctx.translate(panel.x + shake, PANEL.y);
    ctx.scale(PANEL.scale, PANEL.scale);
    drawPoster(ctx, state.poster, {
      mutated: panel.mutated,
      found: state.found,
      latest: state.latest,
      blots: panel.mutated ? state.blots : [],
    });
    ctx.restore();
    ctx.strokeStyle = "#0a1030";
    ctx.lineWidth = 4;
    ctx.strokeRect(panel.x, PANEL.y, PANEL.w, PANEL.h);
  });
  drawLoupe();
  // keyboard cursor
  ctx.strokeStyle = "#ffc63a";
  ctx.lineWidth = 3;
  const kx = PANEL.rightX + state.cursor.x * PANEL.scale;
  const ky = PANEL.y + state.cursor.y * PANEL.scale;
  ctx.beginPath();
  ctx.arc(kx, ky, 16, 0, Math.PI * 2);
  ctx.stroke();
  updateHud(hud, state);
}

function draw() {
  if (state.screen === "diff") return;
  if (state.screen === "rack") {
    hud.counter.parentElement.style.display = "none";
    drawRack(ctx, progress);
    hud.counter.textContent = "";
    hud.saved.textContent = "";
    hud.banner.textContent = "";
    hud.caption.textContent = "";
    hud.plan.textContent = "";
    hud.stack.style.display = "none";
    hud.loupe.style.display = "none";
    return;
  }
  hud.counter.parentElement.style.display = "block";
  hud.stack.style.display = "block";
  hud.loupe.style.display = "flex";
  if (state.screen === "ledger") {
    hud.counter.parentElement.style.display = "none";
    drawLedger(ctx, progress, state.lastResult);
    hud.counter.textContent = "";
    hud.saved.textContent = "";
    hud.banner.textContent = "";
    hud.caption.textContent = "";
    hud.plan.textContent = "";
    hud.stack.style.display = "none";
    hud.loupe.style.display = "none";
    return;
  }
  if (state.poster) drawHunt();
}

function finishRun(won) {
  state.finished = true;
  const config = modeConfig();
  const seconds = Math.round(state.elapsed);
  const stars = won ? (state.blots.length === 0 ? 3 : state.blots.length <= 2 ? 2 : 1) : 0;
  if (won) {
    recordResult(
      progress,
      state.poster.series.id + "-" + state.posterIndex,
      stars,
      seconds,
      state.saved
    );
    savedSound();
  }
  state.lastResult = {
    time: Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"),
  };
  const button = showOverlay(
    hud,
    won ? "Run saved. Dawn can wait." : "The stack buried the shop.",
    won
      ? "Every fault stamped. " + stars + " stars · " + state.saved + " sheets saved."
      : "The spoilage reached the red line. The proof is still on the table.",
    "Next poster"
  );
  if (button) {
    button.addEventListener("click", () => {
      const nextPoster = (state.posterIndex + 1) % POSTERS_PER_SERIES;
      const nextSeries =
        nextPoster === 0 ? (state.seriesIndex + 1) % 6 : state.seriesIndex;
      startPoster(nextSeries, nextPoster, state.mode);
    });
  }
  void config;
}

function stampAt(logicalX, logicalY) {
  if (state.screen !== "hunt" || state.finished || state.paused) return;
  const hit = state.activeFaults.find(
    (fault) =>
      !state.found.has(fault.index) &&
      Math.hypot(fault.x - logicalX, fault.y - logicalY) <= fault.radius + 8
  );
  if (hit) {
    state.found.add(hit.index);
    state.latest = hit.index;
    state.saved += 100;
    state.caption = hit.caption;
    if (state.loupeFault && state.loupeFault.index === hit.index) {
      state.loupeFault = null;
    }
    stampSound();
    const done = state.activeFaults.every((f) => state.found.has(f.index));
    if (done) finishRun(true);
    return;
  }
  state.blots.push({
    x: Math.round(logicalX),
    y: Math.round(logicalY),
    seed: state.blots.length + 3,
  });
  if (modeConfig().penalty) {
    state.elapsed += 5;
    state.shakeUntil = performance.now() + 180;
  }
  state.caption = "Ink blot. That spot printed true.";
  blotSound();
}

function useLoupe() {
  if (state.loupes <= 0 || state.finished) return;
  const remaining = state.activeFaults.filter((f) => !state.found.has(f.index));
  if (!remaining.length) return;
  state.loupes -= 1;
  state.loupeFault = remaining[0];
  state.loupeUntil = performance.now() + 6000;
  state.caption = "The loupe holds the press. The stack waits.";
  loupeSound();
}

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 1280;
  const y = ((event.clientY - rect.top) / rect.height) * 800;
  if (state.screen === "rack") {
    const col = Math.floor((x - 40) / 408);
    const row = Math.floor((y - 140) / 268);
    if (col >= 0 && col < 3 && row >= 0 && row < 2 && y < 680) {
      startPoster(row * 3 + col, 0, state.mode);
    } else if (y >= 724) {
      const modeIndex = Math.min(3, Math.max(0, Math.floor((x - 40) / 308)));
      state.mode = MODES[modeIndex].id;
      if (state.mode === "daily") {
        const rng = makeRng(dailySeed(new Date()));
        startPoster(rng.int(0, 5), rng.int(0, POSTERS_PER_SERIES - 1), "daily");
      }
    }
    return;
  }
  if (state.screen === "ledger") {
    state.screen = "rack";
    return;
  }
  let logical = null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) {
    logical = { x: (x - PANEL.leftX) / PANEL.scale, y: (y - PANEL.y) / PANEL.scale };
  } else if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) {
    logical = { x: (x - PANEL.rightX) / PANEL.scale, y: (y - PANEL.y) / PANEL.scale };
  }
  if (logical && logical.y >= 0 && logical.y <= 480) {
    state.cursor = logical;
    stampAt(logical.x, logical.y);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") useLoupe();
  else if (key === "m") setMuted(!isMuted());
  else if (key === "p") {
    state.paused = !state.paused;
    state.caption = state.paused ? "Press paused." : "Press running.";
  } else if (key === "r") state.screen = "rack";
  else if (key === "l") state.screen = "ledger";
  else if (key === "enter") stampAt(state.cursor.x, state.cursor.y);
  else if (key.startsWith("arrow")) {
    event.preventDefault();
    const step = event.shiftKey ? 28 : 12;
    if (key === "arrowleft") state.cursor.x -= step;
    if (key === "arrowright") state.cursor.x += step;
    if (key === "arrowup") state.cursor.y -= step;
    if (key === "arrowdown") state.cursor.y += step;
    state.cursor.x = Math.max(0, Math.min(640, state.cursor.x));
    state.cursor.y = Math.max(0, Math.min(480, state.cursor.y));
  }
});

let lastTick = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  if (
    state.screen === "hunt" &&
    !state.finished &&
    !state.paused &&
    !state.loupeFault
  ) {
    const config = modeConfig();
    if (config.seconds > 0) {
      state.elapsed += dt;
      state.stackFraction = state.elapsed / config.seconds;
      if (state.stackFraction >= 1) {
        state.stackFraction = 1;
        finishRun(false);
      }
    }
  }
  draw();
  requestAnimationFrame(loop);
}

const diffParams = new URLSearchParams(window.location.search);
if (diffParams.get("shot") === "diff") {
  const s = Number(diffParams.get("series") || 0);
  const p = Number(diffParams.get("poster") || 0);
  state.poster = posterWithFaults(s, p);
  state.screen = "diff";
  hud.stack.style.display = "none";
  hud.loupe.style.display = "none";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  drawPoster(ctx, state.poster, { mutated: false, found: new Set() });
  ctx.restore();
  ctx.save();
  ctx.translate(640, 0);
  drawPoster(ctx, state.poster, { mutated: true, found: new Set() });
  ctx.restore();
  window.__diffFaults = state.poster.faults;
} else if (shotFromQuery(window.location.search)) {
  const stage = shotFromQuery(window.location.search);
  applyStage(stage);
} else {
  startPoster(0, 0, "hunt");
  const button = showOverlay(
    hud,
    "PROOF BEFORE DAWN",
    "You are the night proofreader. Compare THE PROOF with THE PRESS SHEET, " +
      "stamp every fault, and save the run before the spoilage stack hits the red line. " +
      catalogueSentence() + ". Keys: arrows + Enter, H loupe, P pause, R rack, L ledger.",
    "Start the shift"
  );
  state.finished = true;
  if (button) {
    button.addEventListener("click", () => startPoster(0, 0, "hunt"));
  }
}
requestAnimationFrame(loop);

import './diorama-depth.js';
import './living-world.js';
