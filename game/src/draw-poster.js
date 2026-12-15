// Renders one poster panel. The same function draws proof and press
// sheet; only the mutation map differs, so panels cannot drift apart.
import { PAPER, STAMP_INK } from "./catalog.js";
import { drawFigure } from "./draw-figure.js";
import { drawBuilding, drawStall, drawFocus } from "./draw-structure.js";
import {
  drawLamp,
  drawCrate,
  drawProp,
  drawGroup,
  drawSign,
  drawDigitPlate,
  drawShadow,
  drawOverlap,
  drawMoonStars,
} from "./draw-props.js";
import { makeRng } from "./rng.js";

function drawObject(ctx, o, series, fault) {
  switch (o.type) {
    case "building":
      drawBuilding(ctx, o, series, fault);
      break;
    case "stall":
      drawStall(ctx, o, series, fault);
      break;
    case "focus":
      drawFocus(ctx, o, series, fault);
      break;
    case "figure":
      drawFigure(ctx, o, series, fault);
      break;
    case "lamp":
      drawLamp(ctx, o, series, fault);
      break;
    case "crate":
      drawCrate(ctx, o, series, fault);
      break;
    case "prop":
      drawProp(ctx, o, series, fault);
      break;
    case "group":
      drawGroup(ctx, o, series, fault);
      break;
    case "caption-sign":
    case "word-sign":
      drawSign(ctx, o, series, fault);
      break;
    case "digit-plate":
      drawDigitPlate(ctx, o, series, fault);
      break;
    case "shadow":
      drawShadow(ctx, o, series, fault);
      break;
    case "overlap":
      drawOverlap(ctx, o, series, fault);
      break;
    case "moon":
    case "stars":
      drawMoonStars(ctx, o, series, fault);
      break;
    default:
      break;
  }
}

function drawGround(ctx, series) {
  ctx.fillStyle = series.sky;
  ctx.fillRect(0, 0, 640, 480);
  // distant rooftops band
  ctx.fillStyle = "rgba(12,10,38,0.35)";
  ctx.fillRect(0, 300, 640, 40);
  // street
  ctx.fillStyle = "#e8d9b8";
  ctx.fillRect(0, 336, 640, 114);
  ctx.fillStyle = "rgba(90,60,30,0.20)";
  ctx.fillRect(0, 336, 640, 10);
  // market carpet
  ctx.fillStyle = series.mid;
  ctx.globalAlpha = 0.30;
  ctx.fillRect(30, 384, 580, 52);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 384, 580, 52);
}

function drawBorder(ctx, series, notchFault) {
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 7;
  ctx.strokeRect(7, 7, 626, 466);
  ctx.strokeStyle = series.accent;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(15, 15, 610, 450);
  if (notchFault) {
    ctx.fillStyle = PAPER;
    const x = notchFault.x;
    const y = notchFault.y;
    if (y < 40) ctx.fillRect(x - 16, 0, 32, 22);
    else if (y > 440) ctx.fillRect(x - 16, 458, 32, 22);
    else if (x < 40) ctx.fillRect(0, y - 16, 22, 32);
    else ctx.fillRect(618, y - 16, 22, 32);
  }
}

function drawGrain(ctx, poster) {
  const rng = makeRng("grain-" + poster.series.id + "-" + poster.posterIndex);
  ctx.fillStyle = "rgba(30,24,60,0.06)";
  for (let i = 0; i < 260; i++) {
    ctx.fillRect(rng.range(0, 640), rng.range(0, 480), 2, 2);
  }
}

export function drawStamp(ctx, fault, number, showTag) {
  ctx.save();
  ctx.translate(fault.x, fault.y);
  ctx.rotate(((number * 37) % 13) - 6 ? (((number * 37) % 13) - 6) * 0.012 : 0);
  // Transparent gold ring: the faulted object stays visible inside
  // the stamp, and the number rides a small badge on the ring edge
  // instead of an opaque disc swallowing the poster art.
  ctx.fillStyle = "rgba(255,198,58,0.10)";
  ctx.strokeStyle = "#ffc63a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = STAMP_INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(244,234,211,0.96)";
  ctx.strokeStyle = STAMP_INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(19, -19, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = STAMP_INK;
  ctx.font = "900 17px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(number), 19, -18);
  ctx.textBaseline = "alphabetic";
  if (showTag) {
    const tag = fault.kindName.toUpperCase();
    ctx.font = "900 15px Arial, sans-serif";
    const w = ctx.measureText(tag).width + 16;
    const tx = fault.x > 470 ? -w - 26 : 28;
    ctx.fillStyle = STAMP_INK;
    ctx.fillRect(tx, -13, w, 26);
    ctx.fillStyle = "#f8f1de";
    ctx.fillText(tag, tx + w / 2, 5);
  }
  ctx.restore();
}

export function drawBlot(ctx, blot) {
  const rng = makeRng("blot-" + blot.seed);
  ctx.save();
  ctx.translate(blot.x, blot.y);
  ctx.fillStyle = "rgba(12,33,82,0.88)";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r = 13 + rng.range(0, 7);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  // Cream pill behind the penalty so -5s reads at thumbnail size.
  ctx.fillStyle = "rgba(244,234,211,0.95)";
  ctx.fillRect(14, -13, 46, 26);
  ctx.strokeStyle = "#d7263d";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, -13, 46, 26);
  ctx.fillStyle = "#d7263d";
  ctx.font = "900 20px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("-5s", 37, 7);
  ctx.restore();
}

// opts: { mutated, found:Set(faultIndex), blots:[], activeFaults:[] }
export function drawPoster(ctx, poster, opts) {
  const options = opts || {};
  const series = poster.series;
  const faultByObject = new Map();
  let notchFault = null;
  let extraFaults = [];
  if (options.mutated) {
    (poster.faults || []).forEach((fault) => {
      if (fault.kind === "notch") notchFault = fault;
      else if (fault.kind === "extra") extraFaults.push(fault);
      else faultByObject.set(fault.objectId, fault.kind);
    });
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 640, 480);
  ctx.clip();
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 640, 480);
  drawGround(ctx, series);
  poster.objects.forEach((o) => {
    if (o.type === "border") return;
    const fault = faultByObject.get(o.id) || null;
    if (fault === "missing") return;
    drawObject(ctx, o, series, fault);
  });
  extraFaults.forEach((fault) => {
    drawProp(
      ctx,
      {
        x: fault.x - 17,
        y: fault.y - 24,
        w: 34,
        h: 48,
        ink: "accent",
        dir: 1,
        prop: series.prop,
      },
      series,
      null
    );
  });
  drawGrain(ctx, poster);
  drawBorder(ctx, series, notchFault);
  const found = options.found || new Set();
  (poster.faults || []).forEach((fault, i) => {
    if (!found.has(fault.index)) return;
    const isLatest = options.latest === fault.index;
    drawStamp(ctx, fault, i + 1, isLatest);
  });
  (options.blots || []).forEach((blot) => drawBlot(ctx, blot));
  ctx.restore();
}
