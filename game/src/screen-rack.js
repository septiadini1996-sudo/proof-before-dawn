// Plate Rack: six series with real poster thumbnails and the
// catalogue numbers printed large enough for the contact sheet.
import { SERIES, MODES, HUD_CREAM, HUD_PLATE } from "./catalog.js";
import { drawPoster } from "./draw-poster.js";
import { posterWithFaults } from "./fault-plan.js";

export function drawRack(ctx, progress) {
  ctx.fillStyle = "#101736";
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = HUD_CREAM;
  ctx.textAlign = "left";
  ctx.font = "900 58px Arial, sans-serif";
  ctx.fillText("PROOF BEFORE DAWN", 40, 72);
  ctx.font = "900 30px Arial, sans-serif";
  ctx.fillStyle = "#ffc63a";
  ctx.fillText("THE PLATE RACK · pick a series, stamp its faults", 42, 112);
  // catalogue numbers, huge
  const numbers = [
    ["24", "POSTERS"],
    ["288", "FAULTS"],
    ["12", "FAULT KINDS"],
    ["4", "MODES"],
  ];
  numbers.forEach(([value, label], i) => {
    const x = 760 + i * 128;
    ctx.fillStyle = HUD_PLATE;
    ctx.fillRect(x, 22, 116, 96);
    ctx.strokeStyle = "#ffc63a";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 22, 116, 96);
    ctx.fillStyle = HUD_CREAM;
    ctx.textAlign = "center";
    ctx.font = "900 52px Arial, sans-serif";
    ctx.fillText(value, x + 58, 78);
    ctx.font = "900 15px Arial, sans-serif";
    ctx.fillText(label, x + 58, 104);
  });
  ctx.textAlign = "left";
  SERIES.forEach((series, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 40 + col * 408;
    const y = 136 + row * 292;
    const poster = posterWithFaults(i, 0);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(384 / 640, 288 / 480);
    drawPoster(ctx, poster, { mutated: true, found: new Set() });
    ctx.restore();
    ctx.strokeStyle = series.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 384, 288);
    ctx.fillStyle = HUD_PLATE;
    ctx.fillRect(x, y + 240, 384, 48);
    ctx.fillStyle = HUD_CREAM;
    ctx.font = "900 22px Arial, sans-serif";
    ctx.fillText(series.name, x + 12, y + 274);
    ctx.font = "900 17px Arial, sans-serif";
    ctx.fillStyle = "#ffc63a";
    const stars = progress.stars[series.id + "-0"] || 0;
    // Right-aligned inside the card so the last star can never be
    // clipped by the card edge, however long the series name is.
    ctx.textAlign = "right";
    ctx.fillText(
      "12 to find · " + "★".repeat(stars) + "☆".repeat(3 - stars),
      x + 372,
      y + 274
    );
    ctx.textAlign = "left";
  });
  // modes row
  MODES.forEach((mode, i) => {
    const x = 40 + i * 308;
    ctx.fillStyle = i === 0 ? "#ffc63a" : HUD_PLATE;
    ctx.fillRect(x, 728, 292, 52);
    ctx.fillStyle = i === 0 ? "#101736" : HUD_CREAM;
    ctx.font = "900 24px Arial, sans-serif";
    ctx.textAlign = "center";
    const detail =
      mode.id === "zen"
        ? "no timer"
        : mode.faults + " faults · " + mode.seconds + "s";
    ctx.fillText(mode.name.toUpperCase() + " · " + detail, x + 146, 764);
  });
  ctx.textAlign = "left";
}
