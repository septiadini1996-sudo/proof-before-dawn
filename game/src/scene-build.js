// Poster scene layout, written from the work card specification.
// One logical poster is 640 by 480. Every object is plain data;
// the fault plan mutates named objects and both panels render the
// same list, so the panels can only differ at planted faults.
//
// Clarity pass: twelve figures in three vertically spaced rows
// with graded sizes instead of three overlapping rows. The
// ground band stays readable at contact-sheet thumbnail size.
import { SERIES } from './catalog.js';

const POSES = ['wave', 'carry', 'walk', 'stand'];
const HATS = ['cap', 'scarf', 'brim', 'none'];
const ROOFS = ['dome', 'gable', 'flat'];
const FIGURE_INKS = ['dark', 'accent', 'mid', 'dark'];

function seedFor(seriesIndex, posterIndex, slot) {
  return 7919 * (slot + 1);
}

function makeObject(slot, type, x, y, w, h, label, ink, extra) {
  const base = { id: slot, type, x, y, w, h, label, ink };
  return Object.assign(base, extra || {});
}

function skyObjects(push) {
  push('moon', 528, 34, 54, 54, 'crescent moon', 'accent');
  push('stars', 40, 26, 420, 70, 'field of stars', 'mid', { n: 11 });
}

function buildingRow(seriesIndex, posterIndex, push) {
  const widths = [85, 58, 86, 66, 64, 57, 54, 71];
  const heights = [121, 172, 214, 161, 126, 172, 108, 155];
  let x = 18;
  for (let i = 0; i < widths.length; i += 1) {
    const lift = ((posterIndex + i) % 3) * 9;
    const h = heights[i] + lift;
    push('building', x, 336 - h, widths[i], h, 'rooftop block',
      i % 2 === 0 ? 'mid' : 'accent', {
        cols: 3 + (i % 3),
        rows: 3 + ((i + posterIndex) % 4),
        roof: ROOFS[(i + seriesIndex) % ROOFS.length],
      });
    x += widths[i] + 11;
  }
}

function focusObject(series, push) {
  push('focus', 238, 96, 164, 210, series.focus, 'mid', { focus: series.focus });
}

function stallRow(push) {
  const xs = [42, 200, 360, 490];
  for (let i = 0; i < xs.length; i += 1) {
    push('stall', xs[i], 286, 118, 86, 'market stall',
      i % 2 === 0 ? 'mid' : 'accent', { stripes: 7 });
  }
}

function groundBands(push) {
  push('shadow', 96, 366, 120, 44, 'stall shadow', 'mid', { pitch: 7 });
  push('shadow', 330, 392, 130, 42, 'awning shadow', 'mid', { pitch: 7 });
  push('shadow', 470, 350, 104, 40, 'roof shadow', 'mid', { pitch: 7 });
  push('overlap', 150, 300, 92, 54, 'lit overlap', 'mid');
  push('overlap', 398, 306, 92, 54, 'sign glow overlap', 'mid');
  push('overlap', 262, 344, 84, 48, 'lamp overlap', 'mid');
}

function groupRows(push) {
  push('group', 60, 92, 520, 34, 'string of lamps', 'mid', { n: 10, shape: 'bulb' });
  push('group', 84, 150, 470, 30, 'bunting flags', 'mid', { n: 9, shape: 'flag' });
  push('group', 120, 238, 400, 26, 'row of crates', 'mid', { n: 8, shape: 'crate' });
  push('group', 70, 352, 500, 22, 'paving stones', 'mid', { n: 10, shape: 'stone' });
}

function propRow(series, push) {
  const spots = [
    ['lamp', 41, 330, 'mid'],
    ['crate', 130, 315, 'accent'],
    ['prop', 240, 317, 'mid'],
    ['prop', 331, 317, 'accent'],
    ['lamp', 415, 327, 'mid'],
    ['crate', 523, 324, 'accent'],
  ];
  for (const [type, x, y, ink] of spots) {
    const label = type === 'prop' ? series.prop : type;
    push(type, x, y, 34, 48, label, ink, { dir: x < 320 ? 1 : -1, prop: series.prop });
  }
}

function figureRows(series, seriesIndex, posterIndex, push) {
  // Three rows of four. Back row smaller and higher, front larger;
  // horizontal gaps stay wider than one figure so silhouettes never
  // merge into a crowd at thumbnail size.
  const rows = [
    { y: 310, w: 26, h: 34, xs: [38, 180, 323, 506] },
    { y: 352, w: 30, h: 42, xs: [66, 211, 372, 501] },
    { y: 392, w: 34, h: 46, xs: [108, 239, 402, 539] },
  ];
  let n = 0;
  for (const row of rows) {
    for (const x of row.xs) {
      push('figure', x, row.y, row.w, row.h, 'night worker',
        FIGURE_INKS[(n + posterIndex) % FIGURE_INKS.length], {
          pose: POSES[(n + seriesIndex) % POSES.length],
          hat: HATS[(n + posterIndex) % HATS.length],
          prop: series.prop,
          dir: x < 320 ? 1 : -1,
        });
      n += 1;
    }
  }
}

function signObjects(series, push) {
  push('caption-sign', 170, 438, 300, 28, 'caption sign', 'mid', {
    text: series.caption,
    faultText: series.captionFault,
  });
  const firstWord = series.caption.split(' ')[0];
  push('word-sign', 470, 152, 118, 30, 'hanging sign', 'mid', {
    text: firstWord,
    faultText: firstWord,
  });
  const plates = [
    [52, 206, series.digits],
    [290, 250, '12'],
    [528, 206, '64'],
  ];
  for (const [x, y, text] of plates) {
    push('digit-plate', x, y, 56, 36, 'number plate', 'mid', {
      text,
      faultText: text.split('').reverse().join(''),
    });
  }
}

export function buildPoster(seriesIndex, posterIndex) {
  const series = SERIES[seriesIndex];
  const objects = [];
  let slot = 0;
  const push = (type, x, y, w, h, label, ink, extra) => {
    slot += 1;
    const obj = makeObject(slot, type, x, y, w, h, label, ink, extra);
    obj.seed = seedFor(seriesIndex, posterIndex, slot);
    objects.push(obj);
    return obj;
  };
  skyObjects(push);
  buildingRow(seriesIndex, posterIndex, push);
  focusObject(series, push);
  stallRow(push);
  groundBands(push);
  groupRows(push);
  propRow(series, push);
  figureRows(series, seriesIndex, posterIndex, push);
  signObjects(series, push);
  push('border', 0, 0, 640, 480, 'poster border', 'mid');
  return { series, seriesIndex, posterIndex, objects };
}

export function objectCenter(obj) {
  return { x: obj.x + obj.w / 2, y: obj.y + obj.h / 2 };
}
