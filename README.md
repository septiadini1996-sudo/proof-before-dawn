# PROOF BEFORE DAWN

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/septiadini1996-sudo/proof-before-dawn/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/septiadini1996-sudo/proof-before-dawn/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**PROOF BEFORE DAWN - every fault you stamp saves the press run before the spoilage stack buries the shop: 36 posters, 432 faults, 12 fault kinds, 6 poster series, 4 modes**

You are the night proofreader in a risograph print shop. Compare
THE PROOF with THE PRESS SHEET, stamp every printing fault, and save
the run before the spoilage stack hits the red line.

## How it plays

- Two poster panels sit side by side. Twelve faults hide in the press
  sheet: missing motifs, extra stamps, ink swaps, flipped motifs,
  count changes, slipped ink layers, reversed digits, pattern breaks,
  halftone shifts, lost overprints, changed caption words and border
  notches.
- Click a fault on either panel to stamp it. The stamp prints its
  number, its kind, and a caption proving the difference was fair.
- The spoilage stack rises while the press runs. It is the timer.
  A wrong click leaves an ink blot and costs five seconds.
- The loupe holds the press: three hints, and the stack waits while
  the loupe is up.
- The PLAN strip lists the kinds still hiding, never their places.

## Catalogue

- 36 posters in 6 series, six posters in every series: Night Fair, Rooftop Observatory, Station
  Departures, Theatre Marquee, Lighthouse Regatta and Bakery Row.
- 432 faults, 12 per poster, across 12 fault kinds that unlock as
  the series get harder.
- 4 modes: Hunt (12 faults, 3:00), Rush (6 faults, 60 seconds),
  Zen (no timer, no penalty) and Daily (one seeded poster a day).
- The Plate Rack shows every series with a real poster thumbnail.
  The Shift Ledger shows all 12 fault kinds and the night's results.

## Controls

- Mouse or touch: click a fault on either panel.
- Arrow keys move the loupe cursor, Enter stamps.
- H: loupe hint. P: pause. M: sound. R: plate rack. L: ledger.

## How it is built

Every poster is a list of named objects. The proof draws the list
as-is; the press sheet draws the same list after twelve named
mutations, so the panels cannot differ anywhere else. A pixel diff
test renders both panels for all 36 posters and checks that every
diff cluster sits on a planted fault. The HUD is DOM and CSS; the
posters are canvas. No network, no external fonts, no audio files.

Run the checks:

    node tools/selftest.mjs
    python3 tools/diff-test.py
    python3 tools/take-shots.py

## License

MIT. See LICENSE.
