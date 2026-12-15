// Living world layer: the poster stops being a flat print and becomes a
// dawn diorama. One sky with a rising sun and layered hills, buildings
// with side walls, roof slabs and cast shadows, a paved plaza standing
// on a thick plinth, and the tools of the trade resting in the corners.
// Every shape is a pure function of the rectangle being drawn, so both
// panels receive the identical world and only planted faults differ.

export const LIVING_WORLD = 'dawn-diorama';

const proto = CanvasRenderingContext2D.prototype;
const rawFillRect = proto.fillRect;
const rawStrokeRect = proto.strokeRect;
const rawFill = proto.fill;
const rawStroke = proto.stroke;

// ---------- colour helpers ----------
function parseColor(value) {
  if (typeof value !== 'string') return null;
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(',').map((s) => parseFloat(s));
    return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
  }
  return null;
}

function css(c, alpha) {
  const a = alpha === undefined ? c[3] : alpha;
  return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' +
    Math.round(c[2]) + ',' + a + ')';
}

function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t, 1];
}

const CREAM = [255, 246, 227, 1];
const WHITE = [255, 255, 255, 1];

// Lift a saturated ink toward a soft pastel while keeping its hue, so an
// ink-swap fault still reads as a different colour, just a gentler one.
function pastel(value, lift) {
  const c = parseColor(value);
  if (!c) return value;
  const grey = (c[0] + c[1] + c[2]) / 3;
  const softened = mix(c, [grey, grey, grey, 1], 0.22);
  return css(mix(softened, CREAM, lift));
}

function shade(value, factor) {
  const c = parseColor(value);
  if (!c) return value;
  return css([c[0] * factor, c[1] * factor, c[2] * factor, c[3]]);
}

function isCream(value) {
  const c = parseColor(value);
  return !!c && c[0] > 225 && c[1] > 205 && c[2] > 175;
}

// Deterministic hash so both panels make identical choices.
function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

function inPoster(ctx) {
  const t = ctx.getTransform();
  return Math.abs(t.a - t.d) < 0.01 && t.a > 0.3 && t.a < 1.05;
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  rawFill.call(ctx);
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  rawFill.call(ctx);
}

// ---------- the dawn sky ----------
function drawDawnSky(ctx, skyValue) {
  const sky = parseColor(skyValue) || [90, 90, 140, 1];
  const grad = ctx.createLinearGradient(0, 0, 0, 480);
  grad.addColorStop(0, css(mix([168, 216, 238, 1], sky, 0.16)));
  grad.addColorStop(0.42, css(mix([253, 238, 214, 1], sky, 0.10)));
  grad.addColorStop(0.72, css(mix([255, 214, 168, 1], sky, 0.12)));
  grad.addColorStop(1, css(mix([255, 196, 163, 1], sky, 0.14)));
  ctx.fillStyle = grad;
  rawFillRect.call(ctx, 0, 0, 640, 480);

  // Rising sun, low on the left, with a soft halo.
  const halo = ctx.createRadialGradient(104, 112, 8, 104, 112, 118);
  halo.addColorStop(0, 'rgba(255,236,180,0.85)');
  halo.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = halo;
  rawFillRect.call(ctx, -20, -10, 260, 250);
  ellipse(ctx, 104, 112, 36, 36, '#ffd76a');
  ctx.beginPath();
  ctx.arc(104, 112, 36, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,157,69,0.95)';
  ctx.lineWidth = 4;
  rawStroke.call(ctx);

  // Breathing clouds: few, large, quiet.
  for (const [cx, cy, s] of [[238, 66, 1], [452, 46, 0.8], [566, 158, 0.7]]) {
    ellipse(ctx, cx, cy, 46 * s, 15 * s, 'rgba(255,250,238,0.55)');
    ellipse(ctx, cx - 26 * s, cy + 5 * s, 30 * s, 11 * s, 'rgba(255,250,238,0.45)');
    ellipse(ctx, cx + 28 * s, cy + 5 * s, 32 * s, 12 * s, 'rgba(255,250,238,0.45)');
  }

  // Layered hills behind the town: distance you can feel.
  const hillFar = css(mix(sky, [150, 178, 160, 1], 0.55), 0.58);
  const hillNear = css(mix(sky, [110, 150, 128, 1], 0.5), 0.52);
  polygon(ctx, [[0, 336], [0, 292], [90, 262], [190, 288], [300, 252],
    [420, 284], [520, 258], [640, 290], [640, 336]], hillFar);
  polygon(ctx, [[0, 336], [0, 316], [120, 292], [260, 318], [400, 294],
    [540, 320], [640, 306], [640, 336]], hillNear);
}

