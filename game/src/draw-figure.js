// One billboard figure, five poses, told apart by hat and ink.
export function inkColor(series, role) {
  if (role === "accent") return series.accent;
  if (role === "dark") return series.dark;
  return series.mid;
}

export function swappedInk(series, role) {
  if (role === "accent") return series.mid;
  if (role === "mid") return series.accent;
  return series.mid;
}

export function drawFigure(ctx, o, series, fault) {
  const h = o.h * 1.45;
  const w = h * 0.52;
  const cx = o.x + o.w / 2;
  const feet = o.y + o.h + 14;
  const dir = fault === "flipped" ? -(o.dir || 1) : o.dir || 1;
  const coat =
    fault === "ink-swap" ? swappedInk(series, o.ink) : inkColor(series, o.ink);
  ctx.save();
  ctx.translate(cx, feet);
  ctx.scale(dir, 1);
  // floor shadow
  ctx.fillStyle = "rgba(20,16,40,0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.42, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  const stride = o.pose === "walk" ? w * 0.22 : w * 0.13;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.34);
  ctx.lineTo(-stride, 0);
  ctx.moveTo(0, -h * 0.34);
  ctx.lineTo(stride, 0);
  ctx.stroke();
  // coat body, trapezoid with a cream chest panel
  ctx.fillStyle = coat;
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, -h * 0.78);
  ctx.lineTo(w * 0.34, -h * 0.78);
  ctx.lineTo(w * 0.46, -h * 0.3);
  ctx.lineTo(-w * 0.46, -h * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f4ead3";
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, -h * 0.76);
  ctx.lineTo(w * 0.16, -h * 0.76);
  ctx.lineTo(w * 0.22, -h * 0.42);
  ctx.lineTo(-w * 0.22, -h * 0.42);
  ctx.closePath();
  ctx.fill();
  // cel shade on the right half
  ctx.fillStyle = "rgba(16,12,44,0.22)";
  ctx.fillRect(w * 0.08, -h * 0.78, w * 0.3, h * 0.48);
  // arms by pose
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (o.pose === "wave") {
    ctx.moveTo(w * 0.3, -h * 0.72);
    ctx.lineTo(w * 0.62, -h * 1.02);
    ctx.moveTo(-w * 0.3, -h * 0.72);
    ctx.lineTo(-w * 0.5, -h * 0.44);
  } else if (o.pose === "carry") {
    ctx.moveTo(w * 0.3, -h * 0.7);
    ctx.lineTo(w * 0.58, -h * 0.52);
    ctx.moveTo(-w * 0.3, -h * 0.7);
    ctx.lineTo(-w * 0.52, -h * 0.5);
  } else {
    ctx.moveTo(w * 0.32, -h * 0.72);
    ctx.lineTo(w * 0.52, -h * 0.42);
    ctx.moveTo(-w * 0.32, -h * 0.72);
    ctx.lineTo(-w * 0.52, -h * 0.42);
  }
  ctx.stroke();
  if (o.pose === "carry") {
    ctx.fillStyle = series.accent;
    ctx.strokeStyle = series.dark;
    ctx.lineWidth = 2;
    ctx.fillRect(w * 0.42, -h * 0.62, w * 0.44, h * 0.2);
    ctx.strokeRect(w * 0.42, -h * 0.62, w * 0.44, h * 0.2);
  }
  // head
  const headR = h * 0.15;
  ctx.fillStyle = "#f7e3c2";
  ctx.strokeStyle = series.dark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.92, headR * 0.86, headR, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = series.dark;
  ctx.beginPath();
  ctx.arc(headR * 0.3, -h * 0.93, 1.8, 0, Math.PI * 2);
  ctx.arc(-headR * 0.28, -h * 0.93, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // hat or scarf
  ctx.fillStyle = o.hat === "scarf" ? series.accent : series.dark;
  if (o.hat === "brim") {
    ctx.fillRect(-headR * 1.25, -h * 1.03, headR * 2.5, 5);
    ctx.fillRect(-headR * 0.72, -h * 1.16, headR * 1.44, h * 0.13);
  } else if (o.hat === "cap") {
    ctx.beginPath();
    ctx.arc(0, -h * 1.0, headR * 0.92, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(0, -h * 1.02, headR * 1.35, 4.5);
  } else if (o.hat === "scarf") {
    ctx.fillRect(-headR * 0.95, -h * 0.83, headR * 1.9, 7);
    ctx.fillRect(headR * 0.45, -h * 0.83, 7, h * 0.2);
  }
  ctx.restore();
}
