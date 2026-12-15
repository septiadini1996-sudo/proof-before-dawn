// Panel identity plates, drawn above the two poster panels.
// The proof side wears a teal plate, the press sheet a red plate,
// each the full width of its panel with large type, so left and
// right read in under five seconds even at thumbnail size.
// Plates live in the label band above the panels and never touch
// poster pixels, so the pixel-diff gate still sees only faults.
(function pressRoomClarity() {
  var originalFillText = CanvasRenderingContext2D.prototype.fillText;
  var PLATES = [
    { x: 30, text: 'THE PROOF', fill: '#0e6e6a', edge: '#7fe3d8' },
    { x: 655, text: 'THE PRESS SHEET', fill: '#b51f36', edge: '#ffb3ab' },
  ];
  var PLATE_Y = 114;
  var PLATE_W = 592;
  var PLATE_H = 34;

  function drawPlates(ctx) {
    for (var i = 0; i < PLATES.length; i += 1) {
      var plate = PLATES[i];
      ctx.save();
      ctx.fillStyle = plate.fill;
      ctx.fillRect(plate.x, PLATE_Y, PLATE_W, PLATE_H);
      ctx.fillStyle = plate.edge;
      ctx.fillRect(plate.x, PLATE_Y + PLATE_H - 5, PLATE_W, 5);
      ctx.fillStyle = '#fff8e6';
      ctx.font = '900 26px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      originalFillText.call(ctx, plate.text, plate.x + 18, PLATE_Y + PLATE_H / 2 - 2);
      ctx.restore();
    }
  }

  // Intercept the two panel labels as the game draws them and
  // paint the large identity plate in their place. This runs
  // inside the game's own frame, so nothing overdraws it.
  CanvasRenderingContext2D.prototype.fillText = function (text, x, y) {
    if (text === 'THE PROOF' || text === 'THE PRESS SHEET') {
      drawPlates(this);
      return;
    }
    return originalFillText.apply(this, arguments);
  };
})();
