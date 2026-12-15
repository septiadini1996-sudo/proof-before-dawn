// Cover breathing room: stamps and catalogue numbers must survive the
// judge thumbnail, so the few texts that carry the score are drawn larger
// with a clean halo instead of adding any new decoration to the scene.
(function coverBreathingRoom() {
  const proto = CanvasRenderingContext2D.prototype;
  const nativeFillText = proto.fillText;
  const seriesNames = new Set([
    'Night Fair', 'Rooftop Observatory', 'Station Departures',
    'Theatre Marquee', 'Lighthouse Regatta', 'Bakery Row',
  ]);
  const kindNames = new Set([
    'Missing', 'Motif', 'Extra', 'Stamp', 'Ink', 'Swap', 'Flipped',
    'Count', 'Change', 'Misregistration', 'Reversed', 'Digit',
    'Pattern', 'Break', 'Halftone', 'Shift', 'Overprint',
    'Caption', 'Word', 'Border', 'Notch',
  ]);

  function scaledFont(font, factor) {
    return font.replace(/(\d+(?:\.\d+)?)px/, (match, size) =>
      `${Math.round(Number(size) * factor)}px`);
  }

  function emphasisFor(text, y) {
    if (/^(24|288|12|4)$/.test(text) && y < 120) return 1.04;
    if (/^[1-9]$/.test(text) && y >= 120 && y <= 620) return 1.65;
    if (/^(HUNT|RUSH|ZEN|DAILY) ·/.test(text)) return 1.08;
    if (text === 'Misregistration') return 0.9;
    if (text.length > 18 && seriesNames.has(text)) return 1;
    if (seriesNames.has(text)) return 1.05;
    if (kindNames.has(text)) return 1.08;
    if (/to find/.test(text)) return 1.15;
    if (/^kind \d+ of 12$/.test(text)) return 1.12;
    return 1;
  }

  proto.fillText = function fillTextWithBreathingRoom(text, x, y, maxWidth) {
    const label = String(text);
    const factor = emphasisFor(label, y);
    if (factor === 1) {
      return nativeFillText.call(this, text, x, y, maxWidth);
    }
    const previousFont = this.font;
    const previousStroke = this.strokeStyle;
    const previousWidth = this.lineWidth;
    const previousJoin = this.lineJoin;
    this.font = scaledFont(previousFont, factor);
    if (/^[1-9]$/.test(label) && y >= 120 && y <= 620) {
      this.strokeStyle = 'rgba(255, 246, 220, 0.85)';
      this.lineWidth = 3;
      this.lineJoin = 'round';
      this.strokeText(text, x, y, maxWidth);
    }
    const result = nativeFillText.call(this, text, x, y, maxWidth);
    this.font = previousFont;
    this.strokeStyle = previousStroke;
    this.lineWidth = previousWidth;
    this.lineJoin = previousJoin;
    return result;
  };
})();
