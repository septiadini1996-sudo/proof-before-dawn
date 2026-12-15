// Small objects: lamps, crates, series props, groups, signs, patches.
import { inkColor, swappedInk } from "./draw-figure.js";

function ink(series, o, fault) {
  return fault === "ink-swap" ? swappedInk(series, o.ink) : inkColor(series, o.ink);
}

export function drawLamp(ctx, o, series, fault) {
  const cx = o.x + o.w / 2;
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, o.y + o.h);
  ctx.lineTo(cx, o.y + 14);
  ctx.stroke();
  ctx.fillStyle = fault === "ink-swap" ? series.mid : series.accent;
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, o.y + 12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = series.dark;
  ctx.beginPath();
  ctx.moveTo(cx - 15, o.y + 4);
  ctx.lineTo(cx, o.y - 10);
  ctx.lineTo(cx + 15, o.y + 4);
  ctx.closePath();
  ctx.fill();
}

export function drawCrate(ctx, o, series, fault) {
  ctx.fillStyle = ink(series, o, fault);
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.6;
  ctx.fillRect(o.x, o.y + 12, o.w, o.h - 12);
  ctx.strokeRect(o.x, o.y + 12, o.w, o.h - 12);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + 12);
  ctx.lineTo(o.x + o.w, o.y + o.h);
  ctx.moveTo(o.x + o.w, o.y + 12);
  ctx.lineTo(o.x, o.y + o.h);
  ctx.stroke();
  ctx.fillStyle = series.accent;
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + 8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawProp(ctx, o, series, fault) {
  const cx = o.x + o.w / 2;
  const dir = fault === "flipped" ? -(o.dir || 1) : o.dir || 1;
  ctx.save();
  ctx.translate(cx, o.y + o.h);
  ctx.scale(dir, 1);
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.6;
  const fill = ink(series, o, fault);
  if (o.prop === "balloon") {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, -38, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.quadraticCurveTo(7, -8, 0, 0);
    ctx.stroke();
  } else if (o.prop === "flag") {
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-8, -52);
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-8, -52);
    ctx.lineTo(26, -43);
    ctx.lineTo(-8, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (o.prop === "suitcase") {
    ctx.fillStyle = fill;
    ctx.fillRect(-20, -30, 40, 30);
    ctx.strokeRect(-20, -30, 40, 30);
    ctx.strokeRect(-9, -40, 18, 11);
    ctx.fillStyle = series.accent;
    ctx.fillRect(-20, -19, 40, 6);
  } else if (o.prop === "loaf") {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, -14, 24, 14, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -22);
    ctx.lineTo(-6, -14);
    ctx.moveTo(0, -25);
    ctx.lineTo(6, -17);
    ctx.stroke();
  } else if (o.prop === "ticket") {
    ctx.rotate(-0.18);
    ctx.fillStyle = fill;
    ctx.fillRect(-24, -34, 48, 28);
    ctx.strokeRect(-24, -34, 48, 28);
    ctx.fillStyle = series.dark;
    ctx.font = "900 15px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ADMIT", 0, -15);
  } else {
    // telescope on a tripod
    ctx.save();
    ctx.rotate(-0.55);
    ctx.fillStyle = fill;
    ctx.fillRect(-8, -52, 17, 46);
    ctx.strokeRect(-8, -52, 17, 46);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-15, 0);
    ctx.moveTo(0, -18);
    ctx.lineTo(15, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGroup(ctx, o, series, fault) {
  let n = o.n || 6;
  if (fault === "count") n = Math.max(2, n - 2);
  ctx.strokeStyle = series.dark;
  if (o.shape === "bulb" || o.shape === "flag") {
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 30, o.x + o.w, o.y);
    ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x = o.x + t * o.w;
    const sag = Math.sin(t * Math.PI) * 15;
    let fill = i % 2 ? series.accent : series.mid;
    if (fault === "pattern" && i === Math.floor(n / 2)) fill = series.dark;
    ctx.fillStyle = fill;
    ctx.strokeStyle = series.dark;
    ctx.lineWidth = 2;
    if (o.shape === "bulb") {
      ctx.beginPath();
      ctx.arc(x, o.y + sag + 9, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (o.shape === "flag") {
      ctx.beginPath();
      ctx.moveTo(x - 10, o.y + sag);
      ctx.lineTo(x + 10, o.y + sag);
      ctx.lineTo(x, o.y + sag + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (o.shape === "crate") {
      ctx.fillRect(x - 14, o.y, 28, 24);
      ctx.strokeRect(x - 14, o.y, 28, 24);
    } else {
      ctx.beginPath();
      ctx.ellipse(x, o.y + 10, 20, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(24,20,52,0.30)";
      ctx.fill();
    }
  }
}

export function drawSign(ctx, o, series, fault) {
  const text = fault === "caption" ? o.faultText : o.text;
  ctx.fillStyle = series.dark;
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.4;
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = series.accent;
  ctx.font = "900 " + (o.h > 28 ? 19 : 17) + "px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, o.x + o.w / 2, o.y + o.h / 2 + 1);
  ctx.textBaseline = "alphabetic";
}

export function drawDigitPlate(ctx, o, series, fault) {
  const text = fault === "digit" ? o.faultText : o.text;
  ctx.fillStyle = "#f4ead3";
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 3;
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.strokeRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = series.dark;
  ctx.font = "900 25px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, o.x + o.w / 2, o.y + o.h / 2 + 1);
  ctx.textBaseline = "alphabetic";
}

export function drawShadow(ctx, o, series, fault) {
  const pitch = fault === "halftone" ? 13 : o.pitch || 7;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(22,18,54,0.20)";
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = series.dark;
  for (let y = o.y + 3; y < o.y + o.h; y += pitch) {
    for (let x = o.x + 3; x < o.x + o.w; x += pitch) {
      ctx.beginPath();
      ctx.arc(x, y, fault === "halftone" ? 2.6 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawOverlap(ctx, o, series, fault) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = series.mid;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w * 0.36, o.y + o.h / 2, o.w * 0.34, o.h * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
  if (fault !== "overprint") {
    ctx.fillStyle = series.accent;
    ctx.beginPath();
    ctx.ellipse(o.x + o.w * 0.64, o.y + o.h / 2, o.w * 0.34, o.h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMoonStars(ctx, o, series, fault) {
  if (o.type === "moon") {
    ctx.fillStyle = fault === "ink-swap" ? series.mid : series.accent;
    ctx.beginPath();
    ctx.arc(o.x + 27, o.y + 27, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = series.sky;
    ctx.beginPath();
    ctx.arc(o.x + 40, o.y + 18, 21, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  let n = o.n || 9;
  if (fault === "count") n = Math.max(3, n - 3);
  ctx.fillStyle = "#f4ead3";
  for (let i = 0; i < n; i++) {
    const x = o.x + ((i * 67) % Math.max(60, o.w));
    const y = o.y + ((i * 29) % Math.max(30, o.h));
    ctx.beginPath();
    ctx.arc(x, y, i % 3 === 0 ? 3.4 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
