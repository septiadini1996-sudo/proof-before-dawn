// Catalogue numbers are data, printed on screen and checked by selftest.
export const POSTER_COUNT = 36;
export const FAULT_COUNT = 432;
export const FAULT_KIND_COUNT = 12;
export const MODE_COUNT = 4;
export const SERIES_COUNT = 6;
export const POSTERS_PER_SERIES = 6;
export const FAULTS_PER_POSTER = 12;
export const PAPER = "#f4ead3";
export const PRESS_ROOM = "#101736";
export const STAMP_INK = "#0c2152";
export const RED_LINE = "#d7263d";
export const HUD_CREAM = "#f8f1de";
export const HUD_PLATE = "#0a1030";

// Each series: three riso inks (dark, middle, accent), a caption sign,
// a two digit plate, and the word the press sheet may print instead.
export const SERIES = [
  {
    id: "night-fair",
    name: "Night Fair",
    dark: "#26306e",
    mid: "#f04e88",
    accent: "#ffc63a",
    sky: "#2b3478",
    caption: "OPEN LATE",
    captionFault: "OPEN GATE",
    digits: "25",
    focus: "wheel",
    prop: "balloon",
  },
  {
    id: "rooftop-observatory",
    name: "Rooftop Observatory",
    dark: "#312463",
    mid: "#4f7fe8",
    accent: "#d7e35c",
    sky: "#241b52",
    caption: "STAR NIGHT",
    captionFault: "STAR LIGHT",
    digits: "37",
    focus: "dome",
    prop: "telescope",
  },
  {
    id: "station-departures",
    name: "Station Departures",
    dark: "#173d31",
    mid: "#ef6c1c",
    accent: "#93d5e8",
    sky: "#7fb6c9",
    caption: "PLATFORM EAST",
    captionFault: "PLATFORM WEST",
    digits: "16",
    focus: "train",
    prop: "suitcase",
  },
  {
    id: "theatre-marquee",
    name: "Theatre Marquee",
    dark: "#42102d",
    mid: "#b53d90",
    accent: "#f6ba31",
    sky: "#57163d",
    caption: "ONE NIGHT ONLY",
    captionFault: "ONE NIGHT OPEN",
    digits: "29",
    focus: "marquee",
    prop: "ticket",
  },
  {
    id: "lighthouse-regatta",
    name: "Lighthouse Regatta",
    dark: "#122a4a",
    mid: "#e6452f",
    accent: "#82d8cb",
    sky: "#f2a65a",
    caption: "RACE START",
    captionFault: "RACE STOP",
    digits: "73",
    focus: "lighthouse",
    prop: "flag",
  },
  {
    id: "bakery-row",
    name: "Bakery Row",
    dark: "#21417e",
    mid: "#e9a51a",
    accent: "#f492a8",
    sky: "#a8c8e8",
    caption: "OVEN OPEN",
    captionFault: "OVEN OVER",
    digits: "18",
    focus: "oven",
    prop: "loaf",
  },
];

export const MODES = [
  { id: "hunt", name: "Hunt", seconds: 180, faults: 12, penalty: true },
  { id: "rush", name: "Rush", seconds: 60, faults: 6, penalty: true },
  { id: "zen", name: "Zen", seconds: 0, faults: 12, penalty: false },
  { id: "daily", name: "Daily", seconds: 180, faults: 12, penalty: true },
];

export function posterTitle(seriesIndex, posterIndex) {
  const series = SERIES[seriesIndex];
  return series.name + " No. " + (posterIndex + 1);
}

export function dawnTone(fraction) {
  const stops = [
    [0.0, [16, 23, 54]],
    [0.4, [52, 48, 110]],
    [0.7, [165, 72, 106]],
    [1.0, [255, 138, 61]],
  ];
  const t = Math.max(0, Math.min(1, fraction));
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const a = stops[i - 1];
      const b = stops[i];
      const k = (t - a[0]) / (b[0] - a[0]);
      const rgb = a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k));
      return "rgb(" + rgb.join(",") + ")";
    }
  }
  return "rgb(255,138,61)";
}