// ---------- plaza on a plinth ----------
function drawPlaza(ctx) {
  const grad = ctx.createLinearGradient(0, 336, 0, 480);
  grad.addColorStop(0, '#f8ead0');
  grad.addColorStop(0.72, '#f0dcb2');
  grad.addColorStop(1, '#e6c795');
  ctx.fillStyle = grad;
  rawFillRect.call(ctx, 0, 336, 640, 114);

  // Paving lines converging to a vanishing point: the ground has depth.
  ctx.strokeStyle = 'rgba(168,124,82,0.28)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(320 + i * 26, 338);
    ctx.lineTo(320 + i * 96, 452);
    rawStroke.call(ctx);
  }
  for (const y of [362, 392, 426]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(320, y + 10, 640, y);
    rawStroke.call(ctx);
  }

  // The diorama plinth: a thick front face the whole town stands on.
  const face = ctx.createLinearGradient(0, 450, 0, 480);
  face.addColorStop(0, '#d98d64');
  face.addColorStop(1, '#b4653f');
  ctx.fillStyle = face;
  rawFillRect.call(ctx, 0, 450, 640, 30);
  ctx.fillStyle = 'rgba(255,226,180,0.85)';
  rawFillRect.call(ctx, 0, 450, 640, 4);
}

function drawRug(ctx, x, y, w, h) {
  ctx.fillStyle = '#e58aa0';
  rawFillRect.call(ctx, x, y, w, h);
  ctx.fillStyle = 'rgba(255,246,227,0.20)';
  for (let sx = x + 18; sx < x + w - 8; sx += 38) {
    rawFillRect.call(ctx, sx, y + 5, 9, h - 10);
  }
  ctx.strokeStyle = 'rgba(255,246,227,0.75)';
  ctx.lineWidth = 3;
  rawStrokeRect.call(ctx, x + 4, y + 4, w - 8, h - 8);
}

// ---------- volumetric buildings and stalls ----------
function drawVolume(ctx, x, y, w, h, front) {
  const dx = 16;
  const dy = -12;
  // Cast shadow on the plaza.
  ellipse(ctx, x + w / 2 + 16, Math.min(y + h + 8, 346), w * 0.78, 9,
    'rgba(96,62,72,0.20)');
  // Side wall, darker cel shade, with a few lit windows.
  polygon(ctx, [[x + w, y + 4], [x + w + dx, y + dy + 4],
    [x + w + dx, y + h + dy], [x + w, y + h]], shade(front, 0.66));
  for (let wy = y + 26; wy < y + h - 22; wy += 36) {
    if (hash2(x, wy) > 0.35) {
      ctx.fillStyle = 'rgba(255,233,168,0.9)';
      rawFillRect.call(ctx, x + w + 5, wy + dy / 2, 6, 10);
    }
  }
  // Roof slab catching the dawn.
  polygon(ctx, [[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]],
    pastel(front, 0.42));
}

function drawStallVolume(ctx, x, y, w, h, front) {
  ellipse(ctx, x + w / 2 + 10, y + h + 6, w * 0.62, 8, 'rgba(96,62,72,0.20)');
  polygon(ctx, [[x + w, y + 3], [x + w + 12, y - 8], [x + w + 12, y + h - 8],
    [x + w, y + h]], shade(front, 0.68));
  polygon(ctx, [[x, y], [x + 12, y - 8], [x + w + 12, y - 8], [x + w, y]],
    pastel(front, 0.4));
}

