// Shift ledger: twelve fault kinds as big silhouettes plus the
// results of the night, printed large and spare.
import { FAULT_KINDS } from "./fault-kinds.js";
import { HUD_CREAM, HUD_PLATE, STAMP_INK } from "./catalog.js";
import { totalStars } from "./progress.js";

function drawKindIcon(ctx, kindId, x, y, ink, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 5;
  if (kindId === "missing") {
    ctx.setLineDash([8, 7]);
    ctx.strokeRect(-26, -26, 52, 52);
    ctx.setLineDash([]);
  } else if (kindId === "extra") {
    ctx.beginPath();
    ctx.arc(-12, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(22, -14, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kindId === "ink-swap") {
    ctx.fillStyle = ink;
    ctx.fillRect(-30, -24, 28, 48);
    ctx.fillStyle = accent;
    ctx.fillRect(2, -24, 28, 48);
    ctx.strokeRect(-30, -24, 60, 48);
  } else if (kindId === "flipped") {
    ctx.beginPath();
    ctx.moveTo(-24, -26);
    ctx.lineTo(28, 0);
    ctx.lineTo(-24, 26);
    ctx.closePath();
    ctx.fill();
  } else if (kindId === "count") {
    [-22, 0, 22].forEach((dx, i) => {
      ctx.globalAlpha = i === 2 ? 0.25 : 1;
      ctx.beginPath();
      ctx.arc(dx, 0, 11, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  } else if (kindId === "misregistration") {
    ctx.fillStyle = accent;
    ctx.fillRect(-18, -28, 44, 44);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = ink;
    ctx.fillRect(-28, -18, 44, 44);
    ctx.globalAlpha = 1;
  } else if (kindId === "digit") {
    ctx.font = "900 44px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("52", 0, 16);
  } else if (kindId === "pattern") {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 2 ? accent : ink;
      ctx.fillRect(-32 + i * 17, -24, 13, 48);
    }
  } else if (kindId === "halftone") {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.beginPath();
        ctx.arc(-24 + c * 16, -24 + r * 16, r < 2 ? 3 : 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (kindId === "overprint") {
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(-13, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(15, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (kindId === "caption") {
    ctx.fillRect(-34, -18, 68, 36);
    ctx.fillStyle = HUD_CREAM;
    ctx.font = "900 20px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WORD", 0, 7);
  } else {
    ctx.strokeRect(-30, -26, 60, 52);
    ctx.fillStyle = "#101736";
    ctx.fillRect(12, -30, 24, 16);
  }
  ctx.restore();
}

export function drawLedger(ctx, progress, lastResult) {
  ctx.fillStyle = "#101736";
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = HUD_CREAM;
  ctx.textAlign = "left";
  ctx.font = "900 58px Arial, sans-serif";
  ctx.fillText("SHIFT LEDGER", 40, 74);
  ctx.font = "900 29px Arial, sans-serif";
  ctx.fillStyle = "#ffc63a";
  ctx.fillText("12 fault kinds · every one stamped before dawn", 42, 114);
  FAULT_KINDS.forEach((kind, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 40 + col * 308;
    const y = 140 + row * 158;
    ctx.fillStyle = "#f4ead3";
    ctx.fillRect(x, y, 292, 142);
    ctx.strokeStyle = STAMP_INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 292, 142);
    drawKindIcon(ctx, kind.id, x + 62, y + 62, "#26306e", "#f04e88");
    ctx.fillStyle = "#101736";
    ctx.font = "900 " + (kind.name.length > 14 ? 22 : 27) + "px Arial, sans-serif";
    const words = kind.name.split(" ");
    ctx.fillText(words[0], x + 122, y + 58);
    ctx.fillText(words.slice(1).join(" ") || " ", x + 122, y + 92);
    ctx.font = "900 20px Arial, sans-serif";
    ctx.fillStyle = "#8a5a12";
    ctx.fillText("kind " + (i + 1) + " of 12", x + 122, y + 122);
  });
  const stars = totalStars(progress);
  const blocks = [
    [String(stars), "STARS EARNED"],
    [String(progress.savedSheets), "SHEETS SAVED"],
    [lastResult ? lastResult.time : "—", "BEST SHIFT"],
    ["24 · 288", "POSTERS · FAULTS"],
  ];
  blocks.forEach(([value, label], i) => {
    const x = 40 + i * 308;
    ctx.fillStyle = HUD_PLATE;
    ctx.fillRect(x, 636, 292, 118);
    ctx.strokeStyle = "#ffc63a";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 636, 292, 118);
    ctx.fillStyle = HUD_CREAM;
    ctx.textAlign = "center";
    ctx.font = "900 54px Arial, sans-serif";
    ctx.fillText(value, x + 146, 700);
    ctx.font = "900 19px Arial, sans-serif";
    ctx.fillText(label, x + 146, 734);
  });
  ctx.textAlign = "left";
}
