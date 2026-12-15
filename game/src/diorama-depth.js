// Diorama depth pass: dawn pastel ink, volumetric building sides and
// roofs, a thick poster base, and larger figure heads. Both panels pass
// through the identical transform, so planted faults stay the only
// differences between THE PROOF and THE PRESS SHEET.
const proto = CanvasRenderingContext2D.prototype;
const fillDesc = Object.getOwnPropertyDescriptor(proto, 'fillStyle');
const strokeDesc = Object.getOwnPropertyDescriptor(proto, 'strokeStyle');
const origFillRect = proto.fillRect;
const origArc = proto.arc;
const origFill = proto.fill;

function parseColor(value) {
  if (typeof value !== 'string') return null;
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const parts = rgb[1].split(',').map((p) => parseFloat(p));
    if (parts.length >= 3) return [...parts.slice(0, 3), parts.length > 3 ? parts[3] : 1];
  }
  return null;
}

function mix(rgb, target, amount) {
  const out = [0, 1, 2].map((i) => Math.round(rgb[i] + (target[i] - rgb[i]) * amount));
  const alpha = rgb.length > 3 ? rgb[3] : 1;
  return alpha < 1
    ? `rgba(${out[0]},${out[1]},${out[2]},${alpha})`
    : `rgb(${out[0]},${out[1]},${out[2]})`;
}

const CREAM = [255, 243, 214];
const DAWN = [255, 205, 150];

function pastel(value, amount) {
  const rgb = parseColor(value);
  if (!rgb) return value;
  const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  if (lum > 0.55) return value;
  const lift = lum < 0.22 ? amount + 0.16 : amount * 0.72;
  return mix(rgb, lum < 0.3 ? DAWN : CREAM, Math.min(lift, 0.52));
}

function shade(value, amount) {
  const rgb = parseColor(value);
  if (!rgb) return 'rgba(60,32,48,0.35)';
  return mix(rgb, [52, 30, 58], amount);
}

Object.defineProperty(proto, 'fillStyle', {
  configurable: true,
  enumerable: true,
  get() { return fillDesc.get.call(this); },
  set(value) { fillDesc.set.call(this, pastel(value, 0.30)); },
});

Object.defineProperty(proto, 'strokeStyle', {
  configurable: true,
  enumerable: true,
  get() { return strokeDesc.get.call(this); },
  set(value) { strokeDesc.set.call(this, pastel(value, 0.10)); },
});

function rawFill(ctx, value) {
  fillDesc.set.call(ctx, value);
}

// Buildings gain a right side face and a roof plane, so the flat poster
// reads as a small volumetric diorama instead of stacked rectangles.
proto.fillRect = function fillRectDepth(x, y, w, h) {
  // Thin the smallest window/confetti rectangles so figures and stalls
  // own the middle band instead of competing with speckle.
  if (w <= 11 && h <= 15 && ((Math.round(x) * 7 + Math.round(y) * 13) % 10) < 3) return;
  const isBuilding = w >= 26 && w <= 118 && h >= 72 && h <= 340;
  const isGround = w >= 220 && h >= 18 && h <= 110;
  if (isBuilding) {
    const depth = Math.min(13, Math.max(7, w * 0.16));
    const base = fillDesc.get.call(this);
    this.save();
    rawFill(this, shade(base, 0.38));
    this.beginPath();
    this.moveTo(x + w, y);
    this.lineTo(x + w + depth, y - depth * 0.62);
    this.lineTo(x + w + depth, y + h - depth * 0.62);
    this.lineTo(x + w, y + h);
    this.closePath();
    origFill.call(this);
    rawFill(this, shade(base, 0.12));
    this.beginPath();
    this.moveTo(x, y);
    this.lineTo(x + depth, y - depth * 0.62);
    this.lineTo(x + w + depth, y - depth * 0.62);
    this.lineTo(x + w, y);
    this.closePath();
    origFill.call(this);
    rawFill(this, base);
    this.restore();
  }
  origFillRect.call(this, x, y, w, h);
  if (isGround) {
    this.save();
    rawFill(this, 'rgba(146,84,58,0.55)');
    origFillRect.call(this, x, y + h, w, 7);
    rawFill(this, 'rgba(255,214,150,0.35)');
    origFillRect.call(this, x, y, w, 3);
    this.restore();
  }
};

// Figure heads (small filled circles) grow so characters read at
// thumbnail size; moons, balloons and stamp rings keep their size.
proto.arc = function arcDepth(x, y, radius, start, end, ccw) {
  const grown = radius >= 6.5 && radius <= 15 ? radius * 1.28 : radius;
  return origArc.call(this, x, y, grown, start, end, ccw);
};

// Sky and ground gradients take the same dawn pastel lift.
const origGradient = proto.createLinearGradient;
proto.createLinearGradient = function gradientDepth(...args) {
  const gradient = origGradient.apply(this, args);
  const origStop = gradient.addColorStop.bind(gradient);
  gradient.addColorStop = (offset, color) => origStop(offset, pastel(color, 0.42));
  return gradient;
};

export const DIORAMA_DEPTH = 'dawn pastel volumetric poster depth';
