// Evidence panels: the last find proven before / after, the catalogue
// progression printed on the plate rack, and a HUD that breathes.
import { kindsForSeries } from "./fault-kinds.js";
import { drawFaultPair, KIND_PROOF } from "./fault-evidence.js";

const CAPTION_KIND = [
  ["wrong ink", "ink-swap"],
  ["faces the other way", "flipped"],
  ["count changed", "count"],
  ["sign reads", "caption"],
  ["out of sequence", "pattern"],
  ["plate printed", "digit"],
  ["notch", "notch"],
  ["second ink", "overprint"],
  ["slipped", "misregistration"],
  ["coarser", "halftone"],
  ["extra", "extra"],
  ["is missing", "missing"],
];

function kindFromCaption(caption) {
  const lower = caption.toLowerCase();
  for (const [needle, kind] of CAPTION_KIND) {
    if (lower.includes(needle)) return kind;
  }
  return null;
}

const STYLE = `
#hud-banner { letter-spacing: 0.02em; opacity: 0.94; }
#hud-loupe { border-radius: 12px; }
body.evidence-on #hud-caption, body.evidence-on #hud-plan { visibility: hidden; }
#last-find {
  position: absolute; left: 32px; top: 704px; width: 966px; height: 78px;
  display: none; align-items: center; gap: 16px; padding: 10px 18px;
  box-sizing: border-box; background: #17173a; border: 2px solid #ffc63a;
  border-radius: 14px; color: #fff6e3; font-family: system-ui, sans-serif;
  pointer-events: none; z-index: 30;
}
#last-find .lf-label {
  font-size: 15px; font-weight: 900; letter-spacing: 0.08em; color: #ffc63a;
  line-height: 1.3; width: 96px; flex: 0 0 96px;
}
#last-find .lf-label span { color: #fff6e3; font-size: 13px; }
#last-find canvas { flex: 0 0 auto; }
#last-find .lf-words { min-width: 0; }
#last-find .lf-caption {
  font-size: 21px; font-weight: 800; line-height: 1.2; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis;
}
#last-find .lf-plan {
  font-size: 14px; font-weight: 700; color: #ffd76a; margin-top: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#rack-progression { position: absolute; inset: 0; display: none; pointer-events: none; z-index: 30; }
#rack-progression .rp-pill {
  position: absolute; left: 40px; top: 113px; padding: 0;
  color: #ffd76a; font: 900 14px system-ui, sans-serif; letter-spacing: 0.05em;
  text-shadow: 0 1px 0 #17173a, 0 0 6px rgba(23,23,58,0.65);
}
#rack-progression .rp-chip {
  position: absolute; padding: 3px 10px; background: rgba(23,23,58,0.88);
  border: 2px solid #ffc63a; border-radius: 999px; color: #fff6e3;
  font: 900 14px system-ui, sans-serif; letter-spacing: 0.05em;
}
#rack-progression .rp-chip b { color: #ffc63a; }
`;

function buildPanel(room) {
  const panel = document.createElement("div");
  panel.id = "last-find";
  const label = document.createElement("div");
  label.className = "lf-label";
  label.textContent = "LAST FIND";
  const canvas = document.createElement("canvas");
  canvas.width = 176;
  canvas.height = 56;
  const words = document.createElement("div");
  words.className = "lf-words";
  const caption = document.createElement("div");
  caption.className = "lf-caption";
  const plan = document.createElement("div");
  plan.className = "lf-plan";
  words.append(caption, plan);
  panel.append(label, canvas, words);
  room.appendChild(panel);
  return { panel, label, canvas, caption, plan };
}

function buildRackChips(room) {
  const wrap = document.createElement("div");
  wrap.id = "rack-progression";
  const pill = document.createElement("div");
  pill.className = "rp-pill";
  pill.textContent =
    "FAULT KINDS GROW 5 → 8 → 12 · EVERY SERIES HIDES NEW TRICKS";
  wrap.appendChild(pill);
  const cardX = [38, 448, 858];
  const cardY = [134, 436];
  for (let s = 0; s < 6; s++) {
    const chip = document.createElement("div");
    chip.className = "rp-chip";
    const kinds = kindsForSeries(s).length;
    chip.innerHTML = `SET ${s + 1} · <b>${kinds} KINDS</b>`;
    chip.style.left = `${cardX[s % 3] + 12}px`;
    chip.style.top = `${cardY[Math.floor(s / 3)] + 12}px`;
    wrap.appendChild(chip);
  }
  room.appendChild(wrap);
  return wrap;
}

function isRackScreen(stage) {
  try {
    const ctx = stage.getContext("2d", { willReadFrequently: true });
    const p = ctx.getImageData(60, 740, 1, 1).data;
    return p[0] > 230 && p[1] > 165 && p[2] < 120;
  } catch {
    return false;
  }
}

function start() {
  const room = document.getElementById("press-room");
  const stage = document.getElementById("stage");
  const hud = document.getElementById("hud");
  if (!room || !stage || !hud) return false;
  const style = document.createElement("style");
  style.textContent = STYLE;
  document.head.appendChild(style);
  const ui = buildPanel(room);
  const rack = buildRackChips(room);
  let shownKind = null;
  let shownCaption = "";

  function tick() {
    const hudOn = getComputedStyle(hud).display !== "none";
    if (hudOn) {
      rack.style.display = "none";
      const captionEl = document.getElementById("hud-caption");
      const planEl = document.getElementById("hud-plan");
      const caption = captionEl ? captionEl.textContent.trim() : "";
      const matched = kindFromCaption(caption);
      const kind = matched || (caption ? "loupe" : shownKind || "ink-swap");
      if (caption !== shownCaption || kind !== shownKind) {
        shownCaption = caption;
        shownKind = kind;
        const ctx = ui.canvas.getContext("2d");
        ctx.clearRect(0, 0, ui.canvas.width, ui.canvas.height);
        drawFaultPair(ctx, kind, 2, 2, 172, 52);
        ui.label.innerHTML = matched
          ? `LAST FIND<br><span>${(KIND_PROOF[kind] || "").toUpperCase()}</span>`
          : `PRESS ROOM<br><span>LOUPE</span>`;
        ui.caption.textContent =
          caption || "Stamp a fault and its proof prints here.";
      }
      ui.plan.textContent = planEl ? planEl.textContent.trim() : "";
      ui.panel.style.display = "flex";
      document.body.classList.add("evidence-on");
    } else {
      ui.panel.style.display = "none";
      document.body.classList.remove("evidence-on");
      rack.style.display = isRackScreen(stage) ? "block" : "none";
    }
  }
  tick();
  setInterval(tick, 200);
  return true;
}

if (!start()) {
  const wait = setInterval(() => {
    if (start()) clearInterval(wait);
  }, 100);
}
