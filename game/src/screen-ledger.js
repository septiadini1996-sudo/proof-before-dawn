// Shift ledger: the codex of all twelve fault kinds, each one proven
// with a real before / after example instead of an abstract icon.
import { FAULT_COUNT, POSTER_COUNT } from "./catalog.js";
import { FAULT_KINDS, kindsForSeries } from "./fault-kinds.js";
import { drawFaultPair, KIND_PROOF } from "./fault-evidence.js";
import { totalStars } from "./progress.js";

const BG = "#7e6c62";
const CARD = "#f6ecd7";
const NAVY = "#23234d";
const GOLD = "#ffc63a";
const BROWN = "#8a6d3b";
const VIOLET = "#4d00cc";

function firstSeriesWith(kindId) {
  for (let s = 0; s < 6; s++) {
    if (kindsForSeries(s).some((k) => (k.id || k) === kindId)) return s + 1;
  }
  return 6;
}

function panel(ctx, x, y, w, h, fill, stroke, width) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function text(ctx, str, x, y, font, color, align) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
  ctx.restore();
}

function kindCard(ctx, kind, index, x, y, w, h) {
  panel(ctx, x, y, w, h, CARD, NAVY, 3);
  text(ctx, kind.name, x + 16, y + 36, "900 25px system-ui, sans-serif", "#3d3d55");
  const from = firstSeriesWith(kind.id);
  text(
    ctx,
    `kind ${index + 1} of 12 · from series ${from}`,
    x + 16,
    y + 60,
    "700 16px system-ui, sans-serif",
    BROWN
  );
  drawFaultPair(ctx, kind.id, x + 16, y + 72, 172, 56);
  const proof = (KIND_PROOF[kind.id] || "").split(" ");
  proof.forEach((word, i) => {
    text(
      ctx,
      word,
      x + 200,
      y + 96 + i * 21,
      "900 18px system-ui, sans-serif",
      VIOLET
    );
  });
}

function statBox(ctx, x, y, w, h, value, label) {
  panel(ctx, x, y, w, h, "#77645a", GOLD, 3);
  text(ctx, value, x + w / 2, y + 62, "900 52px system-ui, sans-serif", "#fff6e3", "center");
  text(ctx, label, x + w / 2, y + 92, "800 17px system-ui, sans-serif", "#fff6e3", "center");
}

export function drawLedger(ctx, progress, opts) {
  const W = 1280;
  const margin = 38;
  ctx.save();
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, 800);

  text(ctx, "SHIFT LEDGER", margin, 66, "900 54px system-ui, sans-serif", "#fff6e3");
  text(
    ctx,
    "12 fault kinds · every one proven before dawn",
    margin,
    100,
    "800 25px system-ui, sans-serif",
    GOLD
  );

  const gap = 18;
  const cardW = (W - margin * 2 - gap * 3) / 4;
  const cardH = 140;
  FAULT_KINDS.forEach((kind, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    kindCard(
      ctx,
      kind,
      i,
      margin + col * (cardW + gap),
      118 + row * (cardH + 14),
      cardW,
      cardH
    );
  });

  panel(ctx, margin, 578, W - margin * 2, 36, NAVY, GOLD, 2);
  text(
    ctx,
    "FAULT KINDS GROW  5 → 8 → 12  ACROSS THE SIX SERIES · ALL 12 PROVEN FINDABLE",
    W / 2,
    602,
    "900 20px system-ui, sans-serif",
    GOLD,
    "center"
  );

  const statsY = 628;
  const statsH = 108;
  const stars = progress ? totalStars(progress) : 0;
  const sheets = progress && progress.savedSheets ? progress.savedSheets : 0;
  const best = opts && opts.time ? opts.time : "—";
  const values = [
    [String(stars), "STARS EARNED"],
    [String(sheets), "SHEETS SAVED"],
    [best, "BEST SHIFT"],
    [`${POSTER_COUNT} · ${FAULT_COUNT}`, "POSTERS · FAULTS"],
  ];
  values.forEach(([value, label], i) => {
    statBox(ctx, margin + i * (cardW + gap), statsY, cardW, statsH, value, label);
  });
  ctx.restore();
}
