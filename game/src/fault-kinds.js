// The twelve ways a press sheet can betray the proof.
// Order matters: series unlock kinds in this order.
export const FAULT_KINDS = [
  { id: "missing", name: "Missing Motif", short: "missing motifs" },
  { id: "extra", name: "Extra Stamp", short: "extra stamps" },
  { id: "ink-swap", name: "Ink Swap", short: "ink swaps" },
  { id: "flipped", name: "Flipped Motif", short: "flipped motifs" },
  { id: "count", name: "Count Change", short: "count changes" },
  { id: "misregistration", name: "Misregistration", short: "slipped layers" },
  { id: "digit", name: "Reversed Digit", short: "reversed digits" },
  { id: "pattern", name: "Pattern Break", short: "pattern breaks" },
  { id: "halftone", name: "Halftone Shift", short: "halftone shifts" },
  { id: "overprint", name: "Missing Overprint", short: "lost overprints" },
  { id: "caption", name: "Caption Word", short: "caption words" },
  { id: "notch", name: "Border Notch", short: "border notches" },
];

export function kindById(id) {
  return FAULT_KINDS.find((kind) => kind.id === id) || FAULT_KINDS[0];
}

// Which kinds a series may use. Early series stay gentle,
// late series open the whole drawer.
export function kindsForSeries(seriesIndex) {
  if (seriesIndex === 0) return FAULT_KINDS.slice(0, 5);
  if (seriesIndex <= 2) {
    const ids = ["missing", "extra", "ink-swap", "flipped", "count", "digit", "pattern", "caption"];
    return FAULT_KINDS.filter((kind) => ids.includes(kind.id));
  }
  return FAULT_KINDS.slice();
}

// Twelve kind slots for one poster, following the art bible spread.
export function kindSlots(seriesIndex, posterIndex, rng) {
  const slots = [];
  if (seriesIndex === 0) {
    const base = ["missing", "extra", "ink-swap", "flipped", "count"];
    const counts = [3, 3, 2, 2, 2];
    const rotated = base.map((_, i) => base[(i + posterIndex) % base.length]);
    rotated.forEach((id, i) => {
      for (let n = 0; n < counts[i]; n++) slots.push(id);
    });
  } else if (seriesIndex <= 2) {
    const ids = kindsForSeries(seriesIndex).map((kind) => kind.id);
    const doubled = rng.shuffle(ids).slice(0, 4);
    ids.forEach((id) => {
      slots.push(id);
      if (doubled.includes(id)) slots.push(id);
    });
  } else {
    const ids = FAULT_KINDS.map((kind) => kind.id);
    ids.forEach((id) => slots.push(id));
  }
  return rng.shuffle(slots).slice(0, 12);
}

export function faultCaption(kindId, object, series) {
  const label = object.label || "motif";
  switch (kindId) {
    case "missing":
      return "The " + label + " is missing from the press sheet. +100";
    case "extra":
      return "An extra " + label + " was stamped on the press sheet. +100";
    case "ink-swap":
      return "The " + label + " printed in the wrong ink. +100";
    case "flipped":
      return "The " + label + " faces the other way on the press sheet. +100";
    case "count":
      return "The " + label + " count changed on the press sheet. +100";
    case "misregistration":
      return "One ink layer slipped off the " + label + ". +100";
    case "digit": {
      const flipped = series.digits.split("").reverse().join("");
      return "The plate printed " + flipped + ", not " + series.digits + ". +100";
    }
    case "pattern":
      return "One unit on the " + label + " is out of sequence. +100";
    case "halftone":
      return "The shadow on the " + label + " printed coarser. +100";
    case "overprint":
      return "The overlap on the " + label + " lost its second ink. +100";
    case "caption":
      return "The sign reads " + series.captionFault + ", not " + series.caption + ". +100";
    case "notch":
      return "The border has a notch cut out of it. +100";
    default:
      return "A fault was stamped. +100";
  }
}
