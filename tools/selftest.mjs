// Catalogue selftest: numbers on screen must be numbers in data.
import { POSTER_COUNT, FAULT_COUNT, FAULT_KIND_COUNT, MODE_COUNT, MODES } from "../game/src/catalog.js";
import { FAULT_KINDS } from "../game/src/fault-kinds.js";
import { allPosters } from "../game/src/fault-plan.js";
import { catalogueProof } from "../game/src/catalogue-proof.js";

const posters = allPosters();
let faults = 0;
const kindsSeen = new Set();
let failures = 0;
function check(condition, message) {
  if (!condition) {
    failures += 1;
    console.error("FAIL " + message);
  }
}
check(posters.length === POSTER_COUNT, "poster count " + posters.length);
check(FAULT_KINDS.length === FAULT_KIND_COUNT, "kind count");
check(MODES.length === MODE_COUNT, "mode count");
posters.forEach((poster) => {
  check(poster.faults.length === 12, poster.series.id + " faults " + poster.faults.length);
  check(poster.objects.length >= 36, poster.series.id + " objects " + poster.objects.length);
  const objectIds = new Set();
  poster.faults.forEach((fault) => {
    faults += 1;
    kindsSeen.add(fault.kind);
    check(!objectIds.has(fault.objectId), "duplicate fault object");
    objectIds.add(fault.objectId);
    check(fault.caption.length > 12, "caption present");
    check(fault.x >= 0 && fault.x <= 640, "fault x in poster");
    check(fault.y >= 0 && fault.y <= 480, "fault y in poster");
    check(fault.radius >= 28, "hit radius at least 28");
  });
  for (let i = 0; i < poster.faults.length; i++) {
    for (let j = i + 1; j < poster.faults.length; j++) {
      const a = poster.faults[i];
      const b = poster.faults[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      check(d >= 44, "fault spacing " + Math.round(d));
    }
  }
});
check(faults === FAULT_COUNT, "fault total " + faults);
check(kindsSeen.size === FAULT_KIND_COUNT, "all kinds used " + kindsSeen.size);
console.log(
  POSTER_COUNT + " posters · " + FAULT_COUNT + " faults · " +
  FAULT_KIND_COUNT + " fault kinds · " + MODE_COUNT + " modes"
);
if (failures) {
  console.error("SELFTEST FAIL " + failures);
  process.exit(1);
}
const proof = catalogueProof();
if (!proof.verified || proof.posters !== POSTER_COUNT || proof.faults !== FAULT_COUNT) {
  throw new Error("catalogue proof failed: " + proof.label);
}
console.log(proof.label + " · verified " + proof.verified);
console.log("SELFTEST PASS");
