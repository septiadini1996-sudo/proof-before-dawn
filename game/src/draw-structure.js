// Buildings, stalls and the big focus structure of each series.
// Light comes from the upper left in every series.
import { inkColor, swappedInk } from "./draw-figure.js";

function bodyInk(series, o, fault) {
  return fault === "ink-swap" ? swappedInk(series, o.ink) : inkColor(series, o.ink);
}

export function drawBuilding(ctx, o, series, fault) {
  const dx = fault === "misregistration" ? 5 : 0;
  ctx.save();
  ctx.translate(dx, 0);
  ctx.fillStyle = bodyInk(series, o, fault);
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.6;
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.strokeRect(o.x, o.y, o.w, o.h);
  // shaded right side
  ctx.fillStyle = "rgba(14,10,40,0.30)";
  ctx.fillRect(o.x + o.w * 0.62, o.y, o.w * 0.38, o.h);
  // roof
  ctx.fillStyle = series.dark;
  ctx.beginPath();
  if (o.roof === "gable") {
    ctx.moveTo(o.x - 4, o.y);
    ctx.lineTo(o.x + o.w / 2, o.y - 26);
    ctx.lineTo(o.x + o.w + 4, o.y);
  } else if (o.roof === "dome") {
    ctx.arc(o.x + o.w / 2, o.y, o.w * 0.42, Math.PI, 0);
  } else {
    ctx.rect(o.x - 3, o.y - 9, o.w + 6, 9);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // windows: lit accent, dark otherwise; pattern break flips one cell
  const cols = o.cols || 3;
  const rows = o.rows || 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = o.x + 9 + c * ((o.w - 18) / cols);
      const wy = o.y + 14 + r * ((o.h - 28) / rows);
      let lit = (r * cols + c + o.seed) % 3 !== 0;
      if (fault === "pattern" && r === 1 && c === 1) lit = !lit;
      ctx.fillStyle = lit ? series.accent : series.dark;
      ctx.strokeStyle = series.dark;
      ctx.lineWidth = 1.6;
      ctx.fillRect(wx, wy, 11, 15);
      ctx.strokeRect(wx, wy, 11, 15);
    }
  }
}

