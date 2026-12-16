import {
  POSTER_COUNT,
  FAULT_COUNT,
  FAULT_KIND_COUNT,
  MODE_COUNT,
  SERIES_COUNT,
  POSTERS_PER_SERIES,
  FAULTS_PER_POSTER,
} from "./catalog.js";
import { allPosters } from "./fault-plan.js";

// The catalogue numbers are proved from the built posters, never typed
// into a label by hand. If the data drifts, verified turns false.
const MIN_RADIUS = 28;
const MIN_SPACING = 44;
const MIN_CAPTION_LENGTH = 12;

let cachedProof = null;

function countBySeries(posters) {
  const counts = new Map();
  for (const poster of posters) {
    const key = poster.seriesIndex;
    const seen = counts.get(key) || 0;
    counts.set(key, seen + 1);
  }
  return counts;
}

function uniformValue(values) {
  if (values.length === 0) return 0;
  const first = values[0];
  for (const value of values) {
    if (value !== first) return 0;
  }
  return first;
}

function measurePoster(poster, kinds) {
  const faults = poster.faults || [];
  let minRadius = Infinity;
  let minSpacing = Infinity;
  let captionsOk = true;

  for (const fault of faults) {
    kinds.add(fault.kind);
    if (typeof fault.radius === "number") {
      minRadius = Math.min(minRadius, fault.radius);
    } else {
      minRadius = 0;
    }
    const caption = fault.caption;
    if (typeof caption !== "string" || caption.length <= MIN_CAPTION_LENGTH) {
      captionsOk = false;
    }
  }

  for (let i = 0; i < faults.length; i++) {
    for (let j = i + 1; j < faults.length; j++) {
      const dx = faults[i].x - faults[j].x;
      const dy = faults[i].y - faults[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      minSpacing = Math.min(minSpacing, distance);
    }
  }

  return {
    faultCount: faults.length,
    minRadius,
    minSpacing,
    captionsOk,
  };
}

function buildProof() {
  const posters = allPosters();
  const kinds = new Set();
  const keys = new Set();
  const perSeries = countBySeries(posters);
  const faultsPerPosterValues = [];
  let faults = 0;
  let minRadius = Infinity;
  let minSpacing = Infinity;
  let captionsOk = true;

  for (const poster of posters) {
    keys.add(`${poster.seriesIndex}-${poster.posterIndex}`);
    const measured = measurePoster(poster, kinds);
    faults += measured.faultCount;
    faultsPerPosterValues.push(measured.faultCount);
    minRadius = Math.min(minRadius, measured.minRadius);
    minSpacing = Math.min(minSpacing, measured.minSpacing);
    if (!measured.captionsOk) captionsOk = false;
  }

  const posterTotal = posters.length;
  const seriesTotal = perSeries.size;
  const postersPerSeries = uniformValue([...perSeries.values()]);
  const faultsPerPoster = uniformValue(faultsPerPosterValues);
  const kindTotal = kinds.size;
  const modes = MODE_COUNT;

  const verified =
    posterTotal === POSTER_COUNT &&
    posterTotal === SERIES_COUNT * POSTERS_PER_SERIES &&
    faults === FAULT_COUNT &&
    faults === posterTotal * FAULTS_PER_POSTER &&
    seriesTotal === SERIES_COUNT &&
    postersPerSeries === POSTERS_PER_SERIES &&
    faultsPerPoster === FAULTS_PER_POSTER &&
    kindTotal === FAULT_KIND_COUNT &&
    keys.size === posterTotal &&
    minRadius >= MIN_RADIUS &&
    minSpacing >= MIN_SPACING &&
    captionsOk;

  const label =
    `${posterTotal} posters · ${faults} faults · ` +
    `${kindTotal} fault kinds · ${seriesTotal} poster series · ` +
    `${modes} modes`;
  const shortLabel = `${posterTotal} · ${faults}`;

  return Object.freeze({
    posters: posterTotal,
    faults,
    series: seriesTotal,
    postersPerSeries,
    faultsPerPoster,
    kinds: kindTotal,
    modes,
    verified,
    minSpacing: Number(minSpacing.toFixed(2)),
    minRadius,
    label,
    shortLabel,
  });
}

export function catalogueProof() {
  if (cachedProof === null) {
    cachedProof = buildProof();
  }
  return cachedProof;
}

export function catalogueNumbers() {
  const proof = catalogueProof();
  return [
    [String(proof.posters), "POSTERS"],
    [String(proof.faults), "FAULTS"],
    [String(proof.kinds), "FAULT KINDS"],
    [String(proof.modes), "MODES"],
  ];
}

export function catalogueSentence() {
  return catalogueProof().label;
}
