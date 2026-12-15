// Diorama figures for the press-room posters.
//
// Every figure is a small character, not a marker: a large readable head,
// a cel-shaded coat in the series ink, a scarf, arms that act out the
// pose, walking legs, shoes, and a soft oval shadow that grounds the
// figure on the poster floor. Hats and poses give each figure a distinct
// silhouette at thumbnail size, the way a toy diorama reads from afar.

export function inkColor(series, role) {
  if (role === "accent") return series.accent;
  if (role === "mid") return series.mid;
  return series.dark;
}

export function swappedInk(series, role) {
  if (role === "accent") return series.mid;
  if (role === "mid") return series.accent;
  return series.accent;
}

const SKIN_TONES = ["#ffd9b3", "#f2b98a", "#c98a5e", "#ffe3c2"];
const HAIR_TONES = ["#2b2135", "#5a3a22", "#8a5a2b", "#20242e"];

function pickTone(list, seed) {
  const n = Math.abs(Math.round(seed)) % list.length;
  return list[n];
}

function limbLine(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function softBlob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function outlineRing(ctx, x, y, rx, ry, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function coatShape(ctx, cx, top, hem, halfTop, halfHem, coat, shade, outline) {
  ctx.beginPath();
  ctx.moveTo(cx - halfTop, top);
  ctx.lineTo(cx + halfTop, top);
  ctx.lineTo(cx + halfHem, hem);
  ctx.quadraticCurveTo(cx, hem + 4, cx - halfHem, hem);
  ctx.closePath();
  ctx.fillStyle = coat;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shade;
  ctx.fillRect(cx + halfTop * 0.25, top - 2, halfHem, hem - top + 8);
  ctx.fillStyle = "rgba(255,243,214,0.85)";
  ctx.beginPath();
  ctx.moveTo(cx - 5, top);
  ctx.lineTo(cx + 5, top);
  ctx.lineTo(cx, top + 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.stroke();
}

function hatShape(ctx, cx, cy, r, hat, ink, outline) {
  if (hat === "brim") {
    softBlob(ctx, cx, cy - r * 0.55, r * 1.25, r * 0.34, ink);
    outlineRing(ctx, cx, cy - r * 0.55, r * 1.25, r * 0.34, 2, outline);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.55, r * 0.72, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  if (hat === "cap") {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.35, r * 0.95, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    softBlob(ctx, cx + r * 0.85, cy - r * 0.38, r * 0.55, r * 0.18, ink);
    return;
  }
  if (hat === "round") {
    softBlob(ctx, cx, cy - r * 0.72, r * 1.05, r * 0.26, ink);
    outlineRing(ctx, cx, cy - r * 0.72, r * 1.05, r * 0.26, 2, outline);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.72, r * 0.66, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  softBlob(ctx, cx + r * 0.55, cy - r * 0.95, r * 0.34, r * 0.34, ink);
}

function faceMarks(ctx, cx, cy, r, outline) {
  softBlob(ctx, cx - r * 0.34, cy + r * 0.02, r * 0.11, r * 0.16, outline);
  softBlob(ctx, cx + r * 0.34, cy + r * 0.02, r * 0.11, r * 0.16, outline);
  softBlob(ctx, cx - r * 0.62, cy + r * 0.34, r * 0.2, r * 0.12, "rgba(232,110,90,0.55)");
  softBlob(ctx, cx + r * 0.62, cy + r * 0.34, r * 0.2, r * 0.12, "rgba(232,110,90,0.55)");
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.28, r * 0.34, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

export function drawFigure(ctx, o, series, fault) {
  const feet = o.y + o.h;
  const cx = o.x + o.w / 2;
  const tall = o.h * 1.28;
  const headR = Math.max(9, tall * 0.21);
  const headY = feet - tall + headR;
  const shoulderY = headY + headR * 1.15;
  const hemY = feet - tall * 0.22;
  const dir = (o.dir || 1) * (fault === "flipped" ? -1 : 1);
  const seed = o.x * 3 + o.y * 7;
  const skin = pickTone(SKIN_TONES, seed);
  const hair = pickTone(HAIR_TONES, seed + 2);
  const outline = series.dark;
  const coat =
    fault === "ink-swap"
      ? swappedInk(series, o.ink)
      : inkColor(series, o.ink);
  const shade = "rgba(20,16,40,0.22)";
  const scarf = fault === "ink-swap" ? series.accent : series.mid;

  ctx.save();

  softBlob(ctx, cx, feet + 2, o.w * 0.62, 5, "rgba(24,18,48,0.30)");

  const stride = o.pose === "walk" ? o.w * 0.30 : o.w * 0.17;
  limbLine(ctx, cx - 3, hemY - 2, cx - stride, feet - 3, 5.5, outline);
  limbLine(ctx, cx + 3, hemY - 2, cx + stride, feet - 3, 5.5, outline);
  softBlob(ctx, cx - stride - 2, feet - 2, 6, 3, outline);
  softBlob(ctx, cx + stride + 2, feet - 2, 6, 3, outline);

  coatShape(
    ctx,
    cx,
    shoulderY,
    hemY,
    o.w * 0.30,
    o.w * 0.46,
    coat,
    shade,
    outline
  );

  const handY = shoulderY + tall * 0.30;
  if (o.pose === "wave") {
    limbLine(ctx, cx - o.w * 0.28, shoulderY + 4, cx - o.w * 0.52, handY, 5, coat);
    limbLine(ctx, cx + o.w * 0.28, shoulderY + 4, cx + o.w * 0.58, shoulderY - tall * 0.22, 5, coat);
    softBlob(ctx, cx - o.w * 0.54, handY + 2, 4, 4, skin);
    softBlob(ctx, cx + o.w * 0.60, shoulderY - tall * 0.25, 4.5, 4.5, skin);
  } else if (o.pose === "carry") {
    limbLine(ctx, cx - o.w * 0.28, shoulderY + 4, cx - o.w * 0.34, handY, 5, coat);
    limbLine(ctx, cx + o.w * 0.28, shoulderY + 4, cx + o.w * 0.34, handY, 5, coat);
    ctx.fillStyle = "#e8b34b";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    const bw = o.w * 0.62;
    const bh = tall * 0.20;
    ctx.fillRect(cx - bw / 2, handY - bh * 0.35, bw, bh);
    ctx.strokeRect(cx - bw / 2, handY - bh * 0.35, bw, bh);
    limbLine(ctx, cx, handY - bh * 0.35, cx, handY + bh * 0.65, 2.4, outline);
    softBlob(ctx, cx - o.w * 0.36, handY + 2, 4, 4, skin);
    softBlob(ctx, cx + o.w * 0.36, handY + 2, 4, 4, skin);
  } else if (o.pose === "walk") {
    limbLine(ctx, cx - o.w * 0.28, shoulderY + 4, cx - o.w * 0.55 * dir, handY, 5, coat);
    limbLine(ctx, cx + o.w * 0.28, shoulderY + 4, cx + o.w * 0.50 * dir, handY - 4, 5, coat);
    softBlob(ctx, cx - o.w * 0.57 * dir, handY + 2, 4, 4, skin);
    softBlob(ctx, cx + o.w * 0.52 * dir, handY - 2, 4, 4, skin);
    ctx.fillStyle = series.accent;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.fillRect(cx + o.w * 0.40 * dir - 6, handY, 12, 10);
    ctx.strokeRect(cx + o.w * 0.40 * dir - 6, handY, 12, 10);
  } else {
    limbLine(ctx, cx - o.w * 0.28, shoulderY + 4, cx - o.w * 0.52, handY, 5, coat);
    limbLine(ctx, cx + o.w * 0.28, shoulderY + 4, cx + o.w * 0.52, handY, 5, coat);
    softBlob(ctx, cx - o.w * 0.54, handY + 2, 4, 4, skin);
    softBlob(ctx, cx + o.w * 0.54, handY + 2, 4, 4, skin);
  }

  softBlob(ctx, cx, headY, headR, headR * 1.05, skin);
  outlineRing(ctx, cx, headY, headR, headR * 1.05, 2.4, outline);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(cx, headY - headR * 0.18, headR * 0.98, Math.PI * 1.08, Math.PI * 1.92);
  ctx.quadraticCurveTo(cx, headY - headR * 0.55, cx - headR * 0.98, headY - headR * 0.18);
  ctx.closePath();
  ctx.fill();
  faceMarks(ctx, cx, headY, headR, outline);
  hatShape(ctx, cx, headY, headR, o.hat, coat, outline);

  ctx.strokeStyle = scarf;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - headR * 0.7, shoulderY - 2);
  ctx.quadraticCurveTo(cx, shoulderY + 5, cx + headR * 0.7, shoulderY - 2);
  ctx.stroke();
  if (o.pose === "scarf") {
    limbLine(ctx, cx - headR * 0.6, shoulderY, cx - o.w * 0.75 * dir, shoulderY + 10, 5, scarf);
  }

  ctx.restore();
}