export function drawStall(ctx, o, series, fault) {
  const dx = fault === "misregistration" ? -5 : 0;
  ctx.save();
  ctx.translate(dx, 0);
  // counter
  ctx.fillStyle = "#f4ead3";
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.6;
  ctx.fillRect(o.x + 6, o.y + 44, o.w - 12, o.h - 44);
  ctx.strokeRect(o.x + 6, o.y + 44, o.w - 12, o.h - 44);
  ctx.fillStyle = bodyInk(series, o, fault);
  ctx.fillRect(o.x + 6, o.y + 44, o.w - 12, 12);
  // goods on the counter
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? series.accent : series.mid;
    ctx.beginPath();
    ctx.arc(o.x + 22 + i * 20, o.y + 40, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // posts
  ctx.fillStyle = series.dark;
  ctx.fillRect(o.x + 4, o.y + 18, 6, o.h - 18);
  ctx.fillRect(o.x + o.w - 10, o.y + 18, 6, o.h - 18);
  ctx.restore();
  // striped awning; pattern break turns one stripe dark
  const stripes = o.stripes || 7;
  const sw = o.w / stripes;
  for (let i = 0; i < stripes; i++) {
    let ink = i % 2 ? "#f4ead3" : bodyInk(series, o, fault);
    if (fault === "pattern" && i === 3) ink = series.dark;
    ctx.fillStyle = ink;
    ctx.strokeStyle = series.dark;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(o.x + i * sw, o.y + 22);
    ctx.lineTo(o.x + (i + 1) * sw, o.y + 22);
    ctx.lineTo(o.x + (i + 1) * sw - 4, o.y);
    ctx.lineTo(o.x + i * sw + 4, o.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

export function drawFocus(ctx, o, series, fault) {
  const cx = o.x + o.w / 2;
  const ink = bodyInk(series, o, fault);
  const dx = fault === "misregistration" ? 6 : 0;
  ctx.save();
  ctx.translate(dx, 0);
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 3;
  if (o.focus === "wheel") {
    const cy = o.y + 84;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = series.dark;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const gx = cx + Math.cos(a) * 76;
      const gy = cy + Math.sin(a) * 76;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? series.accent : series.mid;
      ctx.fillRect(gx - 13, gy - 4, 26, 20);
      ctx.strokeRect(gx - 13, gy - 4, 26, 20);
    }
    ctx.fillStyle = series.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 52, o.y + o.h);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 52, o.y + o.h);
    ctx.stroke();
  } else if (o.focus === "dome") {
    ctx.fillStyle = ink;
    ctx.fillRect(o.x + 14, o.y + 92, o.w - 28, o.h - 92);
    ctx.strokeRect(o.x + 14, o.y + 92, o.w - 28, o.h - 92);
    ctx.beginPath();
    ctx.arc(cx, o.y + 92, 72, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = series.accent;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = series.dark;
    ctx.fillRect(cx + 18, o.y + 8, 16, 58);
    ctx.save();
    ctx.translate(cx + 26, o.y + 34);
    ctx.rotate(-0.6);
    ctx.fillStyle = series.mid;
    ctx.fillRect(-8, -11, 96, 22);
    ctx.strokeRect(-8, -11, 96, 22);
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = series.accent;
      ctx.fillRect(o.x + 30 + i * 30, o.y + 130, 16, 22);
      ctx.strokeRect(o.x + 30 + i * 30, o.y + 130, 16, 22);
    }
  } else if (o.focus === "train") {
    for (let car = 0; car < 3; car++) {
      const x = o.x - 34 + car * 78;
      ctx.fillStyle = car === 1 ? series.accent : ink;
      ctx.fillRect(x, o.y + 96, 72, 62);
      ctx.strokeRect(x, o.y + 96, 72, 62);
      for (let wnd = 0; wnd < 3; wnd++) {
        ctx.fillStyle = "#f4ead3";
        ctx.fillRect(x + 8 + wnd * 21, o.y + 108, 15, 20);
        ctx.strokeRect(x + 8 + wnd * 21, o.y + 108, 15, 20);
      }
      ctx.fillStyle = series.dark;
      ctx.beginPath();
      ctx.arc(x + 16, o.y + 166, 11, 0, Math.PI * 2);
      ctx.arc(x + 56, o.y + 166, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = series.dark;
    ctx.fillRect(o.x - 48, o.y + 176, o.w + 96, 6);
    ctx.fillRect(o.x + 8, o.y + 58, 120, 30);
    ctx.fillStyle = series.accent;
    ctx.font = "900 19px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DEPARTURES", o.x + 68, o.y + 79);
  } else if (o.focus === "marquee") {
    ctx.fillStyle = ink;
    ctx.fillRect(o.x + 8, o.y + 40, o.w - 16, o.h - 40);
    ctx.strokeRect(o.x + 8, o.y + 40, o.w - 16, o.h - 40);
    ctx.fillStyle = "#f4ead3";
    ctx.fillRect(o.x + 22, o.y + 58, o.w - 44, 74);
    ctx.strokeRect(o.x + 22, o.y + 58, o.w - 44, 74);
    ctx.fillStyle = series.dark;
    ctx.font = "900 27px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TONIGHT", cx, o.y + 92);
    ctx.font = "900 19px Arial, sans-serif";
    ctx.fillText("ONE SHOW", cx, o.y + 118);
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      const bx = o.x + 14 + t * (o.w - 28);
      ctx.fillStyle = i % 2 ? series.accent : "#f4ead3";
      ctx.beginPath();
      ctx.arc(bx, o.y + 48, 6, 0, Math.PI * 2);
      ctx.arc(bx, o.y + 140, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = series.dark;
    ctx.fillRect(cx - 26, o.y + 150, 52, 60);
  } else if (o.focus === "lighthouse") {
    for (let band = 0; band < 5; band++) {
      const bw = 74 - band * 8;
      ctx.fillStyle = band % 2 ? "#f4ead3" : ink;
      ctx.fillRect(cx - bw / 2, o.y + 52 + band * 32, bw, 32);
      ctx.strokeRect(cx - bw / 2, o.y + 52 + band * 32, bw, 32);
    }
    ctx.fillStyle = series.accent;
    ctx.beginPath();
    ctx.moveTo(cx + 12, o.y + 44);
    ctx.lineTo(cx + 150, o.y + 6);
    ctx.lineTo(cx + 150, o.y + 84);
    ctx.closePath();
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = series.dark;
    ctx.fillRect(cx - 20, o.y + 22, 40, 30);
    ctx.beginPath();
    ctx.moveTo(cx - 26, o.y + 22);
    ctx.lineTo(cx, o.y - 4);
    ctx.lineTo(cx + 26, o.y + 22);
    ctx.closePath();
    ctx.fill();
  } else {
    // oven: arched bakery oven with a glowing mouth
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(o.x + 10, o.y + o.h);
    ctx.lineTo(o.x + 10, o.y + 80);
    ctx.arc(cx, o.y + 80, o.w / 2 - 10, Math.PI, 0);
    ctx.lineTo(o.x + o.w - 10, o.y + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = series.dark;
    ctx.beginPath();
    ctx.arc(cx, o.y + 150, 46, Math.PI, 0);
    ctx.lineTo(cx + 46, o.y + 196);
    ctx.lineTo(cx - 46, o.y + 196);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = series.accent;
    ctx.beginPath();
    ctx.arc(cx, o.y + 168, 30, Math.PI, 0);
    ctx.lineTo(cx + 30, o.y + 196);
    ctx.lineTo(cx - 30, o.y + 196);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = series.dark;
    ctx.fillRect(cx + 44, o.y - 34, 22, 62);
    ctx.fillStyle = "rgba(244,234,211,0.85)";
    [0, 1, 2].forEach((i) => {
      ctx.beginPath();
      ctx.arc(cx + 56 + i * 12, o.y - 48 - i * 20, 13 + i * 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}
