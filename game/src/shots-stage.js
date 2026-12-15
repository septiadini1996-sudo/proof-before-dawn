// Staged scenes for the four jury screenshots, picked by query.
// Each stage is a real game state, rendered by the same code.
export function shotFromQuery(search) {
  const params = new URLSearchParams(search || "");
  const shot = params.get("shot");
  if (!shot) return null;
  if (shot === "cover") {
    return {
      screen: "hunt",
      seriesIndex: 0,
      posterIndex: 0,
      mode: "hunt",
      foundCount: 7,
      stackFraction: 0.55,
      saved: 700,
      caption: "The stall awning printed in the wrong ink. +100",
      blots: [{ x: 104, y: 126, seed: 7 }],
      loupe: null,
    };
  }
  if (shot === "hard") {
    return {
      screen: "hunt",
      seriesIndex: 1,
      posterIndex: 2,
      mode: "hunt",
      foundCount: 4,
      stackFraction: 0.38,
      saved: 400,
      caption: "The loupe holds the press. The stack waits.",
      blots: [],
      loupe: "misregistration",
    };
  }
  if (shot === "rack") {
    return { screen: "rack" };
  }
  if (shot === "ledger") {
    return {
      screen: "ledger",
      progress: {
        stars: { "night-fair-0": 3, "rooftop-observatory-0": 2 },
        best: {},
        savedSheets: 1240,
      },
      lastResult: { time: "1:48" },
    };
  }
  return null;
}
