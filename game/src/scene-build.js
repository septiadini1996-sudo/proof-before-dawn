// Builds one poster as a list of named objects in logical 640x480 space.
// The proof draws this list as-is; the press sheet draws the same list
// after twelve named mutations. Nothing else may differ.
import { SERIES } from "./catalog.js";
import { makeRng } from "./rng.js";

let nextId = 1;
function obj(type, x, y, w, h, label, extra) {
  return Object.assign(
    { id: nextId++, type, x, y, w, h, label, ink: "mid", seed: nextId * 7919 },
    extra || {}
  );
}

function skyline(rng, series) {
  const out = [];
  let x = 18;
  let lastH = 0;
  while (x < 600) {
    const w = rng.int(52, 86);
    let h = rng.int(96, 196);
    if (Math.abs(h - lastH) < 24) h += 34;
    lastH = h;
    out.push(
      obj("building", x, 336 - h, w, h, "rooftop block", {
        ink: rng.chance(0.5) ? "mid" : "accent",
        cols: Math.max(2, Math.floor(w / 18)),
        rows: Math.max(2, Math.floor(h / 34)),
        roof: rng.pick(["flat", "gable", "dome"]),
      })
    );
    x += w + rng.int(4, 14);
  }
  return out;
}

function stalls(rng) {
  const out = [];
  const spots = [36, 196, 356, 486];
  spots.forEach((x, i) => {
    out.push(
      obj("stall", x + rng.int(-6, 6), 286, 118, 86, "market stall", {
        ink: i % 2 ? "accent" : "mid",
        stripes: 7,
      })
    );
  });
  return out;
}

function figures(rng, series) {
  const out = [];
  const rows = [
    { y: 372, h: 40, n: 4 },
    { y: 404, h: 46, n: 4 },
    { y: 436, h: 52, n: 4 },
  ];
  rows.forEach((row, r) => {
    for (let i = 0; i < row.n; i++) {
      const x = 44 + i * 148 + rng.int(-18, 18) + r * 26;
      out.push(
        obj("figure", x, row.y - row.h, 30, row.h, "night worker", {
          ink: rng.pick(["mid", "accent", "dark"]),
          pose: rng.pick(["stand", "walk", "carry", "wave"]),
          hat: rng.pick(["cap", "brim", "scarf", "none"]),
          prop: series.prop,
          dir: rng.chance(0.5) ? 1 : -1,
        })
      );
    }
  });
  return out;
}

function groups(rng) {
  const out = [];
  out.push(obj("group", 60, 92, 520, 34, "string of lamps", { n: 9, shape: "bulb" }));
  out.push(obj("group", 84, 150, 470, 30, "bunting flags", { n: 8, shape: "flag" }));
  out.push(obj("group", 120, 238, 400, 26, "row of crates", { n: 6, shape: "crate" }));
  out.push(obj("group", 70, 352, 500, 22, "paving stones", { n: 10, shape: "stone" }));
  return out;
}

function props(rng, series) {
  const out = [];
  const kinds = ["lamp", "crate", "prop", "prop", "lamp", "crate"];
  kinds.forEach((type, i) => {
    const x = 40 + i * 96 + rng.int(-10, 10);
    out.push(
      obj(type, x, 318 + rng.int(-8, 14), 34, 48, type === "prop" ? series.prop : type, {
        ink: i % 2 ? "accent" : "mid",
        dir: i % 2 ? -1 : 1,
        prop: series.prop,
      })
    );
  });
  return out;
}

function patches(rng) {
  const out = [];
  out.push(obj("shadow", 96, 366, 120, 44, "stall shadow", { pitch: 7 }));
  out.push(obj("shadow", 330, 392, 130, 42, "awning shadow", { pitch: 7 }));
  out.push(obj("shadow", 470, 350, 104, 40, "roof shadow", { pitch: 7 }));
  out.push(obj("overlap", 150, 300, 92, 54, "lit overlap", {}));
  out.push(obj("overlap", 398, 306, 92, 54, "sign glow overlap", {}));
  out.push(obj("overlap", 262, 344, 84, 48, "lamp overlap", {}));
  return out;
}

function signs(series, posterIndex) {
  const out = [];
  out.push(
    obj("caption-sign", 170, 438, 300, 28, "caption sign", {
      text: series.caption,
      faultText: series.captionFault,
    })
  );
  out.push(
    obj("word-sign", 470, 152, 118, 30, "hanging sign", {
      text: series.caption.split(" ")[0],
      faultText: series.captionFault.split(" ")[0],
    })
  );
  const plates = [series.digits, String(12 + posterIndex * 7), String(64 - posterIndex * 9)];
  plates.forEach((text, i) => {
    out.push(
      obj("digit-plate", 52 + i * 238, 206 + (i % 2) * 44, 56, 36, "number plate", {
        text,
        faultText: text.split("").reverse().join(""),
      })
    );
  });
  return out;
}

function focusObject(series) {
  return obj("focus", 238, 96, 164, 210, series.focus, {
    ink: "mid",
    focus: series.focus,
  });
}

export function buildPoster(seriesIndex, posterIndex) {
  nextId = 1;
  const series = SERIES[seriesIndex];
  const rng = makeRng("poster-" + series.id + "-" + posterIndex);
  const objects = [];
  objects.push(obj("moon", 528, 34, 54, 54, "crescent moon", { ink: "accent" }));
  objects.push(obj("stars", 40, 26, 420, 70, "field of stars", { n: 11 }));
  skyline(rng, series).forEach((o) => objects.push(o));
  objects.push(focusObject(series));
  stalls(rng).forEach((o) => objects.push(o));
  patches(rng).forEach((o) => objects.push(o));
  groups(rng).forEach((o) => objects.push(o));
  props(rng, series).forEach((o) => objects.push(o));
  figures(rng, series).forEach((o) => objects.push(o));
  signs(series, posterIndex).forEach((o) => objects.push(o));
  objects.push(obj("border", 0, 0, 640, 480, "poster border", {}));
  return { series, seriesIndex, posterIndex, objects };
}

export function objectCenter(o) {
  return { x: o.x + o.w / 2, y: o.y + o.h / 2 };
}
