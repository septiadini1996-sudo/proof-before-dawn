// Fault evidence: every fault kind drawn as a before / after pair.
// The proof panel and the shift ledger share these drawings, so the
// example a player sees in the ledger is the same proof stamped live.
export const KIND_PROOF = {
  "missing": "motif gone",
  "extra": "stamp added",
  "ink-swap": "wrong ink",
  "flipped": "turned round",
  "count": "count changed",
  "misregistration": "plates slipped",
  "digit": "digits reversed",
  "pattern": "pattern broken",
  "halftone": "dots shifted",
  "overprint": "layer missing",
  "caption": "word changed",
  "notch": "border notched",
};

const INK = {
  dark: "#26306e",
  mid: "#f04e88",
  accent: "#ffc63a",
  teal: "#2a9d8f",
  cream: "#fff6e3",
  violet: "#4d00cc",
};

function box(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function moon(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.32, Math.PI * 1.68);
  ctx.arc(cx + r * 0.55, cy, r * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function dashedGhost(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = "rgba(38,48,110,0.55)";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function starBurst(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? r : r * 0.55;
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function awning(ctx, x, y, w, h, stripe) {
  ctx.save();
  const n = 6;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripe : INK.cream;
    ctx.fillRect(x + (w / n) * i, y, w / n, h);
  }
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = INK.dark;
  ctx.fillRect(x + w * 0.12, y + h, w * 0.76, h * 0.55);
  ctx.restore();
}

function flagFigure(ctx, cx, cy, s, dir) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dir, 1);
  ctx.fillStyle = INK.dark;
  ctx.fillRect(-2, -s * 0.9, 4, s * 1.5);
  ctx.fillStyle = INK.mid;
  ctx.beginPath();
  ctx.moveTo(2, -s * 0.9);
  ctx.lineTo(s * 0.95, -s * 0.55);
  ctx.lineTo(2, -s * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd9b3";
  ctx.strokeStyle = INK.violet;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, s * 0.78, s * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function dots(ctx, cx, cy, count, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  const gap = 17;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(cx + (i - (count - 1) / 2) * gap, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function platePair(ctx, cx, cy, dx, dy) {
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = INK.teal;
  ctx.fillRect(cx - 17, cy - 17, 34, 34);
  ctx.fillStyle = INK.mid;
  ctx.beginPath();
  ctx.arc(cx + dx, cy + dy, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 17, cy - 17, 34, 34);
  ctx.restore();
}

function digitPlate(ctx, cx, cy, text) {
  ctx.save();
  ctx.fillStyle = INK.cream;
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 24, cy - 17, 48, 34, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK.dark;
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

function stripePattern(ctx, x, y, w, h, broken) {
  ctx.save();
  const cols = [INK.dark, INK.mid, INK.accent, INK.teal, INK.mid, INK.dark];
  const n = cols.length;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = broken && i === 3 ? INK.cream : cols[i];
    ctx.fillRect(x + (w / n) * i, y, w / n - 2, h);
  }
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function halftone(ctx, cx, cy, shift) {
  ctx.save();
  ctx.fillStyle = INK.dark;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const r = 2 + row * 0.9;
      ctx.beginPath();
      ctx.arc(cx - 26 + col * 13 + (row % 2) * shift, cy - 20 + row * 13, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function overprint(ctx, cx, cy, both) {
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = INK.teal;
  ctx.beginPath();
  ctx.arc(cx - 11, cy, 17, 0, Math.PI * 2);
  ctx.fill();
  if (both) {
    ctx.fillStyle = INK.mid;
    ctx.beginPath();
    ctx.arc(cx + 11, cy, 17, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function wordSign(ctx, cx, cy, word) {
  ctx.save();
  ctx.fillStyle = INK.dark;
  ctx.beginPath();
  ctx.roundRect(cx - 33, cy - 16, 66, 32, 5);
  ctx.fill();
  ctx.fillStyle = INK.accent;
  ctx.font = "900 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(word, cx, cy + 1);
  ctx.restore();
}

function borderFrame(ctx, cx, cy, notched) {
  ctx.save();
  ctx.strokeStyle = INK.dark;
  ctx.lineWidth = 4;
  const s = 19;
  ctx.beginPath();
  if (notched) {
    ctx.moveTo(cx - s, cy - s);
    ctx.lineTo(cx + s - 13, cy - s);
    ctx.lineTo(cx + s - 13, cy - s + 13);
    ctx.lineTo(cx + s, cy - s + 13);
    ctx.lineTo(cx + s, cy + s);
    ctx.lineTo(cx - s, cy + s);
    ctx.closePath();
  } else {
    ctx.rect(cx - s, cy - s, s * 2, s * 2);
  }
  ctx.stroke();
  ctx.fillStyle = INK.accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMotif(ctx, kind, cx, cy, after) {
  switch (kind) {
    case "missing":
      if (after) dashedGhost(ctx, cx, cy, 17);
      else moon(ctx, cx, cy, 18, INK.accent);
      break;
    case "extra":
      if (after) starBurst(ctx, cx, cy, 19, INK.mid);
      else dashedGhost(ctx, cx, cy, 17);
      break;
    case "ink-swap":
      awning(ctx, cx - 27, cy - 16, 54, 20, after ? INK.mid : INK.teal);
      break;
    case "flipped":
      flagFigure(ctx, cx, cy, 21, after ? -1 : 1);
      break;
    case "count":
      dots(ctx, cx, cy, after ? 2 : 3, INK.accent);
      break;
    case "misregistration":
      platePair(ctx, cx, cy, after ? 13 : 0, after ? 10 : 0);
      break;
    case "digit":
      digitPlate(ctx, cx, cy, after ? "52" : "25");
      break;
    case "pattern":
      stripePattern(ctx, cx - 28, cy - 17, 56, 34, after);
      break;
    case "halftone":
      halftone(ctx, cx, cy, after ? 7 : 0);
      break;
    case "overprint":
      overprint(ctx, cx, cy, !after);
      break;
    case "caption":
      wordSign(ctx, cx, cy, after ? "OPEN GATE" : "OPEN LATE");
      break;
    case "notch":
      borderFrame(ctx, cx, cy, after);
      break;
    case "loupe":
      if (after) {
        ctx.save();
        ctx.strokeStyle = INK.dark;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 4, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 7, cy + 7);
        ctx.lineTo(cx + 19, cy + 19);
        ctx.stroke();
        ctx.fillStyle = INK.accent;
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i === 2 ? INK.mid : INK.cream;
          ctx.strokeStyle = INK.dark;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(cx - 24, cy + 10 - i * 11, 48, 9, 3);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    default:
      moon(ctx, cx, cy, 18, INK.accent);
  }
}

// Draws [proof] != [press sheet] inside the given rect.
export function drawFaultPair(ctx, kind, x, y, w, h) {
  const gap = Math.min(30, w * 0.18);
  const bw = (w - gap) / 2;
  box(ctx, x, y, bw, h, "#efe6ff");
  box(ctx, x + bw + gap, y, bw, h, "#ffe9ec");
  drawMotif(ctx, kind, x + bw / 2, y + h / 2, false);
  drawMotif(ctx, kind, x + bw + gap + bw / 2, y + h / 2, true);
  ctx.save();
  ctx.fillStyle = INK.violet;
  ctx.font = `900 ${Math.round(Math.min(30, h * 0.52))}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("≠", x + bw + gap / 2, y + h / 2 + 1);
  ctx.restore();
}
