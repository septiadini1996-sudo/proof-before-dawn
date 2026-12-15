// Figure contrast: people wear jewel inks, buildings keep dawn pastel.
//
// The poster palette is shared by architecture and people, so a worker in
// the series ink melts into the block behind them. This wrapper re-inks
// only the figure pass: coats become saturated indigo, crimson, or teal
// by ink role, heads are lifted to bright warm skin, hair goes rich
// brown, and every thin outline stroke is redrawn in deep violet at a
// heavier weight. Buildings, stalls, and props never pass through here,
// so the pastel town stays exactly as it was and the people pop off it.
//
// Ink-swap faults still read: a swapped coat takes the other role's
// jewel colour, so the press sheet figure visibly changes uniform.
import {
  drawFigure as drawDioramaFigure,
  inkColor,
  swappedInk,
} from "./diorama-figures.js";

export { inkColor, swappedInk };
export const FIGURE_CONTRAST = "jewel coats, bright heads, violet outlines";

// Series palette inks grouped by role. Every series names a dark, a mid,
// and an accent ink; figures borrow those roles, so the map is by role.
const DARK_ROLE_INKS = [
  "#26306e", // Night Fair dark
  "#312463", // Rooftop Observatory dark
  "#173d31", // Station Departures dark
  "#42102d", // Theatre Marquee dark
  "#122a4a", // Lighthouse Regatta dark
  "#21417e", // Bakery Row dark
];
const MID_ROLE_INKS = [
  "#f04e88", // Night Fair mid
  "#4f7fe8", // Rooftop Observatory mid
  "#ef6c1c", // Station Departures mid
  "#b53d90", // Theatre Marquee mid
  "#e6452f", // Lighthouse Regatta mid
  "#e9a51a", // Bakery Row mid
];
const ACCENT_ROLE_INKS = [
  "#ffc63a", // Night Fair accent
  "#d7e35c", // Rooftop Observatory accent
  "#93d5e8", // Station Departures accent
  "#f6ba31", // Theatre Marquee accent
  "#82d8cb", // Lighthouse Regatta accent
  "#f492a8", // Bakery Row accent
];

// Jewel coat colours, one per ink role, chosen saturated enough to stay
// vivid after the dawn-pastel lift the rest of the poster goes through.
const COAT_BY_ROLE = {
  dark: "#304ffe", // vivid indigo uniform
  mid: "#f50057", // vivid crimson uniform
  accent: "#00bfa5", // vivid teal uniform
};

// Deep violet for outlines: firm against pastel walls and bright skin.
const OUTLINE_INK = "#4d00cc";
const OUTLINE_WEIGHT = 1.7;
const OUTLINE_MAX_WIDTH = 2.6;

// Bright warm skin: every tone lifted toward cream, diversity kept.
const SKIN_LIFT = {
  "#c98a5e": "#f0b183",
  "#f2b98a": "#ffd0a3",
  "#ffd9b3": "#ffe7c4",
  "#ffe3c2": "#fff0d6",
};

// Rich brown hair instead of washed-out near-black.
const HAIR_RICH = {
  "#2b2135": "#5d2f0e",
  "#20242e": "#512e0b",
  "#5a3a22": "#7a3b06",
  "#8a5a2b": "#a85b14",
};

// Small figure details that need more presence at thumbnail size.
const DETAIL_INKS = {
  "#e8b34b": "#ff9100", // carried parcel, vivid orange
  "rgba(24,18,48,0.30)": "rgba(16,8,64,0.45)", // firmer ground shadow
  "rgba(232,110,90,0.55)": "rgba(255,64,96,0.70)", // stronger cheek blush
};

function buildInkMap() {
  const map = new Map();
  for (const ink of DARK_ROLE_INKS) map.set(ink, COAT_BY_ROLE.dark);
  for (const ink of MID_ROLE_INKS) map.set(ink, COAT_BY_ROLE.mid);
  for (const ink of ACCENT_ROLE_INKS) map.set(ink, COAT_BY_ROLE.accent);
  for (const [from, to] of Object.entries(SKIN_LIFT)) map.set(from, to);
  for (const [from, to] of Object.entries(HAIR_RICH)) map.set(from, to);
  for (const [from, to] of Object.entries(DETAIL_INKS)) map.set(from, to);
  return map;
}

const FIGURE_INKS = buildInkMap();

function figureInk(value) {
  if (typeof value !== "string") return value;
  return FIGURE_INKS.get(value.toLowerCase()) || value;
}

// Thin strokes inside a figure are outlines: coat edge, head ring, hat
// brim, smile. Redraw them in deep violet, heavier, then restore the
// caller's style so the next shape starts clean.
function firmOutlineStroke(ctx) {
  const width = ctx.lineWidth;
  if (!(width > 0) || width > OUTLINE_MAX_WIDTH) {
    ctx.stroke();
    return;
  }
  const savedStyle = ctx.strokeStyle;
  ctx.strokeStyle = OUTLINE_INK;
  ctx.lineWidth = width * OUTLINE_WEIGHT;
  ctx.stroke();
  ctx.strokeStyle = savedStyle;
  ctx.lineWidth = width;
}

// A context that re-inks figure colours on the way in and firms up
// outline strokes, while every other canvas call passes through bound
// to the real context so transforms, clips, and saves behave normally.
function contrastContext(ctx) {
  return new Proxy(ctx, {
    get(target, prop) {
      if (prop === "stroke") return () => firmOutlineStroke(target);
      const value = target[prop];
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, prop, value) {
      if (prop === "fillStyle" || prop === "strokeStyle") {
        target[prop] = figureInk(value);
      } else {
        target[prop] = value;
      }
      return true;
    },
  });
}

// Draw one person in jewel inks against the pastel town. The diorama
// renderer does all geometry; this layer only separates figure colour
// from building colour and gives heads and outlines their presence.
export function drawFigure(ctx, object, series, fault) {
  drawDioramaFigure(contrastContext(ctx), object, series, fault);
}
