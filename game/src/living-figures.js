// Living figures: the night workers step forward out of the poster.
// Each figure grows around its own feet, front row largest, so the crowd
// gains depth tiers instead of standing in one flat line. The jewel
// coats and bright heads come from the contrast layer beneath; this
// layer only gives them size, presence and a shadow to stand on.

import { drawFigure as drawContrastFigure } from './figure-contrast.js';

export { inkColor, swappedInk } from './figure-contrast.js';

function tierScale(feetY) {
  if (feetY >= 428) return 2.0;
  if (feetY >= 394) return 1.72;
  if (feetY >= 360) return 1.52;
  return 1.36;
}

export function drawFigure(ctx, object, series, extra) {
  const feetX = object.x + object.w / 2;
  const feetY = object.y + object.h;
  const scale = tierScale(feetY);

  // Contact shadow, wider than the figure, grounding it on the plaza.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(feetX + 4, feetY + 4, object.w * 1.05 * scale * 0.62, 6.5,
    0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(84,52,66,0.28)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(feetX, feetY);
  ctx.scale(scale, scale);
  ctx.translate(-feetX, -feetY);
  drawContrastFigure(ctx, object, series, extra);
  ctx.restore();
}