// ---------- tools of the trade in the corners ----------
function drawCornerProps(ctx) {
  // Left: a stack of fresh sheets with the stamp resting on top.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i === 2 ? '#fffaf0' : '#f3e6cc';
    rawFillRect.call(ctx, 14 + i * 3, 446 - i * 8, 78, 22);
    ctx.strokeStyle = 'rgba(150,116,84,0.6)';
    ctx.lineWidth = 1.5;
    rawStrokeRect.call(ctx, 14 + i * 3, 446 - i * 8, 78, 22);
  }
  ctx.fillStyle = 'rgba(90,80,120,0.55)';
  for (let i = 0; i < 3; i++) rawFillRect.call(ctx, 28, 436 + i * 5, 46 - i * 8, 2.5);
  ellipse(ctx, 112, 428, 13, 13, '#8a5a3b');
  ctx.fillStyle = '#a06a42';
  rawFillRect.call(ctx, 106, 436, 12, 14);
  ctx.fillStyle = '#d64550';
  rawFillRect.call(ctx, 94, 450, 38, 10);

  // Right: the ink pot and a rolled proof waiting for its stamp.
  ctx.fillStyle = '#fffaf0';
  rawFillRect.call(ctx, 598, 408, 32, 54);
  ellipse(ctx, 614, 408, 16, 6, '#f3e6cc');
  ctx.strokeStyle = 'rgba(150,116,84,0.6)';
  ctx.lineWidth = 1.5;
  rawStrokeRect.call(ctx, 598, 408, 32, 54);
  ctx.fillStyle = '#2e2a55';
  rawFillRect.call(ctx, 552, 438, 34, 26);
  ellipse(ctx, 569, 438, 17, 6, '#45407a');
  ellipse(ctx, 569, 438, 9, 3.5, '#17173a');
  ctx.fillStyle = '#ffc63a';
  rawFillRect.call(ctx, 552, 452, 34, 4);
}

// ---------- surround: plum dusk with a dawn glow ----------
function drawSurround(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#54405f');
  grad.addColorStop(0.55, '#7c5a6d');
  grad.addColorStop(0.82, '#a9766f');
  grad.addColorStop(1, '#6e5064');
  ctx.fillStyle = grad;
  rawFillRect.call(ctx, 0, 0, 1280, 800);
}

// ---------- the patch ----------
proto.fillRect = function (x, y, w, h) {
  const t = this.getTransform();
  const identity = Math.abs(t.a - 1) < 0.01 && Math.abs(t.e) < 0.5 && Math.abs(t.f) < 0.5;
  if (identity && x === 0 && y === 0 && w === 1280 && h === 800) {
    const keep = this.fillStyle;
    drawSurround(this);
    this.fillStyle = keep;
    return;
  }
  if (!inPoster(this)) return rawFillRect.call(this, x, y, w, h);

  const keep = this.fillStyle;

  if (x === 0 && y === 0 && w === 640 && h === 480 && !isCream(keep)) {
    drawDawnSky(this, keep);
    this.fillStyle = keep;
    return;
  }
  if (x === 0 && y === 336 && w === 640 && h === 114) {
    drawPlaza(this);
    this.fillStyle = keep;
    return;
  }
  if (w >= 560 && h >= 44 && h <= 60 && y >= 378 && y <= 392) {
    drawRug(this, x, y, w, h);
    this.fillStyle = keep;
    return;
  }
  const isBuilding = w >= 40 && w <= 82 && h >= 90 && h <= 215 && y >= 108 && y <= 268;
  const isStall = w >= 90 && w <= 122 && h >= 55 && h <= 100 && y >= 282 && y <= 316;
  if (isBuilding || isStall) {
    this.save();
    if (isBuilding) drawVolume(this, x, y, w, h, keep);
    else drawStallVolume(this, x, y, w, h, keep);
    this.restore();
    this.fillStyle = pastel(keep, 0.30);
    rawFillRect.call(this, x, y, w, h);
    this.fillStyle = keep;
    return;
  }
  return rawFillRect.call(this, x, y, w, h);
};

proto.strokeRect = function (x, y, w, h) {
  if (inPoster(this) && x === 7 && y === 7 && w === 626 && h === 466) {
    this.save();
    drawCornerProps(this);
    this.restore();
  }
  return rawStrokeRect.call(this, x, y, w, h);
};
