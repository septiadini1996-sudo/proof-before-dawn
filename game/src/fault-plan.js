// Chooses twelve faults for a poster: one mutation per object,
// spaced apart, each with a hit region and a fairness caption.
import { kindSlots, faultCaption, kindById } from "./fault-kinds.js";
import { buildPoster, objectCenter } from "./scene-build.js";
import { makeRng } from "./rng.js";
import { POSTERS_PER_SERIES, SERIES_COUNT } from "./catalog.js";

const TARGETS = {
  missing: ["prop", "lamp", "crate", "figure", "moon"],
  extra: ["stall", "building", "figure", "focus"],
  "ink-swap": ["building", "stall", "prop", "figure", "focus", "lamp"],
  flipped: ["prop", "figure", "lamp"],
  count: ["group", "stars"],
  misregistration: ["building", "stall", "focus"],
  digit: ["digit-plate"],
  pattern: ["stall", "building", "group"],
  halftone: ["shadow"],
  overprint: ["overlap"],
  caption: ["caption-sign", "word-sign"],
  notch: ["border"],
};

function captionFor(kindId, object, series) {
  if (kindId === "digit") {
    return "The plate printed " + object.faultText + ", not " + object.text + ". +100";
  }
  if (kindId === "caption") {
    return "The sign reads " + object.faultText + ", not " + object.text + ". +100";
  }
  return faultCaption(kindId, object, series);
}

function faultCenter(kindId, object, rng) {
  const c = objectCenter(object);
  if (kindId === "extra") return { x: c.x + 52, y: c.y - 34 };
  if (kindId === "notch") {
    const edge = rng.int(0, 3);
    if (edge === 0) return { x: rng.range(90, 550), y: 8 };
    if (edge === 1) return { x: rng.range(90, 550), y: 472 };
    if (edge === 2) return { x: 8, y: rng.range(90, 390) };
    return { x: 632, y: rng.range(90, 390) };
  }
  return c;
}

export function planFaults(poster) {
  const rng = makeRng(
    "faults-" + poster.series.id + "-" + poster.posterIndex
  );
  const slots = kindSlots(poster.seriesIndex, poster.posterIndex, rng);
  const used = new Set();
  const faults = [];
  slots.forEach((kindId, slotIndex) => {
    const types = TARGETS[kindId] || [];
    let candidates = poster.objects.filter(
      (o) => types.includes(o.type) && !used.has(o.id)
    );
    candidates = rng.shuffle(candidates);
    let best = null;
    let bestScore = -Infinity;
    candidates.forEach((object) => {
      let c = faultCenter(kindId, object, rng);
      if (kindId === "notch") {
        let farthest = -1;
        for (let trial = 0; trial < 28; trial++) {
          const sample = faultCenter(kindId, object, rng);
          let nearestSample = 999;
          faults.forEach((f) => {
            nearestSample = Math.min(
              nearestSample,
              Math.hypot(f.x - sample.x, f.y - sample.y)
            );
          });
          if (nearestSample > farthest) {
            farthest = nearestSample;
            c = sample;
          }
        }
      }
      let nearest = 999;
      faults.forEach((f) => {
        const d = Math.hypot(f.x - c.x, f.y - c.y);
        if (d < nearest) nearest = d;
      });
      const edgePenalty =
        kindId === "notch"
          ? 0
          : Math.min(c.x, 640 - c.x, c.y, 480 - c.y) < 36
            ? 60
            : 0;
      const crowdPenalty = nearest < 72 ? (72 - nearest) * 3 : 0;
      const score = nearest - edgePenalty - crowdPenalty + rng.range(0, 18);
      if (score > bestScore) {
        bestScore = score;
        best = { object, center: c };
      }
    });
    if (!best) return;
    used.add(best.object.id);
    faults.push({
      index: slotIndex,
      kind: kindId,
      kindName: kindById(kindId).name,
      objectId: best.object.id,
      x: Math.round(Math.max(20, Math.min(620, best.center.x))),
      y: Math.round(Math.max(16, Math.min(464, best.center.y))),
      radius: 34,
      caption: captionFor(kindId, best.object, poster.series),
    });
  });
  return faults;
}

export function posterWithFaults(seriesIndex, posterIndex) {
  const poster = buildPoster(seriesIndex, posterIndex);
  poster.faults = planFaults(poster);
  return poster;
}

export function allPosters() {
  const out = [];
  for (let s = 0; s < SERIES_COUNT; s++) {
    for (let p = 0; p < POSTERS_PER_SERIES; p++) out.push(posterWithFaults(s, p));
  }
  return out;
}
